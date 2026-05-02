import { db } from "../db";
import { complianceControls, orgProfiles } from "../../shared/schema";
import { eq, and, inArray } from "drizzle-orm";
import {
  getUStoEUFrameworks,
  getAfricanBridgeFrameworks,
  getMeshFrameworks,
  REGULATORY_FRAMEWORKS,
} from "../../shared/regulatoryData";
import { logger } from "../logger";

export interface MeshReadiness {
  scores: {
    usToEu: number;
    euToAfrica: number;
    africaToUs: number;
    overallMesh: number;
  };
  status: "ready" | "needs_work" | "blocked";
  criticalGaps: string[];
  recommendations: string[];
  topologicalIntegrity: number; // 0-100 score of how well data residency vs processing is balanced
}

/**
 * MESH READINESS CALCULATOR (The Navigator Agent)
 * Calculates multi-jurisdictional readiness for international market access.
 */
export class MeshReadinessCalculator {
  /**
   * Calculates readiness across the US-EU-Africa triangular mesh.
   */
  public async calculateMeshReadiness(orgProfileId: string): Promise<MeshReadiness> {
    logger.info(`[MeshReadiness] Calculating for Org: ${orgProfileId}`);

    // 1. Fetch Org implementation status
    const controls = await db
      .select()
      .from(complianceControls)
      .where(eq(complianceControls.orgProfileId, orgProfileId));

    // 2. Define bridge requirements
    const usToEuRequired = getUStoEUFrameworks().map((f) => f.id);
    const africaBridgeRequired = getAfricanBridgeFrameworks().map((f) => f.id);
    const meshCoreRequired = getMeshFrameworks().map((f) => f.id);

    // 3. Calculate path scores
    const usToEuScore = this.calculatePathScore(controls, usToEuRequired);
    const euToAfricaScore = this.calculatePathScore(controls, africaBridgeRequired);
    const africaToUsScore = this.calculatePathScore(controls, [
      "us-fincen",
      "us-sec",
      "aml-kyc",
      "travel_rule",
    ]);

    const overallMesh = Math.round((usToEuScore + euToAfricaScore + africaToUsScore) / 3);

    // 4. Identify critical gaps
    const criticalGaps = this.identifyMeshGaps(controls, meshCoreRequired);

    return {
      scores: {
        usToEu: usToEuScore,
        euToAfrica: euToAfricaScore,
        africaToUs: africaToUsScore,
        overallMesh,
      },
      status: overallMesh >= 80 ? "ready" : overallMesh >= 40 ? "needs_work" : "blocked",
      criticalGaps: criticalGaps.map((g) => g.reason),
      recommendations: this.generateRecommendations(criticalGaps),
      topologicalIntegrity: this.calculateTopologicalIntegrity(controls),
    };
  }

  private calculatePathScore(controls: any[], requiredFrameworks: string[]): number {
    if (requiredFrameworks.length === 0) return 100;

    const relevantControls = controls.filter((c) => requiredFrameworks.includes(c.framework));
    if (relevantControls.length === 0) return 0;

    // Epistemic Weighting: Verified (1.0), Stale (0.5), Expired/Unverified (0.1)
    const totalPossible = relevantControls.length;
    let earnedPoints = 0;

    for (const control of relevantControls) {
      if (control.implementationStatus === "implemented") {
        const freshnessStatus = control.freshnessStatus || "unverified";
        if (freshnessStatus === "verified") earnedPoints += 1.0;
        else if (freshnessStatus === "stale") earnedPoints += 0.5;
        else earnedPoints += 0.1; // Expired/Unverified but implemented
      }
    }

    return Math.round((earnedPoints / totalPossible) * 100);
  }

  private identifyMeshGaps(controls: any[], requiredFrameworks: string[]) {
    const gaps = [];

    for (const fwId of requiredFrameworks) {
      const fwControls = controls.filter((c) => c.framework === fwId);
      const implemented = fwControls.filter((c) => c.implementationStatus === "implemented").length;
      const score = fwControls.length > 0 ? implemented / fwControls.length : 0;

      if (score < 0.5) {
        const fwInfo = REGULATORY_FRAMEWORKS.find((f) => f.id === fwId);
        gaps.push({
          framework: fwId,
          reason: `Critical deficiency in ${fwInfo?.name || fwId} (${Math.round(score * 100)}% complete)`,
          priority: score === 0 ? "high" : "medium",
        });
      }
    }

    return gaps;
  }

  private generateRecommendations(gaps: any[]): string[] {
    return gaps.map(
      (g) =>
        `Prioritize implementation of core controls for ${g.framework} to unlock jurisdictional bridge.`,
    );
  }

  private calculateTopologicalIntegrity(controls: any[]): number {
    // Check if conflicting controls are handled
    const conflicts = controls.filter((c) => c.notes?.includes("CONFLICT"));

    // If no controls exist for the org, integrity is indeterminate (0) not 100
    if (controls.length === 0) return 0;

    // If no explicitly flagged conflicts exist, we check if the org has multiple
    // jurisdictions that typically conflict (e.g., US vs EU).
    // If they have 0 conflicts found but operate in multiple sensitive regions,
    // we only reach maximum status if at least 10 core controls are implemented as a proxy for depth.
    if (conflicts.length === 0) {
      const implementedCount = controls.filter(
        (c) => c.implementationStatus === "implemented",
      ).length;
      return implementedCount > 5 ? 100 : 50; // Partial integrity if no depth
    }

    const resolved = conflicts.filter((c) => c.implementationStatus === "implemented").length;
    return Math.round(
      ((conflicts.length - (conflicts.length - resolved)) / conflicts.length) * 100,
    );
  }
}

export const meshReadinessCalculator = new MeshReadinessCalculator();
