/**
 * Centralized PII Masking Utility
 *
 * This module consolidates all PII (Personally Identifiable Information) detection
 * and masking patterns into a single shared utility. All other modules should
 * import from here instead of defining their own patterns.
 */

export interface PIIPattern {
  name: string;
  pattern: RegExp;
  replacement: string;
  severity: "low" | "medium" | "high" | "critical";
  category: "personal" | "financial" | "health" | "credential" | "blockchain" | "network";
}

export const PII_PATTERNS: PIIPattern[] = [
  // Personal Identifiers
  {
    name: "email",
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    replacement: "[EMAIL]",
    severity: "medium",
    category: "personal",
  },
  {
    name: "ssn_dashed",
    pattern: /\b\d{3}-\d{2}-\d{4}\b/g,
    replacement: "[SSN]",
    severity: "critical",
    category: "personal",
  },
  {
    name: "ssn_plain",
    pattern: /\b(?<!\d)\d{9}(?!\d)\b/g,
    replacement: "[SSN]",
    severity: "critical",
    category: "personal",
  },
  {
    name: "phone_us",
    pattern: /\b(?:\+1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b/g,
    replacement: "[PHONE]",
    severity: "medium",
    category: "personal",
  },
  {
    name: "phone_intl",
    pattern: /\b\+\d{1,3}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/g,
    replacement: "[PHONE_INTL]",
    severity: "medium",
    category: "personal",
  },
  {
    name: "date_of_birth",
    pattern: /\b(?:0[1-9]|1[0-2])[-/](?:0[1-9]|[12]\d|3[01])[-/](?:19|20)\d{2}\b/g,
    replacement: "[DOB]",
    severity: "medium",
    category: "personal",
  },
  {
    name: "passport",
    pattern: /\b[A-Z]{1,2}\d{6,9}\b/g,
    replacement: "[PASSPORT]",
    severity: "high",
    category: "personal",
  },
  {
    name: "drivers_license",
    pattern: /\b[A-Z]{1,2}\d{5,8}\b/g,
    replacement: "[DL]",
    severity: "high",
    category: "personal",
  },

  // Financial Data
  {
    name: "credit_card",
    pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    replacement: "[CC]",
    severity: "critical",
    category: "financial",
  },
  {
    name: "iban",
    pattern: /\b[A-Z]{2}\d{2}[A-Z0-9]{4}\d{7}(?:[A-Z0-9]?){0,16}\b/g,
    replacement: "[IBAN]",
    severity: "critical",
    category: "financial",
  },

  // Blockchain Addresses
  {
    name: "eth_address",
    pattern: /\b0x[a-fA-F0-9]{40}\b/g,
    replacement: "[ETH_ADDR]",
    severity: "high",
    category: "blockchain",
  },
  {
    name: "btc_address_legacy",
    pattern: /\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/g,
    replacement: "[BTC_ADDR]",
    severity: "high",
    category: "blockchain",
  },
  {
    name: "btc_address_bech32",
    pattern: /\bbc1[a-zA-HJ-NP-Z0-9]{25,87}\b/g,
    replacement: "[BTC_ADDR]",
    severity: "high",
    category: "blockchain",
  },
  {
    name: "solana_address",
    pattern: /\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g,
    replacement: "[SOLANA_ADDR]",
    severity: "high",
    category: "blockchain",
  },

  // Credentials & Secrets
  {
    name: "private_key_hex",
    pattern: /(?:0x)?[a-fA-F0-9]{64}/g,
    replacement: "[PRIVATE_KEY]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "aws_access_key",
    pattern: /(?:AKIA|ASIA)[A-Z0-9]{16}/g,
    replacement: "[AWS_KEY]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "jwt_token",
    pattern: /eyJ[A-Za-z0-9-_]+\.eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_.+/=]*/g,
    replacement: "[JWT]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "api_key_generic",
    pattern: /(?:sk|pk|api|key|token)[-_]?[a-zA-Z0-9]{20,}/gi,
    replacement: "[API_KEY]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "stripe_api_key",
    pattern: /\b(sk_live_|sk_test_|pk_live_|pk_test_)[a-zA-Z0-9]{20,}/g,
    replacement: "[STRIPE_KEY]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "bearer_token",
    pattern: /Bearer\s+[a-zA-Z0-9._-]+/g,
    replacement: "Bearer [TOKEN]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "password_field",
    pattern: /["']?password["']?\s*[:=]\s*["'][^"']*["']/gi,
    replacement: '"password": "[REDACTED]"',
    severity: "critical",
    category: "credential",
  },
  {
    name: "session_secret",
    pattern: /\b(session[_-]?secret|secret[_-]?key)[=:]\s*['"]?[a-zA-Z0-9_-]{16,}['"]?/gi,
    replacement: "[SECRET]",
    severity: "critical",
    category: "credential",
  },
  {
    name: "connection_string",
    pattern: /postgres(ql)?:\/\/[^:]+:[^@]+@[^\s]+/gi,
    replacement: "[DATABASE_URL]",
    severity: "critical",
    category: "credential",
  },

  // Network Identifiers
  {
    name: "ip_address_v4",
    pattern: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g,
    replacement: "[IP]",
    severity: "low",
    category: "network",
  },
  {
    name: "ip_address_v6",
    pattern: /\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b/g,
    replacement: "[IPV6]",
    severity: "low",
    category: "network",
  },

  // Healthcare & Professional Services PII (Veterinary, Medical, Legal, Accounting)
  // All patterns require contextual anchors to avoid false positives
  {
    name: "medicare_id",
    pattern:
      /\b(?:medicare|mbi)[-_\s]?(?:id|no|num|number)?[-_\s:]*[0-9][A-Z][A-Z0-9][0-9]-?[A-Z][A-Z0-9][0-9]-?[A-Z]{2}[0-9]{2}\b/gi,
    replacement: "[MEDICARE_ID]",
    severity: "critical",
    category: "health",
  },
  {
    name: "medicaid_id",
    pattern: /\b(?:medicaid)[-_\s]?(?:id|no|num|number)?[-_\s:]*[A-Z]{2}\d{7,11}\b/gi,
    replacement: "[MEDICAID_ID]",
    severity: "critical",
    category: "health",
  },
  {
    name: "dea_number",
    pattern: /\b(?:dea)[-_\s]?(?:no|num|number|license)?[-_\s:]*[A-Z]{2}\d{7}\b/gi,
    replacement: "[DEA_NUMBER]",
    severity: "high",
    category: "health",
  },
  {
    name: "npi_number",
    pattern: /\b(?:npi|provider)[-_\s]?(?:no|num|number|id)?[-_\s:]*\d{10}\b/gi,
    replacement: "[NPI]",
    severity: "high",
    category: "health",
  },
  {
    name: "insurance_policy",
    pattern:
      /\b(?:policy|member|subscriber|group|insurance)[-_\s]?(?:no|num|number|id)?[-_\s:]*[A-Z0-9]{6,15}\b/gi,
    replacement: "[INSURANCE_ID]",
    severity: "high",
    category: "health",
  },
  {
    name: "pet_microchip",
    pattern: /\b(?:chip|microchip)[-_\s]?(?:no|num|number|id)?[-_\s:]*\d{9,15}\b/gi,
    replacement: "[MICROCHIP_ID]",
    severity: "medium",
    category: "health",
  },
  {
    name: "client_account_number",
    pattern:
      /\b(?:client|patient)[-_\s]?(?:account|acct)?[-_\s]?(?:no|num|number|id)?[-_\s:]*[A-Z0-9]{4,12}\b/gi,
    replacement: "[CLIENT_ACCT]",
    severity: "medium",
    category: "personal",
  },
  {
    name: "case_number_legal",
    pattern: /\b(?:case|matter|docket)[-_\s]?(?:no|num|number|id)?[-_\s:]*[A-Z0-9-]{4,20}\b/gi,
    replacement: "[CASE_NUMBER]",
    severity: "medium",
    category: "personal",
  },
  {
    name: "tax_ein",
    pattern: /\b(?:ein|tax[-_\s]?id|employer[-_\s]?id)[-_\s:]*\d{2}-?\d{7}\b/gi,
    replacement: "[EIN]",
    severity: "high",
    category: "financial",
  },
  {
    name: "bank_routing",
    pattern: /\b(?:routing|aba|transit)[-_\s]?(?:no|num|number)?[-_\s:]*\d{9}\b/gi,
    replacement: "[ROUTING_NUM]",
    severity: "high",
    category: "financial",
  },
  {
    name: "bank_account",
    pattern:
      /\b(?:bank|checking|savings)?[-_\s]?(?:account|acct)[-_\s]?(?:no|num|number)?[-_\s:]*\d{8,17}\b/gi,
    replacement: "[BANK_ACCT]",
    severity: "critical",
    category: "financial",
  },
];

export const SENSITIVE_FIELD_NAMES = new Set([
  "password",
  "passwd",
  "pwd",
  "secret",
  "api_key",
  "apikey",
  "api-key",
  "access_token",
  "accesstoken",
  "access-token",
  "refresh_token",
  "auth_token",
  "authorization",
  "bearer",
  "credential",
  "private_key",
  "privatekey",
  "ssn",
  "social_security",
  "tax_id",
  "taxid",
  "credit_card",
  "creditcard",
  "cc_number",
  "cvv",
  "cvc",
  "expiry",
  "pin",
  "mnemonic",
  "seed_phrase",
  "recovery_phrase",
  "wallet_key",
  // Healthcare & Professional Services fields
  "medicare_id",
  "medicaid_id",
  "insurance_id",
  "policy_number",
  "member_id",
  "subscriber_id",
  "group_number",
  "dea_number",
  "npi",
  "medical_record",
  "patient_id",
  "client_id",
  "microchip",
  "pet_id",
  "case_number",
  "matter_id",
  "docket_number",
  "ein",
  "routing_number",
  "bank_account",
  "account_number",
  "grief_notes",
  "clinical_notes",
  "diagnosis",
  "treatment_notes",
]);

export const PII_FIELD_NAMES = [
  "email",
  "ssn",
  "socialSecurityNumber",
  "dateOfBirth",
  "dob",
  "phoneNumber",
  "phone",
  "address",
  "creditCard",
  "passport",
  "driverLicense",
  "walletAddress",
  "privateKey",
  "password",
  "pin",
];

/**
 * Mask PII patterns in a string
 */
export function maskPii(text: string): string {
  let result = text;
  for (const { pattern, replacement } of PII_PATTERNS) {
    pattern.lastIndex = 0;
    result = result.replace(pattern, replacement);
  }
  return result;
}

/**
 * Check if a string contains potential PII
 */
export function containsPii(text: string): boolean {
  for (const { pattern } of PII_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) {
      pattern.lastIndex = 0;
      return true;
    }
  }
  return false;
}

/**
 * Detect which PII types are present in a string
 */
export function detectPiiTypes(text: string): string[] {
  const types: string[] = [];
  for (const { name, pattern } of PII_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) {
      types.push(name);
    }
  }
  return types;
}

