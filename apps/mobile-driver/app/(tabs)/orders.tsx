import { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { OfferModal } from "@/components/OfferModal";
import { useAuth } from "@/contexts/AuthContext";
import { useDriver } from "@/contexts/DriverContext";
import { DriverOffer, wsUrl } from "@/lib/api";
import { useDriverGps } from "@/hooks/use-driver-gps";
import { Palette, Radius, Typography } from "@/constants/theme";

const REGION = {
  latitude: 5.36,
  longitude: -4.008,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const STATUS_LABEL: Record<string, string> = {
  driver_found: "Aller au client",
  arrived: "Client à bord",
  in_progress: "Terminer la course",
};

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { token, driverId } = useAuth();
  const {
    profile,
    offers,
    activeRide,
    refreshProfile,
    refreshOffers,
    setOnline,
    acceptOffer,
    advanceRide,
    clearActiveRide,
  } = useDriver();

  const [pendingOffer, setPendingOffer] = useState<DriverOffer | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [advancing, setAdvancing] = useState(false);

  const isOnline = profile?.is_online ?? false;

  useDriverGps(driverId, token, isOnline);

  useEffect(() => {
    if (token) refreshProfile();
  }, [token]);

  useEffect(() => {
    if (!token || !isOnline) return;
    refreshOffers();
    const id = setInterval(refreshOffers, 4000);
    return () => clearInterval(id);
  }, [token, isOnline, refreshOffers]);

  useEffect(() => {
    if (!driverId || !isOnline) return;
    const ws = new WebSocket(wsUrl(`/ws/driver/${driverId}/offers`));
    ws.onmessage = () => refreshOffers();
    return () => ws.close();
  }, [driverId, isOnline, refreshOffers]);

  useEffect(() => {
    if (offers.length && !pendingOffer && !activeRide) {
      setPendingOffer(offers[0]);
    }
  }, [offers, pendingOffer, activeRide]);

  const toggleOnline = async () => {
    await setOnline(!isOnline);
    await refreshProfile();
  };

  const handleAccept = async () => {
    if (!pendingOffer) return;
    setAccepting(true);
    try {
      await acceptOffer(pendingOffer.ride_id);
      setPendingOffer(null);
    } catch {
      setPendingOffer(null);
    } finally {
      setAccepting(false);
    }
  };

  const handleAdvance = async () => {
    setAdvancing(true);
    try {
      const ride = await advanceRide();
      if (ride?.status === "completed") clearActiveRide();
    } finally {
      setAdvancing(false);
    }
  };

  const ctaLabel = activeRide
    ? STATUS_LABEL[activeRide.status] ?? activeRide.status
    : isOnline
      ? "Passer hors ligne"
      : "Passer en ligne";

  const onMainCta = useCallback(async () => {
    if (activeRide) {
      await handleAdvance();
    } else {
      await toggleOnline();
    }
  }, [activeRide, isOnline]);

  return (
    <View style={styles.root}>
      <MapView style={StyleSheet.absoluteFill} provider={PROVIDER_GOOGLE} initialRegion={REGION}>
        <Marker coordinate={{ latitude: REGION.latitude, longitude: REGION.longitude }} />
      </MapView>

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <View style={styles.statPill}>
          <Text style={styles.statLabel}>Priorité</Text>
          <Text style={styles.statVal}>{offers.length} offre(s)</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statLabel}>Courses</Text>
          <Text style={styles.statVal}>{profile?.total_rides ?? 0}</Text>
        </View>
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.handle} />
        <Text style={styles.sheetTitle}>
          {activeRide ? "Course en cours" : isOnline ? "Vous êtes en ligne" : "Vous êtes hors ligne"}
        </Text>
        {activeRide ? (
          <Text style={styles.sheetSub}>
            {activeRide.pickup_address?.label ?? "Départ"} → {activeRide.dropoff_address?.label ?? "Arrivée"}
            {"\n"}Code : {activeRide.validation_code ?? "—"} · {activeRide.status}
          </Text>
        ) : (
          <Text style={styles.sheetSub}>
            Activez-vous pour recevoir des demandes à proximité (Abidjan).
          </Text>
        )}

        <TouchableOpacity
          style={[styles.cta, activeRide && styles.ctaRide]}
          onPress={onMainCta}
          disabled={advancing}
        >
          {advancing ? (
            <ActivityIndicator color="#0A0A0A" />
          ) : (
            <>
              <Ionicons
                name={isOnline && !activeRide ? "pause-circle" : "play-circle"}
                size={22}
                color="#0A0A0A"
              />
              <Text style={styles.ctaText}>{ctaLabel}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <OfferModal
        offer={pendingOffer}
        onAccept={handleAccept}
        onDecline={() => setPendingOffer(null)}
        loading={accepting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.mapOverlay },
  topBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    gap: 10,
  },
  statPill: {
    flex: 1,
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    padding: 12,
  },
  statLabel: { ...Typography.small, color: Palette.textMuted },
  statVal: { ...Typography.caption, color: Palette.text, marginTop: 4 },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Palette.card,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Palette.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: { ...Typography.h2, color: Palette.text },
  sheetSub: { ...Typography.caption, color: Palette.textMuted, marginTop: 8, marginBottom: 20, lineHeight: 20 },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Palette.gold,
    paddingVertical: 16,
    borderRadius: Radius.lg,
  },
  ctaRide: { backgroundColor: Palette.success },
  ctaText: { fontSize: 17, fontWeight: "700", color: "#0A0A0A" },
});
