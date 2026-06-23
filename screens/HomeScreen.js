import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  StatusBar, ActivityIndicator, Alert, Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import Card from '../components/Card';

// Firebase imports
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';



const quickActions = [
  { id: '1', icon: 'leaf', label: 'Crop Advisor', screen: 'Crops', gradient: ['#1B5E20', '#2E7D32'], emoji: '🌱' },
  { id: '2', icon: 'trending-up', label: 'Market Prices', screen: 'Market', gradient: ['#4A148C', '#6A1B9A'], emoji: '📈' },
  { id: '3', icon: 'cloud', label: 'Weather', screen: 'Weather', gradient: ['#0D47A1', '#1565C0'], emoji: '🌤️' },
  { id: '4', icon: 'document-text', label: 'Gov Schemes', screen: 'Schemes', gradient: ['#B71C1C', '#C62828'], emoji: '🏛️' },
];

const tips = [
  { icon: '🌿', text: 'Sow rabi crops before November 15 for optimal yield' },
  { icon: '💧', text: 'Drip irrigation can save up to 50% water usage' },
  { icon: '🌡️', text: 'Cool nights in March are ideal for wheat grain filling' },
  { icon: '🐛', text: 'Monitor crops weekly for early pest detection' },
];

export default function HomeScreen({ navigation, weatherData, marketData: sharedMarketData }) {
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';
  const [tipIndex] = useState(Math.floor(Math.random() * tips.length));

  // Pull in the live weather data from shared props
  const { weather, loading, error, needsManualLocation } = weatherData;

  // Format the market snapshot from the cached commodities list in sharedMarketData
  const formattedMarketData = sharedMarketData.commodities.slice(0, 4).map((item) => ({
    label: item.name || "Unknown",
    value: `₹${Number(item.price || 0).toLocaleString()}`,
    change: "+0%",
    up: true,
  }));

  // Safe cross-platform logout handler
  const handleLogout = () => {
    const performLogout = async () => {
      try {
        await signOut(auth);
      } catch (error) {
        console.error("Logout Error: ", error);
        if (Platform.OS === 'web') {
          window.alert("Could not log out. Please try again.");
        } else {
          Alert.alert("Error", "Could not log out. Please try again.");
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmWeb = window.confirm("Logout\n\nAre you sure you want to log out?");
      if (confirmWeb) performLogout();
    } else {
      Alert.alert(
        "Logout", 
        "Are you sure you want to log out?", 
        [
          { text: "Cancel", style: "cancel" },
          { text: "Logout", style: "destructive", onPress: performLogout }
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Header */}
        <LinearGradient
          colors={['#0A2E1A', '#0D3B1E', '#081510']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.greeting}>{greeting} 👋</Text>
              <Text style={styles.heroName}>Kisan Dashboard</Text>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
              <Ionicons name="log-out-outline" size={14} color="#FF6B6B" style={{ marginRight: 4 }} />
              <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>

          {/* DYNAMIC Weather Summary */}
          <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Weather')}>
            <Card style={styles.weatherCard}>
              {loading ? (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <ActivityIndicator size="small" color="#90CAF9" />
                  <Text style={{ color: colors.textSecondary, marginTop: 8 }}>Fetching local weather...</Text>
                </View>
              ) : error || needsManualLocation ? (
                <View style={{ padding: 16, alignItems: 'center' }}>
                  <Ionicons name="location" size={24} color={colors.warning} />
                  <Text style={{ color: colors.textPrimary, fontWeight: '700', marginTop: 8 }}>Location Needed</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>Tap here to set your city</Text>
                </View>
              ) : weather.currentWeather ? (
                <View style={styles.weatherRow}>
                  <View style={{ flex: 0.4, alignItems: 'center' }}>
                    <Text style={styles.weatherIcon}>{weather.currentWeather.icon}</Text>
                    <Text style={styles.weatherTemp}>{weather.currentWeather.temp}°C</Text>
                    <Text style={styles.weatherDesc} numberOfLines={1}>{weather.currentWeather.condition}</Text>
                  </View>
                  <View style={styles.weatherDivider} />
                  <View style={styles.weatherDetails}>
                    <View style={styles.weatherItem}>
                      <Ionicons name="water" size={14} color={colors.info} />
                      <Text style={styles.weatherItemText}>{weather.currentWeather.humidity}% Humidity</Text>
                    </View>
                    <View style={styles.weatherItem}>
                      <Ionicons name="rainy" size={14} color={colors.primaryBright} />
                      <Text style={styles.weatherItemText}>{weather.currentWeather.rainChance}% Rain Chance</Text>
                    </View>
                    <View style={styles.weatherItem}>
                      <Ionicons name="location" size={14} color={colors.accent} />
                      <Text style={styles.weatherItemText} numberOfLines={1}>{weather.currentWeather.location}</Text>
                    </View>
                  </View>
                </View>
              ) : null}
            </Card>
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Quick Access</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionCard}
                onPress={() => navigation.navigate(action.screen)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={action.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionGradient}
                >
                  <Text style={styles.actionEmoji}>{action.emoji}</Text>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                  <Ionicons name="arrow-forward-circle" size={18} color="rgba(255,255,255,0.7)" />
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tip of the Day */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Farming Tip</Text>
          <LinearGradient
            colors={['#1B5E20', '#2E7D32']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tipCard}
          >
            <Text style={styles.tipEmoji}>{tips[tipIndex].icon}</Text>
            <Text style={styles.tipText}>{tips[tipIndex].text}</Text>
          </LinearGradient>
        </View>

        {/* Stats Row */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Today's Market Snapshot</Text>
          {sharedMarketData.loading ? (
            <ActivityIndicator size="small" color="#4CAF50" style={{ padding: 20 }} />
          ) : (
            <View style={styles.statsRow}>
              {(formattedMarketData.length === 0
                ? [{ label: "No Data", value: "—", change: "0%", up: true }]
                : formattedMarketData).map((stat, i) => (
                <Card key={i} style={styles.statCard}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={[styles.statChange, { color: stat.up ? colors.success : colors.danger }]}>
                    {stat.up ? '↑' : '↓'} {stat.change}
                  </Text>
                </Card>
              ))}
            </View>
          )}
        </View>

        {/* DYNAMIC Active Alerts */}
        <View style={[styles.section, styles.lastSection]}>
          <Text style={styles.sectionTitle}>⚠️ Active Alerts</Text>
          {weather?.alerts && weather.alerts.length > 0 ? (
            <Card style={styles.alertCard}>
              <View style={styles.alertRow}>
                <Text style={styles.alertIcon}>{weather.alerts[0].icon}</Text>
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle}>{weather.alerts[0].title}</Text>
                  <Text style={styles.alertDesc} numberOfLines={2}>{weather.alerts[0].description}</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Weather')}>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </Card>
          ) : (
            <Card style={[styles.alertCard, { alignItems: 'center', paddingVertical: 20 }]}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} style={{ marginBottom: 8 }} />
              <Text style={[styles.alertTitle, { color: colors.success }]}>No Critical Weather Alerts</Text>
              <Text style={styles.alertDesc}>Conditions are clear in your area.</Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: 100 },
  hero: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },
  heroName: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginTop: 2 },
  logoutButton: { 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,107,107,0.15)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(255,107,107,0.4)' 
  },
  logoutButtonText: { color: '#FF6B6B', fontSize: 12, fontWeight: '700' },
  weatherCard: { marginTop: 4, padding: 12 },
  weatherRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weatherIcon: { fontSize: 36 },
  weatherTemp: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  weatherDesc: { fontSize: 12, color: colors.textSecondary, textAlign: 'center' },
  weatherDivider: { width: 1, height: 60, backgroundColor: colors.border, marginHorizontal: 12 },
  weatherDetails: { flex: 0.6, justifyContent: 'center' },
  weatherItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  weatherItemText: { fontSize: 12, color: colors.textSecondary, marginLeft: 6, flexShrink: 1 },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  lastSection: { paddingBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  actionCard: { width: '48%', borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  actionGradient: { padding: 18, alignItems: 'flex-start' },
  actionEmoji: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 8 },
  tipCard: { borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center' },
  tipEmoji: { fontSize: 32, marginRight: 14 },
  tipText: { flex: 1, fontSize: 15, color: '#fff', fontWeight: '500', lineHeight: 22 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48%', paddingVertical: 14, marginBottom: 10 },
  statLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  statValue: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginTop: 4 },
  statChange: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  alertCard: { padding: 14 },
  alertRow: { flexDirection: 'row', alignItems: 'center' },
  alertIcon: { fontSize: 28, marginRight: 12 },
  alertContent: { flex: 1, marginRight: 8 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  alertDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
