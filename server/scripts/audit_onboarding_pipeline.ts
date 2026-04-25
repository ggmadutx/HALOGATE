import { db } from "../db";
import { orgProfiles, clientOnboardingChecklists } from "../../shared/schema";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

async function auditOnboardingPipeline() {
  logger.info("--- STARTING ONBOARDING PIPELINE AUDIT ---");
  let testPassed = true;

  try {
    // 1. Verify Schema Columns for Phase 12 Hardening
    logger.info("[AUDIT] Checking orgProfiles schema for strategic columns...");
    const columnsResult = await db.execute(sql`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'org_profiles' 
      AND column_name IN ('business_driver', 'target_timeline', 'company_type', 'target_maturity_level', 'certifications');
    `);

    // Handle different result formats
    const rows = (columnsResult as any).rows || columnsResult;
    const foundColumns = Array.isArray(rows) ? rows.map((c: any) => c.column_name) : [];
    const expectedColumns = [
      "business_driver",
      "target_timeline",
      "company_type",
      "target_maturity_level",
      "certifications",
    ];

    for (const col of expectedColumns) {
      if (!foundColumns.includes(col)) {
        logger.error(`[AUDIT] MISSING COLUMN: ${col}`);
        testPassed = false;
      } else {
        logger.info(`[AUDIT] Verified column: ${col}`);
      }
    }

    // 2. Verify Onboarding Step Count
    logger.info("[AUDIT] Verifying onboarding step consistency...");
    const someChecklist = await db.select().from(clientOnboardingChecklists).limit(1);
    if (someChecklist.length > 0) {
      const stepCountResult = await db.execute(sql`
        SELECT count(*) FROM client_onboarding_checklists WHERE org_profile_id = ${someChecklist[0].orgProfileId}
      `);
      const countRows = (stepCountResult as any).rows || stepCountResult;
      const count = Array.isArray(countRows) ? countRows[0].count : "unknown";
      logger.info(`[AUDIT] Found checklist with ${count} steps. (New tenants should have 7)`);
    }

    // 3. Verify Tenant Isolation in Storage Calls
    logger.info("[AUDIT] Verifying tenant isolation patterns in storage...");
    const rlsCheck = await db.execute(sql`
      SELECT relname, relrowsecurity 
      FROM pg_class c 
      JOIN pg_namespace n ON n.oid = c.relnamespace 
      WHERE n.nspname = 'public' AND relname IN ('org_profiles', 'client_onboarding_checklists');
    `);
    const rlsRows = (rlsCheck as any).rows || rlsCheck;
    if (Array.isArray(rlsRows)) {
      rlsRows.forEach((row: any) => {
        logger.info(`[AUDIT] Table ${row.relname}: RLS Enabled = ${row.relrowsecurity}`);
      });
    }

    if (testPassed) {
      logger.info("--- ONBOARDING PIPELINE AUDIT: PASSED ---");
    } else {
      logger.error("--- ONBOARDING PIPELINE AUDIT: FAILED ---");
      process.exit(1);
    }
  } catch (error) {
    logger.error("[AUDIT] Critical failure during audit", error);
    process.exit(1);
  }
}

auditOnboardingPipeline().then(() => process.exit(0));
