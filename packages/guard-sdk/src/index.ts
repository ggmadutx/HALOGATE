import {
  createPrivateKey,
  generateKeyPairSync,
  randomUUID,
  sign,
  type KeyObject,
} from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { resolveGuardedUsd } from "./amount.js";
import { canonicalJson, GENESIS_RECEIPT_HASH, sha256Hex, type ReceiptDecision } from "./canonical.js";
import {
  createLocalIssuerMandate,
  DEFAULT_CUMULATIVE_WINDOW_SECONDS,
  issueMandate,
  LEGACY_CUMULATIVE_WINDOW_SECONDS,
  normalizeLimits,
  verifyMandateSignature,
  type GuardLimits,
  type HumanMandateToken,
} from "./mandate.js";
import { maskReceiptText, maskReceiptValue } from "./pii.js";
import { MemoryWindowStateStore } from "./stores/memory-store.js";
import type { WindowState, WindowStateStore } from "./stores/types.js";
import {
  recomputeReceiptHash,
  type VerifiableExecutionReceipt,
  verifyExportPayload,
  verifyReceiptChain,
} from "./verify.js";

export { MemoryWindowStateStore } from "./stores/memory-store.js";
export { PostgresWindowStateStore } from "./stores/postgres-store.js";
export type { WindowState, WindowStateStore } from "./stores/types.js";
export type { VerifiableExecutionReceipt, VerifyResult } from "./verify.js";
export { verifyExportPayload, verifyReceiptChain };
export { canonicalJson, GENESIS_RECEIPT_HASH, sha256Hex };
export type { ReceiptDecision };
export { extractUsdFromPayload, isMoneyTool, resolveGuardedUsd } from "./amount.js";
export {
  createLocalIssuerMandate,
  DEFAULT_CUMULATIVE_WINDOW_SECONDS,
  issueMandate,
  LEGACY_CUMULATIVE_WINDOW_SECONDS,
  normalizeLimits,
  verifyMandateSignature,
  type GuardLimits,
  type HumanMandateToken,
};

export type ReceiptFallback = "memory" | "disk" | { path: string };

export interface QuickStartOptions {
  apiKey: string;
  ingestEndpointUrl?: string;
  orgProfileId?: string;
  allowedTools?: string[];
  mandateExpiresInSeconds?: number;
  privateKeyPem?: string;
  publicKeyPem?: string;
  mandate?: HumanMandateToken;
  limits: GuardLimits;
  stateStore?: WindowStateStore;
  onReceiptEmitted?: (receipt: VerifiableExecutionReceipt) => void;
  receiptFallback?: ReceiptFallback;
  resumeChain?: boolean;
  latestReceiptHashByMandate?: Record<string, string>;
  quotaCheck?: () => Promise<MonthlyQuotaSnapshot>;
  holdCheck?: (input: { toolName: string; paramsSha256: string }) => Promise<HumanHoldSnapshot>;
  holdClaim?: (holdId: string) => Promise<boolean>;
}

export interface HumanHoldSnapshot {
  id?: string;
  status: "none" | "pending" | "approved" | "denied" | "consumed";
}

export interface MonthlyQuotaSnapshot {
  exceeded: boolean;
  remaining?: number | null;
  code?: string;
  killSwitchEnabled?: boolean;
  observeModeEnabled?: boolean;
}

export interface GuardToolCallInput {
  toolName: string;
  params: unknown;
  requestedUsd?: number;
}

export class HalogatePolicyError extends Error {
  readonly decision: ReceiptDecision;
  readonly code: string;
  readonly receipt: VerifiableExecutionReceipt;

  constructor(decision: ReceiptDecision, code: string, receipt: VerifiableExecutionReceipt) {
    super(`${decision}: ${code}`);
    this.name = "HalogatePolicyError";
    this.decision = decision;
    this.code = code;
    this.receipt = receipt;
  }
}

interface SidecarBootstrap {
  orgProfileId: string;
  publicKeyPem: string;
  privateKeyPem: string;
  issuedMandate?: HumanMandateToken;
  issuerPublicKeyPem?: string;
  latestReceiptHashByMandate?: Record<string, string>;
}

