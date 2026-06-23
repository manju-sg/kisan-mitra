import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  StatusBar, Dimensions, ActivityIndicator, TextInput
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-chart-kit';
import { colors } from '../theme/colors';
import Card from '../components/Card';
import Header from '../components/Header';



const { width } = Dimensions.get('window');

const RainGauge = ({ percent }) => {
  const gaugeColor = percent < 30 ? '#4CAF50' : percent < 60 ? '#FF9800' : '#2196F3';
  return (
    <View style={styles.gaugeContainer}>
      <Text style={styles.gaugeLabel}>Rain Probability</Text>
      <View style={styles.gaugeOuter}>
        <View style={[styles.gaugeInner, { width: `${percent}%`, backgroundColor: gaugeColor }]} />
      </View>
      <Text style={[styles.gaugeValue, { color: gaugeColor }]}>{percent}%</Text>
    </View>
  );
};

export default function WeatherScreen({ weatherData }) {
  const [activeTab, setActiveTab] = useState('forecast');
  const [searchInput, setSearchInput] = useState('');

  // Read data and handlers from the shared weatherData prop
  const { weather, loading, error, needsManualLocation, updateLocationManually } = weatherData;

  // --- 1. LOADING STATE ---
  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#90CAF9" />
        <Text style={styles.loadingText}>Fetching farm weather data...</Text>
      </View>
    );
  }

  // --- 2. MANUAL LOCATION STATE (If GPS is off/denied) ---
  if (needsManualLocation) {
    return (
      <View style={[styles.container, styles.centered, { padding: 20 }]}>
        <Ionicons name="location-outline" size={64} color="#90CAF9" style={{ marginBottom: 20 }} />
        <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Location Required</Text>
        <Text style={[styles.alertDesc, { textAlign: 'center', marginBottom: 30 }]}>
          We couldn't access your device's GPS. Please enter your city manually to get accurate weather updates.
        </Text>

        <TextInput
          style={styles.searchInput}
          placeholder="e.g. Amritsar, Punjab"
          placeholderTextColor="rgba(255,255,255,0.4)"
          value={searchInput}
          onChangeText={setSearchInput}
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => updateLocationManually(searchInput)}
        >
          <Text style={styles.searchButtonText}>Get Weather</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- 3. ERROR STATE ---
  if (error) {
    return (
      <View style={[styles.container, styles.centered, { padding: 20 }]}>
        <Ionicons name="warning-outline" size={64} color={colors.warning} style={{ marginBottom: 20 }} />
        <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Oops!</Text>
        <Text style={[styles.alertDesc, { textAlign: 'center', marginBottom: 30 }]}>{error}</Text>
        <TouchableOpacity style={styles.searchButton} onPress={() => updateLocationManually('')}>
          <Text style={styles.searchButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Prevent rendering main UI if data hasn't mapped yet
  if (!weather.currentWeather) return null;

  // Destructure the live data directly from the hook
  const { currentWeather, forecast, alerts, farmingTips, rainData } = weather;

  // --- 4. MAIN UI (Live Data) ---
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Header
        title="🌤️ Weather & Rain"
        subtitle="7-day forecast & farming weather alerts"
        gradientColors={['#0D1A3B', '#0A1020']}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Current Weather Card */}
        <LinearGradient
          colors={['#0D47A1', '#1565C0', '#1976D2']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.currentCard}
        >
          <View style={styles.currentTop}>
            <View>
              <Text style={styles.currentLocation}>
                <Ionicons name="location" size={14} color="#90CAF9" /> {currentWeather.location}
              </Text>
              <Text style={styles.currentDate}>{currentWeather.date}</Text>
            </View>
            <Text style={styles.currentIcon}>{currentWeather.icon}</Text>
          </View>

          <Text style={styles.currentTemp}>{currentWeather.temp}°C</Text>
          <Text style={styles.currentCondition}>{currentWeather.condition}</Text>
          <Text style={styles.feelsLike}>Feels like {currentWeather.feelsLike}°C</Text>

          <View style={styles.currentStats}>
            {[
              { icon: 'water', label: 'Humidity', value: `${currentWeather.humidity}%` },
              { icon: 'speedometer', label: 'Wind', value: `${currentWeather.windSpeed} km/h` },
              { icon: 'eye', label: 'Visibility', value: `${currentWeather.visibility} km` },
              { icon: 'sunny', label: 'UV Index', value: currentWeather.uvIndex },
            ].map((s, i) => (
              <View key={i} style={styles.currentStat}>
                <Ionicons name={s.icon} size={18} color="rgba(255,255,255,0.7)" />
                <Text style={styles.currentStatValue}>{s.value}</Text>
                <Text style={styles.currentStatLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          <RainGauge percent={currentWeather.rainChance} />
        </LinearGradient>

        {/* Tab Selector */}
        <View style={styles.tabRow}>
          {['forecast', 'alerts', 'rain', 'tips'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'forecast' ? '📅 Forecast' :
                  tab === 'alerts' ? '⚠️ Alerts' :
                    tab === 'rain' ? '🌧️ Rainfall' : '🌱 Farm Tips'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 7-Day Forecast */}
        {activeTab === 'forecast' && (
          <View>
            <Text style={styles.sectionTitle}>7-Day Forecast</Text>
            {forecast.map((day, idx) => (
              <Card key={idx} style={styles.forecastCard}>
                <View style={styles.forecastRow}>
                  <View style={styles.forecastDay}>
                    <Text style={styles.forecastDayName}>{day.day}</Text>
                    <Text style={styles.forecastDate}>{day.date}</Text>
                  </View>
                  <Text style={styles.forecastIcon}>{day.icon}</Text>
                  <Text style={styles.forecastCondition}>{day.condition}</Text>
                  <View style={styles.forecastRight}>
                    <Text style={styles.forecastHigh}>{day.high}°</Text>
                    <Text style={styles.forecastLow}>{day.low}°</Text>
                    <View style={styles.forecastRain}>
                      <Ionicons name="rainy" size={12} color={colors.info} />
                      <Text style={styles.forecastRainText}>{day.rainChance}%</Text>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Alerts */}
        {activeTab === 'alerts' && (
          <View>
            <Text style={styles.sectionTitle}>Active Weather Alerts</Text>
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <LinearGradient
                  key={alert.id}
                  colors={[alert.bgColor, alert.color]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.alertCard}
                >
                  <View style={styles.alertHeader}>
                    <Text style={styles.alertIcon}>{alert.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.alertTitle}>{alert.title}</Text>
                      <Text style={styles.alertSeverity}>Severity: {alert.severity}</Text>
                    </View>
                  </View>
                  <Text style={styles.alertDesc}>{alert.description}</Text>
                  <Text style={styles.alertValid}>⏰ Valid till: {alert.validTill}</Text>
                </LinearGradient>
              ))
            ) : (
              <Card style={styles.noAlertCard}>
                <Text style={styles.noAlertText}>✅ No critical emergency alerts at this time</Text>
              </Card>
            )}
          </View>
        )}

        {/* Rain Chart */}
        {activeTab === 'rain' && (
          <View>
            <Text style={styles.sectionTitle}>Expected Rainfall (mm)</Text>
            <Card style={styles.chartCard}>
              <BarChart
                data={{
                  labels: rainData.labels,
                  datasets: [{ data: rainData.values }],
                }}
                width={width - 64}
                height={200}
                yAxisSuffix=" mm"
                chartConfig={{
                  backgroundColor: colors.bgCard,
                  backgroundGradientFrom: colors.bgCard,
                  backgroundGradientTo: colors.bgCardLight,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(41, 182, 246, ${opacity})`,
                  labelColor: () => colors.textMuted,
                  barPercentage: 0.7,
                }}
                style={{ borderRadius: 12 }}
              />
            </Card>
            <Text style={styles.sectionTitle}>Rain Probability by Day</Text>
            {forecast.map((day, idx) => (
              <Card key={idx} style={[styles.rainDayCard, { marginBottom: 8 }]}>
                <View style={styles.rainDayRow}>
                  <Text style={styles.rainDayName}>{day.day}</Text>
                  <View style={styles.rainBar}>
                    <View style={[styles.rainBarFill, {
                      width: `${day.rainChance}%`,
                      backgroundColor: day.rainChance > 60 ? colors.info : day.rainChance > 30 ? colors.warning : colors.success,
                    }]} />
                  </View>
                  <Text style={[styles.rainDayPercent, {
                    color: day.rainChance > 60 ? colors.info : day.rainChance > 30 ? colors.warning : colors.success,
                  }]}>{day.rainChance}%</Text>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Farming Tips */}
        {activeTab === 'tips' && (
          <View>
            <Text style={styles.sectionTitle}>Weather-Based Farm Advice</Text>
            {farmingTips.map((tip, idx) => (
              <LinearGradient
                key={idx}
                colors={['#0D3B1E', '#0A2010']}
                style={styles.tipCard}
              >
                <Text style={styles.tipCardIcon}>{tip.icon}</Text>
                <Text style={styles.tipCardText}>{tip.tip}</Text>
              </LinearGradient>
            ))}

            {/* Kept your static IMD advisory, you can make this dynamic later if needed */}
            <Card style={styles.advisoryCard}>
              <Text style={styles.advisoryTitle}>📡 IMD Advisory</Text>
              <Text style={styles.advisoryText}>
                Indian Meteorological Department advises farmers to monitor local weather warnings.
              </Text>
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#90CAF9', marginTop: 16, fontSize: 16, fontWeight: '600' },
  searchInput: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#fff',
    marginBottom: 16,
  },
  searchButton: {
    backgroundColor: '#0D47A1',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  searchButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  scroll: { padding: 16, paddingBottom: 100 },
  currentCard: { borderRadius: 20, padding: 20, marginBottom: 16 },
  currentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  currentLocation: { fontSize: 13, color: '#90CAF9', fontWeight: '600' },
  currentDate: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  currentIcon: { fontSize: 52 },
  currentTemp: { fontSize: 56, fontWeight: '900', color: '#fff' },
  currentCondition: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
  feelsLike: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 20 },
  currentStats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  currentStat: { alignItems: 'center' },
  currentStatValue: { fontSize: 14, fontWeight: '700', color: '#fff', marginTop: 4 },
  currentStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  gaugeContainer: { marginTop: 4 },
  gaugeLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 6 },
  gaugeOuter: { height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden' },
  gaugeInner: { height: '100%', borderRadius: 4 },
  gaugeValue: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  tabRow: { flexDirection: 'row', marginBottom: 10, flexWrap: 'wrap' },
  tab: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border, marginRight: 6, marginBottom: 6 },
  tabActive: { backgroundColor: '#0D47A1', borderColor: '#90CAF9' },
  tabText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  tabTextActive: { color: '#90CAF9' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  forecastCard: { marginBottom: 8, padding: 14 },
  forecastRow: { flexDirection: 'row', alignItems: 'center' },
  forecastDay: { width: 64 },
  forecastDayName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  forecastDate: { fontSize: 11, color: colors.textMuted },
  forecastIcon: { fontSize: 28, marginHorizontal: 12 },
  forecastCondition: { flex: 1, fontSize: 12, color: colors.textSecondary },
  forecastRight: { alignItems: 'flex-end' },
  forecastHigh: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  forecastLow: { fontSize: 13, color: colors.textMuted },
  forecastRain: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  forecastRainText: { fontSize: 11, color: colors.info, marginLeft: 3 },
  alertCard: { borderRadius: 14, padding: 16, marginBottom: 12 },
  alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  alertIcon: { fontSize: 28, marginRight: 12 },
  alertTitle: { fontSize: 16, fontWeight: '800', color: '#fff' },
  alertSeverity: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  alertDesc: { fontSize: 13, color: 'rgba(255,255,255,0.9)', lineHeight: 20, marginBottom: 8 },
  alertValid: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  noAlertCard: { padding: 16, alignItems: 'center' },
  noAlertText: { color: colors.success, fontSize: 14, fontWeight: '600' },
  chartCard: { marginBottom: 20, padding: 12 },
  rainDayCard: { padding: 12 },
  rainDayRow: { flexDirection: 'row', alignItems: 'center' },
  rainDayName: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, width: 44, marginRight: 10 },
  rainBar: { flex: 1, height: 8, backgroundColor: colors.bgCardLight, borderRadius: 4, overflow: 'hidden' },
  rainBarFill: { height: '100%', borderRadius: 4 },
  rainDayPercent: { fontSize: 13, fontWeight: '800', width: 36, textAlign: 'right', marginLeft: 10 },
  tipCard: { borderRadius: 14, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  tipCardIcon: { fontSize: 28, marginRight: 14 },
  tipCardText: { flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  advisoryCard: { padding: 16 },
  advisoryTitle: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  advisoryText: { fontSize: 13, color: colors.textMuted, lineHeight: 20 },
});
