import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';
import { Ionicons } from '@expo/vector-icons';

// Core Authentication & Dashboard Screens
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';

// Feature Sub-screens
import CropRecommendationScreen from './screens/CropRecommendationScreen'; 
import MarketPriceScreen from './screens/MarketPriceScreen';
import WeatherScreen from './screens/WeatherScreen';
import SchemesScreen from './screens/SchemesScreen';
import ProfileScreen from './screens/ProfileScreen';

// Hooks for Caching
import { useWeather } from './data/weatherData';
import { useMarket } from './data/marketData';

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  
  // Track visible screens: 'Home', 'Crops', 'Market', 'Weather', 'Schemes', 'Profile'
  const [currentScreen, setCurrentScreen] = useState('Home');

  // Initialize weather and market states once at root level to share across screens
  const weatherData = useWeather();
  const marketData = useMarket();

  useEffect(() => {
    const subscriber = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (initializing) setInitializing(false);
    });
    return subscriber;
  }, [initializing]);

  useEffect(() => {
    if (!user) {
      setCurrentScreen('Home');
    }
  }, [user]);

  if (initializing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  // Force login view if unauthorized
  if (!user) {
    return <LoginScreen />;
  }

  // Bridge navigation commands from inside components
  const customNavigation = {
    navigate: (screenName) => setCurrentScreen(screenName),
    goBack: () => setCurrentScreen('Home')
  };

  // Render the core feature screen content
  const renderScreenContent = () => {
    switch (currentScreen) {
      case 'Crops':
        return <CropRecommendationScreen navigation={customNavigation} />;
      case 'Market':
        return <MarketPriceScreen navigation={customNavigation} marketData={marketData} />;
      case 'Weather':
        return <WeatherScreen navigation={customNavigation} weatherData={weatherData} />;
      case 'Schemes':
        return <SchemesScreen navigation={customNavigation} />;
      case 'Profile':
        return <ProfileScreen navigation={customNavigation} />;
      case 'Home':
      default:
        return <HomeScreen navigation={customNavigation} weatherData={weatherData} marketData={marketData} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Active Screen Area */}
      <View style={styles.mainContent}>
        {renderScreenContent()}
      </View>

      {/* Persistent Bottom Global Navigation Bar */}
      <View style={styles.bottomTabBar}>
        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setCurrentScreen('Home')}
        >
          <Ionicons 
            name="home" 
            size={22} 
            color={currentScreen === 'Home' ? '#4CAF50' : '#888'} 
          />
          <Text style={[styles.tabLabel, { color: currentScreen === 'Home' ? '#4CAF50' : '#888' }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setCurrentScreen('Crops')}
        >
          <Ionicons 
            name="leaf" 
            size={22} 
            color={currentScreen === 'Crops' ? '#4CAF50' : '#888'} 
          />
          <Text style={[styles.tabLabel, { color: currentScreen === 'Crops' ? '#4CAF50' : '#888' }]}>Crops</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setCurrentScreen('Market')}
        >
          <Ionicons 
            name="trending-up" 
            size={22} 
            color={currentScreen === 'Market' ? '#4CAF50' : '#888'} 
          />
          <Text style={[styles.tabLabel, { color: currentScreen === 'Market' ? '#4CAF50' : '#888' }]}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setCurrentScreen('Weather')}
        >
          <Ionicons 
            name="cloud" 
            size={22} 
            color={currentScreen === 'Weather' ? '#4CAF50' : '#888'} 
          />
          <Text style={[styles.tabLabel, { color: currentScreen === 'Weather' ? '#4CAF50' : '#888' }]}>Weather</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setCurrentScreen('Schemes')}
        >
          <Ionicons 
            name="document-text" 
            size={22} 
            color={currentScreen === 'Schemes' ? '#4CAF50' : '#888'} 
          />
          <Text style={[styles.tabLabel, { color: currentScreen === 'Schemes' ? '#4CAF50' : '#888' }]}>Schemes</Text>
        </TouchableOpacity>

        {/* Added Profile Navigation Item Button */}
        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setCurrentScreen('Profile')}
        >
          <Ionicons 
            name={currentScreen === 'Profile' ? 'person' : 'person-outline'} // Uses explicit active/inactive icon layouts
            size={22} 
            color={currentScreen === 'Profile' ? '#4CAF50' : '#888'} 
          />
          <Text style={[styles.tabLabel, { color: currentScreen === 'Profile' ? '#4CAF50' : '#888' }]}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081510',
  },
  mainContent: {
    flex: 1,
  },
  center: { 
    flex: 1, 
    backgroundColor: '#0A2214', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  bottomTabBar: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#0D261A',
    borderTopWidth: 1,
    borderTopColor: '#143D29',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 4,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  }
});
