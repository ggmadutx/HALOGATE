import { logger } from "../logger";

interface EnvVar {
  name: string;
  required: boolean;
  description: string;
}

const ENV_VARS: EnvVar[] = [
  // Database
  { name: "DATABASE_URL", required: true, description: "PostgreSQL connection string" },

  // Application
  {
    name: "APP_URL",
    required: false,
    description: "Public base URL (required in production for SAML, email links)",
  },
  { name: "FRONTEND_URL", required: false, description: "Frontend origin for CORS allowlist" },
  {
    name: "NODE_ENV",
    required: false,
    description: "Runtime environment (development | staging | production)",
  },

  // Authentication
  { name: "AUTH0_DOMAIN", required: false, description: "Auth0 domain for OIDC" },
  { name: "AUTH0_CLIENT_SECRET", required: false, description: "Auth0 client secret" },

  // AWS Services
  { name: "AWS_ACCESS_KEY_ID", required: false, description: "AWS access key ID" },
  { name: "AWS_SECRET_ACCESS_KEY", required: false, description: "AWS secret access key" },
  { name: "AWS_REGION", required: false, description: "AWS region" },
  { name: "AWS_ACCOUNT_ID", required: false, description: "AWS account ID" },
  {
    name: "AWS_KMS_KEY_ID",
    required: false,
    description: "AWS KMS key ID for envelope encryption",
  },
  {
    name: "AWS_S3_BUCKET",
    required: false,
    description: "S3 bucket for evidence/document storage",
  },
  {
    name: "AWS_ROLE_ARN",
    required: false,
    description: "AWS IAM role ARN for cross-account access",
  },
  {
    name: "AWS_SES_CONFIGURATION_SET",
    required: false,
    description: "SES configuration set for email tracking",
  },
  {
    name: "AWS_MARKETPLACE_PRODUCT_CODE",
    required: false,
    description: "AWS Marketplace product code",
  },
  {
    name: "ANCHORING_SECRETS_ARN",
    required: false,
    description: "ARN of Secrets Manager secret for anchoring keys",
  },
  {
    name: "ANCHORING_SECRETS_NAME",
    required: false,
    description: "Name of Secrets Manager secret for anchoring keys",
  },

  // AI Services
  {
    name: "ANTHROPIC_API_KEY",
    required: true,
    description: "Anthropic API key for primary reasoning",
  },
  { name: "OPENAI_API_KEY", required: false, description: "OpenAI API key for AI features" },
  { name: "GEMINI_API_KEY", required: false, description: "Google Gemini API key" },
  {
    name: "GOOGLE_PROJECT_ID",
    required: false,
    description: "Google Cloud Project ID for Vertex AI",
  },
  {
    name: "GOOGLE_LOCATION",
    required: false,
    description: "Google Cloud region (default: us-central1)",
  },
  { name: "GOOGLE_PROJECT_NUMBER", required: false, description: "Google Cloud Project Number" },
  {
    name: "AI_INTEGRATIONS_ANTHROPIC_API_KEY",
    required: false,
    description: "Anthropic key for integration AI calls",
  },
  {
    name: "AI_INTEGRATIONS_OPENAI_API_KEY",
    required: false,
    description: "OpenAI key for integration AI calls",
  },

  // Security
  {
    name: "FILE_ENCRYPTION_KEY",
    required: true,
    description:
      "HMAC key for governance signoff signatures and file-at-rest encryption (>=32 chars, NOT 'default-signing-key')",
  },
  { name: "SESSION_SECRET", required: true, description: "Session signing secret (>=32 chars)" },
  {
    name: "RIP_SECRET",
    required: true,
    description: "Regulatory Ingestion Pipeline server-to-server secret (>=32 chars)",
  },
  {
    name: "EVENT_BUS_SECRET",
    required: true,
    description: "HMAC key for cross-border compliance signals (>=32 chars)",
  },

  // Blockchain — Bitcoin
  {
    name: "BTC_WALLET_WIF",
    required: false,
    description: "Bitcoin wallet WIF private key for anchoring (high-value secret)",
  },
  {
    name: "BTC_KMS_KEY_ID",
    required: false,
    description: "AWS KMS key ID protecting the BTC anchoring key",
  },
  { name: "BTC_NETWORK", required: false, description: "Bitcoin network (mainnet | testnet)" },

  // Blockchain — EVM
  {
    name: "ETH_ANCHOR_PRIVATE_KEY",
    required: false,
    description: "EVM private key for on-chain attestation (high-value secret)",
  },
  {
    name: "ETH_ANCHOR_RPC_URL",
    required: false,
    description: "EVM RPC endpoint for anchoring transactions",
  },
  { name: "TESTNET_WALLET_PRIVATE_KEY", required: false, description: "Testnet EVM wallet key" },

  // KYC
  { name: "ONFIDO_API_KEY", required: false, description: "Onfido API key for KYC verification" },
  { name: "ONFIDO_API_URL", required: false, description: "Onfido API base URL" },
  { name: "JUMIO_API_KEY", required: false, description: "Jumio API key for KYC verification" },
  { name: "JUMIO_API_URL", required: false, description: "Jumio API base URL" },

  // E-Signature (signNow)
  { name: "SIGNNOW_CLIENT_ID", required: false, description: "signNow OAuth2 client ID" },
  { name: "SIGNNOW_CLIENT_SECRET", required: false, description: "signNow OAuth2 client secret" },
  { name: "SIGNNOW_USERNAME", required: false, description: "signNow account username (email)" },
  { name: "SIGNNOW_PASSWORD", required: false, description: "signNow account password" },
  {
    name: "SIGNNOW_API_URL",
    required: false,
    description: "signNow API base URL (default: api-eval.signnow.com)",
  },

  // Monitoring & Alerting
  { name: "SENTRY_DSN", required: false, description: "Sentry DSN for error tracking" },
  { name: "REDIS_URL", required: false, description: "Redis connection URL for caching" },
  {
    name: "PAGERDUTY_AI_QUALITY_KEY",
    required: false,
    description: "PagerDuty routing key for AI quality alerts",
  },
  {
    name: "PAGERDUTY_ROUTING_KEY",
    required: false,
    description: "PagerDuty routing key for critical infrastructure alerts",
  },
  {
    name: "SLACK_WEBHOOK_URL",
    required: false,
    description: "Slack webhook for operational alerts",
  },

  // Payments
  {
    name: "STRIPE_SECRET_KEY",
    required: false,
    description: "Stripe secret key (required to accept payments)",
  },
  { name: "STRIPE_WEBHOOK_SECRET", required: false, description: "Stripe webhook signing secret" },

  // Staging gate
  {
    name: "STAGING_VERIFIED",
    required: false,
    description: "Set to 'true' to clear the staging-deployed policy gate for production deploys",
  },

  // SETA (Socio-Economic Telemetry Agent) — optional overrides; World Bank + open.er-api are used by default
  {
    name: "SETA_CACHE_TTL_SECONDS",
    required: false,
    description: "SETA signal cache TTL in seconds (default: 3600)",
  },
  {
    name: "WORLD_BANK_API_BASE",
    required: false,
    description: "Override World Bank API base URL for SETA inflation data",
  },
  {
    name: "EXCHANGE_RATE_API_BASE",
    required: false,
    description:
      "Override exchange rate API base URL for SETA currency data (default: open.er-api.com)",
  },
];

