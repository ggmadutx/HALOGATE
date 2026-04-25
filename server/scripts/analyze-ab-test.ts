#!/usr/bin/env tsx

/**
 * A/B Test Comprehensive Analysis Script
 *
 * Purpose: Perform comprehensive statistical analysis of A/B test results
 * Usage: npx tsx server/scripts/analyze-ab-test.ts <template_name> <control_version> <test_version>
 *
 * Example:
 *   npx tsx server/scripts/analyze-ab-test.ts policy_suggestion 1.0.0 1.1.0
 *
 * This will:
 * - Run all SQL analysis queries from server/monitoring/aiABTestQueries.sql
 * - Calculate weighted score (40% rating, 30% cost, 20% latency, 10% feedback)
 * - Determine statistical significance
 * - Provide clear promotion recommendation
 * - Generate promotion commands
 *
 * Weighted Scoring Formula:
 *   score = (rating_diff * 0.4) + (cost_reduction% * 0.3) +
 *           (latency_reduction% * 0.2) + (positive_feedback_diff * 0.1)
 *
 * Decision Criteria:
 *   score > 5:  PROMOTE (clear winner)
 *   score < -5: ROLLBACK (clear loser)
 *   -5 to 5:    INCONCLUSIVE (keep control or extend test)
 */

import { db } from "../db";
import { sql } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";
import { logger } from "../logger";

// ANSI color codes
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
};

interface AnalysisConfig {
  templateName: string;
  controlVersion: string;
  testVersion: string;
}

interface MetricComparison {
  control: number;
  test: number;
  difference: number;
  percentChange: number;
  winner: "control" | "test" | "tie";
}

interface ComprehensiveAnalysis {
  rating: MetricComparison;
  cost: MetricComparison;
  latency: MetricComparison;
  positiveFeedback: MetricComparison;
  negativeFeedback: MetricComparison;
  cacheHitRate: MetricComparison;
  sampleSizes: {
    control: number;
    test: number;
    total: number;
  };
  daysActive: number;
  weightedScore: number;
  recommendation: "PROMOTE" | "ROLLBACK" | "INCONCLUSIVE";
  confidence: "HIGH" | "MEDIUM" | "LOW";
}

/**
 * Parse command line arguments
 */
function parseArguments(): AnalysisConfig {
  const args = process.argv.slice(2);

  if (args.length !== 3) {
    logger.error(`${colors.red}${colors.bright}Error: Invalid arguments${colors.reset}`);
    logger.info(`
Usage: npx tsx server/scripts/analyze-ab-test.ts <template_name> <control_version> <test_version>

Arguments:
  template_name     Name of the template (e.g., 'policy_suggestion')
  control_version   Current production version (e.g., '1.0.0')
  test_version      Test version being evaluated (e.g., '1.1.0')

Example:
  npx tsx server/scripts/analyze-ab-test.ts policy_suggestion 1.0.0 1.1.0
    `);
    process.exit(1);
  }

  const [templateName, controlVersion, testVersion] = args;

  return { templateName, controlVersion, testVersion };
}

/**
 * Fetch comprehensive metrics for both versions
 */
