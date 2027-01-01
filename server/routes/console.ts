import { Router, type Request, type Response } from "express";
import { createHash, generateKeyPairSync, randomBytes } from "node:crypto";
import { pool } from "../db";
import { createDeveloperWorkspace } from "../bootstrap";
import { PLANS, resolvePlan } from "../lib/plans";
import { decryptSecret, encryptSecret, readSession, setSessionCookie } from "../lib/session";
import { paidCheckoutReady, requestOrigin, simulatedBillingAllowed } from "../lib/billing";
import { readStoredPrivateKey, sha256Hex } from "../lib/sidecarAuth";
import { HalogateGuard, HalogatePolicyError } from "../../packages/guard-sdk/src/index";
import { issueAndStoreMandate, loadIssuedMandate } from "../lib/mandateIssuer";
import { loadPolicyEvidence } from "../lib/policyEvidence";
import { ingestEndpointUrl, isCloudflareRuntime } from "../lib/cloudflareRuntime";
import { ingestSignedReceipt } from "./receipts";
import { validateExternalUrl } from "../lib/ssrfProtection";
import { readOrgGuardState } from "../lib/usage";
import { answerHold, claimHold, listHolds, lookupHold, publicHold } from "../lib/humanHolds";
import { anchoringDisclosure } from "../lib/anchoringStatus";
import { sidecarRateLimit } from "../lib/rateLimit";
import { logger } from "../logger";

const router = Router();

async function loadLatestReceiptHead(
  orgProfileId: string,
  mandateId: string,
): Promise<Record<string, string> | undefined> {
  const receipts = await pool.query(
    `SELECT receipt_hash FROM execution_receipts
     WHERE org_profile_id = $1 AND mandate_id = $2
     ORDER BY executed_at DESC, created_at DESC
     LIMIT 1`,
    [orgProfileId, mandateId],
  );
  const hash = receipts.rows[0]?.receipt_hash;
  return hash ? { [mandateId]: String(hash) } : undefined;
}

function requireOrg(req: Request, res: Response): string | null {
  const orgProfileId = readSession(req);
  if (!orgProfileId) {
    res.status(401).json({ error: "Authentication required" });
    return null;
  }
  return orgProfileId;
}

function workspaceEmail(value: unknown): string {
  const email = typeof value === "string" ? value.trim() : "";
  return email.includes("@") ? email : `dev-${randomBytes(12).toString("hex")}@workspace.halogate.local`;
}

router.post("/bootstrap", async (req: Request, res: Response) => {
  const existing = readSession(req);
  if (existing) {
    return res.json({ orgProfileId: existing });
  }
  const email = workspaceEmail(req.body?.email);
  const name = typeof req.body?.name === "string" && req.body.name.trim() ? req.body.name.trim() : "Halogate Developer";
  const workspace = await createDeveloperWorkspace(email, name);
  setSessionCookie(res, workspace.orgId);
  return res.status(201).json({ orgProfileId: workspace.orgId });
});

router.post("/recover", sidecarRateLimit, async (req: Request, res: Response) => {
  const apiKey = typeof req.body?.apiKey === "string" ? req.body.apiKey.trim() : "";
  if (!apiKey) return res.status(400).json({ error: "Workspace API key required" });
  const result = await pool.query(
    `SELECT org_profile_id, status, expires_at FROM api_keys WHERE key_hash = $1 LIMIT 1`,
    [sha256Hex(apiKey)],
  );
  const key = result.rows[0] as
    | { org_profile_id?: string; status?: string; expires_at?: string | Date | null }
    | undefined;
  if (!key?.org_profile_id || key.status !== "active") {
    return res.status(401).json({ error: "Invalid workspace API key" });
  }
  if (key.expires_at && new Date(key.expires_at) < new Date()) {
    return res.status(401).json({ error: "Workspace API key expired" });
  }
  setSessionCookie(res, key.org_profile_id);
  return res.json({ orgProfileId: key.org_profile_id });
});

