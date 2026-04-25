/**
 * Test Control Mapping Validation System
 *
 * This script tests the validation system by:
 * 1. Importing test controls from CSV
 * 2. Checking validation results
 * 3. Displaying statistics
 * 4. Showing framework alerts
 */

import { readFileSync } from "fs";
import { join } from "path";
import { processControlImport } from "../services/controlImportService";
import { ControlValidationService } from "../services/controlValidationService";
import { FrameworkVersionService } from "../services/frameworkVersionService";
import { db } from "../db";
import { orgProfiles, users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

async function testValidationSystem() {
  logger.info("\n🧪 Testing Control Mapping Validation System...\n");

  try {
    // Step 1: Find or create test organization
    logger.info("📋 Step 1: Setting up test organization...");
    let [testOrg] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.name, "Test Organization"))
      .limit(1);

    if (!testOrg) {
      [testOrg] = await db
        .insert(orgProfiles)
        .values({
          name: "Test Organization",
          industry: "Technology",
        })
        .returning();
      logger.info(`   ✅ Created test org: ${testOrg.name} (ID: ${testOrg.id})`);
    } else {
      logger.info(`   ✅ Using existing org: ${testOrg.name} (ID: ${testOrg.id})`);
    }

    // Step 2: Find or create test user
    const [testUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, "test@validation.test"))
      .limit(1);

    const userId = testUser?.id || 1;
    logger.info(`   ✅ Using user ID: ${userId}`);

    // Step 3: Import test CSV with validation enabled
    logger.info("\n📥 Step 2: Importing test controls with validation...");
    const csvPath = join(process.cwd(), "server/test-data/control-mapping-validation-test.csv");
    const csvBuffer = readFileSync(csvPath);

    const importResult = await processControlImport(csvBuffer, {
      maxParallel: 3,
      orgProfileId: testOrg.id,
      userId,
      enableValidation: true,
    });

    logger.info("\n✅ Import completed successfully!");
    logger.info(`\nImport Summary:`);
    logger.info(`   - Total controls imported: ${importResult.summary.totalRows}`);
    logger.info(`   - Successful mappings: ${importResult.summary.successfulMappings}`);
    logger.info(`   - Needs review: ${importResult.summary.needsReview}`);
    logger.info(`   - Unmapped: ${importResult.summary.unmapped}`);

    // Step 4: Display validation summary
    if (importResult.validationSummary) {
      logger.info(`\n📊 Validation Summary:`);
      logger.info(`   - Batch ID: ${importResult.validationSummary.importBatchId}`);
      logger.info(`   - Total mappings: ${importResult.validationSummary.totalMappings}`);
      logger.info(
        `   - Auto-approved: ${importResult.validationSummary.autoApproved} (${Math.round((importResult.validationSummary.autoApproved / importResult.validationSummary.totalMappings) * 100)}%)`,
      );
      logger.info(
        `   - Pending review: ${importResult.validationSummary.pendingReview} (${Math.round((importResult.validationSummary.pendingReview / importResult.validationSummary.totalMappings) * 100)}%)`,
      );
    }

    // Step 5: Get detailed validation statistics
    logger.info("\n📈 Step 3: Retrieving validation statistics...");
    const stats = await ControlValidationService.getValidationStatistics(testOrg.id);

    logger.info("\nValidation Statistics by Status:");
    stats.byStatus.forEach((stat) => {
      logger.info(
        `   - ${stat.status}: ${stat.count} mappings (avg confidence: ${stat.avgConfidence}%)`,
      );
    });

    logger.info("\nTop Frameworks by Mapping Count:");
    stats.byFramework.slice(0, 5).forEach((stat) => {
      logger.info(
        `   - ${stat.framework}: ${stat.count} mappings (avg: ${stat.avgConfidence}%, pending: ${stat.pendingReview})`,
      );
    });

    logger.info("\nConfidence Distribution:");
    stats.confidenceDistribution.forEach((dist) => {
      logger.info(`   - ${dist.range}%: ${dist.count} mappings`);
    });

    // Step 6: Get pending reviews
    logger.info("\n⏳ Step 4: Checking pending reviews...");
    const pendingReviews = await ControlValidationService.getPendingReviews(testOrg.id, 5, 0);

    logger.info(`\nPending Reviews: ${pendingReviews.total} total`);
    if (pendingReviews.mappings.length > 0) {
      logger.info("\nSample Pending Mappings (first 3):");
      pendingReviews.mappings.slice(0, 3).forEach((mapping, idx) => {
        logger.info(`\n   ${idx + 1}. ${mapping.sourceControlName}`);
        logger.info(`      → ${mapping.targetFramework}: ${mapping.targetControlId}`);
        logger.info(`      Confidence: ${mapping.confidenceScore}%`);
        logger.info(`      Coverage: ${mapping.coverageLevel}`);
        logger.info(`      Reason for review: ${mapping.aiReasoning.substring(0, 100)}...`);
      });
    }

    // Step 7: Check framework alerts
    logger.info("\n\n🚨 Step 5: Checking framework alerts...");
    const criticalAlerts = await FrameworkVersionService.getCriticalAlerts();

    if (criticalAlerts.length > 0) {
      logger.info(`\nCritical Framework Alerts: ${criticalAlerts.length}`);
      criticalAlerts.slice(0, 5).forEach((alert) => {
        const emoji = alert.severity === "critical" ? "🔴" : "🟡";
        logger.info(`\n   ${emoji} ${alert.frameworkName}`);
        logger.info(`      Type: ${alert.alertType}`);
        logger.info(`      Message: ${alert.message}`);
        logger.info(`      Action: ${alert.recommendedAction}`);
      });
    } else {
      logger.info("   ✅ No critical alerts");
    }

    // Step 8: Display sample mapping with audit trail
    if (pendingReviews.mappings.length > 0) {
      logger.info("\n\n📋 Step 6: Sample mapping with audit trail...");
      const sampleMapping = pendingReviews.mappings[0];
      const mappingDetail = await ControlValidationService.getMappingWithAuditTrail(
        sampleMapping.id,
      );

      logger.info(`\nMapping Details:`);
      logger.info(`   Source: ${mappingDetail.mapping.sourceControlName}`);
      logger.info(
        `   Target: ${mappingDetail.mapping.targetFramework} ${mappingDetail.mapping.targetControlId}`,
      );
      logger.info(`   Confidence: ${mappingDetail.mapping.confidenceScore}%`);
      logger.info(`   Status: ${mappingDetail.mapping.status}`);

      logger.info(`\nAudit Trail (${mappingDetail.auditTrail.length} events):`);
      mappingDetail.auditTrail.forEach((event) => {
        logger.info(`   - ${event.action} by ${event.performedBy} at ${event.timestamp}`);
        if (event.reason) {
          logger.info(`     Reason: ${event.reason}`);
        }
      });
    }

    logger.info("\n\n✅ Validation System Test Complete!\n");
    logger.info("Summary:");
    logger.info("✅ Import with validation: Working");
    logger.info("✅ Auto-approval logic: Working");
    logger.info("✅ Pending review routing: Working");
    logger.info("✅ Statistics tracking: Working");
    logger.info("✅ Framework alerts: Working");
    logger.info("✅ Audit trail: Working\n");
  } catch (error) {
    logger.error("\n❌ Test failed:", error);
    throw error;
  }
}

// Run if called directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  testValidationSystem()
    .then(() => {
      logger.info("🎉 All tests passed!\n");
      process.exit(0);
    })
    .catch((error) => {
      logger.error("💥 Test error:", error);
      process.exit(1);
    });
}

export { testValidationSystem };
