import { createPrivateKey, generateKeyPairSync } from "node:crypto";
import { pool } from "../db";
import {
  issueMandate,
  LEGACY_CUMULATIVE_WINDOW_SECONDS,
  type HumanMandateToken,
} from "../../packages/guard-sdk/src/mandate";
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

export async function issueAndStoreMandate(
  orgProfileId: string,
  actorEmail = "console-issuer",
): Promise<HumanMandateToken> {
  const org = await pool.query(
    `SELECT per_action_max_usd, cumulative_window_max_usd, max_calls_per_minute, max_identical_call_streak
     FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const row = org.rows[0] ?? {};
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
  await pool.query(`UPDATE org_profiles SET issued_mandate = $2::jsonb WHERE id = $1`, [
    orgProfileId,
    JSON.stringify(mandate),
  ]);
  return mandate;
}

export function issuedMandateNeedsWindowAlignment(mandate: HumanMandateToken | null): boolean {
  if (!mandate) return true;
  const seconds = mandate.limits?.cumulativeWindowSeconds;
  return seconds == null || seconds === LEGACY_CUMULATIVE_WINDOW_SECONDS;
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
  let mandate: HumanMandateToken | null = null;
  if (row?.issued_mandate) {
    mandate =
      typeof row.issued_mandate === "string"
        ? (JSON.parse(row.issued_mandate) as HumanMandateToken)
        : row.issued_mandate;
  }
  if (issuedMandateNeedsWindowAlignment(mandate)) {
    mandate = await issueAndStoreMandate(orgProfileId);
  }
  return { mandate, issuerPublicKeyPem: row?.issuer_public_key_pem || mandate?.issuerPublicKeyPem || null };
}
