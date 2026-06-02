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

export default function RentalBookScreen() {
  const insets = useSafeAreaInsets();
  const [days, setDays] = useState(3);

  const pricePerDay = 25000;
  const total = pricePerDay * days;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Réservation</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Car summary */}
        <View style={styles.card}>
          <View style={styles.carRow}>
            <View style={styles.carIcon}>
              <Ionicons name="car-sport" size={24} color={Palette.rental} />
            </View>
            <View style={styles.carInfo}>
              <Text style={styles.carName}>Toyota Corolla 2023</Text>
              <Text style={styles.carDetail}>Sans chauffeur · Berline</Text>
            </View>
          </View>
        </View>

        {/* Duration */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Durée de location</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateBlock}>
              <Text style={styles.dateLabel}>Début</Text>
              <TouchableOpacity style={styles.datePicker} activeOpacity={0.7}>
                <Ionicons name="calendar-outline" size={16} color={Palette.rental} />
                <Text style={styles.dateValue}>12 Avr 2026</Text>
              </TouchableOpacity>
            </View>
            <Ionicons name="arrow-forward" size={16} color={Palette.gray400} />
            <View style={styles.dateBlock}>
              <Text style={styles.dateLabel}>Fin</Text>
              <TouchableOpacity style={styles.datePicker} activeOpacity={0.7}>
                <Ionicons name="calendar-outline" size={16} color={Palette.rental} />
                <Text style={styles.dateValue}>14 Avr 2026</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Days counter */}
          <View style={styles.daysRow}>
            <Text style={styles.daysLabel}>Nombre de jours</Text>
            <View style={styles.daysCounter}>
              <TouchableOpacity
                style={styles.daysBtn}
                onPress={() => days > 1 && setDays(days - 1)}
                activeOpacity={0.7}
              >
                <Ionicons name="remove" size={18} color={Palette.gray600} />
              </TouchableOpacity>
              <Text style={styles.daysValue}>{days}</Text>
              <TouchableOpacity
                style={styles.daysBtn}
                onPress={() => setDays(days + 1)}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={18} color={Palette.gray600} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Pickup location */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Lieu de récupération</Text>
          <TouchableOpacity style={styles.locationRow} activeOpacity={0.7}>
            <Ionicons name="location-outline" size={18} color={Palette.rental} />
            <Text style={styles.locationText}>Cocody Riviera 3</Text>
            <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
          </TouchableOpacity>
        </View>

        {/* Payment */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Paiement</Text>
          <TouchableOpacity style={styles.locationRow} activeOpacity={0.7}>
            <Ionicons name="phone-portrait-outline" size={18} color={Palette.gray600} />
            <Text style={styles.locationText}>Orange Money</Text>
            <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Récapitulatif</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Location ({days} jours × 25 000)</Text>
            <Text style={styles.summaryValue}>{total.toLocaleString()} FCFA</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Caution (remboursable)</Text>
            <Text style={styles.summaryValue}>50 000 FCFA</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryTotal]}>
            <Text style={styles.summaryTotalLabel}>Total à payer</Text>
            <Text style={styles.summaryTotalValue}>{(total + 50000).toLocaleString()} FCFA</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => {
            // Would show confirmation, then go home
            router.replace('/(tabs)');
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.bookButtonText}>Confirmer la réservation</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.gray50 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12, backgroundColor: Palette.white,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...Typography.h3, color: Palette.gray800 },
  content: { padding: 20, gap: 14 },
  card: { backgroundColor: Palette.white, borderRadius: Radius.xl, padding: 16 },
  cardLabel: {
    ...Typography.smallMedium, color: Palette.gray400, textTransform: 'uppercase',
    letterSpacing: 0.5, marginBottom: 12,
  },
  carRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  carIcon: {
    width: 48, height: 48, borderRadius: 14, backgroundColor: '#E8FAFE',
    alignItems: 'center', justifyContent: 'center',
  },
  carInfo: { flex: 1, gap: 2 },
  carName: { ...Typography.bodySemiBold, color: Palette.gray800 },
  carDetail: { ...Typography.small, color: Palette.gray500 },
  dateRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14,
  },
  dateBlock: { flex: 1, gap: 4 },
  dateLabel: { ...Typography.tiny, color: Palette.gray400 },
  datePicker: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Palette.gray100, paddingHorizontal: 12, paddingVertical: 10, borderRadius: Radius.md,
  },
  dateValue: { ...Typography.captionMedium, color: Palette.gray800 },
  daysRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 14, borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  daysLabel: { ...Typography.caption, color: Palette.gray600 },
  daysCounter: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  daysBtn: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  daysValue: { ...Typography.h2, color: Palette.gray800, minWidth: 24, textAlign: 'center' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locationText: { ...Typography.captionMedium, color: Palette.gray700, flex: 1 },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: Palette.gray100,
  },
  summaryLabel: { ...Typography.caption, color: Palette.gray500 },
  summaryValue: { ...Typography.captionMedium, color: Palette.gray700 },
  summaryTotal: { borderBottomWidth: 0, paddingTop: 12 },
  summaryTotalLabel: { ...Typography.bodySemiBold, color: Palette.gray800 },
  summaryTotalValue: { ...Typography.h3, color: Palette.rental },
  bottomCTA: {
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: Palette.white,
    borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  bookButton: {
    backgroundColor: Palette.rental, paddingVertical: 18, borderRadius: Radius.lg, alignItems: 'center',
  },
  bookButtonText: { ...Typography.bodySemiBold, color: Palette.white },
});
