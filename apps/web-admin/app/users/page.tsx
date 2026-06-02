"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin-shell";
import { AuthGuard } from "@/components/auth-guard";
import { api } from "@/lib/api";
import styles from "@/components/table-page.module.css";

type UserRow = {
  id: string;
  phone: string;
  full_name: string | null;
  role: string;
  account_status: string;
};

export default function UsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [filter, setFilter] = useState<string>("");

  const load = () => {
    api.users(filter || undefined).then(setRows);
  };

  useEffect(load, [filter]);

  return (
    <AuthGuard>
      <AdminShell activePath="/users">
        <div className={styles.page}>
          <h1 className={styles.title}>Utilisateurs</h1>
          <div className={styles.filters}>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className={styles.select}>
              <option value="">Tous les rôles</option>
              <option value="client">Client</option>
              <option value="driver">Chauffeur</option>
              <option value="partner">Partenaire</option>
              <option value="admin">Admin</option>
            </select>
            <button type="button" className={styles.btnRefresh} onClick={load}>
              Actualiser
            </button>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td>{u.full_name ?? "—"}</td>
                  <td>{u.phone}</td>
                  <td>{u.role}</td>
                  <td>
                    <span className={u.account_status === "active" ? styles.badgeOk : styles.badgeWarn}>
                      {u.account_status}
                    </span>
                  </td>
                  <td className={styles.actions}>
                    {u.account_status === "active" ? (
                      <button type="button" className={styles.btnKo} onClick={() => api.suspendUser(u.id).then(load)}>
                        Suspendre
                      </button>
                    ) : (
                      <button type="button" className={styles.btnOk} onClick={() => api.activateUser(u.id).then(load)}>
                        Réactiver
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminShell>
    </AuthGuard>
  );
}
