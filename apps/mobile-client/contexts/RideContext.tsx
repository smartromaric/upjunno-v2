import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

import { api, formatFcfa, RideDto } from "@/lib/api";

/** Coordonnées démo Abidjan (Cocody → Plateau) */
export const DEFAULT_PICKUP = { lat: 5.3637, lng: -3.9928, label: "Cocody Riviera 3" };
export const DEFAULT_DROPOFF = { lat: 5.323, lng: -4.02, label: "Plateau Cathédrale" };

export type TripEstimate = {
  distance_km: number;
  duration_min: number;
  total_price: number;
  tier_code: string;
};

type RideState = {
  pickup: typeof DEFAULT_PICKUP;
  dropoff: typeof DEFAULT_DROPOFF;
  tierCode: string;
  estimate: TripEstimate | null;
  activeRide: RideDto | null;
  setPickupLabel: (label: string) => void;
  setDropoffLabel: (label: string) => void;
  setTierCode: (tier: string) => void;
  fetchEstimate: (token: string, tierCode?: string) => Promise<TripEstimate>;
  createRide: (token: string, paymentMethod: string) => Promise<RideDto>;
  setActiveRide: (ride: RideDto | null) => void;
  refreshRide: (token: string, rideId: string) => Promise<RideDto>;
  formatPrice: (n: number) => string;
};

const RideContext = createContext<RideState | null>(null);

export function RideProvider({ children }: { children: React.ReactNode }) {
  const [pickup, setPickup] = useState(DEFAULT_PICKUP);
  const [dropoff, setDropoff] = useState(DEFAULT_DROPOFF);
  const [tierCode, setTierCodeState] = useState("eco");
  const [estimate, setEstimate] = useState<TripEstimate | null>(null);
  const [activeRide, setActiveRide] = useState<RideDto | null>(null);

  const setPickupLabel = useCallback((label: string) => {
    setPickup((p) => ({ ...p, label }));
  }, []);

  const setDropoffLabel = useCallback((label: string) => {
    setDropoff((d) => ({ ...d, label }));
  }, []);

  const setTierCode = useCallback((tier: string) => {
    setTierCodeState(tier);
  }, []);

  const fetchEstimate = useCallback(
    async (token: string, tier?: string) => {
      const t = tier ?? tierCode;
      const data = await api.estimate(
        {
          pickup_lat: pickup.lat,
          pickup_lng: pickup.lng,
          dropoff_lat: dropoff.lat,
          dropoff_lng: dropoff.lng,
          tier_code: t,
        },
        token,
      );
      const est: TripEstimate = {
        distance_km: data.distance_km,
        duration_min: data.duration_min,
        total_price: data.total_price,
        tier_code: data.tier_code,
      };
      setEstimate(est);
      setTierCodeState(t);
      return est;
    },
    [pickup, dropoff, tierCode],
  );

  const createRide = useCallback(
    async (token: string, paymentMethod: string) => {
      const ride = await api.createRide(token, {
        pickup_lat: pickup.lat,
        pickup_lng: pickup.lng,
        dropoff_lat: dropoff.lat,
        dropoff_lng: dropoff.lng,
        tier_code: tierCode,
        payment_method: paymentMethod,
        pickup_address: { label: pickup.label },
        dropoff_address: { label: dropoff.label },
      });
      setActiveRide(ride);
      return ride;
    },
    [pickup, dropoff, tierCode],
  );

  const refreshRide = useCallback(async (token: string, rideId: string) => {
    const ride = await api.getRide(token, rideId);
    setActiveRide(ride);
    return ride;
  }, []);

  const value = useMemo(
    () => ({
      pickup,
      dropoff,
      tierCode,
      estimate,
      activeRide,
      setPickupLabel,
      setDropoffLabel,
      setTierCode,
      fetchEstimate,
      createRide,
      setActiveRide,
      refreshRide,
      formatPrice: formatFcfa,
    }),
    [
      pickup,
      dropoff,
      tierCode,
      estimate,
      activeRide,
      setPickupLabel,
      setDropoffLabel,
      setTierCode,
      fetchEstimate,
      createRide,
      refreshRide,
    ],
  );

  return <RideContext.Provider value={value}>{children}</RideContext.Provider>;
}

export function useRide() {
  const ctx = useContext(RideContext);
  if (!ctx) throw new Error("useRide hors RideProvider");
  return ctx;
}
