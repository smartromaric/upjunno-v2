import { useEffect, useRef, useState } from "react";

import { RideDto, wsUrl } from "@/lib/api";

const STATUS_UI: Record<string, string> = {
  matching: "searching",
  created: "searching",
  driver_found: "accepted",
  arrived: "arriving",
  in_progress: "in_ride",
  completed: "completed",
  cancelled: "cancelled",
};

export function mapRideStatus(apiStatus: string): string {
  return STATUS_UI[apiStatus] ?? "searching";
}

export function useRideTracking(
  rideId: string | null,
  token: string | null,
  onUpdate: (ride: RideDto) => void,
) {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!rideId || !token) return;

    const ws = new WebSocket(wsUrl(`/ws/ride/${rideId}`));
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.status) {
          onUpdate({
            id: rideId,
            status: msg.status,
          } as RideDto);
        }
      } catch {
        /* ignore */
      }
    };

    const ping = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send("ping");
    }, 25000);

    return () => {
      clearInterval(ping);
      ws.close();
    };
  }, [rideId, token, onUpdate]);

  return { connected };
}
