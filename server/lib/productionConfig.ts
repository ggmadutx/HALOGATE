import { logger } from "../logger";

const SENSITIVE_KEYS = [
  "DATABASE_URL",
  "PGPASSWORD",
  "SESSION_SECRET",
  "FILE_ENCRYPTION_KEY",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ACCESS_KEY_ID",
  "REDIS_URL",
  "TESTNET_WALLET_PRIVATE_KEY",
  "OPENAI_API_KEY",
  "ANTHROPIC_API_KEY",
  "SIGNNOW_CLIENT_SECRET",
  "AUTH0_CLIENT_SECRET",
  "SENTRY_DSN",
];

interface ConfigVar {
  name: string;
  category: string;
  required: boolean;
  validate?: (value: string) => boolean;
  formatHint?: string;
}

const AWS_REGIONS = [
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "us-west-2",
  "af-south-1",
  "ap-east-1",
  "ap-south-1",
  "ap-south-2",
  "ap-southeast-1",
  "ap-southeast-2",
  "ap-southeast-3",
  "ap-southeast-4",
  "ap-northeast-1",
  "ap-northeast-2",
  "ap-northeast-3",
  "ca-central-1",
  "ca-west-1",
  "eu-central-1",
  "eu-central-2",
  "eu-west-1",
  "eu-west-2",
  "eu-west-3",
  "eu-south-1",
  "eu-south-2",
  "eu-north-1",
  "il-central-1",
  "me-south-1",
  "me-central-1",
  "sa-east-1",
];

const CONFIG_VARS: ConfigVar[] = [
  { name: "DATABASE_URL", category: "Core", required: true },
  { name: "SESSION_SECRET", category: "Core", required: true },
  { name: "REDIS_URL", category: "Core", required: false },

  { name: "AWS_ACCESS_KEY_ID", category: "AWS", required: true },
  { name: "AWS_SECRET_ACCESS_KEY", category: "AWS", required: true },
  {
    name: "AWS_REGION",
    category: "AWS",
    required: true,
    validate: (value: string) => AWS_REGIONS.includes(value) || /^[a-z]{2}-[a-z]+-\d+$/.test(value),
    formatHint: "Must be a valid AWS region (e.g., us-east-1)",
  },

  // NOTE: FILE_ENCRYPTION_KEY should be moved from environment variables to the Replit Secrets tab
  {
    name: "FILE_ENCRYPTION_KEY",
    category: "Encryption",
    required: true,
    validate: (value: string) => /^[0-9a-fA-F]{64}$/.test(value),
    formatHint: "Must be a 64-character hex string",
  },

  { name: "SENTRY_DSN", category: "Optional", required: false },
  { name: "APP_URL", category: "Optional", required: false },
  { name: "SIGNNOW_CLIENT_ID", category: "Optional", required: false },
  { name: "SIGNNOW_CLIENT_SECRET", category: "Optional", required: false },
  { name: "TESTNET_WALLET_PRIVATE_KEY", category: "Optional", required: false },
];

function maskValue(key: string, value: string | undefined): string {
  if (!value) {
    return "(not set)";
  }
  if (value.length <= 4) {
    return "****" + " (set)";
  }
  return "****" + value.slice(-4) + " (set)";
}

export function validateProductionConfig(): void {
  const isProduction = process.env.NODE_ENV === "production";
  const missing: string[] = [];
  const invalid: { name: string; hint: string }[] = [];

  logger.info("[ConfigValidator] Validating configuration...");

  const categories = new Map<string, ConfigVar[]>();
  for (const configVar of CONFIG_VARS) {
    if (!categories.has(configVar.category)) {
      categories.set(configVar.category, []);
    }
    categories.get(configVar.category)!.push(configVar);
  }

  for (const [category, vars] of Array.from(categories.entries())) {
    for (const configVar of vars) {
      const value = process.env[configVar.name];
      const masked = maskValue(configVar.name, value);
      const status = value ? "present" : "MISSING";

      logger.info(`[ConfigValidator] [${category}] ${configVar.name}: ${masked}`);

      if (configVar.required && (!value || value.trim() === "")) {
        missing.push(configVar.name);
        continue;
      }

      if (value && configVar.validate && !configVar.validate(value)) {
        invalid.push({ name: configVar.name, hint: configVar.formatHint || "Invalid format" });
      }
    }
  }

  if (invalid.length > 0) {
    for (const { name, hint } of invalid) {
      const msg = `[ConfigValidator] Invalid format for ${name}: ${hint}`;
      if (isProduction) {
        logger.error(msg);
      } else {
        logger.warn(msg);
      }
    }
  }

  if (missing.length > 0) {
    const errorMsg = `Missing required environment variables: ${missing.join(", ")}`;
    if (isProduction) {
      logger.error(`[ConfigValidator] FATAL: ${errorMsg}`);
      throw new Error(`[ConfigValidator] ${errorMsg}`);
    } else {
      logger.warn(`[ConfigValidator] ${errorMsg} (non-fatal in development)`);
    }
  }

  if (invalid.length > 0 && isProduction) {
    const errorMsg = `Invalid environment variables: ${invalid.map((i) => i.name).join(", ")}`;
    throw new Error(`[ConfigValidator] ${errorMsg}`);
  }

  logger.info("[ConfigValidator] Configuration validation complete");
}

export function getConfigSummary(): Record<string, { status: string; category: string }> {
  const summary: Record<string, { status: string; category: string }> = {};

  for (const configVar of CONFIG_VARS) {
    const value = process.env[configVar.name];
    let status = "missing";

    if (value && value.trim() !== "") {
      if (configVar.validate) {
        status = configVar.validate(value) ? "valid" : "invalid_format";
      } else {
        status = "set";
      }
    }

    summary[configVar.name] = { status, category: configVar.category };
  }

  return summary;
}

export function sanitizeForLogging(obj: Record<string, any>): Record<string, any> {
  const sensitivePatterns = SENSITIVE_KEYS.map((key) => key.toLowerCase());

  function redact(input: any, currentKey?: string): any {
    if (currentKey) {
      const lowerKey = currentKey.toLowerCase();
      for (const pattern of sensitivePatterns) {
        if (lowerKey.includes(pattern.toLowerCase()) || pattern.toLowerCase().includes(lowerKey)) {
          return "[REDACTED]";
        }
      }
      if (
        lowerKey.includes("secret") ||
        lowerKey.includes("password") ||
        lowerKey.includes("token") ||
        lowerKey.includes("key") ||
        lowerKey.includes("credential") ||
        lowerKey.includes("auth")
      ) {
        return "[REDACTED]";
      }
    }

    if (Array.isArray(input)) {
      return input.map((item) => redact(item));
    }

    if (input !== null && typeof input === "object") {
      const result: Record<string, any> = {};
      for (const [key, value] of Object.entries(input)) {
        result[key] = redact(value, key);
      }
      return result;
    }

    return input;
  }

  return redact(obj) as Record<string, any>;
}
