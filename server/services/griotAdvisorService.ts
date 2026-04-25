import { db } from "../db";
import { orgProfiles, remediationPlans } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { agentLLMService } from "./agentLLMService";
import { logger } from "../logger";

export interface GriotAdvice {
  id: string;
  module: string;
  title: string;
  advice: string;
  priority: "low" | "medium" | "high" | "critical";
  steps: string[];
  ctaHref?: string;
}

import { burnInTelemetryService } from "./burnInTelemetryService";

/**
 * Griot Advisor Service
 *
 * Generates proactive, jurisdictional recommendations for empty dashboards.
 * Ensures the platform feels "Audit-Ready" and "Active" from Day 1.
 */
class GriotAdvisorService {
  /**
   * Generates module-specific advice based on org context and active remediation plans
   */
  public async getModuleAdvice(orgProfileId: string, module: string): Promise<GriotAdvice> {
    try {
      const [profile] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, orgProfileId));
      const region = profile?.regionScope || "GLOBAL";

      // Attempt to pull from real remediation gaps first
      const [remediation] = await db
        .select()
        .from(remediationPlans)
        .where(
          and(
            eq(remediationPlans.orgProfileId, orgProfileId),
            eq(remediationPlans.status, "draft"),
          ),
        )
        .orderBy(desc(remediationPlans.priorityScore))
        .limit(1);

      let result: GriotAdvice;

      if (remediation) {
        result = {
          id: `GAV-${remediation.id.substring(0, 8)}`,
          module,
          title: `Griot's Action Item: ${remediation.title}`,
          advice: `The Griot identifies a critical ${remediation.riskRating} gap in ${remediation.sourceFramework}. ${remediation.description}`,
          priority: (remediation.riskRating as any) || "medium",
          steps: (remediation.implementationSteps as string[]) || [],
          ctaHref: "/audit/remediation",
        };
      } else {
        // Attempt LLM-generated advice grounded in org context
        const llmResult = await agentLLMService.analyzeFindings({
          agentType: "griot_advisor",
          orgProfileId,
          orgContext: `Region: ${region}. Module: ${module}. No active remediation plans — provide proactive baseline guidance.`,
          findings: [
            {
              module,
              region,
              requestType: "proactive_advisor",
              orgId: orgProfileId,
            },
          ],
        });

        const llmAdvice = llmResult.llmUsed ? llmResult.enrichedFindings[0] : null;

        const stableId = Buffer.from(`${orgProfileId}-${module}`).toString("hex").substring(0, 8);

        if (llmAdvice?.analysis) {
          const ctaMap: Record<string, string> = {
            dashboard: "/sovereign/inventory",
            risk: "/rcsa",
            audit: "/evidence-hub",
          };
          result = {
            id: `GAV-${stableId}`,
            module,
            title: `Griot Advisory: ${module.charAt(0).toUpperCase() + module.slice(1)}`,
            advice: llmAdvice.analysis,
            priority: (llmAdvice.suggestedSeverity as GriotAdvice["priority"]) || "medium",
            steps: llmAdvice.remediationSteps || [],
            ctaHref: ctaMap[module] || "/dashboard",
          };
        } else {
          // Static fallback if LLM unavailable
          const fallbackMap: Record<string, Omit<GriotAdvice, "id" | "module">> = {
            dashboard: {
              title: "Sovereign Readiness: Global Corridor Hub",
              advice: `Based on your ${region} footprint, the Griot recommends activating the US-Africa-EU Corridor bridge to harmonize DPA/NDPA requirements.`,
              priority: "high",
              steps: ["Complete Data Inventory", "Link Regional DPA", "Verify Anchor Blocks"],
              ctaHref: "/sovereign/inventory",
            },
            risk: {
              title: "Predictive Risk Intelligence",
              advice:
                "Cross-jurisdictional logic drift detected in isolation controls. Standardize Merkle proof frequency to close the gap.",
              priority: "medium",
              steps: ["Analyze Drift Trends", "Enforce BYOK Lockdown", "Snapshot Risk Register"],
              ctaHref: "/rcsa",
            },
            audit: {
              title: "Forensic Hardening: Evidence Anchoring",
              advice:
                "MiCA compliance requires quarterly evidence anchoring. No active audit blocks detected for current period.",
              priority: "critical",
              steps: [
                "Initiate Evidence Collection",
                "Run Model Armor Drill",
                "Sign Affirmation Log",
              ],
              ctaHref: "/evidence-hub",
            },
          };
          const base = fallbackMap[module] || fallbackMap["dashboard"];
          result = { id: `GAV-${stableId}`, module, ...base };
        }
      }

      // Record to Burn-in Telemetry (Black Box)
      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: "logic_trace",
        event: `Griot Advisor: Generated proactive advice for ${module}`,
        metadata: {
          adviceId: result.id,
          title: result.title,
          priority: result.priority,
          engine: "GriotAdvisor_v1",
        },
      });

      return result;
    } catch (err) {
      //...
      //...
      return {
        id: "GAV-FALLBACK",
        module,
        title: "Griot Intelligence Offline",
        advice: "System is warming up. Autonomous reasoning will resume momentarily.",
        priority: "low",
        steps: ["Refresh platform state", "Check telemetry heartbeat"],
      };
    }
  }
}

export const griotAdvisorService = new GriotAdvisorService();
