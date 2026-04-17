import { logger } from "../logger";

interface EnvVar {
  name: string;
  required: boolean;
  description: string;
}

const ENV_VARS: EnvVar[] = [
  // Database
  { name: "DATABASE_URL", required: true, description: "PostgreSQL connection string" },
  
  // Authentication
  { name: "AUTH0_DOMAIN", required: false, description: "Auth0 domain for OIDC" },
  { name: "AUTH0_CLIENT_SECRET", required: false, description: "Auth0 client secret" },
  
  // AWS Services
  { name: "AWS_ACCESS_KEY_ID", required: false, description: "AWS access key" },
  { name: "AWS_SECRET_ACCESS_KEY", required: false, description: "AWS secret key" },
  { name: "AWS_REGION", required: false, description: "AWS region" },
  
  // AI Services
  { name: "OPENAI_API_KEY", required: false, description: "OpenAI API key for AI features" },
  { name: "ANTHROPIC_API_KEY", required: true, description: "Anthropic API key for primary reasoning" },
  { name: "GOOGLE_PROJECT_ID", required: false, description: "Google Cloud Project ID for Vertex AI" },
  { name: "GOOGLE_LOCATION", required: false, description: "Google Cloud Project Location (default: us-central1)" },
  { name: "GOOGLE_PROJECT_NUMBER", required: false, description: "Google Cloud Project Number" },
  
  // Security
  { name: "FILE_ENCRYPTION_KEY", required: false, description: "File encryption key" },
  { name: "SESSION_SECRET", required: false, description: "Session secret key" },
  { name: "RIP_SECRET", required: true, description: "Regulatory Ingestion Pipeline secret key" },
  
  // E-Signature
  { name: "SIGNNOW_CLIENT_ID", required: false, description: "signNow client ID" },
  { name: "SIGNNOW_CLIENT_SECRET", required: false, description: "signNow client secret" },
  
  // Blockchain
  { name: "TESTNET_WALLET_PRIVATE_KEY", required: false, description: "Testnet wallet key" },
  
  // Monitoring
  { name: "SENTRY_DSN", required: false, description: "Sentry error tracking DSN" },
  { name: "REDIS_URL", required: false, description: "Redis connection URL" },
  
  // Stripe Connect
  { name: "STRIPE_SECRET_KEY", required: false, description: "Stripe Secret Key" },
  { name: "STRIPE_WEBHOOK_SECRET", required: false, description: "Stripe Webhook Secret" },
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
  
  if (missing.length > 0) {
    logger.error("Missing required environment variables", { missing });
  }
  
  if (warnings.length > 0) {
    logger.warn(`${warnings.length} optional environment variables not set`, { 
      count: warnings.length,
      variables: warnings.map(w => w.split(" - ")[0])
    });
  }
  
  if (missing.length === 0 && warnings.length === 0) {
    logger.info("All environment variables validated successfully");
  }
  
  return { valid: missing.length === 0, missing, warnings };
}