export class HalogateGuard {
  readonly apiKey: string;
  readonly ingestEndpointUrl?: string;
  readonly mandate: HumanMandateToken;
  private readonly privateKey: KeyObject;
  private readonly publicKeyPem: string;
  private readonly stateStore: WindowStateStore;
  private readonly onReceiptEmitted?: (receipt: VerifiableExecutionReceipt) => void;
  private readonly fallbackPath?: string;
  private readonly quotaCheck?: () => Promise<MonthlyQuotaSnapshot>;
  private readonly holdCheck?: (input: { toolName: string; paramsSha256: string }) => Promise<HumanHoldSnapshot>;
  private readonly holdClaim?: (holdId: string) => Promise<boolean>;
  private readonly pendingReceipts: VerifiableExecutionReceipt[] = [];
  private readonly inflight = new Map<string, Promise<boolean>>();
  private prevReceiptHash = GENESIS_RECEIPT_HASH;
  private lastQuota: MonthlyQuotaSnapshot | null = null;

  private constructor(options: {
    apiKey: string;
    ingestEndpointUrl?: string;
    mandate: HumanMandateToken;
    privateKey: KeyObject;
    publicKeyPem: string;
    stateStore: WindowStateStore;
    onReceiptEmitted?: (receipt: VerifiableExecutionReceipt) => void;
    fallbackPath?: string;
    prevReceiptHash?: string;
    quotaCheck?: () => Promise<MonthlyQuotaSnapshot>;
    holdCheck?: (input: { toolName: string; paramsSha256: string }) => Promise<HumanHoldSnapshot>;
    holdClaim?: (holdId: string) => Promise<boolean>;
  }) {
    this.apiKey = options.apiKey;
    this.ingestEndpointUrl = options.ingestEndpointUrl;
    this.mandate = options.mandate;
    this.privateKey = options.privateKey;
    this.publicKeyPem = options.publicKeyPem;
    this.stateStore = options.stateStore;
    this.onReceiptEmitted = options.onReceiptEmitted;
    this.fallbackPath = options.fallbackPath;
    this.quotaCheck = options.quotaCheck;
    this.holdCheck = options.holdCheck;
    this.holdClaim = options.holdClaim;
    if (options.prevReceiptHash) this.prevReceiptHash = options.prevReceiptHash;
    this.restoreFallbackQueue();
  }

  static async quickStart(options: QuickStartOptions): Promise<HalogateGuard> {
    const ingestEndpointUrl = options.ingestEndpointUrl || process.env.HALOGATE_INGEST_URL;
    const bootstrap = await loadSidecarBootstrap(options.apiKey, ingestEndpointUrl);
    const limits = normalizeLimits(options.limits);
    let privateKey: KeyObject;
    let publicKeyPem: string;

    if (options.privateKeyPem && options.publicKeyPem) {
      privateKey = createPrivateKey(options.privateKeyPem);
      publicKeyPem = options.publicKeyPem;
    } else if (bootstrap?.privateKeyPem && bootstrap.publicKeyPem) {
      privateKey = createPrivateKey(bootstrap.privateKeyPem);
      publicKeyPem = bootstrap.publicKeyPem;
    } else {
      const pair = generateKeyPairSync("ed25519");
      privateKey = pair.privateKey;
      publicKeyPem = pair.publicKey.export({ type: "spki", format: "pem" }).toString();
    }

    const orgProfileId = options.orgProfileId ?? bootstrap?.orgProfileId ?? "local";
    const mandate =
      options.mandate ??
      bootstrap?.issuedMandate ??
      (ingestEndpointUrl && bootstrap
        ? (() => {
            throw new Error("Issued HumanMandateToken required from GET /api/v1/sidecar/bootstrap");
          })()
        : createLocalIssuerMandate({
            orgProfileId,
            limits,
            allowedTools: options.allowedTools,
            expiresInSeconds: options.mandateExpiresInSeconds ?? 24 * 60 * 60,
          }));

    if (!verifyMandateSignature(mandate)) {
      throw new Error("HumanMandateToken Ed25519 signature is invalid");
    }

    mandate.limits = normalizeLimits(mandate.limits);

    const resume = options.resumeChain !== false;
    const latestHeads = options.latestReceiptHashByMandate ?? bootstrap?.latestReceiptHashByMandate;
    const prevReceiptHash =
      resume && latestHeads
        ? latestHeads[mandate.mandateId]
        : undefined;

    return new HalogateGuard({
      apiKey: options.apiKey,
      ingestEndpointUrl,
      mandate,
      privateKey,
      publicKeyPem,
      stateStore: options.stateStore ?? new MemoryWindowStateStore(),
      onReceiptEmitted: options.onReceiptEmitted,
      fallbackPath: resolveFallbackPath(options.receiptFallback),
      prevReceiptHash,
      quotaCheck: options.quotaCheck,
      holdCheck: options.holdCheck,
      holdClaim: options.holdClaim,
    });
  }

