"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin-shell";
import { AuthGuard } from "@/components/auth-guard";
import { api } from "@/lib/api";
import styles from "@/components/table-page.module.css";

type KycRow = {
  id: string;
  user_id: string;
  doc_type: string;
  status: string;
  front_url: string | null;
};

export default function KycPage() {
  const [rows, setRows] = useState<KycRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .kyc("pending")
      .then(setRows)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const review = async (id: string, status: "approved" | "rejected") => {
    await api.reviewKyc(id, status);
    load();
  };

  return (
    <AuthGuard>
      <AdminShell activePath="/kyc">
        <div className={styles.page}>
          <h1 className={styles.title}>KYC — documents en attente</h1>
          {loading ? (
            <p className={styles.muted}>Chargement…</p>
          ) : rows.length === 0 ? (
            <p className={styles.muted}>Aucun document en attente.</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Utilisateur</th>
                  <th>Document</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.doc_type}</td>
                    <td className={styles.mono}>{r.user_id.slice(0, 8)}…</td>
                    <td>
                      {r.front_url ? (
                        <a href={r.front_url} target="_blank" rel="noreferrer" className={styles.link}>
                          Voir
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className={styles.actions}>
                      <button type="button" className={styles.btnOk} onClick={() => review(r.id, "approved")}>
                        Approuver
                      </button>
                      <button type="button" className={styles.btnKo} onClick={() => review(r.id, "rejected")}>
                        Rejeter
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </AdminShell>
    </AuthGuard>
  );
}
