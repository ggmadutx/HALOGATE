/**
 * Anchoring Secrets Service
 *
 * Loads Bitcoin and EVM anchoring private keys from AWS Secrets Manager
 * at startup, falling back to plain environment variables when Secrets
 * Manager is not configured.
 *
 * Priority order:
 *   1. AWS Secrets Manager (when ANCHORING_SECRETS_ARN or ANCHORING_SECRETS_NAME is set)
 *   2. Plain environment variables (BTC_WALLET_WIF, ETH_ANCHOR_PRIVATE_KEY)
 *
 * Expected Secrets Manager secret format (JSON string):
 *   {
 *     "BTC_WALLET_WIF": "c...",
 *     "ETH_ANCHOR_PRIVATE_KEY": "abcdef...",
 *     "ETH_ANCHOR_RPC_URL": "https://...",       // optional — can stay in env
 *     "PAGERDUTY_ROUTING_KEY": "..."             // optional
 *   }
 *
 * Env vars:
 *   ANCHORING_SECRETS_ARN    Full ARN of the secret (takes precedence)
 *   ANCHORING_SECRETS_NAME   Secret name (used if ARN not set)
 */

import awsSecretsManagerService from "../aws/awsSecretsManagerService";
import { logger } from "../logger";

const LOADED_KEYS = new Set<string>();

export async function loadAnchoringSecrets(): Promise<void> {
  const secretId = process.env.ANCHORING_SECRETS_ARN || process.env.ANCHORING_SECRETS_NAME;

  if (!secretId) {
    logger.info("[AnchoringSecrets] No ANCHORING_SECRETS_ARN/NAME set — using plain env vars");
    return;
  }

  try {
    const result = await awsSecretsManagerService.getSecretValue(secretId);

    if (!result.secretString) {
      logger.warn("[AnchoringSecrets] Secret found but secretString is empty");
      return;
    }

    const secrets: Record<string, string> = JSON.parse(result.secretString);

    const keysToLoad = [
      "BTC_WALLET_WIF",
      "ETH_ANCHOR_PRIVATE_KEY",
      "ETH_ANCHOR_RPC_URL",
      "PAGERDUTY_ROUTING_KEY",
      "SLACK_WEBHOOK_URL",
    ];

    for (const key of keysToLoad) {
      if (secrets[key] && !process.env[key]) {
        process.env[key] = secrets[key];
        LOADED_KEYS.add(key);
      }
    }

    logger.info(
      `[AnchoringSecrets] Loaded ${LOADED_KEYS.size} key(s) from Secrets Manager: ` +
        `[${[...LOADED_KEYS].join(", ")}]`,
    );
  } catch (err: any) {
    // Non-fatal — if Secrets Manager is unavailable, fall back to env vars
    logger.warn(
      `[AnchoringSecrets] Could not load from Secrets Manager (${secretId}): ${err.message}`,
    );
    logger.warn("[AnchoringSecrets] Falling back to plain environment variables");
  }
}
