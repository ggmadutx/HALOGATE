/**
 * Remediation Script: RLS Hardening for Sensitive Tables
 *
 * Adds org_profile_id columns and enables Row-Level Security (RLS) on:
 * - biometric_consents
 * - pii_leak_scans
 * - privacy_architecture
 * - privacy_linter_scans
 *
 * This script addresses the architectural gaps identified in analysis_results.md.
 */
import pg from "pg";
const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new Pool({ connectionString });

async function run() {
  const client = await pool.connect();
  try {
    console.log("🛠️ Starting RLS Hardening for sensitive tables...");

    await client.query("BEGIN");

    // 1. biometric_consents
    console.log("  ➡️ Hardening biometric_consents...");
    await client.query(
      "ALTER TABLE biometric_consents ADD COLUMN IF NOT EXISTS org_profile_id varchar(255) REFERENCES org_profiles(id)",
    );
    await client.query(
      "UPDATE biometric_consents SET org_profile_id = 'F4R5_VnJ6rP3JqF97g8_k' WHERE org_profile_id IS NULL",
    );
    await client.query("ALTER TABLE biometric_consents ALTER COLUMN org_profile_id SET NOT NULL");
    await client.query(
      "CREATE INDEX IF NOT EXISTS biometric_consents_org_profile_id_idx ON biometric_consents(org_profile_id)",
    );
    await client.query("ALTER TABLE biometric_consents ENABLE ROW LEVEL SECURITY");
    await client.query("DROP POLICY IF EXISTS biometric_consents_isolation ON biometric_consents");
    await client.query(
      "CREATE POLICY biometric_consents_isolation ON biometric_consents FOR ALL TO public USING (org_profile_id = current_setting('app.current_org_id', true))",
    );

    // 2. pii_leak_scans
    console.log("  ➡️ Hardening pii_leak_scans...");
    await client.query(
      "ALTER TABLE pii_leak_scans ADD COLUMN IF NOT EXISTS org_profile_id varchar(255) REFERENCES org_profiles(id)",
    );
    await client.query(
      "CREATE INDEX IF NOT EXISTS pii_leak_scans_org_idx ON pii_leak_scans(org_profile_id)",
    );
    await client.query("ALTER TABLE pii_leak_scans ENABLE ROW LEVEL SECURITY");
    await client.query("DROP POLICY IF EXISTS pii_leak_scans_isolation ON pii_leak_scans");
    await client.query(
      "CREATE POLICY pii_leak_scans_isolation ON pii_leak_scans FOR ALL TO public USING (org_profile_id = current_setting('app.current_org_id', true))",
    );

    // 3. privacy_architecture
    console.log("  ➡️ Hardening privacy_architecture...");
    await client.query(
      "ALTER TABLE privacy_architecture ADD COLUMN IF NOT EXISTS org_profile_id varchar(255) REFERENCES org_profiles(id)",
    );
    await client.query(
      "CREATE INDEX IF NOT EXISTS privacy_arch_org_idx ON privacy_architecture(org_profile_id)",
    );
    await client.query("ALTER TABLE privacy_architecture ENABLE ROW LEVEL SECURITY");
    await client.query(
      "DROP POLICY IF EXISTS privacy_architecture_isolation ON privacy_architecture",
    );
    await client.query(
      "CREATE POLICY privacy_architecture_isolation ON privacy_architecture FOR ALL TO public USING (org_profile_id = current_setting('app.current_org_id', true))",
    );

    // 4. privacy_linter_scans
    console.log("  ➡️ Hardening privacy_linter_scans...");
    await client.query(
      "ALTER TABLE privacy_linter_scans ADD COLUMN IF NOT EXISTS org_profile_id varchar(255) REFERENCES org_profiles(id)",
    );
    await client.query(
      "CREATE INDEX IF NOT EXISTS privacy_linter_scans_org_profile_id_idx ON privacy_linter_scans(org_profile_id)",
    );
    await client.query("ALTER TABLE privacy_linter_scans ENABLE ROW LEVEL SECURITY");
    await client.query(
      "DROP POLICY IF EXISTS privacy_linter_scans_isolation ON privacy_linter_scans",
    );
    await client.query(
      "CREATE POLICY privacy_linter_scans_isolation ON privacy_linter_scans FOR ALL TO public USING (org_profile_id = current_setting('app.current_org_id', true))",
    );

    await client.query("COMMIT");
    console.log("\n✨ RLS Hardening complete for all sensitive tables.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Hardening failed:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
