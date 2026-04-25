import { db } from "../db";
import { sql } from "drizzle-orm";
import { orgProfiles } from "@shared/schema";
import { logger } from "../logger";
import { registerScheduledJob } from "../services/unifiedJobScheduler";
import { aiGovernanceExporterService } from "../services/aiGovernanceExporterService";

/**
 * Checks if a given date is the first business day (Mon-Fri) of its month.
 */
export function isFirstBusinessDayOfMonth(date: Date = new Date()): boolean {
  const day = date.getDate();
  const dayOfWeek = date.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

  // If it's the 1st and a weekday, yes.
  if (day === 1 && dayOfWeek >= 1 && dayOfWeek <= 5) return true;

  // If it's the 2nd and today is Monday, and the 1st was Sunday, yes.
  if (day === 2 && dayOfWeek === 1) return true;

  // If it's the 3rd and today is Monday, and the 1st was Saturday, yes.
  if (day === 3 && dayOfWeek === 1) return true;

  return false;
}

/**
 * Monthly AI Governance Posture Job
 *
 * Scheduled to run daily to check for the first business day,
 * then broadcasts the boardroom-level digest to all organizations.
 */
async function runAiGovernanceMonthlyDigest(): Promise<void> {
  if (!isFirstBusinessDayOfMonth()) {
    logger.debug("[AiGovernanceJob] Not the first business day of the month. Skipping digest.");
    return;
  }

  logger.info(
    "[AiGovernanceJob] First business day detected. Starting monthly AI Governance digest broadcast.",
  );

  try {
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles);

    for (const org of orgs) {
      try {
        await aiGovernanceExporterService.sendMonthlyGovernanceDigest(org.id);
      } catch (err) {
        logger.error(`[AiGovernanceJob] Failed to send digest for org ${org.id}`, err);
      }
    }

    logger.info(
      `[AiGovernanceJob] Monthly digest broadcast complete for ${orgs.length} organizations.`,
    );
  } catch (err) {
    logger.error("[AiGovernanceJob] Critical failure in digest broadcast", err);
  }
}

export function registerAiGovernanceMonthlyJob(): void {
  registerScheduledJob(
    "ai-governance-monthly-digest",
    "0 9 * * *", // Run at 09:00 daily - the handler checks if it's the 1BDoM
    runAiGovernanceMonthlyDigest,
    {
      id: "ai-governance-monthly-digest",
      description: "Monthly AI Governance Stakeholder Digest (Boardroom level)",
      priority: "high",
      category: "ai_governance",
      enabled: true,
    },
  );
}
