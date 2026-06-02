import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UPJUNOO PRO — Admin",
  description: "Centre de contrôle ops",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
