/**
 * Email Nurture Cron Job
 *
 * Processes email nurture sequences daily
 * Run this with: node-cron or as a scheduled task
 */

import cron from "node-cron";
import { processNurtureSequence } from "../services/emailNurtureService";
import { logger } from "../lib/logger";

/**
 * Schedule: Every day at 9:00 AM
 */
export function startEmailNurtureCron() {
  // Run every day at 9:00 AM
  cron.schedule("0 9 * * *", async () => {
    try {
      logger.info("[EmailNurtureCron] Starting daily nurture sequence processing");
      await processNurtureSequence();
      logger.info("[EmailNurtureCron] Daily nurture sequence processing complete");
    } catch (error) {
      logger.error("[EmailNurtureCron] Failed to process nurture sequence", { error });
    }
  });

  logger.info("[EmailNurtureCron] Email nurture cron job initialized (runs daily at 9:00 AM)");
}
