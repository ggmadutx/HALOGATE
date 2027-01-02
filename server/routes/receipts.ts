import { Router, type NextFunction, type Request, type Response } from "express";
import { createPublicKey, verify } from "node:crypto";
import { z } from "zod";
import { pool, withTenantRLS } from "../db";
import { maskPii, maskPiiInObject } from "../lib/piiMasking";
import { canonicalJson } from "../lib/canonicalJson";
import { resolvePlan } from "../lib/plans";
import { readSession } from "../lib/session";
import { authenticateSidecar, sha256Hex } from "../lib/sidecarAuth";
import { assertMonthlyQuota, incrementMonthlyUsage } from "../lib/usage";
import { logger } from "../logger";
import {
  executionReceipts,
  GENESIS_RECEIPT_HASH,
  RECEIPT_DECISIONS,
  type ReceiptDecision,
} from "@shared/schema";
import { enqueueStepUpWebhook } from "../lib/webhookDelivery";
import { createHoldFromReceipt } from "../lib/humanHolds";
import { verifyMerkleProof, type MerkleProofStep } from "../lib/rfc3161";
import { anchoringDisclosure } from "../lib/anchoringStatus";
import { loadIssuedMandate } from "../lib/mandateIssuer";

const router = Router();

const receiptBodySchema = z.object({
  id: z.string().min(1).max(64).optional(),
  org_profile_id: z.string().min(1).max(64).optional(),
  mandate_id: z.string().min(1).max(64),
  policy_id: z.string().min(1).max(128),
  policy_sha256: z.string().regex(/^[a-f0-9]{64}$/i),
  tool_name: z.string().min(1).max(128),
  params_sha256: z.string().regex(/^[a-f0-9]{64}$/i),
  decision: z.enum(RECEIPT_DECISIONS),
  decision_reason: z.string().min(1).max(512),
  sequence_snapshot: z.unknown(),
  prev_receipt_hash: z.string().regex(/^[a-f0-9]{64}$/i).optional(),
  receipt_hash: z.string().regex(/^[a-f0-9]{64}$/i).optional(),
  executed_at: z.iso.datetime().optional(),
  sidecar_signature_b64: z.string().min(1).optional(),
});

function loadSidecarPublicKey(pem?: string | null) {
  const raw = pem || process.env.SIDECAR_ED25519_PUBLIC_KEY;
  if (!raw) return null;
  if (raw.includes("BEGIN PUBLIC KEY")) {
    return createPublicKey(raw);
  }
  const der = Buffer.from(raw, "base64");
  return createPublicKey({ key: der, format: "der", type: "spki" });
}

function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  const orgProfileId = readSession(req);
  if (!orgProfileId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  (req as Request & { orgProfileId?: string }).orgProfileId = orgProfileId;
  return next();
}

