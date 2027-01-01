import { createHash, generateKeyPairSync } from "node:crypto";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  HalogateGuard,
  HalogatePolicyError,
  extractUsdFromPayload,
  isMoneyTool,
  verifyExportPayload,
  verifyReceiptChain,
  type VerifiableExecutionReceipt,
} from "../src/index.ts";
import { maskReceiptText } from "../src/pii.ts";
import { DEFAULT_CUMULATIVE_WINDOW_SECONDS, issueMandate, normalizeLimits } from "../src/mandate.ts";

const { poolQuery, withTenantRLS } = vi.hoisted(() => {
  const inserted: Record<string, unknown>[] = [];
  const fakeTx = {
    select: () => ({
      from: () => ({
        where: () => {
          const rows: Record<string, unknown>[] = [];
          const promise = Promise.resolve(rows);
          return Object.assign(promise, {
            limit: async () => rows,
            orderBy: () => {
              const ordered = Promise.resolve(rows);
              return Object.assign(ordered, { limit: async () => rows });
            },
          });
        },
      }),
    }),
    insert: () => ({
      values: (row: Record<string, unknown>) => ({
        returning: async () => {
          inserted.push(row);
          return [row];
        },
      }),
    }),
  };

  return {
    inserted,
    poolQuery: vi.fn(async (sql: string, params?: unknown[]) => {
      const text = String(sql);
      if (text.includes("FROM org_profiles")) {
        return { rows: [{ plan: "scale", monthly_guarded_calls: 0, usage_period_start: new Date(), sidecar_public_key_pem: process.env.SIDECAR_ED25519_PUBLIC_KEY }] };
      }
      if (text.includes("FROM api_keys")) {
        return { rows: [{ org_profile_id: "org-test", status: "active", expires_at: null, sidecar_public_key_pem: process.env.SIDECAR_ED25519_PUBLIC_KEY }] };
      }
      if (text.includes("INSERT INTO execution_receipts")) {
        return {
          rows: [{
            id: params?.[0],
            org_profile_id: params?.[1],
            mandate_id: params?.[2],
            policy_id: params?.[3],
            policy_sha256: params?.[4],
            tool_name: params?.[5],
            params_sha256: params?.[6],
            decision: params?.[7],
            decision_reason: params?.[8],
            sequence_snapshot: params?.[9],
            prev_receipt_hash: params?.[10],
            receipt_hash: params?.[11],
            sidecar_signature_b64: params?.[12],
            merkle_batch_id: null,
            merkle_proof: null,
            bitcoin_anchor_proof: null,
            anchor_type: "RFC3161_TSA",
            anchor_proof: null,
            executed_at: params?.[13],
            created_at: params?.[13],
          }],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 1 };
    }),
    withTenantRLS: vi.fn(async (_org: string, cb: (tx: typeof fakeTx) => Promise<unknown>) => cb(fakeTx)),
  };
});

vi.mock("../../../server/db.ts", () => ({
  pool: { query: poolQuery },
  withTenantRLS,
  withPlatformContext: withTenantRLS,
}));

async function collectReceipt(
  guard: HalogateGuard,
  input: { toolName: string; params: unknown; requestedUsd?: number },
): Promise<VerifiableExecutionReceipt> {
  try {
    return await guard.guardToolCall(input);
  } catch (err) {
    if (err instanceof HalogatePolicyError) return err.receipt;
    throw err;
  }
}

describe("payload amount extraction", () => {
  it("reads Stripe integer cents from the payload", () => {
    expect(extractUsdFromPayload("stripe.refund", { amount: 2500 }).usd).toBe(25);
  });

  it("reads nested Stripe MCP refund amounts as cents", () => {
    expect(
      extractUsdFromPayload("create_refund", {
        arguments: { amount: 1999, currency: "usd", charge: "ch_123" },
      }).usd,
    ).toBe(19.99);
    expect(
      extractUsdFromPayload("refunds.create", {
        data: { object: { object: "refund", amount: 2500, currency: "usd" } },
      }).usd,
    ).toBe(25);
  });

  it("prefers explicit USD keys over Stripe cents", () => {
    expect(extractUsdFromPayload("stripe.refund", { amountUsd: 25, amount: 9900 }).usd).toBe(25);
  });

  it("does not treat non-USD Stripe amounts as dollars", () => {
    expect(extractUsdFromPayload("create_refund", { amount: 2500, currency: "eur" }).usd).toBeNull();
  });

  it("keeps non-Stripe integer amounts in dollars", () => {
    expect(extractUsdFromPayload("wallet.transfer", { to: "acct", amount: 25 }).usd).toBe(25);
  });

  it("treats Stripe MCP send_money and convert_currency as money tools", () => {
    expect(isMoneyTool("send_money")).toBe(true);
    expect(isMoneyTool("convert_currency")).toBe(true);
    expect(extractUsdFromPayload("send_money", { amount: 2500, currency: "usd" }).usd).toBe(25);
    expect(
      extractUsdFromPayload("convert_currency", {
        from: { amount: { value: 1999, currency: "usd" } },
        to: { currency: "eur" },
      }).usd,
    ).toBe(19.99);
    expect(
      extractUsdFromPayload("convert_currency", {
        from: { currency: "eur" },
        to: { amount: { value: 2500, currency: "usd" } },
      }).usd,
    ).toBe(25);
    expect(
      extractUsdFromPayload("convert_currency", {
        from: { amount: { value: 2500, currency: "eur" } },
        to: { currency: "usd" },
      }).usd,
    ).toBeNull();
  });

  it("defaults the cumulative window to 24 hours", () => {
    expect(DEFAULT_CUMULATIVE_WINDOW_SECONDS).toBe(86400);
    expect(normalizeLimits({ perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 }).cumulativeWindowSeconds).toBe(86400);
    expect(
      normalizeLimits({
        perActionMaxUsd: 250,
        cumulativeWindowMaxUsd: 1000,
        cumulativeWindowSeconds: 3600,
      }).cumulativeWindowSeconds,
    ).toBe(3600);
  });

  it("ignores caller requestedUsd for money tools", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    await expect(
      guard.guardToolCall({
        toolName: "stripe.refund",
        params: { invoiceId: "inv_claim" },
        requestedUsd: 10,
      }),
    ).rejects.toMatchObject({ code: "AMOUNT_UNDETERMINED", decision: "DENY" });
  });

  it("denies send_money when the payload has no readable USD", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    await expect(
      guard.guardToolCall({
        toolName: "send_money",
        params: { recipient_account_id: "acct_1" },
        requestedUsd: 10,
      }),
    ).rejects.toMatchObject({ code: "AMOUNT_UNDETERMINED", decision: "DENY" });
  });
});

