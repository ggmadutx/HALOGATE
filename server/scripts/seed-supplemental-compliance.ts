import { db } from "../db";
import { sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../logger";

async function run() {
  logger.info("Starting Supplemental Compliance Data Seeding (Audit Readiness)...");

  let activeOrgId: string;
  let activeUserId: string;

  try {
    const orgResult = await db.execute(sql`SELECT id FROM org_profiles LIMIT 1;`);
    const orgRows = (orgResult as any).rows || orgResult;
    activeOrgId = orgRows.length > 0 ? orgRows[0].id : uuidv4();

    const userResult = await db.execute(sql`SELECT id FROM users WHERE role = 'admin' LIMIT 1;`);
    const userRows = (userResult as any).rows || userResult;
    activeUserId =
      userRows.length > 0
        ? userRows[0].id
        : ((await db.execute(sql`SELECT id FROM users LIMIT 1;`)) as any).rows?.[0]?.id || uuidv4();

    logger.info(`Using OrgProfileId: ${activeOrgId}`);
    logger.info(`Using UserId: ${activeUserId}`);
  } catch (e: any) {
    activeOrgId = uuidv4();
    activeUserId = uuidv4();
    logger.error(`Could not query baseline IDs (${e.message}), using fallbacks.`);
  }

  // 1. audit_logs
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM audit_logs`);
    const count = parseInt((res as any).rows?.[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding audit_logs...");
      await db.execute(sql`
        INSERT INTO audit_logs (id, org_profile_id, user_id, action, resource_type, severity, details)
        VALUES 
          (${uuidv4()}, ${activeOrgId}, ${activeUserId}, 'SYSTEM_BOOT', 'PLATFORM', 'info', '{"message": "Platform initialized with sovereign affirmation v4.2"}'),
          (${uuidv4()}, ${activeOrgId}, ${activeUserId}, 'POLICY_PUBLISH', 'POLICY', 'info', '{"policy": "Global Privacy Policy v2026.1"}'),
          (${uuidv4()}, ${activeOrgId}, ${activeUserId}, 'RLS_ENFORCEMENT', 'SECURITY', 'high', '{"status": "Sealed", "scope": "Global"}')
      `);
      logger.info("  ✅ audit_logs seeded.");
    }
  } catch (e: any) {
    logger.error(`  ❌ audit_logs: ${e.message}`);
  }

  // 2. incidents
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM incidents`);
    const count = parseInt((res as any).rows?.[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding incidents...");
      await db.execute(sql`
        INSERT INTO incidents (id, org_profile_id, title, description, severity, status, reported_by)
        VALUES 
          (${uuidv4()}, ${activeOrgId}, 'Mock Ransomware Drill', 'Scheduled simulation of encrypted storage recovery.', 'medium', 'closed', ${activeUserId}),
          (${uuidv4()}, ${activeOrgId}, 'Unauthorized API Access Attempt', 'Detected and blocked 50+ attempts from unknown IP range.', 'high', 'resolved', ${activeUserId})
      `);
      logger.info("  ✅ incidents seeded.");
    }
  } catch (e: any) {
    logger.error(`  ❌ incidents: ${e.message}`);
  }

  // 3. bcdr_plans
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM bcdr_plans`);
    const count = parseInt((res as any).rows?.[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding bcdr_plans...");
      await db.execute(sql`
        INSERT INTO bcdr_plans (id, org_profile_id, plan_name, plan_type, rto, rpo, status, version)
        VALUES 
          (${uuidv4()}, ${activeOrgId}, 'Global Disaster Recovery Plan', 'drp', 4, 1, 'active', '2026.A'),
          (${uuidv4()}, ${activeOrgId}, 'Business Continuity Strategy', 'bcp', 24, 4, 'active', '2026.B')
      `);
      logger.info("  ✅ bcdr_plans seeded.");
    }
  } catch (e: any) {
    logger.error(`  ❌ bcdr_plans: ${e.message}`);
  }

  // 4. document_versions
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM document_versions`);
    const count = parseInt((res as any).rows?.[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding document_versions...");
      await db.execute(sql`
        INSERT INTO document_versions (id, org_profile_id, document_type, document_id, document_name, version, status, changes)
        VALUES 
          (${uuidv4()}, ${activeOrgId}, 'policy', ${uuidv4()}, 'Information Security Policy', '1.0', 'published', 'Initial baseline release'),
          (${uuidv4()}, ${activeOrgId}, 'procedure', ${uuidv4()}, 'Incident Response Procedure', '2.1', 'published', 'Updated escalation paths for 2026 regulations')
      `);
      logger.info("  ✅ document_versions seeded.");
    }
  } catch (e: any) {
    logger.error(`  ❌ document_versions: ${e.message}`);
  }

  // 5. consent_records (biometric_consents & cookie_consents)
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM biometric_consents`);
    const count = parseInt((res as any).rows?.[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding biometric_consents...");
      await db.execute(sql`
        INSERT INTO biometric_consents (id, email, consent_type, purpose, retention_period, consent_given)
        VALUES (${uuidv4()}, 'test-user@example.com', 'facial_recognition', 'Identity verification for high-value transactions', '1 year', true)
      `);
      logger.info("  ✅ biometric_consents seeded.");
    }
  } catch (e: any) {
    logger.error(`  ❌ biometric_consents: ${e.message}`);
  }

  // 6. privacy_notices (stored in policies with specific category)
  try {
    const res = await db.execute(
      sql`SELECT COUNT(*) as c FROM policies WHERE category = 'Privacy'`,
    );
    const count = parseInt((res as any).rows?.[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding privacy_notices (policies)...");
      await db.execute(sql`
        INSERT INTO policies (id, org_profile_id, title, type, category, status, content, version)
        VALUES 
          (${uuidv4()}, ${activeOrgId}, 'Global Privacy Notice', 'privacy_notice', 'Privacy', 'published', 'Comprehensive privacy notice covering global operations.', '2026.1'),
          (${uuidv4()}, ${activeOrgId}, 'California Consumer Privacy Act (CCPA) Notice', 'privacy_notice', 'Privacy', 'published', 'Specific disclosures for California residents.', '2026.1')
      `);
      logger.info("  ✅ privacy_notices seeded.");
    }
  } catch (e: any) {
    logger.error(`  ❌ privacy_notices: ${e.message}`);
  }

  logger.info("\n✅ Supplemental Data Seeding Complete.");
  process.exit(0);
}

run().catch((e) => {
  logger.error(`Fatal error: ${e.message}`);
  process.exit(1);
});
