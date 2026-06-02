/**
 * Client HTTP — FastAPI UPJUNOO PRO
 */

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export type ApiError = { detail?: string; message?: string };

export class ApiClientError extends Error {
  status: number;
  body: ApiError;

  constructor(status: number, body: ApiError) {
    super(body.detail ?? body.message ?? `Erreur API (${status})`);
    this.status = status;
    this.body = body;
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string>),
    },
  });
  if (!res.ok) {
    const body = await parseJson<ApiError>(res);
    throw new ApiClientError(res.status, body);
  }
  return parseJson<T>(res);
}

export function wsUrl(path: string): string {
  const base = API_URL.replace(/^http/, "ws");
  return `${base}${path}`;
}

export const api = {
  requestOtp: (phone: string) =>
    apiFetch<{ ok: boolean }>("/api/v1/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  verifyOtp: (phone: string, code: string, full_name?: string) =>
    apiFetch<{
      access_token: string;
      user_id: string;
      role: string;
    }>("/api/v1/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({
        phone,
        code,
        role: "client",
        full_name: full_name ?? null,
      }),
    }),

  me: (token: string) =>
    apiFetch<{
      id: string;
      phone: string;
      full_name: string | null;
      role: string;
      is_verified: boolean;
    }>("/api/v1/auth/me", { token }),

  estimate: (
    params: {
      pickup_lat: number;
      pickup_lng: number;
      dropoff_lat: number;
      dropoff_lng: number;
      tier_code?: string;
    },
    token?: string | null,
  ) => {
    const q = new URLSearchParams({
      pickup_lat: String(params.pickup_lat),
      pickup_lng: String(params.pickup_lng),
      dropoff_lat: String(params.dropoff_lat),
      dropoff_lng: String(params.dropoff_lng),
      tier_code: params.tier_code ?? "eco",
    });
    return apiFetch<{
      distance_km: number;
      duration_min: number;
      total_price: number;
      tier_code: string;
      price_base: number;
      price_distance: number;
      price_time: number;
    }>(`/api/v1/pricing/estimate?${q}`, { token });
  },

  createRide: (
    token: string,
    body: {
      pickup_lat: number;
      pickup_lng: number;
      dropoff_lat: number;
      dropoff_lng: number;
      tier_code: string;
      payment_method: string;
      pickup_address?: Record<string, string>;
      dropoff_address?: Record<string, string>;
    },
  ) =>
    apiFetch<RideDto>("/api/v1/rides", {
      method: "POST",
      token,
      body: JSON.stringify(body),
    }),

  getRide: (token: string, rideId: string) =>
    apiFetch<RideDto>(`/api/v1/rides/${rideId}`, { token }),

  rideHistory: (token: string) =>
    apiFetch<RideDto[]>("/api/v1/rides/history", { token }),
};

export type RideDto = {
  id: string;
  status: string;
  service_type: string;
  tier_code: string;
  client_id: string;
  driver_id: string | null;
  pickup_lat: number | null;
  pickup_lng: number | null;
  dropoff_lat: number | null;
  dropoff_lng: number | null;
  pickup_address: Record<string, string> | null;
  dropoff_address: Record<string, string> | null;
  distance_km: number | null;
  duration_min: number | null;
  payment_method: string;
  total_price: number | null;
  validation_code: string | null;
  created_at: string | null;
};

export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString("fr-FR")} F`;
}
