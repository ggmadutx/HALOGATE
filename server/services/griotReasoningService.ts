import { db } from "../db";
import {
  jurisdictionNodes,
  licensingEdges,
  marketAccessPathways,
} from "@shared/schema/jurisdictionMesh";
import {
  micaObligations,
  carfReports,
  executiveLiabilityProfiles,
} from "@shared/schema/regulatory";
import { eq, and, or, inArray, sql } from "drizzle-orm";
import { logger } from "../logger";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { agentLLMService } from "./agentLLMService";
import crypto from "crypto";

export interface JurisdictionalImpact {
  originJurisdiction: string;
  impactedJurisdictions: string[];
  dependencyChain: string[];
  affectedObjects: Array<{
    id: string;
    type: string;
    name: string;
    impactScore: number;
  }>;
}

export interface ReasoningResult {
  eventId: string;
  utilityScore: number;
  reasoning: string;
  impactMap: JurisdictionalImpact;
  recommendedAction: string;
  auditJustification?: string;
}

class GriotReasoningService {
  /**
   * Performs a 2-hop traversal to map jurisdictional dependencies.
   * Example: London (EU) change -> Mauritius (Bridge) -> Dallas (US) Contract.
   */
  async mapJurisdictionalImpact(
    orgProfileId: string,
    originJurisdictionCode: string,
  ): Promise<JurisdictionalImpact> {
    try {
      logger.info(
        `[GriotReasoning] Mapping impact for ${originJurisdictionCode} (Org: ${orgProfileId})`,
      );

      // Verify origin node exists
      const [originNode] = await db
        .select()
        .from(jurisdictionNodes)
        .where(eq(jurisdictionNodes.code, originJurisdictionCode));
      if (!originNode) {
        logger.warn(
          `[GriotReasoning] Origin jurisdiction ${originJurisdictionCode} not found in Mesh Nodes. Proceeding with empty impact.`,
        );
        return {
          originJurisdiction: originJurisdictionCode,
          impactedJurisdictions: [],
          dependencyChain: [originJurisdictionCode],
          affectedObjects: [],
        };
      }

      // Hop 1: Find direct edges from origin
      const directEdges = await db
        .select()
        .from(licensingEdges)
        .where(
          and(
            eq(licensingEdges.isActive, true),
            or(
              eq(licensingEdges.fromJurisdiction, originJurisdictionCode),
              eq(licensingEdges.toJurisdiction, originJurisdictionCode),
            ),
          ),
        );

      const level1Codes = new Set<string>();
      directEdges.forEach((edge) => {
        level1Codes.add(edge.fromJurisdiction);
        level1Codes.add(edge.toJurisdiction);
      });
      level1Codes.delete(originJurisdictionCode);

      // Hop 2: Find secondary edges from level 1 nodes (bidirectional, like Hop 1).
      // Asymmetric traversal here would undercount real licensing dependencies
      // (e.g., EU↔Mauritius↔US bridges where the upstream edge is registered
      // in the opposite direction).
      const level2Codes = new Set<string>();
      if (level1Codes.size > 0) {
        const level1Array = Array.from(level1Codes);
        const secondaryEdges = await db
          .select()
          .from(licensingEdges)
          .where(
            and(
              eq(licensingEdges.isActive, true),
              or(
                inArray(licensingEdges.fromJurisdiction, level1Array),
                inArray(licensingEdges.toJurisdiction, level1Array),
              ),
            ),
          );

        secondaryEdges.forEach((edge) => {
          level2Codes.add(edge.fromJurisdiction);
          level2Codes.add(edge.toJurisdiction);
        });
        // Don't double-count level1 nodes or the origin in the level2 set.
        for (const c of level1Codes) level2Codes.delete(c);
      }

      // Remove origin and duplicates
      level2Codes.delete(originJurisdictionCode);
      const allImpacted = Array.from(new Set([...level1Codes, ...level2Codes]));

      // Map to business objects (Example logic: search contracts/profiles in these jurisdictions)
      // For now, we'll look for Executive Profiles and CARF reports linked to these codes
      const affectedObjects: JurisdictionalImpact["affectedObjects"] = [];

      // Check for Executive Profiles in impacted zones
      const profiles = await db
        .select()
        .from(executiveLiabilityProfiles)
        .where(eq(executiveLiabilityProfiles.orgProfileId, orgProfileId));

      // Score by hop distance: direct neighbors (level1) score higher than indirect (level2)
      const level1Set = level1Codes;
      const level2Set = level2Codes;
      profiles.forEach((p) => {
        if (allImpacted.length > 0) {
          // Direct exposure warrants a higher impact score than transitive exposure
          const directHit = level1Set.size > 0;
          const indirectOnly = !directHit && level2Set.size > 0;
          const impactScore = directHit ? 0.85 : indirectOnly ? 0.55 : 0.3;
          affectedObjects.push({
            id: p.id,
            type: "executive_liability_profile",
            name: p.name,
            impactScore,
          });
        }
      });

      return {
        originJurisdiction: originJurisdictionCode,
        impactedJurisdictions: allImpacted,
        dependencyChain: [
          originJurisdictionCode,
          ...Array.from(level1Codes),
          ...Array.from(level2Codes),
        ],
        affectedObjects,
      };
    } catch (error) {
      logger.error("[GriotReasoning] Error mapping impact:", error);
      throw error;
    }
  }

