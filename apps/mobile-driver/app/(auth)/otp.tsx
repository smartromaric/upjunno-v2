import { useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { formatPhoneDisplay } from "@/lib/phone";
import { Palette, Radius, Typography } from "@/constants/theme";

const LEN = 6;

export default function OtpScreen() {
  const insets = useSafeAreaInsets();
  const { phone, setPendingOtpCode, login, requestOtp } = useAuth();
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(""));
  const refs = useRef<(TextInput | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onChange = (text: string, i: number) => {
    const next = [...digits];
    next[i] = text;
    setDigits(next);
    if (text && i < LEN - 1) refs.current[i + 1]?.focus();
    if (next.every((d) => d)) submit(next.join(""));
  };

  const submit = async (code: string) => {
    if (!phone || loading) return;
    setLoading(true);
    setError(null);
    try {
      await login(phone, code, "Chauffeur Demo");
      router.replace("/(tabs)/orders");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code invalide");
      setDigits(Array(LEN).fill(""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24 }]}>
      <Text style={styles.title}>Code de vérification</Text>
      <Text style={styles.sub}>{phone ? formatPhoneDisplay(phone) : ""}</Text>

      <View style={styles.row}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(r) => { refs.current[i] = r; }}
            style={[styles.cell, d ? styles.cellOn : null]}
            value={d}
            onChangeText={(t) => onChange(t, i)}
            keyboardType="number-pad"
            maxLength={1}
          />
        ))}
      </View>
      {error ? <Text style={styles.err}>{error}</Text> : null}
      <TouchableOpacity onPress={() => phone && requestOtp(phone)}>
        <Text style={styles.resend}>Renvoyer le code</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg, paddingHorizontal: 24 },
  title: { ...Typography.h1, color: Palette.text },
  sub: { ...Typography.body, color: Palette.textMuted, marginTop: 8, marginBottom: 32 },
  row: { flexDirection: "row", justifyContent: "center", gap: 8 },
  cell: {
    width: 48,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Palette.card,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    color: Palette.text,
  },
  cellOn: { borderWidth: 2, borderColor: Palette.gold },
  err: { color: Palette.error, textAlign: "center", marginTop: 16 },
  resend: { ...Typography.caption, color: Palette.gold, textAlign: "center", marginTop: 24 },
});
