"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { clearToken } from "@/lib/auth";
import styles from "./admin-shell.module.css";

const NAV = [
  { href: "/", label: "Live Ops" },
  { href: "/rides", label: "Courses" },
  { href: "/kyc", label: "KYC" },
  { href: "/users", label: "Utilisateurs" },
];

export function AdminShell({
  children,
  activePath = "/",
}: {
  children: React.ReactNode;
  activePath?: string;
}) {
  const router = useRouter();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          UP<span>JUNOO</span> PRO
        </div>
        <nav className={styles.nav}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.href === activePath ? styles.navActive : styles.navItem}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className={styles.logout}
          onClick={() => {
            clearToken();
            router.push("/login");
          }}
        >
          Déconnexion
        </button>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