function verifySidecarSignature(payload: Buffer, signatureB64: string, pem?: string | null): boolean {
  const publicKey = loadSidecarPublicKey(pem);
  if (!publicKey) {
    logger.error("[receipts] sidecar public key is not configured");
    return false;
  }
  try {
    return verify(null, payload, publicKey, Buffer.from(signatureB64, "base64"));
  } catch (err) {
    logger.warn("[receipts] Ed25519 verification failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

function exposureFromSnapshot(snapshot: unknown): number {
  if (!snapshot || typeof snapshot !== "object") return 0;
  const record = snapshot as Record<string, unknown>;
  const candidates = [record.exposure_prevented_usd, record.exposurePreventedUsd, record.requestedUsd, record.amount_usd];
  for (const value of candidates) {
    const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

function parseJsonField(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function hydrateReceipt(row: Record<string, unknown>): typeof executionReceipts.$inferSelect {
  return {
    id: String(row.id ?? ""),
    orgProfileId: String(row.org_profile_id ?? row.orgProfileId ?? ""),
    mandateId: String(row.mandate_id ?? row.mandateId ?? ""),
    policyId: String(row.policy_id ?? row.policyId ?? ""),
    policySha256: String(row.policy_sha256 ?? row.policySha256 ?? ""),
    toolName: String(row.tool_name ?? row.toolName ?? ""),
    paramsSha256: String(row.params_sha256 ?? row.paramsSha256 ?? ""),
    decision: String(row.decision ?? "") as ReceiptDecision,
    decisionReason: String(row.decision_reason ?? row.decisionReason ?? ""),
    sequenceSnapshot: parseJsonField(row.sequence_snapshot ?? row.sequenceSnapshot) ?? {},
    prevReceiptHash: String(row.prev_receipt_hash ?? row.prevReceiptHash ?? ""),
    receiptHash: String(row.receipt_hash ?? row.receiptHash ?? ""),
    sidecarSignatureB64: String(row.sidecar_signature_b64 ?? row.sidecarSignatureB64 ?? ""),
    merkleBatchId: (row.merkle_batch_id ?? row.merkleBatchId ?? null) as string | null,
    merkleProof: parseJsonField(row.merkle_proof ?? row.merkleProof) ?? null,
    bitcoinAnchorProof: parseJsonField(row.bitcoin_anchor_proof ?? row.bitcoinAnchorProof) ?? null,
    anchorType: String(row.anchor_type ?? row.anchorType ?? "RFC3161_TSA"),
    anchorProof: (row.anchor_proof ?? row.anchorProof ?? null) as string | null,
    executedAt: (row.executed_at ?? row.executedAt) as Date,
    createdAt: (row.created_at ?? row.createdAt) as Date,
  };
}

function publicReceipt(row: typeof executionReceipts.$inferSelect) {
  return {
    ...row,
    decisionReason: maskPii(row.decisionReason),
    sequenceSnapshot:
      row.sequenceSnapshot && typeof row.sequenceSnapshot === "object"
        ? maskPiiInObject(row.sequenceSnapshot as Record<string, unknown>)
        : row.sequenceSnapshot,
    anchorLabel: row.merkleBatchId ? "RFC 3161 TSA (active)" : "RFC 3161 TSA pending",
    bitcoinAnchorLabel: row.bitcoinAnchorProof ? "Opt-In Interest / Beta (Queued)" : null,
  };
}

async function loadReceiptById(orgProfileId: string, id: string) {
  const result = await pool.query(
    `SELECT * FROM execution_receipts WHERE id = $1 AND org_profile_id = $2 LIMIT 1`,
    [id, orgProfileId],
  );
  return result.rows[0] ? hydrateReceipt(result.rows[0]) : null;
}

async function loadOrgReceipts(orgProfileId: string, limit?: number) {
  const result = await pool.query(
    limit
      ? `SELECT * FROM execution_receipts WHERE org_profile_id = $1 ORDER BY executed_at DESC LIMIT $2`
      : `SELECT * FROM execution_receipts WHERE org_profile_id = $1 ORDER BY executed_at ASC`,
    limit ? [orgProfileId, limit] : [orgProfileId],
  );
  return result.rows.map(hydrateReceipt);
}

async function notifyStepUp(orgProfileId: string, receipt: { id: string; toolName: string; decision: string }) {
  const org = await pool.query(`SELECT plan, step_up_webhook_url FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const plan = resolvePlan(org.rows[0]?.plan);
  const url = org.rows[0]?.step_up_webhook_url as string | undefined;
  if (!plan.stepUpWebhook || !url) return;
  try {
    await enqueueStepUpWebhook({
      orgProfileId,
      url,
      payload: {
        type: "halogate.step_up_required",
        orgProfileId,
        receiptId: receipt.id,
        toolName: receipt.toolName,
        decision: receipt.decision,
      },
    });
  } catch (err) {
    logger.warn("[receipts] step-up webhook failed", err instanceof Error ? err.message : err);
  }
}

export async function ingestSignedReceipt(input: {
  orgProfileId: string;
  publicKeyPem?: string | null;
  body: unknown;
  signatureB64?: string;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const quota = await assertMonthlyQuota(input.orgProfileId);
  const parsed = receiptBodySchema.safeParse(input.body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Validation failed", details: parsed.error.issues } };
  }

  const signatureB64 = parsed.data.sidecar_signature_b64 || input.signatureB64 || "";
  if (!signatureB64) {
    return { status: 401, body: { error: "Sidecar Ed25519 signature required", code: "SIGNATURE_REQUIRED" } };
  }

  const executedAt = parsed.data.executed_at ? new Date(parsed.data.executed_at) : new Date();
  const { sidecar_signature_b64: _sig, receipt_hash: providedReceiptHash, ...unsignedBody } = parsed.data;
  const sdkReceipt = Boolean(providedReceiptHash && parsed.data.prev_receipt_hash);
  let receiptHash: string;
  let signatureValid = false;

  if (sdkReceipt && providedReceiptHash) {
    const hashPayload = {
      id: parsed.data.id,
      org_profile_id: parsed.data.org_profile_id || input.orgProfileId,
      mandate_id: parsed.data.mandate_id,
      policy_id: parsed.data.policy_id,
      policy_sha256: parsed.data.policy_sha256.toLowerCase(),
      tool_name: parsed.data.tool_name,
      params_sha256: parsed.data.params_sha256.toLowerCase(),
      decision: parsed.data.decision,
      decision_reason: parsed.data.decision_reason,
      sequence_snapshot: parsed.data.sequence_snapshot,
      prev_receipt_hash: parsed.data.prev_receipt_hash,
      executed_at: parsed.data.executed_at,
    };
    receiptHash = sha256Hex(canonicalJson(hashPayload));
    signatureValid =
      receiptHash === providedReceiptHash.toLowerCase() &&
      verifySidecarSignature(Buffer.from(providedReceiptHash, "hex"), signatureB64, input.publicKeyPem);
  } else {
    const canonicalBody = canonicalJson(unsignedBody);
    receiptHash = sha256Hex(canonicalBody);
    signatureValid = verifySidecarSignature(Buffer.from(canonicalBody), signatureB64, input.publicKeyPem);
  }

  if (!signatureValid) {
    return { status: 403, body: { error: "Invalid receipt signature", code: "INVALID_RECEIPT_SIGNATURE" } };
  }

  const id =
    parsed.data.id ||
    sha256Hex(`${input.orgProfileId}:${canonicalJson(unsignedBody)}:${executedAt.toISOString()}`).slice(0, 64);

  try {
    const result = await withTenantRLS(input.orgProfileId, async () => {
      const existing = await loadReceiptById(input.orgProfileId, id);
      if (existing) {
        if (existing.receiptHash === (providedReceiptHash || receiptHash).toLowerCase() || existing.receiptHash === receiptHash) {
          return { kind: "idempotent" as const, row: existing };
        }
        return { kind: "conflict" as const, row: existing };
      }

      if (!quota.ok && parsed.data.decision === "ALLOW") {
        return { kind: "quota" as const };
      }

      const latest = await pool.query(
        `SELECT receipt_hash FROM execution_receipts
         WHERE org_profile_id = $1 AND mandate_id = $2
         ORDER BY executed_at DESC, created_at DESC
         LIMIT 1`,
        [input.orgProfileId, parsed.data.mandate_id],
      );
      const latestHash = latest.rows[0]?.receipt_hash ? String(latest.rows[0].receipt_hash) : undefined;
      const prevReceiptHash = parsed.data.prev_receipt_hash || latestHash || GENESIS_RECEIPT_HASH;
      let chainOk =
        prevReceiptHash === GENESIS_RECEIPT_HASH ||
        prevReceiptHash === latestHash;
      if (!chainOk) {
        const known = await pool.query(
          `SELECT 1 FROM execution_receipts
           WHERE org_profile_id = $1 AND mandate_id = $2 AND receipt_hash = $3
           LIMIT 1`,
          [input.orgProfileId, parsed.data.mandate_id, prevReceiptHash],
        );
        chainOk = Boolean(known.rows[0]);
      }
      if (!chainOk) {
        return { kind: "chain" as const, expected: latestHash || GENESIS_RECEIPT_HASH, received: prevReceiptHash };
      }

      const persistedHash = sdkReceipt
        ? providedReceiptHash!.toLowerCase()
        : sha256Hex(
            canonicalJson({
              id,
              orgProfileId: input.orgProfileId,
              mandateId: parsed.data.mandate_id,
              policyId: parsed.data.policy_id,
              policySha256: parsed.data.policy_sha256.toLowerCase(),
              toolName: parsed.data.tool_name,
              paramsSha256: parsed.data.params_sha256.toLowerCase(),
              decision: parsed.data.decision,
              decisionReason: parsed.data.decision_reason,
              sequenceSnapshot: parsed.data.sequence_snapshot,
              prevReceiptHash,
              executedAt: executedAt.toISOString(),
            }),
          );

      const inserted = await pool.query(
        `INSERT INTO execution_receipts (
          id, org_profile_id, mandate_id, policy_id, policy_sha256, tool_name, params_sha256,
          decision, decision_reason, sequence_snapshot, prev_receipt_hash, receipt_hash,
          sidecar_signature_b64, merkle_batch_id, anchor_type, anchor_proof, executed_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10::jsonb, $11, $12,
          $13, NULL, 'RFC3161_TSA', NULL, $14
        ) RETURNING *`,
        [
          id,
          input.orgProfileId,
          parsed.data.mandate_id,
          parsed.data.policy_id,
          parsed.data.policy_sha256.toLowerCase(),
          parsed.data.tool_name,
          parsed.data.params_sha256.toLowerCase(),
          parsed.data.decision,
          parsed.data.decision_reason.slice(0, 128),
          JSON.stringify(parsed.data.sequence_snapshot ?? {}),
          prevReceiptHash,
          persistedHash,
          signatureB64,
          executedAt.toISOString(),
        ],
      );

      return { kind: "inserted" as const, row: hydrateReceipt(inserted.rows[0] ?? {}) };
    });

    if (result.kind === "idempotent") {
      return { status: 200, body: { receipt: publicReceipt(result.row), idempotent: true } };
    }
    if (result.kind === "conflict") {
      return { status: 409, body: { error: "Receipt id already exists with a different hash", code: "RECEIPT_ID_CONFLICT" } };
    }
    if (result.kind === "quota") {
      return {
        status: 402,
        body: {
          error: "Monthly guarded-call quota exceeded",
          code: "PLAN_QUOTA_EXCEEDED",
          plan: quota.ok ? undefined : quota.plan,
          limit: quota.ok ? undefined : quota.limit,
        },
      };
    }
    if (result.kind === "chain") {
      return {
        status: 409,
        body: {
          error: "Receipt hash chain is discontinuous for this mandate",
          code: "CHAIN_DISCONTINUITY",
          expectedPrevReceiptHash: result.expected,
          receivedPrevReceiptHash: result.received,
        },
      };
    }

    const incremented = await incrementMonthlyUsage(input.orgProfileId);
    if (!incremented) {
      logger.warn("[receipts] quota increment raced after insert", input.orgProfileId);
    }
    if (result.row.decision === "STEP_UP_REQUIRED") {
      await createHoldFromReceipt({
        orgProfileId: input.orgProfileId,
        receiptId: result.row.id,
        mandateId: result.row.mandateId,
        toolName: result.row.toolName,
        paramsSha256: result.row.paramsSha256,
        decision: result.row.decision,
        decisionReason: result.row.decisionReason,
        sequenceSnapshot: result.row.sequenceSnapshot,
      });
      await notifyStepUp(input.orgProfileId, result.row);
    }
    return { status: 201, body: { receipt: publicReceipt(result.row) } };
  } catch (err) {
    if (pgErrorCode(err) === "23505" || /unique|constraint/i.test(err instanceof Error ? err.message : String(err))) {
      const existing = await loadReceiptById(input.orgProfileId, id);
      if (existing) {
        return { status: 200, body: { receipt: publicReceipt(existing), idempotent: true } };
      }
      return { status: 200, body: { idempotent: true } };
    }
    logger.error("[receipts] insert failed:", err instanceof Error ? err.message : err);
    return { status: 500, body: { error: "Failed to persist execution receipt" } };
  }
}

function inclusionValid(receiptHash: string, merkleProof: unknown): boolean | null {
  if (!merkleProof || typeof merkleProof !== "object") return null;
  const record = merkleProof as { merkleRoot?: string; proof?: MerkleProofStep[] };
  if (!record.merkleRoot || !Array.isArray(record.proof)) return null;
  return verifyMerkleProof(receiptHash, record.proof, record.merkleRoot);
}

function pgErrorCode(err: unknown): string {
  if (!err || typeof err !== "object") return "";
  if ("code" in err && (err as { code?: unknown }).code) return String((err as { code?: unknown }).code);
  if ("cause" in err) return pgErrorCode((err as { cause?: unknown }).cause);
  return "";
}

router.post("/", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  const result = await ingestSignedReceipt({
    orgProfileId: auth.orgProfileId,
    publicKeyPem: auth.publicKeyPem,
    body: req.body,
    signatureB64: req.headers["x-sidecar-signature"] as string | undefined,
  });
  return res.status(result.status).json(result.body);
});

router.get("/lookup/:hash", async (req: Request, res: Response) => {
  const hash = String(req.params.hash || "").trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(hash)) {
    return res.status(400).json({ error: "Receipt hash must be 64 hexadecimal characters" });
  }
  const result = await pool.query(
    `SELECT tool_name, decision, decision_reason, sequence_snapshot, receipt_hash, executed_at, merkle_batch_id, sidecar_signature_b64
     FROM execution_receipts WHERE receipt_hash = $1 LIMIT 1`,
    [hash],
  );
  const row = result.rows[0] as Record<string, unknown> | undefined;
  if (!row) return res.status(404).json({ error: "Receipt not found" });
  const snapshot = parseJsonField(row.sequence_snapshot);
  const requestedUsd =
    snapshot && typeof snapshot === "object" && snapshot !== null && "requestedUsd" in snapshot
      ? Number((snapshot as { requestedUsd?: unknown }).requestedUsd)
      : null;
  return res.json({
    found: true,
    toolName: String(row.tool_name ?? ""),
    decision: String(row.decision ?? ""),
    decisionReason: maskPii(String(row.decision_reason ?? "")),
    requestedUsd: Number.isFinite(requestedUsd) ? requestedUsd : null,
    receiptHash: String(row.receipt_hash ?? ""),
    executedAt: row.executed_at ?? null,
    signed: Boolean(row.sidecar_signature_b64),
    anchor: row.merkle_batch_id ? "RFC 3161 TSA" : "RFC 3161 pending",
  });
});

router.get("/", isAuthenticated, async (req: Request, res: Response) => {
  const orgProfileId = (req as Request & { orgProfileId?: string }).orgProfileId;
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  try {
    const payload = await withTenantRLS(orgProfileId, async () => {
      const receipts = await loadOrgReceipts(orgProfileId, 100);
      const allReceipts = await loadOrgReceipts(orgProfileId);

      const totalGuardedCalls = allReceipts.length;
      const loopsKilled = allReceipts.filter((r) => r.decision === "LOOP_DETECTED_DENY").length;
      const exposurePreventedUsd = allReceipts
        .filter((r) => r.decision !== "ALLOW")
        .reduce((sum, r) => sum + exposureFromSnapshot(r.sequenceSnapshot), 0);
      const latestAnchor = allReceipts.find((r) => r.merkleBatchId);
      const publicRows = receipts.map(publicReceipt);

      return {
        receipts: publicRows,
        anchors: publicRows.map((receipt) => {
          const anchored = Boolean(receipt.merkleBatchId && receipt.anchorProof);
          return {
            receiptId: receipt.id,
            merkleBatchId: receipt.merkleBatchId,
            merkleProof: receipt.merkleProof,
            bitcoinAnchorProof: receipt.bitcoinAnchorProof,
            status: anchored ? "active" : "pending",
            label: receipt.anchorLabel,
            anchorProof: receipt.anchorProof,
          };
        }),
        metrics: {
          totalGuardedCalls,
          exposurePreventedUsd,
          loopsKilled,
        },
        anchor: {
          type: "RFC3161_TSA",
          status: "active",
          label: latestAnchor?.merkleBatchId ? "RFC 3161 TSA (active)" : "RFC 3161 TSA pending",
          batchId: latestAnchor?.merkleBatchId || null,
        },
        bitcoin: anchoringDisclosure().bitcoin,
      };
    });

    return res.json(payload);
  } catch (err) {
    logger.error("[receipts] list failed:", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Failed to load execution receipts" });
  }
});

router.get("/export-bundle", isAuthenticated, async (req: Request, res: Response) => {
  const orgProfileId = (req as Request & { orgProfileId?: string }).orgProfileId;
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  const planRow = await pool.query(
    `SELECT plan, sidecar_public_key_pem, bitcoin_anchoring_enabled FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const plan = resolvePlan(planRow.rows[0]?.plan);
  if (!plan.auditExport) {
    return res.status(402).json({
      error: "Audit bundle export is included on Scale",
      code: "PLAN_UPGRADE_REQUIRED",
    });
  }

  try {
    const issued = await loadIssuedMandate(orgProfileId);
    const bundle = await withTenantRLS(orgProfileId, async () => {
      const receipts = await loadOrgReceipts(orgProfileId);
      const anchors = receipts.map((receipt) => {
        const anchored = Boolean(receipt.anchorProof);
        return {
          receiptId: receipt.id,
          merkleBatchId: receipt.merkleBatchId,
          merkleProof: receipt.merkleProof,
          bitcoinAnchorProof: receipt.bitcoinAnchorProof,
          anchor_type: "RFC3161_TSA",
          anchorType: "RFC3161_TSA",
          status: anchored ? "active" : "pending",
          label: anchored ? "RFC 3161 TSA (active)" : "RFC 3161 TSA pending",
          bitcoin: receipt.bitcoinAnchorProof
            ? {
                anchor_type: "BITCOIN_OP_RETURN",
                status: "on-request",
                label: "Opt-In Interest / Beta (Queued)",
                broadcast: false,
                txid: null,
              }
            : null,
          anchorProof: receipt.anchorProof,
          inclusionValid: inclusionValid(receipt.receiptHash, receipt.merkleProof),
        };
      });
      const anchoredCount = anchors.filter((anchor) => anchor.status === "active").length;
      const pendingAnchorCount = anchors.length - anchoredCount;
      const bitcoinQueuedCount = anchors.filter((anchor) => anchor.bitcoin).length;

      return {
        format: "halogate.audit-bundle.v1",
        exportedAt: new Date().toISOString(),
        orgProfileId,
        publicKeyPem: planRow.rows[0]?.sidecar_public_key_pem || null,
        issuerPublicKeyPem: issued.issuerPublicKeyPem,
        issuedMandate: issued.mandate,
        hashChain: receipts.map((receipt) => ({
          id: receipt.id,
          mandateId: receipt.mandateId,
          prevReceiptHash: receipt.prevReceiptHash,
          receiptHash: receipt.receiptHash,
          decision: receipt.decision,
          executedAt: receipt.executedAt,
        })),
        receipts: receipts.map((receipt) => ({
          id: receipt.id,
          org_profile_id: receipt.orgProfileId,
          mandate_id: receipt.mandateId,
          policy_id: receipt.policyId,
          policy_sha256: receipt.policySha256,
          tool_name: receipt.toolName,
          params_sha256: receipt.paramsSha256,
          decision: receipt.decision,
          decision_reason: receipt.decisionReason,
          sequence_snapshot: receipt.sequenceSnapshot,
          prev_receipt_hash: receipt.prevReceiptHash,
          receipt_hash: receipt.receiptHash,
          sidecar_signature_b64: receipt.sidecarSignatureB64,
          executed_at: receipt.executedAt instanceof Date ? receipt.executedAt.toISOString() : receipt.executedAt,
        })),
        anchoring: anchoringDisclosure(Boolean(planRow.rows[0]?.bitcoin_anchoring_enabled)),
        anchors,
        verification: {
          receiptCount: receipts.length,
          anchoredCount,
          pendingAnchorCount,
          bitcoinQueuedCount,
          note:
            pendingAnchorCount > 0
              ? "RFC 3161 timestamps are applied on the 15-minute Worker cron. Pending receipts are signed and chained, and are not yet anchored."
              : "Every exported receipt includes an RFC 3161 timestamp and a Merkle inclusion proof.",
        },
      };
    });

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="halogate-audit-bundle.json"`);
    return res.json(bundle);
  } catch (err) {
    logger.error("[receipts] export failed:", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Failed to export receipt bundle" });
  }
});

export default router;
