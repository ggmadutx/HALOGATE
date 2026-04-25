import { db } from "../db";
import { logger } from "../logger";
import {
  micaConsumerProtection,
  micaFinancialPromotions,
  micaRegistrationRequirements,
} from "@shared/schema-mica-extended";
import { sql, eq } from "drizzle-orm";

export async function seedMicaExtendedModulesData(orgProfileId: string): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(micaConsumerProtection)
      .where(eq(micaConsumerProtection.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(
        `[MiCA Extended Seed] Data already exists for org ${orgProfileId}, skipping seed`,
      );
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    await db.insert(micaConsumerProtection).values([
      {
        orgProfileId,
        protectionType: "complaints_handling",
        title: "Client Complaints Handling Procedure",
        description:
          "Comprehensive procedure for receiving, logging, investigating, and resolving client complaints in accordance with MiCA Article 71. Includes escalation paths, response timeframes, and root cause analysis requirements.",
        status: "compliant",
        evidenceRef: "CP-001-COMPLAINTS-v3.2",
        policyDocument: "POL-COMPLAINTS-HANDLING-2026",
        lastReviewDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        responsiblePerson: "Head of Client Relations",
      },
      {
        orgProfileId,
        protectionType: "conflicts_of_interest",
        title: "Conflicts of Interest Management Policy",
        description:
          "Policy framework for identifying, preventing, managing, and disclosing conflicts of interest arising from CASP activities per MiCA Article 68. Covers proprietary trading, order handling, and advisory conflicts.",
        status: "implemented",
        evidenceRef: "CP-002-COI-v2.1",
        policyDocument: "POL-CONFLICTS-INTEREST-2026",
        lastReviewDate: sixtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        responsiblePerson: "Chief Compliance Officer",
      },
      {
        orgProfileId,
        protectionType: "best_execution",
        title: "Best Execution Policy for Crypto-Asset Orders",
        description:
          "Obligation to execute client orders on the most favorable terms considering price, costs, speed, likelihood of execution, and settlement. Aligned with MiCA Article 73 requirements for CASPs.",
        status: "compliant",
        evidenceRef: "CP-003-BESTEX-v1.8",
        policyDocument: "POL-BEST-EXECUTION-2026",
        lastReviewDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        responsiblePerson: "Head of Trading Operations",
      },
      {
        orgProfileId,
        protectionType: "information_disclosure",
        title: "Pre-Contractual Information Disclosure Framework",
        description:
          "Framework ensuring clients receive clear, fair, and not misleading information about services, fees, risks, and complaint procedures before entering into a relationship. Per MiCA Article 66.",
        status: "under_review",
        evidenceRef: "CP-004-DISCLOSURE-v2.0",
        policyDocument: "POL-INFO-DISCLOSURE-2026",
        lastReviewDate: ninetyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        responsiblePerson: "Regulatory Affairs Director",
      },
      {
        orgProfileId,
        protectionType: "suitability_assessment",
        title: "Client Suitability Assessment Framework",
        description:
          "Assessment framework to evaluate whether crypto-asset services are suitable for clients based on their knowledge, experience, financial situation, and risk tolerance. Implements MiCA Article 72 requirements.",
        status: "implemented",
        evidenceRef: "CP-005-SUITABILITY-v1.5",
        policyDocument: "POL-SUITABILITY-2026",
        lastReviewDate: sixtyDaysAgo,
        nextReviewDate: oneYearFromNow,
        responsiblePerson: "Head of Client Onboarding",
      },
      {
        orgProfileId,
        protectionType: "complaints_handling",
        title: "Cooling-Off Period Procedure for Retail Clients",
        description:
          "Procedure implementing the right of withdrawal for retail clients within 14 days of agreeing to crypto-asset services. Includes refund processing, notification requirements, and record-keeping obligations.",
        status: "draft",
        evidenceRef: "CP-006-COOLOFF-v0.9",
        policyDocument: "POL-COOLING-OFF-DRAFT-2026",
        nextReviewDate: sixMonthsFromNow,
        responsiblePerson: "Legal Counsel",
      },
    ]);

    await db.insert(micaFinancialPromotions).values([
      {
        orgProfileId,
        promotionType: "social_media",
        title: "Social Media Compliance Guidelines",
        content:
          "Comprehensive guidelines for all social media posts promoting crypto-asset services. All posts must include mandatory risk warnings, regulatory disclosures, and cannot promise guaranteed returns. Covers Twitter/X, LinkedIn, Instagram, and Telegram channels.",
        status: "approved",
        targetAudience: "Retail and professional investors",
        riskWarningsIncluded: true,
        regulatoryDisclosures: true,
        approvedBy: "Chief Marketing Officer",
        approvedAt: thirtyDaysAgo,
        reviewNotes:
          "Approved after legal review. Risk warnings updated to meet latest ESMA guidance on crypto-asset promotions.",
      },
      {
        orgProfileId,
        promotionType: "website",
        title: "Website Compliance Review - Landing Pages",
        content:
          "Review of all public-facing website pages including landing pages, product descriptions, and fee schedules. Ensures all promotional content is fair, clear, and not misleading per MiCA Article 53.",
        status: "published",
        targetAudience: "General public",
        riskWarningsIncluded: true,
        regulatoryDisclosures: true,
        approvedBy: "Regulatory Affairs Director",
        approvedAt: sixtyDaysAgo,
        publishedAt: thirtyDaysAgo,
        reviewNotes:
          "All landing pages updated with prominent risk warnings and CASP registration details.",
      },
      {
        orgProfileId,
        promotionType: "email_campaign",
        title: "Q1 2026 Email Campaign - New Token Listing",
        content:
          "Email campaign announcing new token listings on the platform. Targeted at existing clients with appropriate risk categorization. Includes unsubscribe mechanism and regulatory disclaimers.",
        status: "pending_review",
        targetAudience: "Existing retail clients",
        riskWarningsIncluded: true,
        regulatoryDisclosures: false,
        reviewNotes:
          "Pending review - regulatory disclosures section needs to be added before distribution.",
      },
      {
        orgProfileId,
        promotionType: "press_release",
        title: "Press Release - MiCA Compliance Achievement",
        content:
          "Press release announcing successful completion of MiCA compliance program and CASP registration. To be distributed through major financial wire services and regulatory news channels.",
        status: "rejected",
        targetAudience: "Media, institutional investors, regulators",
        riskWarningsIncluded: false,
        regulatoryDisclosures: true,
        approvedBy: "Legal Counsel",
        reviewNotes:
          "Rejected - claims about compliance achievement need to be verified by external auditors before publication. Risk warnings missing for any service references.",
      },
      {
        orgProfileId,
        promotionType: "whitepaper_marketing",
        title: "Whitepaper Marketing Summary - HaloToken",
        content:
          "Marketing summary derived from the official HaloToken whitepaper for use in promotional materials. Condensed version highlighting key features, use cases, and tokenomics without technical jargon.",
        status: "approved",
        targetAudience: "Retail investors, crypto enthusiasts",
        riskWarningsIncluded: true,
        regulatoryDisclosures: true,
        approvedBy: "Chief Compliance Officer",
        approvedAt: thirtyDaysAgo,
        reviewNotes:
          "Approved with condition that all marketing materials reference the full whitepaper and include prominent risk disclaimers.",
      },
    ]);

    await db.insert(micaRegistrationRequirements).values([
      {
        orgProfileId,
        requirementType: "governance_arrangements",
        title: "Board Governance and Management Body Requirements",
        description:
          "Establishment of adequate governance arrangements including fit and proper assessments for management body members, clear organizational structure, and defined responsibilities per MiCA Article 60.",
        status: "verified",
        evidenceRef: "REG-001-GOV-v2.0",
        ncaSubmissionDate: ninetyDaysAgo,
        verificationDate: thirtyDaysAgo,
        responsiblePerson: "Company Secretary",
        notes:
          "NCA verified governance arrangements. Board composition meets fit and proper requirements.",
      },
      {
        orgProfileId,
        requirementType: "capital_requirements",
        title: "Minimum Capital and Prudential Requirements",
        description:
          "Demonstration of adequate own funds and capital reserves as required by MiCA Article 62. Includes ongoing capital adequacy monitoring and reporting to NCA.",
        status: "implemented",
        evidenceRef: "REG-002-CAPITAL-v1.5",
        ncaSubmissionDate: sixtyDaysAgo,
        responsiblePerson: "Chief Financial Officer",
        notes:
          "Capital requirements met. EUR 150,000 minimum own funds maintained with 200% buffer.",
      },
      {
        orgProfileId,
        requirementType: "organizational_requirements",
        title: "Internal Control and Risk Management Framework",
        description:
          "Implementation of sound internal control mechanisms, risk management procedures, and business continuity arrangements per MiCA Article 63.",
        status: "verified",
        evidenceRef: "REG-003-ORG-v1.8",
        ncaSubmissionDate: ninetyDaysAgo,
        verificationDate: sixtyDaysAgo,
        responsiblePerson: "Chief Risk Officer",
        notes:
          "Internal controls verified by NCA inspection. Risk management framework deemed adequate.",
      },
      {
        orgProfileId,
        requirementType: "safeguarding_measures",
        title: "Client Asset Safeguarding Arrangements",
        description:
          "Adequate arrangements for safeguarding client crypto-assets and funds, including segregation requirements, insurance coverage, and custody procedures per MiCA Article 64.",
        status: "implemented",
        evidenceRef: "REG-004-SAFEGUARD-v2.2",
        ncaSubmissionDate: sixtyDaysAgo,
        responsiblePerson: "Head of Custody Operations",
        notes:
          "Safeguarding measures implemented with segregated custody and EUR 100M insurance coverage.",
      },
      {
        orgProfileId,
        requirementType: "complaint_procedures",
        title: "Complaints Handling Procedures for NCA Filing",
        description:
          "Documented procedures for handling client complaints as required for CASP registration. Includes response timeframes, escalation procedures, and regulatory reporting obligations.",
        status: "in_progress",
        evidenceRef: "REG-005-COMPLAINTS-v1.0",
        responsiblePerson: "Head of Client Relations",
        notes:
          "Complaint procedures being aligned with NCA-specific requirements. Expected completion within 30 days.",
      },
      {
        orgProfileId,
        requirementType: "outsourcing_arrangements",
        title: "Outsourcing Policy and Third-Party Arrangements",
        description:
          "Framework for managing outsourcing arrangements ensuring critical functions remain under adequate oversight. Includes due diligence, monitoring, and exit strategy requirements per MiCA Article 65.",
        status: "in_progress",
        evidenceRef: "REG-006-OUTSOURCE-v0.8",
        responsiblePerson: "Chief Operating Officer",
        notes:
          "Outsourcing register being compiled. Third-party risk assessments in progress for 12 vendors.",
      },
      {
        orgProfileId,
        requirementType: "governance_arrangements",
        title: "AML/CFT Compliance Program for CASP Registration",
        description:
          "Anti-money laundering and counter-terrorist financing program as required for CASP authorization. Includes customer due diligence, transaction monitoring, and suspicious activity reporting.",
        status: "not_started",
        evidenceRef: "REG-007-AML-PENDING",
        responsiblePerson: "Money Laundering Reporting Officer",
        notes: "Awaiting finalization of AML/CFT risk assessment before program development.",
      },
      {
        orgProfileId,
        requirementType: "capital_requirements",
        title: "Professional Indemnity Insurance Assessment",
        description:
          "Assessment and procurement of professional indemnity insurance as an alternative or supplement to own funds requirements under MiCA Article 62.",
        status: "not_started",
        evidenceRef: "REG-008-PII-PENDING",
        responsiblePerson: "Chief Financial Officer",
        notes:
          "Insurance broker engagement pending. Market assessment for crypto-specific PII coverage to begin.",
      },
    ]);

    logger.info(
      "[MiCA Extended Seed] Successfully seeded MiCA extended module data: 6 consumer protection, 5 financial promotions, 8 registration requirements",
    );
  } catch (error) {
    logger.error("[MiCA Extended Seed] Error seeding MiCA extended modules data:", error);
  }
}
