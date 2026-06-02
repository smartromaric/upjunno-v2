import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';
import { AfricanPattern } from '@/components/african-pattern';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ── Mock Data ────────────────────────────────────────────────
const MOCK_USER = { firstName: 'Kévine', score: 92 };

const SERVICES = [
  {
    id: 'vtc',
    title: 'VTC',
    subtitle: 'Transport',
    icon: 'car-sport',
    color: Palette.primary,
    bgColor: Palette.primaryLight,
    route: '/(services)/vtc/search',
  },
  {
    id: 'delivery',
    title: 'Livraison',
    subtitle: 'Colis & Repas',
    icon: 'bicycle',
    color: Palette.delivery,
    bgColor: '#FFF8EB',
    route: '/(services)/delivery/setup',
  },
  {
    id: 'rental',
    title: 'Location',
    subtitle: 'Véhicules',
    icon: 'key',
    color: Palette.rental,
    bgColor: '#E8FAFE',
    route: '/(services)/rental/browse',
  },
  {
    id: 'fret',
    title: 'Fret',
    subtitle: 'Transport lourd',
    icon: 'boat',
    color: '#8B5CF6',
    bgColor: '#F3EEFF',
    route: '/(services)/fret/request',
  },
];

const QUICK_ACTIONS = [
  { id: '1', label: 'Maison', icon: 'home', address: 'Cocody, Riviera 3', dest: 'Cocody Riviera 3, Rue des Jardins' },
  { id: '2', label: 'Bureau', icon: 'briefcase', address: 'Plateau, Rue du Commerce', dest: 'Plateau, Rue du Commerce' },
  { id: '3', label: 'Ajouter', icon: 'add', address: '', dest: '' },
];

const PROMOS = [
  {
    id: '1',
    title: '30% de réduction',
    subtitle: 'Sur votre première course VTC',
    code: 'BIENVENUE30',
    color: Palette.primary,
  },
  {
    id: '2',
    title: 'Livraison gratuite',
    subtitle: 'Pour toute commande ce weekend',
    code: 'WEEKEND',
    color: Palette.delivery,
  },
  {
    id: '3',
    title: '500 FCFA offerts',
    subtitle: 'Parrainez un ami maintenant',
    code: 'PARRAIN500',
    color: Palette.vtcBusiness,
  },
];

