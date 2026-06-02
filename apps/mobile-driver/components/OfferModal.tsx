import React, { useEffect, useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { DriverOffer, formatFcfa } from "@/lib/api";
import { Palette, Radius, Typography } from "@/constants/theme";

const TTL_SEC = 15;

type Props = {
  offer: DriverOffer | null;
  onAccept: () => void;
  onDecline: () => void;
  loading?: boolean;
};

export function OfferModal({ offer, onAccept, onDecline, loading }: Props) {
  const [left, setLeft] = useState(TTL_SEC);

  useEffect(() => {
    if (!offer) return;
    setLeft(TTL_SEC);
    const t = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          onDecline();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [offer?.ride_id]);

  if (!offer) return null;

  return (
    <Modal visible transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.timerRow}>
            <Ionicons name="time-outline" size={18} color={Palette.gold} />
            <Text style={styles.timer}>{left}s</Text>
          </View>
          <Text style={styles.title}>Nouvelle course</Text>
          <Text style={styles.price}>
            {offer.total_price != null ? formatFcfa(offer.total_price) : "—"}
          </Text>
          {offer.distance_km != null ? (
            <Text style={styles.meta}>À {offer.distance_km.toFixed(1)} km</Text>
          ) : null}
          <Text style={styles.tier}>{offer.tier_code ?? "eco"}</Text>

          <TouchableOpacity
            style={[styles.acceptBtn, loading && { opacity: 0.6 }]}
            onPress={onAccept}
            disabled={loading}
          >
            <Text style={styles.acceptText}>Accepter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.declineBtn} onPress={onDecline}>
            <Text style={styles.declineText}>Refuser</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  card: {
    backgroundColor: Palette.card,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: 24,
    paddingBottom: 36,
  },
  timerRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  timer: { ...Typography.caption, color: Palette.gold },
  title: { ...Typography.h2, color: Palette.text, marginBottom: 8 },
  price: { fontSize: 32, fontWeight: "800", color: Palette.gold, marginBottom: 8 },
  meta: { ...Typography.body, color: Palette.textMuted },
  tier: { ...Typography.caption, color: Palette.textMuted, marginTop: 4, marginBottom: 24 },
  acceptBtn: {
    backgroundColor: Palette.gold,
    paddingVertical: 16,
    borderRadius: Radius.lg,
    alignItems: "center",
    marginBottom: 10,
  },
  acceptText: { fontSize: 17, fontWeight: "700", color: "#0A0A0A" },
  declineBtn: { paddingVertical: 12, alignItems: "center" },
  declineText: { ...Typography.caption, color: Palette.textMuted },
});
