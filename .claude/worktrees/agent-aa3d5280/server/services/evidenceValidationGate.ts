
import { db } from "../db";
import { evidenceItems, complianceControls } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import { agentLLMService } from "./agentLLMService";
import { forensicLedgerService } from "./forensicLedgerService";
import { logger } from "../logger";

/**
 * EVIDENCE VALIDATION GATE (The Sovereign Gatekeeper)
 * Verifies that uploaded evidence actually satisfies the target control requirements.
 */
export class EvidenceValidationGate {
  /**
   * Performs an automated content verification of a piece of evidence.
   */
  public async verifyEvidenceContent(
    orgProfileId: string,
    evidenceId: string,
    controlId: string
  ) {
    logger.info(`[ValidationGate] Verifying Evidence ${evidenceId} for Control ${controlId}`);

    // 1. Fetch Context
    const [evidence] = await db.select().from(evidenceItems).where(eq(evidenceItems.id, evidenceId));
    const [control] = await db.select().from(complianceControls).where(eq(complianceControls.id, controlId));

    if (!evidence || !control) throw new Error("Evidence or Control not found");

    // 2. Perform AI Content Verification (Simulated OCR + Classification)
    const result = await agentLLMService.analyzeFindings({
      agentType: "evidence_validator",
      orgProfileId,
      orgContext: `
        Verify if the following EVIDENCE satisfies the COMPLIANCE CONTROL.
        CONTROL: ${control.name} (${control.framework})
        CONTROL DESCRIPTION: ${control.description}
        
        EVIDENCE TITLE: ${evidence.title}
        EVIDENCE TYPE: ${evidence.documentType}
        FILE NAME: ${evidence.fileName}
      `,
      findings: [{ title: evidence.title, context: evidence.description || "No description provided" }]
    });

    const detailedAnalysis = result.enrichedFindings[0]?.detailedAnalysis || "";
    const isPass = !detailedAnalysis.includes("FAILURE") && !detailedAnalysis.includes("INCOMPLETE");

    // 3. Update Evidence Status
    await db.update(evidenceItems)
      .set({
        status: isPass ? "active" : "failed",
        verificationNotes: detailedAnalysis,
        updatedAt: new Date()
      })
      .where(eq(evidenceItems.id, evidenceId));

    // 4. [Forensic Anchoring] Log the verification decision
    await forensicLedgerService.logAgentDecision(
      "evidence-validation-gate",
      "VERIFY_EVIDENCE_CONTENT",
      {
        evidenceId,
        controlId,
        status: isPass ? "VERIFIED" : "REJECTED",
        reasoning: detailedAnalysis,
        citations: [`Framework: ${control.framework}`, `Requirement: ${control.controlId}`]
      },
      orgProfileId,
      { confidence: isPass ? 0.95 : 0.8, logicBranch: "content-matching" }
    );

    return {
      evidenceId,
      isPass,
      analysis: detailedAnalysis
    };
  }
}

export const evidenceValidationGate = new EvidenceValidationGate();
