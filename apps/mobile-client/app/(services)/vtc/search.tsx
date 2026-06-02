import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Modal,
  Keyboard,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapViewComponent } from '@/components/map-view';
import { useReverseGeocode } from '@/hooks/use-reverse-geocode';
import { useNearbyPOIs } from '@/hooks/use-nearby-pois';
import { useRide } from '@/contexts/RideContext';
import { Palette, Typography, Radius } from '@/constants/theme';

const { width: SW, height: SH } = Dimensions.get('window');
const BOTTOM_CARD_HEIGHT = 200;

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SAVED_PLACES = [
  { id: 's1', name: 'Maison', address: 'Cocody Riviera 3, Rue des Jardins', icon: 'home' },
  { id: 's2', name: 'Bureau', address: 'Plateau, Rue du Commerce', icon: 'briefcase' },
];

const RECENT_PLACES = [
  { id: '1', name: 'Appartement Kevine Ghoussoub', address: 'Abidjan, Rue B86' },
  { id: '2', name: 'Gare Utb Adjamé', address: 'Avenue 13, 329' },
  { id: '3', name: 'Abidjan', address: '' },
  { id: '4', name: 'Résidencete Akissi Delta', address: 'Abidjan' },
  { id: '5', name: 'Ave Djidji Ayökwe 774', address: 'La commune Marcory, Abidjan' },
  { id: '6', name: 'Chu d\'Angré', address: 'Quartier de la Djorobité I, Cocody, Abidjan' },
  { id: '7', name: 'Centre Commercial Cap Sud', address: 'Marcory, Bd VGE' },
  { id: '8', name: 'Aéroport FHB', address: 'Port-Bouët' },
];

const ABIDJAN = { latitude: 5.3600, longitude: -4.0083 };

