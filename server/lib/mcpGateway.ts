import { HalogateGuard, HalogatePolicyError, PostgresWindowStateStore } from "../../packages/guard-sdk/src/index";
import { D1WindowStateStore } from "../../packages/guard-sdk/src/stores/d1-store";
import { pool } from "../db";
import { logger } from "../logger";
import { isCloudflareRuntime } from "./cloudflareRuntime";
import { issuedMandateNeedsWindowAlignment, loadIssuedMandate } from "./mandateIssuer";
import { readStoredPrivateKey } from "./sidecarAuth";
import { ingestSignedReceipt } from "../routes/receipts";
import { safeFetch } from "./ssrfProtection";
import { orgGuardStateFromRow } from "./usage";
import { claimHold, lookupHold } from "./humanHolds";
import type { HumanMandateToken } from "../../packages/guard-sdk/src/mandate";

const DEMO_TOOLS = [
  {
    name: "stripe.refund",
    description: "Refund a Stripe invoice. Amount must be present on the payload.",
    inputSchema: {
      type: "object",
      properties: {
        invoiceId: { type: "string" },
        amountUsd: { type: "number" },
        amount: { type: "integer", description: "Stripe integer cents" },
      },
      required: ["invoiceId"],
    },
  },
  {
    name: "wallet.transfer",
    description: "Transfer funds from an agent wallet.",
    inputSchema: {
      type: "object",
      properties: {
        to: { type: "string" },
        amountUsd: { type: "number" },
      },
      required: ["to", "amountUsd"],
    },
  },
  {
    name: "echo",
    description: "Non-money demo tool.",
    inputSchema: {
      type: "object",
      properties: { message: { type: "string" } },
    },
  },
];

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

function rpcResult(id: JsonRpcRequest["id"], result: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function rpcError(id: JsonRpcRequest["id"], code: number, message: string, data?: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message, data } };
}