  getSidecarPublicKeyPem(): string {
    return this.publicKeyPem;
  }

  getMandate(): HumanMandateToken {
    return this.mandate;
  }

  getIssuerPublicKeyPem(): string {
    return this.mandate.issuerPublicKeyPem || this.mandate.publicKeyPem;
  }

  getPendingReceipts(): VerifiableExecutionReceipt[] {
    return [...this.pendingReceipts];
  }

  async guardToolCall(input: GuardToolCallInput): Promise<VerifiableExecutionReceipt> {
    const paramsSha256 = sha256Hex(canonicalJson(input.params ?? {}));
    const resolved = resolveGuardedUsd(input);
    const now = Date.now();
    const quota = await this.readMonthlyQuota();

    const outcome = await this.stateStore.withMandateLock(this.mandate.mandateId, async (state) => {
      const rolled = rollWindow(state, this.mandate.limits, now);
      let decision = evaluateLayers({
        mandate: this.mandate,
        state: rolled,
        toolName: input.toolName,
        paramsSha256,
        requestedUsd: resolved.usd,
        moneyTool: resolved.moneyTool,
        undetermined: resolved.undetermined,
        now,
        quotaExceeded: quota.exceeded,
        quotaCode: quota.code,
        killSwitchEnabled: Boolean(quota.killSwitchEnabled),
      });
      if (decision.decision === "STEP_UP_REQUIRED") {
        const hold = await this.readHold(input.toolName, paramsSha256);
        decision = await this.applyHoldAnswer(decision, hold);
      }

      const next = applyOutcome(rolled, decision, {
        toolName: input.toolName,
        paramsSha256,
        requestedUsd: resolved.usd,
        moneyTool: resolved.moneyTool,
        now,
      });

      const receipt = this.mintReceipt({
        toolName: input.toolName,
        paramsSha256,
        decision: decision.decision,
        decisionReason: decision.code,
        sequenceSnapshot: {
          requestedUsd: resolved.usd,
          amountSource: resolved.source,
          moneyTool: resolved.moneyTool,
          windowSpendUsd: next.windowSpendUsd,
          windowActions: next.windowActions,
          duplicateStreak: next.duplicateStreak,
          exposure_prevented_usd: decision.decision === "ALLOW" ? 0 : resolved.usd,
          observeMode: Boolean(quota.observeModeEnabled),
          enforced: !(Boolean(quota.observeModeEnabled) && decision.code !== "KILL_SWITCH_ACTIVE"),
          params: maskReceiptValue(input.params ?? {}),
        },
      });

      return { next, result: { decision, receipt } };
    });

    try {
      this.onReceiptEmitted?.(outcome.receipt);
    } catch {
      // Local inspection hooks must never break the host agent.
    }

    await this.flushReceiptAsync(outcome.receipt);

    const observe = Boolean(quota.observeModeEnabled);
    const enforce = !observe || outcome.decision.code === "KILL_SWITCH_ACTIVE";
    if (enforce && outcome.decision.decision !== "ALLOW") {
      throw new HalogatePolicyError(outcome.decision.decision, outcome.decision.code, outcome.receipt);
    }

    return outcome.receipt;
  }

  async flushReceiptAsync(receipt?: VerifiableExecutionReceipt): Promise<void> {
    try {
      if (receipt) {
        const sent = await this.postReceipt(receipt);
        if (!sent) this.enqueueReceipt(receipt);
      }
      await this.flushPending();
    } catch {
      if (receipt) this.enqueueReceipt(receipt);
    }
  }