export function validateEnvironment(): { valid: boolean; missing: string[]; warnings: string[] } {
  const missing: string[] = [];
  const warnings: string[] = [];

  for (const envVar of ENV_VARS) {
    const value = process.env[envVar.name];
    if (!value || value.trim() === "") {
      if (envVar.required) {
        missing.push(`${envVar.name} - ${envVar.description}`);
      } else {
        warnings.push(`${envVar.name} - ${envVar.description}`);
      }
    }
  }

  // Custom strength checks for HIGH-VALUE security secrets.
  // These protect: governance_signoffs HMAC chain, session integrity,
  // and server-to-server pipeline auth (regulatory ingestion).
  const KNOWN_DEFAULTS = new Set([
    "default-signing-key",
    "halogate-fallback-secret-for-dev-only",
    "halogate-auditor-token-secret",
    "change-me",
    "secret",
    "dev-secret",
  ]);
  const checkSecretStrength = (name: string, minLen = 32) => {
    const v = process.env[name];
    if (!v) return; // missing-required already handled above
    const isDefault = KNOWN_DEFAULTS.has(v);
    if (isDefault || v.length < minLen) {
      missing.push(
        `${name} - present but weak (length=${v.length}, default=${isDefault}). Must be >=${minLen} chars and not a known fallback. Rotate via Replit Secrets.`,
      );
    }
  };
  checkSecretStrength("FILE_ENCRYPTION_KEY");
  checkSecretStrength("SESSION_SECRET");
  checkSecretStrength("RIP_SECRET");
  checkSecretStrength("EVENT_BUS_SECRET");

  // Hard guard: DEV_AUTH_BYPASS may only be enabled in development.
  // Setting it in staging/production is a critical misconfiguration —
  // it would let any request impersonate any user.
  if (process.env.DEV_AUTH_BYPASS === "true" && process.env.NODE_ENV !== "development") {
    missing.push(
      `DEV_AUTH_BYPASS - enabled in NODE_ENV=${process.env.NODE_ENV || "(unset)"}. This flag may ONLY be set when NODE_ENV='development'. Unset it immediately.`,
    );
  }

  if (missing.length > 0) {
    logger.error("Missing required environment variables", { missing });
  }

  if (warnings.length > 0) {
    logger.warn(`${warnings.length} optional environment variables not set`, {
      count: warnings.length,
      variables: warnings.map((w) => w.split(" - ")[0]),
    });
  }

  if (missing.length === 0 && warnings.length === 0) {
    logger.info("All environment variables validated successfully");
  }

  return { valid: missing.length === 0, missing, warnings };
}