  /**
   * Calculates the Utility Score (Us) for an event.
   * Us = (Impact * 0.4) + (Exposure * 0.4) + (Velocity * 0.2)
   */
  calculateUtilityScore(params: {
    impactLevel: "critical" | "high" | "medium" | "low";
    assetCount: number;
    daysToDeadline: number;
  }): number {
    const impactMap = { critical: 1.0, high: 0.7, medium: 0.4, low: 0.1 };
    const impact = impactMap[params.impactLevel] || 0.1;

    // Exposure: Logarithmic scale for assets, maxed at 1.0
    const exposure = Math.min(Math.log10(params.assetCount + 1) / 2, 1.0);

    // Velocity: Higher score for shorter deadlines (max 100 days)
    const velocity = Math.max(0, (100 - params.daysToDeadline) / 100);

    const score = impact * 0.4 + exposure * 0.4 + velocity * 0.2;
    return Math.round(score * 100) / 100;
  }

  /**
   * Generates a reasoning narrative for an event.
   */
  async generateReasoning(
    orgProfileId: string,
    event: { type: string; jurisdiction: string; impactLevel: string },
    customContext?: string,
  ): Promise<ReasoningResult> {
    const impact = await this.mapJurisdictionalImpact(orgProfileId, event.jurisdiction);

    const us = this.calculateUtilityScore({
      impactLevel: event.impactLevel as any,
      assetCount: impact.affectedObjects.length,
      daysToDeadline: 30, // Default for simulation
    });

    const combinedContext = customContext
      ? `${customContext} | Context: ${event.type} in ${event.jurisdiction}. Mesh: ${impact.dependencyChain.join(" -> ")}.`
      : `Event: ${event.type} in ${event.jurisdiction}. Impact Level: ${event.impactLevel}. Utility Score: ${us}. Jurisdictional Mesh: ${impact.dependencyChain.join(" -> ")}.`;

    // Use LLM for high-context reasoning narrative
    const llmResult = await agentLLMService.analyzeFindings({
      agentType: "regulatory_griot",
      orgProfileId,
      orgContext: combinedContext,
      findings: impact.affectedObjects.map((obj) => ({
        id: obj.id,
        type: obj.type,
        name: obj.name,
        impactScore: obj.impactScore,
      })),
    });

    const enriched = llmResult.enrichedFindings[0];
    const reasoning =
      enriched?.analysis ||
      `ALERT: Critical shift in ${event.jurisdiction} has created a cross-border dependency vector. Alignment drift detected in ${impact.affectedObjects.length} business objects.`;

    const primaryBridge =
      impact.impactedJurisdictions.length > 0
        ? `${event.jurisdiction} -> ${impact.impactedJurisdictions[0]}`
        : "Local";
    const recommendedAction =
      us > 0.6
        ? `HEAL: Trigger autonomous realignment for ${primaryBridge} vector.`
        : enriched?.remediationSteps?.[0] || "MONITOR: Log to Sovereign Audit Trail";

    // Record to Burn-in Telemetry (Black Box)
    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: "logic_trace",
      event: `Griot Reasoning: ${event.type} in ${event.jurisdiction}`,
      metadata: {
        utilityScore: us,
        reasoning,
        recommendedAction,
        impactedJurisdictions: impact.impactedJurisdictions,
        llmUsed: llmResult.llmUsed,
        engine: "GriotReasoning_v2_AI",
      },
    });

    return {
      eventId: crypto.randomUUID(),
      utilityScore: us,
      reasoning,
      impactMap: impact,
      recommendedAction,
      auditJustification: enriched?.analysis,
    };
  }
}

export const griotReasoningService = new GriotReasoningService();
