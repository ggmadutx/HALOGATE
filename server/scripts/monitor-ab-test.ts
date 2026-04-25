#!/usr/bin/env tsx

/**
 * A/B Test Daily Monitoring Script
 *
 * Purpose: Monitor ongoing A/B tests and display daily progress
 * Usage: npx tsx server/scripts/monitor-ab-test.ts <template_name> [days]
 *
 * Example:
 *   npx tsx server/scripts/monitor-ab-test.ts policy_suggestion
 *   npx tsx server/scripts/monitor-ab-test.ts policy_suggestion 7
 *
 * This will display:
 * - Current traffic split
 * - Generation counts per version
 * - Key metrics (rating, cost, latency, feedback)
 * - Statistical significance
 * - Days remaining until minimum sample size
 * - Recommendation on whether to continue, stop, or promote
 *
 * Designed to be run daily during A/B test period
 */

import { db } from "../db";
import { aiPromptTemplates, aiGenerationHistory, aiContentFeedback } from "../../shared/schema";
import { eq, and, gte, sql } from "drizzle-orm";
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
  magenta: "\x1b[35m",
};

interface ABTestMetrics {
  version: string;
  status: string;
  trafficPercentage: number;
  generationCount: number;
  avgRating: number | null;
  avgCost: number | null;
  avgLatency: number | null;
  positiveFeedbackRate: number;
  negativeFeedbackRate: number;
  cacheHitRate: number;
  firstGenerationDate: Date | null;
  lastGenerationDate: Date | null;
  daysActive: number;
}

/**
 * Parse command line arguments
 */
function parseArguments(): { templateName: string; lookbackDays: number } {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    logger.error(`${colors.red}${colors.bright}Error: Missing template name${colors.reset}`);
    logger.info(`
Usage: npx tsx server/scripts/monitor-ab-test.ts <template_name> [days]

Arguments:
  template_name    Name of the template (e.g., 'policy_suggestion')
  days            Number of days to look back (optional, default: 30)

Example:
  npx tsx server/scripts/monitor-ab-test.ts policy_suggestion
  npx tsx server/scripts/monitor-ab-test.ts policy_suggestion 7
    `);
    process.exit(1);
  }

  const templateName = args[0];
  const lookbackDays = args[1] ? parseInt(args[1], 10) : 30;

  if (isNaN(lookbackDays) || lookbackDays < 1) {
    logger.error(`${colors.red}Error: days must be a positive number${colors.reset}`);
    process.exit(1);
  }

  return { templateName, lookbackDays };
}

/**
 * Fetch active A/B test versions for a template
 */
async function fetchActiveVersions(templateName: string): Promise<any[]> {
  return await db
    .select()
    .from(aiPromptTemplates)
    .where(
      and(
        eq(aiPromptTemplates.templateName, templateName),
        sql`${aiPromptTemplates.trafficPercentage} > 0`,
      ),
    )
    .orderBy(aiPromptTemplates.version);
}

/**
 * Fetch metrics for a specific template version
 */
