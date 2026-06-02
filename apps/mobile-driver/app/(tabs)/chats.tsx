import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { Palette, Radius, Typography } from "@/constants/theme";

const CHANNELS = [
  { id: "1", title: "Assistance", sub: "Support UPJUNOO", icon: "headset" as const },
  { id: "2", title: "Bonus", sub: "Promotions chauffeur", icon: "gift" as const },
  { id: "3", title: "Avertissements", sub: "Conformité & qualité", icon: "warning" as const },
  { id: "4", title: "Solde", sub: "Notifications paiements", icon: "wallet" as const },
];

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>Messages</Text>
      {CHANNELS.map((c) => (
        <TouchableOpacity key={c.id} style={styles.row} activeOpacity={0.7}>
          <View style={styles.iconWrap}>
            <Ionicons name={c.icon} size={22} color={Palette.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>{c.title}</Text>
            <Text style={styles.rowSub}>{c.sub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Palette.textMuted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg, paddingHorizontal: 20 },
  title: { ...Typography.h1, color: Palette.text, marginBottom: 20 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    padding: 16,
    marginBottom: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.cardElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { ...Typography.body, color: Palette.text, fontWeight: "600" },
  rowSub: { ...Typography.small, color: Palette.textMuted, marginTop: 2 },
});
