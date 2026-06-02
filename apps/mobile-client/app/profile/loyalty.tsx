import React from 'react';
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

const HISTORY = [
  { id: '1', label: 'Course VTC Confort', points: '+25', date: 'Aujourd\'hui' },
  { id: '2', label: 'Course VTC Éco', points: '+15', date: 'Hier' },
  { id: '3', label: 'Livraison Moto', points: '+10', date: '09 Avr' },
  { id: '4', label: 'Réduction utilisée', points: '-500', date: '05 Avr' },
  { id: '5', label: 'Course VTC Business', points: '+40', date: '03 Avr' },
  { id: '6', label: 'Parrainage bonus', points: '+100', date: '01 Avr' },
];

const REWARDS = [
  { id: '1', name: '500 FCFA de réduction', cost: 500, icon: 'pricetag' },
  { id: '2', name: '1 000 FCFA de réduction', cost: 1000, icon: 'pricetag' },
  { id: '3', name: 'Course Éco gratuite', cost: 2000, icon: 'car-sport' },
  { id: '4', name: 'Livraison gratuite', cost: 1500, icon: 'cube' },
];

export default function LoyaltyScreen() {
  const insets = useSafeAreaInsets();
  const totalPoints = 2340;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Points de fidélité</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Points card */}
        <View style={styles.pointsCard}>
          <Ionicons name="diamond" size={32} color={Palette.white} />
          <Text style={styles.pointsValue}>{totalPoints.toLocaleString()}</Text>
          <Text style={styles.pointsLabel}>points disponibles</Text>
          <View style={styles.pointsInfo}>
            <Text style={styles.pointsInfoText}>Gagnez des points à chaque course</Text>
          </View>
        </View>

        {/* Rewards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Échanger mes points</Text>
          {REWARDS.map((reward) => (
            <View key={reward.id} style={styles.rewardCard}>
              <View style={styles.rewardIcon}>
                <Ionicons name={reward.icon as any} size={18} color={Palette.primary} />
              </View>
              <View style={styles.rewardInfo}>
                <Text style={styles.rewardName}>{reward.name}</Text>
                <Text style={styles.rewardCost}>{reward.cost} points</Text>
              </View>
              <TouchableOpacity
                style={[styles.rewardBtn, totalPoints < reward.cost && styles.rewardBtnDisabled]}
                activeOpacity={0.7}
              >
                <Text style={[styles.rewardBtnText, totalPoints < reward.cost && { color: Palette.gray400 }]}>
                  Échanger
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historique</Text>
          {HISTORY.map((item) => (
            <View key={item.id} style={styles.historyRow}>
              <View style={styles.historyInfo}>
                <Text style={styles.historyLabel}>{item.label}</Text>
                <Text style={styles.historyDate}>{item.date}</Text>
              </View>
              <Text style={[
                styles.historyPoints,
                item.points.startsWith('-') ? { color: Palette.error } : { color: Palette.vtcEco },
              ]}>
                {item.points} pts
              </Text>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  content: { padding: 20, gap: 20 },
  pointsCard: {
    backgroundColor: Palette.delivery, borderRadius: Radius.xl, padding: 28, alignItems: 'center', gap: 6,
  },
  pointsValue: { fontSize: 42, fontWeight: '800', color: Palette.white },
  pointsLabel: { ...Typography.captionMedium, color: 'rgba(255,255,255,0.8)' },
  pointsInfo: {
    backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: Radius.full, marginTop: 8,
  },
  pointsInfoText: { ...Typography.small, color: Palette.white },
  section: { gap: 10 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  rewardCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Palette.white, padding: 14, borderRadius: Radius.lg,
  },
  rewardIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: Palette.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  rewardInfo: { flex: 1, gap: 2 },
  rewardName: { ...Typography.captionMedium, color: Palette.gray800 },
  rewardCost: { ...Typography.small, color: Palette.gray400 },
  rewardBtn: {
    backgroundColor: Palette.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.full,
  },
  rewardBtnDisabled: { backgroundColor: Palette.gray200 },
  rewardBtnText: { ...Typography.smallMedium, color: Palette.white },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Palette.white, padding: 14, borderRadius: Radius.lg,
  },
  historyInfo: { gap: 2 },
  historyLabel: { ...Typography.captionMedium, color: Palette.gray800 },
  historyDate: { ...Typography.small, color: Palette.gray400 },
  historyPoints: { ...Typography.bodySemiBold },
});
