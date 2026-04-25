import { db } from "../db";
import { complianceControls } from "@shared/schema/compliance";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";
import { eq } from "drizzle-orm";
import { burnInTelemetryService } from "./burnInTelemetryService";

/**
 * Muscle Memory Drill Service
 *
 * Conducts automated strengthening drills to cross-train Griot's reasoning
 * and verify the "Remediation-Validation-Justification" pipeline.
 */
class MuscleMemoryDrillService {
  /**
   * Run a "Muscle Memory" drill for a specific organization
   * Stimulates the platform and monitors Griot's autonomous response.
   */
  async runStrengtheningDrill(orgProfileId: string) {
    logger.info(`[MuscleMemoryDrill] Init: Strengthening drill for Org: ${orgProfileId}`);

    try {
      // 1. Identify a candidate control for the strengthening exercise
      // Prefer high-severity controls that are 'implemented' to test the justification loop
      const [targetControl] = await db
        .select()
        .from(complianceControls)
        .where(eq(complianceControls.implementationStatus, "implemented"))
        .limit(1);

      if (!targetControl) {
        logger.warn(
          `[MuscleMemoryDrill] Abort: No suitable 'implemented' control found for Org: ${orgProfileId}`,
        );
        return { success: false, reason: "no_candidate_control" };
      }

      logger.info(
        `[MuscleMemoryDrill] Stimulus: Targeting ${targetControl.name} (${targetControl.id})`,
      );

      // 2. Log 'Black Box' Stimulus for Telemetry
      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: "logic_trace",
        event: "STRENGTHENING_STIMULUS",
        metadata: {
          controlId: targetControl.id,
          framework: targetControl.framework,
          scenario: "AUTONOMOUS_JUSTIFICATION_RECOVERY",
        },
      });

      // 3. Trigger the Autonomous Pipeline
      // We simulate a task completion which triggers the EvidenceCollectionAgent,
      // which in turn triggers the GriotAuditEvidenceService.
      await crossPortalEventService.publishEvent("remediation.task_completed", {
        orgProfileId,
        controlId: targetControl.id,
        taskId: `drill-muscle-${Date.now()}`,
        sourceControlId: targetControl.id,
      });

      // 4. Log Success and wait for pipeline propagation
      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: "logic_trace",
        event: "STRENGTHENING_DRILL_LAUNCHED",
        metadata: {
          target: targetControl.id,
          expectedOutcome: "autonomous_justification_generation",
        },
      });

      return {
        success: true,
        targetControlId: targetControl.id,
        logicTrace: "STRENGTHENING_DRILL_LAUNCHED",
      };
    } catch (error) {
      logger.error(`[MuscleMemoryDrill] Critical Error:`, error);
      throw error;
    }
  }
}

export const muscleMemoryDrillService = new MuscleMemoryDrillService();
