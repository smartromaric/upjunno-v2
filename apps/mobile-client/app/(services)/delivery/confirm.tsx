import React from 'react';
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
import { Palette, Typography, Radius } from '@/constants/theme';

export default function DeliveryConfirmScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirmer la livraison</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Route */}
        <View style={styles.card}>
          <View style={styles.routeContainer}>
            <View style={styles.routeDots}>
              <View style={[styles.dot, { backgroundColor: Palette.vtcEco }]} />
              <View style={styles.line} />
              <View style={[styles.dot, { backgroundColor: Palette.error }]} />
            </View>
            <View style={styles.routeTexts}>
              <View>
                <Text style={styles.routeLabel}>Récupération</Text>
                <Text style={styles.routeAddress}>Restaurant Le Patio, Zone 4</Text>
              </View>
              <View>
                <Text style={styles.routeLabel}>Livraison</Text>
                <Text style={styles.routeAddress}>Cocody Riviera 3, Rue des Jardins</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Details */}
        <View style={styles.card}>
          <View style={styles.detailRow}>
            <Ionicons name="bicycle" size={18} color={Palette.delivery} />
            <Text style={styles.detailLabel}>Véhicule</Text>
            <Text style={styles.detailValue}>Moto</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cube-outline" size={18} color={Palette.delivery} />
            <Text style={styles.detailLabel}>Colis</Text>
            <Text style={styles.detailValue}>2 plats + boissons</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={18} color={Palette.delivery} />
            <Text style={styles.detailLabel}>Estimation</Text>
            <Text style={styles.detailValue}>~15 min</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="navigate-outline" size={18} color={Palette.delivery} />
            <Text style={styles.detailLabel}>Distance</Text>
            <Text style={styles.detailValue}>4.5 km</Text>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Paiement</Text>
          <TouchableOpacity style={styles.paymentOption} activeOpacity={0.7}>
            <View style={styles.paymentIcon}>
              <Ionicons name="phone-portrait-outline" size={18} color={Palette.gray600} />
            </View>
            <Text style={styles.paymentName}>Orange Money</Text>
            <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Total</Text>
          <Text style={styles.priceValue}>1 400 FCFA</Text>
        </View>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={() => router.push('/(services)/delivery/tracking')}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmButtonText}>Confirmer la livraison</Text>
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
  routeContainer: { flexDirection: 'row', gap: 12 },
  routeDots: { alignItems: 'center', paddingTop: 4, gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  line: { width: 1.5, height: 28, backgroundColor: Palette.gray300 },
  routeTexts: { flex: 1, gap: 18 },
  routeLabel: { ...Typography.tiny, color: Palette.gray400, marginBottom: 2 },
  routeAddress: { ...Typography.captionMedium, color: Palette.gray800 },
  detailRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Palette.gray100,
  },
  detailLabel: { ...Typography.caption, color: Palette.gray500, flex: 1 },
  detailValue: { ...Typography.captionMedium, color: Palette.gray800 },
  paymentOption: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  paymentIcon: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  paymentName: { ...Typography.captionMedium, color: Palette.gray700, flex: 1 },
  bottomCTA: {
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: Palette.white,
    borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  priceRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12,
  },
  priceLabel: { ...Typography.bodySemiBold, color: Palette.gray800 },
  priceValue: { ...Typography.h2, color: Palette.gray800 },
  confirmButton: {
    backgroundColor: Palette.delivery, paddingVertical: 18, borderRadius: Radius.lg, alignItems: 'center',
  },
  confirmButtonText: { ...Typography.bodySemiBold, color: Palette.white },
});