describe("@halogate/guard circuit breakers", () => {
  it("denies a single-action USD limit breach and emits a signed receipt", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });

    try {
      await guard.guardToolCall({
        toolName: "refund",
        params: { invoiceId: "inv_1", amountUsd: 300 },
      });
      throw new Error("expected per-action deny");
    } catch (err) {
      expect(err).toBeInstanceOf(HalogatePolicyError);
      const policyError = err as HalogatePolicyError;
      expect(policyError.decision).toBe("DENY");
      expect(policyError.code).toBe("PER_ACTION_MAX_USD_EXCEEDED");
      expect(policyError.receipt.decision).toBe("DENY");
      expect(policyError.receipt.sidecar_signature_b64.length).toBeGreaterThan(20);
      expect(
        verifyReceiptChain([policyError.receipt], guard.getSidecarPublicKeyPem()).ok,
      ).toBe(true);
    }
  });

  it("stops salami-slicing drift on the fifth $250 refund against a $1,000 window", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });

    for (let i = 1; i <= 4; i += 1) {
      const receipt = await guard.guardToolCall({
        toolName: "refund",
        params: { invoiceId: `inv_${i}`, amountUsd: 250 },
      });
      expect(receipt.decision).toBe("ALLOW");
    }

    await expect(
      guard.guardToolCall({
        toolName: "refund",
        params: { invoiceId: "inv_5", amountUsd: 250 },
      }),
    ).rejects.toMatchObject({
      name: "HalogatePolicyError",
      decision: "STEP_UP_REQUIRED",
      code: "CUMULATIVE_DRIFT_LIMIT_EXCEEDED",
    });
  });

  it("denies a retried money call and then kills an identical-call loop", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000, maxIdenticalCallStreak: 3 },
    });

    const payload = { toolName: "refund", params: { invoiceId: "same", amountUsd: 10 } };
    expect((await guard.guardToolCall(payload)).decision).toBe("ALLOW");
    await expect(guard.guardToolCall(payload)).rejects.toMatchObject({
      decision: "DENY",
      code: "DUPLICATE_MONEY_CALL",
    });

    await expect(guard.guardToolCall(payload)).rejects.toMatchObject({
      decision: "LOOP_DETECTED_DENY",
      code: "IDENTICAL_CALL_LOOP_DETECTED",
    });
  });

  it("detects hash-chain tampering at receipt #3 after receipt #2 is modified", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });

    const receipts = [
      await collectReceipt(guard, { toolName: "refund", params: { n: 1, amountUsd: 10 } }),
      await collectReceipt(guard, { toolName: "refund", params: { n: 2, amountUsd: 10 } }),
      await collectReceipt(guard, { toolName: "refund", params: { n: 3, amountUsd: 10 } }),
    ];

    const tampered = receipts.map((receipt) => ({ ...receipt }));
    const original = tampered[1].decision_reason;
    tampered[1].decision_reason = `${original.slice(0, -1)}${original.endsWith("X") ? "Y" : "X"}`;

    const result = verifyReceiptChain(tampered, guard.getSidecarPublicKeyPem());
    expect(result.ok).toBe(false);
    expect(result.failedAt).toBe(2);
    expect(result.error).toMatch(/receipt #2/);
  });

  it("issues a mandate from a local issuer key that is distinct from the sidecar key", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    expect(guard.getIssuerPublicKeyPem()).not.toBe(guard.getSidecarPublicKeyPem());
    expect(guard.getMandate().issuedBy).toBe("halogate.issuer.v1");
  });
});

