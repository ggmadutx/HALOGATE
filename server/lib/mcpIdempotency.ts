import { canonicalJson, sha256Hex } from "../../packages/guard-sdk/src/canonical";
import { pool } from "../db";

const KEY_PATTERN = /^[\x21-\x7e]{1,255}$/;
const WAIT_ATTEMPTS = 80;
const PENDING_STALE_MS = 45_000;

export class McpIdempotencyError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function readIdempotencyKey(header: unknown): string | null {
  if (typeof header !== "string") return null;
  const key = header.trim();
  if (!key) return null;
  if (!KEY_PATTERN.test(key)) {
    throw new McpIdempotencyError("Idempotency-Key must be 1-255 visible ASCII characters", 400, "IDEMPOTENCY_KEY_INVALID");
  }
  return key;
}

export function requestSha256(body: unknown): string {
  return sha256Hex(canonicalJson(body ?? {}));
}

function parseStoredResponse(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export async function withMcpIdempotency<T>(
  orgProfileId: string,
  key: string | null,
  body: unknown,
  run: () => Promise<T>,
): Promise<T> {
  if (!key) return run();
  const hash = requestSha256(body);
  const claimed = await claimKey(orgProfileId, key, hash);
  if (claimed.kind === "replay") return claimed.response as T;
  if (claimed.kind === "conflict") {
    throw new McpIdempotencyError("Idempotency-Key was reused with a different request", 409, "IDEMPOTENCY_KEY_CONFLICT");
  }
  if (claimed.kind === "pending") {
    const waited = await waitForCompletion(orgProfileId, key, hash);
    if (waited.kind === "replay") return waited.response as T;
    if (waited.kind === "conflict") {
      throw new McpIdempotencyError("Idempotency-Key was reused with a different request", 409, "IDEMPOTENCY_KEY_CONFLICT");
    }
    throw new McpIdempotencyError("Idempotency-Key is already in progress", 409, "IDEMPOTENCY_KEY_IN_PROGRESS");
  }

  try {
    const response = await run();
    await pool.query(
      `UPDATE mcp_idempotency_keys
       SET status = 'complete', response_json = $3
       WHERE org_profile_id = $1 AND idempotency_key = $2`,
      [orgProfileId, key, JSON.stringify(response)],
    );
    return response;
  } catch (err) {
    await pool.query(
      `DELETE FROM mcp_idempotency_keys
       WHERE org_profile_id = $1 AND idempotency_key = $2 AND status = 'pending'`,
      [orgProfileId, key],
    );
    throw err;
  }
}

async function claimKey(
  orgProfileId: string,
  key: string,
  hash: string,
  attempt = 0,
): Promise<{ kind: "claimed" } | { kind: "replay"; response: unknown } | { kind: "conflict" } | { kind: "pending" }> {
  await pool.query(
    `DELETE FROM mcp_idempotency_keys
     WHERE org_profile_id = $1 AND idempotency_key = $2 AND status = 'pending' AND created_at <= $3`,
    [orgProfileId, key, new Date(Date.now() - PENDING_STALE_MS).toISOString()],
  );
  const inserted = await pool.query(
    `INSERT INTO mcp_idempotency_keys (org_profile_id, idempotency_key, request_sha256, status, created_at)
     VALUES ($1, $2, $3, 'pending', $4)
     ON CONFLICT (org_profile_id, idempotency_key) DO NOTHING
     RETURNING org_profile_id`,
    [orgProfileId, key, hash, new Date().toISOString()],
  );
  if (inserted.rows.length > 0) return { kind: "claimed" };

  return readClaim(orgProfileId, key, hash, attempt);
}

async function readClaim(
  orgProfileId: string,
  key: string,
  hash: string,
  attempt: number,
): Promise<{ kind: "claimed" } | { kind: "replay"; response: unknown } | { kind: "conflict" } | { kind: "pending" }> {
  const existing = await pool.query(
    `SELECT request_sha256, status, response_json
     FROM mcp_idempotency_keys
     WHERE org_profile_id = $1 AND idempotency_key = $2`,
    [orgProfileId, key],
  );
  const row = existing.rows[0] as
    | { request_sha256?: string; status?: string; response_json?: unknown }
    | undefined;
  if (!row) {
    if (attempt >= 3) {
      throw new McpIdempotencyError("Idempotency-Key claim failed", 409, "IDEMPOTENCY_KEY_IN_PROGRESS");
    }
    return claimKey(orgProfileId, key, hash, attempt + 1);
  }
  if (row.request_sha256 !== hash) return { kind: "conflict" };
  if (row.status === "complete" && row.response_json != null) {
    return { kind: "replay", response: parseStoredResponse(row.response_json) };
  }
  return { kind: "pending" };
}

async function waitForCompletion(
  orgProfileId: string,
  key: string,
  hash: string,
): Promise<{ kind: "replay"; response: unknown } | { kind: "pending" } | { kind: "conflict" }> {
  for (let attempt = 0; attempt < WAIT_ATTEMPTS; attempt += 1) {
    await sleep(50);
    const existing = await pool.query(
      `SELECT request_sha256, status, response_json
       FROM mcp_idempotency_keys
       WHERE org_profile_id = $1 AND idempotency_key = $2`,
      [orgProfileId, key],
    );
    const row = existing.rows[0] as
      | { request_sha256?: string; status?: string; response_json?: unknown }
      | undefined;
    if (!row) return { kind: "pending" };
    if (row.request_sha256 !== hash) return { kind: "conflict" };
    if (row.status === "complete" && row.response_json != null) {
      return { kind: "replay", response: parseStoredResponse(row.response_json) };
    }
  }
  return { kind: "pending" };
}
