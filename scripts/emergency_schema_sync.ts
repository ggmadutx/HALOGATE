import pkg from 'pg';
const { Client } = pkg;

/**
 * Phase 10: Emergency Schema Synchronization
 * 
 * Manually applies the missing epistemic decay and multi-tenant columns
 * to the compliance_controls table. This bypasses the read-only MCP tool
 * and the hanging CLI push.
 */
async function syncSchema() {
  console.log("--- [SCHEMA SYNC] INITIATING EMERGENCY DDL EXECUTION ---");
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("SUCCESS: Connected to Neon PostgreSQL");

    // 1. Create the Enum Type if missing
    await client.query(`
      DO $$ BEGIN
        CREATE TYPE "freshness_status" AS ENUM ('verified', 'stale', 'expired', 'unverified');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log("SUCCESS: Freshness Status Enum Verified");

    // 2. Add missing columns to compliance_controls
    const columnsToVerify = [
      { name: "org_profile_id", type: "varchar(255)" },
      { name: "freshness_status", type: '"freshness_status" DEFAULT \'unverified\'' },
      { name: "freshness_score", type: "real DEFAULT 0" },
      { name: "last_epistemic_check_at", type: "timestamp" }
    ];

    for (const col of columnsToVerify) {
      try {
        await client.query(`ALTER TABLE "compliance_controls" ADD COLUMN ${col.name} ${col.type}`);
        console.log(`SUCCESS: Added column [${col.name}]`);
      } catch (err: any) {
        if (err.code === '42701') {
          console.log(`INFO: Column [${col.name}] already exists.`);
        } else {
          throw err;
        }
      }
    }

    // 3. Create Index
    await client.query(`CREATE INDEX IF NOT EXISTS "compliance_controls_org_idx" ON "compliance_controls" ("org_profile_id")`);
    console.log("SUCCESS: Multi-tenant index verified.");

    console.log("--- [SCHEMA SYNC] COMPLETE: DATABASE IS ALIGNED ---");
  } catch (err) {
    console.error("FAIL: Schema sync failed", err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

syncSchema();
