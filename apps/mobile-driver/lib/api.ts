const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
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
    const body = await parseJson<{ detail?: string }>(res);
    throw new ApiClientError(body.detail ?? `Erreur ${res.status}`, res.status);
  }
  return parseJson<T>(res);
}

export function wsUrl(path: string) {
  return `${API_URL.replace(/^http/, "ws")}${path}`;
}

export type DriverProfile = {
  id: string;
  status: string;
  is_online: boolean;
  is_available: boolean;
  rating_avg: number;
  total_rides: number;
  current_lat: number | null;
  current_lng: number | null;
};

export type DriverOffer = {
  ride_id: string;
  distance_km?: number;
  total_price?: number;
  pickup_lat?: number;
  pickup_lng?: number;
  tier_code?: string;
};

export type RideDto = {
  id: string;
  status: string;
  total_price: number | null;
  validation_code: string | null;
  pickup_address: { label?: string } | null;
  dropoff_address: { label?: string } | null;
  distance_km: number | null;
};

export const api = {
  requestOtp: (phone: string) =>
    apiFetch<{ ok: boolean }>("/api/v1/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  verifyOtp: (phone: string, code: string, full_name?: string) =>
    apiFetch<{ access_token: string; user_id: string; role: string }>(
      "/api/v1/auth/otp/verify",
      {
        method: "POST",
        body: JSON.stringify({ phone, code, role: "driver", full_name }),
      },
    ),

  driverMe: (token: string) =>
    apiFetch<DriverProfile>("/api/v1/drivers/me", { token }),

  patchStatus: (token: string, body: { is_online?: boolean; is_available?: boolean }) =>
    apiFetch<DriverProfile>("/api/v1/drivers/me/status", {
      method: "PATCH",
      token,
      body: JSON.stringify(body),
    }),

  postLocation: (token: string, lat: number, lng: number) =>
    apiFetch<DriverProfile>("/api/v1/drivers/me/location", {
      method: "POST",
      token,
      body: JSON.stringify({ lat, lng }),
    }),

  offers: (token: string) =>
    apiFetch<DriverOffer[]>("/api/v1/drivers/me/offers", { token }),

  wallet: (token: string) =>
    apiFetch<{ balance: number; currency: string }>("/api/v1/drivers/me/wallet", { token }),

  acceptRide: (token: string, rideId: string) =>
    apiFetch<RideDto>(`/api/v1/rides/${rideId}/accept`, { method: "POST", token }),

  arriveRide: (token: string, rideId: string) =>
    apiFetch<RideDto>(`/api/v1/rides/${rideId}/arrive`, { method: "POST", token }),

  startRide: (token: string, rideId: string) =>
    apiFetch<RideDto>(`/api/v1/rides/${rideId}/start`, { method: "POST", token }),

  completeRide: (token: string, rideId: string) =>
    apiFetch<RideDto>(`/api/v1/rides/${rideId}/complete`, { method: "POST", token }),

  getRide: (token: string, rideId: string) =>
    apiFetch<RideDto>(`/api/v1/rides/${rideId}`, { token }),

  rideHistory: (token: string) =>
    apiFetch<RideDto[]>("/api/v1/rides/history", { token }),
};

export function formatFcfa(n: number) {
  return `${n.toLocaleString("fr-FR")} F`;
}
