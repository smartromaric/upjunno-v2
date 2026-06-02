import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Keyboard,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';

export default function NameScreen() {
  const insets = useSafeAreaInsets();
  const { phone, pendingOtpCode, login } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = firstName.trim().length >= 2 && lastName.trim().length >= 2;

  const handleContinue = async () => {
    if (!isValid || !phone || !pendingOtpCode || loading) return;
    setLoading(true);
    setError(null);
    try {
      await login(phone, pendingOtpCode, `${firstName.trim()} ${lastName.trim()}`);
      router.replace('/(tabs)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Code invalide');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Comment vous{'\n'}appelez-vous ?</Text>
            <Text style={styles.subtitle}>
              Votre nom sera visible par les chauffeurs
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Prénom</Text>
              <TextInput
                style={styles.input}
                placeholder="Votre prénom"
                placeholderTextColor={Palette.gray400}
                value={firstName}
                onChangeText={setFirstName}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nom</Text>
              <TextInput
                style={styles.input}
                placeholder="Votre nom"
                placeholderTextColor={Palette.gray400}
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Spacer */}
          <View style={{ flex: 1, minHeight: 40 }} />

          <View style={[styles.bottomSection, { paddingBottom: insets.bottom + 16 }]}>
            {error ? <Text style={{ color: Palette.error, textAlign: 'center', marginBottom: 8 }}>{error}</Text> : null}
            <TouchableOpacity
              style={[styles.continueButton, (!isValid || loading) && styles.continueButtonDisabled]}
              onPress={handleContinue}
              activeOpacity={0.8}
              disabled={!isValid || loading}
            >
              <Text style={styles.continueButtonText}>{loading ? 'Connexion…' : "Terminer l'inscription"}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  header: {
    marginBottom: 36,
  },
  title: {
    ...Typography.h1,
    color: Palette.gray800,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Palette.gray500,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    ...Typography.captionMedium,
    color: Palette.gray600,
  },
  input: {
    backgroundColor: Palette.gray100,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: Radius.md,
    ...Typography.body,
    color: Palette.gray800,
  },
  bottomSection: {
    gap: 16,
  },
  continueButton: {
    backgroundColor: Palette.primary,
    paddingVertical: 18,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: Palette.gray300,
  },
  continueButtonText: {
    ...Typography.bodySemiBold,
    color: Palette.white,
  },
});
