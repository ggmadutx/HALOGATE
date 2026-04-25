import { db } from "../db";
import {
  complianceControls,
  regulatoryAlerts,
  roadmapTasks,
  policyDrafts,
} from "../../shared/schema";
import { eq, and, inArray } from "drizzle-orm";
import { REGULATORY_FRAMEWORKS } from "../../shared/regulatoryData";
import { logger } from "../logger";
import { agentLLMService } from "./agentLLMService";
import { forensicLedgerService } from "./forensicLedgerService";

/**
 * DELTA ASSESSMENT ENGINE (The Change Agent)
 * Identifies compliance gaps when regulatory frameworks evolve.
 */
export class DeltaAssessmentEngine {
  /**
   * Performs a delta assessment between a current implementation and a new regulatory shift.
   */
  public async performDeltaAssessment(orgProfileId: string, alertId: number) {
    logger.info(`[DeltaEngine] Performing assessment for Alert: ${alertId}`);

    // 1. Fetch the alert
    const [alert] = await db
      .select()
      .from(regulatoryAlerts)
      .where(eq(regulatoryAlerts.id, alertId));
    if (!alert) throw new Error("Regulatory alert not found");

    // 2. Identify target framework
    const targetFramework = alert.regulation; // e.g., 'mica'
    const frameworkInfo = REGULATORY_FRAMEWORKS.find((f) => f.id === targetFramework);

    // 3. Fetch existing controls for this org/framework
    const currentControls = await db
      .select()
      .from(complianceControls)
      .where(
        and(
          eq(complianceControls.orgProfileId, orgProfileId),
          eq(complianceControls.framework, targetFramework),
        ),
      );

    // 4. Invoke AI to determine 'Deltas' (New controls or required updates)
    const result = await agentLLMService.analyzeFindings({
      agentType: "delta_analyzer",
      orgProfileId,
      orgContext: `
        Analyse the DELTA between current compliance status and a new regulatory update.
        UPDATE SUMMARY: ${alert.summary}
        AFFECTED ARTICLES: ${alert.affectedArticles?.join(", ") || "General"}
        
        CURRENT CONTROLS:
        ${currentControls.map((c) => `- ${c.controlId}: ${c.implementationStatus}`).join("\n")}
      `,
      findings: [{ title: alert.title, context: alert.summary }],
    });

    const deltas =
      result.enrichedFindings[0]?.detailedAnalysis || "No significant deltas identified.";

    // 5. [Forensic Anchoring] Log the delta assessment for Sovereign V&V
    await forensicLedgerService.logAgentDecision(
      "delta-assessment-engine",
      "CONDUCT_DELTA_ASSESSMENT",
      {
        alertId,
        framework: targetFramework,
        impactLevel: alert.impactLevel,
        citations: [
          `Alert: ${alert.title}`,
          `Article(s): ${alert.affectedArticles?.join(", ") || "General"}`,
        ],
      },
      orgProfileId,
      { confidence: 0.9, logicBranch: "gap-analysis" },
    );

    // 6. Generate Remediation Roadmap (Phase 4 Deliverable)
    await this.generateRemediationRoadmap(orgProfileId, alert, deltas);

    return {
      alertId,
      framework: targetFramework,
      deltas,
      remediationGenerated: true,
    };
  }

  private async generateRemediationRoadmap(orgProfileId: string, alert: any, deltas: string) {
    // Create a high-priority task for the delta assessment
    await db.insert(roadmapTasks).values({
      orgProfileId,
      phase: "remediation",
      title: `Delta Remediation: ${alert.title}`,
      description: `Regulatory shift detected in ${alert.regulation}. Delta Analysis:\n${deltas}`,
      deliverable: "Update Controls and Policies",
      isCompleted: false,
      priority: alert.impactLevel === "critical" ? "high" : "medium",
    } as any);

    // Create a policy update draft
    await db.insert(policyDrafts).values({
      orgProfileId,
      title: `Regulatory Sync: ${alert.title}`,
      type: "privacy_policy",
      content: `# Regulatory Update: ${alert.title}\n\n**Impact:** ${alert.impactLevel}\n\n**Deltas Identified:**\n${deltas}`,
      author: "Halogate Delta Engine",
      status: "in_progress",
      completionPercent: 30,
    });
  }
}

export const deltaAssessmentEngine = new DeltaAssessmentEngine();
