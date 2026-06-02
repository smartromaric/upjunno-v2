import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';

const TABS = ['Toutes', 'VTC', 'Livraison', 'Location'];

const MOCK_RIDES = [
  {
    id: '1',
    type: 'VTC',
    category: 'Confort',
    from: 'Cocody Riviera 3',
    to: 'Plateau Cathédrale',
    date: 'Aujourd\'hui, 14:30',
    price: '2 500 FCFA',
    status: 'completed',
    driverName: 'Kouamé Serge',
    driverScore: 94,
    icon: 'car-sport',
    color: Palette.primary,
  },
  {
    id: '2',
    type: 'Livraison',
    category: 'Moto',
    from: 'Restaurant Le Patio, Zone 4',
    to: 'Marcory Résidentiel',
    date: 'Hier, 19:15',
    price: '1 800 FCFA',
    status: 'completed',
    driverName: 'Diallo Ibrahim',
    driverScore: 88,
    icon: 'cube',
    color: Palette.delivery,
  },
  {
    id: '3',
    type: 'VTC',
    category: 'Éco',
    from: 'Aéroport FHB',
    to: 'Cocody Angré',
    date: '08 Avr, 22:00',
    price: '5 000 FCFA',
    status: 'completed',
    driverName: 'Touré Amadou',
    driverScore: 97,
    icon: 'car-sport',
    color: Palette.primary,
  },
  {
    id: '4',
    type: 'VTC',
    category: 'Business',
    from: 'Hôtel Ivoire',
    to: 'Plateau Indénié',
    date: '07 Avr, 08:45',
    price: '4 200 FCFA',
    status: 'cancelled',
    driverName: '',
    driverScore: 0,
    icon: 'car-sport',
    color: Palette.vtcBusiness,
  },
  {
    id: '5',
    type: 'Location',
    category: 'Avec chauffeur',
    from: 'Cocody Riviera 3',
    to: '—',
    date: '05 Avr, 07:00',
    price: '35 000 FCFA/jour',
    status: 'completed',
    driverName: 'Yao Christian',
    driverScore: 96,
    icon: 'key',
    color: Palette.rental,
  },
];

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Toutes');

  const filteredRides = activeTab === 'Toutes'
    ? MOCK_RIDES
    : MOCK_RIDES.filter((r) => r.type === activeTab);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Activité</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Rides List */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {filteredRides.map((ride) => (
          <TouchableOpacity key={ride.id} style={styles.rideCard} activeOpacity={0.7}>
            <View style={styles.rideHeader}>
              <View style={styles.rideTypeRow}>
                <View style={[styles.rideIcon, { backgroundColor: ride.color + '15' }]}>
                  <Ionicons name={ride.icon as any} size={18} color={ride.color} />
                </View>
                <View>
                  <Text style={styles.rideType}>{ride.type} — {ride.category}</Text>
                  <Text style={styles.rideDate}>{ride.date}</Text>
                </View>
              </View>
              <View style={[
                styles.statusBadge,
                ride.status === 'cancelled' && styles.statusBadgeCancelled,
              ]}>
                <Text style={[
                  styles.statusText,
                  ride.status === 'cancelled' && styles.statusTextCancelled,
                ]}>
                  {ride.status === 'completed' ? 'Terminée' : 'Annulée'}
                </Text>
              </View>
            </View>

            <View style={styles.routeContainer}>
              <View style={styles.routeDots}>
                <View style={[styles.routeDot, { backgroundColor: Palette.vtcEco }]} />
                <View style={styles.routeLine} />
                <View style={[styles.routeDot, { backgroundColor: Palette.error }]} />
              </View>
              <View style={styles.routeTexts}>
                <Text style={styles.routeAddress} numberOfLines={1}>{ride.from}</Text>
                <Text style={styles.routeAddress} numberOfLines={1}>{ride.to}</Text>
              </View>
            </View>

            <View style={styles.rideFooter}>
              {ride.driverName ? (
                <View style={styles.driverInfo}>
                  <View style={styles.driverAvatar}>
                    <Text style={styles.driverAvatarText}>{ride.driverName[0]}</Text>
                  </View>
                  <Text style={styles.driverName}>{ride.driverName}</Text>
                  <View style={styles.driverScoreBadge}>
                    <Ionicons name="star" size={10} color={Palette.delivery} />
                    <Text style={styles.driverScoreText}>{ride.driverScore}</Text>
                  </View>
                </View>
              ) : (
                <View />
              )}
              <Text style={styles.ridePrice}>{ride.price}</Text>
            </View>

            {ride.status === 'completed' && (
              <View style={styles.rideActions}>
                <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
                  <Ionicons name="refresh" size={14} color={Palette.primary} />
                  <Text style={styles.actionText}>Relancer</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
                  <Ionicons name="receipt-outline" size={14} color={Palette.gray500} />
                  <Text style={[styles.actionText, { color: Palette.gray500 }]}>Reçu</Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        ))}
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    ...Typography.h1,
    color: Palette.gray800,
  },
  tabs: {
    paddingBottom: 12,
  },
  tabsScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Palette.gray100,
  },
  tabActive: {
    backgroundColor: Palette.primary,
  },
  tabText: {
    ...Typography.captionMedium,
    color: Palette.gray500,
  },
  tabTextActive: {
    color: Palette.white,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  rideCard: {
    backgroundColor: Palette.white,
    borderRadius: Radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.gray200,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  rideTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rideIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rideType: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  rideDate: {
    ...Typography.small,
    color: Palette.gray400,
    marginTop: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: Palette.successLight,
  },
  statusBadgeCancelled: {
    backgroundColor: Palette.errorLight,
  },
  statusText: {
    ...Typography.tiny,
    color: Palette.success,
  },
  statusTextCancelled: {
    color: Palette.error,
  },
  routeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  routeDots: {
    alignItems: 'center',
    paddingTop: 4,
    gap: 4,
  },
  routeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  routeLine: {
    width: 1.5,
    height: 16,
    backgroundColor: Palette.gray300,
  },
  routeTexts: {
    flex: 1,
    gap: 12,
  },
  routeAddress: {
    ...Typography.caption,
    color: Palette.gray600,
  },
  rideFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  driverAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: {
    ...Typography.tiny,
    color: Palette.gray600,
  },
  driverName: {
    ...Typography.small,
    color: Palette.gray500,
  },
  driverScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  driverScoreText: {
    ...Typography.tiny,
    color: Palette.delivery,
  },
  ridePrice: {
    ...Typography.bodySemiBold,
    color: Palette.gray800,
  },
  rideActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.gray100,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    ...Typography.smallMedium,
    color: Palette.primary,
  },
});
