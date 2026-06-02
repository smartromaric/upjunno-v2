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

const FILTERS = ['Tous', 'Berline', 'SUV', 'Citadine'];

const MOCK_CARS = [
  {
    id: '1',
    name: 'Toyota Corolla 2023',
    category: 'Berline',
    priceDay: '25 000',
    priceWithDriver: '40 000',
    seats: 5,
    transmission: 'Auto',
    fuel: 'Essence',
    available: true,
    rating: 4.8,
    reviews: 24,
    color: '#1a1a2e',
  },
  {
    id: '2',
    name: 'Toyota RAV4 2024',
    category: 'SUV',
    priceDay: '45 000',
    priceWithDriver: '60 000',
    seats: 5,
    transmission: 'Auto',
    fuel: 'Essence',
    available: true,
    rating: 4.9,
    reviews: 18,
    color: '#e8e8e8',
  },
  {
    id: '3',
    name: 'Hyundai i10 2023',
    category: 'Citadine',
    priceDay: '15 000',
    priceWithDriver: '28 000',
    seats: 5,
    transmission: 'Manuel',
    fuel: 'Essence',
    available: true,
    rating: 4.6,
    reviews: 31,
    color: '#2d6a4f',
  },
  {
    id: '4',
    name: 'Mercedes Classe C',
    category: 'Berline',
    priceDay: '75 000',
    priceWithDriver: '95 000',
    seats: 5,
    transmission: 'Auto',
    fuel: 'Diesel',
    available: false,
    rating: 4.9,
    reviews: 12,
    color: '#000',
  },
];

export default function RentalBrowseScreen() {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState('Tous');

  const filteredCars = activeFilter === 'Tous'
    ? MOCK_CARS
    : MOCK_CARS.filter((c) => c.category === activeFilter);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Location de véhicules</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} alwaysBounceHorizontal={false} contentContainerStyle={styles.filtersScroll}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filter, activeFilter === filter && styles.filterActive]}
            onPress={() => setActiveFilter(filter)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Cars list */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.carsList}>
        {filteredCars.map((car) => (
          <TouchableOpacity
            key={car.id}
            style={styles.carCard}
            onPress={() => router.push('/(services)/rental/details')}
            activeOpacity={0.7}
          >
            {/* Car image placeholder */}
            <View style={styles.carImageContainer}>
              <View style={[styles.carImage, { backgroundColor: car.color + '10' }]}>
                <Ionicons name="car-sport" size={48} color={car.color + '40'} />
              </View>
              {!car.available && (
                <View style={styles.unavailableBadge}>
                  <Text style={styles.unavailableText}>Indisponible</Text>
                </View>
              )}
            </View>

            <View style={styles.carInfo}>
              <View style={styles.carHeader}>
                <Text style={styles.carName}>{car.name}</Text>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={11} color={Palette.delivery} />
                  <Text style={styles.ratingText}>{car.rating}</Text>
                  <Text style={styles.reviewCount}>({car.reviews})</Text>
                </View>
              </View>

              <View style={styles.carSpecs}>
                <View style={styles.specChip}>
                  <Ionicons name="people-outline" size={12} color={Palette.gray500} />
                  <Text style={styles.specText}>{car.seats}</Text>
                </View>
                <View style={styles.specChip}>
                  <Ionicons name="cog-outline" size={12} color={Palette.gray500} />
                  <Text style={styles.specText}>{car.transmission}</Text>
                </View>
                <View style={styles.specChip}>
                  <Ionicons name="water-outline" size={12} color={Palette.gray500} />
                  <Text style={styles.specText}>{car.fuel}</Text>
                </View>
              </View>

              <View style={styles.carPriceRow}>
                <View>
                  <Text style={styles.carPrice}>{car.priceDay} <Text style={styles.carPriceUnit}>FCFA/jour</Text></Text>
                  <Text style={styles.carPriceDriver}>Avec chauffeur : {car.priceWithDriver} FCFA</Text>
                </View>
                <View style={styles.arrowCircle}>
                  <Ionicons name="arrow-forward" size={16} color={Palette.white} />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.gray50 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 4, paddingBottom: 14, backgroundColor: Palette.white,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...Typography.h3, color: Palette.gray800 },
  filtersScroll: {
    paddingHorizontal: 20, gap: 8, paddingTop: 4, paddingBottom: 16, backgroundColor: Palette.white,
  },
  filter: {
    paddingHorizontal: 22, paddingVertical: 10, borderRadius: Radius.full, backgroundColor: Palette.gray100,
  },
  filterActive: { backgroundColor: Palette.rental },
  filterText: { ...Typography.bodySemiBold, color: Palette.gray500, fontSize: 14 },
  filterTextActive: { color: Palette.white },
  carsList: { padding: 20, gap: 14 },
  carCard: {
    backgroundColor: Palette.white, borderRadius: Radius.xl, overflow: 'hidden',
  },
  carImageContainer: { position: 'relative' },
  carImage: {
    height: 140, alignItems: 'center', justifyContent: 'center',
  },
  unavailableBadge: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: Palette.error, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full,
  },
  unavailableText: { ...Typography.tiny, color: Palette.white },
  carInfo: { padding: 16, gap: 10 },
  carHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  carName: { ...Typography.bodySemiBold, color: Palette.gray800, flex: 1 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { ...Typography.smallMedium, color: Palette.gray700 },
  reviewCount: { ...Typography.small, color: Palette.gray400 },
  carSpecs: { flexDirection: 'row', gap: 8 },
  specChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Palette.gray100, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.sm,
  },
  specText: { ...Typography.small, color: Palette.gray500 },
  carPriceRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingTop: 6, borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  carPrice: { ...Typography.h3, color: Palette.gray800 },
  carPriceUnit: { ...Typography.small, color: Palette.gray500, fontWeight: '400' },
  carPriceDriver: { ...Typography.small, color: Palette.gray400, marginTop: 2 },
  arrowCircle: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.rental,
    alignItems: 'center', justifyContent: 'center',
  },
});
