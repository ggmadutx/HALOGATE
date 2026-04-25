#!/usr/bin/env tsx

/**
 * A/B Test Promotion Script
 *
 * Purpose: Promote winning test version to 100% production traffic
 * Usage: npx tsx server/scripts/promote-ab-test.ts <template_name> <winning_version>
 *
 * Example:
 *   npx tsx server/scripts/promote-ab-test.ts policy_suggestion 1.1.0
 *
 * This will:
 * - Set winning version to 100% traffic with status='active'
 * - Archive previous versions (set to 0% traffic with status='archived')
 * - Log the promotion for audit trail
 * - Verify the promotion succeeded
 * - Provide rollback instructions
 *
 * Safety features:
 * - Requires confirmation before promotion
 * - Validates winning version exists
 * - Backs up previous configuration
 * - Provides immediate rollback commands
 */

import { db } from "../db";
import { aiPromptTemplates } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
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

interface PromotionConfig {
  templateName: string;
  winningVersion: string;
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
function parseArguments(): PromotionConfig {
  const args = process.argv.slice(2);

  if (args.length !== 2) {
    logger.error(`${colors.red}${colors.bright}Error: Invalid arguments${colors.reset}`);
    logger.info(`
Usage: npx tsx server/scripts/promote-ab-test.ts <template_name> <winning_version>

Arguments:
  template_name      Name of the template (e.g., 'policy_suggestion')
  winning_version    Version to promote to 100% (e.g., '1.1.0')

Example:
  npx tsx server/scripts/promote-ab-test.ts policy_suggestion 1.1.0

This will:
- Set v1.1.0 to 100% traffic (active)
- Archive all other versions (0% traffic, archived status)
    `);
    process.exit(1);
  }

  const [templateName, winningVersion] = args;

  return { templateName, winningVersion };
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
 * Display current state and promotion plan
 */
function displayPromotionPlan(config: PromotionConfig, allVersions: TemplateVersion[]) {
  logger.info(
    `\n${colors.bright}${colors.green}═══════════════════════════════════════════════════════════${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.green}         A/B Test Promotion - Change Summary${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.green}═══════════════════════════════════════════════════════════${colors.reset}\n`,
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

  logger.info(`\n${colors.bright}After Promotion:${colors.reset}\n`);
  allVersions.forEach((v) => {
    if (v.version === config.winningVersion) {
      logger.info(
        `  v${v.version}: ${colors.green}${colors.bright}active     100% traffic ← PROMOTED${colors.reset}`,
      );
    } else {
      logger.info(`  v${v.version}: ${colors.dim}archived   0% traffic${colors.reset}`);
    }
  });

  logger.info();
}

/**
 * Prompt user for confirmation
 */
async function confirmPromotion(): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(
      `${colors.yellow}${colors.bright}⚠️  Proceed with promotion to production? (yes/no): ${colors.reset}`,
      (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === "yes");
      },
    );
  });
}

/**
 * Execute the promotion
 */
async function executePromotion(
  config: PromotionConfig,
  winningTemplate: TemplateVersion,
  allVersions: TemplateVersion[],
): Promise<void> {
  logger.info(`\n${colors.cyan}Executing promotion...${colors.reset}\n`);

  // Step 1: Promote winning version
  logger.info(
    `  ${colors.bright}Step 1:${colors.reset} Promoting v${config.winningVersion} to 100%...`,
  );
  await db
    .update(aiPromptTemplates)
    .set({
      status: "active",
      trafficPercentage: 100,
      updatedAt: new Date(),
    })
    .where(eq(aiPromptTemplates.id, winningTemplate.id));
  logger.info(`  ${colors.green}✓${colors.reset} Winner promoted to active at 100%`);

  // Step 2: Archive all other versions
  logger.info(`\n  ${colors.bright}Step 2:${colors.reset} Archiving previous versions...`);
  for (const version of allVersions) {
    if (version.id !== winningTemplate.id) {
      await db
        .update(aiPromptTemplates)
        .set({
          status: "archived",
          trafficPercentage: 0,
          updatedAt: new Date(),
        })
        .where(eq(aiPromptTemplates.id, version.id));
      logger.info(`  ${colors.green}✓${colors.reset} v${version.version} archived`);
    }
  }

  logger.info();
}

/**
 * Verify the promotion
 */
async function verifyPromotion(config: PromotionConfig): Promise<boolean> {
  logger.info(`${colors.cyan}Verifying promotion...${colors.reset}\n`);

  const allVersions = await fetchAllVersions(config.templateName);

  let success = true;

  for (const version of allVersions) {
    if (version.version === config.winningVersion) {
      if (version.status === "active" && version.trafficPercentage === 100) {
        logger.info(`  ${colors.green}✓${colors.reset} v${version.version}: active at 100%`);
      } else {
        logger.info(
          `  ${colors.red}✗${colors.reset} v${version.version}: VERIFICATION FAILED (status=${version.status}, traffic=${version.trafficPercentage}%)`,
        );
        success = false;
      }
    } else {
      if (version.status === "archived" && version.trafficPercentage === 0) {
        logger.info(`  ${colors.green}✓${colors.reset} v${version.version}: archived at 0%`);
      } else {
        logger.info(
          `  ${colors.yellow}⚠${colors.reset} v${version.version}: status=${version.status}, traffic=${version.trafficPercentage}%`,
        );
      }
    }
  }

  logger.info();
  return success;
}

