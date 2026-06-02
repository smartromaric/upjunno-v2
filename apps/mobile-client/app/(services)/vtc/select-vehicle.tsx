import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  TextInput,
  Animated,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapViewComponent } from '@/components/map-view';
import { useDirections } from '@/hooks/use-directions';
import { useAuth } from '@/contexts/AuthContext';
import { useRide } from '@/contexts/RideContext';
import { Palette, Typography, Radius } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 56) / 3; // 3 cards avec padding

const VTC_CATEGORIES = [
  {
    id: 'eco',
    name: 'Éco',
    price: '1 800',
    priceSuffix: 'F',
    eta: '3 min',
    icon: 'car-outline',
    color: Palette.vtcEco,
  },
  {
    id: 'confort',
    name: 'Confort',
    price: '2 500',
    priceSuffix: 'F',
    eta: '5 min',
    icon: 'car-sport-outline',
    color: Palette.primary,
    recommended: true,
  },
  {
    id: 'business',
    name: 'Business',
    price: '4 200',
    priceSuffix: 'F',
    eta: '8 min',
    icon: 'car-sport',
    color: Palette.vtcBusiness,
  },
];

const DELIVERY_CATEGORIES = [
  {
    id: 'moto',
    name: 'Moto',
    price: '1 700',
    priceSuffix: 'F',
    eta: '9 min',
    icon: 'bicycle',
    color: Palette.delivery,
  },
  {
    id: 'express',
    name: 'Express',
    price: '9 100',
    priceSuffix: 'F',
    eta: '11 min',
    icon: 'cube',
    color: Palette.error,
  },
  {
    id: 'tricycle',
    name: 'Tricycle',
    price: '1 500',
    priceSuffix: 'F',
    eta: '20 min',
    icon: 'bus',
    color: Palette.primary,
  },
  {
    id: 'voiture',
    name: 'Voiture',
    price: '2 000',
    priceSuffix: 'F',
    eta: '25 min',
    icon: 'car',
    color: Palette.vtcBusiness,
  },
];

const TABS = ['Courses', 'Livraison et Cargo'];

// Cocody Riviera 3
const ORIGIN = { latitude: 5.3637, longitude: -3.9928 };
// Plateau Cathédrale
const DESTINATION = { latitude: 5.3230, longitude: -4.0200 };

const ROUTE_INFO = {
  from: 'Cocody Riviera 3',
  to: 'Plateau Cathédrale',
  distance: '8.2 km',
  duration: '~18 min',
  arrival: '12:31',
};

