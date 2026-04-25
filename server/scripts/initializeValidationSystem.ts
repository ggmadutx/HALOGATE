/**
 * Control Mapping Validation System - Initialization Script
 *
 * This script initializes the complete validation system with:
 * - Framework versions for 18 major compliance frameworks
 * - Default validation configuration
 * - Demo expert credentials (for testing/demo purposes)
 *
 * Run this after deployment to set up the validation system.
 *
 * Usage:
 *   npx tsx server/scripts/initializeValidationSystem.ts
 */

import { db } from "../db";
import { FrameworkVersionService } from "../services/frameworkVersionService";
import { ControlValidationService } from "../services/controlValidationService";
import { ExpertReviewService } from "../services/expertReviewService";
import { expertCredentials, users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

async function initializeValidationSystem() {
  logger.info("\n🚀 Initializing Control Mapping Validation System...\n");

  try {
    // Step 1: Seed Framework Versions
    logger.info("📚 Step 1: Seeding framework versions...");
    await FrameworkVersionService.seedFrameworkVersions();

    const frameworks = await FrameworkVersionService.getAllFrameworksWithAlerts();
    logger.info(`   ✅ Seeded ${frameworks.length} frameworks`);

    // Show critical alerts
    const criticalAlerts = await FrameworkVersionService.getCriticalAlerts();
    if (criticalAlerts.length > 0) {
      logger.info(`   ⚠️  ${criticalAlerts.length} critical alerts detected:`);
      criticalAlerts.slice(0, 3).forEach((alert) => {
        logger.info(`      - ${alert.frameworkName}: ${alert.message}`);
      });
    }

    // Step 2: Create Global Validation Configuration
    logger.info("\n⚙️  Step 2: Creating default validation configuration...");
    const config = await ControlValidationService.upsertValidationConfig({
      orgProfileId: null, // Global default
      autoApprovalConfidenceThreshold: 85,
      requireReviewConfidenceThreshold: 85,
      requireMultipleReviewers: false,
      minimumReviewersRequired: 1,
      requireConsensus: false,
      criticalFrameworks: ["SOC2", "ISO27001", "HIPAA", "PCI-DSS", "GDPR", "MiCA", "DORA"],
      criticalControlsRequireExpertReview: true,
      requireCurrentVersionsOnly: false,
      warnOnStalenessThresholdDays: 365,
      requireCertifiedExperts: false,
      acceptedCertifications: [
        "CISSP",
        "CISA",
        "CISM",
        "ISO27001_LA",
        "ISO27001_LI",
        "CRISC",
        "CGEIT",
      ],
      configName: "Global Default Configuration",
      isActive: true,
    });
    logger.info("   ✅ Default configuration created");
    logger.info(`      - Auto-approval threshold: ${config.autoApprovalConfidenceThreshold}%`);
    logger.info(`      - Critical frameworks: ${config.criticalFrameworks?.length || 0}`);

    // Step 3: Create Demo Expert Credentials (optional)
    logger.info("\n👨‍💼 Step 3: Creating demo expert credentials...");
    logger.info("   ℹ️  Skipping - Add credentials via API after creating users");
    logger.info("   Example: POST /api/experts/credentials");
    logger.info(
      '   {\n     "credentialType": "CISSP",\n     "issuingOrganization": "(ISC)²",\n     "issueDate": "2020-01-01",\n     "expiryDate": "2026-01-01",\n     "expertiseAreas": ["SOC2", "ISO27001", "NIST-CSF"]\n   }',
    );

    // Step 4: Display System Status
    logger.info("\n📊 Step 4: System Status Summary\n");

    logger.info("Framework Versions:");
    const frameworkSummary = frameworks.slice(0, 10);
    frameworkSummary.forEach((fw) => {
      const alertCount = fw.alerts.length;
      const alertEmoji = alertCount > 0 ? "⚠️" : "✅";
      logger.info(
        `   ${alertEmoji} ${fw.frameworkName} ${fw.currentVersion} (${fw.daysSinceRelease} days old)`,
      );
      if (fw.isLicensed) {
        logger.info(`      💳 License: ${fw.licenseStatus}`);
      }
    });

    logger.info("\nValidation Configuration:");
    logger.info(
      `   - Auto-approve: Mappings with ≥${config.autoApprovalConfidenceThreshold}% confidence`,
    );
    logger.info(
      `   - Expert review: Mappings with <${config.requireReviewConfidenceThreshold}% confidence`,
    );
    logger.info(`   - Critical frameworks: Always require expert review`);
    logger.info(`   - Multi-reviewer: ${config.requireMultipleReviewers ? "Enabled" : "Disabled"}`);

    logger.info("\n✅ Validation System Initialization Complete!\n");
    logger.info("Next Steps:");
    logger.info("1. Add expert credentials for your compliance team");
    logger.info("2. Configure org-specific thresholds (optional)");
    logger.info("3. Import controls via CSV: POST /api/controls/import/csv");
    logger.info("4. Review pending mappings: GET /api/controls/mappings/pending");
    logger.info("5. Expert reviewers access queue: GET /api/controls/reviews/my-queue\n");
  } catch (error) {
    logger.error("\n❌ Initialization failed:", error);
    throw error;
  }
}

export { initializeValidationSystem };

// Run if called directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  initializeValidationSystem()
    .then(() => {
      logger.info("🎉 All done!\n");
      process.exit(0);
    })
    .catch((error) => {
      logger.error("💥 Fatal error:", error);
      process.exit(1);
    });
}
