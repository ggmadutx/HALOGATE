import { generateKeyPairSync, randomBytes, createHash } from "node:crypto";
import { pool } from "./db";
import { encryptSecret } from "./lib/session";
import { issueAndStoreMandate, loadIssuedMandate } from "./lib/mandateIssuer";
import { ensureWebhookSecret } from "./lib/webhookDelivery";
import { ensureHumanHoldsSchema } from "./lib/humanHolds";
import { isCloudflareRuntime } from "./lib/cloudflareRuntime";
import { logger } from "./logger";

const D1_REQUIRED_TABLES = [
  "org_profiles",
  "users",
  "api_keys",
  "billing_accounts",
  "execution_receipts",
  "mandate_window_counters",
  "mandate_window_locks",
  "mcp_idempotency_keys",
  "webhook_deliveries",
  "human_holds",
  "http_rate_limit_buckets",
  "mandate_cutovers",
] as const;

const RECEIPTS_RLS_SQL = `
ALTER TABLE execution_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE execution_receipts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON execution_receipts;
CREATE POLICY tenant_isolation_policy ON execution_receipts
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_org_id', true) IS NOT NULL AND
    current_setting('app.current_org_id', true) != '' AND
    org_profile_id = current_setting('app.current_org_id', true)
  )
  WITH CHECK (
    current_setting('app.current_org_id', true) IS NOT NULL AND
    current_setting('app.current_org_id', true) != '' AND
    org_profile_id = current_setting('app.current_org_id', true)
  );
`;

async function verifyD1Migrations(): Promise<void> {
  for (const table of D1_REQUIRED_TABLES) {
    try {
      await pool.query(`SELECT 1 FROM ${table} LIMIT 0`);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      throw new Error(`D1 migrations are required before Worker boot; missing ${table}: ${detail}`);
    }
  }
}

