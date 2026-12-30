import { Router, type Request, type Response } from "express";
import { withTenantRLS } from "../db";
import { authenticateSidecar } from "../lib/sidecarAuth";
import { resolvePlan } from "../lib/plans";
import { pool } from "../db";
import { loadIssuedMandate } from "../lib/mandateIssuer";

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

export default router;
