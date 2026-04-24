/**
 * Direct SQL Migration Script
 * Applies all missing tables and columns to bring DB in sync with shared/schema/*.ts
 * 
 * Run: npx tsx --env-file=.env scripts/migrate-direct.ts
 */
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // ── 1. assessment_status_transitions ────────────────────────────────────
    console.log("Creating assessment_status_transitions...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS assessment_status_transitions (
        id            VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        assessment_type assessment_type NOT NULL,
        assessment_id  VARCHAR NOT NULL,
        from_status    VARCHAR,
        to_status      VARCHAR NOT NULL,
        actor_user_id  VARCHAR REFERENCES users(id),
        actor_role     VARCHAR,
        actor_email    VARCHAR,
        reason         TEXT,
        metadata       TEXT,
        integrity_hash VARCHAR,
        previous_hash  VARCHAR,
        created_at     TIMESTAMP DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_org_idx      ON assessment_status_transitions (org_profile_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_type_idx     ON assessment_status_transitions (assessment_type, assessment_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_org_type_idx ON assessment_status_transitions (org_profile_id, assessment_type)`);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_created_at_idx ON assessment_status_transitions (created_at)`);
    console.log("  ✓ assessment_status_transitions");

    // ── 2. us_state_licenses ─────────────────────────────────────────────────
    console.log("Creating us_state_licenses...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS us_state_licenses (
        id              VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id  VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        state_code      VARCHAR(2) NOT NULL,
        status          VARCHAR(50) NOT NULL DEFAULT 'not_applied',
        license_number  VARCHAR(255),
        application_date TIMESTAMP,
        renewal_date    TIMESTAMP,
        notes           TEXT,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS usl_org_idx ON us_state_licenses (org_profile_id) WHERE org_profile_id IS NOT NULL`);
    await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS usl_org_state_idx ON us_state_licenses (org_profile_id, state_code) WHERE org_profile_id IS NOT NULL`);
    console.log("  ✓ us_state_licenses");

    // ── 3. us_aml_program_status ─────────────────────────────────────────────
    console.log("Creating us_aml_program_status...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS us_aml_program_status (
        id              VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id  VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        component       VARCHAR(100) NOT NULL,
        status          VARCHAR(30) NOT NULL DEFAULT 'gap',
        last_verified_at TIMESTAMP,
        audit_ref       VARCHAR(255),
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS aml_org_idx ON us_aml_program_status (org_profile_id) WHERE org_profile_id IS NOT NULL`);
    await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS aml_org_comp_idx ON us_aml_program_status (org_profile_id, component) WHERE org_profile_id IS NOT NULL`);
    console.log("  ✓ us_aml_program_status");

    // ── 4. ofac_sanctions_audit ──────────────────────────────────────────────
    console.log("Creating ofac_sanctions_audit...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS ofac_sanctions_audit (
        id                  VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id      VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        wallet_address      VARCHAR(255) NOT NULL,
        screening_result    VARCHAR(20) DEFAULT 'cleared',
        screened_by         VARCHAR(255),
        timestamp           TIMESTAMP DEFAULT NOW(),
        investigation_notes TEXT
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS ofac_org_idx    ON ofac_sanctions_audit (org_profile_id) WHERE org_profile_id IS NOT NULL`);
    await client.query(`CREATE INDEX IF NOT EXISTS ofac_wallet_idx ON ofac_sanctions_audit (wallet_address)`);
    console.log("  ✓ ofac_sanctions_audit");

    // ── 5. Add org_profile_id columns (idempotent) ───────────────────────────
    const columnPatches: [string, string][] = [
      ["compliance_calendar",        "org_profile_id"],
      ["compliance_workbook_progress","org_profile_id"],
      ["nca_passport_applications",  "org_profile_id"],
      ["oam_submissions",            "org_profile_id"],
      ["dismissed_recommendations",  "org_profile_id"],
    ];

    for (const [table, col] of columnPatches) {
      const { rows } = await client.query(`
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2
      `, [table, col]);

      if (rows.length === 0) {
        await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS org_profile_id VARCHAR`);
        console.log(`  ✓ Added org_profile_id to ${table}`);
      } else {
        console.log(`  – org_profile_id already exists on ${table}`);
      }
    }

    // ── 6. ai_impact_assessments: add approval_date if missing ──────────────
    {
      const { rows } = await client.query(`
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'ai_impact_assessments' AND column_name = 'approval_date'
      `);
      if (rows.length === 0) {
        await client.query(`ALTER TABLE ai_impact_assessments ADD COLUMN IF NOT EXISTS approval_date TIMESTAMP`);
        console.log("  ✓ Added approval_date to ai_impact_assessments");
      } else {
        console.log("  – approval_date already exists on ai_impact_assessments");
      }
    }

    await client.query("COMMIT");
    console.log("\n✅ Migration complete — all tables and columns applied.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Migration failed, rolled back:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
