import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

// Replace this with your actual WeatherAPI key
const API_KEY = '6b3fe48fae134ca2919144028261603';

export const useWeather = () => {
  const [weather, setWeather] = useState({
    currentWeather: null,
    forecast: [],
    alerts: [],
    farmingTips: [],
    rainData: { labels: [], values: [] },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New state to track if we need the user to manually enter a location
  const [needsManualLocation, setNeedsManualLocation] = useState(false);
  // Store the active search query (either "lat,lon" or "City Name")
  const [searchQuery, setSearchQuery] = useState(null);

  // 1. Ask for location permission on mount
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        let { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          setNeedsManualLocation(true);
          setLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        // WeatherAPI accepts latitude and longitude in a "lat,lon" string format
        setSearchQuery(`${location.coords.latitude},${location.coords.longitude}`);
      } catch (err) {
        setNeedsManualLocation(true);
        setLoading(false);
      }
    })();
  }, []);

  // 2. Fetch weather whenever the searchQuery changes
  useEffect(() => {
    if (!searchQuery) return; // Don't fetch if we don't have a location yet

    const fetchWeatherData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${searchQuery}&days=7&aqi=yes&alerts=yes`
        );

        if (!response.ok) throw new Error('Failed to fetch weather data. Check your location name.');
        const data = await response.json();

        // 1. Map Current Weather
        const mappedCurrent = {
          location: `${data.location.name}, ${data.location.region}`,
          date: new Date(data.location.localtime).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
          temp: Math.round(data.current.temp_c),
          feelsLike: Math.round(data.current.feelslike_c),
          humidity: data.current.humidity,
          windSpeed: data.current.wind_kph,
          windDir: data.current.wind_dir,
          uvIndex: data.current.uv,
          visibility: data.current.vis_km,
          condition: data.current.condition.text,
          icon: getWeatherEmoji(data.current.condition.text),
          rainChance: data.forecast.forecastday[0].day.daily_chance_of_rain,
          aqi: Math.round(data.current.air_quality['us-epa-index'] * 50),
          airQuality: data.current.air_quality['us-epa-index'] < 3 ? 'Good' : 'Moderate',
        };

        // 2. Map 7-Day Forecast
        const mappedForecast = data.forecast.forecastday.map((day, index) => ({
          day: index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }),
          date: new Date(day.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
          icon: getWeatherEmoji(day.day.condition.text),
          high: Math.round(day.day.maxtemp_c),
          low: Math.round(day.day.mintemp_c),
          rainChance: day.day.daily_chance_of_rain,
          condition: day.day.condition.text,
          wind: Math.round(day.day.maxwind_kph),
        }));

        // 3. Map Alerts
        const mappedAlerts = data.alerts?.alert.map((alert, index) => ({
          id: String(index + 1),
          type: 'warning',
          icon: '⚠️',
          title: alert.event,
          description: alert.desc,
          severity: alert.severity,
          color: '#F57C00',
          bgColor: '#E65100',
          validTill: new Date(alert.expires).toLocaleString(),
        })) || [];

        // 4. Map Rain Data for Chart
        const mappedRainData = {
          labels: mappedForecast.map(f => f.day.substring(0, 3)),
          values: data.forecast.forecastday.map(day => day.day.totalprecip_mm),
        };

        // 5. Generate Dynamic Farming Tips
        const dynamicTips = generateFarmingTips(mappedCurrent, mappedForecast[0]);

        setWeather({
          currentWeather: mappedCurrent,
          forecast: mappedForecast,
          alerts: mappedAlerts,
          rainData: mappedRainData,
          farmingTips: dynamicTips,
        });

        // If they manually searched successfully, hide the manual input requirement
        setNeedsManualLocation(false);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, [searchQuery]); // Re-run whenever searchQuery updates

  // Expose a function so the UI can update the location manually
  const updateLocationManually = (city) => {
    setSearchQuery(city);
  };

  return {
  weather,
  loading,
  error,
  needsManualLocation,
  updateLocationManually,
  location: weather?.currentWeather?.location
};
};

// --- Helper Functions ---
const getWeatherEmoji = (condition) => {
  const text = condition.toLowerCase();
  if (text.includes('rain') || text.includes('drizzle')) return '🌧️';
  if (text.includes('thunder')) return '⛈️';
  if (text.includes('cloud') || text.includes('overcast')) return '⛅';
  if (text.includes('snow')) return '❄️';
  return '☀️';
};

const generateFarmingTips = (current, todayForecast) => {
  const tips = [];
  if (todayForecast.rainChance > 50) {
    tips.push({ icon: '💧', tip: 'Delay irrigation — rain expected today', type: 'water' });
    tips.push({ icon: '🐛', tip: 'Avoid spraying pesticides; they will wash away', type: 'pest' });
  } else {
    tips.push({ icon: '💧', tip: 'Optimal conditions for scheduled irrigation', type: 'water' });
  }

  if (current.temp > 35) {
    tips.push({ icon: '🌡️', tip: 'High heat: ensure livestock have shade and water', type: 'livestock' });
  }

  if (current.windSpeed > 20) {
    tips.push({ icon: '💨', tip: 'High winds: secure nets and delay aerial spraying', type: 'crop' });
  }

  if (tips.length < 3) {
    tips.push({ icon: '🚜', tip: 'Good weather for general fieldwork and harvesting', type: 'harvest' });
  }
  return tips;
};
