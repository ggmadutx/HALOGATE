export type PlayDecision = "ALLOW" | "DENY" | "STEP_UP_REQUIRED" | "LOOP_DETECTED_DENY";

export interface PlayLimits {
  perActionMaxUsd: number;
  cumulativeWindowMaxUsd: number;
  maxIdenticalCallStreak: number;
}

export interface PlayReceipt {
  id: string;
  toolName: string;
  requestedUsd: number | null;
  decision: PlayDecision;
  reason: string;
  hash: string;
}

export interface PlayState {
  spentUsd: number;
  lastCallKey: string;
  identicalStreak: number;
  receipts: PlayReceipt[];
}

export const PLAYGROUND_LIMITS: PlayLimits = {
  perActionMaxUsd: 250,
  cumulativeWindowMaxUsd: 1000,
  maxIdenticalCallStreak: 3,
};

export function emptyPlayState(): PlayState {
  return { spentUsd: 0, lastCallKey: "", identicalStreak: 0, receipts: [] };
}

function fingerprint(toolName: string, params: Record<string, unknown>): string {
  return `${toolName}:${JSON.stringify(params)}`;
}

function shortHash(seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function runPlaygroundCall(
  state: PlayState,
  input: { toolName: string; params: Record<string, unknown> },
  limits: PlayLimits = PLAYGROUND_LIMITS,
): PlayState {
  const amount = typeof input.params.amountUsd === "number" && Number.isFinite(input.params.amountUsd)
    ? input.params.amountUsd
    : null;
  const callKey = fingerprint(input.toolName, input.params);
  const identicalStreak = callKey === state.lastCallKey ? state.identicalStreak + 1 : 1;

  let decision: PlayDecision = "ALLOW";
  let reason = "Inside the mandate. The refund can run.";

  if (identicalStreak > limits.maxIdenticalCallStreak) {
    decision = "LOOP_DETECTED_DENY";
    reason = `Identical call repeated ${identicalStreak} times. Loop stopped.`;
  } else if (amount === null) {
    decision = "DENY";
    reason = "Amount missing from the payload. Fail closed.";
  } else if (amount > limits.perActionMaxUsd) {
    decision = "DENY";
    reason = `$${amount.toFixed(2)} is over the $${limits.perActionMaxUsd} per-action cap.`;
  } else if (state.spentUsd + amount > limits.cumulativeWindowMaxUsd) {
    decision = "STEP_UP_REQUIRED";
    reason = `Window would pass $${limits.cumulativeWindowMaxUsd}. A human must approve.`;
  }

  const executedAt = new Date().toISOString();
  const receipt: PlayReceipt = {
    id: `${executedAt}-${state.receipts.length}`,
    toolName: input.toolName,
    requestedUsd: amount,
    decision,
    reason,
    hash: shortHash(`${executedAt}:${callKey}:${decision}:${state.receipts.length}`),
  };

  return {
    spentUsd: decision === "ALLOW" && amount !== null ? state.spentUsd + amount : state.spentUsd,
    lastCallKey: callKey,
    identicalStreak,
    receipts: [receipt, ...state.receipts].slice(0, 8),
  };
}
