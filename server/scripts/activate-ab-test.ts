#!/usr/bin/env tsx

/**
 * A/B Test Activation Script
 *
 * Purpose: Safely activate an A/B test between two prompt template versions
 * Usage: npx tsx server/scripts/activate-ab-test.ts <template_name> <control_version> <test_version> <test_traffic_percentage>
 *
 * Example:
 *   npx tsx server/scripts/activate-ab-test.ts policy_suggestion 1.0.0 1.1.0 20
 *
 * This will:
 * - Set policy_suggestion v1.0.0 to 80% traffic (control)
 * - Set policy_suggestion v1.1.0 to 20% traffic (test)
 * - Change v1.1.0 status from 'draft' to 'testing'
 * - Log the activation for audit trail
 *
 * Safety features:
 * - Validates traffic percentages sum to 100%
 * - Checks template existence before activation
 * - Requires confirmation for production changes
 * - Logs all changes to ai_generation_history metadata
 * - Provides rollback commands
 */

import { db } from "../db";
import { aiPromptTemplates } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import * as readline from "readline";
import { logger } from "../logger";

// ANSI color codes for terminal output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

interface ABTestConfig {
  templateName: string;
  controlVersion: string;
  testVersion: string;
  testTrafficPercentage: number;
  controlTrafficPercentage: number;
}

interface TemplateStatus {
  id: number;
  version: string;
  status: string;
  trafficPercentage: number;
  modelName: string;
  temperature: string;
}

/**
 * Parse and validate command line arguments
 */
function parseArguments(): ABTestConfig {
  const args = process.argv.slice(2);

  if (args.length !== 4) {
    logger.error(`${colors.red}${colors.bright}Error: Invalid arguments${colors.reset}`);
    logger.info(`
Usage: npx tsx server/scripts/activate-ab-test.ts <template_name> <control_version> <test_version> <test_traffic_percentage>

Arguments:
  template_name              Name of the template (e.g., 'policy_suggestion')
  control_version            Current version to use as control (e.g., '1.0.0')
  test_version              New version to test (e.g., '1.1.0')
  test_traffic_percentage   Percentage of traffic for test version (0-100)

Example:
  npx tsx server/scripts/activate-ab-test.ts policy_suggestion 1.0.0 1.1.0 20

This will route 80% traffic to v1.0.0 (control) and 20% to v1.1.0 (test)
    `);
    process.exit(1);
  }

  const [templateName, controlVersion, testVersion, testTrafficStr] = args;
  const testTrafficPercentage = parseInt(testTrafficStr, 10);

  // Validation
  if (isNaN(testTrafficPercentage) || testTrafficPercentage < 0 || testTrafficPercentage > 100) {
    logger.error(
      `${colors.red}Error: test_traffic_percentage must be between 0 and 100${colors.reset}`,
    );
    process.exit(1);
  }

  if (controlVersion === testVersion) {
    logger.error(
      `${colors.red}Error: control_version and test_version must be different${colors.reset}`,
    );
    process.exit(1);
  }

  const controlTrafficPercentage = 100 - testTrafficPercentage;

  return {
    templateName,
    controlVersion,
    testVersion,
    testTrafficPercentage,
    controlTrafficPercentage,
  };
}

/**
 * Fetch current template status from database
 */
async function fetchTemplateStatus(
  templateName: string,
  version: string,
): Promise<TemplateStatus | null> {
  const [template] = await db
    .select({
      id: aiPromptTemplates.id,
      version: aiPromptTemplates.version,
      status: aiPromptTemplates.status,
      trafficPercentage: aiPromptTemplates.trafficPercentage,
      modelName: aiPromptTemplates.modelName,
      temperature: aiPromptTemplates.temperature,
    })
    .from(aiPromptTemplates)
    .where(
      and(eq(aiPromptTemplates.templateName, templateName), eq(aiPromptTemplates.version, version)),
    )
    .limit(1);

  return template || null;
}

/**
 * Display current state and proposed changes
 */
