import { useState, useEffect } from 'react';
import categoryMap from './cropCategories.json';

const API_KEY = "579b464db66ec23bdd000001e0ca9fb8f1574b60596e7a5115c7931f";

const getCategory = (commodity) => {
  const c = (commodity || "").toLowerCase();
  for (let category in categoryMap) {
    if (categoryMap[category].some(item => c.includes(item.toLowerCase()))) {
      return category;
    }
  }
  return "Others";
};

const toTitleCase = (str) => {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const useMarket = () => {
  const [commodities, setCommodities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState('');

  const processRecords = (recordsList) => {
    return recordsList.map((item, index) => ({
      id: index.toString(),
      name: item.commodity || "Unknown",
      emoji: "🌾",
      category: getCategory(item.commodity),
      price: Number(item.modal_price) || 0,
      unit: "per quintal",
      market: `${item.market || "Mandi"}, ${item.district || ""}`,
    }));
  };

  const fetchMarketData = async (searchLocation) => {
    setLoading(true);
    setError(null);
    const cleanLocation = searchLocation.trim();
    let url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${API_KEY}&format=json&limit=1000`;

    if (cleanLocation) {
      const formattedLocation = toTitleCase(cleanLocation);
      const encodedLocation = encodeURIComponent(formattedLocation);
      url += `&filters[district]=${encodedLocation}`;
    }

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Unable to fetch latest market streams.");
      const data = await res.json();

      if (cleanLocation && (!data.records || data.records.length === 0)) {
        // Fallback: search manually in client memory
        const fallbackUrl = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${API_KEY}&format=json&limit=1000`;
        const fallbackRes = await fetch(fallbackUrl);
        if (!fallbackRes.ok) throw new Error("Unable to unpack baseline server records.");
        const fallbackData = await fallbackRes.json();

        if (fallbackData.records) {
          const lowerLoc = cleanLocation.toLowerCase();
          const localFiltered = fallbackData.records.filter(item => 
            (item.district || "").toLowerCase().includes(lowerLoc) ||
            (item.market || "").toLowerCase().includes(lowerLoc) ||
            (item.state || "").toLowerCase().includes(lowerLoc)
          );

          if (localFiltered.length === 0) {
            setCommodities([]);
            setError(`No operational records matching "${cleanLocation}" found.`);
          } else {
            const formatted = processRecords(localFiltered);
            setCommodities(formatted);
          }
        }
      } else if (data.records) {
        const formatted = processRecords(data.records);
        setCommodities(formatted);
      }
    } catch (err) {
      console.log("Mandi Fetch Error:", err);
      setError(err.message);
      setCommodities([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch on mount
  useEffect(() => {
    fetchMarketData(location);
  }, [location]);

  return {
    commodities,
    loading,
    error,
    location,
    setLocation,
    fetchMarketData
  };
};
