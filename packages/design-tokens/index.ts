/**
 * Design tokens partagés — client (teal) · chauffeur (dark+gold) · admin (dark ops)
 * Sources : ui_code/constants/theme.ts + maquettes WhatsApp (Yango Pro)
 */

export const brand = {
  teal: "#247f8d",
  tealLight: "#E6F3F5",
  tealDark: "#1A5F6A",
  gold: "#F8BB10",
  goldDark: "#92650a",
} as const;

export const client = {
  primary: brand.teal,
  background: "#FFFFFF",
  card: "#F8FAFB",
} as const;

export const driver = {
  primary: brand.gold,
  background: "#0A0A0A",
  card: "#1A1D1E",
  map: "#151718",
  onlineCta: "#F8BB10",
} as const;

export const admin = {
  background: "#0F1419",
  sidebar: "#0A0E12",
  card: "#151B22",
  border: "#1E2832",
  text: "#E8EDF2",
  textMuted: "#8B9AAB",
  accent: brand.teal,
  accentGold: brand.gold,
  success: "#12B76A",
  warning: "#F79009",
  error: "#F04438",
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;
