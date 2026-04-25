import { db } from "../db";
import { agentEvents, anonymizedPatterns } from "@shared/schema/neural";
import { remediationTasks, remediationPlans } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";

/**
 * Resolution History Service
 *
 * Gap 3: Memory & Learning.
 * Tracks the success and timing of agent-proposed remediation.
 * Feeds back into the Predictive Analytics engine to improve realism.
 */
class ResolutionHistoryService {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[ResolutionHistory] Initializing Learning Loop listeners.");

    // Subscribe to task completion to track MTTR
    crossPortalEventService.subscribe("remediation.task_completed", (payload) =>
      this.processResolution(payload),
    );
  }

  /**
   * Tracks a resolution event and updates the 'Memory' of the system
   */
  private async processResolution(payload: any) {
    try {
      const { taskId, orgProfileId } = payload;
      if (!taskId) return;

      // 1. Fetch task and plan details
      const [task] = await db
        .select()
        .from(remediationTasks)
        .where(eq(remediationTasks.id, taskId))
        .limit(1);
      if (!task || !task.remediationPlanId) return;

      const [plan] = await db
        .select()
        .from(remediationPlans)
        .where(eq(remediationPlans.id, task.remediationPlanId))
        .limit(1);
      if (!plan) return;

      // 2. Calculate MTTR (Time since plan was proposed)
      const resolutionTimeHours =
        (Date.now() - new Date(plan.createdAt!).getTime()) / (1000 * 60 * 60);

      logger.info(
        `[ResolutionHistory] Resolution captured for Plan [${plan.id}]. Hours: ${resolutionTimeHours.toFixed(2)}`,
      );

      // 3. Persist to Anonymized Patterns (Gap 5: Benchmarking)
      // We aggregate by framework and severity
      const patternKey = `${plan.sourceFramework}:${plan.riskRating || "medium"}`;

      await this.updateAnonymousBenchmarking(patternKey, resolutionTimeHours);
    } catch (err) {
      logger.error("[ResolutionHistory] Failed to process resolution", err);
    }
  }

  /**
   * Updates the global (anonymized) MTTR averages
   */
  private async updateAnonymousBenchmarking(key: string, hours: number) {
    const [existing] = await db
      .select()
      .from(anonymizedPatterns)
      .where(and(eq(anonymizedPatterns.category, "mttr"), eq(anonymizedPatterns.patternKey, key)));

    if (existing) {
      const newSampleSize = existing.sampleSize + 1;
      const currentAvg = (existing.patternValue as any).avgHours || 0;
      const newAvg = (currentAvg * existing.sampleSize + hours) / newSampleSize;

      await db
        .update(anonymizedPatterns)
        .set({
          patternValue: { avgHours: newAvg, lastResolution: hours },
          sampleSize: newSampleSize,
          updatedAt: new Date(),
        })
        .where(eq(anonymizedPatterns.id, existing.id));
    } else {
      await db.insert(anonymizedPatterns).values({
        category: "mttr",
        patternKey: key,
        patternValue: { avgHours: hours, lastResolution: hours },
        sampleSize: 1,
      });
    }
  }

  /**
   * Retrieves benchmarks for predictive adjustment
   */
  public async getBenchmarkMTTR(framework: string, severity: string): Promise<number> {
    const key = `${framework}:${severity}`;
    const [pattern] = await db
      .select()
      .from(anonymizedPatterns)
      .where(and(eq(anonymizedPatterns.category, "mttr"), eq(anonymizedPatterns.patternKey, key)));

    return (pattern?.patternValue as any)?.avgHours || 24; // Default to 24h if no data
  }
}

export const resolutionHistoryService = new ResolutionHistoryService();
