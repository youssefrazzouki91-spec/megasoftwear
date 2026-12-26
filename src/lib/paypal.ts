import { createHash } from "node:crypto";

type PayPalConfig = { clientId: string; secret: string; baseUrl: string; mode: "live" | "sandbox" };
type ConnectionStatus = "unconfigured" | "verified" | "failed";

let connectionCache: { fingerprint: string; status: ConnectionStatus; expiresAt: number } | null = null;

export function getPayPalConfig(): PayPalConfig | null {
  const clientId = (process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "").trim();
  const secret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();
  if (!clientId || !secret) return null;
  const mode = process.env.PAYPAL_ENV?.toLowerCase().trim() === "live" ? "live" : "sandbox";
  return {
    clientId,
    secret,
    mode,
    baseUrl: mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com",
  };
}

async function getAccessToken(config: PayPalConfig): Promise<string> {
  const credentials = Buffer.from(`${config.clientId}:${config.secret}`).toString("base64");
  const response = await fetch(`${config.baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`PayPal authentication failed (${response.status})`);
  const data = await response.json() as { access_token?: string };
  if (!data.access_token) throw new Error("PayPal did not return an access token");
  return data.access_token;
}

export async function checkPayPalConnection(): Promise<ConnectionStatus> {
  const config = getPayPalConfig();
  if (!config) return "unconfigured";
  const fingerprint = createHash("sha256").update(config.clientId).update("\0").update(config.secret).update(config.mode).digest("hex");
  if (connectionCache?.fingerprint === fingerprint && connectionCache.expiresAt > Date.now()) return connectionCache.status;
  let status: ConnectionStatus = "failed";
  try {
    await getAccessToken(config);
    status = "verified";
  } catch {
    // Only a generic status is shown; credentials and PayPal errors stay server-side.
  }
  connectionCache = { fingerprint, status, expiresAt: Date.now() + 30000 };
  return status;
}

export async function paypalRequest<T>(path: string, options: { method: "POST" | "GET"; body?: unknown; requestId?: string }): Promise<T> {
  const config = getPayPalConfig();
  if (!config) throw new Error("PayPal is not configured");
  const token = await getAccessToken(config);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  if (options.requestId) headers["PayPal-Request-Id"] = options.requestId;
  const response = await fetch(`${config.baseUrl}${path}`, {
    method: options.method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("PayPal API error", response.status, data?.name || "unknown");
    throw new Error("PayPal could not process the request");
  }
  return data as T;
}
