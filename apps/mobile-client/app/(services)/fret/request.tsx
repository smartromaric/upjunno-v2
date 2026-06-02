import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Radius } from '@/constants/theme';

const FRET_VEHICLES = [
  {
    id: 'camionnette',
    name: 'Camionnette',
    desc: 'Jusqu\'à 1.5T · Déménagement, meubles',
    icon: 'car',
    capacity: '1.5 tonnes',
    price: '15 000',
  },
  {
    id: 'camion_moyen',
    name: 'Camion moyen',
    desc: 'Jusqu\'à 5T · Marchandises, palettes',
    icon: 'bus',
    capacity: '5 tonnes',
    price: '35 000',
  },
  {
    id: 'camion_gros',
    name: 'Gros porteur',
    desc: 'Jusqu\'à 20T · Conteneurs, fret lourd',
    icon: 'boat',
    capacity: '20 tonnes',
    price: '75 000',
  },
];

const CARGO_TYPES = ['Marchandises', 'Meubles', 'Matériaux', 'Électroménager', 'Autre'];

export default function FretRequestScreen() {
  const insets = useSafeAreaInsets();
  const [selectedVehicle, setSelectedVehicle] = useState('camionnette');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [cargoType, setCargoType] = useState('Marchandises');
  const [description, setDescription] = useState('');
  const [needHelpers, setNeedHelpers] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transport de fret</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Vehicle selection */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Type de véhicule</Text>
            {FRET_VEHICLES.map((vehicle) => {
              const isSelected = selectedVehicle === vehicle.id;
              return (
                <TouchableOpacity
                  key={vehicle.id}
                  style={[styles.vehicleCard, isSelected && styles.vehicleCardSelected]}
                  onPress={() => setSelectedVehicle(vehicle.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.vehicleIcon, isSelected && { backgroundColor: '#F3EEFF' }]}>
                    <Ionicons name={vehicle.icon as any} size={24} color={isSelected ? '#8B5CF6' : Palette.gray500} />
                  </View>
                  <View style={styles.vehicleInfo}>
                    <Text style={styles.vehicleName}>{vehicle.name}</Text>
                    <Text style={styles.vehicleDesc}>{vehicle.desc}</Text>
                  </View>
                  <View style={styles.vehiclePriceCol}>
                    <Text style={[styles.vehiclePrice, isSelected && { color: '#8B5CF6' }]}>{vehicle.price}</Text>
                    <Text style={styles.vehicleCurrency}>FCFA</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Addresses */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Itinéraire</Text>
            <View style={styles.addressSection}>
              <View style={styles.addressRow}>
                <View style={[styles.addressDot, { backgroundColor: Palette.vtcEco }]} />
                <TextInput
                  style={styles.addressInput}
                  placeholder="Adresse de chargement"
                  placeholderTextColor={Palette.gray400}
                  value={pickup}
                  onChangeText={setPickup}
                />
              </View>
              <View style={styles.addressDivider} />
              <View style={styles.addressRow}>
                <View style={[styles.addressDot, { backgroundColor: Palette.error }]} />
                <TextInput
                  style={styles.addressInput}
                  placeholder="Adresse de livraison"
                  placeholderTextColor={Palette.gray400}
                  value={dropoff}
                  onChangeText={setDropoff}
                />
              </View>
            </View>
          </View>

          {/* Cargo type */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Type de marchandise</Text>
            <View style={styles.chipsRow}>
              {CARGO_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, cargoType === type && styles.chipActive]}
                  onPress={() => setCargoType(type)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, cargoType === type && styles.chipTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Description du chargement</Text>
            <TextInput
              style={styles.descInput}
              placeholder="Poids estimé, dimensions, précautions..."
              placeholderTextColor={Palette.gray400}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Options */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Options</Text>

            <TouchableOpacity
              style={styles.optionRow}
              onPress={() => setNeedHelpers(!needHelpers)}
              activeOpacity={0.7}
            >
              <Ionicons name="people-outline" size={20} color={Palette.gray600} />
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Manutentionnaires</Text>
                <Text style={styles.optionDesc}>Aide au chargement/déchargement (+5 000 FCFA)</Text>
              </View>
              <View style={[styles.toggle, needHelpers && styles.toggleActive]}>
                <View style={[styles.toggleThumb, needHelpers && styles.toggleThumbActive]} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} activeOpacity={0.7}>
              <Ionicons name="calendar-outline" size={20} color={Palette.gray600} />
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Planifier</Text>
                <Text style={styles.optionDesc}>{scheduleDate || 'Maintenant'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} activeOpacity={0.7}>
              <Ionicons name="shield-checkmark-outline" size={20} color={Palette.gray600} />
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Assurance marchandise</Text>
                <Text style={styles.optionDesc}>Protection jusqu'à 500 000 FCFA (+2 500 FCFA)</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.gray400} />
            </TouchableOpacity>
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>

        {/* Bottom CTA */}
        <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Estimation</Text>
            <Text style={styles.priceValue}>
              {FRET_VEHICLES.find((v) => v.id === selectedVehicle)?.price} FCFA
            </Text>
          </View>
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => router.push('/(services)/fret/confirm')}
            activeOpacity={0.8}
          >
            <Text style={styles.confirmButtonText}>Demander un devis</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.gray50 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 4, paddingBottom: 14, backgroundColor: Palette.white,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...Typography.h3, color: Palette.gray800 },
  content: { padding: 20, gap: 14 },
  card: { backgroundColor: Palette.white, borderRadius: Radius.xl, padding: 16 },
  cardLabel: {
    ...Typography.smallMedium, color: Palette.gray400, textTransform: 'uppercase',
    letterSpacing: 0.5, marginBottom: 12,
  },
  // Vehicles
  vehicleCard: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: Radius.lg,
    borderWidth: 1.5, borderColor: Palette.gray200, gap: 12, marginBottom: 8,
  },
  vehicleCardSelected: { borderColor: '#8B5CF6', backgroundColor: '#FAFAFF' },
  vehicleIcon: {
    width: 48, height: 48, borderRadius: 14, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  vehicleInfo: { flex: 1, gap: 2 },
  vehicleName: { ...Typography.bodySemiBold, color: Palette.gray800 },
  vehicleDesc: { ...Typography.small, color: Palette.gray400 },
  vehiclePriceCol: { alignItems: 'flex-end' },
  vehiclePrice: { ...Typography.h3, color: Palette.gray800 },
  vehicleCurrency: { ...Typography.tiny, color: Palette.gray400 },
  // Addresses
  addressSection: { gap: 0 },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addressDot: { width: 10, height: 10, borderRadius: 5 },
  addressInput: {
    flex: 1, backgroundColor: Palette.gray100, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.md, ...Typography.caption, color: Palette.gray800,
  },
  addressDivider: {
    width: 1.5, height: 12, backgroundColor: Palette.gray300, marginLeft: 4, marginVertical: 2,
  },
  // Cargo chips
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: Radius.full,
    backgroundColor: Palette.gray100,
  },
  chipActive: { backgroundColor: '#8B5CF6' },
  chipText: { ...Typography.smallMedium, color: Palette.gray600 },
  chipTextActive: { color: Palette.white },
  // Description
  descInput: {
    backgroundColor: Palette.gray100, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.md, ...Typography.caption, color: Palette.gray800, minHeight: 80,
  },
  // Options
  optionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: Palette.gray100,
  },
  optionInfo: { flex: 1, gap: 2 },
  optionTitle: { ...Typography.captionMedium, color: Palette.gray800 },
  optionDesc: { ...Typography.small, color: Palette.gray400 },
  toggle: {
    width: 46, height: 26, borderRadius: 13, backgroundColor: Palette.gray300,
    justifyContent: 'center', paddingHorizontal: 3,
  },
  toggleActive: { backgroundColor: '#8B5CF6' },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: Palette.white },
  toggleThumbActive: { alignSelf: 'flex-end' },
  // Bottom
  bottomCTA: {
    paddingHorizontal: 20, paddingTop: 12, backgroundColor: Palette.white,
    borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  priceRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12,
  },
  priceLabel: { ...Typography.caption, color: Palette.gray500 },
  priceValue: { ...Typography.h2, color: Palette.gray800 },
  confirmButton: {
    backgroundColor: '#8B5CF6', paddingVertical: 18, borderRadius: Radius.lg, alignItems: 'center',
  },
  confirmButtonText: { ...Typography.bodySemiBold, color: Palette.white },
});
