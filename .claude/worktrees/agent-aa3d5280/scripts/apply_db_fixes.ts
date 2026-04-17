import { pool } from "../server/db";
import { logger } from "../server/logger";

async function applyFixes() {
  const client = await pool.connect();
  try {
    logger.info("Applying database fixes...");
    
    // 1. Add missing column
    await client.query(`
      ALTER TABLE byok_client_keys 
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    `);
    logger.info("Added updated_at to byok_client_keys.");

    // 2. Seed regulatory subscription
    await client.query(`
      INSERT INTO regulatory_subscriptions (id, org_profile_id, regulations, regions, impact_level_threshold)
      VALUES (
          gen_random_uuid(), 
          'acce89a8-ef4e-461c-8b6a-c0d86e4b1aca', 
          '["mica"]'::jsonb, 
          '["EU"]'::jsonb, 
          'low'
      )
      ON CONFLICT DO NOTHING;
    `);
    logger.info("Seeded regulatory subscription for mica.");

    logger.info("Database fixes applied successfully.");
  } catch (error) {
    logger.error("Failed to apply database fixes:", error);
    process.exit(1);
  } finally {
    client.release();
    process.exit(0);
  }
}

applyFixes();