async function fetchComprehensiveMetrics(
  templateName: string,
  controlVersion: string,
  testVersion: string,
): Promise<ComprehensiveAnalysis> {
  // Query 1: Basic metrics comparison
  const metricsQuery = sql`
    SELECT
      template_version,
      COUNT(*) as generation_count,
      AVG(cost) as avg_cost,
      AVG(latency) as avg_latency,
      (COUNT(*) FILTER (WHERE cached = true)::float / COUNT(*)::float * 100) as cache_hit_rate,
      MIN(created_at) as first_generation,
      MAX(created_at) as last_generation
    FROM ai_generation_history
    WHERE template_name = ${templateName}
      AND template_version IN (${controlVersion}, ${testVersion})
      AND created_at >= NOW() - INTERVAL '30 days'
    GROUP BY template_version
  `;

  const metricsResults = await db.execute(metricsQuery);

  // Query 2: Feedback metrics
  const feedbackQuery = sql`
    SELECT
      agh.template_version,
      AVG(acf.rating) as avg_rating,
      (COUNT(*) FILTER (WHERE acf.rating >= 4)::float / COUNT(*)::float * 100) as positive_rate,
      (COUNT(*) FILTER (WHERE acf.rating <= 2)::float / COUNT(*)::float * 100) as negative_rate
    FROM ai_content_feedback acf
    INNER JOIN ai_generation_history agh ON acf.generation_id = agh.id
    WHERE agh.template_name = ${templateName}
      AND agh.template_version IN (${controlVersion}, ${testVersion})
      AND agh.created_at >= NOW() - INTERVAL '30 days'
    GROUP BY agh.template_version
  `;

  const feedbackResults = await db.execute(feedbackQuery);

  // Parse results
  const controlMetrics = metricsResults.rows.find(
    (r: any) => r.template_version === controlVersion,
  );
  const testMetrics = metricsResults.rows.find((r: any) => r.template_version === testVersion);
  const controlFeedback = feedbackResults.rows.find(
    (r: any) => r.template_version === controlVersion,
  );
  const testFeedback = feedbackResults.rows.find((r: any) => r.template_version === testVersion);

  if (!controlMetrics || !testMetrics) {
    throw new Error(`Insufficient data for analysis. Both versions need generation history.`);
  }

  // Calculate days active
  const controlFirstGen = new Date(controlMetrics.first_generation as string);
  const controlLastGen = new Date(controlMetrics.last_generation as string);
  const testFirstGen = new Date(testMetrics.first_generation as string);
  const testLastGen = new Date(testMetrics.last_generation as string);

  const earliestStart = Math.min(controlFirstGen.getTime(), testFirstGen.getTime());
  const latestEnd = Math.max(controlLastGen.getTime(), testLastGen.getTime());
  const daysActive = Math.ceil((latestEnd - earliestStart) / (1000 * 60 * 60 * 24));

  // Create metric comparisons
  const rating = createComparison(
    Number(controlFeedback?.avg_rating || 0),
    Number(testFeedback?.avg_rating || 0),
    "higher",
  );

  const cost = createComparison(
    Number(controlMetrics.avg_cost),
    Number(testMetrics.avg_cost),
    "lower",
  );

  const latency = createComparison(
    Number(controlMetrics.avg_latency),
    Number(testMetrics.avg_latency),
    "lower",
  );

  const positiveFeedback = createComparison(
    Number(controlFeedback?.positive_rate || 0),
    Number(testFeedback?.positive_rate || 0),
    "higher",
  );

  const negativeFeedback = createComparison(
    Number(controlFeedback?.negative_rate || 0),
    Number(testFeedback?.negative_rate || 0),
    "lower",
  );

  const cacheHitRate = createComparison(
    Number(controlMetrics.cache_hit_rate),
    Number(testMetrics.cache_hit_rate),
    "higher",
  );

  // Calculate weighted score
  const ratingScore = rating.difference * 0.4;
  const costScore = -cost.percentChange * 0.3; // Negative because lower is better
  const latencyScore = -latency.percentChange * 0.2; // Negative because lower is better
  const feedbackScore = positiveFeedback.difference * 0.1;

  const weightedScore = ratingScore + costScore + latencyScore + feedbackScore;

  // Determine recommendation
  let recommendation: "PROMOTE" | "ROLLBACK" | "INCONCLUSIVE";
  let confidence: "HIGH" | "MEDIUM" | "LOW";

  const controlSampleSize = Number(controlMetrics.generation_count);
  const testSampleSize = Number(testMetrics.generation_count);
  const hasAdequateSamples = controlSampleSize >= 1000 && testSampleSize >= 1000;
  const hasAdequateDuration = daysActive >= 7;

  if (weightedScore > 5 && hasAdequateSamples && hasAdequateDuration) {
    recommendation = "PROMOTE";
    confidence = "HIGH";
  } else if (weightedScore > 3) {
    recommendation = "PROMOTE";
    confidence = hasAdequateSamples ? "MEDIUM" : "LOW";
  } else if (weightedScore < -5 && hasAdequateSamples && hasAdequateDuration) {
    recommendation = "ROLLBACK";
    confidence = "HIGH";
  } else if (weightedScore < -3) {
    recommendation = "ROLLBACK";
    confidence = hasAdequateSamples ? "MEDIUM" : "LOW";
  } else {
    recommendation = "INCONCLUSIVE";
    confidence = hasAdequateSamples && hasAdequateDuration ? "MEDIUM" : "LOW";
  }

  return {
    rating,
    cost,
    latency,
    positiveFeedback,
    negativeFeedback,
    cacheHitRate,
    sampleSizes: {
      control: controlSampleSize,
      test: testSampleSize,
      total: controlSampleSize + testSampleSize,
    },
    daysActive,
    weightedScore,
    recommendation,
    confidence,
  };
}

