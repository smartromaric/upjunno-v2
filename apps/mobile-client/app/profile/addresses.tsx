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

const ADDRESSES = [
  { id: '1', label: 'Maison', address: 'Cocody Riviera 3, Rue des Jardins', icon: 'home', isDefault: true },
  { id: '2', label: 'Bureau', address: 'Plateau, Rue du Commerce, Immeuble Alpha', icon: 'briefcase', isDefault: false },
  { id: '3', label: 'Salle de sport', address: 'Cocody Angré, City Gym', icon: 'fitness', isDefault: false },
];

const SUGGESTED = [
  { id: 's1', address: 'Marcory Zone 4', visits: 12 },
  { id: 's2', address: 'Aéroport FHB', visits: 5 },
];

export default function AddressesScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes adresses</Text>
        <TouchableOpacity activeOpacity={0.7}>
          <Ionicons name="add-circle-outline" size={24} color={Palette.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Saved */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enregistrées</Text>
          {ADDRESSES.map((addr) => (
            <TouchableOpacity key={addr.id} style={styles.addressCard} activeOpacity={0.7}>
              <View style={styles.addressIcon}>
                <Ionicons name={addr.icon as any} size={18} color={Palette.primary} />
              </View>
              <View style={styles.addressInfo}>
                <View style={styles.addressLabelRow}>
                  <Text style={styles.addressLabel}>{addr.label}</Text>
                  {addr.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultBadgeText}>Par défaut</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.addressText}>{addr.address}</Text>
              </View>
              <TouchableOpacity activeOpacity={0.7}>
                <Ionicons name="ellipsis-vertical" size={18} color={Palette.gray400} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* Suggested */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Suggestions</Text>
          <Text style={styles.sectionSubtitle}>Adresses fréquemment visitées</Text>
          {SUGGESTED.map((sug) => (
            <TouchableOpacity key={sug.id} style={styles.suggestedCard} activeOpacity={0.7}>
              <View style={styles.suggestedIcon}>
                <Ionicons name="trending-up" size={16} color={Palette.delivery} />
              </View>
              <View style={styles.suggestedInfo}>
                <Text style={styles.suggestedAddress}>{sug.address}</Text>
                <Text style={styles.suggestedVisits}>{sug.visits} visites</Text>
              </View>
              <TouchableOpacity style={styles.saveBtn} activeOpacity={0.7}>
                <Text style={styles.saveBtnText}>Nommer</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.white },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...Typography.h3, color: Palette.gray800 },
  content: { padding: 20, gap: 28 },
  section: { gap: 12 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  sectionSubtitle: { ...Typography.small, color: Palette.gray400, marginTop: -6 },
  addressCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.gray200,
  },
  addressIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: Palette.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  addressInfo: { flex: 1, gap: 4 },
  addressLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addressLabel: { ...Typography.captionMedium, color: Palette.gray800 },
  defaultBadge: {
    backgroundColor: Palette.primaryLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.xs,
  },
  defaultBadgeText: { fontSize: 9, fontWeight: '600', color: Palette.primary },
  addressText: { ...Typography.small, color: Palette.gray500 },
  suggestedCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: Radius.lg, backgroundColor: Palette.warningLight,
  },
  suggestedIcon: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: Palette.white,
    alignItems: 'center', justifyContent: 'center',
  },
  suggestedInfo: { flex: 1, gap: 2 },
  suggestedAddress: { ...Typography.captionMedium, color: Palette.gray800 },
  suggestedVisits: { ...Typography.small, color: Palette.gray500 },
  saveBtn: {
    backgroundColor: Palette.delivery, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full,
  },
  saveBtnText: { ...Typography.smallMedium, color: Palette.white },
});
