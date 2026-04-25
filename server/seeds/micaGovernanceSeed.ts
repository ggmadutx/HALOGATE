import { db } from "../db";
import { logger } from "../logger";
import { micaComplaintsHandling, micaGovernanceContinuity } from "@shared/schema-mica-governance";
import { sql, eq } from "drizzle-orm";

export async function seedMicaGovernanceData(orgProfileId: string = "1"): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(micaComplaintsHandling)
      .where(eq(micaComplaintsHandling.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(
        `[MiCA Governance Seed] Data already exists for org ${orgProfileId}, skipping seed`,
      );
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

    await db.insert(micaComplaintsHandling).values([
      {
        orgProfileId,
        policyTitle: "General Complaints Handling Policy",
        policyVersion: "2.1",
        publicationDate: sixtyDaysAgo,
        complaintChannels: ["portal", "email", "phone"],
        responseTimelineDays: 15,
        escalationProcedure:
          "Tier 1: Customer Support (48h) -> Tier 2: Compliance Officer (72h) -> Tier 3: Board Escalation (120h)",
        freeOfCharge: true,
        recordRetentionYears: 5,
        ncaReportingEnabled: true,
        totalComplaintsReceived: 142,
        resolvedWithinTimeline: 128,
        pendingComplaints: 6,
        lastReviewDate: thirtyDaysAgo,
        status: "active",
        regulatoryReference: "MiCA Art. 71",
      },
      {
        orgProfileId,
        policyTitle: "Institutional Client Complaints Procedure",
        policyVersion: "1.3",
        publicationDate: ninetyDaysAgo,
        complaintChannels: ["email", "portal"],
        responseTimelineDays: 10,
        escalationProcedure:
          "Direct to Senior Compliance Officer -> Head of Institutional Relations -> Board Committee",
        freeOfCharge: true,
        recordRetentionYears: 7,
        ncaReportingEnabled: true,
        totalComplaintsReceived: 23,
        resolvedWithinTimeline: 21,
        pendingComplaints: 1,
        lastReviewDate: thirtyDaysAgo,
        status: "active",
        regulatoryReference: "MiCA Art. 71",
      },
      {
        orgProfileId,
        policyTitle: "Market Abuse Related Complaints Protocol",
        policyVersion: "1.0",
        publicationDate: sixtyDaysAgo,
        complaintChannels: ["email", "portal", "phone"],
        responseTimelineDays: 5,
        escalationProcedure:
          "Immediate escalation to MLRO -> NCA notification within 24h -> Board notification within 48h",
        freeOfCharge: true,
        recordRetentionYears: 10,
        ncaReportingEnabled: true,
        totalComplaintsReceived: 8,
        resolvedWithinTimeline: 8,
        pendingComplaints: 0,
        lastReviewDate: thirtyDaysAgo,
        status: "active",
        regulatoryReference: "MiCA Art. 71, Art. 86-92",
      },
    ]);

    await db.insert(micaGovernanceContinuity).values([
      {
        orgProfileId,
        requirementTitle: "Board Oversight Structure",
        category: "governance_arrangement",
        description:
          "Establishment of board-level oversight for crypto-asset services including quarterly review of compliance metrics and strategic risk appetite.",
        responsibleRole: "Board of Directors",
        implementationStatus: "verified",
        evidenceDocumentRef: "GOV-001-Board-Charter-v3.pdf",
        lastAssessmentDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 95,
        gaps: null,
        remediationPlan: null,
        regulatoryReference: "MiCA Art. 64",
      },
      {
        orgProfileId,
        requirementTitle: "Management Body Suitability",
        category: "governance_arrangement",
        description:
          "Fit and proper assessment for all management body members covering knowledge, skills, experience, reputation, and time commitment.",
        responsibleRole: "Chief Compliance Officer",
        implementationStatus: "implemented",
        evidenceDocumentRef: "GOV-002-FitProper-Assessments.pdf",
        lastAssessmentDate: sixtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 90,
        gaps: "One newly appointed director pending final NCA approval",
        remediationPlan: "Submit remaining fit-and-proper documentation to NCA by end of quarter",
        regulatoryReference: "MiCA Art. 64(2)",
      },
      {
        orgProfileId,
        requirementTitle: "Internal Audit Function",
        category: "internal_control",
        description:
          "Independent internal audit function with direct reporting line to the board audit committee, covering all crypto-asset service operations.",
        responsibleRole: "Head of Internal Audit",
        implementationStatus: "verified",
        evidenceDocumentRef: "GOV-003-InternalAudit-Charter.pdf",
        lastAssessmentDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 92,
        gaps: null,
        remediationPlan: null,
        regulatoryReference: "MiCA Art. 64(5)",
      },
      {
        orgProfileId,
        requirementTitle: "Risk Management Framework",
        category: "risk_management",
        description:
          "Comprehensive risk management framework covering operational, market, credit, liquidity, and ICT risks specific to crypto-asset services.",
        responsibleRole: "Chief Risk Officer",
        implementationStatus: "implemented",
        evidenceDocumentRef: "GOV-004-RiskFramework-v2.pdf",
        lastAssessmentDate: sixtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 88,
        gaps: "DeFi protocol risk assessment methodology under development",
        remediationPlan: "Complete DeFi risk methodology and integrate into framework by Q2",
        regulatoryReference: "MiCA Art. 64(4)",
      },
      {
        orgProfileId,
        requirementTitle: "Business Continuity Plan",
        category: "business_continuity",
        description:
          "Business continuity and disaster recovery plan ensuring continuity of crypto-asset services including custody, trading, and transfer operations.",
        responsibleRole: "Chief Operations Officer",
        implementationStatus: "verified",
        evidenceDocumentRef: "GOV-005-BCP-DRP-v4.pdf",
        lastAssessmentDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 94,
        gaps: null,
        remediationPlan: null,
        regulatoryReference: "MiCA Art. 65",
      },
      {
        orgProfileId,
        requirementTitle: "Outsourcing Governance",
        category: "outsourcing_oversight",
        description:
          "Outsourcing policy and oversight procedures for critical or important functions related to crypto-asset services, including cloud infrastructure and custody sub-delegation.",
        responsibleRole: "Chief Operations Officer",
        implementationStatus: "implemented",
        evidenceDocumentRef: "GOV-006-Outsourcing-Policy.pdf",
        lastAssessmentDate: sixtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 85,
        gaps: "Two sub-custodian agreements pending updated SLA review",
        remediationPlan: "Complete sub-custodian SLA reviews and update agreements",
        regulatoryReference: "MiCA Art. 66",
      },
      {
        orgProfileId,
        requirementTitle: "Record Keeping Procedures",
        category: "record_keeping",
        description:
          "Record keeping procedures ensuring all crypto-asset service transactions and client records are maintained for the prescribed retention period.",
        responsibleRole: "Chief Compliance Officer",
        implementationStatus: "verified",
        evidenceDocumentRef: "GOV-007-RecordKeeping-v2.pdf",
        lastAssessmentDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 96,
        gaps: null,
        remediationPlan: null,
        regulatoryReference: "MiCA Art. 64(3)",
      },
      {
        orgProfileId,
        requirementTitle: "Conflict of Interest Policy",
        category: "internal_control",
        description:
          "Policy for identifying, preventing, managing, and disclosing conflicts of interest arising from crypto-asset services.",
        responsibleRole: "Chief Compliance Officer",
        implementationStatus: "implemented",
        evidenceDocumentRef: "GOV-008-COI-Policy-v3.pdf",
        lastAssessmentDate: sixtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 91,
        gaps: null,
        remediationPlan: null,
        regulatoryReference: "MiCA Art. 64(1)",
      },
      {
        orgProfileId,
        requirementTitle: "Remuneration Policy",
        category: "governance_arrangement",
        description:
          "Remuneration policy ensuring compensation does not incentivize excessive risk-taking in crypto-asset services and is aligned with sound risk management.",
        responsibleRole: "Head of Human Resources",
        implementationStatus: "implemented",
        evidenceDocumentRef: "GOV-009-Remuneration-v2.pdf",
        lastAssessmentDate: ninetyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 87,
        gaps: "Variable compensation metrics need alignment with new MiCA requirements",
        remediationPlan: "Update variable compensation framework to incorporate MiCA-specific KPIs",
        regulatoryReference: "MiCA Art. 64(1)",
      },
      {
        orgProfileId,
        requirementTitle: "Regulatory Reporting Procedures",
        category: "record_keeping",
        description:
          "Procedures for timely and accurate regulatory reporting to NCAs including transaction reporting, suspicious activity reports, and periodic compliance returns.",
        responsibleRole: "Head of Regulatory Reporting",
        implementationStatus: "verified",
        evidenceDocumentRef: "GOV-010-RegReporting-v2.pdf",
        lastAssessmentDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        complianceScore: 93,
        gaps: null,
        remediationPlan: null,
        regulatoryReference: "MiCA Art. 64-66",
      },
    ]);

    logger.info(
      `[MiCA Governance Seed] Successfully seeded complaints handling and governance continuity data for org ${orgProfileId}`,
    );
  } catch (error) {
    logger.error("[MiCA Governance Seed] Failed to seed data:", error);
  }
}