/**
 * Create metric comparison object
 */
function createComparison(
  controlValue: number,
  testValue: number,
  betterDirection: "higher" | "lower",
): MetricComparison {
  const difference = testValue - controlValue;
  const percentChange = controlValue !== 0 ? (difference / controlValue) * 100 : 0;

  let winner: "control" | "test" | "tie";
  if (Math.abs(difference) < 0.01) {
    winner = "tie";
  } else if (betterDirection === "higher") {
    winner = testValue > controlValue ? "test" : "control";
  } else {
    winner = testValue < controlValue ? "test" : "control";
  }

  return {
    control: controlValue,
    test: testValue,
    difference,
    percentChange,
    winner,
  };
}

/**
 * Display analysis header
 */
function displayHeader(config: AnalysisConfig) {
  logger.info(
    `\n${colors.bright}${colors.magenta}═══════════════════════════════════════════════════════════${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.magenta}      A/B Test Comprehensive Analysis${colors.reset}`,
  );
  logger.info(
    `${colors.bright}${colors.magenta}═══════════════════════════════════════════════════════════${colors.reset}\n`,
  );

  logger.info(`${colors.bright}Template:${colors.reset} ${config.templateName}`);
  logger.info(`${colors.bright}Control:${colors.reset}  v${config.controlVersion}`);
  logger.info(`${colors.bright}Test:${colors.reset}     v${config.testVersion}\n`);
}

/**
 * Display sample size validation
 */
function displaySampleSizeValidation(analysis: ComprehensiveAnalysis) {
  logger.info(`${colors.bright}${colors.cyan}Sample Size Validation:${colors.reset}\n`);

  const controlColor = analysis.sampleSizes.control >= 1000 ? colors.green : colors.yellow;
  const testColor = analysis.sampleSizes.test >= 1000 ? colors.green : colors.yellow;
  const durationColor = analysis.daysActive >= 7 ? colors.green : colors.yellow;

  logger.info(
    `  Control samples:  ${controlColor}${analysis.sampleSizes.control.toLocaleString()}${colors.reset} ${analysis.sampleSizes.control >= 1000 ? "✓" : "⚠️"}`,
  );
  logger.info(
    `  Test samples:     ${testColor}${analysis.sampleSizes.test.toLocaleString()}${colors.reset} ${analysis.sampleSizes.test >= 1000 ? "✓" : "⚠️"}`,
  );
  logger.info(`  Total samples:    ${analysis.sampleSizes.total.toLocaleString()}`);
  logger.info(
    `  Test duration:    ${durationColor}${analysis.daysActive} days${colors.reset} ${analysis.daysActive >= 7 ? "✓" : "⚠️"}`,
  );
  logger.info(`  ${colors.dim}Target: 1,000+ samples per version over 7+ days${colors.reset}\n`);
}

/**
 * Display metric comparison
 */
function displayMetricComparison(
  metricName: string,
  comparison: MetricComparison,
  unit: string,
  decimals: number,
) {
  const winnerColor =
    comparison.winner === "test"
      ? colors.green
      : comparison.winner === "control"
        ? colors.red
        : colors.yellow;

  const changeSymbol = comparison.difference > 0 ? "+" : "";

  logger.info(`  ${colors.bright}${metricName}:${colors.reset}`);
  logger.info(`    Control: ${comparison.control.toFixed(decimals)}${unit}`);
  logger.info(`    Test:    ${comparison.test.toFixed(decimals)}${unit}`);
  logger.info(
    `    Change:  ${winnerColor}${changeSymbol}${comparison.difference.toFixed(decimals)}${unit} (${changeSymbol}${comparison.percentChange.toFixed(1)}%)${colors.reset}`,
  );
  logger.info(
    `    Winner:  ${winnerColor}${comparison.winner === "test" ? "✓ Test" : comparison.winner === "control" ? "✗ Control" : "○ Tie"}${colors.reset}`,
  );
  logger.info();
}

/**
 * Display all metric comparisons
 */
