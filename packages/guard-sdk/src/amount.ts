const MONEY_TOOL =
  /(refund|payout|transfer|charge|payment|withdraw|disburse|remit|stripe|wallet\.|treasury\.|payment[_-]?intent|invoice|checkout|send[_-]?money|convert[_-]?currency|transfer[_-]?money)/i;

const STRIPE_AMOUNT_TOOL =
  /(stripe|refund|charge|payout|payment[_-]?intent|invoice|checkout|send[_-]?money|convert[_-]?currency|transfer[_-]?money)/i;

const STRIPE_OBJECTS = new Set([
  "charge",
  "refund",
  "payout",
  "payment_intent",
  "invoice",
  "checkout.session",
  "balance_transaction",
  "transfer",
  "application_fee",
]);

const DOLLAR_KEYS = [
  "amountUsd",
  "amount_usd",
  "usd",
  "requestedUsd",
  "valueUsd",
  "value_usd",
];

const CENT_KEYS = ["amountCents", "amount_cents", "cents", "unit_amount", "unitAmount"];

const ZERO_DECIMAL_SKIP = new Set(["jpy", "krw"]);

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

function collectRecords(value: unknown, depth = 0, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (!value || typeof value !== "object" || depth > 5) return out;
  if (Array.isArray(value)) {
    for (const item of value) collectRecords(item, depth + 1, out);
    return out;
  }
  const record = value as Record<string, unknown>;
  out.push(record);
  for (const nested of Object.values(record)) collectRecords(nested, depth + 1, out);
  return out;
}

function currencyOf(record: Record<string, unknown>): string | null {
  const raw = record.currency ?? record.Currency;
  if (typeof raw === "string" && raw.trim()) return raw.trim().toLowerCase();
  return null;
}

function stripeLike(toolName: string, records: Record<string, unknown>[]): boolean {
  if (STRIPE_AMOUNT_TOOL.test(toolName)) return true;
  return records.some((record) => {
    const objectType = typeof record.object === "string" ? record.object.toLowerCase() : "";
    return STRIPE_OBJECTS.has(objectType) || currencyOf(record) !== null;
  });
}

function centsToUsd(cents: number, currency: string | null): number | null {
  if (currency && ZERO_DECIMAL_SKIP.has(currency)) return null;
  if (currency && currency !== "usd") return null;
  return Number((cents / 100).toFixed(4));
}

export function isMoneyTool(toolName: string): boolean {
  return MONEY_TOOL.test(toolName);
}

export function extractUsdFromPayload(toolName: string, params: unknown): ExtractedAmount {
  const moneyTool = isMoneyTool(toolName);
  const records = collectRecords(params);
  const stripe = stripeLike(toolName, records);

  for (const record of records) {
    for (const key of DOLLAR_KEYS) {
      const value = asNumber(record[key]);
      if (value !== null) {
        return { moneyTool, usd: Number(value.toFixed(4)), source: key };
      }
    }
  }

  for (const record of records) {
    const currency = currencyOf(record);
    for (const key of CENT_KEYS) {
      const value = asNumber(record[key]);
      if (value === null) continue;
      const usd = centsToUsd(value, currency);
      if (usd !== null) return { moneyTool, usd, source: key };
    }
  }

  for (const record of records) {
    const currency = currencyOf(record);
    const minorValue = asNumber(record.value);
    if (minorValue !== null && currency) {
      const usd = centsToUsd(minorValue, currency);
      if (usd !== null) return { moneyTool, usd, source: "amount_value" };
      continue;
    }
    const amount = asNumber(record.amount);
    if (amount === null) continue;
    if (stripe && Number.isInteger(amount)) {
      const usd = centsToUsd(amount, currency);
      if (usd !== null) return { moneyTool, usd, source: "amount_cents" };
      continue;
    }
    if (currency && currency !== "usd") continue;
    return { moneyTool, usd: Number(amount.toFixed(4)), source: "amount" };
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
