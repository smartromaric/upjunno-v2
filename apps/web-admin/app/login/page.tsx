"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { api } from "@/lib/api";
import { setToken } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("+2250700000000");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendOtp = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.requestOtp(phone);
      setStep("otp");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.verifyOtp(phone, code);
      setToken(res.access_token);
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code invalide");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#0F1419",
        color: "#E8EDF2",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: 380,
          padding: 32,
          background: "#151B22",
          borderRadius: 16,
          border: "1px solid #1E2832",
        }}
      >
        <h1 style={{ margin: "0 0 8px", fontSize: 22 }}>
          UP<span style={{ color: "#247f8d" }}>JUNOO</span> Admin
        </h1>
        <p style={{ color: "#8B9AAB", marginBottom: 24, fontSize: 14 }}>
          Connexion OTP — compte admin seed
        </p>

        {step === "phone" ? (
          <>
            <label style={{ fontSize: 13, color: "#8B9AAB" }}>Téléphone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{
                width: "100%",
                marginTop: 8,
                marginBottom: 16,
                padding: 12,
                borderRadius: 8,
                border: "1px solid #1E2832",
                background: "#0F1419",
                color: "#E8EDF2",
              }}
            />
            <button
              type="button"
              onClick={sendOtp}
              disabled={loading}
              style={{
                width: "100%",
                padding: 14,
                borderRadius: 10,
                border: "none",
                background: "#247f8d",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {loading ? "Envoi…" : "Recevoir le code"}
            </button>
          </>
        ) : (
          <>
            <label style={{ fontSize: 13, color: "#8B9AAB" }}>Code OTP (logs serveur)</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              style={{
                width: "100%",
                marginTop: 8,
                marginBottom: 16,
                padding: 12,
                borderRadius: 8,
                border: "1px solid #1E2832",
                background: "#0F1419",
                color: "#E8EDF2",
                letterSpacing: 4,
              }}
            />
            <button
              type="button"
              onClick={verify}
              disabled={loading || code.length < 6}
              style={{
                width: "100%",
                padding: 14,
                borderRadius: 10,
                border: "none",
                background: "#F8BB10",
                color: "#0A0A0A",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {loading ? "Connexion…" : "Se connecter"}
            </button>
          </>
        )}
        {error ? <p style={{ color: "#F04438", marginTop: 16, fontSize: 13 }}>{error}</p> : null}
      </div>
    </div>
  );
}
