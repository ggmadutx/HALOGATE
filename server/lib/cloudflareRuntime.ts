export interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  all: <T = Record<string, unknown>>() => Promise<{ results?: T[] }>;
  run: () => Promise<{ success: boolean; meta?: { changes?: number } }>;
}

export interface D1DatabaseLike {
  prepare: (query: string) => D1PreparedStatement;
  exec?: (query: string) => Promise<unknown>;
}

export interface CloudflareBindings {
  DB?: D1DatabaseLike;
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
  SESSION_SECRET?: string;
  APP_URL?: string;
  HALOGATE_INGEST_URL?: string;
  RFC3161_TSA_URL?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_PRICE_PRO?: string;
  STRIPE_PRICE_SCALE?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  HALOGATE_ALLOW_SIMULATED_BILLING?: string;
  HALOGATE_ALLOW_PRIVATE_EGRESS?: string;
  NODE_ENV?: string;
}

const JSON_COLUMNS = new Set([
  "issued_mandate",
  "sequence_snapshot",
  "merkle_proof",
  "bitcoin_anchor_proof",
  "payload",
  "metadata",
  "recent_call_timestamps",
  "response_json",
  "payload",
]);

let d1: D1DatabaseLike | null = null;

export function bindCloudflareEnv(env: CloudflareBindings): void {
  d1 = env.DB ?? null;
  process.env.HALOGATE_RUNTIME = "cloudflare";
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === "string") process.env[key] = value;
  }
  if (!process.env.NODE_ENV) {
    Object.assign(process.env, { NODE_ENV: "production" });
  }
}

export function getD1(): D1DatabaseLike | null {
  return d1;
}

export function isCloudflareRuntime(): boolean {
  return process.env.HALOGATE_RUNTIME === "cloudflare" || Boolean(d1);
}

export function ingestEndpointUrl(): string {
  if (process.env.HALOGATE_INGEST_URL) return process.env.HALOGATE_INGEST_URL;
  if (process.env.APP_URL) return `${process.env.APP_URL.replace(/\/$/, "")}/api/v1/receipts`;
  return `http://127.0.0.1:${process.env.PORT || 5000}/api/v1/receipts`;
}

function parseJsonValue(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

export function hydrateRow(row: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = { ...row };
  for (const [key, value] of Object.entries(next)) {
    if (JSON_COLUMNS.has(key)) next[key] = parseJsonValue(value);
  }
  return next;
}

export function toSqliteQuery(sql: string, params: unknown[] = []): { sql: string; values: unknown[] } {
  let converted = sql
    .replace(/\$(\d+)::jsonb/gi, "$$$1")
    .replace(/\$(\d+)::int/gi, "$$$1")
    .replace(/\bnow\(\)/gi, "strftime('%Y-%m-%dT%H:%M:%fZ','now')")
    .replace(/strftime\('%Y-%m-%dT%H:%M:%fZ','now'\)\s*\+\s*\(\$(\d+)\s*\*\s*interval\s*'1 millisecond'\)/gi, "strftime('%Y-%m-%dT%H:%M:%fZ','now')");

  const values: unknown[] = [];
  converted = converted.replace(/\$(\d+)/g, (_match, index: string) => {
    const value = params[Number(index) - 1];
    if (value instanceof Date) values.push(value.toISOString());
    else if (typeof value === "boolean") values.push(value ? 1 : 0);
    else if (value === undefined) values.push(null);
    else values.push(value);
    return "?";
  });
  return { sql: converted, values };
}
