import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const categoryColors = {
  subsidy: { bg: '#1B5E20', text: '#A5D6A7' },
  insurance: { bg: '#0D47A1', text: '#90CAF9' },
  loan: { bg: '#4A148C', text: '#CE93D8' },
  training: { bg: '#E65100', text: '#FFCC80' },
  info: { bg: '#004D40', text: '#80CBC4' },
  warning: { bg: '#7B3F00', text: '#FFEB3B' },
  success: { bg: '#1B5E20', text: '#A5D6A7' },
  danger: { bg: '#7F0000', text: '#EF9A9A' },
};

export default function Badge({ label, type = 'info', style }) {
  const scheme = categoryColors[type] || categoryColors.info;
  return (
    <View style={[styles.badge, { backgroundColor: scheme.bg }, style]}>
      <Text style={[styles.label, { color: scheme.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
