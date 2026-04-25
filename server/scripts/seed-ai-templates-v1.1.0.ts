/**
 * Seed Script: AI Prompt Templates v1.1.0
 *
 * Seeds improved v1.1.0 prompt templates into the database as DRAFT status.
 * These templates address quality issues identified in v1.0.0:
 * - Generic content → Specific citations
 * - Lack of actionability → Concrete deliverables
 * - Confidence overestimation → Conservative scoring
 *
 * Run this AFTER v1.0.0 templates have been seeded.
 *
 * Usage:
 *   npx tsx server/scripts/seed-ai-templates-v1.1.0.ts
 *
 * Or add to package.json:
 *   "seed:ai-v1.1.0": "tsx server/scripts/seed-ai-templates-v1.1.0.ts"
 */

import { db } from "../db";
import { seedAiPromptTemplates_v1_1_0 } from "../seeds/aiPromptTemplates_v1_1_0";
import { logger } from "../logger";

// Color console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
};

function log(message: string, color: string = colors.reset) {
  logger.info(`${color}${message}${colors.reset}`);
}

async function seedTemplatesV110() {
  log("\n" + "=".repeat(80), colors.magenta);
  log("  AI Prompt Templates Seeder - v1.1.0 (Improved)", colors.magenta);
  log("=".repeat(80) + "\n", colors.magenta);

  log("📝 Improvements in v1.1.0:", colors.blue);
  log("  • policy_suggestion: Specific citations, concrete details", colors.reset);
  log("  • control_implementation: Deliverables, effort estimates, tool names", colors.reset);
  log("  • control_assessment: Conservative scoring, detailed gap analysis\n", colors.reset);

  log("🔧 Expected Impact:", colors.blue);
  log("  • policy_suggestion: -30% 'too_generic' feedback, +0.5 rating", colors.reset);
  log("  • control_implementation: -25% 'missing_details', +0.4 rating", colors.reset);
  log("  • control_assessment: ±15% expert alignment, +0.3 rating\n", colors.reset);

  try {
    log("📦 Seeding v1.1.0 templates...\n", colors.blue);

    const count = await seedAiPromptTemplates_v1_1_0(db);

    log("\n" + "=".repeat(80), colors.magenta);
    log(`  ✅ Successfully seeded ${count} v1.1.0 templates`, colors.green);
    log("=".repeat(80) + "\n", colors.magenta);

    log("🎯 Next Steps:", colors.cyan);
    log("  1. Review templates in database (status should be 'draft')", colors.reset);
    log("  2. Test templates in staging environment", colors.reset);
    log("  3. Deploy A/B tests when ready:\n", colors.reset);
    log("     UPDATE ai_prompt_templates", colors.yellow);
    log("     SET status = 'active', traffic_percentage = 80", colors.yellow);
    log("     WHERE template_name = 'policy_suggestion' AND version = '1.0.0';\n", colors.yellow);
    log("     UPDATE ai_prompt_templates", colors.yellow);
    log(
      "     SET status = 'testing', traffic_percentage = 20, activated_at = NOW()",
      colors.yellow,
    );
    log("     WHERE template_name = 'policy_suggestion' AND version = '1.1.0';\n", colors.yellow);

    log("📊 Monitor A/B tests:", colors.cyan);
    log("  • Minimum 1,000 generations", colors.reset);
    log("  • Minimum 7 days duration", colors.reset);
    log("  • Use queries in server/monitoring/aiABTestQueries.sql\n", colors.reset);

    // Verify seeded templates
    const templates = await db.query.aiPromptTemplates.findMany({
      where: (t: any, { eq }: any) => eq(t.version, "1.1.0"),
    });

    if (templates.length > 0) {
      log("🔍 Verified v1.1.0 templates:\n", colors.blue);
      for (const template of templates) {
        log(`  ✓ ${template.templateName} v${template.version}`, colors.green);
        log(`    Status: ${template.status}`, colors.reset);
        log(`    Traffic: ${template.trafficPercentage}%`, colors.reset);
        log(`    Hash: ${template.versionHash}`, colors.reset);
        log(`    Previous: v${template.previousVersion}\n`, colors.reset);
      }
    }
  } catch (error: any) {
    log("\n" + "=".repeat(80), colors.red);
    log(`  ❌ Error seeding v1.1.0 templates`, colors.red);
    log("=".repeat(80) + "\n", colors.red);
    log(`Error: ${error.message}\n`, colors.red);
    logger.error(error);
    process.exit(1);
  }
}

// Run the seeder
seedTemplatesV110()
  .then(() => {
    log("🎉 v1.1.0 seeding complete!\n", colors.green);
    process.exit(0);
  })
  .catch((error) => {
    log(`\n❌ Fatal error: ${error.message}\n`, colors.red);
    logger.error(error);
    process.exit(1);
  });