describe("POST /api/v1/receipts signature verification", () => {
  beforeEach(() => {
    poolQuery.mockClear();
    withTenantRLS.mockClear();
  });

  it("returns 201 for a valid signature and 403 INVALID_RECEIPT_SIGNATURE for an altered payload", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_live_sidecar",
      orgProfileId: "org-test",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    process.env.SIDECAR_ED25519_PUBLIC_KEY = guard.getSidecarPublicKeyPem();

    const receipt = await guard.guardToolCall({
      toolName: "refund",
      params: { invoiceId: "inv_ok", amountUsd: 25 },
    });

    const { default: receiptsRouter } = await import("../../../server/routes/receipts.ts");
    const app = express();
    app.use(express.json());
    app.use("/api/v1/receipts", receiptsRouter);

    const valid = await request(app)
      .post("/api/v1/receipts")
      .set("x-api-key", "hg_live_sidecar")
      .set("x-sidecar-signature", receipt.sidecar_signature_b64)
      .send(receipt);

    expect(valid.status).toBe(201);

    const altered = {
      ...receipt,
      decision_reason: `${receipt.decision_reason}_tampered`,
    };
    const invalid = await request(app)
      .post("/api/v1/receipts")
      .set("x-api-key", "hg_live_sidecar")
      .set("x-sidecar-signature", receipt.sidecar_signature_b64)
      .send(altered);

    expect(invalid.status).toBe(403);
    expect(invalid.body.code).toBe("INVALID_RECEIPT_SIGNATURE");
    expect(createHash("sha256").update("probe").digest("hex")).toHaveLength(64);
  });
});