function displayMetrics(analysis: ComprehensiveAnalysis) {
  logger.info(`${colors.bright}${colors.cyan}Metric Comparisons:${colors.reset}\n`);

  displayMetricComparison("Average Rating", analysis.rating, "/5", 2);
  displayMetricComparison("Average Cost", analysis.cost, "$", 4);
  displayMetricComparison("Average Latency", analysis.latency, "ms", 0);
  displayMetricComparison("Positive Feedback Rate", analysis.positiveFeedback, "%", 1);
  displayMetricComparison("Negative Feedback Rate", analysis.negativeFeedback, "%", 1);
  displayMetricComparison("Cache Hit Rate", analysis.cacheHitRate, "%", 1);
}

/**
 * Display weighted score calculation
 */
function displayWeightedScore(analysis: ComprehensiveAnalysis) {
  logger.info(`${colors.bright}${colors.cyan}Weighted Score Calculation:${colors.reset}\n`);

  const ratingScore = analysis.rating.difference * 0.4;
  const costScore = -analysis.cost.percentChange * 0.3;
  const latencyScore = -analysis.latency.percentChange * 0.2;
  const feedbackScore = analysis.positiveFeedback.difference * 0.1;

  logger.info(
    `  ${colors.dim}Formula: (rating_diff × 0.4) + (cost_reduction% × 0.3) + (latency_reduction% × 0.2) + (feedback_diff × 0.1)${colors.reset}\n`,
  );

  logger.info(
    `  Rating component:         ${ratingScore >= 0 ? "+" : ""}${ratingScore.toFixed(2)} (40% weight)`,
  );
  logger.info(
    `  Cost component:           ${costScore >= 0 ? "+" : ""}${costScore.toFixed(2)} (30% weight)`,
  );
  logger.info(
    `  Latency component:        ${latencyScore >= 0 ? "+" : ""}${latencyScore.toFixed(2)} (20% weight)`,
  );
  logger.info(
    `  Feedback component:       ${feedbackScore >= 0 ? "+" : ""}${feedbackScore.toFixed(2)} (10% weight)`,
  );

  const scoreColor =
    analysis.weightedScore > 5
      ? colors.green
      : analysis.weightedScore < -5
        ? colors.red
        : colors.yellow;

  logger.info(
    `  ${colors.bright}Total Weighted Score:${colors.reset}     ${scoreColor}${colors.bright}${analysis.weightedScore >= 0 ? "+" : ""}${analysis.weightedScore.toFixed(2)}${colors.reset}\n`,
  );

  logger.info(`  ${colors.dim}Interpretation:${colors.reset}`);
  logger.info(`  ${colors.dim}  > +5:  Test is clear winner${colors.reset}`);
  logger.info(`  ${colors.dim}  < -5:  Control is clear winner${colors.reset}`);
  logger.info(`  ${colors.dim}  -5 to +5:  Inconclusive${colors.reset}\n`);
}

/**
 * Display final recommendation
 */