/**
 * Get the highest severity level from detected patterns
 */
export function getSeverityLevel(patternNames: string[]): "low" | "medium" | "high" | "critical" {
  const severityOrder = ["low", "medium", "high", "critical"];
  let maxSeverity = 0;

  for (const name of patternNames) {
    const pattern = PII_PATTERNS.find((p) => p.name === name);
    if (pattern) {
      const index = severityOrder.indexOf(pattern.severity);
      maxSeverity = Math.max(maxSeverity, index);
    }
  }

  return severityOrder[maxSeverity] as "low" | "medium" | "high" | "critical";
}

/**
 * Deep mask PII in an object (recursive)
 */
export function maskPiiInObject<T extends Record<string, unknown>>(obj: T, depth: number = 0): T {
  if (depth > 20) return obj;

  const result = { ...obj };

  for (const key of Object.keys(result)) {
    const lowerKey = key.toLowerCase();

    if (SENSITIVE_FIELD_NAMES.has(lowerKey) || SENSITIVE_FIELD_NAMES.has(key)) {
      (result as Record<string, unknown>)[key] = "[REDACTED]";
      continue;
    }

    const value = result[key];

    if (typeof value === "string") {
      (result as Record<string, unknown>)[key] = maskPii(value);
    } else if (Array.isArray(value)) {
      (result as Record<string, unknown>)[key] = value.map((item) => {
        if (typeof item === "string") return maskPii(item);
        if (typeof item === "object" && item !== null) {
          return maskPiiInObject(item as Record<string, unknown>, depth + 1);
        }
        return item;
      });
    } else if (typeof value === "object" && value !== null) {
      (result as Record<string, unknown>)[key] = maskPiiInObject(
        value as Record<string, unknown>,
        depth + 1,
      );
    }
  }

  return result;
}

