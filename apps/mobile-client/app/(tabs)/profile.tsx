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
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';

const MOCK_USER = {
  firstName: 'Kévine',
  lastName: 'Kotuto',
  phone: '+225 07 00 00 00 00',
  score: 92,
  rides: 47,
  points: 2340,
};

const MENU_SECTIONS = [
  {
    title: 'Compte',
    items: [
      { id: 'edit', icon: 'person-outline', label: 'Modifier le profil', route: '/profile/edit' },
      { id: 'addresses', icon: 'location-outline', label: 'Adresses enregistrées', route: '/profile/addresses', badge: '3' },
      { id: 'payment', icon: 'wallet-outline', label: 'Moyens de paiement', route: '/profile/payment' },
    ],
  },
  {
    title: 'Avantages',
    items: [
      { id: 'promo', icon: 'pricetag-outline', label: 'Codes promo', route: '/profile/promo' },
      { id: 'referral', icon: 'people-outline', label: 'Parrainage', route: '/profile/referral', badge: '1 000 FCFA' },
      { id: 'loyalty', icon: 'diamond-outline', label: 'Points de fidélité', route: '/profile/loyalty', badge: '2 340 pts' },
    ],
  },
  {
    title: 'Aide',
    items: [
      { id: 'support', icon: 'chatbubble-outline', label: 'Support', route: '/profile/support' },
      { id: 'sos', icon: 'shield-outline', label: 'Sécurité & SOS', route: '/profile/security' },
      { id: 'about', icon: 'information-circle-outline', label: 'À propos', route: '/profile/about' },
    ],
  },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profil</Text>
        </View>

        {/* User Card */}
        <TouchableOpacity
          style={styles.userCard}
          activeOpacity={0.8}
          onPress={() => router.push('/profile/edit' as any)}
        >
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>
              {MOCK_USER.firstName[0]}{MOCK_USER.lastName[0]}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{MOCK_USER.firstName} {MOCK_USER.lastName}</Text>
            <Text style={styles.userPhone}>{MOCK_USER.phone}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Palette.gray400} />
        </TouchableOpacity>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Palette.primaryLight }]}>
              <Ionicons name="star" size={18} color={Palette.primary} />
            </View>
            <Text style={styles.statValue}>{MOCK_USER.score}</Text>
            <Text style={styles.statLabel}>Score</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Palette.successLight }]}>
              <Ionicons name="car-sport" size={18} color={Palette.success} />
            </View>
            <Text style={styles.statValue}>{MOCK_USER.rides}</Text>
            <Text style={styles.statLabel}>Courses</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Palette.warningLight }]}>
              <Ionicons name="diamond" size={18} color={Palette.warning} />
            </View>
            <Text style={styles.statValue}>{MOCK_USER.points.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.menuItem,
                    index < section.items.length - 1 && styles.menuItemBorder,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => router.push(item.route as any)}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIconContainer}>
                      <Ionicons name={item.icon as any} size={20} color={Palette.gray600} />
                    </View>
                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                  </View>
                  <View style={styles.menuItemRight}>
                    {item.badge && (
                      <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                    <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color={Palette.error} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Upjunoo Pro v1.0.0</Text>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.gray50,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    ...Typography.h1,
    color: Palette.gray800,
  },
  // User Card
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    padding: 16,
    borderRadius: Radius.xl,
    gap: 14,
    marginBottom: 16,
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    ...Typography.h3,
    color: Palette.white,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    ...Typography.h3,
    color: Palette.gray800,
  },
  userPhone: {
    ...Typography.caption,
    color: Palette.gray500,
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.white,
    borderRadius: Radius.lg,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    ...Typography.h3,
    color: Palette.gray800,
  },
  statLabel: {
    ...Typography.small,
    color: Palette.gray400,
  },
  // Menu
  menuSection: {
    marginBottom: 20,
  },
  menuSectionTitle: {
    ...Typography.smallMedium,
    color: Palette.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  menuCard: {
    backgroundColor: Palette.white,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.gray100,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Palette.gray50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemLabel: {
    ...Typography.captionMedium,
    color: Palette.gray700,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuBadge: {
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  menuBadgeText: {
    ...Typography.tiny,
    color: Palette.primary,
  },
  // Logout
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    marginBottom: 8,
  },
  logoutText: {
    ...Typography.captionMedium,
    color: Palette.error,
  },
  version: {
    ...Typography.small,
    color: Palette.gray400,
    textAlign: 'center',
    marginBottom: 12,
  },
});