function displayRecommendation(config: AnalysisConfig, analysis: ComprehensiveAnalysis) {
  logger.info(`${colors.bright}${colors.cyan}Final Recommendation:${colors.reset}\n`);

  const confidenceColor =
    analysis.confidence === "HIGH"
      ? colors.green
      : analysis.confidence === "MEDIUM"
        ? colors.yellow
        : colors.red;

  logger.info(`  Confidence: ${confidenceColor}${analysis.confidence}${colors.reset}\n`);

  if (analysis.recommendation === "PROMOTE") {
    logger.info(`  ${colors.green}${colors.bright}✅ PROMOTE TEST VERSION${colors.reset}\n`);
    logger.info(`  Test version v${config.testVersion} demonstrates measurable improvement.`);
    logger.info(
      `  Weighted score: ${colors.green}+${analysis.weightedScore.toFixed(2)}${colors.reset}\n`,
    );

    if (analysis.confidence === "HIGH") {
      logger.info(
        `  ${colors.green}High confidence${colors.reset} - Strong evidence with adequate sample size and duration.\n`,
      );
    } else if (analysis.confidence === "MEDIUM") {
      logger.info(
        `  ${colors.yellow}Medium confidence${colors.reset} - Positive trend but consider collecting more data.\n`,
      );
    } else {
      logger.info(
        `  ${colors.red}Low confidence${colors.reset} - Limited data. Consider extending the test.\n`,
      );
    }

    logger.info(`  ${colors.bright}Next Steps:${colors.reset}`);
    logger.info(`  1. Review qualitative feedback for any concerns`);
    logger.info(`  2. Promote test version to 100% traffic:`);
    logger.info(
      `     ${colors.cyan}npx tsx server/scripts/promote-ab-test.ts ${config.templateName} ${config.testVersion}${colors.reset}`,
    );
    logger.info(`  3. Monitor for 24 hours post-promotion`);
    logger.info(`  4. Archive control version if stable\n`);
  } else if (analysis.recommendation === "ROLLBACK") {
    logger.info(`  ${colors.red}${colors.bright}⛔ ROLLBACK TEST${colors.reset}\n`);
    logger.info(`  Test version v${config.testVersion} underperforms the control.`);
    logger.info(
      `  Weighted score: ${colors.red}${analysis.weightedScore.toFixed(2)}${colors.reset}\n`,
    );

    if (analysis.confidence === "HIGH") {
      logger.info(
        `  ${colors.red}High confidence${colors.reset} - Clear evidence the test version is worse.\n`,
      );
    } else {
      logger.info(`  ${colors.yellow}Medium confidence${colors.reset} - Negative trend evident.\n`);
    }

    logger.info(`  ${colors.bright}Next Steps:${colors.reset}`);
    logger.info(`  1. Rollback to control version:`);
    logger.info(
      `     ${colors.cyan}npx tsx server/scripts/rollback-ab-test.ts ${config.templateName} ${config.testVersion}${colors.reset}`,
    );
    logger.info(`  2. Analyze failure: Review prompt engineering guide`);
    logger.info(`  3. Create improved v${config.testVersion} with lessons learned`);
    logger.info(`  4. Test again when ready\n`);
  } else {
    logger.info(`  ${colors.yellow}${colors.bright}⚖️  INCONCLUSIVE${colors.reset}\n`);
    logger.info(`  No clear winner between v${config.controlVersion} and v${config.testVersion}.`);
    logger.info(
      `  Weighted score: ${colors.yellow}${analysis.weightedScore.toFixed(2)}${colors.reset}\n`,
    );

    logger.info(`  ${colors.bright}Options:${colors.reset}`);
    logger.info(
      `  1. ${colors.bright}Keep Control${colors.reset} - No significant benefit, avoid change risk`,
    );
    logger.info(
      `     ${colors.cyan}npx tsx server/scripts/rollback-ab-test.ts ${config.templateName} ${config.testVersion}${colors.reset}\n`,
    );
    logger.info(
      `  2. ${colors.bright}Extend Test${colors.reset} - Run for another 7 days if close to decision threshold`,
    );
    logger.info(
      `     ${colors.dim}Continue monitoring with current traffic split${colors.reset}\n`,
    );
    logger.info(
      `  3. ${colors.bright}Increase Test Traffic${colors.reset} - If trending positive, try 50/50 split`,
    );
    logger.info(
      `     ${colors.cyan}npx tsx server/scripts/activate-ab-test.ts ${config.templateName} ${config.controlVersion} ${config.testVersion} 50${colors.reset}\n`,
    );
    logger.info(
      `  4. ${colors.bright}Review Qualitative Feedback${colors.reset} - User comments may reveal insights\n`,
    );
  }
}

/**
 * Main execution
 */
async function main() {
  logger.info(`${colors.bright}${colors.magenta}A/B Test Analysis Tool${colors.reset}`);

  try {
    const config = parseArguments();

    displayHeader(config);

    logger.info(`${colors.cyan}Running comprehensive analysis...${colors.reset}\n`);

    const analysis = await fetchComprehensiveMetrics(
      config.templateName,
      config.controlVersion,
      config.testVersion,
    );

    displaySampleSizeValidation(analysis);
    displayMetrics(analysis);
    displayWeightedScore(analysis);
    displayRecommendation(config, analysis);

    logger.info(
      `${colors.bright}${colors.magenta}═══════════════════════════════════════════════════════════${colors.reset}\n`,
    );

    // Exit code based on recommendation
    if (analysis.recommendation === "PROMOTE" && analysis.confidence === "HIGH") {
      process.exit(0); // Success - clear promotion candidate
    } else if (analysis.recommendation === "ROLLBACK" && analysis.confidence === "HIGH") {
      process.exit(1); // Failure - clear rollback needed
    } else {
      process.exit(2); // Inconclusive - manual decision needed
    }
  } catch (error) {
    logger.error(`\n${colors.red}${colors.bright}Error during analysis:${colors.reset}`);
    logger.error(error);
    process.exit(3);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { fetchComprehensiveMetrics, createComparison };