router.get("/", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;

  const org = await pool.query(`SELECT * FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const key = await pool.query(
    `SELECT key_prefix, last_four_chars, key_ciphertext FROM api_keys WHERE org_profile_id = $1 AND status = 'active' ORDER BY created_at DESC LIMIT 1`,
    [orgProfileId],
  );
  const row = org.rows[0];
  if (!row) return res.status(404).json({ error: "Workspace not found" });
  const plan = resolvePlan(row.plan);
  let apiKey = "";
  if (key.rows[0]?.key_ciphertext) {
    try {
      apiKey = decryptSecret(key.rows[0].key_ciphertext);
    } catch {
      apiKey = `${key.rows[0].key_prefix}…${key.rows[0].last_four_chars}`;
    }
  }

  const issued = await loadIssuedMandate(orgProfileId);

  return res.json({
    orgProfileId,
    name: row.name,
    plan: plan.id,
    planLabel: plan.label,
    monthlyGuardedCalls: Number(row.monthly_guarded_calls ?? 0),
    monthlyLimit: Number.isFinite(plan.monthlyCalls) ? plan.monthlyCalls : null,
    apiKey,
    publicKeyPem: row.sidecar_public_key_pem,
    issuerPublicKeyPem: issued.issuerPublicKeyPem,
    issuedMandate: issued.mandate,
    mcpUrl: "/mcp",
    mcpUpstreamUrl: row.mcp_upstream_url || "",
    bitcoinAnchoringEnabled: Boolean(row.bitcoin_anchoring_enabled),
    killSwitchEnabled: row.kill_switch_enabled === true || row.kill_switch_enabled === 1 || row.kill_switch_enabled === "1",
    observeModeEnabled: row.observe_mode_enabled === true || row.observe_mode_enabled === 1 || row.observe_mode_enabled === "1",
    anchoring: anchoringDisclosure(Boolean(row.bitcoin_anchoring_enabled)),
    limits: {
      perActionMaxUsd: Number(row.per_action_max_usd ?? 250),
      cumulativeWindowMaxUsd: Number(row.cumulative_window_max_usd ?? 1000),
      maxCallsPerMinute: Number(row.max_calls_per_minute ?? 60),
      maxIdenticalCallStreak: Number(row.max_identical_call_streak ?? 3),
      stepUpWebhookUrl: row.step_up_webhook_url || "",
    },
    entitlements: {
      stepUpWebhook: plan.stepUpWebhook,
      auditExport: plan.auditExport,
      bitcoinAnchoring: plan.bitcoinAnchoring,
    },
    checkout: (() => {
      const origin = requestOrigin(req.protocol, req.get("host"));
      const paid = paidCheckoutReady();
      if (paid.ok) return { available: true, simulated: false };
      if (simulatedBillingAllowed(origin, req.protocol)) {
        return { available: true, simulated: true };
      }
      return { available: false, simulated: false, reason: "Paid checkout is not enabled on this site." };
    })(),
    plans: PLANS,
  });
});

router.put("/settings", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const org = await pool.query(`SELECT plan FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const plan = resolvePlan(org.rows[0]?.plan);
  const limits = req.body?.limits ?? {};
  const bitcoin = Boolean(req.body?.bitcoinAnchoringEnabled) && plan.bitcoinAnchoring;
  const killSwitch = Boolean(req.body?.killSwitchEnabled);
  const observeMode = Boolean(req.body?.observeModeEnabled);
  const webhook = plan.stepUpWebhook ? String(limits.stepUpWebhookUrl || "") : "";
  const mcpUpstreamUrl = String(req.body?.mcpUpstreamUrl || "");

  if (webhook) {
    const check = await validateExternalUrl(webhook);
    if (!check.valid) return res.status(400).json({ error: `Webhook URL blocked: ${check.reason}` });
  }
  if (mcpUpstreamUrl) {
    const check = await validateExternalUrl(mcpUpstreamUrl);
    if (!check.valid) return res.status(400).json({ error: `MCP upstream URL blocked: ${check.reason}` });
  }

  await pool.query(
    `UPDATE org_profiles SET
      per_action_max_usd = $2,
      cumulative_window_max_usd = $3,
      max_calls_per_minute = $4,
      max_identical_call_streak = $5,
      step_up_webhook_url = $6,
      bitcoin_anchoring_enabled = $7,
      mcp_upstream_url = $8,
      kill_switch_enabled = $9,
      observe_mode_enabled = $10
     WHERE id = $1`,
    [
      orgProfileId,
      Number(limits.perActionMaxUsd ?? 250),
      Number(limits.cumulativeWindowMaxUsd ?? 1000),
      Number(limits.maxCallsPerMinute ?? 60),
      Number(limits.maxIdenticalCallStreak ?? 3),
      webhook,
      bitcoin,
      mcpUpstreamUrl,
      killSwitch,
      observeMode,
    ],
  );
  const mandate = await issueAndStoreMandate(orgProfileId, "console-settings");
  return res.json({ ok: true, issuedMandate: mandate });
});

