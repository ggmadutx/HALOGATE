-- Migration: 012_add_v1_console_billing
-- Description: Self-serve Halogate V1 org, API key, and Stripe plan columns.

ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "plan" varchar(16) DEFAULT 'free';
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "stripe_customer_id" varchar(128);
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "stripe_subscription_id" varchar(128);
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "sidecar_public_key_pem" text;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "sidecar_private_key_pem" text;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "per_action_max_usd" numeric(18,4) DEFAULT 250;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "cumulative_window_max_usd" numeric(18,4) DEFAULT 1000;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "max_calls_per_minute" int DEFAULT 60;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "max_identical_call_streak" int DEFAULT 3;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "step_up_webhook_url" text;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "monthly_guarded_calls" int DEFAULT 0;
ALTER TABLE "org_profiles" ADD COLUMN IF NOT EXISTS "usage_period_start" timestamptz DEFAULT now();

ALTER TABLE "api_keys" ADD COLUMN IF NOT EXISTS "key_ciphertext" text;
