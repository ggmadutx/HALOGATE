import { db } from "../db";
import { logger } from "../logger";
import {
  occExaminationEvidence,
  occSupervisoryActions,
  occInterpretiveLetterCompliance,
} from "@shared/schema-occ-evidence";
import { eq } from "drizzle-orm";

export async function seedOccAuditEvidenceData(orgProfileId?: string): Promise<void> {
  const effectiveOrgId = orgProfileId || "org_default";

  try {
    const existingExaminations = await db
      .select()
      .from(occExaminationEvidence)
      .where(eq(occExaminationEvidence.orgProfileId, effectiveOrgId));
    const existingActions = await db
      .select()
      .from(occSupervisoryActions)
      .where(eq(occSupervisoryActions.orgProfileId, effectiveOrgId));
    const existingIL = await db
      .select()
      .from(occInterpretiveLetterCompliance)
      .where(eq(occInterpretiveLetterCompliance.orgProfileId, effectiveOrgId));

    if (existingExaminations.length === 0) {
      await db.insert(occExaminationEvidence).values([
        {
          orgProfileId: effectiveOrgId,
          examReference: "OCC-EXAM-2025-001",
          examType: "Safety & Soundness",
          examCycle: "2025 Annual",
          scope:
            "Full-scope safety and soundness examination covering capital adequacy, asset quality, management, earnings, liquidity, and sensitivity to market risk (CAMELS)",
          leadExaminer: "National Bank Examiner - J. Richardson",
          startDate: new Date("2025-03-10"),
          endDate: new Date("2025-05-15"),
          status: "completed",
          findingsCount: 2,
          mraCount: 2,
          mriaCount: 0,
          overallRating: "2-fair",
          evidenceSummary:
            "Overall condition satisfactory with moderate risk. Two MRAs issued for crypto custody key management and third-party oversight. Capital ratios well above minimums. Asset quality stable with adequate reserves.",
          remediationPlanRef: "REM-2025-SS-001",
        },
        {
          orgProfileId: effectiveOrgId,
          examReference: "OCC-EXAM-2025-002",
          examType: "BSA/AML",
          examCycle: "2025-Q3",
          scope:
            "BSA/AML compliance examination including transaction monitoring systems, suspicious activity reporting, customer due diligence, and enhanced due diligence for digital asset transactions",
          leadExaminer: "BSA Specialist - M. Thompson",
          startDate: new Date("2025-07-14"),
          endDate: new Date("2025-09-20"),
          status: "completed",
          findingsCount: 1,
          mraCount: 1,
          mriaCount: 0,
          overallRating: "1-satisfactory",
          evidenceSummary:
            "BSA/AML program is effective with robust transaction monitoring. One MRA issued for updating DeFi interaction monitoring rules. SAR filing quality and timeliness exceeds expectations. CDD/EDD procedures well-documented.",
          remediationPlanRef: "REM-2025-BSA-001",
        },
        {
          orgProfileId: effectiveOrgId,
          examReference: "OCC-EXAM-2025-003",
          examType: "Information Technology",
          examCycle: "2025 Annual",
          scope:
            "IT examination covering information security, cybersecurity controls, technology governance, third-party technology risk, and digital asset infrastructure security",
          leadExaminer: "IT Specialist - A. Nakamura",
          startDate: new Date("2025-04-01"),
          endDate: new Date("2025-06-30"),
          status: "completed",
          findingsCount: 4,
          mraCount: 3,
          mriaCount: 1,
          overallRating: "2-fair",
          evidenceSummary:
            "IT risk management generally effective but critical vulnerability identified in cold storage infrastructure requiring immediate remediation. Three MRAs issued for key management, network segmentation, and patch management. One MRIA for cold storage vulnerability.",
          remediationPlanRef: "REM-2025-IT-001",
        },
        {
          orgProfileId: effectiveOrgId,
          examReference: "OCC-EXAM-2025-004",
          examType: "Trust",
          examCycle: "2025-Q4",
          scope:
            "Trust examination focused on cryptocurrency custody operations, fiduciary responsibilities, asset segregation, and compliance with OCC Interpretive Letters for digital asset custody",
          leadExaminer: "Trust Specialist - R. Gonzalez",
          startDate: new Date("2025-10-01"),
          endDate: new Date("2025-12-15"),
          status: "completed",
          findingsCount: 1,
          mraCount: 1,
          mriaCount: 0,
          overallRating: "2-fair",
          evidenceSummary:
            "Crypto custody operations meet fiduciary standards with adequate asset segregation. One MRA for strengthening third-party crypto service provider oversight. Key management procedures robust but documentation needs enhancement.",
          remediationPlanRef: "REM-2025-TR-001",
        },
        {
          orgProfileId: effectiveOrgId,
          examReference: "OCC-EXAM-2026-001",
          examType: "Compliance",
          examCycle: "2026-Q1",
          scope:
            "Compliance examination covering consumer protection, fair lending, CRA, flood insurance, and regulatory change management for digital asset activities",
          leadExaminer: "Compliance Specialist - K. Williams",
          startDate: new Date("2026-01-15"),
          endDate: undefined,
          status: "in_progress",
          findingsCount: 0,
          mraCount: 0,
          mriaCount: 0,
          overallRating: undefined,
          evidenceSummary:
            "Examination in progress. Initial document requests fulfilled. On-site fieldwork commenced January 2026.",
          remediationPlanRef: undefined,
        },
        {
          orgProfileId: effectiveOrgId,
          examReference: "OCC-EXAM-2026-002",
          examType: "Safety & Soundness",
          examCycle: "2026-Q2",
          scope:
            "Targeted safety and soundness examination with focus on digital asset activities, stablecoin reserves management, and DLT-based payment operations",
          leadExaminer: "National Bank Examiner - J. Richardson",
          startDate: new Date("2026-04-01"),
          endDate: undefined,
          status: "scheduled",
          findingsCount: 0,
          mraCount: 0,
          mriaCount: 0,
          overallRating: undefined,
          evidenceSummary: "",
          remediationPlanRef: undefined,
        },
      ]);
      logger.info(`[OCC Evidence Seed] Seeded examination evidence for org ${effectiveOrgId}`);
    }

    if (existingActions.length === 0) {
      await db.insert(occSupervisoryActions).values([
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-MRA-2025-001",
          actionType: "MRA",
          title: "Enhance crypto custody key management procedures",
          description:
            "The bank must enhance its cryptocurrency custody key management procedures to include multi-signature authorization, hardware security module (HSM) rotation schedules, and documented key recovery testing protocols.",
          severity: "high",
          issuedDate: new Date("2025-05-15"),
          dueDate: new Date("2025-11-15"),
          status: "remediation_submitted",
          assignedOwner: "Chief Technology Officer",
          remediationPlan:
            "Implement HSM rotation quarterly, deploy multi-sig for all custody wallets, establish key recovery testing schedule",
          remediationEvidence:
            "HSM rotation procedures documented, multi-sig deployed for 95% of custody wallets, key recovery test completed Q3 2025",
          regulatoryReference: "OCC Bulletin 2021-21, IL-1170",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-MRA-2025-002",
          actionType: "MRA",
          title: "Update BSA/AML transaction monitoring for DeFi interactions",
          description:
            "The bank must update its BSA/AML transaction monitoring system to adequately capture and analyze DeFi protocol interactions, cross-chain transactions, and mixer/tumbler detection.",
          severity: "medium",
          issuedDate: new Date("2025-09-20"),
          dueDate: new Date("2026-03-20"),
          status: "closed",
          assignedOwner: "BSA/AML Officer",
          remediationPlan:
            "Deploy enhanced blockchain analytics tool, update monitoring rules for DeFi protocols, train investigation team on DeFi typologies",
          remediationEvidence:
            "Chainalysis Reactor deployed, 47 new monitoring rules implemented, team training completed November 2025",
          verifiedBy: "OCC BSA Specialist - M. Thompson",
          closureDate: new Date("2025-12-10"),
          regulatoryReference: "31 CFR 1010, FinCEN Guidance FIN-2019-G001",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-MRIA-2025-001",
          actionType: "MRIA",
          title: "Remediate critical vulnerability in cold storage infrastructure",
          description:
            "The bank must immediately remediate the critical vulnerability identified in its cold storage infrastructure that could allow unauthorized access to cryptographic keys. This matter requires immediate attention due to the severity of potential impact.",
          severity: "critical",
          issuedDate: new Date("2025-06-30"),
          dueDate: new Date("2025-08-30"),
          status: "verified",
          assignedOwner: "Chief Information Security Officer",
          remediationPlan:
            "Isolate affected systems, apply security patches, implement additional network segmentation, deploy enhanced monitoring",
          remediationEvidence:
            "Vulnerability patched July 2025, network segmentation implemented, penetration test confirmed remediation, continuous monitoring deployed",
          verifiedBy: "OCC IT Specialist - A. Nakamura",
          closureDate: new Date("2025-09-15"),
          regulatoryReference: "OCC Heightened Standards, 12 CFR 30 Appendix D",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-MRA-2025-003",
          actionType: "MRA",
          title: "Strengthen third-party crypto service provider oversight",
          description:
            "The bank must strengthen its third-party risk management program for cryptocurrency service providers, including enhanced due diligence, ongoing monitoring, and contractual requirements for security standards.",
          severity: "medium",
          issuedDate: new Date("2025-12-15"),
          dueDate: new Date("2026-06-15"),
          status: "in_progress",
          assignedOwner: "Third-Party Risk Manager",
          remediationPlan:
            "Enhance vendor assessment questionnaire, implement continuous monitoring for critical crypto vendors, update contractual requirements",
          remediationEvidence:
            "Vendor assessment questionnaire updated, continuous monitoring tool procurement in progress",
          regulatoryReference: "OCC Bulletin 2013-29, OCC Bulletin 2020-10",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-BR-2024-001",
          actionType: "Board Resolution",
          title: "Board approval for expanded digital asset custody services",
          description:
            "The Board of Directors has approved the expansion of digital asset custody services to include additional cryptocurrency assets and stablecoin reserve management, subject to OCC supervisory non-objection.",
          severity: "low",
          issuedDate: new Date("2024-09-15"),
          dueDate: new Date("2024-12-31"),
          status: "closed",
          assignedOwner: "Board Secretary",
          remediationPlan:
            "Submit expansion plan to OCC, obtain supervisory non-objection, implement expanded services with appropriate controls",
          remediationEvidence:
            "OCC non-objection received October 2024, expanded services launched December 2024 with all required controls in place",
          verifiedBy: "OCC Supervisory Office",
          closureDate: new Date("2024-12-20"),
          regulatoryReference: "12 USC 24 (Seventh), IL-1170, IL-1172",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-MRA-2025-004",
          actionType: "MRA",
          title: "Implement enhanced monitoring for network fee transactions per IL 1186",
          description:
            "The bank must implement enhanced monitoring and controls for cryptocurrency network fee transactions held pursuant to Interpretive Letter 1186, including real-time exposure tracking and automated limit enforcement.",
          severity: "medium",
          issuedDate: new Date("2025-10-01"),
          dueDate: new Date("2026-04-01"),
          status: "open",
          assignedOwner: "Digital Assets Operations Manager",
          remediationPlan:
            "Deploy real-time network fee exposure dashboard, implement automated position limits, establish daily reconciliation procedures",
          regulatoryReference: "OCC Interpretive Letter 1186",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-MRA-2025-005",
          actionType: "MRA",
          title: "Establish riskless principal trading controls per IL 1188",
          description:
            "The bank must establish comprehensive trading controls for riskless principal cryptocurrency transactions, including pre-trade risk checks, position limits, and real-time P&L monitoring to ensure compliance with IL 1188 requirements.",
          severity: "high",
          issuedDate: new Date("2025-11-01"),
          dueDate: new Date("2026-05-01"),
          status: "open",
          assignedOwner: "Head of Digital Asset Trading",
          remediationPlan:
            "Implement pre-trade risk engine, deploy position limit framework, establish real-time P&L monitoring and reporting",
          regulatoryReference: "OCC Interpretive Letter 1188",
        },
        {
          orgProfileId: effectiveOrgId,
          actionReference: "OCC-FA-2025-001",
          actionType: "Formal Agreement",
          title: "Corrective action plan for IT examination findings",
          description:
            "Formal agreement between the bank and the OCC requiring a comprehensive corrective action plan to address IT examination findings, including timeline for remediation, progress reporting requirements, and independent validation.",
          severity: "high",
          issuedDate: new Date("2025-07-15"),
          dueDate: new Date("2026-07-15"),
          status: "in_progress",
          assignedOwner: "Chief Information Officer",
          remediationPlan:
            "Execute 12-month corrective action plan covering all IT examination findings, quarterly progress reports to OCC, independent validation at 6 and 12 months",
          remediationEvidence:
            "Q3 2025 progress report submitted, 40% of action items completed, independent 6-month validation scheduled for January 2026",
          regulatoryReference: "12 USC 1818(b), OCC Enforcement Actions",
        },
      ]);
      logger.info(`[OCC Evidence Seed] Seeded supervisory actions for org ${effectiveOrgId}`);
    }

    if (existingIL.length === 0) {
      await db.insert(occInterpretiveLetterCompliance).values([
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1170",
          letterTitle: "Authority to Provide Cryptocurrency Custody Services",
          activityType: "crypto_custody",
          approvalDate: new Date("2020-07-22"),
          boardResolutionRef: "BR-2020-DA-001",
          riskAssessmentRef: "RA-CRYPTO-2020-001",
          riskAssessmentDate: new Date("2020-06-15"),
          controlsImplemented:
            "Multi-signature wallets, HSM key storage, segregated custody accounts, real-time balance reconciliation, comprehensive insurance coverage",
          bsaAmlCompliance: true,
          ongoingMonitoringEvidence:
            "Quarterly custody audits, daily reconciliation reports, annual SOC 2 Type II examination, continuous blockchain monitoring",
          lastReviewDate: new Date("2025-06-30"),
          nextReviewDate: new Date("2026-06-30"),
          status: "active",
        },
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1172",
          letterTitle: "Authority to Hold Stablecoin Reserves",
          activityType: "stablecoin_reserves",
          approvalDate: new Date("2021-01-04"),
          boardResolutionRef: "BR-2021-SR-001",
          riskAssessmentRef: "RA-STABLE-2021-001",
          riskAssessmentDate: new Date("2020-11-20"),
          controlsImplemented:
            "Reserve verification procedures, 1:1 backing attestation, daily reserve reporting, third-party reserve audits, liquidity stress testing",
          bsaAmlCompliance: true,
          ongoingMonitoringEvidence:
            "Monthly reserve attestation reports, quarterly independent audits, real-time reserve monitoring dashboard, annual stress test results",
          lastReviewDate: new Date("2025-09-15"),
          nextReviewDate: new Date("2026-09-15"),
          status: "active",
        },
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1174",
          letterTitle: "Authority to Use Distributed Ledger Technology for Payment Activities",
          activityType: "dlt_payments",
          approvalDate: new Date("2021-01-04"),
          boardResolutionRef: "BR-2021-DLT-001",
          riskAssessmentRef: "RA-DLT-2021-001",
          riskAssessmentDate: new Date("2020-12-01"),
          controlsImplemented:
            "Smart contract audit program, DLT node management procedures, payment finality controls, network resilience monitoring, regulatory reporting integration",
          bsaAmlCompliance: true,
          ongoingMonitoringEvidence:
            "Quarterly smart contract audits, monthly network performance reports, daily settlement reconciliation, annual technology risk assessment",
          lastReviewDate: new Date("2025-08-20"),
          nextReviewDate: new Date("2026-08-20"),
          status: "active",
        },
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1183",
          letterTitle: "Confirmation of Crypto Custody, Stablecoin, and DLT Authority",
          activityType: "crypto_custody",
          approvalDate: new Date("2021-11-18"),
          boardResolutionRef: "BR-2021-CONF-001",
          riskAssessmentRef: "RA-CONF-2021-001",
          riskAssessmentDate: new Date("2021-10-01"),
          controlsImplemented:
            "Unified digital asset risk framework, consolidated reporting, cross-functional governance committee, integrated compliance monitoring",
          bsaAmlCompliance: true,
          ongoingMonitoringEvidence:
            "Quarterly governance committee reports, integrated risk dashboard, annual comprehensive digital asset risk assessment, regulatory change monitoring",
          lastReviewDate: new Date("2025-11-18"),
          nextReviewDate: new Date("2026-11-18"),
          status: "active",
        },
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1184",
          letterTitle: "Public Blockchain Networks for Payment Activities",
          activityType: "dlt_payments",
          approvalDate: new Date("2023-06-15"),
          boardResolutionRef: "BR-2023-PBN-001",
          riskAssessmentRef: "RA-PBN-2023-001",
          riskAssessmentDate: new Date("2023-05-01"),
          controlsImplemented:
            "Public blockchain transaction monitoring, gas fee management, MEV protection controls, network congestion contingency procedures, validator node security",
          bsaAmlCompliance: true,
          ongoingMonitoringEvidence:
            "Real-time blockchain analytics, monthly network risk reports, quarterly validator performance reviews, annual penetration testing of blockchain interfaces",
          lastReviewDate: new Date("2025-06-15"),
          nextReviewDate: new Date("2026-06-15"),
          status: "approved",
        },
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1186",
          letterTitle: "Authority to Hold Crypto for Network Fee Payments",
          activityType: "network_fee_holdings",
          approvalDate: new Date("2025-08-01"),
          boardResolutionRef: "BR-2025-NF-001",
          riskAssessmentRef: "RA-NF-2025-001",
          riskAssessmentDate: new Date("2025-07-01"),
          controlsImplemented:
            "Network fee exposure limits, automated position monitoring, daily mark-to-market, segregated fee accounts, volatility risk controls",
          bsaAmlCompliance: false,
          ongoingMonitoringEvidence:
            "BSA/AML compliance assessment pending for network fee holding activity. Initial controls deployed, awaiting examination validation.",
          lastReviewDate: new Date("2025-12-01"),
          nextReviewDate: new Date("2026-03-01"),
          status: "under_review",
        },
        {
          orgProfileId: effectiveOrgId,
          letterCode: "IL-1188",
          letterTitle: "Riskless Principal Cryptocurrency Transactions",
          activityType: "riskless_principal",
          approvalDate: new Date("2025-10-15"),
          boardResolutionRef: "BR-2025-RP-001",
          riskAssessmentRef: "RA-RP-2025-001",
          riskAssessmentDate: new Date("2025-09-15"),
          controlsImplemented:
            "Pre-trade risk checks, simultaneous execution controls, position limit framework, real-time P&L monitoring, best execution documentation",
          bsaAmlCompliance: false,
          ongoingMonitoringEvidence:
            "BSA/AML compliance assessment pending for riskless principal trading activity. Trading controls in development, regulatory review in progress.",
          lastReviewDate: new Date("2026-01-15"),
          nextReviewDate: new Date("2026-04-15"),
          status: "under_review",
        },
      ]);
      logger.info(`[OCC Evidence Seed] Seeded IL compliance for org ${effectiveOrgId}`);
    }

    logger.info(`[OCC Evidence Seed] Seed check complete for org ${effectiveOrgId}`);
  } catch (error) {
    logger.error("[OCC Evidence Seed] Error seeding OCC audit evidence data:", error);
  }
}
