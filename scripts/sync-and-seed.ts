import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../server/logger";

async function run() {
  logger.info("Starting Comprehensive Schema Sync & Seeding...");

  // -----------------------------------------------------------------------
  // Step 1: Create Missing ENUMs
  // -----------------------------------------------------------------------
  try {
    logger.info("Ensuring ENUMs exist...");
    await db.execute(
      sql.raw(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'incident_severity') THEN
          CREATE TYPE incident_severity AS ENUM ('low', 'medium', 'high', 'critical');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'document_version_status') THEN
          CREATE TYPE document_version_status AS ENUM ('draft', 'published', 'archived', 'superseded');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'document_change_type') THEN
          CREATE TYPE document_change_type AS ENUM ('major', 'minor', 'patch');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'document_acceptance_method') THEN
          CREATE TYPE document_acceptance_method AS ENUM ('click_through', 'electronic_signature', 'implicit', 'api');
        END IF;
      END $$;
    `),
    );
    logger.info("✅ ENUMs verified.");
  } catch (e: any) {
    logger.error(`❌ ENUM creation failed: ${e.message}`);
  }

  // -----------------------------------------------------------------------
  // Step 2: Create Missing Tables
  // -----------------------------------------------------------------------
  const tableDefinitions = [
    {
      name: "document_versions",
      sql: `
        CREATE TABLE IF NOT EXISTS "document_versions" (
          "id" SERIAL PRIMARY KEY,
          "document_id" VARCHAR(255) NOT NULL,
          "document_name" VARCHAR(255) NOT NULL,
          "version" VARCHAR(50) NOT NULL,
          "effective_date" TIMESTAMP NOT NULL,
          "created_date" TIMESTAMP DEFAULT NOW() NOT NULL,
          "created_by" VARCHAR(255) NOT NULL,
          "status" document_version_status DEFAULT 'draft' NOT NULL,
          "change_type" document_change_type NOT NULL,
          "change_description" TEXT NOT NULL,
          "previous_version_id" VARCHAR(255),
          "requires_reacceptance" BOOLEAN DEFAULT false NOT NULL,
          "notification_sent" BOOLEAN DEFAULT false NOT NULL,
          "notification_date" TIMESTAMP,
          "content" TEXT NOT NULL,
          "checksum" VARCHAR(64) NOT NULL,
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
    {
      name: "bcdr_plans",
      sql: `
        CREATE TABLE IF NOT EXISTS "bcdr_plans" (
          "id" VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          "org_profile_id" VARCHAR,
          "plan_name" VARCHAR NOT NULL,
          "plan_type" VARCHAR NOT NULL,
          "description" TEXT,
          "scope" TEXT,
          "rto" INTEGER,
          "rpo" INTEGER,
          "document_url" VARCHAR,
          "last_updated" TIMESTAMP,
          "version" VARCHAR,
          "test_frequency" VARCHAR,
          "last_test_date" TIMESTAMP,
          "next_test_date" TIMESTAMP,
          "plan_owner" VARCHAR,
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
    {
      name: "incidents",
      sql: `
        CREATE TABLE IF NOT EXISTS "incidents" (
          "id" VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          "org_profile_id" VARCHAR,
          "title" VARCHAR NOT NULL,
          "description" TEXT,
          "severity" incident_severity DEFAULT 'low',
          "status" VARCHAR DEFAULT 'open',
          "affected_systems" TEXT,
          "response_actions" TEXT,
          "lessons_learned" TEXT,
          "reported_by" VARCHAR,
          "resolved_by" VARCHAR,
          "resolved_at" TIMESTAMP,
          "is_mock_drill" BOOLEAN DEFAULT false,
          "mock_drill_id" INTEGER,
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
    {
      name: "casp_authorization_requirements",
      sql: `
        CREATE TABLE IF NOT EXISTS "casp_authorization_requirements" (
          "id" SERIAL PRIMARY KEY,
          "org_profile_id" VARCHAR(255) NOT NULL,
          "requirement_ref" VARCHAR(50) NOT NULL,
          "article_reference" VARCHAR(100) NOT NULL,
          "category" VARCHAR(100) NOT NULL,
          "title" VARCHAR(255) NOT NULL,
          "description" TEXT,
          "status" VARCHAR(50) DEFAULT 'not_started',
          "priority" VARCHAR(20) DEFAULT 'high',
          "evidence_ref" VARCHAR(255),
          "responsible_person" VARCHAR(255),
          "target_completion_date" DATE,
          "completed_date" DATE,
          "gap_notes" TEXT,
          "remediation_plan" TEXT,
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
    {
      name: "esma_register_entries",
      sql: `
        CREATE TABLE IF NOT EXISTS "esma_register_entries" (
          "id" SERIAL PRIMARY KEY,
          "org_profile_id" VARCHAR(255) NOT NULL,
          "entry_type" VARCHAR(100) NOT NULL,
          "register_reference" VARCHAR(100),
          "entity_name" VARCHAR(255) NOT NULL,
          "nca_authority" VARCHAR(255),
          "member_state" VARCHAR(100),
          "services_authorized" TEXT,
          "passporting_notifications" TEXT,
          "reporting_format" VARCHAR(50) DEFAULT 'json',
          "xbrl_taxonomy_version" VARCHAR(50),
          "last_submission_date" DATE,
          "next_submission_due" DATE,
          "submission_frequency" VARCHAR(50) DEFAULT 'quarterly',
          "status" VARCHAR(50) DEFAULT 'pending',
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
    {
      name: "travel_rule_compliance_records",
      sql: `
        CREATE TABLE IF NOT EXISTS "travel_rule_compliance_records" (
          "id" SERIAL PRIMARY KEY,
          "org_profile_id" VARCHAR(255) NOT NULL,
          "counterparty_name" VARCHAR(255) NOT NULL,
          "counterparty_type" VARCHAR(100),
          "jurisdiction_code" VARCHAR(10),
          "protocol_used" VARCHAR(100),
          "total_transfers" INTEGER DEFAULT 0,
          "compliant_transfers" INTEGER DEFAULT 0,
          "compliance_rate" VARCHAR(10),
          "originator_data_coverage" VARCHAR(10),
          "beneficiary_data_coverage" VARCHAR(10),
          "last_transfer_date" DATE,
          "status" VARCHAR(50) DEFAULT 'active',
          "integration_status" VARCHAR(50) DEFAULT 'connected',
          "notes" TEXT,
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
    {
      name: "casp_transitional_deadlines",
      sql: `
        CREATE TABLE IF NOT EXISTS "casp_transitional_deadlines" (
          "id" SERIAL PRIMARY KEY,
          "org_profile_id" VARCHAR(255) NOT NULL,
          "member_state" VARCHAR(100) NOT NULL,
          "country_code" VARCHAR(5) NOT NULL,
          "nca_name" VARCHAR(255) NOT NULL,
          "grandfathering_deadline" DATE NOT NULL,
          "transitional_period_months" INTEGER DEFAULT 18,
          "application_status" VARCHAR(50) DEFAULT 'not_started',
          "application_submitted_date" DATE,
          "nca_decision_date" DATE,
          "operating_under_grandfathering" BOOLEAN DEFAULT false,
          "risk_level" VARCHAR(20) DEFAULT 'medium',
          "notes" TEXT,
          "created_at" TIMESTAMP DEFAULT NOW(),
          "updated_at" TIMESTAMP DEFAULT NOW()
        );
      `,
    },
  ];

  for (const table of tableDefinitions) {
    try {
      logger.info(`Ensuring table "${table.name}" exists...`);
      await db.execute(sql.raw(table.sql));
      logger.info(`✅ Table "${table.name}" verified.`);
    } catch (e: any) {
      logger.error(`❌ Table "${table.name}" creation failed: ${e.message}`);
    }
  }

  // -----------------------------------------------------------------------
  // Step 3: Seed Baseline Data
  // -----------------------------------------------------------------------
  let activeOrgId: string;
  try {
    const result = await db.execute(sql`SELECT id FROM org_profiles LIMIT 1;`);
    const rows = (result as any).rows || result;
    activeOrgId = rows.length > 0 ? rows[0].id : uuidv4();
  } catch (e: any) {
    activeOrgId = uuidv4();
  }
  logger.info(`Using OrgProfileId: ${activeOrgId}`);

  // Seed document_versions
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM document_versions`);
    const rows = (res as any).rows || res;
    if (parseInt(rows[0]?.c || "0") === 0) {
      logger.info("Seeding document_versions...");
      await db.execute(sql`
        INSERT INTO document_versions (document_id, document_name, version, effective_date, created_by, status, change_type, change_description, content, checksum)
        VALUES ('v-legal-privacy-001', 'Privacy Policy', '1.0.0', NOW(), 'system', 'published', 'major', 'Initial release', 'Full privacy policy content...', 'sha256:dummyhash')
      `);
      logger.info("✅ document_versions seeded.");
    }
  } catch (e: any) {
    logger.error(`❌ document_versions seed: ${e.message}`);
  }

  // Seed bcdr_plans
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM bcdr_plans`);
    const rows = (res as any).rows || res;
    if (parseInt(rows[0]?.c || "0") === 0) {
      logger.info("Seeding bcdr_plans...");
      await db.execute(sql`
        INSERT INTO bcdr_plans (org_profile_id, plan_name, plan_type, description, scope, rto, rpo, version, status)
        VALUES (${activeOrgId}, 'Enterprise Business Continuity Plan', 'bcp', 'Baseline resilience plan', 'All critical systems', 4, 1, '1.0', 'active')
      `);
      logger.info("✅ bcdr_plans seeded.");
    }
  } catch (e: any) {
    logger.error(`❌ bcdr_plans seed: ${e.message}`);
  }

  // Seed incidents
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM incidents`);
    const rows = (res as any).rows || res;
    if (parseInt(rows[0]?.c || "0") === 0) {
      logger.info("Seeding incidents...");
      await db.execute(sql`
        INSERT INTO incidents (org_profile_id, title, description, severity, status)
        VALUES (${activeOrgId}, 'Initial Compliance Audit', 'Baseline compliance check at platform launch', 'low', 'resolved')
      `);
      logger.info("✅ incidents seeded.");
    }
  } catch (e: any) {
    logger.error(`❌ incidents seed: ${e.message}`);
  }

  // Seed CASP/ESMA
  const caspTables = [
    "casp_authorization_requirements",
    "esma_register_entries",
    "travel_rule_compliance_records",
    "casp_transitional_deadlines",
  ];
  for (const table of caspTables) {
    try {
      const res = await db.execute(sql.raw(`SELECT COUNT(*) as c FROM ${table}`));
      const rows = (res as any).rows || res;
      if (parseInt(rows[0]?.c || "0") === 0) {
        logger.info(`Seeding ${table}...`);
        if (table === "casp_authorization_requirements") {
          await db.execute(
            sql`INSERT INTO casp_authorization_requirements (org_profile_id, requirement_ref, article_reference, category, title, status) VALUES (${activeOrgId}, 'MICA-AUTH-01', 'Article 59', 'Governance', 'Authorization to provide crypto-asset services', 'active')`,
          );
        } else if (table === "esma_register_entries") {
          await db.execute(
            sql`INSERT INTO esma_register_entries (org_profile_id, entry_type, entity_name, member_state, status) VALUES (${activeOrgId}, 'CASP', 'Halogate Limited', 'IE', 'active')`,
          );
        } else if (table === "travel_rule_compliance_records") {
          await db.execute(
            sql`INSERT INTO travel_rule_compliance_records (org_profile_id, counterparty_name, jurisdiction_code, status) VALUES (${activeOrgId}, 'Global Exchange X', 'US', 'compliant')`,
          );
        } else if (table === "casp_transitional_deadlines") {
          await db.execute(
            sql`INSERT INTO casp_transitional_deadlines (org_profile_id, member_state, country_code, nca_name, grandfathering_deadline) VALUES (${activeOrgId}, 'Ireland', 'IE', 'Central Bank of Ireland', '2026-12-31')`,
          );
        }
        logger.info(`✅ ${table} seeded.`);
      }
    } catch (e: any) {
      logger.error(`❌ ${table} seed: ${e.message}`);
    }
  }

  logger.info("\n✅ Schema Sync & Seeding Complete.");
  process.exit(0);
}

run().catch((e) => {
  logger.error(`Fatal error: ${e.message}`);
  process.exit(1);
});
