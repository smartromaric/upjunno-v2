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

const PAYMENT_METHODS = [
  { id: '1', type: 'mobile', name: 'Orange Money', number: '07 ** ** ** 45', icon: 'phone-portrait', color: '#FF6600', isDefault: true },
  { id: '2', type: 'mobile', name: 'Wave', number: '05 ** ** ** 12', icon: 'phone-portrait', color: '#1DC3E4', isDefault: false },
  { id: '3', type: 'cash', name: 'Espèces', number: '', icon: 'cash', color: Palette.vtcEco, isDefault: false },
];

export default function PaymentScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Paiement</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Crédit Upjunoo</Text>
          <Text style={styles.balanceValue}>3 500 FCFA</Text>
          <Text style={styles.balanceSource}>Parrainage + promos</Text>
        </View>

        {/* Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moyens de paiement</Text>
          {PAYMENT_METHODS.map((method) => (
            <TouchableOpacity key={method.id} style={styles.methodCard} activeOpacity={0.7}>
              <View style={[styles.methodIcon, { backgroundColor: method.color + '15' }]}>
                <Ionicons name={method.icon as any} size={20} color={method.color} />
              </View>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>{method.name}</Text>
                {method.number ? <Text style={styles.methodNumber}>{method.number}</Text> : null}
              </View>
              {method.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultText}>Par défaut</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Add */}
        <TouchableOpacity style={styles.addButton} activeOpacity={0.7}>
          <Ionicons name="add-circle-outline" size={20} color={Palette.primary} />
          <Text style={styles.addButtonText}>Ajouter Mobile Money</Text>
        </TouchableOpacity>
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
  balanceCard: {
    backgroundColor: Palette.primary, borderRadius: Radius.xl, padding: 20, alignItems: 'center', gap: 6,
  },
  balanceLabel: { ...Typography.captionMedium, color: 'rgba(255,255,255,0.7)' },
  balanceValue: { ...Typography.hero, color: Palette.white },
  balanceSource: { ...Typography.small, color: 'rgba(255,255,255,0.5)' },
  section: { gap: 10 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  methodCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Palette.white, padding: 14, borderRadius: Radius.lg,
  },
  methodIcon: {
    width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
  },
  methodInfo: { flex: 1, gap: 2 },
  methodName: { ...Typography.captionMedium, color: Palette.gray800 },
  methodNumber: { ...Typography.small, color: Palette.gray400 },
  defaultBadge: {
    backgroundColor: Palette.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full,
  },
  defaultText: { ...Typography.tiny, color: Palette.primary },
  addButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Palette.white, padding: 16, borderRadius: Radius.lg,
    borderWidth: 1.5, borderColor: Palette.primary, borderStyle: 'dashed',
  },
  addButtonText: { ...Typography.captionMedium, color: Palette.primary },
});
