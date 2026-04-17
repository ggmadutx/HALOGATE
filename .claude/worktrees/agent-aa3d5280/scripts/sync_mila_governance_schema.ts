import pg from 'pg';
import { logger } from "../server/logger";

const { Client } = pg;

/**
 * Mila AI Governance Schema Sync
 * 
 * Synchronizes the database schema with the expanded Mila AI Governance tables.
 * This script is used as a direct alternative to db:push.
 */
async function syncMilaSchema() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL environment variable is missing.');
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('[MilaSchemaSync] Connecting to database...');
    await client.connect();
    
    // 1. Create ai_system_status enum if it doesn't exist
    console.log('[MilaSchemaSync] Ensuring ai_system_status enum exists...');
    await client.query(`
      DO $$ BEGIN
        CREATE TYPE ai_system_status AS ENUM ('draft', 'pending_review', 'approved', 'rejected', 'active', 'retired');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // 2. Expand ai_systems table
    console.log('[MilaSchemaSync] Expanding ai_systems table...');
    
    // Check and change status column type if it's currently varchar
    const statusColRes = await client.query(`
      SELECT data_type 
      FROM information_schema.columns 
      WHERE table_name = 'ai_systems' AND column_name = 'status';
    `);

    if (statusColRes.rows.length > 0 && statusColRes.rows[0].data_type !== 'USER-DEFINED') {
      console.log('[MilaSchemaSync] Converting status column to ai_system_status enum...');
      // Need to handle potential data conversion and drop default first
      await client.query(`ALTER TABLE ai_systems ALTER COLUMN status DROP DEFAULT;`);
      await client.query(`
        ALTER TABLE ai_systems 
        ALTER COLUMN status TYPE ai_system_status USING status::ai_system_status;
      `);
      await client.query(`ALTER TABLE ai_systems ALTER COLUMN status SET DEFAULT 'draft';`);
    } else if (statusColRes.rows.length === 0) {
      await client.query(`ALTER TABLE ai_systems ADD COLUMN status ai_system_status DEFAULT 'draft';`);
    }

    // Add other columns if missing
    const colsToAdd = [
      { name: 'approved_by', type: 'varchar' },
      { name: 'approved_at', type: 'timestamp' },
      { name: 'rejected_by', type: 'varchar' },
      { name: 'rejected_at', type: 'timestamp' },
      { name: 'review_notes', type: 'text' }
    ];

    for (const col of colsToAdd) {
      const checkRes = await client.query(`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name = 'ai_systems' AND column_name = '${col.name}';
      `);
      if (checkRes.rows.length === 0) {
        console.log(`[MilaSchemaSync] Adding column ai_systems.${col.name}...`);
        await client.query(`ALTER TABLE ai_systems ADD COLUMN ${col.name} ${col.type};`);
      }
    }

    // 3. Expand ai_risk_assessments table
    console.log('[MilaSchemaSync] Expanding ai_risk_assessments table...');
    const riskColsToAdd = [
      { name: 'rejected_by', type: 'varchar' },
      { name: 'rejected_at', type: 'timestamp' },
      { name: 'review_notes', type: 'text' }
    ];

    for (const col of riskColsToAdd) {
      const checkRes = await client.query(`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name = 'ai_risk_assessments' AND column_name = '${col.name}';
      `);
      if (checkRes.rows.length === 0) {
        console.log(`[MilaSchemaSync] Adding column ai_risk_assessments.${col.name}...`);
        await client.query(`ALTER TABLE ai_risk_assessments ADD COLUMN ${col.name} ${col.type};`);
      }
    }

    // 4. Create ai_system_control_mappings table if it doesn't exist
    console.log('[MilaSchemaSync] Ensuring ai_system_control_mappings table exists...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS ai_system_control_mappings (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id varchar NOT NULL,
        ai_system_id varchar NOT NULL,
        framework varchar NOT NULL,
        control_id varchar NOT NULL,
        control_title varchar NOT NULL,
        implementation_status varchar DEFAULT 'not_started',
        evidence_ref text,
        comments text,
        last_assessed_at timestamp,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
      
      DROP INDEX IF EXISTS ai_system_control_mappings_org_profile_id_idx;
      CREATE INDEX IF NOT EXISTS ai_system_control_mappings_org_profile_id_idx ON ai_system_control_mappings (org_profile_id) WHERE org_profile_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS ai_system_control_mappings_ai_system_id_idx ON ai_system_control_mappings (ai_system_id);
    `);

    console.log('[MilaSchemaSync] Schema synchronization complete.');
    process.exit(0);
  } catch (err) {
    console.error('[MilaSchemaSync] Error synchronizing schema:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

syncMilaSchema();
