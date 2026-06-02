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
import { Palette, Typography, Radius } from '@/constants/theme';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState('Kévine');
  const [lastName, setLastName] = useState('Kotuto');
  const [email, setEmail] = useState('kevine@email.com');

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Modifier le profil</Text>
        <TouchableOpacity activeOpacity={0.7}>
          <Text style={styles.saveText}>Enregistrer</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>KK</Text>
          </View>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.changePhotoText}>Changer la photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Prénom</Text>
            <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nom</Text>
            <TextInput style={styles.input} value={lastName} onChangeText={setLastName} />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Téléphone</Text>
            <View style={[styles.input, styles.inputDisabled]}>
              <Text style={styles.inputDisabledText}>+225 07 00 00 00 00</Text>
              <Ionicons name="lock-closed" size={14} color={Palette.gray400} />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email (optionnel)</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              placeholder="Pour recevoir les reçus"
              placeholderTextColor={Palette.gray400}
            />
          </View>
        </View>

        {/* Danger zone */}
        <TouchableOpacity style={styles.deleteButton} activeOpacity={0.7}>
          <Ionicons name="trash-outline" size={18} color={Palette.error} />
          <Text style={styles.deleteText}>Supprimer mon compte</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.white },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...Typography.h3, color: Palette.gray800 },
  saveText: { ...Typography.captionMedium, color: Palette.primary },
  content: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 32, gap: 10 },
  avatar: {
    width: 80, height: 80, borderRadius: 24, backgroundColor: Palette.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...Typography.h1, color: Palette.white },
  changePhotoText: { ...Typography.captionMedium, color: Palette.primary },
  form: { gap: 20, marginBottom: 40 },
  inputGroup: { gap: 8 },
  label: { ...Typography.captionMedium, color: Palette.gray600 },
  input: {
    backgroundColor: Palette.gray100, paddingHorizontal: 16, paddingVertical: 14,
    borderRadius: Radius.md, ...Typography.body, color: Palette.gray800,
  },
  inputDisabled: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  inputDisabledText: { ...Typography.body, color: Palette.gray400 },
  deleteButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 14,
  },
  deleteText: { ...Typography.captionMedium, color: Palette.error },
});
