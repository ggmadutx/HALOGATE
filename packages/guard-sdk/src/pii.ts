const EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const STRIPE_KEY = /\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]+\b/g;
const CARD = /\b(?:\d[ -]*?){13,19}\b/g;

export function maskReceiptText(value: string): string {
  return value.replace(EMAIL, "[EMAIL]").replace(STRIPE_KEY, "[STRIPE_KEY]").replace(CARD, "[CARD]");
}

export function maskReceiptValue(value: unknown, depth = 0): unknown {
  if (depth > 8) return value;
  if (typeof value === "string") return maskReceiptText(value);
  if (Array.isArray(value)) return value.map((item) => maskReceiptValue(item, depth + 1));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      out[key] = maskReceiptValue(nested, depth + 1);
    }
    return out;
  }
  return value;
}
