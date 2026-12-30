import { Router, type Request, type Response } from "express";
import { withTenantRLS } from "../db";
import { authenticateSidecar } from "../lib/sidecarAuth";
import { resolvePlan } from "../lib/plans";
import { pool } from "../db";
import { loadIssuedMandate } from "../lib/mandateIssuer";
import { readOrgGuardState } from "../lib/usage";
import { claimHold, lookupHold, publicHold } from "../lib/humanHolds";

const router = Router();

router.get("/bootstrap", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  if (!auth.publicKeyPem || !auth.privateKeyPem) {
    return res.status(503).json({ error: "Sidecar keypair is not provisioned", code: "SIDECAR_KEYS_MISSING" });
  }

  const org = await pool.query(
    `SELECT plan, per_action_max_usd, cumulative_window_max_usd, max_calls_per_minute, max_identical_call_streak
     FROM org_profiles WHERE id = $1`,
    [auth.orgProfileId],
  );
  const row = org.rows[0] ?? {};
  const plan = resolvePlan(row.plan);

  const latestByMandate = await withTenantRLS(auth.orgProfileId, async () => {
    const receipts = await pool.query(
      `SELECT mandate_id, receipt_hash FROM execution_receipts
       WHERE org_profile_id = $1
       ORDER BY executed_at DESC, created_at DESC`,
      [auth.orgProfileId],
    );

    const heads: Record<string, string> = {};
    for (const receipt of receipts.rows) {
      const mandateId = String(receipt.mandate_id ?? "");
      if (mandateId && !heads[mandateId]) heads[mandateId] = String(receipt.receipt_hash ?? "");
    }
    return heads;
  });

  const issued = await loadIssuedMandate(auth.orgProfileId);

  return res.json({
    orgProfileId: auth.orgProfileId,
    publicKeyPem: auth.publicKeyPem,
    privateKeyPem: auth.privateKeyPem,
    issuerPublicKeyPem: issued.issuerPublicKeyPem,
    issuedMandate: issued.mandate,
    plan: plan.id,
    limits: {
      perActionMaxUsd: Number(row.per_action_max_usd ?? 250),
      cumulativeWindowMaxUsd: Number(row.cumulative_window_max_usd ?? 1000),
      maxCallsPerMinute: Number(row.max_calls_per_minute ?? 60),
      maxIdenticalCallStreak: Number(row.max_identical_call_streak ?? 3),
    },
    latestReceiptHashByMandate: latestByMandate,
  });
});

router.get("/quota", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  const quota = await readOrgGuardState(auth.orgProfileId);
  return res.json({
    plan: quota.plan,
    monthlyLimit: quota.limit,
    monthlyGuardedCalls: quota.used,
    remaining: quota.remaining,
    exceeded: !quota.ok,
    killSwitchEnabled: quota.killSwitchEnabled,
    observeModeEnabled: quota.observeModeEnabled,
  });
});

router.get("/chain-head", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  const mandateId = typeof req.query.mandateId === "string" ? req.query.mandateId : "";
  if (!mandateId) return res.status(400).json({ error: "mandateId is required" });

  const head = await withTenantRLS(auth.orgProfileId, async () => {
    const result = await pool.query(
      `SELECT receipt_hash FROM execution_receipts
       WHERE org_profile_id = $1 AND mandate_id = $2
       ORDER BY executed_at DESC, created_at DESC
       LIMIT 1`,
      [auth.orgProfileId, mandateId],
    );
    return result.rows[0]?.receipt_hash ? String(result.rows[0].receipt_hash) : null;
  });

  return res.json({ mandateId, receiptHash: head });
});

router.get("/hold", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  const toolName = typeof req.query.toolName === "string" ? req.query.toolName : "";
  const paramsSha256 = typeof req.query.paramsSha256 === "string" ? req.query.paramsSha256 : "";
  if (!toolName || !paramsSha256) {
    return res.status(400).json({ error: "toolName and paramsSha256 are required" });
  }
  const hold = await lookupHold(auth.orgProfileId, toolName, paramsSha256);
  if (!hold) return res.json({ status: "none" });
  return res.json({ status: hold.status, hold: publicHold(hold) });
});

router.post("/holds/:id/claim", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  const claimed = await claimHold(auth.orgProfileId, String(req.params.id || ""));
  if (!claimed) return res.status(409).json({ error: "Hold is not approved", code: "HOLD_NOT_CLAIMABLE" });
  return res.json({ ok: true, hold: publicHold(claimed) });
});

export default router;
