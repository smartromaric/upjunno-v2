import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useRide } from '@/contexts/RideContext';
import { Palette, Typography, Radius } from '@/constants/theme';

const PAYMENT_API: Record<string, string> = {
  cash: 'especes',
  orange: 'om',
  wave: 'wave',
};

const PAYMENT_METHODS = [
  { id: 'cash', name: 'Espèces', icon: 'cash-outline', selected: false },
  { id: 'orange', name: 'Orange Money', icon: 'phone-portrait-outline', selected: true },
  { id: 'wave', name: 'Wave', icon: 'phone-portrait-outline', selected: false },
];

const TIER_LABELS: Record<string, string> = {
  eco: 'Éco',
  confort: 'Confort',
  comfort_plus: 'Confort+',
  business: 'Business',
};

export default function VTCConfirmScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const { pickup, dropoff, tierCode, estimate, createRide, formatPrice, fetchEstimate } = useRide();
  const [selectedPayment, setSelectedPayment] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token && !estimate) {
      fetchEstimate(token, tierCode).catch(() => {});
    }
  }, [token, estimate, tierCode, fetchEstimate]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirmer la course</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Route Summary */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Itinéraire</Text>
          <View style={styles.routeContainer}>
            <View style={styles.routeDots}>
              <View style={[styles.dot, { backgroundColor: Palette.vtcEco }]} />
              <View style={styles.line} />
              <View style={[styles.dot, { backgroundColor: Palette.error }]} />
            </View>
            <View style={styles.routeTexts}>
              <View>
                <Text style={styles.routeLabel}>Départ</Text>
                <Text style={styles.routeAddress}>{pickup.label}</Text>
              </View>
              <View>
                <Text style={styles.routeLabel}>Destination</Text>
                <Text style={styles.routeAddress}>{dropoff.label}</Text>
              </View>
            </View>
          </View>
          <View style={styles.routeStats}>
            <View style={styles.routeStat}>
              <Ionicons name="navigate-outline" size={14} color={Palette.gray500} />
              <Text style={styles.routeStatText}>{estimate?.distance_km ?? '—'} km</Text>
            </View>
            <View style={styles.routeStat}>
              <Ionicons name="time-outline" size={14} color={Palette.gray500} />
              <Text style={styles.routeStatText}>~{estimate?.duration_min ?? '—'} min</Text>
            </View>
          </View>
        </View>

        {/* Vehicle */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Véhicule</Text>
          <View style={styles.vehicleRow}>
            <View style={[styles.vehicleIcon, { backgroundColor: Palette.primaryLight }]}>
              <Ionicons name="car-sport-outline" size={22} color={Palette.primary} />
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>{TIER_LABELS[tierCode] ?? tierCode}</Text>
              <Text style={styles.vehicleDesc}>Véhicule milieu de gamme · 4 places</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => router.back()}>
              <Text style={styles.changeText}>Changer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Paiement</Text>
          {PAYMENT_METHODS.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentRow,
                selectedPayment === method.id && styles.paymentRowSelected,
              ]}
              onPress={() => setSelectedPayment(method.id)}
              activeOpacity={0.7}
            >
              <View style={styles.paymentLeft}>
                <View style={styles.paymentIcon}>
                  <Ionicons name={method.icon as any} size={18} color={Palette.gray600} />
                </View>
                <Text style={styles.paymentName}>{method.name}</Text>
              </View>
              <View style={[
                styles.radio,
                selectedPayment === method.id && styles.radioSelected,
              ]}>
                {selectedPayment === method.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Options */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Options</Text>
          <View style={styles.optionsList}>
            <View style={styles.optionRow}>
              <Ionicons name="navigate-outline" size={18} color={Palette.gray500} />
              <Text style={styles.optionText}>Itinéraire le plus rapide</Text>
              <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
            </View>
            <View style={styles.optionRow}>
              <Ionicons name="volume-mute-outline" size={18} color={Palette.gray500} />
              <Text style={styles.optionText}>Mode silencieux désactivé</Text>
              <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
            </View>
            <View style={styles.optionRow}>
              <Ionicons name="accessibility-outline" size={18} color={Palette.gray500} />
              <Text style={styles.optionText}>Accessibilité PMR</Text>
              <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
            </View>
          </View>
        </View>

        {/* Promo code */}
        <TouchableOpacity style={styles.promoRow} activeOpacity={0.7}>
          <Ionicons name="pricetag-outline" size={18} color={Palette.primary} />
          <Text style={styles.promoText}>Ajouter un code promo</Text>
          <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.priceBreakdown}>
          <View style={styles.priceLineRow}>
            <Text style={styles.priceLineLabel}>Course {TIER_LABELS[tierCode] ?? tierCode}</Text>
            <Text style={styles.priceLineValue}>{estimate ? formatPrice(estimate.total_price) : '—'}</Text>
          </View>
          <View style={styles.priceLineRow}>
            <Text style={styles.priceLineLabel}>Frais de service</Text>
            <Text style={styles.priceLineValue}>0 FCFA</Text>
          </View>
          <View style={[styles.priceLineRow, styles.priceTotalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalPrice}>{estimate ? formatPrice(estimate.total_price) : '—'}</Text>
          </View>
        </View>
        {error ? <Text style={{ color: Palette.error, textAlign: 'center', marginBottom: 8 }}>{error}</Text> : null}
        <TouchableOpacity
          style={[styles.confirmButton, loading && { opacity: 0.7 }]}
          onPress={async () => {
            if (!token || loading) return;
            setLoading(true);
            setError(null);
            try {
              const pm = PAYMENT_API[selectedPayment] ?? 'especes';
              await createRide(token, pm);
              router.push('/(services)/vtc/tracking');
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Impossible de créer la course');
            } finally {
              setLoading(false);
            }
          }}
          activeOpacity={0.8}
          disabled={loading || !token}
        >
          <Text style={styles.confirmButtonText}>{loading ? 'Recherche chauffeur…' : 'Commander maintenant'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.gray50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: Palette.white,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    color: Palette.gray800,
  },
  content: {
    padding: 20,
    gap: 14,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: Palette.white,
    borderRadius: Radius.xl,
    padding: 16,
  },
  cardLabel: {
    ...Typography.smallMedium,
    color: Palette.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  // Route
  routeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  routeDots: {
    alignItems: 'center',
    paddingTop: 4,
    gap: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  line: {
    width: 1.5,
    height: 28,
    backgroundColor: Palette.gray300,
  },
  routeTexts: {
    flex: 1,
    gap: 16,
  },
  routeLabel: {
    ...Typography.tiny,
    color: Palette.gray400,
    marginBottom: 2,
  },
  routeAddress: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  routeStats: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.gray100,
  },
  routeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeStatText: {
    ...Typography.small,
    color: Palette.gray500,
  },
  // Vehicle
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vehicleIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleInfo: {
    flex: 1,
    gap: 2,
  },
  vehicleName: {
    ...Typography.bodySemiBold,
    color: Palette.gray800,
  },
  vehicleDesc: {
    ...Typography.small,
    color: Palette.gray400,
  },
  changeText: {
    ...Typography.captionMedium,
    color: Palette.primary,
  },
  // Payment
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    marginBottom: 4,
  },
  paymentRowSelected: {
    backgroundColor: Palette.primaryLight,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  paymentIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentName: {
    ...Typography.captionMedium,
    color: Palette.gray700,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Palette.gray300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: Palette.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Palette.primary,
  },
  // Options
  optionsList: {
    gap: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  optionText: {
    ...Typography.caption,
    color: Palette.gray600,
    flex: 1,
  },
  // Promo
  promoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    padding: 16,
    borderRadius: Radius.xl,
    gap: 10,
  },
  promoText: {
    ...Typography.captionMedium,
    color: Palette.primary,
    flex: 1,
  },
  // Bottom
  bottomCTA: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Palette.white,
    borderTopWidth: 1,
    borderTopColor: Palette.gray100,
  },
  priceBreakdown: {
    gap: 6,
    marginBottom: 14,
  },
  priceLineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceLineLabel: {
    ...Typography.caption,
    color: Palette.gray500,
  },
  priceLineValue: {
    ...Typography.caption,
    color: Palette.gray600,
  },
  priceTotalRow: {
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: Palette.gray100,
  },
  totalLabel: {
    ...Typography.bodySemiBold,
    color: Palette.gray800,
  },
  totalPrice: {
    ...Typography.h2,
    color: Palette.gray800,
  },
  confirmButton: {
    backgroundColor: Palette.primary,
    paddingVertical: 18,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
  confirmButtonText: {
    ...Typography.bodySemiBold,
    color: Palette.white,
  },
});
