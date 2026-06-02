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

const REFERRALS = [
  { id: '1', name: 'Awa K.', status: 'completed', earned: '1 000 FCFA', date: 'Hier' },
  { id: '2', name: 'Moussa D.', status: 'pending', earned: '—', date: '08 Avr' },
  { id: '3', name: 'Marie T.', status: 'completed', earned: '1 000 FCFA', date: '02 Avr' },
];

export default function ReferralScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Parrainage</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Hero */}
        <View style={styles.heroCard}>
          <Ionicons name="people" size={40} color={Palette.white} />
          <Text style={styles.heroTitle}>Invitez vos amis</Text>
          <Text style={styles.heroSubtitle}>
            Gagnez 1 000 FCFA de crédit pour chaque ami qui fait sa première course
          </Text>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>KEVINE2026</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Ionicons name="copy-outline" size={18} color={Palette.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>Amis invités</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>2 000</Text>
            <Text style={styles.statLabel}>FCFA gagnés</Text>
          </View>
        </View>

        {/* Share buttons */}
        <View style={styles.shareRow}>
          <TouchableOpacity style={[styles.shareBtn, { backgroundColor: '#25D366' }]} activeOpacity={0.7}>
            <Ionicons name="logo-whatsapp" size={20} color={Palette.white} />
            <Text style={styles.shareBtnText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.shareBtn, { backgroundColor: Palette.primary }]} activeOpacity={0.7}>
            <Ionicons name="share-social" size={20} color={Palette.white} />
            <Text style={styles.shareBtnText}>Partager</Text>
          </TouchableOpacity>
        </View>

        {/* History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historique</Text>
          {REFERRALS.map((ref) => (
            <View key={ref.id} style={styles.refCard}>
              <View style={styles.refAvatar}>
                <Text style={styles.refAvatarText}>{ref.name[0]}</Text>
              </View>
              <View style={styles.refInfo}>
                <Text style={styles.refName}>{ref.name}</Text>
                <Text style={styles.refDate}>{ref.date}</Text>
              </View>
              <View style={styles.refRight}>
                <Text style={[
                  styles.refStatus,
                  ref.status === 'completed' ? { color: Palette.vtcEco } : { color: Palette.delivery },
                ]}>
                  {ref.status === 'completed' ? ref.earned : 'En attente'}
                </Text>
              </View>
            </View>
          ))}
        </View>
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
  content: { padding: 20, gap: 16 },
  heroCard: {
    backgroundColor: Palette.primary, borderRadius: Radius.xl, padding: 24, alignItems: 'center', gap: 10,
  },
  heroTitle: { ...Typography.h2, color: Palette.white },
  heroSubtitle: { ...Typography.caption, color: 'rgba(255,255,255,0.8)', textAlign: 'center', lineHeight: 20 },
  codeBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: Radius.md,
    marginTop: 6,
  },
  codeText: { ...Typography.h3, color: Palette.white, letterSpacing: 1 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1, backgroundColor: Palette.white, borderRadius: Radius.lg, padding: 16, alignItems: 'center', gap: 4,
  },
  statValue: { ...Typography.h2, color: Palette.gray800 },
  statLabel: { ...Typography.small, color: Palette.gray400 },
  shareRow: { flexDirection: 'row', gap: 10 },
  shareBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: Radius.lg,
  },
  shareBtnText: { ...Typography.captionMedium, color: Palette.white },
  section: { gap: 10 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  refCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Palette.white, padding: 14, borderRadius: Radius.lg,
  },
  refAvatar: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: Palette.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  refAvatarText: { ...Typography.captionMedium, color: Palette.primary },
  refInfo: { flex: 1, gap: 2 },
  refName: { ...Typography.captionMedium, color: Palette.gray800 },
  refDate: { ...Typography.small, color: Palette.gray400 },
  refRight: {},
  refStatus: { ...Typography.captionMedium },
});
