"use client";

import { useState } from "react";
import styles from "./live-ops.module.css";
import { api, type LiveMap } from "@/lib/api";

function fmtFcfa(n: number) {
  return new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
}

export function LiveOpsDashboard({
  data,
  onRefresh,
  lastUpdate,
}: {
  data: LiveMap;
  onRefresh?: () => void;
  lastUpdate?: string;
}) {
  const { kpis, drivers, rides } = data;
  const [assigning, setAssigning] = useState<string | null>(null);

  const handleAssign = async (rideId: string) => {
    const online = drivers.filter((d) => d.status === "online");
    if (!online.length) {
      alert("Aucun chauffeur en ligne");
      return;
    }
    const driverId = online[0].id;
    setAssigning(rideId);
    try {
      await api.reassignRide(rideId, driverId);
      onRefresh?.();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Échec assignation");
    } finally {
      setAssigning(null);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Live Operations</h1>
          <p className={styles.sub}>
            Données Redis + Postgres · MAJ {lastUpdate ?? "—"}
          </p>
        </div>
        <button type="button" className={styles.refreshBtn} onClick={onRefresh}>
          Actualiser
        </button>
      </header>

      <div className={styles.kpiRow}>
        <KpiCard label="Chauffeurs online" value={String(kpis.drivers_online)} accent="teal" />
        <KpiCard label="Courses actives" value={String(kpis.active_rides)} accent="gold" />
        <KpiCard label="En matching" value={String(kpis.pending_matching)} accent="warning" />
        <KpiCard label="GMV jour" value={fmtFcfa(kpis.gmv_today_fcfa)} accent="teal" />
      </div>

      <div className={styles.grid}>
        <section className={styles.mapPanel}>
          <div className={styles.mapHeader}>
            <span>Carte temps réel</span>
            <span className={styles.badgeLive}>● LIVE</span>
          </div>
          <div className={styles.mapCanvas}>
            <div className={styles.mapGrid} />
            {drivers.map((d) => (
              <span
                key={d.id}
                className={d.status === "online" ? styles.driverDotOnline : styles.driverDotRide}
                style={{
                  left: `${20 + ((d.lng + 4.02) * 800) % 70}%`,
                  top: `${15 + ((5.38 - d.lat) * 900) % 60}%`,
                }}
                title={`${d.name} · Priorité +${d.priority}`}
              />
            ))}
            {rides.map((r) => (
              <span
                key={r.id}
                className={styles.rideDot}
                style={{
                  left: `${25 + ((r.pickup_lng + 4.02) * 800) % 65}%`,
                  top: `${20 + ((5.38 - r.pickup_lat) * 900) % 55}%`,
                }}
                title={r.client_name}
              />
            ))}
          </div>
        </section>

        <aside className={styles.drawer}>
          <h2 className={styles.drawerTitle}>File matching</h2>
          {rides
            .filter((r) => r.status === "matching")
            .map((r) => (
              <div key={r.id} className={styles.rideCard}>
                <div className={styles.rideMeta}>
                  <strong>{r.client_name}</strong>
                  <span className={styles.tier}>{r.tier}</span>
                </div>
                <p className={styles.rideStatus}>En attente chauffeur</p>
                <div className={styles.rideActions}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    disabled={assigning === r.id}
                    onClick={() => handleAssign(r.id)}
                  >
                    {assigning === r.id ? "…" : "Assigner"}
                  </button>
                  <button type="button" className={styles.btnGhost}>
                    Élargir zone
                  </button>
                </div>
              </div>
            ))}

          <h2 className={styles.drawerTitle}>Chauffeurs</h2>
          {drivers.map((d) => (
            <div key={d.id} className={styles.driverRow}>
              <div>
                <strong>{d.name}</strong>
                <p className={styles.driverSub}>
                  {d.partner ?? "Indépendant"} · Priorité +{d.priority}
                </p>
              </div>
              <span className={d.status === "online" ? styles.statusOnline : styles.statusRide}>
                {d.status}
              </span>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: "teal" | "gold" | "warning";
}) {
  return (
    <div className={`${styles.kpiCard} ${styles[accent]}`}>
      <span className={styles.kpiLabel}>{label}</span>
      <span className={styles.kpiValue}>{value}</span>
    </div>
  );
}
