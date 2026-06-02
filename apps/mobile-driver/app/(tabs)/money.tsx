import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { api, formatFcfa } from "@/lib/api";
import { Palette, Radius, Typography } from "@/constants/theme";

export default function MoneyScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    if (!token) return;
    api.wallet(token).then((w) => setBalance(w.balance)).catch(() => {});
  }, [token]);

  return (
    <ScrollView
      style={[styles.root, { paddingTop: insets.top + 16 }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <Text style={styles.title}>Argent</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Solde disponible</Text>
        <Text style={styles.amount}>{formatFcfa(balance)}</Text>
        <Text style={styles.hint}>Commission plateforme 15 % déjà déduite sur chaque course.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Retraits</Text>
        <Text style={styles.hint}>Demande de retrait — bientôt disponible (validation admin).</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg, paddingHorizontal: 20 },
  title: { ...Typography.h1, color: Palette.text, marginBottom: 20 },
  card: {
    backgroundColor: Palette.card,
    borderRadius: Radius.lg,
    padding: 20,
    marginBottom: 16,
  },
  label: { ...Typography.caption, color: Palette.textMuted },
  amount: { fontSize: 36, fontWeight: "800", color: Palette.gold, marginVertical: 12 },
  hint: { ...Typography.caption, color: Palette.textMuted, lineHeight: 20 },
});