router.post("/mandate/issue", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const mandate = await issueAndStoreMandate(orgProfileId, "console-issuer");
  return res.json({ issuedMandate: mandate });
});

router.get("/issuer-public-key.pem", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const issued = await loadIssuedMandate(orgProfileId);
  if (!issued.issuerPublicKeyPem) return res.status(404).json({ error: "Issuer public key not found" });
  res.setHeader("Content-Type", "application/x-pem-file");
  res.setHeader("Content-Disposition", "attachment; filename=\"halogate-issuer-public-key.pem\"");
  return res.send(issued.issuerPublicKeyPem);
});

router.get("/policies", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  return res.json({ policies: loadPolicyEvidence() });
});

router.post("/keys/rotate", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;

  const apiKey = `hg_live_${randomBytes(24).toString("hex")}`;
  const keyHash = createHash("sha256").update(apiKey).digest("hex");
  const pair = generateKeyPairSync("ed25519");
  const publicKeyPem = pair.publicKey.export({ type: "spki", format: "pem" }).toString();
  const privateKeyPem = pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString();

  await pool.query(`UPDATE api_keys SET status = 'rotated' WHERE org_profile_id = $1 AND status = 'active'`, [orgProfileId]);
  await pool.query(
    `INSERT INTO api_keys (org_profile_id, name, key_prefix, key_hash, key_ciphertext, last_four_chars, status)
     VALUES ($1, 'sidecar', $2, $3, $4, $5, 'active')`,
    [orgProfileId, apiKey.slice(0, 8), keyHash, encryptSecret(apiKey), apiKey.slice(-4)],
  );
  await pool.query(
    `UPDATE org_profiles SET sidecar_public_key_pem = $2, sidecar_private_key_pem = $3 WHERE id = $1`,
    [orgProfileId, publicKeyPem, encryptSecret(privateKeyPem)],
  );

  return res.json({ apiKey, publicKeyPem });
});

router.get("/holds", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const holds = await listHolds(orgProfileId);
  return res.json({ holds: holds.map(publicHold) });
});

router.post("/holds/:id/approve", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const hold = await answerHold(orgProfileId, String(req.params.id || ""), "approved");
  if (!hold) return res.status(409).json({ error: "Hold is not waiting for an answer" });
  return res.json({ hold: publicHold(hold) });
});

router.post("/holds/:id/deny", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const hold = await answerHold(orgProfileId, String(req.params.id || ""), "denied");
  if (!hold) return res.status(409).json({ error: "Hold is not waiting for an answer" });
  return res.json({ hold: publicHold(hold) });
});

