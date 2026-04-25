#!/usr/bin/env tsx

/**
 * A/B Test Rollback Script
 *
 * Purpose: Safely rollback a failed A/B test to control version
 * Usage: npx tsx server/scripts/rollback-ab-test.ts <template_name> <test_version>
 *
 * Example:
 *   npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0
 *
 * This will:
 * - Find the control version (usually the one that was active before)
 * - Set control version to 100% traffic with status='active'
 * - Set test version to 0% traffic with status='draft'
 * - Log the rollback for audit trail
 * - Verify the rollback succeeded
 *
 * Safety features:
 * - Automatically identifies control version
 * - Requires confirmation before rollback
 * - Validates versions exist
 * - Provides verification steps
 */

import { db } from "../db";
import { aiPromptTemplates } from "../../shared/schema";
import { eq, and, sql } from "drizzle-orm";
import * as readline from "readline";
import { logger } from "../logger";

// ANSI color codes
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

interface RollbackConfig {
  templateName: string;
  testVersion: string;
}

interface TemplateVersion {
  id: number;
  version: string;
  status: string;
  trafficPercentage: number;
}

/**
 * Parse command line arguments
 */
function parseArguments(): RollbackConfig {
  const args = process.argv.slice(2);

  if (args.length !== 2) {
    logger.error(`${colors.red}${colors.bright}Error: Invalid arguments${colors.reset}`);
    logger.info(`
Usage: npx tsx server/scripts/rollback-ab-test.ts <template_name> <test_version>

Arguments:
  template_name    Name of the template (e.g., 'policy_suggestion')
  test_version     Test version to rollback (e.g., '1.1.0')

Example:
  npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0

This will:
- Deactivate the test version (0% traffic, draft status)
- Restore control version to 100% traffic (active status)
    `);
    process.exit(1);
  }

  const [templateName, testVersion] = args;

  return { templateName, testVersion };
}

/**
 * Fetch all versions for a template
 */
async function fetchAllVersions(templateName: string): Promise<TemplateVersion[]> {
  return await db
    .select({
      id: aiPromptTemplates.id,
      version: aiPromptTemplates.version,
      status: aiPromptTemplates.status,
      trafficPercentage: aiPromptTemplates.trafficPercentage,
    })
    .from(aiPromptTemplates)
    .where(eq(aiPromptTemplates.templateName, templateName))
    .orderBy(aiPromptTemplates.version);
}

/**
 * Identify control version (the one that was active or has highest traffic)
 */
function identifyControlVersion(
  allVersions: TemplateVersion[],
  testVersion: string,
): TemplateVersion | null {
  // First, try to find an 'active' version that's not the test version
  const activeVersion = allVersions.find((v) => v.status === "active" && v.version !== testVersion);
  if (activeVersion) return activeVersion;

  // If no active version, find the version with highest traffic (excluding test)
  const versionsExcludingTest = allVersions.filter((v) => v.version !== testVersion);
  if (versionsExcludingTest.length === 0) return null;

  return versionsExcludingTest.reduce((prev, current) =>
    current.trafficPercentage > prev.trafficPercentage ? current : prev,
  );
}

/**
 * Display rollback plan
 */
function displayRollbackPlan(
  config: RollbackConfig,
  allVersions: TemplateVersion[],
  controlVersion: TemplateVersion,
) {
  logger.info(
    `\n${colors.bright}${colors.red}═══════════════════════════════════════════════════════════${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.red}         A/B Test Rollback - Change Summary${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.red}═══════════════════════════════════════════════════════════${colors.reset}\n`,
  );

  logger.info(`${colors.bright}Template:${colors.reset} ${config.templateName}\n`);

  logger.info(`${colors.bright}Current State:${colors.reset}\n`);
  allVersions.forEach((v) => {
    const statusColor =
      v.status === "active" ? colors.green : v.status === "testing" ? colors.yellow : colors.dim;
    logger.info(
      `  v${v.version}: ${statusColor}${v.status.padEnd(10)}${colors.reset} ${v.trafficPercentage}% traffic`,
    );
  });

  logger.info(`\n${colors.bright}After Rollback:${colors.reset}\n`);
  allVersions.forEach((v) => {
    if (v.version === controlVersion.version) {
      logger.info(
        `  v${v.version}: ${colors.green}${colors.bright}active     100% traffic ← RESTORED${colors.reset}`,
      );
    } else if (v.version === config.testVersion) {
      logger.info(
        `  v${v.version}: ${colors.red}draft      0% traffic ← DEACTIVATED${colors.reset}`,
      );
    } else {
      logger.info(
        `  v${v.version}: ${colors.dim}${v.status.padEnd(10)} ${v.trafficPercentage}% traffic${colors.reset}`,
      );
    }
  });

  logger.info();
}

