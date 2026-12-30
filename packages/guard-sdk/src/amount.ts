const MONEY_TOOL =
  /(refund|payout|transfer|charge|payment|withdraw|disburse|remit|stripe\.|wallet\.|treasury\.)/i;

const DOLLAR_KEYS = [
  "amountUsd",
  "amount_usd",
  "usd",
  "requestedUsd",
  "valueUsd",
  "value_usd",
];

const CENT_KEYS = ["amountCents", "amount_cents", "cents"];

export interface ExtractedAmount {
  moneyTool: boolean;
  usd: number | null;
  source: string | null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function readPath(params: unknown, key: string): unknown {
  if (!params || typeof params !== "object") return undefined;
  const record = params as Record<string, unknown>;
  if (key in record) return record[key];
  if (record.arguments && typeof record.arguments === "object") {
    return (record.arguments as Record<string, unknown>)[key];
  }
  if (record.input && typeof record.input === "object") {
    return (record.input as Record<string, unknown>)[key];
  }
  return undefined;
}

export function isMoneyTool(toolName: string): boolean {
  return MONEY_TOOL.test(toolName);
}

export function extractUsdFromPayload(toolName: string, params: unknown): ExtractedAmount {
  const moneyTool = isMoneyTool(toolName);
  for (const key of DOLLAR_KEYS) {
    const value = asNumber(readPath(params, key));
    if (value !== null) {
      return { moneyTool, usd: Number(value.toFixed(4)), source: key };
    }
  }
  for (const key of CENT_KEYS) {
    const value = asNumber(readPath(params, key));
    if (value !== null) {
      return { moneyTool, usd: Number((value / 100).toFixed(4)), source: key };
    }
  }
  const amount = asNumber(readPath(params, "amount"));
  if (amount !== null) {
    const stripeLike = /stripe/i.test(toolName) || /stripe/i.test(JSON.stringify(params ?? {}));
    const usd = stripeLike && Number.isInteger(amount) ? amount / 100 : amount;
    return { moneyTool, usd: Number(usd.toFixed(4)), source: stripeLike ? "amount_cents" : "amount" };
  }
  return { moneyTool, usd: null, source: null };
}

export function resolveGuardedUsd(input: {
  toolName: string;
  params: unknown;
  requestedUsd?: number;
}): { usd: number; moneyTool: boolean; source: string; undetermined: boolean } {
  const extracted = extractUsdFromPayload(input.toolName, input.params);
  if (extracted.usd !== null) {
    return { usd: extracted.usd, moneyTool: extracted.moneyTool, source: extracted.source ?? "payload", undetermined: false };
  }
  if (extracted.moneyTool) {
    return { usd: 0, moneyTool: true, source: "missing", undetermined: true };
  }
  const claimed = asNumber(input.requestedUsd);
  return {
    usd: claimed ?? 0,
    moneyTool: false,
    source: claimed === null ? "none" : "requestedUsd",
    undetermined: false,
  };
}
