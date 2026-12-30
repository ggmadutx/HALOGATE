import { HalogateGuard, HalogatePolicyError, PostgresWindowStateStore } from "../../packages/guard-sdk/src/index";
import { D1WindowStateStore } from "../../packages/guard-sdk/src/stores/d1-store";
import { pool } from "../db";
import { logger } from "../logger";
import { ingestEndpointUrl, isCloudflareRuntime } from "./cloudflareRuntime";
import { loadIssuedMandate } from "./mandateIssuer";
import { readStoredPrivateKey } from "./sidecarAuth";
import { ingestSignedReceipt } from "../routes/receipts";
import { safeFetch } from "./ssrfProtection";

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

  const issued = await loadIssuedMandate(input.orgProfileId);
  const ingestUrl = isCloudflareRuntime() ? undefined : ingestEndpointUrl();
  const latestReceiptHashByMandate = isCloudflareRuntime()
    ? await loadLatestReceiptHeads(input.orgProfileId)
    : undefined;
  const guard = await HalogateGuard.quickStart({
    apiKey: input.apiKey,
    ingestEndpointUrl: ingestUrl,
    orgProfileId: input.orgProfileId,
    privateKeyPem,
    publicKeyPem: input.publicKeyPem,
    mandate: issued.mandate ?? undefined,
    latestReceiptHashByMandate,
    receiptFallback: isCloudflareRuntime() ? "memory" : undefined,
    stateStore: isCloudflareRuntime() ? new D1WindowStateStore(pool) : new PostgresWindowStateStore(),
    limits: {
      perActionMaxUsd: Number(row.per_action_max_usd ?? 250),
      cumulativeWindowMaxUsd: Number(row.cumulative_window_max_usd ?? 1000),
      maxCallsPerMinute: Number(row.max_calls_per_minute ?? 60),
      maxIdenticalCallStreak: Number(row.max_identical_call_streak ?? 3),
    },
  });

  try {
    const receipt = await guard.guardToolCall({ toolName, params });
    await persistGuardReceipt(input.orgProfileId, input.publicKeyPem, receipt);
    await guard.flushReceiptAsync(receipt);
    if (upstream) {
      const forwarded = await forwardUpstream(upstream, request);
      if (forwarded) {
        return {
          ...forwarded,
          result: {
            ...((forwarded.result as Record<string, unknown>) ?? {}),
            _halogate: { decision: receipt.decision, receiptId: receipt.id, receiptHash: receipt.receipt_hash },
          },
        };
      }
    }
    return rpcResult(request.id, {
      content: [{ type: "text", text: `ALLOW ${toolName}` }],
      _halogate: { decision: receipt.decision, receiptId: receipt.id, receiptHash: receipt.receipt_hash },
    });
  } catch (err) {
    if (err instanceof HalogatePolicyError) {
      await persistGuardReceipt(input.orgProfileId, input.publicKeyPem, err.receipt);
      await guard.flushReceiptAsync(err.receipt);
      return rpcError(request.id, -32003, `${err.decision}: ${err.code}`, {
        decision: err.decision,
        code: err.code,
        receiptId: err.receipt.id,
        receiptHash: err.receipt.receipt_hash,
      });
    }
    logger.error("[mcp] tools/call failed", err instanceof Error ? err.message : err);
    return rpcError(request.id, -32000, "MCP intercept failed");
  }
}

async function loadLatestReceiptHeads(orgProfileId: string): Promise<Record<string, string>> {
  const receipts = await pool.query(
    `SELECT mandate_id, receipt_hash FROM execution_receipts
     WHERE org_profile_id = $1
     ORDER BY executed_at DESC, created_at DESC`,
    [orgProfileId],
  );
  const heads: Record<string, string> = {};
  for (const receipt of receipts.rows) {
    const mandateId = String(receipt.mandate_id ?? "");
    if (mandateId && !heads[mandateId]) heads[mandateId] = String(receipt.receipt_hash ?? "");
  }
  return heads;
}

async function persistGuardReceipt(
  orgProfileId: string,
  publicKeyPem: string | null | undefined,
  receipt: { sidecar_signature_b64?: string },
): Promise<void> {
  if (!isCloudflareRuntime()) return;
  const ingested = await ingestSignedReceipt({
    orgProfileId,
    publicKeyPem,
    body: receipt,
    signatureB64: receipt.sidecar_signature_b64,
  });
  if (ingested.status >= 400) {
    logger.error("[mcp] in-process receipt ingest failed", ingested.body);
  }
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
