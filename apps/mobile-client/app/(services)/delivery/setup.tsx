import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';

const DELIVERY_VEHICLES = [
  {
    id: 'moto',
    name: 'Moto',
    desc: 'Courte/moyenne distance',
    icon: 'bicycle',
    price: '1 200',
    eta: '15 min',
    available: true,
  },
  {
    id: 'tricycle',
    name: 'Tricycle',
    desc: 'Zones locales uniquement',
    icon: 'bus',
    price: '1 500',
    eta: '20 min',
    available: true,
  },
  {
    id: 'voiture',
    name: 'Voiture',
    desc: 'Toutes distances',
    icon: 'car',
    price: '2 000',
    eta: '25 min',
    available: true,
  },
];

export default function DeliverySetupScreen() {
  const insets = useSafeAreaInsets();
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('moto');
  const [description, setDescription] = useState('');

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle livraison</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Info banner */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle" size={20} color={Palette.delivery} />
          <Text style={styles.infoBannerText}>
            Passez votre commande au restaurant, puis lancez la livraison ici
          </Text>
        </View>

        {/* Addresses */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Adresses</Text>
          <View style={styles.addressSection}>
            <View style={styles.addressRow}>
              <View style={[styles.addressDot, { backgroundColor: Palette.vtcEco }]} />
              <View style={styles.addressInput}>
                <Text style={styles.addressLabel}>Point de récupération</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Restaurant Le Patio, Zone 4"
                  placeholderTextColor={Palette.gray400}
                  value={pickup}
                  onChangeText={setPickup}
                />
              </View>
            </View>
            <View style={styles.addressDivider} />
            <View style={styles.addressRow}>
              <View style={[styles.addressDot, { backgroundColor: Palette.error }]} />
              <View style={styles.addressInput}>
                <Text style={styles.addressLabel}>Point de livraison</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Cocody Riviera 3, Rue des Jardins"
                  placeholderTextColor={Palette.gray400}
                  value={dropoff}
                  onChangeText={setDropoff}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Vehicle selection */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Véhicule de livraison</Text>
          <View style={styles.vehiclesList}>
            {DELIVERY_VEHICLES.map((vehicle) => (
              <TouchableOpacity
                key={vehicle.id}
                style={[
                  styles.vehicleCard,
                  selectedVehicle === vehicle.id && styles.vehicleCardSelected,
                ]}
                onPress={() => setSelectedVehicle(vehicle.id)}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.vehicleIcon,
                  { backgroundColor: selectedVehicle === vehicle.id ? '#FFF8EB' : Palette.gray100 },
                ]}>
                  <Ionicons
                    name={vehicle.icon as any}
                    size={22}
                    color={selectedVehicle === vehicle.id ? Palette.delivery : Palette.gray500}
                  />
                </View>
                <View style={styles.vehicleInfo}>
                  <Text style={styles.vehicleName}>{vehicle.name}</Text>
                  <Text style={styles.vehicleDesc}>{vehicle.desc}</Text>
                </View>
                <View style={styles.vehiclePriceCol}>
                  <Text style={[
                    styles.vehiclePrice,
                    selectedVehicle === vehicle.id && { color: Palette.delivery },
                  ]}>
                    {vehicle.price}
                  </Text>
                  <Text style={styles.vehicleCurrency}>FCFA</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Description du colis</Text>
          <TextInput
            style={styles.descInput}
            placeholder="Ex: 2 plats + boissons, fragile..."
            placeholderTextColor={Palette.gray400}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={() => router.push('/(services)/delivery/confirm')}
          activeOpacity={0.8}
        >
          <Ionicons name="cube" size={20} color={Palette.white} />
          <Text style={styles.confirmButtonText}>Lancer la livraison</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.gray50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: Palette.white,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    color: Palette.gray800,
  },
  content: {
    padding: 20,
    gap: 14,
  },
  // Info
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Palette.warningLight,
    padding: 14,
    borderRadius: Radius.lg,
    gap: 10,
  },
  infoBannerText: {
    ...Typography.small,
    color: Palette.gray700,
    flex: 1,
    lineHeight: 18,
  },
  // Card
  card: {
    backgroundColor: Palette.white,
    borderRadius: Radius.xl,
    padding: 16,
  },
  cardLabel: {
    ...Typography.smallMedium,
    color: Palette.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  // Addresses
  addressSection: {
    gap: 0,
  },
  addressRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  addressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 22,
  },
  addressInput: {
    flex: 1,
  },
  addressLabel: {
    ...Typography.tiny,
    color: Palette.gray400,
    marginBottom: 4,
  },
  input: {
    backgroundColor: Palette.gray100,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: Radius.md,
    ...Typography.caption,
    color: Palette.gray800,
  },
  addressDivider: {
    width: 1.5,
    height: 14,
    backgroundColor: Palette.gray300,
    marginLeft: 4,
    alignSelf: 'flex-start',
  },
  // Vehicles
  vehiclesList: {
    gap: 8,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Palette.gray200,
    gap: 12,
  },
  vehicleCardSelected: {
    borderColor: Palette.delivery,
    backgroundColor: '#FFFCF5',
  },
  vehicleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleInfo: {
    flex: 1,
    gap: 2,
  },
  vehicleName: {
    ...Typography.captionMedium,
    color: Palette.gray800,
  },
  vehicleDesc: {
    ...Typography.small,
    color: Palette.gray400,
  },
  vehiclePriceCol: {
    alignItems: 'flex-end',
  },
  vehiclePrice: {
    ...Typography.h3,
    color: Palette.gray800,
  },
  vehicleCurrency: {
    ...Typography.tiny,
    color: Palette.gray400,
  },
  // Description
  descInput: {
    backgroundColor: Palette.gray100,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: Radius.md,
    ...Typography.caption,
    color: Palette.gray800,
    minHeight: 80,
  },
  // Bottom
  bottomCTA: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Palette.white,
    borderTopWidth: 1,
    borderTopColor: Palette.gray100,
  },
  confirmButton: {
    backgroundColor: Palette.delivery,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: Radius.lg,
    gap: 8,
  },
  confirmButtonText: {
    ...Typography.bodySemiBold,
    color: Palette.white,
  },
});