/**
 * Check if an object contains PII by checking field names
 */
export function checkObjectForPii(obj: unknown, depth: number = 0): boolean {
  if (depth > 10) return false;

  if (typeof obj !== "object" || obj === null) {
    return false;
  }

  for (const key of Object.keys(obj as Record<string, unknown>)) {
    if (PII_FIELD_NAMES.some((pii) => key.toLowerCase().includes(pii.toLowerCase()))) {
      return true;
    }
    const value = (obj as Record<string, unknown>)[key];
    if (typeof value === "object" && checkObjectForPii(value, depth + 1)) {
      return true;
    }
  }

  return false;
}

/**
 * Sanitize an Error object for logging
 */
export function sanitizeError(error: unknown): { message: string; stack?: string; name?: string } {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: maskPii(error.message),
      stack: error.stack ? maskPii(error.stack) : undefined,
    };
  }

  if (typeof error === "string") {
    return { message: maskPii(error) };
  }

  if (typeof error === "object" && error !== null) {
    return { message: maskPii(JSON.stringify(maskPiiInObject(error as Record<string, unknown>))) };
  }

  return { message: String(error) };
}

/**
 * Validate that data contains no PII leakage
 */
export function validateNoLeakage(data: unknown): { safe: boolean; issues: string[] } {
  const issues: string[] = [];
  const stringData = typeof data === "string" ? data : JSON.stringify(data);

  for (const { name, pattern, severity } of PII_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(stringData)) {
      issues.push(`Detected ${name} (${severity} severity)`);
    }
  }

  return {
    safe: issues.length === 0,
    issues,
  };
}
