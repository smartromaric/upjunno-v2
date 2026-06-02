"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin-shell";
import { AuthGuard } from "@/components/auth-guard";
import { api } from "@/lib/api";
import styles from "@/components/table-page.module.css";

type RideRow = {
  id: string;
  status: string;
  client_name: string;
  driver_id: string | null;
  tier_code: string;
  total_price: number | null;
};

export default function RidesPage() {
  const [rows, setRows] = useState<RideRow[]>([]);
  const [status, setStatus] = useState("");

  const load = () => api.rides(status || undefined).then(setRows);

  useEffect(load, [status]);

  return (
    <AuthGuard>
      <AdminShell activePath="/rides">
        <div className={styles.page}>
          <h1 className={styles.title}>Courses</h1>
          <div className={styles.filters}>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={styles.select}>
              <option value="">Tous statuts</option>
              <option value="matching">Matching</option>
              <option value="driver_found">Chauffeur trouvé</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Terminées</option>
              <option value="cancelled">Annulées</option>
            </select>
            <button type="button" className={styles.btnRefresh} onClick={load}>
              Actualiser
            </button>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Client</th>
                <th>Statut</th>
                <th>Tier</th>
                <th>Prix</th>
                <th>Chauffeur</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.client_name}</td>
                  <td>{r.status}</td>
                  <td>{r.tier_code}</td>
                  <td>{r.total_price != null ? `${r.total_price.toLocaleString("fr-FR")} F` : "—"}</td>
                  <td className={styles.mono}>{r.driver_id ? `${r.driver_id.slice(0, 8)}…` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminShell>
    </AuthGuard>
  );
}
