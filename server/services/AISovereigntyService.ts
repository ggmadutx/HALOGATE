import { db } from "../db";
import { aiAgents } from "@shared/schema/platform";
import { orgProfiles } from "@shared/schema/enterprise-org";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { auditLogService } from "./auditLogService";

export type SovereigntyStatus = "compliant" | "warning" | "prohibited";

export interface SovereigntyValidationResult {
  compliant: boolean;
  status: SovereigntyStatus;
  message: string;
  remedy?: string;
}

/**
 * AI Sovereignty Service
 *
 * Enforces regional model guardrails across the US-Africa-EU bridge.
 * Prevents non-compliant AI model usage based on jurisdictional residency and AI Act requirements.
 */
class AISovereigntyService {
  /**
   * Validates if an AI agent is compliant with an organization's jurisdictional requirements.
   *
   * @param agentId The ID of the AI agent to validate
   * @param orgProfileId The ID of the organization profile
   */
  public async validateSovereignty(
    agentId: string,
    orgProfileId: string,
  ): Promise<SovereigntyValidationResult> {
    logger.info(
      `[AISovereignty] Validating sovereignty for Agent [${agentId}] and Org [${orgProfileId}]`,
    );

    const [agent] = await db.select().from(aiAgents).where(eq(aiAgents.id, agentId)).limit(1);
    const [org] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId))
      .limit(1);

    if (!agent || !org) {
      return {
        compliant: false,
        status: "prohibited",
        message: "Missing agent or organization context for sovereignty validation.",
      };
    }

    const orgJurisdictions = org.jurisdictions || [];
    const agentRegion = agent.hostedRegion;
    const prohibitedJurisdictions = agent.prohibitedJurisdictions || [];

    // Check 1: Explicit Jurisdictional Prohibition
    const isProhibited = orgJurisdictions.some((j) => prohibitedJurisdictions.includes(j));
    if (isProhibited) {
      await this.logViolation(
        orgProfileId,
        agentId,
        "EXPLICIT_PROHIBITION",
        `Model is explicitly prohibited in organization jurisdictions: ${orgJurisdictions.join(", ")}`,
      );
      return {
        compliant: false,
        status: "prohibited",
        message: `Compliance Violation: This AI model is prohibited in your jurisdiction (${orgJurisdictions.join(", ")}).`,
        remedy: "Please select a model hosted in a compliant jurisdiction.",
      };
    }

    // Check 2: Regional Residency Misalignment (EU AI Act / Data Sovereignty)
    // If org is in EU, but agent is hosted outside EU (e.g. US) and hasn't been explicitly cleared
    const isEUOrg = orgJurisdictions.includes("EU") || org.dataRegion?.startsWith("eu-");
    const isUSAgent = agentRegion?.startsWith("us-");

    if (isEUOrg && isUSAgent) {
      // In a real system, we'd check for adequacy agreements or SCCs in the vendor metadata
      // For Phase 28, we enforce a strict residency rule for "EU Only" configs
      if (org.regionScope === "EU_DOMESTIC" || org.aiSovereigntySettings?.requireLocalInference) {
        await this.logViolation(
          orgProfileId,
          agentId,
          "REGIONAL_RESIDENCY_VIOLATION",
          `EU-Domestic org attempting to use US-hosted agent [${agentRegion}]`,
        );
        return {
          compliant: false,
          status: "prohibited",
          message: `Sovereignty Violation: EU Data Sovereignty requires local inference. This agent is hosted in [${agentRegion}].`,
          remedy: "Deploy a local instance of this model or switch to an EU-based provider.",
        };
      }
    }

    // Check 3: African Union Data Sovereignty
    const isAfricanOrg = orgJurisdictions.some((j) => ["NG", "ZA", "MU"].includes(j));
    if (isAfricanOrg && isUSAgent && org.aiSovereigntySettings?.requireLocalInference) {
      await this.logViolation(
        orgProfileId,
        agentId,
        "AU_SOVEREIGNTY_VIOLATION",
        `African jurisdiction requires local inference for sensitive data processing.`,
      );
      return {
        compliant: false,
        status: "prohibited",
        message:
          "Jurisdictional Guardrail: Local data ordinance requires compute to remain within national boundaries.",
        remedy: "Use a regional cloud endpoint in South Africa or Nigeria.",
      };
    }

    // Success
    return {
      compliant: true,
      status: "compliant",
      message: "Model sovereignty verified.",
    };
  }

  /**
   * Logs a sovereignty violation to the central audit log
   */
  private async logViolation(
    orgProfileId: string,
    agentId: string,
    violationType: string,
    detail: string,
  ) {
    logger.warn(`[AISovereignty] ${violationType}: ${detail}`);

    await AuditLogService.log({
      orgProfileId,
      userId: "SYSTEM:AI_SOVEREIGNTY",
      action: "SOVEREIGNTY_CHECK_FAILED",
      resourceType: "ai_agent",
      resourceId: agentId,
      severity: "warning",
      details: {
        violationType,
        detail,
        timestamp: new Date().toISOString(),
      },
    });
  }
}

export const aiSovereigntyService = new AISovereigntyService();