  private mintReceipt(input: {
    toolName: string;
    paramsSha256: string;
    decision: ReceiptDecision;
    decisionReason: string;
    sequenceSnapshot: unknown;
  }): VerifiableExecutionReceipt {
    const unsigned = {
      id: randomUUID().replace(/-/g, ""),
      org_profile_id: this.mandate.orgProfileId,
      mandate_id: this.mandate.mandateId,
      policy_id: this.mandate.policyId,
      policy_sha256: sha256Hex(canonicalJson(this.mandate.limits)),
      tool_name: input.toolName,
      params_sha256: input.paramsSha256,
      decision: input.decision,
      decision_reason: maskReceiptText(input.decisionReason).slice(0, 128),
      sequence_snapshot: maskReceiptValue(input.sequenceSnapshot),
      prev_receipt_hash: this.prevReceiptHash,
      executed_at: new Date().toISOString(),
    };
    const receiptHash = recomputeReceiptHash({
      ...unsigned,
      receipt_hash: "",
      sidecar_signature_b64: "",
    });
    const signature = sign(null, Buffer.from(receiptHash, "hex"), this.privateKey).toString("base64");
    this.prevReceiptHash = receiptHash;
    return {
      ...unsigned,
      receipt_hash: receiptHash,
      sidecar_signature_b64: signature,
    };
  }

  private async readHold(toolName: string, paramsSha256: string): Promise<HumanHoldSnapshot> {
    if (this.holdCheck) return this.holdCheck({ toolName, paramsSha256 });
    if (!this.ingestEndpointUrl) return { status: "none" };
    try {
      const ingest = new URL(this.ingestEndpointUrl);
      const query = new URLSearchParams({ toolName, paramsSha256 });
      const response = await fetch(`${ingest.origin}/api/v1/sidecar/hold?${query}`, {
        headers: { "x-api-key": this.apiKey },
      });
      if (!response.ok) return { status: "none" };
      const body = (await response.json()) as { status?: HumanHoldSnapshot["status"]; hold?: { id?: string } };
      return { id: body.hold?.id, status: body.status ?? "none" };
    } catch {
      return { status: "none" };
    }
  }

  private async applyHoldAnswer(
    decision: { decision: ReceiptDecision; code: string },
    hold: HumanHoldSnapshot,
  ): Promise<{ decision: ReceiptDecision; code: string }> {
    if (decision.decision !== "STEP_UP_REQUIRED") return decision;
    if (hold.status === "denied") {
      return { decision: "DENY", code: "HUMAN_HOLD_DENIED" };
    }
    if (hold.status === "approved" && hold.id) {
      const claimed = await this.claimApprovedHold(hold.id);
      if (claimed) return { decision: "ALLOW", code: "HUMAN_HOLD_APPROVED" };
    }
    return decision;
  }

