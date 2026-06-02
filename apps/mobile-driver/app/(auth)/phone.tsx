import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { normalizePhoneIvoryCoast } from "@/lib/phone";
import { Palette, Radius, Typography } from "@/constants/theme";

export default function PhoneScreen() {
  const insets = useSafeAreaInsets();
  const { requestOtp, setPhone } = useAuth();
  const [raw, setRaw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    if (raw.replace(/\D/g, "").length < 8) return;
    setLoading(true);
    setError(null);
    try {
      const phone = normalizePhoneIvoryCoast(raw);
      setPhone(phone);
      await requestOtp(phone);
      router.push("/(auth)/otp");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }]}>
      <Text style={styles.brand}>UPJUNOO</Text>
      <Text style={styles.title}>Espace chauffeur</Text>
      <Text style={styles.sub}>Connexion par OTP (+225)</Text>

      <View style={styles.row}>
        <Text style={styles.prefix}>🇨🇮 +225</Text>
        <TextInput
          style={styles.input}
          placeholder="07 00 00 00 01"
          placeholderTextColor={Palette.textMuted}
          keyboardType="phone-pad"
          value={raw}
          onChangeText={setRaw}
        />
      </View>
      <Text style={styles.hint}>Demo : +2250700000001 (voir logs API)</Text>
      {error ? <Text style={styles.err}>{error}</Text> : null}

      <TouchableOpacity style={[styles.btn, loading && { opacity: 0.6 }]} onPress={go} disabled={loading}>
        <Text style={styles.btnText}>{loading ? "Envoi…" : "Recevoir le code"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg, paddingHorizontal: 24 },
  brand: { color: Palette.gold, fontWeight: "800", fontSize: 14, letterSpacing: 2 },
  title: { ...Typography.h1, color: Palette.text, marginTop: 8 },
  sub: { ...Typography.body, color: Palette.textMuted, marginTop: 8, marginBottom: 32 },
  row: { flexDirection: "row", gap: 10, marginBottom: 8 },
  prefix: { ...Typography.body, color: Palette.text, paddingVertical: 14 },
  input: {
    flex: 1,
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Palette.text,
    fontSize: 16,
  },
  hint: { ...Typography.small, color: Palette.textMuted, marginBottom: 24 },
  err: { color: Palette.error, marginBottom: 12 },
  btn: {
    backgroundColor: Palette.gold,
    paddingVertical: 16,
    borderRadius: Radius.lg,
    alignItems: "center",
    marginTop: "auto",
  },
  btnText: { fontWeight: "700", fontSize: 16, color: "#0A0A0A" },
});
