import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Radius } from '@/constants/theme';

const FEATURES = [
  { icon: 'snow-outline', label: 'Climatisation' },
  { icon: 'bluetooth-outline', label: 'Bluetooth' },
  { icon: 'navigate-outline', label: 'GPS' },
  { icon: 'car-outline', label: '5 places' },
  { icon: 'cog-outline', label: 'Automatique' },
  { icon: 'water-outline', label: 'Essence' },
];

export default function RentalDetailsScreen() {
  const insets = useSafeAreaInsets();
  const [withDriver, setWithDriver] = useState(false);

  const price = withDriver ? '40 000' : '25 000';

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.7}>
          <Ionicons name="heart-outline" size={24} color={Palette.gray600} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Car image */}
        <View style={styles.imageContainer}>
          <Ionicons name="car-sport" size={80} color={Palette.rental + '30'} />
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>Berline</Text>
          </View>
          <Text style={styles.carName}>Toyota Corolla 2023</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={Palette.delivery} />
            <Text style={styles.ratingText}>4.8</Text>
            <Text style={styles.reviewCount}>(24 avis)</Text>
          </View>
        </View>

        {/* With/Without driver toggle */}
        <View style={styles.driverToggle}>
          <TouchableOpacity
            style={[styles.driverOption, !withDriver && styles.driverOptionActive]}
            onPress={() => setWithDriver(false)}
            activeOpacity={0.7}
          >
            <Ionicons name="car-outline" size={18} color={!withDriver ? Palette.white : Palette.gray600} />
            <Text style={[styles.driverOptionText, !withDriver && styles.driverOptionTextActive]}>
              Sans chauffeur
            </Text>
            <Text style={[styles.driverOptionPrice, !withDriver && { color: 'rgba(255,255,255,0.8)' }]}>
              25 000 FCFA/j
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.driverOption, withDriver && styles.driverOptionActive]}
            onPress={() => setWithDriver(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="person-outline" size={18} color={withDriver ? Palette.white : Palette.gray600} />
            <Text style={[styles.driverOptionText, withDriver && styles.driverOptionTextActive]}>
              Avec chauffeur
            </Text>
            <Text style={[styles.driverOptionPrice, withDriver && { color: 'rgba(255,255,255,0.8)' }]}>
              40 000 FCFA/j
            </Text>
          </TouchableOpacity>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Équipements</Text>
          <View style={styles.featuresGrid}>
            {FEATURES.map((feature) => (
              <View key={feature.label} style={styles.featureChip}>
                <Ionicons name={feature.icon as any} size={16} color={Palette.rental} />
                <Text style={styles.featureText}>{feature.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descText}>
            Toyota Corolla 2023 en excellent état. Véhicule récent avec tous les équipements de confort.
            Idéal pour vos déplacements professionnels ou personnels en ville et sur route.
            Kilométrage illimité. Assurance tous risques incluse.
          </Text>
        </View>

        {/* Conditions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conditions</Text>
          <View style={styles.conditionsList}>
            {[
              'Caution : 50 000 FCFA',
              'Permis de conduire requis',
              'Minimum 1 jour',
              'Kilométrage illimité',
            ].map((condition) => (
              <View key={condition} style={styles.conditionRow}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.vtcEco} />
                <Text style={styles.conditionText}>{condition}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.priceInfo}>
          <Text style={styles.priceValue}>{price} <Text style={styles.priceUnit}>FCFA</Text></Text>
          <Text style={styles.priceLabel}>par jour{withDriver ? ' · avec chauffeur' : ''}</Text>
        </View>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => router.push('/(services)/rental/book')}
          activeOpacity={0.8}
        >
          <Text style={styles.bookButtonText}>Réserver</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.white },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 8,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  content: { paddingBottom: 24 },
  imageContainer: {
    height: 200, backgroundColor: '#E8FAFE', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 20, borderRadius: Radius.xl, marginBottom: 20,
  },
  titleSection: { paddingHorizontal: 20, gap: 6, marginBottom: 20 },
  categoryBadge: {
    alignSelf: 'flex-start', backgroundColor: Palette.rental + '15',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full,
  },
  categoryBadgeText: { ...Typography.tiny, color: Palette.rental },
  carName: { ...Typography.h1, color: Palette.gray800 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...Typography.captionMedium, color: Palette.gray700 },
  reviewCount: { ...Typography.caption, color: Palette.gray400 },
  // Driver toggle
  driverToggle: {
    flexDirection: 'row', marginHorizontal: 20, gap: 10, marginBottom: 24,
  },
  driverOption: {
    flex: 1, alignItems: 'center', padding: 14, borderRadius: Radius.lg,
    backgroundColor: Palette.gray100, gap: 4,
  },
  driverOptionActive: { backgroundColor: Palette.rental },
  driverOptionText: { ...Typography.captionMedium, color: Palette.gray600 },
  driverOptionTextActive: { color: Palette.white },
  driverOptionPrice: { ...Typography.small, color: Palette.gray400 },
  // Sections
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800, marginBottom: 12 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featureChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E8FAFE', paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.full,
  },
  featureText: { ...Typography.small, color: Palette.gray700 },
  descText: { ...Typography.body, color: Palette.gray500, lineHeight: 24 },
  conditionsList: { gap: 10 },
  conditionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  conditionText: { ...Typography.caption, color: Palette.gray600 },
  // Bottom
  bottomCTA: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  priceInfo: { gap: 2 },
  priceValue: { ...Typography.h2, color: Palette.gray800 },
  priceUnit: { ...Typography.caption, color: Palette.gray500, fontWeight: '400' },
  priceLabel: { ...Typography.small, color: Palette.gray400 },
  bookButton: {
    backgroundColor: Palette.rental, paddingVertical: 16, paddingHorizontal: 32,
    borderRadius: Radius.lg,
  },
  bookButtonText: { ...Typography.bodySemiBold, color: Palette.white },
});
