const SUPABASE_URL = process.env.EXPO_PUBLIC_API_URL || "https://heuvtszjelmaxziotquc.supabase.co";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";
const BASE = SUPABASE_URL.includes("functions/v1") ? SUPABASE_URL : `${SUPABASE_URL}/functions/v1`;

const REQUEST_TIMEOUT_MS = 20000;

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (SUPABASE_ANON_KEY) {
    headers["Authorization"] = `Bearer ${SUPABASE_ANON_KEY}`;
    headers["apikey"] = SUPABASE_ANON_KEY;
  }
  return headers;
}

async function request<T>(
  path: string,
  init: RequestInit,
  tag: string,
): Promise<ApiResult<T>> {
  const url = `${BASE}${path}`;
  console.log(`[API][${tag}] ${init.method ?? "GET"} ${url}`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...init,
      headers: { ...buildHeaders(), ...(init.headers as Record<string, string> | undefined) },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await res.text();
    console.log(`[API][${tag}] status=${res.status} body=${text.slice(0, 500)}`);
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      console.log(`[API][${tag}] body was not JSON`);
    }
    if (!res.ok) {
      const message = parsed?.error || parsed?.message || `HTTP ${res.status}`;
      return { ok: false, error: message, code: parsed?.code };
    }
    return { ok: true, data: parsed as T };
  } catch (err: any) {
    clearTimeout(timer);
    const message =
      err?.name === "AbortError"
        ? `Timeout after ${REQUEST_TIMEOUT_MS}ms`
        : err?.message || "Network Error";
    console.log(`[API][${tag}] EXCEPTION: ${message}`, err);
    return { ok: false, error: message };
  }
}

export type RegisterPayload = {
  public_key?: string;
  device_id: string;
  pulse: number;
  pin: string;
  salt?: string;
};

export type ClaimPayload = {
  wallet_address: string;
  device_id: string;
  aid_round_id?: number;
  pulse_data: {
    bpm: number;
    finger: boolean;
  };
};

export type ApiResult<T> =
  | { ok: true; data: T; queued?: false }
  | { ok: true; data: null; queued: true }
  | { ok: false; error: string; code?: string };

export type RegisterResponse = {
  success: boolean;
  wallet_address: string;
  user_id: string;
};

export type ClaimResponse = {
  success: boolean;
  tx_hash: string;
  claim_id: string;
  explorer_url: string;
};

export type BalanceResponse = {
  wallet_address: string;
  balance: string;
  status: string;
  claims: any[];
};

console.log("[API] BASE URL:", BASE);
console.log(
  "[API] Anon key present:",
  SUPABASE_ANON_KEY ? `yes (len=${SUPABASE_ANON_KEY.length})` : "NO — header will be missing!",
);

export async function register(
  payload: RegisterPayload,
): Promise<ApiResult<RegisterResponse>> {
  console.log("[API][register] payload:", JSON.stringify(payload));
  return request<RegisterResponse>(
    "/register",
    { method: "POST", body: JSON.stringify(payload) },
    "register",
  );
}

export async function claim(
  payload: ClaimPayload,
): Promise<ApiResult<ClaimResponse>> {
  return request<ClaimResponse>(
    "/claim",
    { method: "POST", body: JSON.stringify(payload) },
    "claim",
  );
}

export async function getBalance(
  walletAddress: string,
): Promise<ApiResult<BalanceResponse>> {
  try {
    const AsyncStorage = (await import("@react-native-async-storage/async-storage")).default;
    const raw = await AsyncStorage.getItem("lw:claims:v1");
    const claimed = raw ? Number.parseFloat(raw) : 0;
    const balance = (isNaN(claimed) ? 0 : claimed).toFixed(4);
    return {
      ok: true,
      data: {
        wallet_address: walletAddress,
        balance,
        status: claimed > 0 ? "Aid Received" : "Awaiting Disbursement",
        claims: [],
      },
    };
  } catch {
    return {
      ok: true,
      data: {
        wallet_address: walletAddress,
        balance: "0.0000",
        status: "Awaiting Disbursement",
        claims: [],
      },
    };
  }
}

export const apiBaseUrl = BASE;