  private async claimApprovedHold(holdId: string): Promise<boolean> {
    if (this.holdClaim) return this.holdClaim(holdId);
    if (!this.ingestEndpointUrl) return false;
    try {
      const ingest = new URL(this.ingestEndpointUrl);
      const response = await fetch(`${ingest.origin}/api/v1/sidecar/holds/${holdId}/claim`, {
        method: "POST",
        headers: { "x-api-key": this.apiKey },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private async readMonthlyQuota(): Promise<MonthlyQuotaSnapshot> {
    if (this.quotaCheck) {
      const snapshot = await this.quotaCheck();
      this.lastQuota = snapshot;
      return snapshot;
    }
    if (!this.ingestEndpointUrl) return { exceeded: false };
    try {
      const ingest = new URL(this.ingestEndpointUrl);
      const response = await fetch(`${ingest.origin}/api/v1/sidecar/quota`, {
        headers: { "x-api-key": this.apiKey },
      });
      if (response.status === 401 || response.status === 403) {
        const denied = { exceeded: true, remaining: 0, code: "QUOTA_CHECK_FAILED" };
        this.lastQuota = denied;
        return denied;
      }
      if (!response.ok) return this.lastQuota ?? { exceeded: false };
      const body = (await response.json()) as {
        exceeded?: boolean;
        remaining?: number | null;
        killSwitchEnabled?: boolean;
        observeModeEnabled?: boolean;
      };
      const snapshot = {
        exceeded: Boolean(body.exceeded),
        remaining: body.remaining ?? null,
        killSwitchEnabled: Boolean(body.killSwitchEnabled),
        observeModeEnabled: Boolean(body.observeModeEnabled),
      };
      this.lastQuota = snapshot;
      return snapshot;
    } catch {
      return this.lastQuota ?? { exceeded: false };
    }
  }

  private async postReceipt(receipt: VerifiableExecutionReceipt): Promise<boolean> {
    if (!this.ingestEndpointUrl) return true;
    const existing = this.inflight.get(receipt.id);
    if (existing) return existing;
    const pending = this.sendReceipt(receipt).finally(() => {
      this.inflight.delete(receipt.id);
    });
    this.inflight.set(receipt.id, pending);
    return pending;
  }

  private async sendReceipt(receipt: VerifiableExecutionReceipt): Promise<boolean> {
    if (!this.ingestEndpointUrl) return true;
    try {
      const response = await fetch(this.ingestEndpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.apiKey,
          "x-sidecar-signature": receipt.sidecar_signature_b64,
        },
        body: JSON.stringify(receipt),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private enqueueReceipt(receipt: VerifiableExecutionReceipt): void {
    if (this.pendingReceipts.some((item) => item.id === receipt.id)) return;
    this.pendingReceipts.push(receipt);
    if (!this.fallbackPath) return;
    try {
      mkdirSync(dirname(this.fallbackPath), { recursive: true });
      appendFileSync(this.fallbackPath, `${JSON.stringify(receipt)}\n`, "utf8");
    } catch {
      // Disk fallback is best-effort.
    }
  }

  private restoreFallbackQueue(): void {
    if (!this.fallbackPath || !existsSync(this.fallbackPath)) return;
    try {
      const lines = readFileSync(this.fallbackPath, "utf8").split("\n").filter(Boolean);
      for (const line of lines) {
        const receipt = JSON.parse(line) as VerifiableExecutionReceipt;
        if (receipt?.id && !this.pendingReceipts.some((item) => item.id === receipt.id)) {
          this.pendingReceipts.push(receipt);
        }
      }
    } catch {
      // Ignore unreadable fallback files.
    }
  }

  private async flushPending(): Promise<void> {
    if (!this.ingestEndpointUrl || this.pendingReceipts.length === 0) return;
    const remaining: VerifiableExecutionReceipt[] = [];
    for (const receipt of this.pendingReceipts) {
      const sent = await this.postReceipt(receipt);
      if (!sent) remaining.push(receipt);
    }
    this.pendingReceipts.splice(0, this.pendingReceipts.length, ...remaining);
    if (this.fallbackPath) {
      try {
        writeFileSync(
          this.fallbackPath,
          remaining.map((receipt) => JSON.stringify(receipt)).join("\n") + (remaining.length ? "\n" : ""),
          "utf8",
        );
      } catch {
        // Disk fallback is best-effort.
      }
    }
  }
}

function resolveFallbackPath(fallback?: ReceiptFallback): string | undefined {
  if (!fallback) return ".halogate/unsent-receipts.jsonl";
  if (fallback === "memory") return undefined;
  if (fallback === "disk") return ".halogate/unsent-receipts.jsonl";
  return fallback.path;
}

async function loadSidecarBootstrap(
  apiKey: string,
  ingestEndpointUrl: string | undefined,
): Promise<SidecarBootstrap | null> {
  if (!ingestEndpointUrl) return null;
  try {
    const ingest = new URL(ingestEndpointUrl);
    const bootstrapUrl = `${ingest.origin}/api/v1/sidecar/bootstrap`;
    const response = await fetch(bootstrapUrl, {
      headers: { "x-api-key": apiKey },
    });
    if (!response.ok) return null;
    return (await response.json()) as SidecarBootstrap;
  } catch {
    return null;
  }
}

function rollWindow(state: WindowState, limits: Required<GuardLimits>, now: number): WindowState {
  const expired = state.windowExpiresAt !== null && state.windowExpiresAt.getTime() <= now;
  if (!state.windowExpiresAt || expired) {
    return {
      ...state,
      windowSpendUsd: 0,
      windowActions: 0,
      windowExpiresAt: new Date(now + limits.cumulativeWindowSeconds * 1000),
      recentCallTimestamps: state.recentCallTimestamps.filter((ts) => now - ts < 60_000),
    };
  }
  return {
    ...state,
    recentCallTimestamps: state.recentCallTimestamps.filter((ts) => now - ts < 60_000),
  };
}

function evaluateLayers(input: {
  mandate: HumanMandateToken;
  state: WindowState;
  toolName: string;
  paramsSha256: string;
  requestedUsd: number;
  moneyTool: boolean;
  undetermined: boolean;
  now: number;
  quotaExceeded: boolean;
  quotaCode?: string;
  killSwitchEnabled: boolean;
}): { decision: ReceiptDecision; code: string } {
  const { mandate, state, toolName, paramsSha256, requestedUsd, moneyTool, undetermined, now, quotaExceeded, quotaCode, killSwitchEnabled } = input;

  if (killSwitchEnabled) {
    return { decision: "DENY", code: "KILL_SWITCH_ACTIVE" };
  }
  if (Date.parse(mandate.expiresAt) <= now) {
    return { decision: "DENY", code: "MANDATE_EXPIRED" };
  }
  if (!verifyMandateSignature(mandate)) {
    return { decision: "DENY", code: "MANDATE_SIGNATURE_INVALID" };
  }
  if (mandate.allowedTools && mandate.allowedTools.length > 0 && !mandate.allowedTools.includes(toolName)) {
    return { decision: "DENY", code: "TOOL_NOT_ALLOWED" };
  }
  if (undetermined) {
    return { decision: "DENY", code: "AMOUNT_UNDETERMINED" };
  }
  if (requestedUsd > mandate.limits.perActionMaxUsd) {
    return { decision: "DENY", code: "PER_ACTION_MAX_USD_EXCEEDED" };
  }

  const identical =
    state.lastToolName === toolName && state.lastParamsSha256 === paramsSha256
      ? state.duplicateStreak + 1
      : 1;
  if (identical >= mandate.limits.maxIdenticalCallStreak) {
    return { decision: "LOOP_DETECTED_DENY", code: "IDENTICAL_CALL_LOOP_DETECTED" };
  }
  if (
    moneyTool &&
    state.lastAllowedToolName === toolName &&
    state.lastAllowedParamsSha256 === paramsSha256
  ) {
    return { decision: "DENY", code: "DUPLICATE_MONEY_CALL" };
  }
  if (quotaExceeded) {
    return { decision: "DENY", code: quotaCode || "MONTHLY_QUOTA_EXCEEDED" };
  }

  if (state.windowSpendUsd + requestedUsd > mandate.limits.cumulativeWindowMaxUsd) {
    return { decision: "STEP_UP_REQUIRED", code: "CUMULATIVE_DRIFT_LIMIT_EXCEEDED" };
  }
  if (state.windowActions + 1 > mandate.limits.maxActionsPerWindow) {
    return { decision: "STEP_UP_REQUIRED", code: "CUMULATIVE_DRIFT_LIMIT_EXCEEDED" };
  }
  const callsLastMinute = state.recentCallTimestamps.filter((ts) => now - ts < 60_000).length;
  if (callsLastMinute + 1 > mandate.limits.maxCallsPerMinute) {
    return { decision: "STEP_UP_REQUIRED", code: "VELOCITY_LIMIT_EXCEEDED" };
  }

  return { decision: "ALLOW", code: "WITHIN_MANDATE" };
}

function applyOutcome(
  state: WindowState,
  decision: { decision: ReceiptDecision; code: string },
  input: { toolName: string; paramsSha256: string; requestedUsd: number; moneyTool: boolean; now: number },
): WindowState {
  const identical =
    state.lastToolName === input.toolName && state.lastParamsSha256 === input.paramsSha256;
  const duplicateStreak = identical ? state.duplicateStreak + 1 : 1;
  const next: WindowState = {
    ...state,
    lastToolName: input.toolName,
    lastParamsSha256: input.paramsSha256,
    duplicateStreak,
    recentCallTimestamps: [...state.recentCallTimestamps, input.now],
  };

  if (decision.decision === "ALLOW") {
    next.windowSpendUsd = Number((state.windowSpendUsd + input.requestedUsd).toFixed(4));
    next.windowActions = state.windowActions + 1;
    if (input.moneyTool) {
      next.lastAllowedToolName = input.toolName;
      next.lastAllowedParamsSha256 = input.paramsSha256;
    }
  }

  return next;
}

export default HalogateGuard;