export default function VTCSearchScreen() {
  const insets = useSafeAreaInsets();
  const { setDropoffLabel } = useRide();
  const params = useLocalSearchParams<{ destination?: string }>();
  const [pickup, setPickup] = useState('Position actuelle');
  const [destination, setDestination] = useState(params.destination || '');
  const [showMap, setShowMap] = useState(false);
  const [mapTarget, setMapTarget] = useState<'pickup' | 'destination'>('destination');
  const [focusedInput, setFocusedInput] = useState<'pickup' | 'destination'>('destination');
  const [snappedPOI, setSnappedPOI] = useState<string | null>(null);

  // Reverse geocoding & nearby POIs for map picker
  const { address: geoAddress, geocode } = useReverseGeocode();
  const { pois, fetchPOIs, checkSnap } = useNearbyPOIs();
  const lastSnapRef = useRef<string | null>(null);

  const handleMapRegionChange = useCallback((region: { latitude: number; longitude: number }) => {
    geocode(region.latitude, region.longitude);
    fetchPOIs(region.latitude, region.longitude);

    const snap = checkSnap(region.latitude, region.longitude);
    if (snap && snap.id !== lastSnapRef.current) {
      lastSnapRef.current = snap.id;
      setSnappedPOI(snap.name);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (!snap) {
      lastSnapRef.current = null;
      setSnappedPOI(null);
    }
  }, [geocode, fetchPOIs, checkSnap]);

  const handleSelectPlace = (name: string) => {
    setDestination(name);
    setDropoffLabel(name);
    router.push({ pathname: '/(services)/vtc/select-vehicle', params: { destination: name } });
  };

  const handleOpenMap = (target: 'pickup' | 'destination') => {
    setMapTarget(target);
    setShowMap(true);
  };

  const handleMapSelect = () => {
    setShowMap(false);
    if (mapTarget === 'pickup') {
      setPickup('Position choisie sur la carte');
    } else {
      setDestination('Position choisie sur la carte');
      router.push('/(services)/vtc/select-vehicle');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.gray800} />
          </TouchableOpacity>
        </View>

        {/* Input fields */}
        <View style={styles.inputsSection}>
          <View style={styles.inputsCard}>
            {/* Pickup */}
            <View style={styles.inputRow}>
              <View style={styles.dotCol}>
                <View style={[styles.dot, { backgroundColor: Palette.gray800 }]} />
              </View>
              <TextInput
                style={styles.input}
                value={pickup}
                onChangeText={setPickup}
                placeholder="Position actuelle"
                placeholderTextColor={Palette.gray400}
                onFocus={() => setFocusedInput('pickup')}
              />
              {focusedInput === 'pickup' && (
                <TouchableOpacity
                  style={styles.carteBadge}
                  onPress={() => handleOpenMap('pickup')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="map-outline" size={13} color={Palette.primary} />
                  <Text style={styles.carteBadgeText}>Carte</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.inputDivider} />

            {/* Destination */}
            <View style={styles.inputRow}>
              <View style={styles.dotCol}>
                <Ionicons name="search" size={15} color={Palette.gray400} />
              </View>
              <TextInput
                style={styles.input}
                value={destination}
                onChangeText={setDestination}
                placeholder="Où allez-vous ?"
                placeholderTextColor={Palette.gray400}
                autoFocus={!params.destination}
                onFocus={() => setFocusedInput('destination')}
              />
              {focusedInput === 'destination' && (
                <TouchableOpacity
                  style={styles.carteBadge}
                  onPress={() => handleOpenMap('destination')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="map-outline" size={13} color={Palette.primary} />
                  <Text style={styles.carteBadgeText}>Carte</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Add stop */}
          <TouchableOpacity style={styles.addStop} activeOpacity={0.7}>
            <Ionicons name="add-circle-outline" size={18} color={Palette.primary} />
            <Text style={styles.addStopText}>Ajouter un arrêt</Text>
          </TouchableOpacity>
        </View>

        {/* Places list */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
          >
            {/* Saved */}
            {SAVED_PLACES.map((place) => (
              <TouchableOpacity
                key={place.id}
                style={styles.placeRow}
                onPress={() => handleSelectPlace(place.name)}
                activeOpacity={0.7}
              >
                <View style={styles.placeIconSaved}>
                  <Ionicons name={place.icon as any} size={16} color={Palette.primary} />
                </View>
                <View style={styles.placeInfo}>
                  <Text style={styles.placeName} numberOfLines={1}>{place.name}</Text>
                  <Text style={styles.placeAddress} numberOfLines={1}>{place.address}</Text>
                </View>
              </TouchableOpacity>
            ))}

            {/* Divider */}
            <View style={styles.sectionDivider} />

            {/* Recent / Suggestions */}
            {RECENT_PLACES.map((place) => (
              <TouchableOpacity
                key={place.id}
                style={styles.placeRow}
                onPress={() => handleSelectPlace(place.name)}
                activeOpacity={0.7}
              >
                <View style={styles.placeIcon}>
                  <Ionicons name="location-outline" size={16} color={Palette.gray500} />
                </View>
                <View style={styles.placeInfo}>
                  <Text style={styles.placeName} numberOfLines={1}>{place.name}</Text>
                  {place.address ? (
                    <Text style={styles.placeAddress} numberOfLines={1}>{place.address}</Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            ))}

            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>

        {/* ═══ MAP MODAL — Style Yango ═══ */}
        <Modal visible={showMap} animationType="slide" statusBarTranslucent>
          <StatusBar style="dark" />
          <View style={styles.mapModal}>
            {/* Map takes ALL the space, goes under notch */}
            <MapViewComponent
              initialRegion={{
                latitude: 5.3600,
                longitude: -4.0083,
                latitudeDelta: 0.012,
                longitudeDelta: 0.012,
              }}
              onRegionChangeComplete={handleMapRegionChange}
              style={{ flex: 1 }}
            />

            {/* ── Overlays on top of map ── */}

            {/* Blurred glass bar under notch / Dynamic Island */}
            <BlurView
              intensity={80}
              tint="light"
              style={[styles.mNotchBar, { height: insets.top }]}
            />

            {/* "Balayez pour déplacer" hint */}
            <View style={[styles.mSwipeHint, { top: insets.top + 46 }]}>
              <Text style={styles.mSwipeText}>Balayez pour déplacer la carte</Text>
            </View>

            {/* Back button — below notch, easy to reach */}
            <TouchableOpacity
              style={[styles.mFab, { top: insets.top + 8, left: 16 }]}
              onPress={() => setShowMap(false)}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={22} color={Palette.gray800} />
            </TouchableOpacity>

            {/* Center pin group — positioned at visual center (accounting for bottom card) */}
            <View style={[styles.mPinGroup, { top: (SH - BOTTOM_CARD_HEIGHT) / 2 - 70 }]} pointerEvents="none">
              {/* Info bubble */}
              <View style={styles.mBubble}>
                <View style={styles.mBubbleRow}>
                  <Ionicons name="car-outline" size={13} color={Palette.gray600} />
                  <Text style={styles.mBubbleInfo}>Durée du trajet : 18 min.</Text>
                </View>
                <Text style={styles.mBubblePrice}>à partir de 1 800F</Text>
                {/* Triangle arrow */}
                <View style={styles.mBubbleArrow} />
              </View>
              {/* Pin stick + dot */}
              <View style={styles.mPinStick} />
              <View style={styles.mPinDot} />
            </View>

            {/* Nearby POI snap dots */}
            {pois.map((poi) => (
              <View
                key={poi.id}
                style={[styles.mSnapDot, {
                  // Approximate position — in real app, use map coordinate projection
                  top: (SH - BOTTOM_CARD_HEIGHT) / 2 + Math.random() * 80 - 40,
                  left: SW / 2 + Math.random() * 120 - 60,
                }]}
                pointerEvents="none"
              />
            ))}

            {/* Snapped POI label */}
            {snappedPOI && (
              <View style={[styles.mSnapLabel, { top: (SH - BOTTOM_CARD_HEIGHT) / 2 + 30 }]}>
                <Ionicons name="location" size={12} color={Palette.primary} />
                <Text style={styles.mSnapLabelText}>{snappedPOI}</Text>
              </View>
            )}

            {/* My location FAB */}
            <TouchableOpacity
              style={[styles.mFab, { bottom: BOTTOM_CARD_HEIGHT + 16, right: 16 }]}
              activeOpacity={0.7}
            >
              <Ionicons name="locate" size={20} color={Palette.primary} />
            </TouchableOpacity>

            {/* ── Bottom card ── */}
            <View style={[styles.mBottomCard, { paddingBottom: insets.bottom + 12 }]}>
              <Text style={styles.mBottomTitle}>
                {mapTarget === 'pickup' ? 'Adresse de départ ?' : 'Adresse de destination ?'}
              </Text>
              <TouchableOpacity style={styles.mAddressRow} activeOpacity={0.7}>
                <View style={styles.mAddrDots}>
                  <View style={styles.mAddrDot} />
                  <View style={styles.mAddrDot} />
                </View>
                <View style={styles.mAddrInfo}>
                  <Text style={styles.mAddrLine1}>{geoAddress.shortName}</Text>
                  <Text style={styles.mAddrLine2}>{geoAddress.fullName}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.mTermineBtn} onPress={handleMapSelect} activeOpacity={0.8}>
                <Text style={styles.mTermineText}>Terminé</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  // Header
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Inputs
  inputsSection: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  inputsCard: {
    backgroundColor: Palette.gray50,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    minHeight: 50,
  },
  dotCol: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  input: {
    flex: 1,
    ...Typography.caption,
    color: Palette.gray800,
    paddingVertical: 14,
    paddingHorizontal: 6,
  },
  inputDivider: {
    height: 0.5,
    backgroundColor: Palette.gray200,
    marginLeft: 46,
    marginRight: 12,
  },
  carteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    gap: 4,
  },
  carteBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.primary,
  },
  addStop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingLeft: 46,
  },
  addStopText: {
    ...Typography.captionMedium,
    color: Palette.primary,
  },
  // List
  listContent: {
    paddingHorizontal: 8,
  },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 12,
    gap: 12,
  },
  placeIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeIconSaved: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeInfo: {
    flex: 1,
    gap: 1,
  },
  placeName: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  placeAddress: {
    ...Typography.small,
    color: Palette.gray400,
  },
  sectionDivider: {
    height: 0.5,
    backgroundColor: Palette.gray200,
    marginHorizontal: 12,
    marginVertical: 6,
  },
  // ── Map modal (Yango style) ──
  mapModal: {
    flex: 1,
    backgroundColor: '#e8e8e8',
  },
  // Translucent notch overlay
  mNotchBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    zIndex: 20,
  },
  // Swipe hint
  mSwipeHint: {
    position: 'absolute', alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: Radius.full, zIndex: 15,
  },
  mSwipeText: {
    ...Typography.small, color: Palette.white, fontWeight: '500',
  },
  // Float buttons (back, locate)
  mFab: {
    position: 'absolute', width: 44, height: 44, borderRadius: 22,
    backgroundColor: Palette.white, alignItems: 'center', justifyContent: 'center',
    zIndex: 15,
  },
  // Center pin group
  mPinGroup: {
    position: 'absolute', left: SW / 2 - 65, width: 130,
    alignItems: 'center', zIndex: 10,
  },
  mBubble: {
    backgroundColor: Palette.white, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: Radius.md, alignItems: 'center', marginBottom: 2,
  },
  mBubbleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  mBubbleInfo: {
    fontSize: 10, fontWeight: '500', color: Palette.gray600,
  },
  mBubblePrice: {
    ...Typography.smallMedium, color: Palette.gray800, marginTop: 2,
  },
  mBubbleArrow: {
    position: 'absolute', bottom: -5, width: 10, height: 10,
    backgroundColor: Palette.white,
    transform: [{ rotate: '45deg' }],
  },
  mPinStick: {
    width: 2, height: 22, backgroundColor: Palette.primary,
  },
  mPinDot: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: Palette.primary, borderWidth: 2.5, borderColor: Palette.white,
  },
  // Snap dots
  mSnapDot: {
    position: 'absolute', width: 8, height: 8, borderRadius: 4,
    backgroundColor: Palette.gray400 + '60', borderWidth: 1, borderColor: Palette.white,
  },
  mSnapLabel: {
    position: 'absolute', alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Palette.white, paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: Radius.full, zIndex: 12,
  },
  mSnapLabelText: {
    ...Typography.smallMedium, color: Palette.primary,
  },
  // Bottom card
  mBottomCard: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Palette.white,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingHorizontal: 20, paddingTop: 20, gap: 14,
  },
  mBottomTitle: {
    ...Typography.h2, color: Palette.gray800,
  },
  mAddressRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4,
  },
  mAddrDots: { gap: 3 },
  mAddrDot: {
    width: 4, height: 4, borderRadius: 2, backgroundColor: Palette.gray800,
  },
  mAddrInfo: { flex: 1, gap: 1 },
  mAddrLine1: { ...Typography.small, color: Palette.gray500 },
  mAddrLine2: { ...Typography.captionMedium, color: Palette.gray800 },
  mTermineBtn: {
    backgroundColor: Palette.primary, paddingVertical: 18,
    borderRadius: Radius.lg, alignItems: 'center',
  },
  mTermineText: {
    ...Typography.bodySemiBold, color: Palette.white,
  },
});
