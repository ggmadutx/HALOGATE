/**
 * Predictive Analytics Cron Job
 *
 * Registers the daily predictive analytics job with the unified scheduler.
 * Runs at 1:00 AM daily — before the 2–3:30 AM compliance jobs window.
 *
 * Analyses performed each run:
 *   1. BCDR test failure trend
 *   2. Evidence expiry forecasting
 *   3. Vendor risk trajectory
 *   4. Training completion at risk
 *   5. Incident rate spike
 *   6. Audit readiness gap
 */

import { registerScheduledJob } from "../services/unifiedJobScheduler";
import { runPredictiveAnalytics } from "../services/predictiveAnalyticsService";
import { logger } from "../logger";

export function registerPredictiveAnalyticsJobs(): void {
  registerScheduledJob(
    "predictive-analytics-daily",
    "0 1 * * *", // 1:00 AM daily
    runPredictiveAnalytics,
    {
      id: "predictive-analytics-daily",
      description:
        "Daily predictive analytics: BCDR trends, evidence expiry, vendor risk, training gaps, incident spikes, audit readiness",
      priority: "high",
      category: "compliance",
      timeoutMs: 300000,
      retryOnFailure: true,
      maxRetries: 2,
    },
  );

  logger.info("[PredictiveAnalytics] Registered daily job at 1:00 AM");
}