router.post("/simulate", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;

  const org = await pool.query(`SELECT * FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const key = await pool.query(
    `SELECT key_ciphertext FROM api_keys WHERE org_profile_id = $1 AND status = 'active' ORDER BY created_at DESC LIMIT 1`,
    [orgProfileId],
  );
  const row = org.rows[0];
  const privateKeyPem = readStoredPrivateKey(row?.sidecar_private_key_pem);
  if (!row?.sidecar_public_key_pem || !privateKeyPem) {
    return res.status(503).json({ error: "Sidecar keypair is not provisioned" });
  }

  let apiKey = "console-simulate";
  if (key.rows[0]?.key_ciphertext) {
    try {
      apiKey = decryptSecret(key.rows[0].key_ciphertext);
    } catch {
      apiKey = "console-simulate";
    }
  }

  const issued = await loadIssuedMandate(orgProfileId);
  const collected: Array<Record<string, unknown>> = [];
  const latestReceiptHashByMandate =
    isCloudflareRuntime() && issued.mandate
      ? await loadLatestReceiptHead(orgProfileId, issued.mandate.mandateId)
      : undefined;
  const guard = await HalogateGuard.quickStart({
    apiKey,
    orgProfileId,
    privateKeyPem,
    publicKeyPem: row.sidecar_public_key_pem,
    mandate: issued.mandate ?? undefined,
    ingestEndpointUrl: isCloudflareRuntime() ? undefined : ingestEndpointUrl(),
    latestReceiptHashByMandate,
    receiptFallback: "memory",
    limits: {
      perActionMaxUsd: Number(row.per_action_max_usd ?? 250),
      cumulativeWindowMaxUsd: Number(row.cumulative_window_max_usd ?? 1000),
      maxCallsPerMinute: Number(row.max_calls_per_minute ?? 60),
      maxIdenticalCallStreak: Number(row.max_identical_call_streak ?? 3),
    },
    quotaCheck: async () => {
      const quota = await readOrgGuardState(orgProfileId);
      return {
        exceeded: !quota.ok,
        remaining: quota.remaining,
        killSwitchEnabled: quota.killSwitchEnabled,
        observeModeEnabled: quota.observeModeEnabled,
      };
    },
    holdCheck: async ({ toolName, paramsSha256 }) => {
      const hold = await lookupHold(orgProfileId, toolName, paramsSha256);
      return hold ? { id: hold.id, status: hold.status } : { status: "none" };
    },
    holdClaim: async (holdId) => Boolean(await claimHold(orgProfileId, holdId)),
    onReceiptEmitted: (receipt) => {
      collected.push(receipt as unknown as Record<string, unknown>);
    },
  });

  const run = async (input: { toolName: string; params: unknown }) => {
    try {
      await guard.guardToolCall(input);
    } catch (err) {
      if (!(err instanceof HalogatePolicyError)) throw err;
    }
  };

  try {
    await run({ toolName: "stripe.refund", params: { invoiceId: "sim_allow", amountUsd: 25 } });
    await run({
      toolName: "stripe.refund",
      params: { invoiceId: "sim_deny", amountUsd: Number(row.per_action_max_usd ?? 250) + 50 },
    });

    const windowCap = Number(row.cumulative_window_max_usd ?? 1000);
    const perAction = Number(row.per_action_max_usd ?? 250);
    const slice = Math.min(perAction, Math.max(1, Math.floor(windowCap / 2)));
    let spent = 25;
    let step = 0;
    while (spent + slice <= windowCap && step < 8) {
      await run({ toolName: "stripe.refund", params: { invoiceId: `sim_slice_${step}`, amountUsd: slice } });
      spent += slice;
      step += 1;
    }
    await run({ toolName: "stripe.refund", params: { invoiceId: "sim_step_up", amountUsd: slice } });
    await run({ toolName: "stripe.refund", params: { invoiceId: "sim_missing_amount" } });

    const loopPayload = { toolName: "wallet.transfer", params: { to: "loop", amountUsd: 5 } };
    await run(loopPayload);
    await run(loopPayload);
    await run(loopPayload);

    await guard.flushReceiptAsync();
    if (isCloudflareRuntime()) {
      for (const receipt of collected) {
        const persisted = await ingestSignedReceipt({
          orgProfileId,
          publicKeyPem: row.sidecar_public_key_pem,
          body: receipt,
          signatureB64: typeof receipt.sidecar_signature_b64 === "string" ? receipt.sidecar_signature_b64 : undefined,
        });
        if (persisted.status >= 400) {
          logger.error("[console] in-process receipt ingest failed", persisted.body);
        }
      }
    }
    const ingested = collected.map((receipt) => ({
      status: 201,
      decision: receipt.decision,
      id: receipt.id,
    }));

    return res.json({
      ok: true,
      receipts: ingested,
      decisions: collected.map((receipt) => receipt.decision),
    });
  } catch (err) {
    logger.error("[console] simulate failed", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Failed to simulate circuit breaker events" });
  }
});

router.get("/public-key.pem", async (req: Request, res: Response) => {
  const orgProfileId = requireOrg(req, res);
  if (!orgProfileId) return;
  const org = await pool.query(`SELECT sidecar_public_key_pem FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const pem = org.rows[0]?.sidecar_public_key_pem;
  if (!pem) return res.status(404).json({ error: "Public key not found" });
  res.setHeader("Content-Type", "application/x-pem-file");
  res.setHeader("Content-Disposition", "attachment; filename=\"halogate-public-key.pem\"");
  return res.send(pem);
});

export default router;
