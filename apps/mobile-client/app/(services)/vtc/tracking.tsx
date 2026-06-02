import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapViewComponent } from '@/components/map-view';
import { useDirections } from '@/hooks/use-directions';
import { mapRideStatus, useRideTracking } from '@/hooks/use-ride-tracking';
import { useAuth } from '@/contexts/AuthContext';
import { useRide } from '@/contexts/RideContext';
import { RideDto } from '@/lib/api';
import { Palette, Typography, Radius } from '@/constants/theme';

type RideStatus = 'searching' | 'accepted' | 'arriving' | 'in_ride' | 'completed' | 'cancelled';

export default function VTCTrackingScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const { activeRide, pickup, dropoff, refreshRide, formatPrice } = useRide();
  const [status, setStatus] = useState<RideStatus>('searching');
  const [ride, setRide] = useState<RideDto | null>(activeRide);

  const ORIGIN = {
    latitude: pickup.lat,
    longitude: pickup.lng,
  };
  const DESTINATION = {
    latitude: dropoff.lat,
    longitude: dropoff.lng,
  };

  const applyRide = useCallback((r: RideDto) => {
    setRide(r);
    setStatus(mapRideStatus(r.status) as RideStatus);
  }, []);

  useEffect(() => {
    if (activeRide) applyRide(activeRide);
  }, [activeRide, applyRide]);

  useEffect(() => {
    if (!token || !ride?.id) return;
    const poll = setInterval(async () => {
      try {
        const updated = await refreshRide(token, ride.id);
        applyRide(updated);
        if (updated.status === 'completed' || updated.status === 'cancelled') {
          clearInterval(poll);
        }
      } catch {
        /* ignore */
      }
    }, 3000);
    return () => clearInterval(poll);
  }, [token, ride?.id, refreshRide, applyRide]);

  useRideTracking(ride?.id ?? null, token, (partial) => {
    if (partial.status && ride) {
      applyRide({ ...ride, status: partial.status });
    }
  });

  const statusConfig: Record<RideStatus, { label: string; sublabel: string; color: string }> = {
    searching: {
      label: 'Recherche d\'un chauffeur…',
      sublabel: 'Nous contactons les chauffeurs proches',
      color: Palette.delivery,
    },
    accepted: {
      label: 'Chauffeur en route',
      sublabel: ride?.validation_code ? `Code course : ${ride.validation_code}` : 'En attente',
      color: Palette.primary,
    },
    arriving: {
      label: 'Le chauffeur est arrivé',
      sublabel: 'Rejoignez votre véhicule',
      color: Palette.vtcEco,
    },
    in_ride: {
      label: 'En course',
      sublabel: `Destination : ${dropoff.label}`,
      color: Palette.primary,
    },
    completed: {
      label: 'Course terminée !',
      sublabel: ride?.total_price ? formatPrice(ride.total_price) : '',
      color: Palette.vtcEco,
    },
    cancelled: {
      label: 'Course annulée',
      sublabel: '',
      color: Palette.error,
    },
  };

  const currentStatus = statusConfig[status];
  const { coordinates: routeCoords } = useDirections(ORIGIN, DESTINATION);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.mapArea}>
        <MapViewComponent
          initialRegion={{
            latitude: (ORIGIN.latitude + DESTINATION.latitude) / 2,
            longitude: (ORIGIN.longitude + DESTINATION.longitude) / 2,
            latitudeDelta: 0.06,
            longitudeDelta: 0.06,
          }}
          markers={[
            { id: 'start', coordinate: ORIGIN, color: Palette.vtcEco },
            { id: 'end', coordinate: DESTINATION, color: Palette.error },
          ]}
          polyline={routeCoords}
          polylineColor={Palette.primary}
        />

        <View style={[styles.topOverlay, { top: 0 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/(tabs)')} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.gray800} />
          </TouchableOpacity>
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, { backgroundColor: currentStatus.color }]} />
            <Text style={styles.statusPillText}>{currentStatus.label}</Text>
          </View>
          <TouchableOpacity style={styles.sosButton} activeOpacity={0.7}>
            <Ionicons name="shield" size={20} color={Palette.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.bottomCard, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.statusTitle}>{currentStatus.label}</Text>
        <Text style={styles.statusSub}>{currentStatus.sublabel}</Text>
        {status === 'completed' || status === 'cancelled' ? (
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.doneBtnText}>Retour à l'accueil</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.white },
  mapArea: { flex: 1, position: 'relative' },
  topOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.full,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusPillText: { ...Typography.captionMedium, color: Palette.gray800, flex: 1 },
  sosButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomCard: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    paddingHorizontal: 24,
    paddingTop: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  statusTitle: { ...Typography.h3, color: Palette.gray800 },
  statusSub: { ...Typography.body, color: Palette.gray500, marginTop: 6, marginBottom: 16 },
  doneBtn: {
    backgroundColor: Palette.primary,
    paddingVertical: 16,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
  doneBtnText: { ...Typography.bodySemiBold, color: Palette.white },
});