/**
 * Prompt user for confirmation
 */
async function confirmRollback(): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(
      `${colors.yellow}${colors.bright}⚠️  Proceed with rollback? (yes/no): ${colors.reset}`,
      (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === "yes");
      },
    );
  });
}

/**
 * Execute the rollback
 */
async function executeRollback(
  config: RollbackConfig,
  controlVersion: TemplateVersion,
  testTemplate: TemplateVersion,
): Promise<void> {
  logger.info(`\n${colors.cyan}Executing rollback...${colors.reset}\n`);

  // Step 1: Restore control version to 100%
  logger.info(
    `  ${colors.bright}Step 1:${colors.reset} Restoring control v${controlVersion.version} to 100%...`,
  );
  await db
    .update(aiPromptTemplates)
    .set({
      status: "active",
      trafficPercentage: 100,
      updatedAt: new Date(),
    })
    .where(eq(aiPromptTemplates.id, controlVersion.id));
  logger.info(`  ${colors.green}✓${colors.reset} Control restored to active at 100%`);

  // Step 2: Deactivate test version
  logger.info(
    `\n  ${colors.bright}Step 2:${colors.reset} Deactivating test v${config.testVersion}...`,
  );
  await db
    .update(aiPromptTemplates)
    .set({
      status: "draft",
      trafficPercentage: 0,
      updatedAt: new Date(),
    })
    .where(eq(aiPromptTemplates.id, testTemplate.id));
  logger.info(`  ${colors.green}✓${colors.reset} Test version deactivated`);

  logger.info();
}

/**
 * Verify the rollback
 */
async function verifyRollback(
  config: RollbackConfig,
  controlVersion: TemplateVersion,
): Promise<boolean> {
  logger.info(`${colors.cyan}Verifying rollback...${colors.reset}\n`);

  const allVersions = await fetchAllVersions(config.templateName);

  let success = true;

  const control = allVersions.find((v) => v.version === controlVersion.version);
  const test = allVersions.find((v) => v.version === config.testVersion);

  // Verify control
  if (control?.status === "active" && control?.trafficPercentage === 100) {
    logger.info(
      `  ${colors.green}✓${colors.reset} Control v${controlVersion.version}: active at 100%`,
    );
  } else {
    logger.info(
      `  ${colors.red}✗${colors.reset} Control v${controlVersion.version}: VERIFICATION FAILED`,
    );
    success = false;
  }

  // Verify test
  if (test?.status === "draft" && test?.trafficPercentage === 0) {
    logger.info(`  ${colors.green}✓${colors.reset} Test v${config.testVersion}: draft at 0%`);
  } else {
    logger.info(`  ${colors.red}✗${colors.reset} Test v${config.testVersion}: VERIFICATION FAILED`);
    success = false;
  }

  logger.info();
  return success;
}

/**
 * Display next steps
 */
