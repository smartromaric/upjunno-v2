import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";
import { clearSession, getToken, saveSession } from "@/lib/auth";

type AuthState = {
  token: string | null;
  userId: string | null;
  phone: string | null;
  fullName: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setPhone: (phone: string) => void;
  pendingOtpCode: string | null;
  setPendingOtpCode: (code: string | null) => void;
  login: (phone: string, code: string, fullName?: string) => Promise<void>;
  requestOtp: (phone: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [phone, setPhoneState] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [pendingOtpCode, setPendingOtpCodeState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setPendingOtpCode = useCallback((code: string | null) => setPendingOtpCodeState(code), []);

  const refreshMe = useCallback(async () => {
    const t = await getToken();
    if (!t) {
      setToken(null);
      setUserId(null);
      return;
    }
    const me = await api.me(t);
    setToken(t);
    setUserId(me.id);
    setPhoneState(me.phone);
    setFullName(me.full_name);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await refreshMe();
      } catch {
        await clearSession();
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [refreshMe]);

  const setPhone = useCallback((p: string) => setPhoneState(p), []);

  const requestOtp = useCallback(async (p: string) => {
    await api.requestOtp(p);
    setPhoneState(p);
  }, []);

  const login = useCallback(async (p: string, code: string, fullName?: string) => {
    const res = await api.verifyOtp(p, code, fullName);
    await saveSession(res.access_token, p);
    setToken(res.access_token);
    setUserId(res.user_id);
    setPhoneState(p);
    if (fullName) setFullName(fullName);
    await refreshMe();
  }, [refreshMe]);

  const logout = useCallback(async () => {
    await clearSession();
    setToken(null);
    setUserId(null);
    setPhoneState(null);
    setFullName(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      userId,
      phone,
      fullName,
      isLoading,
      isAuthenticated: !!token,
      pendingOtpCode,
      setPendingOtpCode,
      setPhone,
      login,
      requestOtp,
      logout,
      refreshMe,
    }),
    [token, userId, phone, fullName, pendingOtpCode, isLoading, setPhone, setPendingOtpCode, login, requestOtp, logout, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth hors AuthProvider");
  return ctx;
}