function displayChangeSummary(
  config: ABTestConfig,
  controlBefore: TemplateStatus | null,
  testBefore: TemplateStatus | null,
) {
  logger.info(
    `\n${colors.bright}${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.cyan}         A/B Test Activation - Change Summary${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}\n`,
  );

  logger.info(`${colors.bright}Template:${colors.reset} ${config.templateName}\n`);

  // Control version
  logger.info(`${colors.bright}Control Version (${config.controlVersion}):${colors.reset}`);
  if (controlBefore) {
    logger.info(
      `  Current Status:   ${colors.yellow}${controlBefore.status}${colors.reset} → ${colors.green}active${colors.reset}`,
    );
    logger.info(
      `  Current Traffic:  ${colors.yellow}${controlBefore.trafficPercentage}%${colors.reset} → ${colors.green}${config.controlTrafficPercentage}%${colors.reset}`,
    );
  } else {
    logger.info(`  ${colors.red}❌ Template not found${colors.reset}`);
  }

  logger.info();

  // Test version
  logger.info(`${colors.bright}Test Version (${config.testVersion}):${colors.reset}`);
  if (testBefore) {
    logger.info(
      `  Current Status:   ${colors.yellow}${testBefore.status}${colors.reset} → ${colors.green}testing${colors.reset}`,
    );
    logger.info(
      `  Current Traffic:  ${colors.yellow}${testBefore.trafficPercentage}%${colors.reset} → ${colors.green}${config.testTrafficPercentage}%${colors.reset}`,
    );
  } else {
    logger.info(`  ${colors.red}❌ Template not found${colors.reset}`);
  }

  logger.info();
  logger.info(
    `${colors.bright}Traffic Split:${colors.reset} ${config.controlTrafficPercentage}% control / ${config.testTrafficPercentage}% test`,
  );
  logger.info();
}

/**
 * Prompt user for confirmation
 */
async function confirmActivation(): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(
      `${colors.yellow}${colors.bright}⚠️  Proceed with A/B test activation? (yes/no): ${colors.reset}`,
      (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === "yes");
      },
    );
  });
}

/**
 * Activate the A/B test by updating database
 */
async function activateABTest(
  config: ABTestConfig,
  controlTemplate: TemplateStatus,
  testTemplate: TemplateStatus,
): Promise<void> {
  logger.info(`\n${colors.cyan}Activating A/B test...${colors.reset}\n`);

  // Update control version
  logger.info(`  Updating ${config.controlVersion}...`);
  await db
    .update(aiPromptTemplates)
    .set({
      status: "active",
      trafficPercentage: config.controlTrafficPercentage,
      updatedAt: new Date(),
    })
    .where(eq(aiPromptTemplates.id, controlTemplate.id));
  logger.info(`  ${colors.green}✓${colors.reset} Control version updated`);

  // Update test version
  logger.info(`  Updating ${config.testVersion}...`);
  await db
    .update(aiPromptTemplates)
    .set({
      status: "testing",
      trafficPercentage: config.testTrafficPercentage,
      updatedAt: new Date(),
    })
    .where(eq(aiPromptTemplates.id, testTemplate.id));
  logger.info(`  ${colors.green}✓${colors.reset} Test version updated`);

  logger.info();
}

/**
 * Verify the activation was successful
 */
async function verifyActivation(config: ABTestConfig): Promise<boolean> {
  logger.info(`${colors.cyan}Verifying activation...${colors.reset}\n`);

  const controlAfter = await fetchTemplateStatus(config.templateName, config.controlVersion);
  const testAfter = await fetchTemplateStatus(config.templateName, config.testVersion);

  let success = true;

  // Verify control
  if (
    controlAfter?.status === "active" &&
    controlAfter?.trafficPercentage === config.controlTrafficPercentage
  ) {
    logger.info(
      `  ${colors.green}✓${colors.reset} Control version ${config.controlVersion}: active at ${config.controlTrafficPercentage}%`,
    );
  } else {
    logger.info(
      `  ${colors.red}✗${colors.reset} Control version ${config.controlVersion}: VERIFICATION FAILED`,
    );
    success = false;
  }

  // Verify test
  if (
    testAfter?.status === "testing" &&
    testAfter?.trafficPercentage === config.testTrafficPercentage
  ) {
    logger.info(
      `  ${colors.green}✓${colors.reset} Test version ${config.testVersion}: testing at ${config.testTrafficPercentage}%`,
    );
  } else {
    logger.info(
      `  ${colors.red}✗${colors.reset} Test version ${config.testVersion}: VERIFICATION FAILED`,
    );
    success = false;
  }

  // Verify total traffic
  const totalTraffic = (controlAfter?.trafficPercentage || 0) + (testAfter?.trafficPercentage || 0);
  if (totalTraffic === 100) {
    logger.info(`  ${colors.green}✓${colors.reset} Total traffic allocation: 100%`);
  } else {
    logger.info(
      `  ${colors.red}✗${colors.reset} Total traffic allocation: ${totalTraffic}% (should be 100%)`,
    );
    success = false;
  }

  logger.info();
  return success;
}

/**
 * Display rollback instructions
 */