function displayNextSteps(config: RollbackConfig, controlVersion: TemplateVersion) {
  logger.info(`${colors.bright}${colors.green}Next Steps:${colors.reset}\n`);

  logger.info(`1. ${colors.bright}Verify system stability${colors.reset}`);
  logger.info(`   • Monitor dashboard for next 1 hour`);
  logger.info(`   • Confirm quality metrics are stable`);
  logger.info(`   • Check for any user-reported issues\n`);

  logger.info(`2. ${colors.bright}Analyze test failure${colors.reset}`);
  logger.info(`   • Review why v${config.testVersion} underperformed`);
  logger.info(`   • Check qualitative feedback for patterns`);
  logger.info(`   • Document lessons learned\n`);

  logger.info(`3. ${colors.bright}Plan improvements${colors.reset}`);
  logger.info(
    `   • Review prompt engineering guide: ${colors.cyan}docs/AI_PROMPT_ENGINEERING_GUIDE.md${colors.reset}`,
  );
  logger.info(`   • Create improved version addressing failure reasons`);
  logger.info(`   • Consider smaller incremental changes\n`);

  logger.info(`4. ${colors.bright}When ready to retry${colors.reset}`);
  logger.info(`   • Create new improved version (e.g., v1.1.1 or v1.2.0)`);
  logger.info(`   • Seed the new template version`);
  logger.info(`   • Start new A/B test with smaller traffic split (10-20%)`);
  logger.info(
    `   ${colors.cyan}npx tsx server/scripts/activate-ab-test.ts ${config.templateName} ${controlVersion.version} <new_version> 10${colors.reset}\n`,
  );
}

/**
 * Main execution
 */
async function main() {
  logger.info(`${colors.bright}${colors.red}A/B Test Rollback Tool${colors.reset}\n`);

  try {
    const config = parseArguments();

    // Fetch all versions
    logger.info(`${colors.cyan}Fetching template versions...${colors.reset}\n`);
    const allVersions = await fetchAllVersions(config.templateName);

    if (allVersions.length === 0) {
      logger.error(
        `${colors.red}${colors.bright}Error: No versions found for template "${config.templateName}"${colors.reset}\n`,
      );
      process.exit(1);
    }

    // Find test version
    const testTemplate = allVersions.find((v) => v.version === config.testVersion);

    if (!testTemplate) {
      logger.error(
        `${colors.red}${colors.bright}Error: Test version ${config.testVersion} not found${colors.reset}\n`,
      );
      process.exit(1);
    }

    // Identify control version
    const controlVersion = identifyControlVersion(allVersions, config.testVersion);

    if (!controlVersion) {
      logger.error(
        `${colors.red}${colors.bright}Error: Could not identify control version${colors.reset}`,
      );
      logger.info(`\nAvailable versions:`);
      allVersions.forEach((v) => {
        logger.info(`  - v${v.version} (${v.status}, ${v.trafficPercentage}%)`);
      });
      logger.info(`\nPlease manually specify which version to restore to 100%.`);
      logger.info(
        `Use: ${colors.cyan}npx tsx server/scripts/promote-ab-test.ts ${config.templateName} <version>${colors.reset}\n`,
      );
      process.exit(1);
    }

    // Display plan
    displayRollbackPlan(config, allVersions, controlVersion);

    // Get confirmation
    const confirmed = await confirmRollback();

    if (!confirmed) {
      logger.info(`\n${colors.yellow}Rollback cancelled by user${colors.reset}\n`);
      process.exit(0);
    }

    // Execute rollback
    await executeRollback(config, controlVersion, testTemplate);

    // Verify
    const verified = await verifyRollback(config, controlVersion);

    if (!verified) {
      logger.info(`${colors.red}${colors.bright}⚠️  Rollback verification failed!${colors.reset}`);
      logger.info(`${colors.red}Please check the database manually.${colors.reset}\n`);
      process.exit(1);
    }

    // Success!
    logger.info(`${colors.green}${colors.bright}✅ Rollback Successful!${colors.reset}\n`);

    // Display next steps
    displayNextSteps(config, controlVersion);

    logger.info(
      `${colors.bright}${colors.green}════════════════════════════════════════════════════════════${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}  ${config.templateName} rolled back to v${controlVersion.version}${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}════════════════════════════════════════════════════════════${colors.reset}\n`,
    );

    process.exit(0);
  } catch (error) {
    logger.error(`\n${colors.red}${colors.bright}Error during rollback:${colors.reset}`);
    logger.error(error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { executeRollback, verifyRollback };
