import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapViewComponent } from '@/components/map-view';
import { useDirections } from '@/hooks/use-directions';
import { Palette, Typography, Radius } from '@/constants/theme';

const ORIGIN = { latitude: 5.3120, longitude: -4.0690 }; // Yopougon
const DESTINATION = { latitude: 5.3070, longitude: -3.9850 }; // Port Treichville

type FretStatus = 'searching' | 'assigned' | 'loading' | 'in_transit' | 'delivered';

const STEPS: { id: FretStatus; label: string; icon: string }[] = [
  { id: 'searching', label: 'Recherche', icon: 'search' },
  { id: 'assigned', label: 'Chauffeur assigné', icon: 'person' },
  { id: 'loading', label: 'Chargement', icon: 'cube' },
  { id: 'in_transit', label: 'En transit', icon: 'bus' },
  { id: 'delivered', label: 'Livré', icon: 'checkmark-circle' },
];

export default function FretTrackingScreen() {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(1);
  const { coordinates: routeCoords } = useDirections(ORIGIN, DESTINATION);

  const cycleStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
    else router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <View style={styles.mapArea}>
        <MapViewComponent
          initialRegion={{
            latitude: (ORIGIN.latitude + DESTINATION.latitude) / 2,
            longitude: (ORIGIN.longitude + DESTINATION.longitude) / 2,
            latitudeDelta: 0.08,
            longitudeDelta: 0.08,
          }}
          markers={[
            { id: 'start', coordinate: ORIGIN, title: 'Chargement', color: Palette.vtcEco },
            { id: 'end', coordinate: DESTINATION, title: 'Livraison', color: Palette.error },
          ]}
          polyline={routeCoords}
          polylineColor="#8B5CF6"
        />

        <TouchableOpacity
          style={[styles.fab, { top: insets.top + 10, left: 16 }]}
          onPress={() => router.replace('/(tabs)')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.gray800} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.demoBtn} onPress={cycleStep} activeOpacity={0.7}>
          <Text style={styles.demoBtnText}>Demo: Étape suivante →</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom sheet */}
      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.handle} />

        {/* Steps */}
        <View style={styles.stepsRow}>
          {STEPS.map((step, i) => {
            const isActive = i <= currentStep;
            const isCurrent = i === currentStep;
            return (
              <View key={step.id} style={styles.stepItem}>
                <View style={[
                  styles.stepCircle,
                  isActive && { backgroundColor: '#8B5CF6' },
                  isCurrent && styles.stepCurrent,
                ]}>
                  <Ionicons name={step.icon as any} size={14} color={isActive ? Palette.white : Palette.gray400} />
                </View>
                {i < STEPS.length - 1 && (
                  <View style={[styles.stepLine, isActive && { backgroundColor: '#8B5CF6' }]} />
                )}
                <Text style={[styles.stepLabel, isActive && { color: Palette.gray800 }]} numberOfLines={2}>
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Driver info */}
        {currentStep >= 1 && (
          <View style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Ionicons name="person" size={18} color={Palette.white} />
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>Koné Mamadou</Text>
              <Text style={styles.driverVehicle}>Camionnette · AB 4567 CI</Text>
            </View>
            <View style={styles.driverActions}>
              <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                <Ionicons name="chatbubble" size={16} color={Palette.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                <Ionicons name="call" size={16} color={Palette.vtcEco} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Info */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoValue}>20 000 F</Text>
            <Text style={styles.infoLabel}>Total</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoValue}>~45 min</Text>
            <Text style={styles.infoLabel}>Estimé</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoValue}>12.5 km</Text>
            <Text style={styles.infoLabel}>Distance</Text>
          </View>
        </View>

        {currentStep === 4 && (
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <Text style={styles.doneBtnText}>Retour à l'accueil</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF0F2' },
  mapArea: { flex: 1, position: 'relative' },
  fab: {
    position: 'absolute', width: 44, height: 44, borderRadius: 22,
    backgroundColor: Palette.white, alignItems: 'center', justifyContent: 'center',
  },
  demoBtn: {
    position: 'absolute', bottom: 16, alignSelf: 'center',
    backgroundColor: Palette.white, paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full,
  },
  demoBtnText: { ...Typography.smallMedium, color: Palette.gray700 },
  bottomSheet: {
    backgroundColor: Palette.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: Palette.gray300,
    alignSelf: 'center', marginBottom: 16,
  },
  stepsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  stepItem: { alignItems: 'center', flex: 1 },
  stepCircle: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: Palette.gray200,
    alignItems: 'center', justifyContent: 'center',
  },
  stepCurrent: { borderWidth: 2, borderColor: '#8B5CF6' },
  stepLine: {
    position: 'absolute', top: 15, left: '60%', right: '-40%', height: 2,
    backgroundColor: Palette.gray200, zIndex: -1,
  },
  stepLabel: {
    ...Typography.tiny, color: Palette.gray400, marginTop: 6, textAlign: 'center',
    textTransform: 'none', fontSize: 9,
  },
  driverCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, backgroundColor: Palette.gray50, borderRadius: Radius.lg, marginBottom: 12,
  },
  driverAvatar: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: '#8B5CF6',
    alignItems: 'center', justifyContent: 'center',
  },
  driverInfo: { flex: 1, gap: 2 },
  driverName: { ...Typography.captionMedium, color: Palette.gray800 },
  driverVehicle: { ...Typography.small, color: Palette.gray500 },
  driverActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: Palette.white,
    alignItems: 'center', justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    backgroundColor: Palette.gray50, borderRadius: Radius.lg, marginBottom: 8,
  },
  infoItem: { flex: 1, alignItems: 'center', gap: 2 },
  infoValue: { ...Typography.bodySemiBold, color: Palette.gray800 },
  infoLabel: { ...Typography.small, color: Palette.gray400 },
  infoDivider: { width: 1, height: 30, backgroundColor: Palette.gray200 },
  doneBtn: {
    backgroundColor: '#8B5CF6', paddingVertical: 18, borderRadius: Radius.lg,
    alignItems: 'center', marginTop: 8,
  },
  doneBtnText: { ...Typography.bodySemiBold, color: Palette.white },
});
