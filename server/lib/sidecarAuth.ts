import { createHash } from "node:crypto";
import type { Request, Response } from "express";
import { pool } from "../db";
import { decryptSecret } from "./session";

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function readStoredPrivateKey(stored?: string | null): string | null {
  if (!stored) return null;
  if (stored.includes("BEGIN")) return stored;
  try {
    return decryptSecret(stored);
  } catch {
    return null;
  }
}

export async function authenticateSidecar(
  req: Request,
  res: Response,
): Promise<{
  orgProfileId: string;
  publicKeyPem?: string | null;
  privateKeyPem?: string | null;
} | null> {
  const apiKey = (req.headers["x-api-key"] as string | undefined) || "";
  if (!apiKey) {
    res.status(401).json({ error: "Sidecar API key required", code: "SIDECAR_KEY_REQUIRED" });
    return null;
  }

  const keyHash = sha256Hex(apiKey);
  const result = await pool.query(
    `SELECT k.org_profile_id, k.status, k.expires_at, o.sidecar_public_key_pem, o.sidecar_private_key_pem
     FROM api_keys k
     LEFT JOIN org_profiles o ON o.id = k.org_profile_id
     WHERE k.key_hash = $1
     LIMIT 1`,
    [keyHash],
  );
  const key = result.rows[0] as
    | {
        org_profile_id?: string;
        status?: string;
        expires_at?: string | Date | null;
        sidecar_public_key_pem?: string | null;
        sidecar_private_key_pem?: string | null;
      }
    | undefined;
  if (!key || key.status !== "active" || !key.org_profile_id) {
    res.status(401).json({ error: "Invalid sidecar API key", code: "SIDECAR_KEY_INVALID" });
    return null;
  }
  if (key.expires_at && new Date(key.expires_at) < new Date()) {
    res.status(401).json({ error: "Sidecar API key expired", code: "SIDECAR_KEY_EXPIRED" });
    return null;
  }
  return {
    orgProfileId: key.org_profile_id,
    publicKeyPem: key.sidecar_public_key_pem,
    privateKeyPem: readStoredPrivateKey(key.sidecar_private_key_pem),
  };
}
