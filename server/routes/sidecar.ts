import { Router, type Request, type Response } from "express";
import { and, desc, eq } from "drizzle-orm";
import { withTenantRLS } from "../db";
import { authenticateSidecar } from "../lib/sidecarAuth";
import { resolvePlan } from "../lib/plans";
import { pool } from "../db";
import { executionReceipts } from "@shared/schema";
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

  const latestByMandate = await withTenantRLS(auth.orgProfileId, async (tx) => {
    const receipts = await tx
      .select({
        mandateId: executionReceipts.mandateId,
        receiptHash: executionReceipts.receiptHash,
      })
      .from(executionReceipts)
      .where(eq(executionReceipts.orgProfileId, auth.orgProfileId))
      .orderBy(desc(executionReceipts.executedAt), desc(executionReceipts.createdAt));

    const heads: Record<string, string> = {};
    for (const receipt of receipts) {
      if (!heads[receipt.mandateId]) heads[receipt.mandateId] = receipt.receiptHash;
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

  const head = await withTenantRLS(auth.orgProfileId, async (tx) => {
    const [row] = await tx
      .select({ receiptHash: executionReceipts.receiptHash })
      .from(executionReceipts)
      .where(and(eq(executionReceipts.orgProfileId, auth.orgProfileId), eq(executionReceipts.mandateId, mandateId)))
      .orderBy(desc(executionReceipts.executedAt), desc(executionReceipts.createdAt))
      .limit(1);
    return row?.receiptHash ?? null;
  });

  return res.json({ mandateId, receiptHash: head });
});

export default router;
