import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  StatusBar, TextInput, FlatList, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import Card from '../components/Card';
import Header from '../components/Header';
import Badge from '../components/Badge';
import { schemes, categories } from '../data/schemes';

const SchemeDetailModal = ({ scheme, onClose }) => {
  if (!scheme) return null;
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalSheet}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScrollContent}>
            {/* Modal Header */}
            <LinearGradient
              colors={['#B71C1C', '#C62828', '#D32F2F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.modalHeader}
            >
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalEmoji}>{scheme.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalShortName}>{scheme.shortName}</Text>
                  <Text style={styles.modalFullName}>{scheme.name}</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
              <View style={styles.benefitHighlight}>
                <Text style={styles.benefitLabel}>Benefit</Text>
                <Text style={styles.benefitValue}>{scheme.benefit}</Text>
              </View>
            </LinearGradient>

            <View style={styles.modalBody}>
              {/* Description */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📋 About This Scheme</Text>
                <Text style={styles.sectionText}>{scheme.description}</Text>
              </View>

              {/* Eligibility */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>✅ Who Can Apply?</Text>
                <Text style={styles.sectionText}>{scheme.eligibility}</Text>
              </View>

              {/* How to Apply */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📝 How to Apply</Text>
                <Text style={styles.sectionText}>{scheme.howToApply}</Text>
              </View>

              {/* Documents */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📄 Required Documents</Text>
                {scheme.documents.map((doc, i) => (
                  <View key={i} style={styles.docRow}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                    <Text style={styles.docText}>{doc}</Text>
                  </View>
                ))}
              </View>

              {/* Contact */}
              <Card style={styles.contactCard}>
                <Text style={styles.contactTitle}>📞 Get Help</Text>
                <View style={styles.contactRow}>
                  <Ionicons name="call" size={16} color={colors.accent} />
                  <Text style={styles.contactText}>Helpline: {scheme.helpline}</Text>
                </View>
                <View style={styles.contactRow}>
                  <Ionicons name="globe" size={16} color={colors.info} />
                  <Text style={styles.contactText}>Website: {scheme.website}</Text>
                </View>
                <View style={styles.contactRow}>
                  <Ionicons name="business" size={16} color={colors.textMuted} />
                  <Text style={styles.contactText}>{scheme.ministry}</Text>
                </View>
              </Card>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default function SchemesScreen() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedScheme, setSelectedScheme] = useState(null);

  const filtered = schemes.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.shortName.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'all' || s.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Header
        title="🏛️ Gov Schemes"
        subtitle="Central & state agricultural schemes for farmers"
        gradientColors={['#3B0D0D', '#1A0505']}
      />

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search scheme name..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.value}
              style={[styles.categoryChip, selectedCategory === cat.value && styles.categoryChipActive]}
              onPress={() => setSelectedCategory(cat.value)}
            >
              <Text style={styles.categoryIcon}>{cat.icon}</Text>
              <Text style={[styles.categoryText, selectedCategory === cat.value && styles.categoryTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Schemes List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setSelectedScheme(item)} activeOpacity={0.8}>
            <Card style={styles.schemeCard}>
              <View style={styles.schemeCardHeader}>
                <Text style={styles.schemeEmoji}>{item.emoji}</Text>
                <View style={styles.schemeInfo}>
                  <View style={styles.schemeTitleRow}>
                    <Text style={styles.schemeName} numberOfLines={1}>{item.name}</Text>
                    {item.isActive && (
                      <View style={styles.activeDot}>
                        <Text style={styles.activeDotText}>● Active</Text>
                      </View>
                    )}
                  </View>
                  <Badge label={item.categoryLabel} type={item.category} />
                </View>
              </View>

              <Text style={styles.schemeDesc} numberOfLines={2}>{item.description}</Text>

              <View style={styles.schemeMeta}>
                <LinearGradient
                  colors={['#4A0000', '#7B0000']}
                  style={styles.benefitTag}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name="gift" size={12} color={colors.accentLight} />
                  <Text style={styles.benefitTagText}>{item.benefit}</Text>
                </LinearGradient>
                <View style={styles.detailsBtn}>
                  <Text style={styles.detailsBtnText}>View Details</Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.primaryBright} />
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No schemes found</Text>
          </View>
        }
        ListHeaderComponent={
          <View style={styles.statsHeader}>
            <Text style={styles.statsText}>
              Showing <Text style={{ color: colors.accent, fontWeight: '800' }}>{filtered.length}</Text> of{' '}
              <Text style={{ color: colors.primaryBright, fontWeight: '800' }}>{schemes.length}</Text> schemes
            </Text>
          </View>
        }
      />

      <SchemeDetailModal scheme={selectedScheme} onClose={() => setSelectedScheme(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchSection: { padding: 16, paddingBottom: 8 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.bgCard, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: colors.border, marginBottom: 12,
  },
  searchInput: { flex: 1, color: colors.textPrimary, fontSize: 14, marginLeft: 8 },
  categoryChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border, marginRight: 8,
  },
  categoryChipActive: { backgroundColor: '#7F0000', borderColor: '#EF9A9A' },
  categoryIcon: { fontSize: 13, marginRight: 4 },
  categoryText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  categoryTextActive: { color: '#EF9A9A' },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  statsHeader: { marginBottom: 12 },
  statsText: { fontSize: 13, color: colors.textMuted },
  schemeCard: { marginBottom: 12 },
  schemeCardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  schemeEmoji: { fontSize: 32, marginRight: 12 },
  schemeInfo: { flex: 1 },
  schemeTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  schemeName: { fontSize: 14, fontWeight: '800', color: colors.textPrimary, flex: 1, marginRight: 8 },
  activeDot: {},
  activeDotText: { fontSize: 11, color: colors.success, fontWeight: '700' },
  schemeDesc: { fontSize: 12, color: colors.textMuted, lineHeight: 18, marginBottom: 12 },
  schemeMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  benefitTag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  benefitTagText: { fontSize: 12, fontWeight: '700', color: colors.accentLight, marginLeft: 4 },
  detailsBtn: { flexDirection: 'row', alignItems: 'center' },
  detailsBtnText: { fontSize: 13, color: colors.primaryBright, fontWeight: '700', marginRight: 2 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: colors.textMuted, fontSize: 16 },
  // Modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: colors.bgCard, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '92%' },
  modalHeader: { padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  modalHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  modalEmoji: { fontSize: 40, marginRight: 12 },
  modalShortName: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  modalFullName: { fontSize: 17, fontWeight: '800', color: '#fff', marginTop: 2 },
  closeBtn: { padding: 4 },
  benefitHighlight: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 14, alignItems: 'center' },
  benefitLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  benefitValue: { fontSize: 22, fontWeight: '900', color: colors.accentLight, marginTop: 4 },
  modalBody: { padding: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  sectionText: { fontSize: 13, color: colors.textMuted, lineHeight: 22 },
  docRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  docText: { fontSize: 13, color: colors.textSecondary, marginLeft: 8 },
  contactCard: { padding: 16 },
  contactTitle: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  contactRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  contactText: { fontSize: 13, color: colors.textSecondary, marginLeft: 8 },
  modalScrollContent: { paddingBottom: 40 },
});
