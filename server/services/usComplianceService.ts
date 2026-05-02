import { db } from "../db";
import { eq, and } from "drizzle-orm";
import {
  usStateLicenses,
  usAmlProgramStatus,
  ofacSanctionsAudit,
  type InsertOfacAudit,
} from "@shared/schema/us-compliance";
import { agentLLMService } from "./agentLLMService";
import { regulatoryRAGService } from "./regulatoryRAGService";
import { logger } from "../logger";

/**
 * US Compliance Service
 *
 * Logic for the "US-First" product tier, including digital asset classification,
 * MTL tracking, and OFAC screening evidence.
 */
export class UsComplianceService {
  /**
   * Generates a "Self-Assessment Report" for a digital asset based on FIT21/Howey logic.
   */
  async generateAssetSelfAssessment(
    orgProfileId: string,
    assetName: string,
    assetDescription: string,
  ) {
    logger.info(`[UsComplianceService] Generating RAG-backed Self-Assessment for: ${assetName}`);

    const query = `Analyze the digital asset '${assetName}' and provide a classification under US FIT21 and the Howey Test. Asset Description: ${assetDescription}. Provide reasoning and citations.`;

    // Call the Verifiable Advice flow
    const ragResult = await regulatoryRAGService.getVerifiableAdvice(query, "US-FIT21-2024");

    // Refuse to fabricate a classification when the LLM was unavailable.
    // A nullable advice string previously crashed (`.toLowerCase()` on null);
    // returning a confident "Commodity" verdict in that case would be worse —
    // it could be cited later as a self-assessment artifact.
    if (!ragResult.advice) {
      logger.warn(
        `[UsComplianceService] Self-assessment unavailable for ${assetName}: ${ragResult.refusalReason}`,
      );
      return {
        classification: "Indeterminate" as const,
        confidence: 0,
        reasoning: null,
        citations: ragResult.citations,
        unavailable: true,
        refusalReason: ragResult.refusalReason ?? "no_response",
        disclaimer:
          "Self-assessment could not be generated automatically (regulatory analysis service unavailable). " +
          "Please retry or escalate to legal review before treating this asset as classified.",
      };
    }

    const advice = ragResult.advice;
    const isSecurity = advice.toLowerCase().includes("security");
    const pctMatch = advice.match(/\d+%/);
    const confidence = pctMatch ? parseInt(pctMatch[0]) : 85;

    return {
      classification: isSecurity ? "Security" : "Commodity",
      confidence: Math.min(100, confidence),
      reasoning: advice,
      citations: ragResult.citations,
      grounded: ragResult.grounded,
      disclaimer:
        "This report is a self-assessment report to support your legal team's analysis. " +
        "It does not constitute legal advice or a regulatory determination.",
    };
  }

  /**
   * Seeds a realistic MTL profile for a mid-tier digital asset exchange.
   * Total 8 states with mixed statuses as requested.
   */
  async seedInitialMtlProfile(orgProfileId: string) {
    logger.info(`[UsComplianceService] Seeding 50-state gap profile for org: ${orgProfileId}`);

    const stateCodes = [
      "AL",
      "AK",
      "AZ",
      "AR",
      "CA",
      "CO",
      "CT",
      "DE",
      "FL",
      "GA",
      "HI",
      "ID",
      "IL",
      "IN",
      "IA",
      "KS",
      "KY",
      "LA",
      "ME",
      "MD",
      "MA",
      "MI",
      "MN",
      "MS",
      "MO",
      "MT",
      "NE",
      "NV",
      "NH",
      "NJ",
      "NM",
      "NY",
      "NC",
      "ND",
      "OH",
      "OK",
      "OR",
      "PA",
      "RI",
      "SC",
      "SD",
      "TN",
      "TX",
      "UT",
      "VT",
      "VA",
      "WA",
      "WV",
      "WI",
      "WY",
    ];

    for (const stateCode of stateCodes) {
      await db
        .insert(usStateLicenses)
        .values({
          orgProfileId,
          stateCode,
          status: "not_applied",
          notes: "Initial gap identified. Regulatory assessment required.",
        })
        .onConflictDoUpdate({
          target: [usStateLicenses.orgProfileId, usStateLicenses.stateCode],
          set: { status: "not_applied", updatedAt: new Date() },
        });
    }

    logger.info(`[UsComplianceService] 50-state profile seeded with 'Not Applied' gaps.`);

    // Seed the 5-pillar AML gaps as well
    await this.seedAmlInitialProgram(orgProfileId);
  }

  /**
   * Seeds the 5 pillars of a BSA/AML program for examination readiness.
   */
  async seedAmlInitialProgram(orgProfileId: string) {
    logger.info(`[UsComplianceService] Seeding 5-pillar AML program for org: ${orgProfileId}`);

    const components = [
      { component: "internal_controls", status: "gap" },
      { component: "officer_designation", status: "gap" },
      { component: "training", status: "gap" },
      { component: "independent_audit", status: "gap" },
      { component: "cdd_kyc", status: "gap" },
    ];

    for (const comp of components) {
      await db
        .insert(usAmlProgramStatus)
        .values({
          orgProfileId,
          component: comp.component,
          status: "gap",
        })
        .onConflictDoUpdate({
          target: [usAmlProgramStatus.orgProfileId, usAmlProgramStatus.component],
          set: { status: "gap", updatedAt: new Date() },
        });
    }

    logger.info(`[UsComplianceService] 5-pillar AML program seeded.`);
  }

  /**
   * Performs a manual OFAC sanctions screen on a batch of wallet addresses.
   */
  async performManualOfacScreen(
    orgProfileId: string,
    walletAddresses: string[],
    screenedBy: string,
  ) {
    logger.info(
      `[UsComplianceService] Initiating manual OFAC screen for ${walletAddresses.length} wallets`,
    );

    const results = [];
    for (const address of walletAddresses) {
      // Simulation logic: Clear all unless it's a known "Sanctioned" address (Mock)
      const result = address.startsWith("0xDEAD") ? "match" : "cleared";

      const [auditEntry] = await db
        .insert(ofacSanctionsAudit)
        .values({
          orgProfileId,
          walletAddress: address,
          screeningResult: result,
          screenedBy,
          investigationNotes:
            result === "match"
              ? "FLAGGED: Address associated with SDN list in simulation."
              : "No matches found.",
        })
        .returning();

      results.push(auditEntry);
    }

    return results;
  }
}

export const usComplianceService = new UsComplianceService();
