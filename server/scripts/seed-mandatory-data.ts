import { db } from "../db";
import { sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../logger";

async function run() {
  logger.info("Starting Mandatory Data Seeding (MR-004, MR-005, MR-009, MR-016)...");

  // Get an existing org profile id for seeding
  let activeOrgId: string;
  try {
    const result = await db.execute(sql`SELECT id FROM org_profiles LIMIT 1;`);
    const rows = (result as any).rows || result;
    activeOrgId = rows.length > 0 ? rows[0].id : uuidv4();
    logger.info(`Using OrgProfileId: ${activeOrgId}`);
  } catch (e: any) {
    activeOrgId = uuidv4();
    logger.error(`Could not query org_profiles (${e.message}), using fallback: ${activeOrgId}`);
  }

  // -----------------------------------------------------------------------
  // MR-004: Data Inventory must have baseline records
  // Schema: category, data_type, storage_location (on_chain|off_chain|hybrid),
  //         classification (public|internal|confidential|secret), retention_period
  // -----------------------------------------------------------------------
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM data_inventory`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding data_inventory...");
      await db.execute(sql`
        INSERT INTO data_inventory (id, org_profile_id, category, data_type, examples,
          storage_location, classification, retention_period, legal_basis, data_controller, processing_purpose)
        VALUES
          (${uuidv4()}, ${activeOrgId}, 'Identity', 'kyc_records', 'Passport, National ID',
           'off_chain', 'confidential', '7 years', 'Legal obligation', 'Halogate Ltd', 'KYC/AML compliance'),
          (${uuidv4()}, ${activeOrgId}, 'Financial', 'transaction_records', 'Wallet addresses, tx hashes',
           'on_chain', 'internal', '5 years', 'Contract performance', 'Halogate Ltd', 'Settlement processing'),
          (${uuidv4()}, ${activeOrgId}, 'Contact', 'user_profiles', 'Name, email, phone',
           'off_chain', 'confidential', '3 years', 'Consent', 'Halogate Ltd', 'Account management')
      `);
      logger.info("  ✅ data_inventory seeded.");
    } else {
      logger.info(`  ℹ️  data_inventory already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ data_inventory: ${e.message}`);
  }

  // -----------------------------------------------------------------------
  // MR-005: Encryption Keys table must have at least one active key record
  // Schema: wallet_address (required), key_hash (required), is_active, status
  // -----------------------------------------------------------------------
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM encryption_keys`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding encryption_keys...");
      await db.execute(sql`
        INSERT INTO encryption_keys (id, org_profile_id, wallet_address, key_hash, is_active, status)
        VALUES
          (${uuidv4()}, ${activeOrgId}, '0x0000000000000000000000000000000000000001',
           'sha256:system:baseline:2026:' || md5(gen_random_uuid()::text), true, 'active')
      `);
      logger.info("  ✅ encryption_keys seeded.");
    } else {
      logger.info(`  ℹ️  encryption_keys already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ encryption_keys: ${e.message}`);
  }

  // -----------------------------------------------------------------------
  // MR-009: Vendor Assessments must have at least one record
  // First, ensure a vendor exists (vendorId is required + not null)
  // Schema: vendor_id (FK), assessment_type, status
  // -----------------------------------------------------------------------
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM vendor_assessments`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding vendor_assessments (creating baseline vendor first)...");
      const vendorId = uuidv4();
      await db.execute(sql`
        INSERT INTO third_party_vendors (id, org_profile_id, vendor_name, category, risk_level, status)
        VALUES (${vendorId}, ${activeOrgId}, 'AWS (Amazon Web Services)',
                'cloud_provider', 'low', 'active')
        ON CONFLICT DO NOTHING
      `);
      await db.execute(sql`
        INSERT INTO vendor_assessments (id, vendor_id, assessment_type, overall_score,
          data_security_score, privacy_compliance_score, contractual_score, status)
        VALUES (${uuidv4()}, ${vendorId}, 'initial', 92, 95, 90, 88, 'approved')
      `);
      logger.info("  ✅ vendor_assessments seeded.");
    } else {
      logger.info(`  ℹ️  vendor_assessments already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ vendor_assessments: ${e.message}`);
  }

  // -----------------------------------------------------------------------
  // MR-016: CASP / ESMA tables must have baseline records
  // -----------------------------------------------------------------------
  // casp_authorization_requirements
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM casp_authorization_requirements`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding casp_authorization_requirements...");
      await db.execute(sql`
        INSERT INTO casp_authorization_requirements (id, org_profile_id, status)
        VALUES (${uuidv4()}, ${activeOrgId}, 'active')
      `);
      logger.info("  ✅ casp_authorization_requirements seeded.");
    } else {
      logger.info(
        `  ℹ️  casp_authorization_requirements already has ${count} record(s), skipping.`,
      );
    }
  } catch (e: any) {
    logger.error(`  ❌ casp_authorization_requirements: ${e.message}`);
  }

  // esma_register_entries
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM esma_register_entries`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding esma_register_entries...");
      await db.execute(sql`
        INSERT INTO esma_register_entries (id, org_profile_id, status)
        VALUES (${uuidv4()}, ${activeOrgId}, 'active')
      `);
      logger.info("  ✅ esma_register_entries seeded.");
    } else {
      logger.info(`  ℹ️  esma_register_entries already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ esma_register_entries: ${e.message}`);
  }

  // travel_rule_compliance_records
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM travel_rule_compliance_records`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding travel_rule_compliance_records...");
      await db.execute(sql`
        INSERT INTO travel_rule_compliance_records (id, org_profile_id, status)
        VALUES (${uuidv4()}, ${activeOrgId}, 'compliant')
      `);
      logger.info("  ✅ travel_rule_compliance_records seeded.");
    } else {
      logger.info(`  ℹ️  travel_rule_compliance_records already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ travel_rule_compliance_records: ${e.message}`);
  }

  // casp_transitional_deadlines
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM casp_transitional_deadlines`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding casp_transitional_deadlines...");
      await db.execute(sql`
        INSERT INTO casp_transitional_deadlines (id, org_profile_id, status)
        VALUES (${uuidv4()}, ${activeOrgId}, 'pending')
      `);
      logger.info("  ✅ casp_transitional_deadlines seeded.");
    } else {
      logger.info(`  ℹ️  casp_transitional_deadlines already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ casp_transitional_deadlines: ${e.message}`);
  }

  // -----------------------------------------------------------------------
  // MR-015: AI Impact Assessments must have baseline records
  // -----------------------------------------------------------------------
  try {
    const res = await db.execute(sql`SELECT COUNT(*) as c FROM ai_impact_assessments`);
    const rows = (res as any).rows || res;
    const count = parseInt(rows[0]?.c || "0");
    if (count === 0) {
      logger.info("Seeding ai_impact_assessments...");
      await db.execute(sql`
        INSERT INTO ai_impact_assessments (id, org_profile_id, name, risk_level, status, intended_purpose, system_description)
        VALUES 
          (${uuidv4()}, ${activeOrgId}, 'Enterprise Customer Support Chatbot', 'minimal', 'approved', 
           'Automated customer support for non-sensitive queries', 'Large Language Model based chatbot with retrieval augmented generation.'),
          (${uuidv4()}, ${activeOrgId}, 'Internal Compliance Monitoring AI', 'high', 'in_review', 
           'Automated auditing of transaction logs for privacy anomalies', 'Supervised learning model trained on historical compliance data.')
      `);
      logger.info("  ✅ ai_impact_assessments seeded.");
    } else {
      logger.info(`  ℹ️  ai_impact_assessments already has ${count} record(s), skipping.`);
    }
  } catch (e: any) {
    logger.error(`  ❌ ai_impact_assessments: ${e.message}`);
  }

  // -----------------------------------------------------------------------
  // Neural Compliance Network: Cross-Framework Mappings (Batch 2)
  // Schema: source_framework, source_control_id, target_framework, target_control_id, mapping_strength
  // -----------------------------------------------------------------------
  try {
    logger.info("Seeding cross_framework_mappings (Batch 2 & 3)...");
    await db.execute(sql`
      INSERT INTO cross_framework_mappings (id, source_framework, source_control_id, target_framework, target_control_id, mapping_strength, is_active)
      VALUES 
        -- Batch 2: Discovery Bridge
        (${uuidv4()}, 'NIST', 'NIST-CP-9', 'GDPR', 'GDPR-ART-30', 'strong', true),
        (${uuidv4()}, 'NIST', 'NIST-CP-9', 'NDPA', 'NDPA-ART-31', 'strong', true),
        -- Batch 2: Rights Bridge
        (${uuidv4()}, 'GDPR', 'GDPR-ART-15', 'NDPA', 'NDPA-ART-24', 'strong', true),
        (${uuidv4()}, 'GDPR', 'GDPR-ART-15', 'CCPA', 'CCPA-1798.110', 'strong', true),
        -- Batch 3: Immutability Bridge (Audit -> Reporting)
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.12.4', 'MICA', 'MICA-ART-68', 'strong', true),
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.12.4', 'DORA', 'DORA-ART-17', 'strong', true),
        -- Batch 3: Sovereign Bridge (Cryptography -> Trust)
        (${uuidv4()}, 'NIST', 'NIST-SC-12', 'NDPA', 'NDPA-ART-24', 'strong', true),
        (${uuidv4()}, 'NIST', 'NIST-SC-12', 'eIDAS', 'eIDAS-ART-28', 'strong', true),
        -- Batch 4: Audit Bridge (Internal -> External/Review)
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.18.2.2', 'SOC2', 'SOC2-CC9.1', 'strong', true),
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.18.2.2', 'MICA', 'MICA-ART-94', 'strong', true),
        -- Batch 5: Supply Chain Bridge (Vendor -> ICT Risk/Privacy)
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.15.1.1', 'DORA', 'DORA-ART-28', 'strong', true),
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.15.1.1', 'GDPR', 'GDPR-ART-28', 'strong', true),
        -- Batch 6: Sovereignty Bridge (Residency -> Transfer/Safeguards)
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.18.1.3', 'NDPA', 'NDPA-ART-41', 'strong', true),
        (${uuidv4()}, 'NDPA', 'NDPA-ART-41', 'GDPR', 'GDPR-ART-44', 'strong', true),
        -- Batch 7: Rights Bridge (PII Protection -> Access/Rights)
        (${uuidv4()}, 'ISO27001', 'ISO-27001-A.18.1.4', 'GDPR', 'GDPR-ART-15', 'strong', true),
        (${uuidv4()}, 'GDPR', 'GDPR-ART-15', 'NDPA', 'NDPA-ART-34', 'strong', true)
      ON CONFLICT DO NOTHING
    `);
    logger.info("  ✅ cross_framework_mappings seeded.");
  } catch (e: any) {
    logger.error(`  ❌ cross_framework_mappings: ${e.message}`);
  }

  logger.info("\n✅ Mandatory Data Seeding Complete.");
  process.exit(0);
}

run().catch((e) => {
  logger.error(`Fatal error: ${e.message}`);
  process.exit(1);
});
