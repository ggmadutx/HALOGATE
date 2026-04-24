/**
 * Direct SQL Migration Script — Phase 1 + Phase 2
 * Applies all missing tables, ENUMs, and columns to bring Neon DB in sync
 * with shared/schema/*.ts definitions.
 *
 * Run: npx tsx --env-file=.env scripts/migrate-direct.ts
 */
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 0 — Jurisdiction / sovereign-region columns
    // (mirrors prior apply_schema_fixes.ts so ForensicLedger / SovereigntyPulse
    // audit_logs inserts succeed)
    // ════════════════════════════════════════════════════════════════════════
    console.log("[Phase 0] jurisdiction_id / sovereign_region columns...");
    const jurisdictionTables: { table: string; idxPrefix: string }[] = [
      { table: "audit_logs",                         idxPrefix: "audit_logs" },
      { table: "ropa_records",                       idxPrefix: "ropa_records" },
      { table: "evidence_vault",                     idxPrefix: "evidence_vault" },
      { table: "platform_audit_trails",              idxPrefix: "audit_trails" },
      { table: "dsar_requests",                      idxPrefix: "dsar_requests" },
      { table: "privacy_impact_assessments",         idxPrefix: "pia" },
      { table: "data_protection_impact_assessments", idxPrefix: "dpia" },
      { table: "destruction_certificates",           idxPrefix: "destruction_certs" },
      { table: "law_enforcement_requests",           idxPrefix: "law_enforcement" },
    ];
    for (const { table, idxPrefix } of jurisdictionTables) {
      const exists = await client.query(
        `SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=$1`,
        [table]
      );
      if (exists.rows.length === 0) {
        console.log(`  – ${table} (table missing — skipped)`);
        continue;
      }
      await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS jurisdiction_id  VARCHAR`);
      await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR`);
      await client.query(`CREATE INDEX IF NOT EXISTS ${idxPrefix}_jurisdiction_idx ON ${table} (jurisdiction_id)`);
      await client.query(`CREATE INDEX IF NOT EXISTS ${idxPrefix}_region_idx       ON ${table} (sovereign_region)`);
      console.log(`  ✓ ${table}.jurisdiction_id + sovereign_region`);
    }

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 1 — Baseline tables, org_profile_id patches, approval_date
    // ════════════════════════════════════════════════════════════════════════

<<<<<<< HEAD
=======
    // ── 0. assessment_type ENUM (prerequisite for assessment_status_transitions) ──
    console.log("[Phase 1] assessment_type ENUM...");
    {
      const { rows } = await client.query(`SELECT 1 FROM pg_type WHERE typname = 'assessment_type'`);
      if (rows.length === 0) {
        await client.query(`CREATE TYPE assessment_type AS ENUM ('pia','dpia','lia','tia','aiia')`);
        console.log("  ✓ Created assessment_type enum");
      } else {
        console.log("  – assessment_type enum already exists");
      }
    }

