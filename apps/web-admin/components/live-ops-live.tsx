"use client";

import { useCallback, useEffect, useState } from "react";

import { LiveOpsDashboard } from "@/components/live-ops-dashboard";
import { api, demoLiveMap, type LiveMap, wsUrl } from "@/lib/api";
export function LiveOpsLive() {
  const [data, setData] = useState<LiveMap>(demoLiveMap());
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>("—");

  const refresh = useCallback(async () => {
    try {
      const map = await api.liveMap();
      setData(map);
      setLastUpdate(new Date().toLocaleTimeString("fr-FR"));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur API");
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 8000);
    return () => clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    const ws = new WebSocket(wsUrl("/ws/admin/live"));
    ws.onmessage = () => refresh();
    return () => ws.close();
  }, [refresh]);

  return (
    <>
      {error ? (
        <p style={{ color: "#F04438", padding: "8px 24px", margin: 0 }}>{error}</p>
      ) : null}
      <LiveOpsDashboard data={data} onRefresh={refresh} lastUpdate={lastUpdate} />
    </>
  );
}
