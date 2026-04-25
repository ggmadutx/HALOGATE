import cron from "node-cron";
import { ecosystemSync } from "../services/ecosystemSync";
import { logger } from "../logger";

let syncJob: cron.ScheduledTask | null = null;
let isRunning = false;

export function startEcosystemSyncScheduler() {
  if (syncJob) {
    logger.info("[EcosystemSync] Scheduler already running");
    return;
  }

  syncJob = cron.schedule("0 */6 * * *", async () => {
    if (isRunning) {
      logger.info("[EcosystemSync] Skipping run - previous sync still in progress");
      return;
    }

    logger.info("[EcosystemSync] Starting scheduled sync run...");
    isRunning = true;

    try {
      const result = await ecosystemSync.startSync("scheduled");
      logger.info(
        `[EcosystemSync] Scheduled sync completed - Health Score: ${result.healthScore}%, Findings: ${(result.operationsFindings || 0) + (result.functionalityFindings || 0) + (result.gapFindings || 0) + (result.improvementFindings || 0)}`,
      );
    } catch (error) {
      logger.error("[EcosystemSync] Scheduled sync failed:", error);
    } finally {
      isRunning = false;
    }
  });

  logger.info("[EcosystemSync] Scheduler started - running every 6 hours (at :00)");
}

export function stopEcosystemSyncScheduler() {
  if (syncJob) {
    syncJob.stop();
    syncJob = null;
    logger.info("[EcosystemSync] Scheduler stopped");
  }
}

export async function runManualSync(triggeredById?: string) {
  if (isRunning) {
    throw new Error("Sync already in progress");
  }

  isRunning = true;
  try {
    const result = await ecosystemSync.startSync("manual", triggeredById);
    return result;
  } finally {
    isRunning = false;
  }
}

export function isSyncRunning() {
  return isRunning;
}

export function getNextScheduledRun(): string {
  const now = new Date();
  const hours = now.getHours();
  const nextRunHour = Math.ceil(hours / 6) * 6;

  const nextRun = new Date(now);
  if (nextRunHour >= 24) {
    nextRun.setDate(nextRun.getDate() + 1);
    nextRun.setHours(0, 0, 0, 0);
  } else if (nextRunHour === hours && now.getMinutes() > 0) {
    nextRun.setHours(nextRunHour + 6, 0, 0, 0);
    if (nextRun.getHours() >= 24) {
      nextRun.setDate(nextRun.getDate() + 1);
      nextRun.setHours(nextRun.getHours() - 24, 0, 0, 0);
    }
  } else {
    nextRun.setHours(nextRunHour, 0, 0, 0);
  }

  return nextRun.toISOString();
}