export default function SelectVehicleScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const { pickup, dropoff, setTierCode, setDropoffLabel, fetchEstimate, formatPrice } = useRide();
  const params = useLocalSearchParams<{ destination?: string }>();
  const [selectedCategory, setSelectedCategory] = useState('confort');
  const [activeTab, setActiveTab] = useState('Courses');
  const [livePrices, setLivePrices] = useState<Record<string, string>>({});

  const destinationName = params.destination || dropoff.label || ROUTE_INFO.to;

  useEffect(() => {
    if (params.destination) setDropoffLabel(params.destination as string);
  }, [params.destination, setDropoffLabel]);

  useEffect(() => {
    if (!token || activeTab !== 'Courses') return;
    (async () => {
      const tiers = ['eco', 'confort', 'business'];
      const next: Record<string, string> = {};
      for (const t of tiers) {
        try {
          const est = await fetchEstimate(token, t);
          next[t] = formatPrice(est.total_price).replace(/\s*F$/, '');
        } catch {
          /* garde prix mock */
        }
      }
      setLivePrices(next);
    })();
  }, [token, activeTab, fetchEstimate, formatPrice]);

  // Fetch real route from Google Directions API
  const { coordinates: routeCoords, distance: realDistance, duration: realDuration } = useDirections(ORIGIN, DESTINATION);

  // Options
  const [silentMode, setSilentMode] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showThirdParty, setShowThirdParty] = useState(false);
  const [showNegotiate, setShowNegotiate] = useState(false);
  const [showDeliveryOptions, setShowDeliveryOptions] = useState(false);
  const [negotiatePrice, setNegotiatePrice] = useState('');
  const [negotiateActive, setNegotiateActive] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [thirdPartyName, setThirdPartyName] = useState('');
  const [thirdPartyPhone, setThirdPartyPhone] = useState('');

  const isDelivery = activeTab === 'Livraison et Cargo';
  const categories = isDelivery ? DELIVERY_CATEGORIES : VTC_CATEGORIES;
  const selectedVehicle = categories.find((v) => v.id === selectedCategory) || categories[0];

  // ── Delivery options expand ──
  const deliveryOptsHeight = useRef(new Animated.Value(0)).current;

  const expandSheet = () => {
    setShowDeliveryOptions(true);
    Animated.spring(deliveryOptsHeight, {
      toValue: 320,
      useNativeDriver: false,
      tension: 60,
      friction: 12,
    }).start();
  };

  const collapseSheet = () => {
    Animated.spring(deliveryOptsHeight, {
      toValue: 0,
      useNativeDriver: false,
      tension: 60,
      friction: 12,
    }).start(() => setShowDeliveryOptions(false));
  };

  return (
    <View style={styles.container}>
      {/* ═══ MAP AREA — Google Maps ═══ */}
      <View style={styles.mapArea}>
        <MapViewComponent
          initialRegion={{
            latitude: (ORIGIN.latitude + DESTINATION.latitude) / 2,
            longitude: (ORIGIN.longitude + DESTINATION.longitude) / 2,
            latitudeDelta: 0.06,
            longitudeDelta: 0.06,
          }}
          markers={[
            { id: 'start', coordinate: ORIGIN, title: 'Départ', color: Palette.vtcEco },
            { id: 'end', coordinate: DESTINATION, title: 'Destination', color: Palette.error },
          ]}
          polyline={routeCoords}
          polylineColor={Palette.primary}
        />

        {/* ETA badge on map */}
        <View style={styles.etaBadgeOnMap}>
          <Text style={styles.etaBadgeNumber}>{selectedVehicle.eta.replace(' min', '')}</Text>
          <Text style={styles.etaBadgeUnit}>min</Text>
        </View>

        {/* Arrival label */}
        <View style={styles.arrivalLabel}>
          <Ionicons name="flag-outline" size={10} color={Palette.gray500} />
          <Text style={styles.arrivalText}>arrivée à {ROUTE_INFO.arrival}</Text>
        </View>

        {/* Top bar */}
        <View style={[styles.topBar, { top: insets.top + 8 }]}>
          <TouchableOpacity style={styles.topBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.gray800} />
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
          <TouchableOpacity style={styles.topBtn} activeOpacity={0.7}>
            <Ionicons name="ellipsis-horizontal" size={20} color={Palette.gray600} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ═══ BOTTOM SHEET ═══ */}
      <View style={styles.bottomSheet}>
        <View style={styles.handleZone}>
          <View style={styles.handleBar} />
        </View>

        {/* Pickup / Destination info — clickable to edit */}
        <View style={styles.routeInfoSection}>
          <TouchableOpacity style={styles.routeRow} onPress={() => router.push('/(services)/vtc/search')} activeOpacity={0.7}>
            <Ionicons name="navigate" size={16} color={Palette.primary} />
            <View style={styles.routeTextCol}>
              <Text style={styles.routeLabel}>Prise en charge</Text>
              <Text style={styles.routeAddress} numberOfLines={1}>{pickup.label}</Text>
            </View>
            <Ionicons name="pencil-outline" size={14} color={Palette.gray400} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.routeRow} onPress={() => router.push('/(services)/vtc/search')} activeOpacity={0.7}>
            <Ionicons name="location" size={16} color={Palette.error} />
            <View style={styles.routeTextCol}>
              <Text style={styles.routeInfo}>≈{realDuration || ROUTE_INFO.duration} · arrivée à {ROUTE_INFO.arrival}</Text>
              <Text style={styles.routeAddress} numberOfLines={1}>{destinationName}</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.arretBtn}>Arrêts</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>

        {/* Service tabs */}
        <View style={styles.tabsRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => {
                setActiveTab(tab);
                setSelectedCategory(tab === 'Courses' ? 'confort' : 'moto');
                collapseSheet();
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Delivery header when in cargo mode */}
        {isDelivery && (
          <View style={styles.deliveryHeader}>
            <View style={styles.deliveryHeaderLeft}>
              <Text style={styles.deliveryTitle}>Livraison...</Text>
            </View>
            <View style={styles.deliveryHeaderRight}>
              <Ionicons name="flash" size={14} color={Palette.gray800} />
              <Text style={styles.deliveryPrice}>à partir de {selectedVehicle.price} F</Text>
              <Text style={styles.deliveryEta}>{selectedVehicle.eta}</Text>
            </View>
          </View>
        )}

        {/* Vehicle cards — horizontal scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.vehiclesScroll}
        >
          {categories.map((vehicle) => {
            const isSelected = selectedCategory === vehicle.id;
            return (
              <TouchableOpacity
                key={vehicle.id}
                style={[
                  styles.vehicleCard,
                  isSelected && styles.vehicleCardSelected,
                ]}
                onPress={() => {
                  setSelectedCategory(vehicle.id);
                  setTierCode(vehicle.id);
                }}
                activeOpacity={0.7}
              >
                {/* ETA badge top-left */}
                <View style={styles.vCardTop}>
                  <Text style={[styles.vEta, isSelected && { color: Palette.vtcEco, fontWeight: '700' }]}>
                    {vehicle.eta}
                  </Text>
                </View>
                {/* Car icon — large */}
                <Ionicons
                  name={vehicle.icon as any}
                  size={36}
                  color={isSelected ? vehicle.color : Palette.gray400}
                />
                {/* Name */}
                <Text style={[styles.vName, isSelected && { color: vehicle.color, fontWeight: '700' }]}>
                  {vehicle.name}
                </Text>
                {/* Price */}
                <Text style={[styles.vPrice, isSelected && { color: vehicle.color }]}>
                  {livePrices[vehicle.id] ?? vehicle.price} {vehicle.priceSuffix}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* VTC options — only in Courses mode */}
        {!isDelivery && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
            <TouchableOpacity
              style={[styles.optionPill, silentMode && styles.optionPillActive]}
              onPress={() => setSilentMode(!silentMode)}
              activeOpacity={0.7}
            >
              <Ionicons name="volume-mute" size={14} color={silentMode ? Palette.white : Palette.gray500} />
              <Text style={[styles.optionPillText, silentMode && { color: Palette.white }]}>Silencieux</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionPill} onPress={() => setShowSchedule(true)} activeOpacity={0.7}>
              <Ionicons name="calendar-outline" size={14} color={Palette.gray500} />
              <Text style={styles.optionPillText}>Planifier</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionPill} onPress={() => setShowThirdParty(true)} activeOpacity={0.7}>
              <Ionicons name="person-add-outline" size={14} color={Palette.gray500} />
              <Text style={styles.optionPillText}>Pour un tiers</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.optionPill, negotiateActive && styles.optionPillActive]}
              onPress={() => setShowNegotiate(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="swap-horizontal" size={14} color={negotiateActive ? Palette.white : Palette.gray500} />
              <Text style={[styles.optionPillText, negotiateActive && { color: Palette.white }]}>
                {negotiateActive ? `${negotiatePrice} F` : 'Négocier'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        )}

        {/* Delivery expanded options — animates in */}
        {isDelivery && (
          <Animated.View style={{ height: deliveryOptsHeight, overflow: 'hidden' }}>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.deliveryOptionsScroll}>
            {/* Porte à porte */}
            <View style={styles.deliveryOptionRow}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="home-outline" size={18} color={Palette.gray700} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.deliveryOptionTitle}>Porte à porte</Text>
                  <Text style={styles.deliveryOptionDesc}>Désactivé : descendre jusqu'à la voiture</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.toggleSmall} activeOpacity={0.7}>
                <View style={styles.toggleSmallThumb} />
              </TouchableOpacity>
            </View>

            {/* Paiement à livraison */}
            <View style={styles.deliveryOptionRow}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="wallet-outline" size={18} color={Palette.gray700} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.deliveryOptionTitle}>Paiement à livraison</Text>
                  <Text style={styles.deliveryOptionDesc}>Livraison de vos marchandises avec paiement sécurisé</Text>
                </View>
              </View>
              <Text style={styles.deliveryOptionPrice}>2000F</Text>
            </View>

            <View style={styles.deliverySectionLabel}>
              <Text style={styles.deliverySectionText}>Comment effectuer une livraison</Text>
            </View>

            {/* Urgent */}
            <View style={styles.deliveryOptionRow}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="flash" size={18} color={Palette.delivery} />
                <Text style={[styles.deliveryOptionTitle, { flex: 1 }]}>Urgent</Text>
              </View>
              <Text style={styles.deliveryOptionPrice}>2300F</Text>
            </View>

            {/* Un peu plus long */}
            <View style={styles.deliveryOptionRow}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="time-outline" size={18} color={Palette.gray500} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.deliveryOptionTitle}>Un peu plus long</Text>
                  <Text style={styles.deliveryOptionDesc}>Disponible pendant les heures de pointe</Text>
                </View>
              </View>
            </View>

            {/* En 3 heures */}
            <View style={styles.deliveryOptionRow}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="bicycle" size={18} color={Palette.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.deliveryOptionTitle}>En 3 heures</Text>
                  <Text style={styles.deliveryOptionDesc}>À moto · Récupération et livraison d'ici 15:45</Text>
                </View>
              </View>
              <Text style={styles.deliveryOptionPrice}>1700F</Text>
            </View>

            {/* Sac isotherme */}
            <View style={styles.deliveryOptionRow}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="snow-outline" size={18} color={Palette.rental} />
                <Text style={[styles.deliveryOptionTitle, { flex: 1 }]}>Sac de livraison isotherme</Text>
              </View>
              <TouchableOpacity style={styles.toggleSmall} activeOpacity={0.7}>
                <View style={styles.toggleSmallThumb} />
              </TouchableOpacity>
            </View>

            {/* Commentaire */}
            <TouchableOpacity style={styles.deliveryOptionRow} activeOpacity={0.7}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="chatbubble-outline" size={18} color={Palette.gray500} />
                <Text style={[styles.deliveryOptionTitle, { flex: 1 }]}>Commentaire à l'attention du coursier</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
            </TouchableOpacity>

            {/* Message destinataire */}
            <TouchableOpacity style={styles.deliveryOptionRow} activeOpacity={0.7}>
              <View style={styles.deliveryOptionLeft}>
                <Ionicons name="mail-outline" size={18} color={Palette.gray500} />
                <Text style={[styles.deliveryOptionTitle, { flex: 1 }]}>Message pour le destinataire</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
            </TouchableOpacity>

            <View style={{ height: 10 }} />
          </ScrollView>
          </Animated.View>
        )}

        {/* Commander button */}
        <View style={[styles.ctaRow, { paddingBottom: insets.bottom + 8 }]}>
          <TouchableOpacity style={styles.userAvatar} activeOpacity={0.7}>
            <Text style={styles.userAvatarText}>K</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.commanderButton, { backgroundColor: isDelivery ? Palette.delivery : selectedVehicle.color }]}
            onPress={() => {
              if (isDelivery && !showDeliveryOptions) {
                expandSheet();
              } else {
                setTierCode(selectedCategory);
                router.push('/(services)/vtc/confirm');
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.commanderText}>
              {isDelivery && !showDeliveryOptions ? 'Choix de la méthode de livraison' : 'Commander'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={20} color={Palette.gray500} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ═══ SCHEDULE MODAL ═══ */}
      <Modal visible={showSchedule} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Planifier la course</Text>
            <Text style={styles.modalSubtitle}>Notification de confirmation avant chaque déclenchement</Text>

            <View style={styles.modalForm}>
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Date</Text>
                <TouchableOpacity style={styles.modalInput} activeOpacity={0.7}>
                  <Ionicons name="calendar-outline" size={18} color={Palette.primary} />
                  <Text style={styles.modalInputText}>{scheduleDate || 'Choisir une date'}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Heure</Text>
                <TouchableOpacity style={styles.modalInput} activeOpacity={0.7}>
                  <Ionicons name="time-outline" size={18} color={Palette.primary} />
                  <Text style={styles.modalInputText}>{scheduleTime || 'Choisir une heure'}</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.modalLabel}>Suggestions</Text>
              <View style={styles.quickTimes}>
                {['Demain 08:00', 'Demain 12:00', 'Demain 18:00', 'Lun. 08:00'].map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={styles.quickTimeChip}
                    onPress={() => { const [d, h] = t.split(' '); setScheduleDate(d); setScheduleTime(h); }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.quickTimeText}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowSchedule(false)} activeOpacity={0.7}>
                <Text style={styles.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={() => setShowSchedule(false)} activeOpacity={0.8}>
                <Text style={styles.modalConfirmText}>Planifier</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ═══ THIRD PARTY MODAL ═══ */}
      <Modal visible={showThirdParty} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Course pour un tiers</Text>
            <Text style={styles.modalSubtitle}>Les infos seront envoyées par SMS au bénéficiaire</Text>
            <View style={styles.modalForm}>
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Nom du bénéficiaire</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="Ex: Awa Koné"
                  placeholderTextColor={Palette.gray400}
                  value={thirdPartyName}
                  onChangeText={setThirdPartyName}
                />
              </View>
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Téléphone</Text>
                <View style={styles.phoneRow}>
                  <View style={styles.phonePrefix}>
                    <Text style={styles.phonePrefixText}>🇨🇮 +225</Text>
                  </View>
                  <TextInput
                    style={[styles.modalTextInput, { flex: 1 }]}
                    placeholder="07 00 00 00 00"
                    placeholderTextColor={Palette.gray400}
                    keyboardType="phone-pad"
                    value={thirdPartyPhone}
                    onChangeText={setThirdPartyPhone}
                  />
                </View>
              </View>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowThirdParty(false)} activeOpacity={0.7}>
                <Text style={styles.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={() => setShowThirdParty(false)} activeOpacity={0.8}>
                <Text style={styles.modalConfirmText}>Confirmer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ═══ NEGOTIATE MODAL ═══ */}
      <Modal visible={showNegotiate} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Proposer votre prix</Text>
            <Text style={styles.modalSubtitle}>
              Le premier chauffeur qui accepte votre offre remporte la course
            </Text>

            <View style={styles.modalForm}>
              {/* Current price */}
              <View style={styles.negoCurrentPrice}>
                <Text style={styles.negoCurrentLabel}>Prix estimé</Text>
                <Text style={styles.negoCurrentValue}>{selectedVehicle.price} F</Text>
              </View>

              {/* Price input */}
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Votre proposition (FCFA)</Text>
                <TextInput
                  style={styles.negoPriceInput}
                  placeholder="Ex: 2 000"
                  placeholderTextColor={Palette.gray400}
                  keyboardType="number-pad"
                  value={negotiatePrice}
                  onChangeText={setNegotiatePrice}
                />
              </View>

              {/* Quick price suggestions */}
              <Text style={styles.modalLabel}>Suggestions</Text>
              <View style={styles.quickTimes}>
                {[
                  Math.round(parseInt(selectedVehicle.price.replace(/\s/g, '')) * 0.8),
                  Math.round(parseInt(selectedVehicle.price.replace(/\s/g, '')) * 0.9),
                  parseInt(selectedVehicle.price.replace(/\s/g, '')),
                  Math.round(parseInt(selectedVehicle.price.replace(/\s/g, '')) * 1.1),
                ].map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.quickTimeChip, negotiatePrice === String(p) && { backgroundColor: Palette.primary }]}
                    onPress={() => setNegotiatePrice(String(p))}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.quickTimeText, negotiatePrice === String(p) && { color: Palette.white }]}>
                      {p.toLocaleString()} F
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Info */}
              <View style={styles.negoInfo}>
                <Ionicons name="information-circle" size={16} color={Palette.gray400} />
                <Text style={styles.negoInfoText}>
                  Les chauffeurs qui acceptent la négociation verront votre offre. Un prix trop bas peut augmenter le temps d'attente.
                </Text>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  setShowNegotiate(false);
                  if (!negotiatePrice) setNegotiateActive(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>
                  {negotiateActive ? 'Désactiver' : 'Annuler'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmBtn, !negotiatePrice && { backgroundColor: Palette.gray300 }]}
                onPress={() => {
                  if (negotiatePrice) {
                    setNegotiateActive(true);
                    setShowNegotiate(false);
                  }
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.modalConfirmText}>Proposer {negotiatePrice ? `${negotiatePrice} F` : ''}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF0F2' },

  // ── MAP ──
  mapArea: { flex: 1 },
  etaBadgeOnMap: {
    position: 'absolute', top: '15%', right: 20,
    backgroundColor: Palette.vtcEco, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: Radius.lg, alignItems: 'center',
  },
  etaBadgeNumber: {
    fontSize: 18, fontWeight: '800', color: Palette.white,
  },
  etaBadgeUnit: {
    fontSize: 9, fontWeight: '600', color: 'rgba(255,255,255,0.8)',
  },
  arrivalLabel: {
    position: 'absolute', bottom: '25%', left: '35%',
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Palette.white, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.sm,
  },
  arrivalText: { ...Typography.tiny, color: Palette.gray500, textTransform: 'none', fontSize: 10 },
  topBar: {
    position: 'absolute', left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center',
  },
  topBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Palette.white,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── BOTTOM SHEET ──
  bottomSheet: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  handleZone: {
    paddingTop: 10,
    paddingBottom: 6,
    alignItems: 'center',
  },
  handleBar: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: Palette.gray300,
  },

  // Route info
  routeInfoSection: { paddingHorizontal: 16, gap: 8, marginBottom: 10 },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  routeTextCol: { flex: 1, gap: 1 },
  routeLabel: { ...Typography.tiny, color: Palette.gray400, textTransform: 'none', fontSize: 11 },
  routeInfo: { ...Typography.tiny, color: Palette.gray400, textTransform: 'none', fontSize: 11 },
  routeAddress: { ...Typography.captionMedium, color: Palette.gray800 },
  arretBtn: { ...Typography.smallMedium, color: Palette.primary, marginTop: 4 },

  // Tabs
  tabsRow: {
    flexDirection: 'row', paddingHorizontal: 16, gap: 0,
    borderBottomWidth: 1, borderBottomColor: Palette.gray100, marginBottom: 10,
  },
  tab: { paddingVertical: 10, paddingHorizontal: 16, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Palette.primary },
  tabText: { ...Typography.captionMedium, color: Palette.gray400 },
  tabTextActive: { color: Palette.primary },

  // Vehicles — horizontal cards (Yango style)
  vehiclesScroll: { paddingHorizontal: 12, gap: 6, paddingBottom: 10 },
  vehicleCard: {
    width: 95, alignItems: 'center', paddingTop: 6, paddingBottom: 10, paddingHorizontal: 4,
    borderRadius: Radius.lg, backgroundColor: Palette.white,
  },
  vehicleCardSelected: {
    borderWidth: 1.5, borderColor: Palette.gray300, backgroundColor: Palette.white,
  },
  vCardTop: {
    alignSelf: 'flex-start', paddingLeft: 6, marginBottom: 2,
  },
  vEta: {
    fontSize: 10, fontWeight: '500', color: Palette.gray400,
  },
  vName: {
    ...Typography.smallMedium, color: Palette.gray700, textAlign: 'center', marginTop: 4,
  },
  vPrice: {
    ...Typography.bodySemiBold, color: Palette.gray800, fontSize: 13, marginTop: 1,
  },

  // Options
  optionsScroll: { paddingHorizontal: 12, gap: 6, paddingBottom: 10 },
  optionPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.full,
    backgroundColor: Palette.gray100,
  },
  optionPillActive: { backgroundColor: Palette.primary },
  optionPillText: { ...Typography.small, color: Palette.gray600 },

  // CTA
  ctaRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  userAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Palette.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  userAvatarText: { ...Typography.bodySemiBold, color: Palette.white, fontSize: 14 },
  commanderButton: {
    flex: 1, paddingVertical: 16, borderRadius: Radius.lg, alignItems: 'center',
  },
  commanderText: { ...Typography.bodySemiBold, color: Palette.white },
  settingsBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── DELIVERY ──
  deliveryHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 8,
  },
  deliveryHeaderLeft: {},
  deliveryTitle: { ...Typography.h3, color: Palette.gray800 },
  deliveryHeaderRight: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  deliveryPrice: { ...Typography.bodySemiBold, color: Palette.gray800 },
  deliveryEta: { ...Typography.small, color: Palette.gray400, marginLeft: 4 },
  deliveryOptionsScroll: { maxHeight: 300, paddingHorizontal: 16 },
  deliveryOptionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: Palette.gray100,
  },
  deliveryOptionLeft: {
    flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1,
  },
  deliveryOptionTitle: { ...Typography.captionMedium, color: Palette.gray800 },
  deliveryOptionDesc: { ...Typography.small, color: Palette.gray400, marginTop: 1 },
  deliveryOptionPrice: { ...Typography.captionMedium, color: Palette.gray800 },
  deliverySectionLabel: {
    paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: Palette.gray100,
  },
  deliverySectionText: { ...Typography.small, color: Palette.gray400 },
  toggleSmall: {
    width: 42, height: 24, borderRadius: 12, backgroundColor: Palette.gray300,
    justifyContent: 'center', paddingHorizontal: 3,
  },
  toggleSmallThumb: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: Palette.white,
  },

  // ── MODALS ──
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Palette.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12,
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: Palette.gray300,
    alignSelf: 'center', marginBottom: 20,
  },
  modalTitle: { ...Typography.h2, color: Palette.gray800, marginBottom: 4 },
  modalSubtitle: { ...Typography.caption, color: Palette.gray500, marginBottom: 20, lineHeight: 20 },
  modalForm: { gap: 16, marginBottom: 24 },
  modalInputGroup: { gap: 6 },
  modalLabel: { ...Typography.captionMedium, color: Palette.gray600 },
  modalInput: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Palette.gray100,
    paddingHorizontal: 14, paddingVertical: 14, borderRadius: Radius.md, gap: 10,
  },
  modalInputText: { ...Typography.body, color: Palette.gray400 },
  modalTextInput: {
    backgroundColor: Palette.gray100, paddingHorizontal: 14, paddingVertical: 14,
    borderRadius: Radius.md, ...Typography.body, color: Palette.gray800,
  },
  phoneRow: { flexDirection: 'row', gap: 8 },
  phonePrefix: {
    backgroundColor: Palette.gray100, paddingHorizontal: 14, paddingVertical: 14,
    borderRadius: Radius.md, justifyContent: 'center',
  },
  phonePrefixText: { ...Typography.captionMedium, color: Palette.gray700 },
  quickTimes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickTimeChip: {
    backgroundColor: Palette.primaryLight, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.full,
  },
  quickTimeText: { ...Typography.smallMedium, color: Palette.primary },
  modalButtons: { flexDirection: 'row', gap: 10 },
  modalCancelBtn: {
    flex: 1, paddingVertical: 16, borderRadius: Radius.lg, backgroundColor: Palette.gray100, alignItems: 'center',
  },
  modalCancelText: { ...Typography.bodySemiBold, color: Palette.gray600 },
  modalConfirmBtn: {
    flex: 2, paddingVertical: 16, borderRadius: Radius.lg, backgroundColor: Palette.primary, alignItems: 'center',
  },
  modalConfirmText: { ...Typography.bodySemiBold, color: Palette.white },

  // ── NEGOTIATE ──
  negoCurrentPrice: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Palette.gray50, padding: 14, borderRadius: Radius.md,
  },
  negoCurrentLabel: { ...Typography.caption, color: Palette.gray500 },
  negoCurrentValue: { ...Typography.h3, color: Palette.gray800 },
  negoPriceInput: {
    backgroundColor: Palette.gray100, paddingHorizontal: 16, paddingVertical: 16,
    borderRadius: Radius.md, ...Typography.h2, color: Palette.gray800, textAlign: 'center',
    letterSpacing: 1,
  },
  negoInfo: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Palette.warningLight, padding: 12, borderRadius: Radius.md,
  },
  negoInfoText: { ...Typography.small, color: Palette.gray600, flex: 1, lineHeight: 18 },
});
