import { randomBytes } from "node:crypto";
import { pool } from "../db";
import { isCloudflareRuntime } from "./cloudflareRuntime";

export type HoldStatus = "pending" | "approved" | "denied" | "consumed";

export interface HumanHold {
  id: string;
  orgProfileId: string;
  receiptId: string;
  mandateId: string;
  toolName: string;
  paramsSha256: string;
  requestedUsd: number;
  decisionReason: string;
  status: HoldStatus;
  createdAt: string;
  answeredAt: string | null;
  consumedAt: string | null;
}

function nowIso(): string {
  return new Date().toISOString();
}

function asHold(row: Record<string, unknown> | undefined): HumanHold | null {
  if (!row?.id) return null;
  return {
    id: String(row.id),
    orgProfileId: String(row.org_profile_id ?? ""),
    receiptId: String(row.receipt_id ?? ""),
    mandateId: String(row.mandate_id ?? ""),
    toolName: String(row.tool_name ?? ""),
    paramsSha256: String(row.params_sha256 ?? ""),
    requestedUsd: Number(row.requested_usd ?? 0),
    decisionReason: String(row.decision_reason ?? ""),
    status: String(row.status ?? "pending") as HoldStatus,
    createdAt: String(row.created_at ?? ""),
    answeredAt: row.answered_at ? String(row.answered_at) : null,
    consumedAt: row.consumed_at ? String(row.consumed_at) : null,
  };
}

function observeMode(snapshot: unknown): boolean {
  if (!snapshot || typeof snapshot !== "object") return false;
  return Boolean((snapshot as { observeMode?: boolean }).observeMode);
}

export async function createHoldFromReceipt(input: {
  orgProfileId: string;
  receiptId: string;
  mandateId: string;
  toolName: string;
  paramsSha256: string;
  decision: string;
  decisionReason: string;
  sequenceSnapshot: unknown;
}): Promise<HumanHold | null> {
  if (input.decision !== "STEP_UP_REQUIRED") return null;
  if (observeMode(input.sequenceSnapshot)) return null;

  const existing = await pool.query(
    `SELECT * FROM human_holds
     WHERE org_profile_id = $1 AND tool_name = $2 AND params_sha256 = $3 AND status = 'pending'
     ORDER BY created_at DESC
     LIMIT 1`,
    [input.orgProfileId, input.toolName, input.paramsSha256],
  );
  if (existing.rows[0]) {
    await pool.query(`UPDATE human_holds SET receipt_id = $2 WHERE id = $1 AND status = 'pending'`, [
      existing.rows[0].id,
      input.receiptId,
    ]);
    return asHold({ ...existing.rows[0], receipt_id: input.receiptId });
  }

  const snapshot =
    input.sequenceSnapshot && typeof input.sequenceSnapshot === "object"
      ? (input.sequenceSnapshot as { requestedUsd?: number })
      : {};
  const id = randomBytes(16).toString("hex");
  const createdAt = nowIso();
  const inserted = await pool.query(
    `INSERT INTO human_holds (
      id, org_profile_id, receipt_id, mandate_id, tool_name, params_sha256,
      requested_usd, decision_reason, status, created_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9)
    RETURNING *`,
    [
      id,
      input.orgProfileId,
      input.receiptId,
      input.mandateId,
      input.toolName,
      input.paramsSha256,
      Number(snapshot.requestedUsd ?? 0),
      input.decisionReason.slice(0, 128),
      createdAt,
    ],
  );
  return asHold(inserted.rows[0]);
}

export async function lookupHold(
  orgProfileId: string,
  toolName: string,
  paramsSha256: string,
): Promise<HumanHold | null> {
  const result = await pool.query(
    `SELECT * FROM human_holds
     WHERE org_profile_id = $1 AND tool_name = $2 AND params_sha256 = $3
       AND status IN ('pending', 'approved', 'denied')
     ORDER BY created_at DESC
     LIMIT 1`,
    [orgProfileId, toolName, paramsSha256],
  );
  return asHold(result.rows[0]);
}

export async function listHolds(orgProfileId: string): Promise<HumanHold[]> {
  const result = await pool.query(
    `SELECT * FROM human_holds
     WHERE org_profile_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [orgProfileId],
  );
  return result.rows.map((row) => asHold(row)).filter((hold): hold is HumanHold => Boolean(hold));
}

export async function answerHold(
  orgProfileId: string,
  holdId: string,
  status: "approved" | "denied",
): Promise<HumanHold | null> {
  const answeredAt = nowIso();
  const updated = await pool.query(
    `UPDATE human_holds
     SET status = $3, answered_at = $4
     WHERE id = $1 AND org_profile_id = $2 AND status = 'pending'
     RETURNING *`,
    [holdId, orgProfileId, status, answeredAt],
  );
  return asHold(updated.rows[0]);
}

export async function claimHold(orgProfileId: string, holdId: string): Promise<HumanHold | null> {
  const consumedAt = nowIso();
  const updated = await pool.query(
    `UPDATE human_holds
     SET status = 'consumed', consumed_at = $3
     WHERE id = $1 AND org_profile_id = $2 AND status = 'approved'
     RETURNING *`,
    [holdId, orgProfileId, consumedAt],
  );
  return asHold(updated.rows[0]);
}

export function publicHold(hold: HumanHold) {
  return {
    id: hold.id,
    receiptId: hold.receiptId,
    toolName: hold.toolName,
    paramsSha256: hold.paramsSha256,
    requestedUsd: hold.requestedUsd,
    decisionReason: hold.decisionReason,
    status: hold.status,
    createdAt: hold.createdAt,
    answeredAt: hold.answeredAt,
    consumedAt: hold.consumedAt,
  };
}

export async function ensureHumanHoldsSchema(): Promise<void> {
  if (isCloudflareRuntime()) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS human_holds (
        id TEXT PRIMARY KEY,
        org_profile_id TEXT NOT NULL,
        receipt_id TEXT NOT NULL,
        mandate_id TEXT NOT NULL,
        tool_name TEXT NOT NULL,
        params_sha256 TEXT NOT NULL,
        requested_usd REAL DEFAULT 0,
        decision_reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL,
        answered_at TEXT,
        consumed_at TEXT
      )
    `);
  } else {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS human_holds (
        id varchar(64) PRIMARY KEY,
        org_profile_id varchar(64) NOT NULL,
        receipt_id varchar(64) NOT NULL,
        mandate_id varchar(64) NOT NULL,
        tool_name varchar(128) NOT NULL,
        params_sha256 varchar(64) NOT NULL,
        requested_usd numeric(18,4) DEFAULT 0,
        decision_reason varchar(128) NOT NULL,
        status varchar(32) NOT NULL DEFAULT 'pending',
        created_at timestamptz NOT NULL DEFAULT now(),
        answered_at timestamptz,
        consumed_at timestamptz
      )
    `);
  }
  await pool.query(
    `CREATE INDEX IF NOT EXISTS human_holds_org_call_idx ON human_holds (org_profile_id, tool_name, params_sha256, status)`,
  );
}
