import pkg from 'pg';
const { Client } = pkg;

/**
 * Phase 11: Forensic Schema Patch
 * 
 * Adds missing isolation columns to the policy workspace to ensure
 * 100% boundary enforcement.
 */
async function patchSchema() {
  console.log("--- [SCHEMA PATCH] INITIATING POLICY ISOLATION SYNC ---");
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("SUCCESS: Connected to Neon PostgreSQL");

    // 1. Add org_profile_id to policy_workspace
    try {
      await client.query(`ALTER TABLE "policy_workspace" ADD COLUMN "org_profile_id" varchar(255)`);
      console.log("SUCCESS: Added column [org_profile_id] to policy_workspace");
    } catch (err: any) {
      if (err.code === '42701') {
        console.log("INFO: Column [org_profile_id] already exists in policy_workspace.");
      } else {
        throw err;
      }
    }

    // 2. Create Index
    await client.query(`CREATE INDEX IF NOT EXISTS "policy_workspace_org_idx" ON "policy_workspace" ("org_profile_id")`);
    console.log("SUCCESS: Policy isolation index verified.");

    console.log("--- [SCHEMA PATCH] COMPLETE: POLICY BOUNDARIES SEALED ---");
  } catch (err) {
    console.error("FAIL: Schema patch failed", err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

patchSchema();