>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
    // ── 1. assessment_status_transitions ────────────────────────────────────
    console.log("[Phase 1] assessment_status_transitions...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS assessment_status_transitions (
        id             VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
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
<<<<<<< HEAD
    await client.query(
      `CREATE INDEX IF NOT EXISTS assessment_status_transitions_org_idx        ON assessment_status_transitions (org_profile_id)`,
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS assessment_status_transitions_type_idx       ON assessment_status_transitions (assessment_type, assessment_id)`,
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS assessment_status_transitions_org_type_idx   ON assessment_status_transitions (org_profile_id, assessment_type)`,
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS assessment_status_transitions_created_at_idx ON assessment_status_transitions (created_at)`,
    );
=======
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_org_idx        ON assessment_status_transitions (org_profile_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_type_idx       ON assessment_status_transitions (assessment_type, assessment_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_org_type_idx   ON assessment_status_transitions (org_profile_id, assessment_type)`);
    await client.query(`CREATE INDEX IF NOT EXISTS assessment_status_transitions_created_at_idx ON assessment_status_transitions (created_at)`);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
    console.log("  ✓ assessment_status_transitions");

    // ── 2. us_state_licenses ─────────────────────────────────────────────────
    console.log("[Phase 1] us_state_licenses...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS us_state_licenses (
        id               VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id   VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        state_code       VARCHAR(2)   NOT NULL,
        status           VARCHAR(50)  NOT NULL DEFAULT 'not_applied',
        license_number   VARCHAR(255),
        application_date TIMESTAMP,
        renewal_date     TIMESTAMP,
        notes            TEXT,
        created_at       TIMESTAMP DEFAULT NOW(),
        updated_at       TIMESTAMP DEFAULT NOW()
      )
    `);
<<<<<<< HEAD
    await client.query(
      `CREATE INDEX        IF NOT EXISTS usl_org_idx       ON us_state_licenses (org_profile_id) WHERE org_profile_id IS NOT NULL`,
    );
    await client.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS usl_org_state_idx ON us_state_licenses (org_profile_id, state_code) WHERE org_profile_id IS NOT NULL`,
    );
=======
    await client.query(`CREATE INDEX        IF NOT EXISTS usl_org_idx       ON us_state_licenses (org_profile_id) WHERE org_profile_id IS NOT NULL`);
    await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS usl_org_state_idx ON us_state_licenses (org_profile_id, state_code) WHERE org_profile_id IS NOT NULL`);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
    console.log("  ✓ us_state_licenses");

    // ── 3. us_aml_program_status ─────────────────────────────────────────────
    console.log("[Phase 1] us_aml_program_status...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS us_aml_program_status (
        id               VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id   VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        component        VARCHAR(100) NOT NULL,
        status           VARCHAR(30)  NOT NULL DEFAULT 'gap',
        last_verified_at TIMESTAMP,
        audit_ref        VARCHAR(255),
        created_at       TIMESTAMP DEFAULT NOW(),
        updated_at       TIMESTAMP DEFAULT NOW()
      )
    `);
<<<<<<< HEAD
    await client.query(
      `CREATE INDEX        IF NOT EXISTS aml_org_idx      ON us_aml_program_status (org_profile_id) WHERE org_profile_id IS NOT NULL`,
    );
    await client.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS aml_org_comp_idx ON us_aml_program_status (org_profile_id, component) WHERE org_profile_id IS NOT NULL`,
    );
=======
    await client.query(`CREATE INDEX        IF NOT EXISTS aml_org_idx      ON us_aml_program_status (org_profile_id) WHERE org_profile_id IS NOT NULL`);
    await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS aml_org_comp_idx ON us_aml_program_status (org_profile_id, component) WHERE org_profile_id IS NOT NULL`);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
    console.log("  ✓ us_aml_program_status");

    // ── 4. ofac_sanctions_audit ──────────────────────────────────────────────
    console.log("[Phase 1] ofac_sanctions_audit...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS ofac_sanctions_audit (
        id                  VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id      VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        wallet_address      VARCHAR(255) NOT NULL,
        screening_result    VARCHAR(20)  DEFAULT 'cleared',
        screened_by         VARCHAR(255),
        timestamp           TIMESTAMP DEFAULT NOW(),
        investigation_notes TEXT
      )
    `);
<<<<<<< HEAD
    await client.query(
      `CREATE INDEX IF NOT EXISTS ofac_org_idx    ON ofac_sanctions_audit (org_profile_id) WHERE org_profile_id IS NOT NULL`,
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS ofac_wallet_idx ON ofac_sanctions_audit (wallet_address)`,
    );
