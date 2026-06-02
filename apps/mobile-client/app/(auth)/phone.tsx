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
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { normalizePhoneIvoryCoast } from '@/lib/phone';
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';

export default function PhoneScreen() {
  const insets = useSafeAreaInsets();
  const { requestOtp, setPhone: setAuthPhone } = useAuth();
  const [phone, setPhone] = useState('');
  const [otpMethod, setOtpMethod] = useState<'sms' | 'whatsapp'>('sms');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = phone.replace(/\s/g, '').length >= 8;

  const handleContinue = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    setError(null);
    try {
      const normalized = normalizePhoneIvoryCoast(phone);
      setAuthPhone(normalized);
      await requestOtp(normalized);
      router.push('/(auth)/otp');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={styles.logoCard}>
                <Image
                  source={require('@/assets/logo/blanc sur fond tp.png')}
                  style={styles.logo}
                  contentFit="contain"
                />
              </View>
            </View>
            <Text style={styles.title}>Bienvenue sur{'\n'}Upjunoo Pro</Text>
            <Text style={styles.subtitle}>
              Entrez votre numéro de téléphone pour commencer
            </Text>
          </View>

          {/* Phone Input */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Numéro de téléphone</Text>
            <View style={styles.phoneRow}>
              <TouchableOpacity style={styles.countryCode} activeOpacity={0.7}>
                <Text style={styles.flag}>🇨🇮</Text>
                <Text style={styles.codeText}>+225</Text>
                <Ionicons name="chevron-down" size={16} color={Palette.gray500} />
              </TouchableOpacity>
              <TextInput
                style={styles.phoneInput}
                placeholder="07 00 00 00 00"
                placeholderTextColor={Palette.gray400}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={14}
              />
            </View>
          </View>

          {/* OTP Method */}
          <View style={styles.otpMethodSection}>
            <Text style={styles.otpMethodLabel}>Recevoir le code par :</Text>
            <View style={styles.otpMethods}>
              <TouchableOpacity
                style={[styles.otpMethod, otpMethod === 'sms' && styles.otpMethodActive]}
                onPress={() => setOtpMethod('sms')}
                activeOpacity={0.7}
              >
                <Ionicons name="chatbubble" size={18} color={otpMethod === 'sms' ? Palette.primary : Palette.gray500} />
                <Text style={[styles.otpMethodText, otpMethod === 'sms' && styles.otpMethodTextActive]}>SMS</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.otpMethod, otpMethod === 'whatsapp' && styles.otpMethodActive]}
                onPress={() => setOtpMethod('whatsapp')}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-whatsapp" size={18} color={otpMethod === 'whatsapp' ? '#25D366' : Palette.gray500} />
                <Text style={[styles.otpMethodText, otpMethod === 'whatsapp' && styles.otpMethodTextActive]}>WhatsApp</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Spacer */}
          <View style={{ flex: 1, minHeight: 40 }} />

          {/* CTA */}
          <View style={[styles.bottomSection, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.terms}>
              En continuant, vous acceptez nos{' '}
              <Text style={styles.link}>Conditions d'utilisation</Text> et notre{' '}
              <Text style={styles.link}>Politique de confidentialité</Text>
            </Text>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <TouchableOpacity
              style={[styles.continueButton, (!isValid || loading) && styles.continueButtonDisabled]}
              onPress={handleContinue}
              activeOpacity={0.8}
              disabled={!isValid || loading}
            >
              <Text style={styles.continueButtonText}>{loading ? 'Envoi…' : 'Continuer'}</Text>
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
    paddingTop: 20,
  },
  header: {
    marginBottom: 36,
  },
  logoContainer: {
    marginBottom: 28,
  },
  logoCard: {
    alignSelf: 'flex-start',
    backgroundColor: Palette.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: Radius.xl,
  },
  logo: {
    width: 140,
    height: 36,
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
  inputSection: {
    marginBottom: 28,
  },
  label: {
    ...Typography.captionMedium,
    color: Palette.gray600,
    marginBottom: Spacing.sm,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.gray100,
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRadius: Radius.md,
    gap: 6,
  },
  flag: {
    fontSize: 20,
  },
  codeText: {
    ...Typography.bodyMedium,
    color: Palette.gray800,
  },
  phoneInput: {
    flex: 1,
    backgroundColor: Palette.gray100,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: Radius.md,
    ...Typography.body,
    color: Palette.gray800,
  },
  otpMethodSection: {
    gap: Spacing.md,
  },
  otpMethodLabel: {
    ...Typography.captionMedium,
    color: Palette.gray600,
  },
  otpMethods: {
    flexDirection: 'row',
    gap: 10,
  },
  otpMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radius.full,
    backgroundColor: Palette.gray100,
    gap: 8,
  },
  otpMethodActive: {
    backgroundColor: Palette.primaryLight,
    borderWidth: 1.5,
    borderColor: Palette.primary,
  },
  otpMethodText: {
    ...Typography.captionMedium,
    color: Palette.gray500,
  },
  otpMethodTextActive: {
    color: Palette.primary,
  },
  bottomSection: {
    gap: 16,
  },
  terms: {
    ...Typography.small,
    color: Palette.gray400,
    textAlign: 'center',
    lineHeight: 18,
  },
  link: {
    color: Palette.primary,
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
  errorText: {
    ...Typography.small,
    color: Palette.error,
    textAlign: 'center',
  },
});
