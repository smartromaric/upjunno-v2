import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/contexts/AuthContext";
import { useDriver } from "@/contexts/DriverContext";
import { formatPhoneDisplay } from "@/lib/phone";
import { Palette, Radius, Typography } from "@/constants/theme";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { phone, logout } = useAuth();
  const { profile } = useDriver();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <Text style={styles.title}>Profil</Text>

      <View style={styles.avatar}>
        <Text style={styles.avatarText}>CD</Text>
      </View>
      <Text style={styles.name}>Chauffeur Demo</Text>
      <Text style={styles.phone}>{phone ? formatPhoneDisplay(phone) : ""}</Text>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{profile?.rating_avg?.toFixed(1) ?? "5.0"}</Text>
          <Text style={styles.statLbl}>Note</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{profile?.total_rides ?? 0}</Text>
          <Text style={styles.statLbl}>Courses</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{profile?.is_online ? "Oui" : "Non"}</Text>
          <Text style={styles.statLbl}>En ligne</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.menuRow}>
        <Ionicons name="car-outline" size={20} color={Palette.gold} />
        <Text style={styles.menuText}>Véhicule · Toyota Yaris</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuRow}>
        <Ionicons name="shield-checkmark-outline" size={20} color={Palette.gold} />
        <Text style={styles.menuText}>Centre sécurité</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logout}
        onPress={async () => {
          await logout();
          router.replace("/(auth)/phone");
        }}
      >
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg, paddingHorizontal: 24, alignItems: "center" },
  title: { ...Typography.h1, color: Palette.text, alignSelf: "flex-start", marginBottom: 24 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 28, fontWeight: "800", color: "#0A0A0A" },
  name: { ...Typography.h2, color: Palette.text, marginTop: 16 },
  phone: { ...Typography.caption, color: Palette.textMuted, marginTop: 4 },
  statsRow: { flexDirection: "row", gap: 12, marginTop: 28, width: "100%" },
  stat: {
    flex: 1,
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    padding: 14,
    alignItems: "center",
  },
  statVal: { fontSize: 18, fontWeight: "700", color: Palette.gold },
  statLbl: { ...Typography.small, color: Palette.textMuted, marginTop: 4 },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: "100%",
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    padding: 16,
    marginTop: 12,
  },
  menuText: { ...Typography.body, color: Palette.text },
  logout: {
    marginTop: "auto",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.error,
  },
  logoutText: { color: Palette.error, fontWeight: "600" },
});