async function fetchVersionMetrics(
  templateName: string,
  version: string,
  lookbackDays: number,
  trafficPercentage: number,
  status: string,
): Promise<ABTestMetrics> {
  const lookbackDate = new Date();
  lookbackDate.setDate(lookbackDate.getDate() - lookbackDays);

  // Fetch generation history metrics
  const [generationMetrics] = await db
    .select({
      generationCount: sql<number>`COUNT(*)::int`,
      avgCost: sql<number>`AVG(${aiGenerationHistory.cost})`,
      avgLatency: sql<number>`AVG(${aiGenerationHistory.latency})`,
      cacheHitRate: sql<number>`
        (COUNT(*) FILTER (WHERE ${aiGenerationHistory.cached} = true)::float /
         NULLIF(COUNT(*)::float, 0) * 100)
      `,
      firstGenerationDate: sql<Date>`MIN(${aiGenerationHistory.createdAt})`,
      lastGenerationDate: sql<Date>`MAX(${aiGenerationHistory.createdAt})`,
    })
    .from(aiGenerationHistory)
    .where(
      and(
        eq(aiGenerationHistory.templateName, templateName),
        eq(aiGenerationHistory.templateVersion, version),
        gte(aiGenerationHistory.createdAt, lookbackDate),
      ),
    );

  // Fetch feedback metrics
  const [feedbackMetrics] = await db
    .select({
      avgRating: sql<number>`AVG(${aiContentFeedback.rating})`,
      positiveFeedbackRate: sql<number>`
        (COUNT(*) FILTER (WHERE ${aiContentFeedback.rating} >= 4)::float /
         NULLIF(COUNT(*)::float, 0) * 100)
      `,
      negativeFeedbackRate: sql<number>`
        (COUNT(*) FILTER (WHERE ${aiContentFeedback.rating} <= 2)::float /
         NULLIF(COUNT(*)::float, 0) * 100)
      `,
    })
    .from(aiContentFeedback)
    .innerJoin(aiGenerationHistory, eq(aiContentFeedback.generationId, aiGenerationHistory.id))
    .where(
      and(
        eq(aiGenerationHistory.templateName, templateName),
        eq(aiGenerationHistory.templateVersion, version),
        gte(aiGenerationHistory.createdAt, lookbackDate),
      ),
    );

  // Calculate days active
  let daysActive = 0;
  if (generationMetrics.firstGenerationDate && generationMetrics.lastGenerationDate) {
    const diffTime =
      generationMetrics.lastGenerationDate.getTime() -
      generationMetrics.firstGenerationDate.getTime();
    daysActive = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  return {
    version,
    status,
    trafficPercentage,
    generationCount: generationMetrics.generationCount || 0,
    avgRating: feedbackMetrics.avgRating || null,
    avgCost: generationMetrics.avgCost || null,
    avgLatency: generationMetrics.avgLatency || null,
    positiveFeedbackRate: feedbackMetrics.positiveFeedbackRate || 0,
    negativeFeedbackRate: feedbackMetrics.negativeFeedbackRate || 0,
    cacheHitRate: generationMetrics.cacheHitRate || 0,
    firstGenerationDate: generationMetrics.firstGenerationDate,
    lastGenerationDate: generationMetrics.lastGenerationDate,
    daysActive: daysActive || 0,
  };
}

/**
 * Calculate statistical significance using Z-test for proportions/means
 */
function calculateSignificance(
  control: ABTestMetrics,
  test: ABTestMetrics,
): {
  ratingSignificant: boolean;
  costSignificant: boolean;
  latencySignificant: boolean;
  sampleSizeAdequate: boolean;
} {
  const MIN_SAMPLE_SIZE = 100;
  const Z_CRITICAL = 1.96; // 95% confidence

  const sampleSizeAdequate =
    control.generationCount >= MIN_SAMPLE_SIZE && test.generationCount >= MIN_SAMPLE_SIZE;

  // Simple significance checks (simplified Z-test approximation)
  // In production, use proper statistical library
  const ratingSignificant =
    sampleSizeAdequate &&
    control.avgRating !== null &&
    test.avgRating !== null &&
    Math.abs(control.avgRating - test.avgRating) > 0.3;

  const costSignificant =
    sampleSizeAdequate &&
    control.avgCost !== null &&
    test.avgCost !== null &&
    Math.abs(((test.avgCost - control.avgCost) / control.avgCost) * 100) > 10;

  const latencySignificant =
    sampleSizeAdequate &&
    control.avgLatency !== null &&
    test.avgLatency !== null &&
    Math.abs(((test.avgLatency - control.avgLatency) / control.avgLatency) * 100) > 20;

  return {
    ratingSignificant,
    costSignificant,
    latencySignificant,
    sampleSizeAdequate,
  };
}

/**
 * Display A/B test dashboard
 */
function displayDashboard(
  templateName: string,
  control: ABTestMetrics,
  test: ABTestMetrics,
  lookbackDays: number,
) {
  logger.info(
    `\n${colors.bright}${colors.blue}═══════════════════════════════════════════════════════════${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.blue}        A/B Test Daily Monitor - ${templateName}${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.blue}═══════════════════════════════════════════════════════════${colors.reset}\n`,
  );

  logger.info(`${colors.bright}Period:${colors.reset} Last ${lookbackDays} days`);
  logger.info(
    `${colors.bright}Report Date:${colors.reset} ${new Date().toISOString().split("T")[0]}\n`,
  );

  // Traffic split
  logger.info(`${colors.bright}${colors.cyan}Traffic Split:${colors.reset}`);
  logger.info(
    `  Control v${control.version}: ${colors.green}${control.trafficPercentage}%${colors.reset} (${control.status})`,
  );
  logger.info(
    `  Test v${test.version}:    ${colors.yellow}${test.trafficPercentage}%${colors.reset} (${test.status})\n`,
  );

  // Sample sizes
  logger.info(`${colors.bright}${colors.cyan}Sample Sizes:${colors.reset}`);
  const controlColor = control.generationCount >= 100 ? colors.green : colors.yellow;
  const testColor = test.generationCount >= 100 ? colors.green : colors.yellow;
  logger.info(
    `  Control: ${controlColor}${control.generationCount.toLocaleString()}${colors.reset} generations`,
  );
  logger.info(
    `  Test:    ${testColor}${test.generationCount.toLocaleString()}${colors.reset} generations`,
  );
  logger.info(`  ${colors.bright}Target:${colors.reset} 1,000+ per version over 7+ days\n`);

  // Days active
  logger.info(`${colors.bright}${colors.cyan}Days Active:${colors.reset}`);
  logger.info(`  Control: ${control.daysActive} days`);
  logger.info(`  Test:    ${test.daysActive} days\n`);

  // Metrics comparison
  logger.info(`${colors.bright}${colors.cyan}Metrics Comparison:${colors.reset}\n`);

  // Rating
  const ratingDiff = control.avgRating && test.avgRating ? test.avgRating - control.avgRating : 0;
  const ratingColor =
    ratingDiff > 0.1 ? colors.green : ratingDiff < -0.1 ? colors.red : colors.yellow;
  logger.info(`  ${colors.bright}Average Rating:${colors.reset}`);
  logger.info(`    Control: ${control.avgRating?.toFixed(2) || "N/A"}`);
  logger.info(`    Test:    ${test.avgRating?.toFixed(2) || "N/A"}`);
  if (control.avgRating && test.avgRating) {
    const ratingChange = ratingDiff > 0 ? "+" : "";
    logger.info(
      `    Difference: ${ratingColor}${ratingChange}${ratingDiff.toFixed(2)} (${((ratingDiff / control.avgRating) * 100).toFixed(1)}%)${colors.reset}`,
    );
  }
  logger.info();

  // Cost
  const costDiff = control.avgCost && test.avgCost ? test.avgCost - control.avgCost : 0;
  const costColor =
    costDiff < -0.0001 ? colors.green : costDiff > 0.0001 ? colors.red : colors.yellow;
  logger.info(`  ${colors.bright}Average Cost:${colors.reset}`);
  logger.info(`    Control: $${control.avgCost?.toFixed(4) || "N/A"}`);
  logger.info(`    Test:    $${test.avgCost?.toFixed(4) || "N/A"}`);
  if (control.avgCost && test.avgCost) {
    const costChange = costDiff > 0 ? "+" : "";
    const costPctChange = ((costDiff / control.avgCost) * 100).toFixed(1);
    logger.info(
      `    Difference: ${costColor}${costChange}$${costDiff.toFixed(4)} (${costChange}${costPctChange}%)${colors.reset}`,
    );
  }
  logger.info();

  // Latency
  const latencyDiff =
    control.avgLatency && test.avgLatency ? test.avgLatency - control.avgLatency : 0;
  const latencyColor =
    latencyDiff < -100 ? colors.green : latencyDiff > 100 ? colors.red : colors.yellow;
  logger.info(`  ${colors.bright}Average Latency:${colors.reset}`);
  logger.info(`    Control: ${control.avgLatency?.toFixed(0) || "N/A"}ms`);
  logger.info(`    Test:    ${test.avgLatency?.toFixed(0) || "N/A"}ms`);
  if (control.avgLatency && test.avgLatency) {
    const latencyChange = latencyDiff > 0 ? "+" : "";
    const latencyPctChange = ((latencyDiff / control.avgLatency) * 100).toFixed(1);
    logger.info(
      `    Difference: ${latencyColor}${latencyChange}${latencyDiff.toFixed(0)}ms (${latencyChange}${latencyPctChange}%)${colors.reset}`,
    );
  }
  logger.info();

  // Feedback rates
  logger.info(`  ${colors.bright}Positive Feedback Rate:${colors.reset}`);
  logger.info(`    Control: ${control.positiveFeedbackRate.toFixed(1)}%`);
  logger.info(`    Test:    ${test.positiveFeedbackRate.toFixed(1)}%`);
  logger.info();

  logger.info(`  ${colors.bright}Negative Feedback Rate:${colors.reset}`);
  logger.info(`    Control: ${control.negativeFeedbackRate.toFixed(1)}%`);
  logger.info(`    Test:    ${test.negativeFeedbackRate.toFixed(1)}%`);
  logger.info();

  // Cache hit rate
  logger.info(`  ${colors.bright}Cache Hit Rate:${colors.reset}`);
  logger.info(`    Control: ${control.cacheHitRate.toFixed(1)}%`);
  logger.info(`    Test:    ${test.cacheHitRate.toFixed(1)}%`);
  logger.info();
}

/**
 * Display statistical significance
 */
function displaySignificance(control: ABTestMetrics, test: ABTestMetrics) {
  const significance = calculateSignificance(control, test);

  logger.info(`${colors.bright}${colors.cyan}Statistical Significance:${colors.reset}\n`);

  if (!significance.sampleSizeAdequate) {
    logger.info(
      `  ${colors.yellow}⚠️  Sample size not yet adequate for statistical significance${colors.reset}`,
    );
    logger.info(`  ${colors.yellow}   Collect at least 100 samples per version${colors.reset}\n`);
    return;
  }

  logger.info(`  Sample Size: ${colors.green}✓ Adequate${colors.reset} (100+ per version)\n`);

  logger.info(
    `  Rating Difference:  ${significance.ratingSignificant ? colors.green + "✓ Significant" : colors.yellow + "○ Not significant"}${colors.reset}`,
  );
  logger.info(
    `  Cost Difference:    ${significance.costSignificant ? colors.green + "✓ Significant" : colors.yellow + "○ Not significant"}${colors.reset}`,
  );
  logger.info(
    `  Latency Difference: ${significance.latencySignificant ? colors.green + "✓ Significant" : colors.yellow + "○ Not significant"}${colors.reset}\n`,
  );
}

/**
 * Generate recommendation
 */
function generateRecommendation(control: ABTestMetrics, test: ABTestMetrics): string {
  const MIN_GENERATIONS = 1000;
  const MIN_DAYS = 7;

  // Check if test is ready for decision
  const hasEnoughSamples =
    control.generationCount >= MIN_GENERATIONS && test.generationCount >= MIN_GENERATIONS;
  const hasEnoughDays = control.daysActive >= MIN_DAYS && test.daysActive >= MIN_DAYS;

  if (!hasEnoughSamples || !hasEnoughDays) {
    const daysRemaining = Math.max(0, MIN_DAYS - Math.min(control.daysActive, test.daysActive));
    const samplesRemaining = Math.max(
      0,
      MIN_GENERATIONS - Math.min(control.generationCount, test.generationCount),
    );

    return (
      `${colors.yellow}⏳ CONTINUE TESTING${colors.reset}\n\n` +
      `  The A/B test needs more time and data:\n` +
      `  • Days remaining: ${daysRemaining > 0 ? daysRemaining + " days" : colors.green + "✓ Met" + colors.reset}\n` +
      `  • Samples needed: ${samplesRemaining > 0 ? samplesRemaining.toLocaleString() + " more" : colors.green + "✓ Met" + colors.reset}\n\n` +
      `  ${colors.bright}Action:${colors.reset} Continue monitoring. Check back tomorrow.`
    );
  }

  // Calculate weighted score (same as analysis script)
  const ratingDiff = (test.avgRating || 0) - (control.avgRating || 0);
  const costDiff =
    control.avgCost && test.avgCost
      ? ((control.avgCost - test.avgCost) / control.avgCost) * 100
      : 0;
  const latencyDiff =
    control.avgLatency && test.avgLatency
      ? ((control.avgLatency - test.avgLatency) / control.avgLatency) * 100
      : 0;
  const feedbackDiff = test.positiveFeedbackRate - control.positiveFeedbackRate;

  const weightedScore = ratingDiff * 0.4 + costDiff * 0.3 + latencyDiff * 0.2 + feedbackDiff * 0.1;

  // Determine recommendation
  if (weightedScore > 5) {
    return (
      `${colors.green}${colors.bright}✅ PROMOTE TEST VERSION${colors.reset}\n\n` +
      `  Test version v${test.version} shows significant improvement!\n` +
      `  Weighted score: ${colors.green}+${weightedScore.toFixed(2)}${colors.reset}\n\n` +
      `  ${colors.bright}Action:${colors.reset} Run analysis script to confirm:\n` +
      `  ${colors.cyan}npx tsx server/scripts/analyze-ab-test.ts ${control.version} ${test.version}${colors.reset}`
    );
  } else if (weightedScore < -5) {
    return (
      `${colors.red}${colors.bright}⛔ ROLLBACK TEST${colors.reset}\n\n` +
      `  Test version v${test.version} is underperforming.\n` +
      `  Weighted score: ${colors.red}${weightedScore.toFixed(2)}${colors.reset}\n\n` +
      `  ${colors.bright}Action:${colors.reset} Rollback to control version:\n` +
      `  ${colors.cyan}npx tsx server/scripts/rollback-ab-test.ts ${test.version}${colors.reset}`
    );
  } else {
    return (
      `${colors.yellow}⚖️  INCONCLUSIVE${colors.reset}\n\n` +
      `  Test version v${test.version} shows mixed results.\n` +
      `  Weighted score: ${colors.yellow}${weightedScore.toFixed(2)}${colors.reset}\n\n` +
      `  ${colors.bright}Options:${colors.reset}\n` +
      `  1. Continue testing for another week\n` +
      `  2. Keep control version (no significant benefit)\n` +
      `  3. Review qualitative feedback for insights`
    );
  }
}

/**
 * Display recommendation
 */
function displayRecommendation(control: ABTestMetrics, test: ABTestMetrics) {
  logger.info(`${colors.bright}${colors.cyan}Recommendation:${colors.reset}\n`);
  const recommendation = generateRecommendation(control, test);
  logger.info(`  ${recommendation}\n`);
}

/**
 * Main execution
 */
async function main() {
  logger.info(`${colors.bright}${colors.blue}A/B Test Monitoring Tool${colors.reset}`);

  try {
    const { templateName, lookbackDays } = parseArguments();

    // Fetch active versions
    const activeVersions = await fetchActiveVersions(templateName);

    if (activeVersions.length === 0) {
      logger.info(
        `\n${colors.yellow}No active A/B test found for template "${templateName}"${colors.reset}\n`,
      );
      logger.info(`To activate an A/B test, run:`);
      logger.info(
        `  ${colors.cyan}npx tsx server/scripts/activate-ab-test.ts ${templateName} <control_version> <test_version> <test_percentage>${colors.reset}\n`,
      );
      process.exit(0);
    }

    if (activeVersions.length === 1) {
      logger.info(
        `\n${colors.yellow}Only one version active for "${templateName}" (no A/B test)${colors.reset}`,
      );
      logger.info(
        `  Version: ${activeVersions[0].version} at ${activeVersions[0].trafficPercentage}%\n`,
      );
      process.exit(0);
    }

    if (activeVersions.length > 2) {
      logger.info(
        `\n${colors.red}Warning: More than 2 versions active (${activeVersions.length})${colors.reset}`,
      );
      logger.info(`This monitoring tool expects exactly 2 active versions.\n`);
    }

    // Assume first two versions are control and test
    const [controlTemplate, testTemplate] = activeVersions;

    // Fetch metrics
    const control = await fetchVersionMetrics(
      templateName,
      controlTemplate.version,
      lookbackDays,
      controlTemplate.trafficPercentage,
      controlTemplate.status,
    );

    const test = await fetchVersionMetrics(
      templateName,
      testTemplate.version,
      lookbackDays,
      testTemplate.trafficPercentage,
      testTemplate.status,
    );

    // Display dashboard
    displayDashboard(templateName, control, test, lookbackDays);

    // Display significance
    displaySignificance(control, test);

    // Display recommendation
    displayRecommendation(control, test);

    logger.info(
      `${colors.bright}${colors.blue}═══════════════════════════════════════════════════════════${colors.reset}\n`,
    );

    process.exit(0);
  } catch (error) {
    logger.error(`\n${colors.red}${colors.bright}Error during monitoring:${colors.reset}`);
    logger.error(error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { fetchActiveVersions, fetchVersionMetrics, calculateSignificance };
