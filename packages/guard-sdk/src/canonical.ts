import { createHash } from "node:crypto";

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortValue(value));
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortValue);
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    const sorted: Record<string, unknown> = {};
    for (const [key, nested] of entries) {
      sorted[key] = sortValue(nested);
    }
    return sorted;
  }
  return value;
}

export function sha256Hex(value: string | Buffer): string {
  return createHash("sha256").update(value).digest("hex");
}

export const GENESIS_RECEIPT_HASH = "0".repeat(64);

export const RECEIPT_DECISIONS = [
  "ALLOW",
  "DENY",
  "STEP_UP_REQUIRED",
  "LOOP_DETECTED_DENY",
] as const;

export type ReceiptDecision = (typeof RECEIPT_DECISIONS)[number];