export async function ensureV1Schema(): Promise<void> {
  if (isCloudflareRuntime()) {
    await verifyD1Migrations();
    return;
  } else {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS org_profiles (
      id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar NOT NULL,
      industry varchar NOT NULL DEFAULT 'software',
      size varchar NOT NULL DEFAULT 'startup',
      plan varchar(16) NOT NULL DEFAULT 'free',
      stripe_customer_id varchar(128),
      stripe_subscription_id varchar(128),
      bitcoin_anchoring_enabled boolean DEFAULT false,
      sidecar_public_key_pem text,
      sidecar_private_key_pem text,
      per_action_max_usd numeric(18,4) DEFAULT 250,
      cumulative_window_max_usd numeric(18,4) DEFAULT 1000,
      max_calls_per_minute int DEFAULT 60,
      max_identical_call_streak int DEFAULT 3,
      step_up_webhook_url text,
      kill_switch_enabled boolean DEFAULT false,
      observe_mode_enabled boolean DEFAULT false,
      monthly_guarded_calls int DEFAULT 0,
      usage_period_start timestamptz DEFAULT now(),
      created_at timestamptz DEFAULT now()
    )
  `);

  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS plan varchar(16) DEFAULT 'free'`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS stripe_customer_id varchar(128)`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS stripe_subscription_id varchar(128)`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS bitcoin_anchoring_enabled boolean DEFAULT false`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS sidecar_public_key_pem text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS sidecar_private_key_pem text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS issuer_public_key_pem text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS issuer_private_key_pem text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS issued_mandate jsonb`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS mcp_upstream_url text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS webhook_secret text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS per_action_max_usd numeric(18,4) DEFAULT 250`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS cumulative_window_max_usd numeric(18,4) DEFAULT 1000`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS max_calls_per_minute int DEFAULT 60`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS max_identical_call_streak int DEFAULT 3`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS step_up_webhook_url text`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS kill_switch_enabled boolean DEFAULT false`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS observe_mode_enabled boolean DEFAULT false`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS monthly_guarded_calls int DEFAULT 0`);
  await pool.query(`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS usage_period_start timestamptz DEFAULT now()`);
  await pool.query(`ALTER TABLE org_profiles ALTER COLUMN industry SET DEFAULT 'software'`).catch(() => undefined);
  await pool.query(`ALTER TABLE org_profiles ALTER COLUMN size SET DEFAULT 'startup'`).catch(() => undefined);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
      email varchar NOT NULL,
      org_profile_id varchar,
      created_at timestamptz DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS api_keys (
      id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
      org_profile_id varchar,
      name varchar NOT NULL DEFAULT 'sidecar',
      key_prefix varchar NOT NULL,
      key_hash varchar NOT NULL,
      key_ciphertext text,
      last_four_chars varchar NOT NULL,
      status varchar DEFAULT 'active',
      expires_at timestamptz,
      created_at timestamptz DEFAULT now()
    )
  `);
  await pool.query(`ALTER TABLE api_keys ADD COLUMN IF NOT EXISTS key_ciphertext text`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS billing_accounts (
      id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
      org_profile_id varchar NOT NULL,
      plan varchar(16) NOT NULL DEFAULT 'free',
      stripe_customer_id varchar(128),
      stripe_subscription_id varchar(128),
      status varchar(32) DEFAULT 'active',
      metadata jsonb,
      updated_at timestamptz DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS execution_receipts (
      id varchar(64) PRIMARY KEY,
      org_profile_id varchar(64) NOT NULL,
      mandate_id varchar(64) NOT NULL,
      policy_id varchar(128) NOT NULL,
      policy_sha256 varchar(64) NOT NULL,
      tool_name varchar(128) NOT NULL,
      params_sha256 varchar(64) NOT NULL,
      decision varchar(32) NOT NULL,
      decision_reason varchar(128) NOT NULL,
      sequence_snapshot jsonb NOT NULL,
      prev_receipt_hash varchar(64) NOT NULL,
      receipt_hash varchar(64) NOT NULL,
      sidecar_signature_b64 text NOT NULL,
      merkle_batch_id varchar(64),
      merkle_proof jsonb,
      bitcoin_anchor_proof jsonb,
      anchor_type varchar(32) DEFAULT 'RFC3161_TSA',
      anchor_proof text,
      executed_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS mandate_window_counters (
      mandate_id varchar(64) PRIMARY KEY,
      window_spend_usd numeric(18,4) DEFAULT 0,
      window_actions int DEFAULT 0,
      last_params_sha256 varchar(64),
      last_tool_name varchar(128),
      last_allowed_params_sha256 varchar(64),
      last_allowed_tool_name varchar(128),
      duplicate_streak int DEFAULT 0,
      window_expires_at timestamptz,
      recent_call_timestamps jsonb DEFAULT '[]'::jsonb
    )
  `);
  await pool.query(`ALTER TABLE execution_receipts ADD COLUMN IF NOT EXISTS merkle_proof jsonb`);
  await pool.query(`ALTER TABLE execution_receipts ADD COLUMN IF NOT EXISTS bitcoin_anchor_proof jsonb`);
  await pool.query(`ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS last_allowed_params_sha256 varchar(64)`);
  await pool.query(`ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS last_tool_name varchar(128)`);
  await pool.query(`ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS last_allowed_tool_name varchar(128)`);
  await pool.query(`ALTER TABLE mandate_window_counters ADD COLUMN IF NOT EXISTS recent_call_timestamps jsonb DEFAULT '[]'::jsonb`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mcp_idempotency_keys (
      org_profile_id varchar(64) NOT NULL,
      idempotency_key varchar(255) NOT NULL,
      request_sha256 varchar(64) NOT NULL,
      status varchar(16) NOT NULL DEFAULT 'pending',
      response_json jsonb,
      created_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (org_profile_id, idempotency_key)
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS webhook_deliveries (
      id varchar(64) PRIMARY KEY,
      org_profile_id varchar(64) NOT NULL,
      event_type varchar(64) NOT NULL,
      url text NOT NULL,
      payload jsonb NOT NULL,
      status varchar(32) NOT NULL DEFAULT 'pending',
      attempt_number int NOT NULL DEFAULT 0,
      http_status int,
      next_retry_at timestamptz,
      delivered_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS execution_receipts_receipt_hash_idx ON execution_receipts (receipt_hash)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS execution_receipts_org_mandate_idx ON execution_receipts (org_profile_id, mandate_id, executed_at)`);
  await pool.query(RECEIPTS_RLS_SQL);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS http_rate_limit_buckets (
      bucket_key varchar(320) PRIMARY KEY,
      window_expires_at timestamptz NOT NULL,
      hit_count int NOT NULL DEFAULT 0
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mandate_cutovers (
      id varchar(64) PRIMARY KEY,
      org_profile_id varchar(64) NOT NULL,
      previous_mandate_id varchar(64) NOT NULL,
      next_mandate_id varchar(64) NOT NULL,
      carried_window_spend_usd numeric(18,4) DEFAULT 0,
      carried_window_actions int DEFAULT 0,
      payload jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS mandate_cutovers_org_idx ON mandate_cutovers (org_profile_id, created_at)`);
  }

  await ensureHumanHoldsSchema();
}

