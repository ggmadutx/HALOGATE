import { createPrivateKey, generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { pool } from "../db";
import { canonicalJson } from "../../packages/guard-sdk/src/canonical";
import { issueMandate, type HumanMandateToken } from "../../packages/guard-sdk/src/mandate";
import { decryptSecret, encryptSecret } from "./session";
import { readStoredPrivateKey } from "./sidecarAuth";

function pemFromStored(stored?: string | null): string | null {
  if (!stored) return null;
  if (stored.includes("BEGIN")) return stored;
  try {
    return decryptSecret(stored);
  } catch {
    return readStoredPrivateKey(stored);
  }
}

export async function ensureIssuerKeys(orgProfileId: string): Promise<{
  issuerPublicKeyPem: string;
  issuerPrivateKeyPem: string;
}> {
  const existing = await pool.query(
    `SELECT issuer_public_key_pem, issuer_private_key_pem FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const row = existing.rows[0] as
    | { issuer_public_key_pem?: string | null; issuer_private_key_pem?: string | null }
    | undefined;
  const privatePem = pemFromStored(row?.issuer_private_key_pem);
  if (row?.issuer_public_key_pem && privatePem) {
    return { issuerPublicKeyPem: row.issuer_public_key_pem, issuerPrivateKeyPem: privatePem };
  }

  const pair = generateKeyPairSync("ed25519");
  const issuerPublicKeyPem = pair.publicKey.export({ type: "spki", format: "pem" }).toString();
  const issuerPrivateKeyPem = pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  await pool.query(
    `UPDATE org_profiles SET issuer_public_key_pem = $2, issuer_private_key_pem = $3 WHERE id = $1`,
    [orgProfileId, issuerPublicKeyPem, encryptSecret(issuerPrivateKeyPem)],
  );
  return { issuerPublicKeyPem, issuerPrivateKeyPem };
}

async function carryWindowCounters(previousMandateId: string, nextMandateId: string) {
  const existing = await pool.query(
    `SELECT window_spend_usd, window_actions, last_params_sha256, last_tool_name,
            last_allowed_params_sha256, last_allowed_tool_name, duplicate_streak,
            window_expires_at, recent_call_timestamps
     FROM mandate_window_counters WHERE mandate_id = $1`,
    [previousMandateId],
  );
  const row = existing.rows[0] as
    | {
        window_spend_usd?: number | string | null;
        window_actions?: number | string | null;
        last_params_sha256?: string | null;
        last_tool_name?: string | null;
        last_allowed_params_sha256?: string | null;
        last_allowed_tool_name?: string | null;
        duplicate_streak?: number | string | null;
        window_expires_at?: string | null;
        recent_call_timestamps?: unknown;
      }
    | undefined;
  if (!row) {
    return { spendUsd: 0, actions: 0 };
  }
  const timestamps =
    typeof row.recent_call_timestamps === "string"
      ? row.recent_call_timestamps
      : JSON.stringify(row.recent_call_timestamps ?? []);
  await pool.query(
    `INSERT INTO mandate_window_counters (
       mandate_id, window_spend_usd, window_actions, last_params_sha256, last_tool_name,
       last_allowed_params_sha256, last_allowed_tool_name, duplicate_streak,
       window_expires_at, recent_call_timestamps
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
     ON CONFLICT (mandate_id) DO UPDATE SET
       window_spend_usd = EXCLUDED.window_spend_usd,
       window_actions = EXCLUDED.window_actions,
       last_params_sha256 = EXCLUDED.last_params_sha256,
       last_tool_name = EXCLUDED.last_tool_name,
       last_allowed_params_sha256 = EXCLUDED.last_allowed_params_sha256,
       last_allowed_tool_name = EXCLUDED.last_allowed_tool_name,
       duplicate_streak = EXCLUDED.duplicate_streak,
       window_expires_at = EXCLUDED.window_expires_at,
       recent_call_timestamps = EXCLUDED.recent_call_timestamps`,
    [
      nextMandateId,
      Number(row.window_spend_usd ?? 0),
      Number(row.window_actions ?? 0),
      row.last_params_sha256 ?? null,
      row.last_tool_name ?? null,
      row.last_allowed_params_sha256 ?? null,
      row.last_allowed_tool_name ?? null,
      Number(row.duplicate_streak ?? 0),
      row.window_expires_at ?? null,
      timestamps,
    ],
  );
  return {
    spendUsd: Number(row.window_spend_usd ?? 0),
    actions: Number(row.window_actions ?? 0),
  };
}

async function recordCutover(input: {
  orgProfileId: string;
  previousMandateId: string;
  nextMandateId: string;
  issuerPrivateKeyPem: string;
  carriedWindowSpendUsd: number;
  carriedWindowActions: number;
}) {
  const unsigned = {
    type: "mandate.cutover",
    orgProfileId: input.orgProfileId,
    previousMandateId: input.previousMandateId,
    nextMandateId: input.nextMandateId,
    carriedWindowSpendUsd: input.carriedWindowSpendUsd,
    carriedWindowActions: input.carriedWindowActions,
    issuedAt: new Date().toISOString(),
  };
  const signatureB64 = sign(
    null,
    Buffer.from(canonicalJson(unsigned)),
    createPrivateKey(input.issuerPrivateKeyPem),
  ).toString("base64");
  const payload = { ...unsigned, signatureB64 };
  await pool.query(
    `INSERT INTO mandate_cutovers (
       id, org_profile_id, previous_mandate_id, next_mandate_id,
       carried_window_spend_usd, carried_window_actions, payload
     ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
    [
      randomUUID().replace(/-/g, ""),
      input.orgProfileId,
      input.previousMandateId,
      input.nextMandateId,
      input.carriedWindowSpendUsd,
      input.carriedWindowActions,
      JSON.stringify(payload),
    ],
  );
  return payload;
}

export async function issueAndStoreMandate(
  orgProfileId: string,
  actorEmail = "console-issuer",
): Promise<HumanMandateToken> {
  const org = await pool.query(
    `SELECT per_action_max_usd, cumulative_window_max_usd, max_calls_per_minute, max_identical_call_streak, issued_mandate
     FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const row = org.rows[0] ?? {};
  const previous = parseStoredMandate(row.issued_mandate);
  const keys = await ensureIssuerKeys(orgProfileId);
  const mandate = issueMandate({
    issuerPrivateKey: createPrivateKey(keys.issuerPrivateKeyPem),
    issuerPublicKeyPem: keys.issuerPublicKeyPem,
    orgProfileId,
    actorEmail,
    limits: {
      perActionMaxUsd: Number(row.per_action_max_usd ?? 250),
      cumulativeWindowMaxUsd: Number(row.cumulative_window_max_usd ?? 1000),
      maxCallsPerMinute: Number(row.max_calls_per_minute ?? 60),
      maxIdenticalCallStreak: Number(row.max_identical_call_streak ?? 3),
    },
  });
  if (previous?.mandateId && previous.mandateId !== mandate.mandateId) {
    const carried = await carryWindowCounters(previous.mandateId, mandate.mandateId);
    await recordCutover({
      orgProfileId,
      previousMandateId: previous.mandateId,
      nextMandateId: mandate.mandateId,
      issuerPrivateKeyPem: keys.issuerPrivateKeyPem,
      carriedWindowSpendUsd: carried.spendUsd,
      carriedWindowActions: carried.actions,
    });
  }
  await pool.query(`UPDATE org_profiles SET issued_mandate = $2::jsonb WHERE id = $1`, [
    orgProfileId,
    JSON.stringify(mandate),
  ]);
  return mandate;
}

export function parseStoredMandate(value: unknown): HumanMandateToken | null {
  if (!value) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as HumanMandateToken;
    } catch {
      return null;
    }
  }
  if (typeof value === "object") return value as HumanMandateToken;
  return null;
}

export async function loadIssuedMandate(orgProfileId: string): Promise<{
  mandate: HumanMandateToken | null;
  issuerPublicKeyPem: string | null;
}> {
  const result = await pool.query(
    `SELECT issued_mandate, issuer_public_key_pem FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const row = result.rows[0] as
    | { issued_mandate?: HumanMandateToken | string | null; issuer_public_key_pem?: string | null }
    | undefined;
  let mandate = parseStoredMandate(row?.issued_mandate);
  if (!mandate) {
    mandate = await issueAndStoreMandate(orgProfileId);
  }
  return { mandate, issuerPublicKeyPem: row?.issuer_public_key_pem || mandate?.issuerPublicKeyPem || null };
}
