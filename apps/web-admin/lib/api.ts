import { getToken } from "./auth";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers as Record<string, string>),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { detail?: string }).detail ?? `Erreur ${res.status}`);
  }
  if (res.status === 204) return {} as T;
  return res.json();
}

export function wsUrl(path: string) {
  return `${API.replace(/^http/, "ws")}${path}`;
}

export type LiveKpis = {
  drivers_online: number;
  active_rides: number;
  pending_matching: number;
  gmv_today_fcfa: number;
};

export type LiveDriver = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: string;
  partner?: string | null;
  priority: number;
};

export type LiveRide = {
  id: string;
  status: string;
  pickup_lat: number;
  pickup_lng: number;
  client_name: string;
  tier: string;
};

export type LiveMap = {
  kpis: LiveKpis;
  drivers: LiveDriver[];
  rides: LiveRide[];
};

export const api = {
  requestOtp: (phone: string) =>
    apiFetch<{ ok: boolean }>("/api/v1/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  verifyOtp: (phone: string, code: string) =>
    apiFetch<{ access_token: string }>("/api/v1/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ phone, code, role: "admin" }),
    }),

  liveMap: () => apiFetch<LiveMap>("/api/v1/admin/live/map"),

  users: (role?: string) =>
    apiFetch<
      {
        id: string;
        phone: string;
        full_name: string | null;
        role: string;
        account_status: string;
      }[]
    >(`/api/v1/admin/users${role ? `?role=${role}` : ""}`),

  suspendUser: (id: string) =>
    apiFetch(`/api/v1/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ account_status: "suspended" }),
    }),

  activateUser: (id: string) =>
    apiFetch(`/api/v1/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ account_status: "active" }),
    }),

  kyc: (status = "pending") =>
    apiFetch<
      {
        id: string;
        user_id: string;
        doc_type: string;
        status: string;
        front_url: string | null;
      }[]
    >(`/api/v1/admin/kyc?status=${status}`),

  reviewKyc: (id: string, status: "approved" | "rejected", reason?: string) =>
    apiFetch(`/api/v1/admin/kyc/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, review_reason: reason }),
    }),

  rides: (status?: string) =>
    apiFetch<
      {
        id: string;
        status: string;
        client_name: string;
        driver_id: string | null;
        tier_code: string;
        total_price: number | null;
      }[]
    >(`/api/v1/admin/rides${status ? `?status=${status}` : ""}`),

  reassignRide: (rideId: string, driverId: string) =>
    apiFetch(`/api/v1/admin/rides/${rideId}/reassign`, {
      method: "POST",
      body: JSON.stringify({ driver_id: driverId }),
    }),
};

export function demoLiveMap(): LiveMap {
  return {
    kpis: { drivers_online: 0, active_rides: 0, pending_matching: 0, gmv_today_fcfa: 0 },
    drivers: [],
    rides: [],
  };
}
