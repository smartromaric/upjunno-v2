import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Radius } from '@/constants/theme';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>À propos</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Logo */}
        <View style={styles.logoSection}>
          <View style={styles.logoCard}>
            <Image
              source={require('@/assets/logo/logo.png')}
              style={styles.logo}
              contentFit="contain"
            />
          </View>
          <Text style={styles.tagline}>La mobilité réinventée</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        {/* Links */}
        <View style={styles.linksCard}>
          {[
            { icon: 'globe-outline', label: 'Site web', value: 'upjunoo.pro' },
            { icon: 'document-text-outline', label: 'Conditions d\'utilisation', value: '' },
            { icon: 'shield-checkmark-outline', label: 'Politique de confidentialité', value: '' },
            { icon: 'star-outline', label: 'Noter l\'application', value: '' },
            { icon: 'share-social-outline', label: 'Partager l\'application', value: '' },
          ].map((item, index, arr) => (
            <TouchableOpacity key={item.label} style={styles.linkRow} activeOpacity={0.7}>
              <Ionicons name={item.icon as any} size={20} color={Palette.gray600} />
              <Text style={styles.linkText}>{item.label}</Text>
              {item.value ? (
                <Text style={styles.linkValue}>{item.value}</Text>
              ) : (
                <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.copyright}>© 2026 Upjunoo Pro. Tous droits réservés.</Text>
        <Text style={styles.location}>Abidjan, Côte d'Ivoire</Text>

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
  logoSection: { alignItems: 'center', gap: 8, paddingVertical: 20 },
  logoCard: {
    backgroundColor: Palette.primary, paddingHorizontal: 24, paddingVertical: 16,
    borderRadius: Radius.xl,
  },
  logo: { width: 160, height: 40 },
  tagline: { ...Typography.caption, color: Palette.gray500, fontStyle: 'italic' },
  version: { ...Typography.small, color: Palette.gray400 },
  linksCard: { backgroundColor: Palette.white, borderRadius: Radius.xl, overflow: 'hidden' },
  linkRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 15, paddingHorizontal: 16,
    borderBottomWidth: 0.5, borderBottomColor: Palette.gray100,
  },
  linkText: { ...Typography.caption, color: Palette.gray700, flex: 1 },
  linkValue: { ...Typography.small, color: Palette.primary },
  copyright: { ...Typography.small, color: Palette.gray400, textAlign: 'center' },
  location: { ...Typography.small, color: Palette.gray300, textAlign: 'center', marginTop: -12 },
});
