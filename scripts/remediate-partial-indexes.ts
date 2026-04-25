/**
 * Remediation Script: MR-019 Partial Index Verification
 *
 * Drops standard B-Tree indexes on tenant-scoped columns and replaces them
 * with Partial Indexes (WHERE org_profile_id IS NOT NULL).
 * This ensures 100% compliance with HALOGATE multi-tenant optimization rules.
 *
 * Run: npx tsx --env-file=.env scripts/remediate-partial-indexes.ts
 */
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    console.log("🛠️ Starting remediation for MR-019 (Partial Index Verification)...");

    const remediationTasks = [
      {
        table: "assessment_status_transitions",
        index: "assessment_status_transitions_org_idx",
        columns: "(org_profile_id)"
      },
      {
        table: "assessment_status_transitions",
        index: "assessment_status_transitions_org_type_idx",
        columns: "(org_profile_id, assessment_type)"
      },
      {
        table: "tenant_lock_registry",
        index: "tenant_lock_registry_org_profile_idx",
        columns: "(org_profile_id)"
      }
    ];

    for (const task of remediationTasks) {
      console.log(`  ➡️ Processing ${task.table}.${task.index}...`);
      
      // Drop existing if it's not partial (or just drop and recreate to be sure)
      await client.query(`DROP INDEX IF EXISTS ${task.index}`);
      
      // Create partial index
      await client.query(`
        CREATE INDEX ${task.index} 
        ON ${task.table} ${task.columns} 
        WHERE org_profile_id IS NOT NULL
      `);
      
      console.log(`    ✅ Migrated to Partial Index`);
    }

    await client.query("COMMIT");
    console.log("\n✨ Remediation complete. MR-019 should now pass 100%.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Remediation failed:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
