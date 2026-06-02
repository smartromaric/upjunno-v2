import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Radius } from '@/constants/theme';

const PROMOS = [
  { id: '1', code: 'BIENVENUE30', desc: '30% sur votre première course', expires: '30 Avr 2026', active: true },
  { id: '2', code: 'WEEKEND', desc: 'Livraison gratuite ce weekend', expires: '13 Avr 2026', active: true },
  { id: '3', code: 'VIP2026', desc: '500 FCFA de réduction', expires: '01 Jan 2026', active: false },
];

export default function PromoScreen() {
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState('');

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Codes promo</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Input */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Ajouter un code promo</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Entrez votre code"
              placeholderTextColor={Palette.gray400}
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={[styles.applyButton, !code && styles.applyButtonDisabled]}
              activeOpacity={0.7}
            >
              <Text style={styles.applyButtonText}>Appliquer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Active promos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mes promos</Text>
          {PROMOS.map((promo) => (
            <View
              key={promo.id}
              style={[styles.promoCard, !promo.active && styles.promoCardExpired]}
            >
              <View style={styles.promoLeft}>
                <Ionicons name="pricetag" size={18} color={promo.active ? Palette.primary : Palette.gray400} />
              </View>
              <View style={styles.promoInfo}>
                <Text style={[styles.promoCode, !promo.active && styles.promoCodeExpired]}>{promo.code}</Text>
                <Text style={styles.promoDesc}>{promo.desc}</Text>
                <Text style={styles.promoExpires}>
                  {promo.active ? `Expire le ${promo.expires}` : 'Expiré'}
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
  content: { padding: 20, gap: 24 },
  inputCard: { backgroundColor: Palette.white, borderRadius: Radius.xl, padding: 16, gap: 10 },
  inputLabel: { ...Typography.captionMedium, color: Palette.gray600 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1, backgroundColor: Palette.gray100, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.md, ...Typography.body, color: Palette.gray800, letterSpacing: 1,
  },
  applyButton: {
    backgroundColor: Palette.primary, paddingHorizontal: 18, borderRadius: Radius.md,
    justifyContent: 'center',
  },
  applyButtonDisabled: { backgroundColor: Palette.gray300 },
  applyButtonText: { ...Typography.captionMedium, color: Palette.white },
  section: { gap: 10 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  promoCard: {
    flexDirection: 'row', backgroundColor: Palette.white, borderRadius: Radius.lg,
    padding: 14, gap: 12, borderLeftWidth: 3, borderLeftColor: Palette.primary,
  },
  promoCardExpired: { opacity: 0.5, borderLeftColor: Palette.gray400 },
  promoLeft: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: Palette.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  promoInfo: { flex: 1, gap: 2 },
  promoCode: { ...Typography.bodySemiBold, color: Palette.gray800, letterSpacing: 0.5 },
  promoCodeExpired: { color: Palette.gray500 },
  promoDesc: { ...Typography.small, color: Palette.gray500 },
  promoExpires: { ...Typography.tiny, color: Palette.gray400, marginTop: 2, textTransform: 'none' },
});
