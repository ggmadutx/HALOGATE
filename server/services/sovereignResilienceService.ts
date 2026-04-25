import { db } from "../db";
import { complianceControls, roadmapTasks, policyDrafts } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { forensicLedgerService } from "./forensicLedgerService";
import { logger } from "../logger";

interface ResilienceHealth {
  score: number; // 0-100
  driftCount: number;
  healedCount: number;
  lastMonitorRun: Date;
  status: "optimal" | "at_risk" | "degraded";
}

/**
 * SOVEREIGN RESILIENCE SERVICE (The Immune System)
 * Detects internal compliance drift and enforces Epistemic Decay policies.
 */
export class SovereignResilienceService {
  private readonly SLA_CRITICAL_DAYS = 30;
  private readonly SLA_STANDARD_DAYS = 90;

  /**
   * Main monitor loop: Detects compliance decay and logic drift.
   */
  public async monitorDrift(orgProfileId: string): Promise<ResilienceHealth> {
    logger.info(`[Resilience] Running Epistemic Decay check for Org: ${orgProfileId}`);

    // 1. Fetch all implemented controls to check for decay
    const controls = await db
      .select()
      .from(complianceControls)
      .where(
        and(
          eq(complianceControls.orgProfileId, orgProfileId),
          eq(complianceControls.implementationStatus, "implemented"),
        ),
      );

    let driftCount = 0;
    let healedCount = 0;
    let totalScore = 0;

    for (const control of controls) {
      const { status, score } = this.calculateEpistemicState(control);
      totalScore += score;

      // Update state in DB
      await db
        .update(complianceControls)
        .set({
          freshnessStatus: status as any,
          freshnessScore: score.toString(), // Score is real/numeric in PG
          lastEpistemicCheckAt: new Date(),
        })
        .where(eq(complianceControls.id, control.id));

      if (status === "stale" || status === "expired") {
        driftCount++;
        await this.draftRemediation(orgProfileId, control, status);
        healedCount++;
      }
    }

    // 2. Detect Integrity Drift (Forensic Failures)
    const integrityValid = await forensicLedgerService.verifyChainIntegrity();

    const aggregateScore = this.calculateAggregateHealth(
      controls.length,
      totalScore,
      integrityValid.valid,
    );

    return {
      score: aggregateScore,
      driftCount,
      healedCount,
      lastMonitorRun: new Date(),
      status: aggregateScore >= 90 ? "optimal" : aggregateScore >= 70 ? "at_risk" : "degraded",
    };
  }

  /**
   * Calculates the 4-state Epistemic model based on canonical thresholds.
   */
  private calculateEpistemicState(control: any): { status: string; score: number } {
    const updatedAt = new Date(control.updatedAt).getTime();
    const now = Date.now();
    const ageDays = (now - updatedAt) / (1000 * 60 * 60 * 24);

    const sla = control.severity === "critical" ? this.SLA_CRITICAL_DAYS : this.SLA_STANDARD_DAYS;
    const grace = sla * 2;

    if (!control.evidence) return { status: "unverified", score: 0 };

    if (ageDays < sla) {
      return { status: "verified", score: 1.0 };
    } else if (ageDays < grace) {
      return { status: "stale", score: 0.7 };
    } else {
      return { status: "expired", score: 0.3 };
    }
  }

  private async draftRemediation(orgProfileId: string, control: any, status: string) {
    logger.warn(`[Resilience] Drafting remediation for ${status} control: ${control.controlId}`);

    // 1. Create a Remediation Task (Draft Only - Human Review Required)
    const [existingTask] = await db
      .select()
      .from(roadmapTasks)
      .where(
        and(
          eq(roadmapTasks.orgProfileId, orgProfileId),
          eq(roadmapTasks.title, `REMEDIATION: Refresh ${control.controlId}`),
        ),
      );

    if (!existingTask) {
      await db.insert(roadmapTasks).values({
        orgProfileId,
        phase: "remediation",
        title: `REMEDIATION: Refresh ${control.controlId}`,
        description: `Epistemic Decay detected. Control "${control.name}" is ${status.toUpperCase()}. Action: Refresh evidence and re-verify.`,
        deliverable: "Refreshed Evidence Bundle",
        isCompleted: false,
        priority: control.severity === "critical" ? "high" : "medium",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      } as any);
    }

    // 2. Create a Policy Sync Draft (DO NOT AUTO-FIX POLICY)
    await db.insert(policyDrafts).values({
      orgProfileId,
      title: `EPISTEMIC DRIFT: ${control.controlId}`,
      type: "internal_policy",
      content: `### Decay Alert: ${control.controlId}\n\nEvidence for this control is now **${status.toUpperCase()}**. \n\n**Impact:** The Sovereignty Score has been adjusted. Please initiate a re-verification of the implementation.`,
      author: "Sovereign Resilience Authority",
      status: "in_progress",
      completionPercent: 0,
    });

    // 3. Log to Forensic Ledger
    await forensicLedgerService.logAgentDecision(
      "RESILIENCE_AUTHORITY",
      `DETECT_EPISTEMIC_${status.toUpperCase()}`,
      {
        controlId: control.controlId,
        status,
        ageDays: Math.floor(
          (Date.now() - new Date(control.updatedAt).getTime()) / (1000 * 60 * 60 * 24),
        ),
      },
      orgProfileId,
      { confidence: 1.0, logicBranch: "epistemic-decay-monitoring" },
    );
  }

  private calculateAggregateHealth(
    count: number,
    totalScore: number,
    integrityValid: boolean,
  ): number {
    if (count === 0) return integrityValid ? 100 : 50;

    const baseScore = (totalScore / count) * 100;
    let finalScore = baseScore;

    if (!integrityValid) finalScore -= 50;

    return Math.round(Math.max(0, Math.min(100, finalScore)));
  }
}

export const sovereignResilienceService = new SovereignResilienceService();
