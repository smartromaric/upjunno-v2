/**
 * Upjunoo Pro — Design System
 * Couleur principale : Teal #247f8d
 * Style : Moderne, minimaliste, épuré
 */

import { Platform, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ── Palette Upjunoo Teal ──────────────────────────────────────────
export const Palette = {
  // Primary - Upjunoo Teal
  primary: '#247f8d',
  primaryLight: '#E6F3F5',
  primaryMedium: '#5AABB6',
  primaryDark: '#1A5F6A',
  primaryDeep: '#0F3D45',

  // Neutrals
  white: '#FFFFFF',
  gray50: '#F8FAFB',
  gray100: '#F1F3F5',
  gray200: '#E9ECEF',
  gray300: '#DEE2E6',
  gray400: '#ADB5BD',
  gray500: '#868E96',
  gray600: '#495057',
  gray700: '#343A40',
  gray800: '#212529',
  black: '#000000',

  // Semantic
  success: '#12B76A',
  successLight: '#ECFDF3',
  warning: '#F79009',
  warningLight: '#FFFAEB',
  error: '#F04438',
  errorLight: '#FEF3F2',
  info: '#247f8d',
  infoLight: '#E6F3F5',

  // Service colors
  vtcEco: '#12B76A',
  vtcConfort: '#247f8d',
  vtcBusiness: '#7C3AED',
  delivery: '#F59E0B',
  rental: '#06B6D4',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.15)',
};

// ── Colors by theme ──────────────────────────────────────────
export const Colors = {
  light: {
    text: Palette.gray800,
    textSecondary: Palette.gray500,
    textTertiary: Palette.gray400,
    background: Palette.white,
    backgroundSecondary: Palette.gray50,
    card: Palette.white,
    border: Palette.gray200,
    tint: Palette.primary,
    icon: Palette.gray500,
    tabIconDefault: Palette.gray400,
    tabIconSelected: Palette.primary,
    tabBar: Palette.white,
    inputBackground: Palette.gray100,
    inputBorder: Palette.gray300,
    placeholder: Palette.gray400,
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    textTertiary: '#687076',
    background: '#0A0A0A',
    backgroundSecondary: '#151718',
    card: '#1A1D1E',
    border: '#2A2D2E',
    tint: Palette.primaryMedium,
    icon: '#9BA1A6',
    tabIconDefault: '#687076',
    tabIconSelected: Palette.primaryMedium,
    tabBar: '#0A0A0A',
    inputBackground: '#1A1D1E',
    inputBorder: '#2A2D2E',
    placeholder: '#687076',
  },
};

// ── Typography ───────────────────────────────────────────────
export const Typography = {
  hero: {
    fontSize: 34,
    fontWeight: '800' as const,
    lineHeight: 41,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  bodyMedium: {
    fontSize: 16,
    fontWeight: '500' as const,
    lineHeight: 22,
  },
  bodySemiBold: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  captionMedium: {
    fontSize: 14,
    fontWeight: '500' as const,
    lineHeight: 20,
  },
  small: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  smallMedium: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
  },
  tiny: {
    fontSize: 10,
    fontWeight: '500' as const,
    lineHeight: 14,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
};

// ── Spacing ──────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  massive: 48,
};

// ── Border Radius ────────────────────────────────────────────
export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

// ── Layout ───────────────────────────────────────────────────
export const Layout = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  horizontalPadding: 20,
  bottomTabHeight: 85,
  headerHeight: 56,
};

// ── Fonts (Geist) ────────────────────────────────────────────
export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    mono: 'Menlo',
  },
  default: {
    sans: 'System',
    mono: 'monospace',
  },
});