=======
    await client.query(`CREATE INDEX IF NOT EXISTS ofac_org_idx    ON ofac_sanctions_audit (org_profile_id) WHERE org_profile_id IS NOT NULL`);
    await client.query(`CREATE INDEX IF NOT EXISTS ofac_wallet_idx ON ofac_sanctions_audit (wallet_address)`);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
    console.log("  ✓ ofac_sanctions_audit");

    // ── 5. org_profile_id patches (idempotent) ────────────────────────────────
    console.log("[Phase 1] org_profile_id column patches...");
    const orgPatches: string[] = [
      "compliance_calendar",
      "compliance_workbook_progress",
      "nca_passport_applications",
      "oam_submissions",
      "dismissed_recommendations",
    ];
    for (const table of orgPatches) {
<<<<<<< HEAD
      const { rows } = await client.query(
        `
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1 AND column_name = 'org_profile_id'
      `,
        [table],
      );
=======
      const { rows } = await client.query(`
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1 AND column_name = 'org_profile_id'
      `, [table]);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
      if (rows.length === 0) {
        await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS org_profile_id VARCHAR`);
        console.log(`  ✓ Added org_profile_id to ${table}`);
      } else {
        console.log(`  – org_profile_id already exists on ${table}`);
      }
    }

    // ── 6. ai_impact_assessments.approval_date ────────────────────────────────
    console.log("[Phase 1] ai_impact_assessments.approval_date...");
    {
      const { rows } = await client.query(`
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'ai_impact_assessments' AND column_name = 'approval_date'
      `);
      if (rows.length === 0) {
<<<<<<< HEAD
        await client.query(
          `ALTER TABLE ai_impact_assessments ADD COLUMN IF NOT EXISTS approval_date TIMESTAMP`,
        );
=======
        await client.query(`ALTER TABLE ai_impact_assessments ADD COLUMN IF NOT EXISTS approval_date TIMESTAMP`);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
        console.log("  ✓ Added approval_date to ai_impact_assessments");
      } else {
        console.log("  – approval_date already exists on ai_impact_assessments");
      }
    }

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 2 — Assessment workflow schema (SOC 2 CC6.1 / CC7.2 parity)
    // ════════════════════════════════════════════════════════════════════════

    // ── 7. aiia_status ENUM: already covered by ai_assessment_status ─────────
    // NOTE: ai_impact_assessments.status uses the existing 'ai_assessment_status'
    // ENUM (with pending_approval) which was confirmed present in the DB.
    // A separate 'aiia_status' ENUM is not needed and would create drift.
    console.log("\n[Phase 2] aiia_status — skipped (ai_assessment_status covers this)  ✓");

    // ── 8. pia_status: add pending_approval ────────────────────────────────
    console.log("[Phase 2] pia_status.pending_approval...");
    {
      const { rows } = await client.query(`
        SELECT 1 FROM pg_enum e
        JOIN pg_type t ON t.oid = e.enumtypid
        WHERE t.typname = 'pia_status' AND e.enumlabel = 'pending_approval'
      `);
      if (rows.length === 0) {
<<<<<<< HEAD
        await client.query(
          `ALTER TYPE pia_status ADD VALUE IF NOT EXISTS 'pending_approval' AFTER 'in_review'`,
        );
=======
        await client.query(`ALTER TYPE pia_status ADD VALUE IF NOT EXISTS 'pending_approval' AFTER 'in_review'`);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
        console.log("  ✓ Added pending_approval to pia_status");
      } else {
        console.log("  – pia_status already has pending_approval");
      }
    }

    // ── 9. Workflow columns across all 5 assessment tables ───────────────────
    console.log("\n[Phase 2] Assessment workflow columns...");
    /**
     * SOC 2 CC6.1 forensic audit columns — all nullable, idempotent adds:
     *   approved_at            — exact approval timestamp
     *   approver_role_snapshot — approver's role at time of sign-off (immutable)
     *   locked_at              — write-lock timestamp after final approval
     *   previous_version_id    — FK to prior version for version-chain audit
     *   integrity_hash         — SHA-256 of canonical record at lock time
     *   hash_anchor_tx_id      — BTC/EVM tx hash if blockchain-anchored
     *   hash_anchor_at         — blockchain confirmation timestamp
     */
    const workflowCols: [string, string][] = [
<<<<<<< HEAD
      ["approved_at", "TIMESTAMP"],
      ["approver_role_snapshot", "VARCHAR(100)"],
      ["locked_at", "TIMESTAMP"],
      ["previous_version_id", "VARCHAR"],
      ["integrity_hash", "VARCHAR(64)"],
      ["hash_anchor_tx_id", "VARCHAR(128)"],
      ["hash_anchor_at", "TIMESTAMP"],
=======
      ["approved_at",            "TIMESTAMP"],
      ["approver_role_snapshot", "VARCHAR(100)"],
      ["locked_at",              "TIMESTAMP"],
      ["previous_version_id",    "VARCHAR"],
      ["integrity_hash",         "VARCHAR(64)"],
      ["hash_anchor_tx_id",      "VARCHAR(128)"],
      ["hash_anchor_at",         "TIMESTAMP"],
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
    ];

    const assessmentTables: string[] = [
      "privacy_impact_assessments",
      "data_protection_impact_assessments",
      "transfer_impact_assessments",
      "legitimate_interest_assessments",
      "ai_impact_assessments",
    ];

    for (const table of assessmentTables) {
      for (const [col, colType] of workflowCols) {
<<<<<<< HEAD
        const { rows } = await client.query(
          `
          SELECT 1 FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2
        `,
          [table, col],
        );
=======
        const { rows } = await client.query(`
          SELECT 1 FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2
        `, [table, col]);
>>>>>>> da225953 (Sync local database with production schema for assessment workflows)
        if (rows.length === 0) {
          await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${col} ${colType}`);
          console.log(`  ✓ ${table}.${col}`);
        } else {
          console.log(`  – ${table}.${col} (exists)`);
        }
      }
    }

    // ── 10. DPIA.linked_tia_id ───────────────────────────────────────────────
    console.log("\n[Phase 2] data_protection_impact_assessments.linked_tia_id...");
    {
      const { rows } = await client.query(`
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name   = 'data_protection_impact_assessments'
          AND column_name  = 'linked_tia_id'
      `);
      if (rows.length === 0) {
        await client.query(`
          ALTER TABLE data_protection_impact_assessments
          ADD COLUMN IF NOT EXISTS linked_tia_id VARCHAR
            REFERENCES transfer_impact_assessments(id) ON DELETE SET NULL
        `);
        await client.query(`
          CREATE INDEX IF NOT EXISTS dpia_linked_tia_idx
          ON data_protection_impact_assessments (linked_tia_id)
          WHERE linked_tia_id IS NOT NULL
        `);
        console.log("  ✓ data_protection_impact_assessments.linked_tia_id");
      } else {
        console.log("  – linked_tia_id already exists on DPIA");
      }
    }

    // ── 11. tenant_lock_registry ─────────────────────────────────────────────
    console.log("\n[Phase 2] tenant_lock_registry...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS tenant_lock_registry (
        id             VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        org_profile_id VARCHAR REFERENCES org_profiles(id) ON DELETE CASCADE,
        lock_type      VARCHAR NOT NULL,
        is_locked      BOOLEAN   DEFAULT FALSE,
        reason         TEXT,
        locked_by      VARCHAR,
        resolved_by    VARCHAR,
        resolved_at    TIMESTAMP,
        created_at     TIMESTAMP DEFAULT NOW(),
        updated_at     TIMESTAMP DEFAULT NOW()
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS tenant_lock_registry_org_profile_idx
      ON tenant_lock_registry (org_profile_id)
    `);
    console.log("  ✓ tenant_lock_registry");

    await client.query("COMMIT");

    console.log("   linked_tia_id on DPIA, tenant_lock_registry.");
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
