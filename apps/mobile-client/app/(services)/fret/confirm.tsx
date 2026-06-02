import React, { useState } from 'react';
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

export default function FretConfirmScreen() {
  const insets = useSafeAreaInsets();
  const [selectedPayment, setSelectedPayment] = useState('orange');

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirmer le fret</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Route */}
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
                <Text style={styles.routeLabel}>Chargement</Text>
                <Text style={styles.routeAddress}>Zone Industrielle de Yopougon</Text>
              </View>
              <View>
                <Text style={styles.routeLabel}>Livraison</Text>
                <Text style={styles.routeAddress}>Port d'Abidjan, Treichville</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Détails</Text>
          <View style={styles.detailRow}>
            <Ionicons name="bus" size={18} color="#8B5CF6" />
            <Text style={styles.detailLabel}>Véhicule</Text>
            <Text style={styles.detailValue}>Camionnette (1.5T)</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cube-outline" size={18} color="#8B5CF6" />
            <Text style={styles.detailLabel}>Marchandise</Text>
            <Text style={styles.detailValue}>Marchandises</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="people-outline" size={18} color="#8B5CF6" />
            <Text style={styles.detailLabel}>Manutention</Text>
            <Text style={styles.detailValue}>Oui (+5 000 F)</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="shield-checkmark-outline" size={18} color="#8B5CF6" />
            <Text style={styles.detailLabel}>Assurance</Text>
            <Text style={styles.detailValue}>Non</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={18} color="#8B5CF6" />
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>Maintenant</Text>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Paiement</Text>
          {[
            { id: 'cash', name: 'Espèces', icon: 'cash-outline' },
            { id: 'orange', name: 'Orange Money', icon: 'phone-portrait-outline' },
            { id: 'wave', name: 'Wave', icon: 'phone-portrait-outline' },
          ].map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[styles.paymentRow, selectedPayment === method.id && styles.paymentRowSelected]}
              onPress={() => setSelectedPayment(method.id)}
              activeOpacity={0.7}
            >
              <Ionicons name={method.icon as any} size={18} color={Palette.gray600} />
              <Text style={styles.paymentName}>{method.name}</Text>
              <View style={[styles.radio, selectedPayment === method.id && styles.radioSelected]}>
                {selectedPayment === method.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Note */}
        <View style={styles.noteCard}>
          <Ionicons name="information-circle" size={18} color="#8B5CF6" />
          <Text style={styles.noteText}>
            Un chauffeur vous contactera pour confirmer les détails du chargement. Le prix final peut varier selon le poids réel.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.priceBreakdown}>
          <View style={styles.priceLineRow}>
            <Text style={styles.priceLineLabel}>Transport Camionnette</Text>
            <Text style={styles.priceLineValue}>15 000 FCFA</Text>
          </View>
          <View style={styles.priceLineRow}>
            <Text style={styles.priceLineLabel}>Manutention</Text>
            <Text style={styles.priceLineValue}>5 000 FCFA</Text>
          </View>
          <View style={[styles.priceLineRow, styles.priceTotalRow]}>
            <Text style={styles.totalLabel}>Total estimé</Text>
            <Text style={styles.totalPrice}>20 000 FCFA</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={() => router.push('/(services)/fret/tracking')}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmButtonText}>Confirmer la demande</Text>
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
    paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: Palette.gray100,
  },
  detailLabel: { ...Typography.caption, color: Palette.gray500, flex: 1 },
  detailValue: { ...Typography.captionMedium, color: Palette.gray800 },
  paymentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, paddingHorizontal: 12, borderRadius: Radius.md, marginBottom: 4,
  },
  paymentRowSelected: { backgroundColor: '#F3EEFF' },
  paymentName: { ...Typography.captionMedium, color: Palette.gray700, flex: 1 },
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Palette.gray300,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: '#8B5CF6' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#8B5CF6' },
  noteCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#F3EEFF', padding: 14, borderRadius: Radius.lg,
  },
  noteText: { ...Typography.small, color: Palette.gray700, flex: 1, lineHeight: 18 },
  bottomCTA: {
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: Palette.white,
    borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  priceBreakdown: { gap: 6, marginBottom: 14 },
  priceLineRow: { flexDirection: 'row', justifyContent: 'space-between' },
  priceLineLabel: { ...Typography.caption, color: Palette.gray500 },
  priceLineValue: { ...Typography.caption, color: Palette.gray600 },
  priceTotalRow: { paddingTop: 8, marginTop: 4, borderTopWidth: 1, borderTopColor: Palette.gray100 },
  totalLabel: { ...Typography.bodySemiBold, color: Palette.gray800 },
  totalPrice: { ...Typography.h2, color: '#8B5CF6' },
  confirmButton: {
    backgroundColor: '#8B5CF6', paddingVertical: 18, borderRadius: Radius.lg, alignItems: 'center',
  },
  confirmButtonText: { ...Typography.bodySemiBold, color: Palette.white },
});