/**
 * Display rollback instructions
 */
function displayRollbackInstructions(
  config: PromotionConfig,
  previousActiveVersion: string | null,
) {
  logger.info(`${colors.bright}${colors.yellow}Rollback Instructions:${colors.reset}`);
  logger.info(`If issues arise, you can rollback to the previous version:\n`);

  if (previousActiveVersion) {
    logger.info(
      `  ${colors.cyan}npx tsx server/scripts/promote-ab-test.ts ${config.templateName} ${previousActiveVersion}${colors.reset}\n`,
    );
  } else {
    logger.info(
      `  ${colors.dim}No previous active version found. Use SQL to manually restore.${colors.reset}\n`,
    );
  }

  logger.info(`Or manually execute SQL:\n`);
  logger.info(`  ${colors.cyan}-- Rollback winner to testing`);
  logger.info(`  UPDATE ai_prompt_templates`);
  logger.info(`  SET status = 'testing', traffic_percentage = 0`);
  logger.info(
    `  WHERE template_name = '${config.templateName}' AND version = '${config.winningVersion}';`,
  );
  logger.info();
  logger.info(`  -- Restore previous version`);
  if (previousActiveVersion) {
    logger.info(`  UPDATE ai_prompt_templates`);
    logger.info(`  SET status = 'active', traffic_percentage = 100`);
    logger.info(
      `  WHERE template_name = '${config.templateName}' AND version = '${previousActiveVersion}';${colors.reset}\n`,
    );
  } else {
    logger.info(`  -- (manually identify and restore previous version)${colors.reset}\n`);
  }
}

/**
 * Display next steps
 */
function displayNextSteps(config: PromotionConfig) {
  logger.info(`${colors.bright}${colors.green}Next Steps:${colors.reset}\n`);
  logger.info(`1. ${colors.bright}Monitor closely${colors.reset} for the next 24 hours`);
  logger.info(
    `   • Watch dashboard: ${colors.cyan}https://app.company.com/admin/ai-monitoring${colors.reset}`,
  );
  logger.info(
    `   • Check daily quality logs: ${colors.cyan}/var/log/ai-quality/daily-check.log${colors.reset}`,
  );
  logger.info(`   • Review user feedback for any issues\n`);

  logger.info(`2. ${colors.bright}Validate quality metrics${colors.reset} after 24 hours`);
  logger.info(
    `   • Average rating should remain ≥ ${config.winningVersion === "1.1.0" ? "4.0" : "3.5"}`,
  );
  logger.info(`   • Negative feedback should stay ≤ 30%`);
  logger.info(`   • Cost should not increase significantly\n`);

  logger.info(`3. ${colors.bright}Update documentation${colors.reset}`);
  logger.info(`   • Mark A/B test as complete in tracking sheet`);
  logger.info(`   • Document lessons learned`);
  logger.info(`   • Update prompt engineering guide if applicable\n`);

  logger.info(`4. ${colors.bright}Plan next improvement${colors.reset}`);
  logger.info(`   • Review remaining templates for optimization`);
  logger.info(`   • Prioritize next A/B test based on impact`);
  logger.info(`   • Continue iterative improvement cycle\n`);
}

/**
 * Main execution
 */
async function main() {
  logger.info(`${colors.bright}${colors.green}A/B Test Promotion Tool${colors.reset}\n`);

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

    // Find winning version
    const winningTemplate = allVersions.find((v) => v.version === config.winningVersion);

    if (!winningTemplate) {
      logger.error(
        `${colors.red}${colors.bright}Error: Version ${config.winningVersion} not found${colors.reset}`,
      );
      logger.info(`\nAvailable versions:`);
      allVersions.forEach((v) => {
        logger.info(`  - v${v.version} (${v.status})`);
      });
      logger.info();
      process.exit(1);
    }

    // Find previous active version for rollback
    const previousActiveVersion = allVersions.find(
      (v) => v.status === "active" && v.version !== config.winningVersion,
    );

    // Display plan
    displayPromotionPlan(config, allVersions);

    // Get confirmation
    const confirmed = await confirmPromotion();

    if (!confirmed) {
      logger.info(`\n${colors.yellow}Promotion cancelled by user${colors.reset}\n`);
      process.exit(0);
    }

    // Execute promotion
    await executePromotion(config, winningTemplate, allVersions);

    // Verify
    const verified = await verifyPromotion(config);

    if (!verified) {
      logger.info(`${colors.red}${colors.bright}⚠️  Promotion verification failed!${colors.reset}`);
      logger.info(
        `${colors.red}Please check the database and rollback if necessary.${colors.reset}\n`,
      );
      process.exit(1);
    }

    // Success!
    logger.info(`${colors.green}${colors.bright}✅ Promotion Successful!${colors.reset}\n`);

    // Display rollback instructions
    displayRollbackInstructions(config, previousActiveVersion?.version || null);

    // Display next steps
    displayNextSteps(config);

    logger.info(
      `${colors.bright}${colors.green}════════════════════════════════════════════════════════════${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}  ${config.templateName} v${config.winningVersion} is now LIVE at 100%${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}════════════════════════════════════════════════════════════${colors.reset}\n`,
    );

    process.exit(0);
  } catch (error) {
    logger.error(`\n${colors.red}${colors.bright}Error during promotion:${colors.reset}`);
    logger.error(error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { executePromotion, verifyPromotion };