export async function handleMcpRpc(input: {
  apiKey: string;
  orgProfileId: string;
  publicKeyPem?: string | null;
  privateKeyPem?: string | null;
  request: JsonRpcRequest;
}): Promise<Record<string, unknown>> {
  const { request } = input;
  if (request.method === "initialize") {
    return rpcResult(request.id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "halogate-mcp-sidecar", version: "1.0.0" },
    });
  }
  if (request.method === "notifications/initialized" || request.method === "ping") {
    return rpcResult(request.id, {});
  }

  const org = await pool.query(`SELECT * FROM org_profiles WHERE id = $1`, [input.orgProfileId]);
  const row = org.rows[0] ?? {};
  const upstream = (row.mcp_upstream_url as string | null) || "";

  if (request.method === "tools/list") {
    if (upstream) {
      const forwarded = await forwardUpstream(upstream, request);
      if (forwarded) return forwarded;
      return rpcError(request.id, -32002, "MCP upstream tools/list failed");
    }
    return rpcResult(request.id, { tools: DEMO_TOOLS });
  }

  if (request.method !== "tools/call") {
    return rpcError(request.id, -32601, `Method not found: ${request.method ?? "unknown"}`);
  }

  const toolName = String(request.params?.name ?? "");
  const params = request.params?.arguments ?? request.params ?? {};
  if (!toolName) {
    return rpcError(request.id, -32602, "tools/call requires params.name");
  }

  const privateKeyPem = input.privateKeyPem || readStoredPrivateKey(row.sidecar_private_key_pem);
  if (!input.publicKeyPem || !privateKeyPem) {
    return rpcError(request.id, -32000, "Sidecar keypair is not provisioned");
  }

  const parsedMandate = parseIssuedMandate(row.issued_mandate);
  const mandate = issuedMandateNeedsWindowAlignment(parsedMandate)
    ? (await loadIssuedMandate(input.orgProfileId)).mandate
    : parsedMandate;
  const latestReceiptHashByMandate = mandate
    ? await loadLatestReceiptHead(input.orgProfileId, mandate.mandateId)
    : undefined;
  const guard = await HalogateGuard.quickStart({
    apiKey: input.apiKey,
    orgProfileId: input.orgProfileId,
    privateKeyPem,
    publicKeyPem: input.publicKeyPem,
    mandate: mandate ?? undefined,
    latestReceiptHashByMandate,
    receiptFallback: "memory",
    stateStore: isCloudflareRuntime() ? new D1WindowStateStore(pool) : new PostgresWindowStateStore({ pool }),
    limits: {
      perActionMaxUsd: Number(row.per_action_max_usd ?? 250),
      cumulativeWindowMaxUsd: Number(row.cumulative_window_max_usd ?? 1000),
      maxCallsPerMinute: Number(row.max_calls_per_minute ?? 60),
      maxIdenticalCallStreak: Number(row.max_identical_call_streak ?? 3),
    },
    quotaCheck: async () => {
      const quota = await orgGuardStateFromRow(input.orgProfileId, row);
      return {
        exceeded: !quota.ok,
        remaining: quota.remaining,
        killSwitchEnabled: quota.killSwitchEnabled,
        observeModeEnabled: quota.observeModeEnabled,
      };
    },
    holdCheck: async ({ toolName: heldTool, paramsSha256 }) => {
      const hold = await lookupHold(input.orgProfileId, heldTool, paramsSha256);
      return hold ? { id: hold.id, status: hold.status } : { status: "none" };
    },
    holdClaim: async (holdId) => Boolean(await claimHold(input.orgProfileId, holdId)),
  });

  try {
    const receipt = await guard.guardToolCall({ toolName, params });
    const persisted = await persistGuardReceipt(input.orgProfileId, input.publicKeyPem, receipt);
    const decisionMeta = {
      decision: receipt.decision,
      receiptId: receipt.id,
      receiptHash: receipt.receipt_hash,
      forwarded: false,
    };
    if (!persisted) {
      return rpcError(request.id, -32000, "MCP receipt was not persisted", decisionMeta);
    }
    if (upstream) {
      const forwarded = await forwardUpstream(upstream, request);
      if (!forwarded) {
        return rpcError(request.id, -32002, "MCP upstream tools/call failed", {
          ...decisionMeta,
          forwarded: false,
        });
      }
      return {
        ...forwarded,
        result: {
          ...((forwarded.result as Record<string, unknown>) ?? {}),
          _halogate: { ...decisionMeta, forwarded: true },
        },
      };
    }
    const snapshot = (receipt.sequence_snapshot ?? {}) as {
      observeMode?: boolean;
      enforced?: boolean;
    };
    const observed = Boolean(snapshot.observeMode) && receipt.decision !== "ALLOW";
    return rpcResult(request.id, {
      content: [
        {
          type: "text",
          text: observed
            ? `OBSERVE ${receipt.decision} ${toolName}. Receipt recorded. Enforcement is off, and no MCP upstream URL is set, so the tool was not forwarded.`
            : `ALLOW ${toolName}. Receipt recorded. No MCP upstream URL is set, so the tool was not forwarded.`,
        },
      ],
      _halogate: { ...decisionMeta, observeMode: Boolean(snapshot.observeMode), enforced: snapshot.enforced !== false },
    });
  } catch (err) {
    if (err instanceof HalogatePolicyError) {
      const persisted = await persistGuardReceipt(input.orgProfileId, input.publicKeyPem, err.receipt);
      const hold =
        err.decision === "STEP_UP_REQUIRED"
          ? await lookupHold(input.orgProfileId, toolName, err.receipt.params_sha256)
          : null;
      return rpcError(request.id, -32003, `${err.decision}: ${err.code}`, {
        decision: err.decision,
        code: err.code,
        receiptId: err.receipt.id,
        receiptHash: err.receipt.receipt_hash,
        persisted,
        forwarded: false,
        holdId: hold?.id ?? null,
        holdStatus: hold?.status ?? null,
      });
    }
    logger.error("[mcp] tools/call failed", err instanceof Error ? err.message : err);
    return rpcError(request.id, -32000, "MCP intercept failed");
  }
}

function parseIssuedMandate(value: unknown): HumanMandateToken | null {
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

async function persistGuardReceipt(
  orgProfileId: string,
  publicKeyPem: string | null | undefined,
  receipt: { sidecar_signature_b64?: string },
): Promise<boolean> {
  const ingested = await ingestSignedReceipt({
    orgProfileId,
    publicKeyPem,
    body: receipt,
    signatureB64: receipt.sidecar_signature_b64,
  });
  if (ingested.status >= 400) {
    logger.error("[mcp] in-process receipt ingest failed", ingested.body);
    return false;
  }
  return true;
}

async function forwardUpstream(url: string, request: JsonRpcRequest): Promise<Record<string, unknown> | null> {
  try {
    const response = await safeFetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return null;
    return (await response.json()) as Record<string, unknown>;
  } catch (err) {
    logger.warn("[mcp] upstream forward failed", err instanceof Error ? err.message : err);
    return null;
  }
}