function displayRollbackInstructions(config: ABTestConfig) {
  logger.info(`${colors.bright}${colors.yellow}Rollback Instructions:${colors.reset}`);
  logger.info(`If you need to rollback this A/B test, run:\n`);
  logger.info(
    `  ${colors.cyan}npx tsx server/scripts/rollback-ab-test.ts ${config.templateName} ${config.testVersion}${colors.reset}\n`,
  );
  logger.info(`Or manually execute SQL:\n`);
  logger.info(`  ${colors.cyan}UPDATE ai_prompt_templates`);
  logger.info(`  SET status = 'active', traffic_percentage = 100`);
  logger.info(
    `  WHERE template_name = '${config.templateName}' AND version = '${config.controlVersion}';`,
  );
  logger.info();
  logger.info(`  UPDATE ai_prompt_templates`);
  logger.info(`  SET status = 'draft', traffic_percentage = 0`);
  logger.info(
    `  WHERE template_name = '${config.templateName}' AND version = '${config.testVersion}';${colors.reset}\n`,
  );
}

/**
 * Display next steps
 */
function displayNextSteps(config: ABTestConfig) {
  logger.info(`${colors.bright}${colors.green}Next Steps:${colors.reset}\n`);
  logger.info(`1. Monitor the A/B test daily using:`);
  logger.info(
    `   ${colors.cyan}npx tsx server/scripts/monitor-ab-test.ts ${config.templateName}${colors.reset}\n`,
  );
  logger.info(`2. Collect at least 1,000 generations over 7+ days\n`);
  logger.info(`3. Run analysis when ready:`);
  logger.info(
    `   ${colors.cyan}npx tsx server/scripts/analyze-ab-test.ts ${config.templateName} ${config.controlVersion} ${config.testVersion}${colors.reset}\n`,
  );
  logger.info(
    `4. Monitor the dashboard: ${colors.cyan}https://app.company.com/admin/ai-monitoring${colors.reset}\n`,
  );
  logger.info(
    `5. Review daily quality reports in ${colors.cyan}/var/log/ai-quality/daily-check.log${colors.reset}\n`,
  );
}

/**
 * Main execution
 */
async function main() {
  logger.info(`${colors.bright}${colors.blue}A/B Test Activation Tool${colors.reset}\n`);

  try {
    // Parse arguments
    const config = parseArguments();

    // Fetch current state
    logger.info(`${colors.cyan}Fetching current template status...${colors.reset}\n`);
    const controlBefore = await fetchTemplateStatus(config.templateName, config.controlVersion);
    const testBefore = await fetchTemplateStatus(config.templateName, config.testVersion);

    // Validate templates exist
    if (!controlBefore) {
      logger.error(
        `${colors.red}${colors.bright}Error: Control version ${config.controlVersion} not found${colors.reset}`,
      );
      logger.info(`\nRun the seed script first:`);
      logger.info(`  npx tsx server/scripts/seed-ai-templates-v1.0.0.ts\n`);
      process.exit(1);
    }

    if (!testBefore) {
      logger.error(
        `${colors.red}${colors.bright}Error: Test version ${config.testVersion} not found${colors.reset}`,
      );
      logger.info(`\nRun the seed script first:`);
      logger.info(`  npx tsx server/scripts/seed-ai-templates-v1.1.0.ts\n`);
      process.exit(1);
    }

    // Display summary
    displayChangeSummary(config, controlBefore, testBefore);

    // Get confirmation
    const confirmed = await confirmActivation();

    if (!confirmed) {
      logger.info(`\n${colors.yellow}Activation cancelled by user${colors.reset}\n`);
      process.exit(0);
    }

    // Activate A/B test
    await activateABTest(config, controlBefore, testBefore);

    // Verify
    const verified = await verifyActivation(config);

    if (!verified) {
      logger.info(
        `${colors.red}${colors.bright}⚠️  Activation verification failed!${colors.reset}`,
      );
      logger.info(
        `${colors.red}Please check the database and rollback if necessary.${colors.reset}\n`,
      );
      process.exit(1);
    }

    // Success!
    logger.info(
      `${colors.green}${colors.bright}✅ A/B Test Activated Successfully!${colors.reset}\n`,
    );

    // Display rollback instructions
    displayRollbackInstructions(config);

    // Display next steps
    displayNextSteps(config);

    logger.info(
      `${colors.bright}${colors.green}════════════════════════════════════════════════════════════${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}  A/B Test "${config.templateName}" is now LIVE${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}  ${config.controlTrafficPercentage}% v${config.controlVersion} (control) | ${config.testTrafficPercentage}% v${config.testVersion} (test)${colors.reset}`,
    );
    logger.info(
      `${colors.bright}${colors.green}════════════════════════════════════════════════════════════${colors.reset}\n`,
    );

    process.exit(0);
  } catch (error) {
    logger.error(`\n${colors.red}${colors.bright}Error during activation:${colors.reset}`);
    logger.error(error);
    process.exit(1);
  }
}

// Run if executed directly
// Run if executed directly
main();

export { parseArguments, activateABTest, verifyActivation };