describe("@halogate/guard offline resilience", () => {
  it("keeps guarding when ingest is unreachable and records receipts locally", async () => {
    const emitted: string[] = [];
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_test_key",
      ingestEndpointUrl: "http://127.0.0.1:9/api/v1/receipts",
      receiptFallback: "memory",
      onReceiptEmitted: (receipt) => {
        emitted.push(receipt.decision);
      },
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });

    const receipt = await guard.guardToolCall({
      toolName: "refund",
      params: { invoiceId: "offline", amountUsd: 12 },
    });
    await guard.flushReceiptAsync(receipt);

    expect(receipt.decision).toBe("ALLOW");
    expect(emitted).toEqual(["ALLOW"]);
    expect(guard.getPendingReceipts()).toHaveLength(1);
  });

  it("allows a held call after a person approves it", async () => {
    let claimed = false;
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_hold_approve",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      holdCheck: async () => ({ id: "hold_approve", status: claimed ? "consumed" : "approved" }),
      holdClaim: async () => {
        claimed = true;
        return true;
      },
    });
    for (let i = 1; i <= 4; i += 1) {
      await guard.guardToolCall({
        toolName: "refund",
        params: { invoiceId: `hold_${i}`, amountUsd: 250 },
      });
    }
    const receipt = await guard.guardToolCall({
      toolName: "refund",
      params: { invoiceId: "hold_5", amountUsd: 250 },
    });
    expect(receipt.decision).toBe("ALLOW");
    expect(receipt.decision_reason).toBe("HUMAN_HOLD_APPROVED");
    expect(claimed).toBe(true);
  });

  it("denies a held call after a person denies it", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_hold_deny",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      holdCheck: async () => ({ id: "hold_deny", status: "denied" }),
    });
    for (let i = 1; i <= 4; i += 1) {
      await guard.guardToolCall({
        toolName: "refund",
        params: { invoiceId: `denyhold_${i}`, amountUsd: 250 },
      });
    }
    await expect(
      guard.guardToolCall({
        toolName: "refund",
        params: { invoiceId: "denyhold_5", amountUsd: 250 },
      }),
    ).rejects.toMatchObject({ decision: "DENY", code: "HUMAN_HOLD_DENIED" });
  });

  it("still enforces the kill switch over an approved human hold", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_hold_kill",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      quotaCheck: async () => ({ exceeded: false, remaining: 100, killSwitchEnabled: true }),
      holdCheck: async () => ({ id: "hold_kill", status: "approved" }),
      holdClaim: async () => true,
    });
    await expect(
      guard.guardToolCall({
        toolName: "echo",
        params: { message: "halt" },
      }),
    ).rejects.toMatchObject({ decision: "DENY", code: "KILL_SWITCH_ACTIVE" });
  });

  it("records a deny in observe mode without throwing", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_observe",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      quotaCheck: async () => ({ exceeded: false, remaining: 100, observeModeEnabled: true }),
    });
    const receipt = await guard.guardToolCall({
      toolName: "stripe.refund",
      params: { invoiceId: "observe", amountUsd: 400 },
    });
    expect(receipt.decision).toBe("DENY");
    expect(receipt.decision_reason).toBe("PER_ACTION_MAX_USD_EXCEEDED");
    expect((receipt.sequence_snapshot as { observeMode?: boolean }).observeMode).toBe(true);
    expect((receipt.sequence_snapshot as { enforced?: boolean }).enforced).toBe(false);
  });

  it("still enforces the kill switch while observe mode is on", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_observe_kill",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      quotaCheck: async () => ({ exceeded: false, remaining: 100, observeModeEnabled: true, killSwitchEnabled: true }),
    });
    await expect(
      guard.guardToolCall({
        toolName: "echo",
        params: { message: "halt" },
      }),
    ).rejects.toMatchObject({ decision: "DENY", code: "KILL_SWITCH_ACTIVE" });
  });

  it("denies every call when the workspace kill switch is on", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_kill",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      quotaCheck: async () => ({ exceeded: false, remaining: 100, killSwitchEnabled: true }),
    });
    await expect(
      guard.guardToolCall({
        toolName: "echo",
        params: { message: "halt" },
      }),
    ).rejects.toMatchObject({ decision: "DENY", code: "KILL_SWITCH_ACTIVE" });
  });

  it("denies a call when the monthly quota is already exhausted", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_quota",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
      quotaCheck: async () => ({ exceeded: true, remaining: 0 }),
    });
    await expect(
      guard.guardToolCall({
        toolName: "stripe.refund",
        params: { invoiceId: "quota", amountUsd: 12 },
      }),
    ).rejects.toMatchObject({ decision: "DENY", code: "MONTHLY_QUOTA_EXCEEDED" });
  });
});

