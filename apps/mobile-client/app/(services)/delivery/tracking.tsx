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
import { Palette, Typography, Radius } from '@/constants/theme';

type DeliveryStatus = 'searching' | 'picking_up' | 'delivering' | 'delivered';

const STEPS: { id: DeliveryStatus; label: string; icon: string }[] = [
  { id: 'searching', label: 'Recherche livreur', icon: 'search' },
  { id: 'picking_up', label: 'Récupération', icon: 'cube' },
  { id: 'delivering', label: 'En livraison', icon: 'bicycle' },
  { id: 'delivered', label: 'Livré !', icon: 'checkmark-circle' },
];

export default function DeliveryTrackingScreen() {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(1); // 0-3

  const cycleStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Map */}
      <View style={styles.mapArea}>
        <Ionicons name="map" size={50} color={Palette.delivery + '30'} />
        <Text style={styles.mapText}>Suivi en temps réel</Text>
        <TouchableOpacity style={styles.demoBtn} onPress={cycleStep} activeOpacity={0.7}>
          <Text style={styles.demoBtnText}>Demo: Étape suivante →</Text>
        </TouchableOpacity>

        <View style={[styles.topBar, { top: 0 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.replace('/(tabs)')} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.gray800} />
          </TouchableOpacity>
          <View style={styles.etaChip}>
            <Ionicons name="time" size={14} color={Palette.delivery} />
            <Text style={styles.etaText}>~12 min</Text>
          </View>
        </View>
      </View>

      {/* Bottom */}
      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.handle} />

        {/* Steps */}
        <View style={styles.stepsContainer}>
          {STEPS.map((step, index) => {
            const isActive = index <= currentStep;
            const isCurrent = index === currentStep;
            return (
              <View key={step.id} style={styles.stepItem}>
                <View style={[
                  styles.stepDot,
                  isActive && { backgroundColor: Palette.delivery },
                  isCurrent && styles.stepDotCurrent,
                ]}>
                  <Ionicons
                    name={step.icon as any}
                    size={14}
                    color={isActive ? Palette.white : Palette.gray400}
                  />
                </View>
                {index < STEPS.length - 1 && (
                  <View style={[styles.stepLine, isActive && { backgroundColor: Palette.delivery }]} />
                )}
                <Text style={[styles.stepLabel, isActive && { color: Palette.gray800 }]}>
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Driver */}
        {currentStep >= 1 && (
          <View style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Text style={styles.driverAvatarText}>DI</Text>
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>Diallo Ibrahim</Text>
              <Text style={styles.driverVehicle}>Moto · Score 88</Text>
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

        {currentStep === 3 && (
          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => router.replace('/(tabs)')}
            activeOpacity={0.8}
          >
            <Text style={styles.doneButtonText}>Retour à l'accueil</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.gray100 },
  mapArea: {
    flex: 1, backgroundColor: '#FFF8EB', justifyContent: 'center', alignItems: 'center',
  },
  mapText: { ...Typography.caption, color: Palette.delivery, marginTop: 8 },
  demoBtn: {
    backgroundColor: Palette.delivery + '20', paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: Radius.full, marginTop: 12,
  },
  demoBtnText: { ...Typography.smallMedium, color: Palette.delivery },
  topBar: {
    position: 'absolute', left: 16, right: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Palette.white,
    alignItems: 'center', justifyContent: 'center',
  },
  etaChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Palette.white,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.full, gap: 6,
  },
  etaText: { ...Typography.captionMedium, color: Palette.gray800 },
  bottomSheet: {
    backgroundColor: Palette.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: Palette.gray300,
    alignSelf: 'center', marginBottom: 20,
  },
  stepsContainer: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20,
  },
  stepItem: {
    alignItems: 'center', flex: 1,
  },
  stepDot: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: Palette.gray200,
    alignItems: 'center', justifyContent: 'center',
  },
  stepDotCurrent: {
    borderWidth: 2, borderColor: Palette.delivery,
  },
  stepLine: {
    position: 'absolute', top: 15, left: '60%', right: '-40%', height: 2,
    backgroundColor: Palette.gray200, zIndex: -1,
  },
  stepLabel: {
    ...Typography.tiny, color: Palette.gray400, marginTop: 6, textAlign: 'center',
    textTransform: 'none',
  },
  driverCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, backgroundColor: Palette.gray50, borderRadius: Radius.lg, marginBottom: 16,
  },
  driverAvatar: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: Palette.delivery,
    alignItems: 'center', justifyContent: 'center',
  },
  driverAvatarText: { ...Typography.bodySemiBold, color: Palette.white, fontSize: 14 },
  driverInfo: { flex: 1, gap: 2 },
  driverName: { ...Typography.captionMedium, color: Palette.gray800 },
  driverVehicle: { ...Typography.small, color: Palette.gray500 },
  driverActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: Palette.white,
    alignItems: 'center', justifyContent: 'center',
  },
  doneButton: {
    backgroundColor: Palette.delivery, paddingVertical: 18, borderRadius: Radius.lg, alignItems: 'center',
  },
  doneButtonText: { ...Typography.bodySemiBold, color: Palette.white },
});
