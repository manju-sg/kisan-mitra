import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  StatusBar, TextInput, FlatList, ActivityIndicator, Alert
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import Card from '../components/Card';
import Header from '../components/Header';
import { categories } from '../data/marketPrices'; 

export default function MarketPriceScreen({ onLogout, marketData }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Use inputLocation locally to track text typing before submitting
  const [inputLocation, setInputLocation] = useState(marketData.location);
  
  const { commodities, loading, error, setLocation } = marketData;

  const handleLocationSubmit = () => {
    setLocation(inputLocation);
  };

  const handleLogoutPress = () => {
    if (onLogout) {
      Alert.alert(
        "Logout",
        "Are you sure you want to sign out?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Log Out", style: "destructive", onPress: onLogout }
        ]
      );
    } else {
      Alert.alert("Error", "Logout is not wired up yet.");
    }
  };

  const filtered = commodities.filter((c) => {
    const matchSearch = (c.name || "").toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || (c.category || "").toLowerCase() === selectedCategory.toLowerCase();
    return matchSearch && matchCategory;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Header
        title="📈 Market Prices"
        subtitle="Live commodity rates from mandis across India"
        gradientColors={['#1A0533', '#2D0A4E']}
      />

      {/* District / Mandi Selection Area */}
      <View style={styles.locationSection}>
        <View style={styles.locationRowContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="location" size={18} color={colors.primaryBright || '#4EA04E'} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search District/Mandi (e.g. Agra)"
              placeholderTextColor={colors.textMuted}
              value={inputLocation}
              onChangeText={setInputLocation}
              onSubmitEditing={handleLocationSubmit}
            />
            <TouchableOpacity onPress={handleLocationSubmit}>
              <Ionicons name="arrow-forward-circle" size={24} color={colors.primaryBright || '#4EA04E'} />
            </TouchableOpacity>
          </View>

          {onLogout && (
            <TouchableOpacity style={styles.logoutIconButton} onPress={handleLogoutPress}>
              <Ionicons name="log-out-outline" size={22} color="#FF4D4D" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Commodity Filter Row */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Filter by commodity name..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primaryBright || '#4A148C'} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card style={styles.commodityCard}>
              <View style={styles.commodityRow}>
                <Text style={styles.commodityEmoji}>{item.emoji}</Text>
                <View style={styles.commodityInfo}>
                  <Text style={styles.commodityName}>{item.name}</Text>
                  <Text style={styles.commodityMarket} numberOfLines={1}>{item.market}</Text>
                </View>
                <View style={styles.commodityPrice}>
                  <Text style={styles.priceValue}>₹{item.price}</Text>
                  <Text style={styles.priceUnit}>{item.unit}</Text>
                </View>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {error || (marketData.location ? `No live commodity records available for "${marketData.location}".` : "No commodities match your criteria.")}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg || '#071309' },
  locationSection: { paddingHorizontal: 16, paddingTop: 10 },
  locationRowContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logoutIconButton: { 
    backgroundColor: 'rgba(255, 77, 77, 0.12)', 
    padding: 11, 
    borderRadius: 12, 
    marginLeft: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 77, 77, 0.2)',
    marginBottom: 8
  },
  searchSection: { paddingHorizontal: 16, paddingBottom: 8 },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.bgCard || '#1E1E1E', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: colors.border || '#333', marginBottom: 8,
  },
  searchInput: { flex: 1, color: colors.textPrimary || '#FFF', fontSize: 14, marginLeft: 8 },
  categoryScroll: { flexGrow: 0, marginBottom: 10 },
  categoryChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: colors.bgCard || '#1E1E1E', borderWidth: 1, borderColor: colors.border || '#333', marginRight: 8,
  },
  categoryChipActive: { backgroundColor: '#4A148C', borderColor: '#CE93D8' },
  categoryText: { fontSize: 12, color: colors.textMuted || '#AAA', fontWeight: '600' },
  categoryTextActive: { color: '#CE93D8' },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  commodityCard: { marginBottom: 10, padding: 14 },
  commodityRow: { flexDirection: 'row', alignItems: 'center' },
  commodityEmoji: { fontSize: 32, marginRight: 12 },
  commodityInfo: { flex: 1 },
  commodityName: { fontSize: 15, fontWeight: '800', color: colors.textPrimary || '#FFF' },
  commodityMarket: { fontSize: 11, color: colors.textMuted || '#AAA', marginTop: 2 },
  commodityPrice: { alignItems: 'flex-end' },
  priceValue: { fontSize: 16, fontWeight: '900', color: colors.textPrimary || '#FFF' },
  priceUnit: { fontSize: 10, color: colors.textMuted || '#AAA' },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: colors.textMuted || '#AAA', fontSize: 16, textAlign: 'center', paddingHorizontal: 20 },
});
