import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import Card from '../components/Card';
import Header from '../components/Header';
import {
  soilTypes, seasons, rainfallLevels, states, cropRecommendationEngine
} from '../data/crops';

const OptionPicker = ({ label, options, selected, onSelect }) => (
  <View style={styles.pickerContainer}>
    <Text style={styles.pickerLabel}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionScroll}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.optionChip, selected === opt.value && styles.optionChipSelected]}
          onPress={() => onSelect(opt.value)}
          activeOpacity={0.8}
        >
          <Text style={[styles.optionText, selected === opt.value && styles.optionTextSelected]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

export default function CropRecommendationScreen() {
  const [soil, setSoil] = useState(null);
  const [season, setSeason] = useState(null);
  const [rainfall, setRainfall] = useState(null);
  const [state, setState] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRecommend = () => {
    if (!soil || !season || !rainfall) {
      Alert.alert('Missing Info', 'Please select Soil Type, Season, and Rainfall Level to get recommendations.');
      return;
    }
    setLoading(true);
    setResults(null);
    setTimeout(() => {
      const crops = cropRecommendationEngine(soil, season, rainfall, state);
      setResults(crops);
      setLoading(false);
    }, 1500);
  };

  const handleReset = () => {
    setSoil(null);
    setSeason(null);
    setRainfall(null);
    setState(null);
    setResults(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Header
        title="🌱 Crop Advisor"
        subtitle="AI-powered crop recommendations for your farm"
        gradientColors={['#0D3B1E', '#0A2010']}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Form Card */}
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Enter Your Farm Details</Text>
          <Text style={styles.formSubtitle}>We'll recommend the best crops based on your conditions</Text>

          <OptionPicker label="🪵 Soil Type *" options={soilTypes} selected={soil} onSelect={setSoil} />
          <OptionPicker label="📅 Season *" options={seasons} selected={season} onSelect={setSeason} />
          <OptionPicker label="🌧️ Rainfall Level *" options={rainfallLevels} selected={rainfall} onSelect={setRainfall} />
          <OptionPicker label="📍 State (Optional)" options={states} selected={state} onSelect={setState} />

          <TouchableOpacity onPress={handleRecommend} activeOpacity={0.85} style={styles.submitBtn}>
            <LinearGradient
              colors={['#2E7D32', '#43A047', '#66BB6A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitGradient}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <>
                    <Ionicons name="analytics" size={20} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.submitText}>Get Recommendations</Text>
                  </>
              }
            </LinearGradient>
          </TouchableOpacity>

          {results && (
            <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
              <Text style={styles.resetText}>↺ Reset & Try Again</Text>
            </TouchableOpacity>
          )}
        </Card>

        {/* Results */}
        {loading && (
          <Card style={styles.loadingCard}>
            <ActivityIndicator color={colors.primaryBright} size="large" />
            <Text style={styles.loadingText}>Analyzing your farm conditions...</Text>
          </Card>
        )}

        {results && !loading && (
          <View>
            <Text style={styles.resultsTitle}>🏆 Top Recommended Crops</Text>
            {results.map((crop, idx) => (
              <Card key={idx} style={styles.cropCard}>
                <View style={styles.cropHeader}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankText}>#{idx + 1}</Text>
                  </View>
                  <Text style={styles.cropEmoji}>{crop.emoji}</Text>
                  <View style={styles.cropNameContainer}>
                    <Text style={styles.cropName}>{crop.name}</Text>
                    <Text style={styles.cropDuration}>⏱️ {crop.duration}</Text>
                  </View>
                  <View style={styles.confidenceBadge}>
                    <Text style={styles.confidenceText}>{crop.confidence}%</Text>
                    <Text style={styles.confidenceLabel}>Match</Text>
                  </View>
                </View>

                {/* Confidence Bar */}
                <View style={styles.progressBg}>
                  <LinearGradient
                    colors={['#2E7D32', '#66BB6A']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.progressFill, { width: `${crop.confidence}%` }]}
                  />
                </View>

                <View style={styles.cropStats}>
                  <View style={styles.cropStat}>
                    <Ionicons name="bar-chart" size={14} color={colors.accent} />
                    <Text style={styles.cropStatText}>{crop.yield}</Text>
                  </View>
                </View>

                <View style={styles.tipBox}>
                  <Text style={styles.tipIcon}>💡</Text>
                  <Text style={styles.tipText}>{crop.tips}</Text>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Info Banner */}
        {!results && !loading && (
          <Card style={styles.infoBanner}>
            <Text style={styles.infoIcon}>🤖</Text>
            <Text style={styles.infoTitle}>Smart Crop Advisory</Text>
            <Text style={styles.infoDesc}>
              Our AI engine analyzes soil type, season, rainfall, and regional data to suggest the most
              profitable and suitable crops for your farm. Recommendations include expected yield,
              cultivation tips, and duration.
            </Text>
            <View style={styles.infoStats}>
              {[
                { icon: '🌾', label: '25+ Crops', sub: 'in database' },
                { icon: '📊', label: 'Yield Data', sub: 'per hectare' },
                { icon: '🧪', label: 'Soil Analysis', sub: '6 types' },
              ].map((s, i) => (
                <View key={i} style={styles.infoStat}>
                  <Text style={styles.infoStatIcon}>{s.icon}</Text>
                  <Text style={styles.infoStatLabel}>{s.label}</Text>
                  <Text style={styles.infoStatSub}>{s.sub}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, paddingBottom: 100 },
  formCard: { marginBottom: 20 },
  formTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  formSubtitle: { fontSize: 13, color: colors.textMuted, marginBottom: 20 },
  pickerContainer: { marginBottom: 18 },
  pickerLabel: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, marginBottom: 10 },
  optionScroll: { flexGrow: 0 },
  optionChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: colors.bgCardLight, borderWidth: 1, borderColor: colors.border,
    marginRight: 8,
  },
  optionChipSelected: { backgroundColor: colors.primary, borderColor: colors.primaryBright },
  optionText: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  optionTextSelected: { color: '#fff' },
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8 },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  resetBtn: { alignItems: 'center', marginTop: 12 },
  resetText: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  loadingCard: { alignItems: 'center', paddingVertical: 32 },
  loadingText: { color: colors.textSecondary, marginTop: 12, fontSize: 14 },
  resultsTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 14 },
  cropCard: { marginBottom: 14 },
  cropHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  rankBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  rankText: { color: colors.textDark, fontSize: 12, fontWeight: '800' },
  cropEmoji: { fontSize: 30, marginRight: 10 },
  cropNameContainer: { flex: 1 },
  cropName: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  cropDuration: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  confidenceBadge: { alignItems: 'center', backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  confidenceText: { fontSize: 18, fontWeight: '900', color: '#fff' },
  confidenceLabel: { fontSize: 10, color: colors.textSecondary },
  progressBg: { height: 6, backgroundColor: colors.bgCardLight, borderRadius: 3, marginBottom: 12, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  cropStats: { flexDirection: 'row', marginBottom: 12 },
  cropStat: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  cropStatText: { fontSize: 12, color: colors.textSecondary, marginLeft: 4 },
  tipBox: { flexDirection: 'row', backgroundColor: colors.bgCardLight, borderRadius: 10, padding: 10 },
  tipIcon: { fontSize: 16, marginRight: 8 },
  tipText: { flex: 1, fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  infoBanner: { alignItems: 'center', paddingVertical: 24 },
  infoIcon: { fontSize: 48, marginBottom: 12 },
  infoTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  infoDesc: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  infoStats: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 8 },
  infoStat: { alignItems: 'center', flex: 1 },
  infoStatIcon: { fontSize: 24, marginBottom: 4 },
  infoStatLabel: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  infoStatSub: { fontSize: 11, color: colors.textMuted },
});
