import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";
import { clearSession, getToken, saveSession } from "@/lib/auth";

type AuthCtx = {
  token: string | null;
  phone: string | null;
  driverId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  pendingOtpCode: string | null;
  setPhone: (p: string) => void;
  setPendingOtpCode: (c: string | null) => void;
  requestOtp: (phone: string) => Promise<void>;
  login: (phone: string, code: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [driverId, setDriverId] = useState<string | null>(null);
  const [pendingOtpCode, setPendingOtpCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const t = await getToken();
      if (!t) {
        setIsLoading(false);
        return;
      }
      try {
        const me = await api.driverMe(t);
        setToken(t);
        setDriverId(me.id);
      } catch {
        await clearSession();
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const requestOtp = useCallback(async (p: string) => {
    await api.requestOtp(p);
    setPhone(p);
  }, []);

  const login = useCallback(async (p: string, code: string, fullName?: string) => {
    const res = await api.verifyOtp(p, code, fullName);
    await saveSession(res.access_token, p);
    setToken(res.access_token);
    setDriverId(res.user_id);
    setPhone(p);
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    setToken(null);
    setPhone(null);
    setDriverId(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      phone,
      driverId,
      isLoading,
      isAuthenticated: !!token,
      pendingOtpCode,
      setPhone,
      setPendingOtpCode,
      requestOtp,
      login,
      logout,
    }),
    [token, phone, driverId, isLoading, pendingOtpCode, requestOtp, login, logout],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth");
  return c;
}
