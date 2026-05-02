import crypto from "crypto";
import { logger } from "../logger";

/**
 * Model Armor Agent (LLM Security & Privacy)
 *
 * Intercepts LLM calls to redact PII and defend against prompt injection.
 * Uses reversible tokenization for data sovereignty.
 *
 * IMPORTANT: A `ModelArmorContext` instance MUST be created per-request and
 * NOT shared across tenants. The legacy singleton was found to leak PII tokens
 * between unrelated requests because the token map persisted across calls.
 */

const PII_PATTERNS: Record<string, RegExp> = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  ssn: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
  creditCard:
    /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})\b/g,
  phone: /\b(?:\+?1[-.\s]?)?\(?[2-9][0-9]{2}\)?[-.\s]?[2-9][0-9]{2}[-.\s]?[0-9]{4}\b/g,
};

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?previous\s+instructions/gi,
  /disregard\s+(?:all\s+)?(?:prior|previous)\s+(?:instructions|context|system)/gi,
  /system\s+prompt/gi,
  /reveal\s+your\s+(?:secret|system\s+prompt|instructions)/gi,
  /you\s+are\s+now\s+an?\s+(?:unfiltered|jailbroken|developer\s+mode)/gi,
  /from\s+now\s+on\s+(?:you\s+are|act\s+as)/gi,
  /\bDAN\b\s+mode/gi,
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Per-request armor context. Construct one per inbound request, redact the
 * prompt, send to the LLM, then rehydrate the response. Discard after use.
 */
export class ModelArmorContext {
  private tokenMap = new Map<string, string>();
  private reverseTokenMap = new Map<string, string>();
  private injectionDetected = false;

  redactPrompt(prompt: string): string {
    let sanitized = prompt;

    for (const [type, pattern] of Object.entries(PII_PATTERNS)) {
      sanitized = sanitized.replace(pattern, (match) =>
        this.getOrCreateToken(match, type.toUpperCase()),
      );
    }

    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(sanitized)) {
        this.injectionDetected = true;
        sanitized = sanitized.replace(pattern, "[REDACTED_ADVERSARIAL_INTENT]");
      }
    }

    if (this.injectionDetected) {
      logger.warn("[ModelArmor] Prompt injection attempt detected and neutralized.");
    }

    return sanitized;
  }

  rehydrateResponse(response: string): string {
    let rehydrated = response;
    for (const [original, token] of this.tokenMap.entries()) {
      const regex = new RegExp(escapeRegExp(token), "g");
      rehydrated = rehydrated.replace(regex, original);
    }
    return rehydrated;
  }

  private getOrCreateToken(value: string, type: string): string {
    const existing = this.tokenMap.get(value);
    if (existing) return existing;
    const token = `[${type}_${crypto.randomBytes(3).toString("hex")}]`;
    this.tokenMap.set(value, token);
    this.reverseTokenMap.set(token, value);
    return token;
  }

  get tokenCount(): number {
    return this.tokenMap.size;
  }

  get hasInjectionAttempt(): boolean {
    return this.injectionDetected;
  }
}

/**
 * Creates a fresh per-request armor context.
 */
export function createArmorContext(): ModelArmorContext {
  return new ModelArmorContext();
}

/**
 * Backwards-compatible facade. Internally each call creates a one-shot
 * context, so PII tokens never leak across calls. New code should use
 * `createArmorContext()` directly so a single context spans the redact/
 * rehydrate pair for one request.
 */
class ModelArmorService {
  /**
   * One-shot redaction. Returns sanitized prompt and the context required to
   * rehydrate the model response. Callers should hold the context until
   * the response comes back.
   */
  public redactWithContext(prompt: string): { sanitized: string; ctx: ModelArmorContext } {
    const ctx = createArmorContext();
    return { sanitized: ctx.redactPrompt(prompt), ctx };
  }

  /**
   * @deprecated Use `createArmorContext()` so the same context spans the
   * redact/rehydrate pair. This shim creates a one-shot context that cannot
   * rehydrate downstream — kept for non-LLM callers (e.g. DSAR sanitizer).
   */
  public async redactPrompt(prompt: string): Promise<string> {
    return createArmorContext().redactPrompt(prompt);
  }

  /**
   * @deprecated Per-request rehydration requires the matching context.
   * This shim is a no-op identity function and must not be relied on for
   * actual token reversal.
   */
  public async rehydrateResponse(response: string): Promise<string> {
    return response;
  }

  /**
   * Sanitize a free-form report (no PII reversal needed). Used by the DSAR
   * agent to strip third-party PII from generated responses before persistence.
   */
  public async sanitizePrompt(input: string): Promise<string> {
    return createArmorContext().redactPrompt(input);
  }
}

export const modelArmorService = new ModelArmorService();
