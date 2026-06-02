import { useEffect, useRef } from "react";
import * as Location from "expo-location";

import { api, wsUrl } from "@/lib/api";

/** Envoie la position toutes les 5 s via WebSocket + REST fallback */
export function useDriverGps(
  driverId: string | null,
  token: string | null,
  isOnline: boolean,
) {
  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!driverId || !token || !isOnline) {
      wsRef.current?.close();
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted" || cancelled) return;

      const ws = new WebSocket(wsUrl(`/ws/driver/${driverId}`));
      wsRef.current = ws;

      const sendPosition = async () => {
        try {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const { latitude: lat, longitude: lng } = loc.coords;
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ lat, lng }));
          }
          await api.postLocation(token, lat, lng);
        } catch {
          /* ignore */
        }
      };

      await sendPosition();
      intervalRef.current = setInterval(sendPosition, 5000);
    })();

    return () => {
      cancelled = true;
      wsRef.current?.close();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [driverId, token, isOnline]);
}