export async function bootstrapV1Runtime(options: { warmWorkspaces?: boolean } = {}): Promise<void> {
  const plaintextKeys = await pool.query(
    `SELECT id, sidecar_private_key_pem FROM org_profiles WHERE sidecar_private_key_pem LIKE '-----BEGIN%'`,
  );
  for (const row of plaintextKeys.rows as Array<{ id: string; sidecar_private_key_pem: string }>) {
    await pool.query(`UPDATE org_profiles SET sidecar_private_key_pem = $2 WHERE id = $1`, [
      row.id,
      encryptSecret(row.sidecar_private_key_pem),
    ]);
  }

  if (options.warmWorkspaces !== false) {
    const orgs = await pool.query(`SELECT id FROM org_profiles`);
    for (const row of orgs.rows as Array<{ id: string }>) {
      await ensureWebhookSecret(row.id);
      await loadIssuedMandate(row.id);
    }
  }

  logger.info("[bootstrap] V1 runtime is ready");
}

export async function createDeveloperWorkspace(email = "developer@halogate.local", name = "Halogate Developer") {
  const orgId = randomBytes(16).toString("hex");
  const userId = randomBytes(16).toString("hex");
  const apiKey = `hg_live_${randomBytes(24).toString("hex")}`;
  const keyHash = createHash("sha256").update(apiKey).digest("hex");
  const pair = generateKeyPairSync("ed25519");
  const publicKeyPem = pair.publicKey.export({ type: "spki", format: "pem" }).toString();
  const privateKeyPem = pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString();

  await pool.query(
    `INSERT INTO org_profiles (
      id, name, industry, size, plan, sidecar_public_key_pem, sidecar_private_key_pem
    ) VALUES ($1, $2, 'software', 'startup', 'free', $3, $4)`,
    [orgId, name, publicKeyPem, encryptSecret(privateKeyPem)],
  );
  await pool.query(`INSERT INTO users (id, email, org_profile_id) VALUES ($1, $2, $3)`, [userId, email, orgId]);
  await pool.query(
    `INSERT INTO api_keys (
      org_profile_id, name, key_prefix, key_hash, key_ciphertext, last_four_chars, status
    ) VALUES ($1, 'sidecar', $2, $3, $4, $5, 'active')`,
    [orgId, apiKey.slice(0, 8), keyHash, encryptSecret(apiKey), apiKey.slice(-4)],
  );
  await pool.query(
    `INSERT INTO billing_accounts (org_profile_id, plan, status) VALUES ($1, 'free', 'active')`,
    [orgId],
  );
  await ensureWebhookSecret(orgId);
  await issueAndStoreMandate(orgId, email);

  return { orgId, apiKey, publicKeyPem };
}
