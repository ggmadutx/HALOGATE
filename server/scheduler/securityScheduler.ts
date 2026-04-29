/**
 * Security Scan Scheduler
 * 
 * Automated scheduler that runs security scans at configured intervals.
 * Uses a simple interval-based approach that checks every hour for due scans.
 */

import { checkAndRunScheduledScans, initializeScanSchedules } from "../services/securityScanService";
import { logger } from "../logger";

let schedulerInterval: NodeJS.Timeout | null = null;
const CHECK_INTERVAL_MS = 60 * 60 * 1000; // Check every hour

/**
 * Start the security scan scheduler
 */
export async function startSecurityScheduler(): Promise<void> {
  logger.info("[Security Scheduler] Initializing...");
  
  try {
    // Initialize default schedules if not already set
    await initializeScanSchedules();
    logger.info("[Security Scheduler] Schedules initialized");
    
    // Run initial check for any overdue scans
    const dueResults = await checkAndRunScheduledScans();
    if (dueResults.length > 0) {
      logger.info(`[Security Scheduler] Ran ${dueResults.length} overdue scans on startup`);
    }
    
    // Set up hourly check interval
    schedulerInterval = setInterval(async () => {
      try {
        logger.info("[Security Scheduler] Running scheduled check...");
        const results = await checkAndRunScheduledScans();
        if (results.length > 0) {
          logger.info(`[Security Scheduler] Completed ${results.length} scheduled scans`);
          for (const result of results) {
            logger.info(`  - ${result.scanType}: ${result.status}`);
          }
        }
      } catch (error) {
        logger.error("[Security Scheduler] Error during scheduled check:", error);
      }
    }, CHECK_INTERVAL_MS);
    
    logger.info("[Security Scheduler] Started - checking for due scans every hour");
  } catch (error) {
    logger.error("[Security Scheduler] Failed to initialize:", error);
  }
}

/**
 * Stop the security scan scheduler
 */
export function stopSecurityScheduler(): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    logger.info("[Security Scheduler] Stopped");
  }
}

/**
 * Check if scheduler is running
 */
export function isSchedulerRunning(): boolean {
  return schedulerInterval !== null;
}
