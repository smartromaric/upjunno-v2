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

const EMERGENCY_CONTACTS = [
  { id: '1', name: 'Awa Koné', phone: '+225 07 12 34 56' },
  { id: '2', name: 'Moussa Diallo', phone: '+225 05 98 76 54' },
];

export default function SecurityScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sécurité & SOS</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* SOS */}
        <TouchableOpacity style={styles.sosCard} activeOpacity={0.8}>
          <View style={styles.sosIcon}>
            <Ionicons name="shield" size={28} color={Palette.white} />
          </View>
          <Text style={styles.sosTitle}>Bouton SOS</Text>
          <Text style={styles.sosSubtitle}>
            En cas d'urgence, appuyez pour partager votre position et contacter les secours
          </Text>
        </TouchableOpacity>

        {/* Emergency contacts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contacts d'urgence</Text>
          <Text style={styles.sectionSubtitle}>
            Ces contacts seront alertés quand vous activez le SOS
          </Text>
          {EMERGENCY_CONTACTS.map((contact) => (
            <View key={contact.id} style={styles.contactCard}>
              <View style={styles.contactAvatar}>
                <Text style={styles.contactAvatarText}>{contact.name[0]}</Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
              <TouchableOpacity activeOpacity={0.7}>
                <Ionicons name="trash-outline" size={18} color={Palette.error} />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addBtn} activeOpacity={0.7}>
            <Ionicons name="add-circle-outline" size={18} color={Palette.primary} />
            <Text style={styles.addBtnText}>Ajouter un contact</Text>
          </TouchableOpacity>
        </View>

        {/* Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Options de sécurité</Text>
          <View style={styles.optionCard}>
            <View style={styles.optionRow}>
              <Ionicons name="share-social-outline" size={20} color={Palette.gray600} />
              <Text style={styles.optionText}>Partage de course en temps réel</Text>
              <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
            </View>
            <View style={styles.optionDivider} />
            <View style={styles.optionRow}>
              <Ionicons name="location-outline" size={20} color={Palette.gray600} />
              <Text style={styles.optionText}>Montrer ma position exacte au chauffeur</Text>
              <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
            </View>
            <View style={styles.optionDivider} />
            <View style={styles.optionRow}>
              <Ionicons name="call-outline" size={20} color={Palette.gray600} />
              <Text style={styles.optionText}>Numéros d'urgence (Police, SAMU)</Text>
              <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
            </View>
          </View>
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
  sosCard: {
    backgroundColor: Palette.error, borderRadius: Radius.xl, padding: 24, alignItems: 'center', gap: 10,
  },
  sosIcon: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  sosTitle: { ...Typography.h2, color: Palette.white },
  sosSubtitle: { ...Typography.caption, color: 'rgba(255,255,255,0.8)', textAlign: 'center', lineHeight: 20 },
  section: { gap: 10 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  sectionSubtitle: { ...Typography.small, color: Palette.gray400, marginTop: -6 },
  contactCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Palette.white, padding: 14, borderRadius: Radius.lg,
  },
  contactAvatar: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: Palette.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  contactAvatarText: { ...Typography.captionMedium, color: Palette.primary },
  contactInfo: { flex: 1, gap: 2 },
  contactName: { ...Typography.captionMedium, color: Palette.gray800 },
  contactPhone: { ...Typography.small, color: Palette.gray400 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Palette.white, padding: 14, borderRadius: Radius.lg,
    borderWidth: 1.5, borderColor: Palette.primary, borderStyle: 'dashed',
  },
  addBtnText: { ...Typography.captionMedium, color: Palette.primary },
  optionCard: { backgroundColor: Palette.white, borderRadius: Radius.xl, overflow: 'hidden' },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16,
  },
  optionText: { ...Typography.caption, color: Palette.gray700, flex: 1 },
  optionDivider: { height: 0.5, backgroundColor: Palette.gray100, marginLeft: 48 },
});