const RECENT_RIDES = [
  {
    id: '1',
    type: 'VTC',
    from: 'Cocody Riviera 3',
    to: 'Plateau Cathédrale',
    date: 'Hier, 14:30',
    price: '2 500 FCFA',
    icon: 'car-sport',
  },
  {
    id: '2',
    type: 'Livraison',
    from: 'Restaurant Le Patio',
    to: 'Marcory Zone 4',
    date: '09 Avr, 19:15',
    price: '1 800 FCFA',
    icon: 'cube',
  },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    if (action.icon === 'add') {
      router.push('/profile/addresses' as any);
    } else {
      // Aller directement sur la map avec Commander (skip la recherche)
      router.push({
        pathname: '/(services)/vtc/select-vehicle',
        params: { destination: action.dest },
      } as any);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with african pattern */}
        <View style={styles.headerSection}>
          <AfricanPattern color={Palette.primary} opacity={0.05} />
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>Bonjour,</Text>
              <Text style={styles.userName}>{MOCK_USER.firstName} 👋</Text>
            </View>
            <View style={styles.headerRight}>
              <View style={styles.scoreChip}>
                <Ionicons name="star" size={14} color={Palette.primary} />
                <Text style={styles.scoreText}>{MOCK_USER.score}</Text>
              </View>
              <TouchableOpacity style={styles.avatarButton} activeOpacity={0.7}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>K</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <TouchableOpacity
            style={styles.searchBar}
            activeOpacity={0.8}
            onPress={() => router.push('/(services)/vtc/search' as any)}
          >
            <Ionicons name="search" size={20} color={Palette.gray400} />
            <Text style={styles.searchText}>Où allez-vous ?</Text>
            <View style={styles.searchMapBadge}>
              <Ionicons name="map-outline" size={14} color={Palette.primary} />
              <Text style={styles.searchMapText}>Carte</Text>
            </View>
          </TouchableOpacity>

          {/* Quick Addresses */}
          <View style={styles.quickActions}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickAction}
                activeOpacity={0.7}
                onPress={() => handleQuickAction(action)}
              >
                <View style={[
                  styles.quickActionIcon,
                  action.icon === 'add' && styles.quickActionIconAdd,
                ]}>
                  <Ionicons
                    name={action.icon as any}
                    size={18}
                    color={action.icon === 'add' ? Palette.primary : Palette.gray600}
                  />
                </View>
                <Text style={styles.quickActionLabel} numberOfLines={1}>{action.label}</Text>
                {action.address ? (
                  <Text style={styles.quickActionAddress} numberOfLines={1}>{action.address}</Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Services — compact row like Yango */}
        <View style={styles.servicesSection}>
          <View style={styles.servicesRow}>
            {SERVICES.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceItem}
                activeOpacity={0.7}
                onPress={() => router.push(service.route as any)}
              >
                <View style={[styles.serviceIconBox, { backgroundColor: service.bgColor }]}>
                  <Ionicons name={service.icon as any} size={26} color={service.color} />
                </View>
                <Text style={styles.serviceName}>{service.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Promos — full-bleed carousel, pas de bordures latérales */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { paddingHorizontal: 20 }]}>
            <Text style={styles.sectionTitle}>Offres du moment</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.seeAll}>Tout voir</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={SCREEN_WIDTH - 40}
            snapToAlignment="start"
            contentContainerStyle={styles.promosScroll}
          >
            {PROMOS.map((promo) => (
              <View key={promo.id} style={[styles.promoCard, { backgroundColor: promo.color }]}>
                <AfricanPattern color="#FFFFFF" opacity={0.08} />
                <View style={styles.promoContent}>
                  <Text style={styles.promoTitle}>{promo.title}</Text>
                  <Text style={styles.promoSubtitle}>{promo.subtitle}</Text>
                  <View style={styles.promoCodeChip}>
                    <Text style={styles.promoCode}>{promo.code}</Text>
                  </View>
                </View>
                <View style={styles.promoDecoration}>
                  <Ionicons name="gift" size={60} color="rgba(255,255,255,0.15)" />
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Recent */}
        <View style={[styles.section, { paddingHorizontal: 20 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Courses récentes</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/(tabs)/activity' as any)}>
              <Text style={styles.seeAll}>Tout voir</Text>
            </TouchableOpacity>
          </View>
          {RECENT_RIDES.map((ride) => (
            <TouchableOpacity key={ride.id} style={styles.rideCard} activeOpacity={0.7}>
              <View style={styles.rideIconContainer}>
                <Ionicons name={ride.icon as any} size={20} color={Palette.primary} />
              </View>
              <View style={styles.rideInfo}>
                <Text style={styles.rideType}>{ride.type}</Text>
                <Text style={styles.rideRoute} numberOfLines={1}>{ride.from} → {ride.to}</Text>
                <Text style={styles.rideDate}>{ride.date}</Text>
              </View>
              <View style={styles.rideRight}>
                <Text style={styles.ridePrice}>{ride.price}</Text>
                <Ionicons name="refresh" size={16} color={Palette.primary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Referral Banner */}
        <View style={{ paddingHorizontal: 20 }}>
          <TouchableOpacity style={styles.referralBanner} activeOpacity={0.8}>
            <View style={styles.referralLeft}>
              <Ionicons name="people" size={24} color={Palette.primary} />
            </View>
            <View style={styles.referralContent}>
              <Text style={styles.referralTitle}>Parrainez un ami</Text>
              <Text style={styles.referralSubtitle}>Gagnez 1 000 FCFA de crédit pour chaque ami invité</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Palette.gray400} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  // Header section with pattern
  headerSection: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginBottom: 20,
  },
  headerLeft: {},
  greeting: {
    ...Typography.caption,
    color: Palette.gray500,
  },
  userName: {
    ...Typography.h2,
    color: Palette.gray800,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scoreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    gap: 4,
  },
  scoreText: {
    ...Typography.smallMedium,
    color: Palette.primary,
  },
  avatarButton: {},
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.bodySemiBold,
    color: Palette.white,
  },
  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.gray100,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: Radius.lg,
    gap: 12,
    marginBottom: 20,
  },
  searchText: {
    ...Typography.body,
    color: Palette.gray400,
    flex: 1,
  },
  searchMapBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    gap: 4,
  },
  searchMapText: {
    ...Typography.smallMedium,
    color: Palette.primary,
  },
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionIconAdd: {
    backgroundColor: Palette.primaryLight,
    borderWidth: 1.5,
    borderColor: Palette.primary,
    borderStyle: 'dashed',
  },
  quickActionLabel: {
    ...Typography.smallMedium,
    color: Palette.gray800,
  },
  quickActionAddress: {
    ...Typography.small,
    color: Palette.gray400,
    fontSize: 10,
  },
  // Section
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Palette.gray800,
    marginBottom: 2,
  },
  seeAll: {
    ...Typography.captionMedium,
    color: Palette.primary,
  },
  // Services — compact row
  servicesSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  servicesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  serviceItem: {
    alignItems: 'center',
    gap: 8,
  },
  serviceIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    ...Typography.smallMedium,
    color: Palette.gray800,
  },
  // Promos — full bleed, no side borders
  promosScroll: {
    paddingLeft: 20,
    paddingRight: 20,
    gap: 12,
  },
  promoCard: {
    width: SCREEN_WIDTH - 52,
    borderRadius: Radius.xl,
    padding: 20,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  promoContent: {
    flex: 1,
    gap: 6,
    zIndex: 1,
  },
  promoTitle: {
    ...Typography.h3,
    color: Palette.white,
  },
  promoSubtitle: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.8)',
  },
  promoCodeChip: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    marginTop: 6,
  },
  promoCode: {
    ...Typography.smallMedium,
    color: Palette.white,
  },
  promoDecoration: {
    justifyContent: 'center',
    marginLeft: 8,
    zIndex: 1,
  },
  // Recent rides
  rideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Palette.gray100,
    gap: 12,
  },
  rideIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rideInfo: {
    flex: 1,
    gap: 2,
  },
  rideType: {
    ...Typography.smallMedium,
    color: Palette.primary,
  },
  rideRoute: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  rideDate: {
    ...Typography.small,
    color: Palette.gray400,
  },
  rideRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  ridePrice: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  // Referral
  referralBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    padding: 16,
    borderRadius: Radius.xl,
    gap: 12,
  },
  referralLeft: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  referralContent: {
    flex: 1,
  },
  referralTitle: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  referralSubtitle: {
    ...Typography.small,
    color: Palette.gray500,
    marginTop: 2,
  },
});