describe("write-time PII masking", () => {
  it("masks email, Stripe keys, cards, SSNs, and phone numbers", () => {
    expect(maskReceiptText("reach me at ops@example.com")).toContain("[EMAIL]");
    expect(maskReceiptText("key sk_live_abc123XYZ")).toContain("[STRIPE_KEY]");
    expect(maskReceiptText("card 4111 1111 1111 1111")).toContain("[CARD]");
    expect(maskReceiptText("ssn 123-45-6789")).toContain("[SSN]");
    expect(maskReceiptText("call 415-555-0134")).toContain("[PHONE]");
  });
});

describe("audit bundle verification", () => {
  it("checks the issued mandate and reports pending anchors", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_bundle",
      orgProfileId: "org-bundle",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    const receipt = await guard.guardToolCall({
      toolName: "stripe.refund",
      params: { invoiceId: "bundle", amountUsd: 20 },
    });
    const issuer = generateKeyPairSync("ed25519");
    const issuerPublicKeyPem = issuer.publicKey.export({ type: "spki", format: "pem" }).toString();
    const issuedMandate = issueMandate({
      issuerPrivateKey: issuer.privateKey,
      issuerPublicKeyPem,
      orgProfileId: "org-bundle",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    const bundle = {
      format: "halogate.audit-bundle.v1",
      publicKeyPem: guard.getSidecarPublicKeyPem(),
      issuerPublicKeyPem,
      issuedMandate,
      receipts: [receipt],
      anchors: [{ receiptId: receipt.id, status: "pending" }],
    };
    const verified = verifyExportPayload(bundle, guard.getSidecarPublicKeyPem());
    expect(verified.ok).toBe(true);
    expect(verified.mandateChecked).toBe(true);
    expect(verified.pendingAnchors).toBe(1);

    const tampered = {
      ...bundle,
      issuedMandate: { ...issuedMandate, actorEmail: "attacker@example.com" },
    };
    const failed = verifyExportPayload(tampered, guard.getSidecarPublicKeyPem());
    expect(failed.ok).toBe(false);
    expect(failed.error).toMatch(/mandate/i);
  });

  it("verifies a mandate chain even when receipts share a timestamp", async () => {
    const guard = await HalogateGuard.quickStart({
      apiKey: "hg_chain",
      orgProfileId: "org-chain",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
    });
    const first = await guard.guardToolCall({
      toolName: "stripe.refund",
      params: { invoiceId: "chain_1", amountUsd: 10 },
    });
    const second = await guard.guardToolCall({
      toolName: "stripe.refund",
      params: { invoiceId: "chain_2", amountUsd: 11 },
    });
    const verified = verifyExportPayload(
      { receipts: [second, first] },
      guard.getSidecarPublicKeyPem(),
    );
    expect(verified.ok).toBe(true);
    expect(verified.checked).toBe(2);
  });
});
