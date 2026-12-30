import { createHmac, randomUUID } from "node:crypto";
import { pool } from "../db";
import { logger } from "../logger";
import { decryptSecret, encryptSecret } from "./session";
import { safeFetch } from "./ssrfProtection";

const RETRY_DELAYS_MS = [60_000, 300_000, 900_000];

function readWebhookSecret(stored?: string | null): string | null {
  if (!stored) return null;
  if (stored.startsWith("whsec_")) return stored;
  try {
    return decryptSecret(stored);
  } catch {
    return null;
  }
}

export async function ensureWebhookSecret(orgProfileId: string): Promise<string> {
  const result = await pool.query(`SELECT webhook_secret FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const existing = readWebhookSecret(result.rows[0]?.webhook_secret);
  if (existing) return existing;
  const secret = `whsec_${randomUUID().replace(/-/g, "")}`;
  await pool.query(`UPDATE org_profiles SET webhook_secret = $2 WHERE id = $1`, [orgProfileId, encryptSecret(secret)]);
  return secret;
}

export function signWebhookPayload(timestamp: string, payload: string, secret: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
}

export async function enqueueStepUpWebhook(input: {
  orgProfileId: string;
  url: string;
  payload: Record<string, unknown>;
}): Promise<void> {
  const secret = await ensureWebhookSecret(input.orgProfileId);
  const deliveryId = randomUUID();
  await pool.query(
    `INSERT INTO webhook_deliveries (
      id, org_profile_id, event_type, url, payload, status, attempt_number, next_retry_at
    ) VALUES ($1, $2, $3, $4, $5::jsonb, 'pending', 0, now())`,
    [deliveryId, input.orgProfileId, "halogate.step_up_required", input.url, JSON.stringify(input.payload)],
  );
  await attemptDelivery(deliveryId, secret);
}

async function attemptDelivery(deliveryId: string, secret?: string): Promise<void> {
  const result = await pool.query(`SELECT * FROM webhook_deliveries WHERE id = $1`, [deliveryId]);
  const row = result.rows[0] as
    | {
        id: string;
        org_profile_id: string;
        event_type: string;
        url: string;
        payload: unknown;
        attempt_number: number;
      }
    | undefined;
  if (!row) return;

  const webhookSecret = secret ?? (await ensureWebhookSecret(row.org_profile_id));
  const timestamp = new Date().toISOString();
  const payloadString = typeof row.payload === "string" ? row.payload : JSON.stringify(row.payload);
  const signature = signWebhookPayload(timestamp, payloadString, webhookSecret);
  const attemptNumber = Number(row.attempt_number ?? 0) + 1;

  try {
    const response = await safeFetch(row.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Halogate-Signature": `sha256=${signature}`,
        "X-Halogate-Event": row.event_type,
        "X-Halogate-Delivery": row.id,
        "X-Halogate-Timestamp": timestamp,
        "X-Halogate-Retry-Attempt": String(attemptNumber),
      },
      body: payloadString,
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) {
      await pool.query(
        `UPDATE webhook_deliveries SET status = 'success', attempt_number = $2, http_status = $3, delivered_at = now(), next_retry_at = NULL WHERE id = $1`,
        [row.id, attemptNumber, response.status],
      );
      return;
    }
    await scheduleRetry(row.id, attemptNumber, response.status);
  } catch (err) {
    logger.warn("[webhook] delivery failed", err instanceof Error ? err.message : err);
    await scheduleRetry(row.id, attemptNumber, null);
  }
}

async function scheduleRetry(id: string, attemptNumber: number, httpStatus: number | null): Promise<void> {
  const delay = RETRY_DELAYS_MS[attemptNumber - 1];
  if (!delay) {
    await pool.query(
      `UPDATE webhook_deliveries SET status = 'failed', attempt_number = $2, http_status = $3, next_retry_at = NULL WHERE id = $1`,
      [id, attemptNumber, httpStatus],
    );
    return;
  }
  await pool.query(
    `UPDATE webhook_deliveries
     SET status = 'retry', attempt_number = $2, http_status = $3, next_retry_at = $4
     WHERE id = $1`,
    [id, attemptNumber, httpStatus, new Date(Date.now() + delay).toISOString()],
  );
}

export async function processWebhookRetries(): Promise<number> {
  const pending = await pool.query(
    `SELECT id FROM webhook_deliveries
     WHERE status IN ('pending', 'retry') AND next_retry_at IS NOT NULL AND next_retry_at <= now()
     ORDER BY next_retry_at ASC
     LIMIT 25`,
  );
  for (const row of pending.rows as Array<{ id: string }>) {
    await attemptDelivery(row.id);
  }
  return pending.rows.length;
}

export function registerWebhookRetryJobs(): void {
  setInterval(() => {
    void processWebhookRetries().catch((err) => {
      logger.warn("[webhook] retry scan skipped", err instanceof Error ? err.message : err);
    });
  }, 60_000);
}
