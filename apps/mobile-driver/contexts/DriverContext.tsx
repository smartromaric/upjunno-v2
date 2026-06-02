import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

import { api, DriverOffer, DriverProfile, RideDto } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

type DriverCtx = {
  profile: DriverProfile | null;
  offers: DriverOffer[];
  activeRide: RideDto | null;
  refreshProfile: () => Promise<void>;
  refreshOffers: () => Promise<void>;
  setOnline: (online: boolean) => Promise<void>;
  acceptOffer: (rideId: string) => Promise<RideDto>;
  advanceRide: () => Promise<RideDto | null>;
  clearActiveRide: () => void;
};

const Ctx = createContext<DriverCtx | null>(null);

const ABIDJAN = { lat: 5.36, lng: -4.008 };

export function DriverProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [profile, setProfile] = useState<DriverProfile | null>(null);
  const [offers, setOffers] = useState<DriverOffer[]>([]);
  const [activeRide, setActiveRide] = useState<RideDto | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    const me = await api.driverMe(token);
    setProfile(me);
  }, [token]);

  const refreshOffers = useCallback(async () => {
    if (!token) return;
    const list = await api.offers(token);
    setOffers(list);
  }, [token]);

  const setOnline = useCallback(
    async (online: boolean) => {
      if (!token) return;
      let me = await api.patchStatus(token, {
        is_online: online,
        is_available: online,
      });
      if (online) {
        const lat = me.current_lat ?? ABIDJAN.lat;
        const lng = me.current_lng ?? ABIDJAN.lng;
        me = await api.postLocation(token, lat, lng);
      }
      setProfile(me);
    },
    [token],
  );

  const acceptOffer = useCallback(
    async (rideId: string) => {
      if (!token) throw new Error("Non connecté");
      const ride = await api.acceptRide(token, rideId);
      setActiveRide(ride);
      setOffers((o) => o.filter((x) => x.ride_id !== rideId));
      return ride;
    },
    [token],
  );

  const advanceRide = useCallback(async () => {
    if (!token || !activeRide) return null;
    const id = activeRide.id;
    let ride: RideDto;
    if (activeRide.status === "driver_found") {
      ride = await api.arriveRide(token, id);
    } else if (activeRide.status === "arrived") {
      ride = await api.startRide(token, id);
    } else if (activeRide.status === "in_progress") {
      ride = await api.completeRide(token, id);
    } else {
      return activeRide;
    }
    setActiveRide(ride);
    if (ride.status === "completed") {
      await refreshProfile();
    }
    return ride;
  }, [token, activeRide, refreshProfile]);

  const clearActiveRide = useCallback(() => setActiveRide(null), []);

  const value = useMemo(
    () => ({
      profile,
      offers,
      activeRide,
      refreshProfile,
      refreshOffers,
      setOnline,
      acceptOffer,
      advanceRide,
      clearActiveRide,
    }),
    [
      profile,
      offers,
      activeRide,
      refreshProfile,
      refreshOffers,
      setOnline,
      acceptOffer,
      advanceRide,
      clearActiveRide,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDriver() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDriver");
  return c;
}
