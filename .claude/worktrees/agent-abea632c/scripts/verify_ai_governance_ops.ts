import { aiGovernanceExporterService } from "../server/services/aiGovernanceExporterService";
import { db } from "../server/db";
import { orgProfiles } from "../shared/schema";
import { logger } from "../server/logger";

/**
 * Verification script for AI Governance Reporting Pipeline
 * 
 * Usage: npx tsx scripts/verify_ai_governance_ops.ts
 */
async function verify() {
  logger.info("Starting AI Governance Operational Verification...");

  // 1. Fetch a test organization
  const [testOrg] = await db.select().from(orgProfiles).limit(1);
  if (!testOrg) {
    logger.error("No organization found to test with.");
    process.exit(1);
  }

  logger.info(`Testing with Org: ${testOrg.name} (${testOrg.id})`);

  try {
    // 2. Test PDF Generation (MILA)
    logger.info("Simulating MILA PDF generation...");
    const milaPdf = await aiGovernanceExporterService.exportAiGovernancePdf(testOrg.id, 'mila');
    logger.info(`MILA PDF generated. Size: ${milaPdf.length} bytes`);

    // 3. Test PDF Generation (EU AI Act)
    logger.info("Simulating EU AI Act PDF generation...");
    const euPdf = await aiGovernanceExporterService.exportAiGovernancePdf(testOrg.id, 'eu-ai-act');
    logger.info(`EU AI Act PDF generated. Size: ${euPdf.length} bytes`);

    // 4. Test Email Digest (Mocked or Real dependent on AWS_SES config)
    logger.info("Triggering monthly digest dispatch...");
    await aiGovernanceExporterService.sendMonthlyGovernanceDigest(testOrg.id);
    logger.info("Digest dispatch logic completed successfully.");

    logger.info("Verification PASSED: All AI Governance Reporting subsystems are operational.");
  } catch (err) {
    logger.error("Verification FAILED:", err);
    process.exit(1);
  }
}

verify().catch(console.error);
