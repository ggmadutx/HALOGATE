import crypto from "node:crypto";
import { logger } from "../logger";

/**
 * Model Armor Agent (LLM Security & Privacy)
 * 
 * Intercepts LLM calls to redact PII and defend against prompt injection.
 * Uses reversible tokenization for data sovereignty.
 */
class ModelArmorService {
  private tokenMap: Map<string, string> = new Map();
  private reverseTokenMap: Map<string, string> = new Map();

  /**
   * Sanitizes a prompt by redacting PII
   */
  public async redactPrompt(prompt: string): Promise<string> {
    logger.info("[ModelArmor] Sanitizing prompt for LLM egress...");
    
    let sanitized = prompt;

    // PII Patterns from piiDetectionService
    const patterns = {
      email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      ssn: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
      creditCard: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})\b/g,
      phone: /\b(?:\+?1[-.\s]?)?\(?[2-9][0-9]{2}\)?[-.\s]?[2-9][0-9]{2}[-.\s]?[0-9]{4}\b/g,
    };

    for (const [type, pattern] of Object.entries(patterns)) {
      sanitized = sanitized.replace(pattern, (match) => {
        return this.getOrCreateToken(match, type.toUpperCase());
      });
    }

    // Basic Prompt Injection Defense
    const injectionPatterns = [
      /ignore previous instructions/gi,
      /system prompt/gi,
      /reveal your secret/gi,
      /you are now an unfiltered/gi
    ];

    for (const pattern of injectionPatterns) {
      if (pattern.test(sanitized)) {
        logger.warn("[ModelArmor] Prompt injection attempt detected and neutralized.");
        sanitized = sanitized.replace(pattern, "[REDACTED_ADVERSARIAL_INTENT]");
      }
    }

    return sanitized;
  }

  /**
   * Re-hydrates a response by replacing tokens with original values
   */
  public async rehydrateResponse(response: string): Promise<string> {
    let rehydrated = response;
    
    for (const [token, original] of this.tokenMap.entries()) {
      // Use global regex replacement
      const regex = new RegExp(this.escapeRegExp(token), 'g');
      rehydrated = rehydrated.replace(regex, original);
    }

    return rehydrated;
  }

  private getOrCreateToken(value: string, type: string): string {
    if (this.tokenMap.has(value)) {
      return this.tokenMap.get(value)!;
    }

    const token = `[${type}_${crypto.randomBytes(3).toString('hex')}]`;
    this.tokenMap.set(value, token);
    this.reverseTokenMap.set(token, value);
    return token;
  }

  private escapeRegExp(string: string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Clears the session tokens (should be called per request context in production)
   */
  public clearTokens() {
    this.tokenMap.clear();
    this.reverseTokenMap.clear();
  }
}

export const modelArmorService = new ModelArmorService();
