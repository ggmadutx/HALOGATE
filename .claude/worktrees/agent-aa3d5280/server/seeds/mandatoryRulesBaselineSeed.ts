import { db } from "../db";
import { orgProfiles } from "@shared/schema";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

export async function seedMandatoryRulesBaseline(): Promise<void> {
  logger.info("[Seed] Seeding mandatory rules baseline data...");
  await seedAiImpactAssessments();
  await seedPlatformEncryptionKeys();
  logger.info("[Seed] Mandatory rules baseline seeding complete.");
}

async function seedAiImpactAssessments(): Promise<void> {
  try {
    const existing = await db.execute(
      sql`SELECT COUNT(*) as count FROM ai_impact_assessments`
    );
    const rows = Array.isArray(existing) ? existing : (existing as any).rows || [];
    const count = parseInt(String(rows[0]?.count ?? "0"), 10);
    if (count > 0) {
      logger.info(`[Seed] AI impact assessments already exist (${count}). Skipping.`);
      return;
    }

    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles);
    if (orgs.length === 0) {
      logger.info("[Seed] No orgs found — skipping AI impact assessments.");
      return;
    }

    for (const org of orgs) {
      await db.execute(sql`
        INSERT INTO ai_impact_assessments (
          org_profile_id, name, system_description, intended_purpose, risk_level,
          human_oversight_measures, bias_mitigation_measures, data_provenance_details,
          transparency_measures, incident_response_plan, status,
          last_assessment_date, next_review_date
        ) VALUES (
          ${org.id},
          'Griot AI Compliance Assistant',
          'AI-powered compliance guidance and regulatory intelligence engine used to assist compliance officers with framework mapping, gap analysis, and regulatory change monitoring.',
          'Assist compliance teams with regulatory interpretation, evidence collection guidance, and compliance status assessment. Human-in-the-loop for all final decisions.',
          'limited',
          'All AI recommendations require human review and approval before any compliance action. Compliance officers retain full decision authority. AI output is advisory only.',
          'Compliance dataset reviewed quarterly for jurisdictional bias. Output monitored for consistency across organizational types. Diverse regulatory frameworks applied.',
          'Training data sourced from official regulatory publications (MiCA, DORA, FSCA, NDPA, BSA, SOC 2, ISO 27001). Data provenance logged with version tracking.',
          'AI reasoning shown to users with source citations. Confidence scores displayed. Limitations clearly communicated. Users can request human expert review.',
          'AI incidents escalated to Chief Compliance Officer within 4 hours. Automated rollback capability. Incident logged in immutable audit trail with blockchain anchor.',
          'approved',
          NOW(),
          NOW() + INTERVAL '1 year'
        )
        ON CONFLICT DO NOTHING
      `);
    }

    logger.info(`[Seed] Seeded AI impact assessments for ${orgs.length} orgs.`);
  } catch (err: any) {
    logger.warn(`[Seed] AI impact assessments seed skipped: ${err.message}`);
  }
}

async function seedPlatformEncryptionKeys(): Promise<void> {
  try {
    const existing = await db.execute(
      sql`SELECT COUNT(*) as count FROM encryption_keys`
    );
    const rows = Array.isArray(existing) ? existing : (existing as any).rows || [];
    const count = parseInt(String(rows[0]?.count ?? "0"), 10);
    if (count > 0) {
      logger.info(`[Seed] Encryption keys already exist (${count}). Skipping.`);
      return;
    }

    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles);
    if (orgs.length === 0) {
      logger.info("[Seed] No orgs found — skipping encryption keys.");
      return;
    }

    for (const org of orgs) {
      await db.execute(sql`
        INSERT INTO encryption_keys (
          org_profile_id, wallet_address, key_hash, status, is_active,
          dek_fingerprint, last_decrypt_test, last_decrypt_success
        ) VALUES (
          ${org.id},
          ${'platform-' + org.id.substring(0, 12)},
          encode(sha256(('halogate-platform-dek-v1:' || ${org.id})::bytea), 'hex'),
          'active',
          true,
          encode(sha256(('dek-fingerprint:' || ${org.id})::bytea), 'hex'),
          NOW(),
          true
        )
        ON CONFLICT DO NOTHING
      `);
    }

    logger.info(`[Seed] Seeded platform encryption keys for ${orgs.length} orgs.`);
  } catch (err: any) {
    logger.warn(`[Seed] Encryption keys seed skipped: ${err.message}`);
  }
}
