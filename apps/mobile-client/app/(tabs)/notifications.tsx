import React from 'react';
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

const MOCK_NOTIFICATIONS = [
  {
    id: '1',
    type: 'ride',
    title: 'Course terminée',
    body: 'Votre trajet vers Plateau Cathédrale est terminé. Montant : 2 500 FCFA',
    time: 'Il y a 2h',
    read: false,
    icon: 'checkmark-circle',
    color: Palette.success,
  },
  {
    id: '2',
    type: 'promo',
    title: '🎉 Offre spéciale weekend',
    body: 'Livraison gratuite ce weekend avec le code WEEKEND. Profitez-en !',
    time: 'Il y a 5h',
    read: false,
    icon: 'gift',
    color: Palette.delivery,
  },
  {
    id: '3',
    type: 'scheduled',
    title: 'Course programmée demain',
    body: 'Cocody Riviera 3 → Plateau à 08:00. Confirmez pour maintenir la réservation.',
    time: 'Hier, 20:00',
    read: true,
    icon: 'calendar',
    color: Palette.primary,
    hasAction: true,
    actionText: 'Confirmer',
  },
  {
    id: '4',
    type: 'referral',
    title: 'Parrainage réussi !',
    body: 'Votre ami Awa a rejoint Upjunoo Pro. Vous avez gagné 1 000 FCFA de crédit.',
    time: 'Hier, 14:30',
    read: true,
    icon: 'people',
    color: Palette.vtcBusiness,
  },
  {
    id: '5',
    type: 'ride',
    title: 'Score mis à jour',
    body: 'Bravo ! Votre score est passé à 92/100 grâce à vos bonnes évaluations.',
    time: '08 Avr',
    read: true,
    icon: 'star',
    color: Palette.delivery,
  },
  {
    id: '6',
    type: 'system',
    title: 'Nouvelle fonctionnalité',
    body: 'Vous pouvez maintenant partager votre course en temps réel avec vos proches.',
    time: '07 Avr',
    read: true,
    icon: 'megaphone',
    color: Palette.gray500,
  },
];

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();

  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read);
  const read = MOCK_NOTIFICATIONS.filter((n) => n.read);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity activeOpacity={0.7}>
          <Text style={styles.markAllRead}>Tout marquer lu</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {unread.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Nouvelles</Text>
            {unread.map((notif) => (
              <NotifCard key={notif.id} notif={notif} />
            ))}
          </View>
        )}

        {read.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Plus tôt</Text>
            {read.map((notif) => (
              <NotifCard key={notif.id} notif={notif} />
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function NotifCard({ notif }: { notif: typeof MOCK_NOTIFICATIONS[0] }) {
  return (
    <TouchableOpacity
      style={[styles.notifCard, !notif.read && styles.notifCardUnread]}
      activeOpacity={0.7}
    >
      <View style={[styles.notifIcon, { backgroundColor: notif.color + '15' }]}>
        <Ionicons name={notif.icon as any} size={20} color={notif.color} />
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={[styles.notifTitle, !notif.read && styles.notifTitleUnread]} numberOfLines={1}>
            {notif.title}
          </Text>
          {!notif.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notifBody} numberOfLines={2}>{notif.body}</Text>
        <View style={styles.notifFooter}>
          <Text style={styles.notifTime}>{notif.time}</Text>
          {notif.hasAction && (
            <TouchableOpacity style={styles.notifAction} activeOpacity={0.7}>
              <Text style={styles.notifActionText}>{notif.actionText}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    ...Typography.h1,
    color: Palette.gray800,
  },
  markAllRead: {
    ...Typography.captionMedium,
    color: Palette.primary,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    ...Typography.smallMedium,
    color: Palette.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  notifCard: {
    flexDirection: 'row',
    padding: 14,
    borderRadius: Radius.lg,
    gap: 12,
    marginBottom: 6,
  },
  notifCardUnread: {
    backgroundColor: Palette.primaryLight,
  },
  notifIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  notifContent: {
    flex: 1,
    gap: 4,
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  notifTitle: {
    ...Typography.captionMedium,
    color: Palette.gray700,
    flex: 1,
  },
  notifTitleUnread: {
    color: Palette.gray800,
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.primary,
  },
  notifBody: {
    ...Typography.small,
    color: Palette.gray500,
    lineHeight: 18,
  },
  notifFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  notifTime: {
    ...Typography.small,
    color: Palette.gray400,
  },
  notifAction: {
    backgroundColor: Palette.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  notifActionText: {
    ...Typography.smallMedium,
    color: Palette.white,
  },
});
