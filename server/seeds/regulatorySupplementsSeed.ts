import { sql } from "drizzle-orm";
import { db } from "../db";
import { complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";

/**
 * Regulatory supplements wave: ships three coordinated content packs in a
 * single seed so the seedOrchestrator only takes one new entry.
 *
 *   PACK A — Audit / assurance stack (6 frameworks)
 *     ISAE 3000, ISAE 3402, COSO IC 2013, COSO ERM 2017, PCAOB AS 2201,
 *     IIA IPPF 2024.
 *
 *   PACK B — Privacy supplements (6 frameworks)
 *     VPPA, DPPA, ECPA/SCA, EU Data Act 2023/2854, CSRD/ESRS, FATCA + CRS.
 *
 *   PACK C — African Tier-2 national DPAs (13 frameworks)
 *     Nigeria, Kenya, Ghana, Egypt, Morocco, Mauritius, Rwanda, Senegal,
 *     Tanzania, Uganda, Ethiopia, Tunisia, Côte d'Ivoire.
 *
 * Each framework ships with a compact, hand-crafted set of 5-8 highest-impact
 * controls; richer per-control automation/evidence metadata can be added later.
 *
 * Idempotency: framework rows use `onConflictDoNothing` on the unique
 * `short_code`; control rows use raw SQL with `ON CONFLICT (control_id) DO
 * NOTHING` to bypass the live-DB column drift on `compliance_controls`
 * (org_profile_id / freshness_status declared in TS but not pushed).
 */

interface FrameworkRow {
  shortCode: string;
  name: string;
  description: string;
  jurisdiction: string;
  category: "security" | "privacy" | "operational" | "blockchain";
  blockchainRelevant: boolean;
  estimatedMonths: number;
}

interface ControlRow {
  controlId: string;
  name: string;
  description: string;
  category: string;
  domain?: string;
  regulatoryReference?: string;
  severity?: "critical" | "high" | "medium" | "low";
}

interface FrameworkPack {
  framework: FrameworkRow;
  controls: ControlRow[];
}

// =============================================================================
// PACK A — Audit / assurance stack
// =============================================================================

const PACK_A: FrameworkPack[] = [
  {
    framework: {
      shortCode: "ISAE-3000",
      name: "ISAE 3000 (Revised) — Non-Historical-FS Assurance Engagements",
      description:
        "International Standard on Assurance Engagements 3000 (Revised), issued by IAASB. Provides the framework for reasonable and limited assurance engagements over subject matter other than historical financial statements — used for SOC 3, sustainability assurance, AI controls assurance, and ESG reporting attestations.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: [
      {
        controlId: "ISAE3000-PA-01",
        name: "Engagement acceptance & continuance",
        description:
          "Document independence threats, competence, and ethical safeguards before accepting an ISAE 3000 engagement (Para 22-30).",
        category: "audit",
        domain: "preconditions",
        regulatoryReference: "ISAE 3000 Para 22-30",
        severity: "high",
      },
      {
        controlId: "ISAE3000-PA-02",
        name: "Subject-matter & criteria evaluation",
        description:
          "Confirm the subject matter is identifiable and that suitable criteria are available to intended users (Para 24).",
        category: "audit",
        domain: "preconditions",
        regulatoryReference: "ISAE 3000 Para 24",
        severity: "high",
      },
      {
        controlId: "ISAE3000-PL-01",
        name: "Engagement plan & risk assessment",
        description:
          "Develop overall strategy and detailed plan addressing risks of material misstatement; document materiality (Para 40-42).",
        category: "audit",
        domain: "planning",
        regulatoryReference: "ISAE 3000 Para 40-42",
        severity: "high",
      },
      {
        controlId: "ISAE3000-EX-01",
        name: "Sufficient appropriate evidence",
        description:
          "Obtain sufficient appropriate evidence about the subject-matter information through tests of design, implementation, and operating effectiveness (Para 50-52).",
        category: "audit",
        domain: "execution",
        regulatoryReference: "ISAE 3000 Para 50-52",
        severity: "critical",
      },
      {
        controlId: "ISAE3000-EX-02",
        name: "Written representations from responsible party",
        description:
          "Obtain written representations on responsibility, scope, completeness, and disclosure (Para 56).",
        category: "audit",
        domain: "execution",
        regulatoryReference: "ISAE 3000 Para 56",
        severity: "high",
      },
      {
        controlId: "ISAE3000-RP-01",
        name: "Assurance report content",
        description:
          "Issue an assurance report containing all elements required by Para 69 (title, addressee, identification of subject matter, criteria, summary of work, conclusion).",
        category: "audit",
        domain: "reporting",
        regulatoryReference: "ISAE 3000 Para 69",
        severity: "critical",
      },
      {
        controlId: "ISAE3000-QC-01",
        name: "Engagement-level quality control",
        description:
          "Apply ISQM 1 / ISQM 2 quality-management procedures including engagement-quality review for high-risk assignments (Para 33-39).",
        category: "audit",
        domain: "quality",
        regulatoryReference: "ISAE 3000 Para 33-39 / ISQM 1-2",
        severity: "high",
      },
    ],
  },
  {
    framework: {
      shortCode: "ISAE-3402",
      name: "ISAE 3402 — Assurance Reports on Controls at a Service Organization",
      description:
        "International Standard on Assurance Engagements 3402 (Type 1 / Type 2 reports). The international counterpart to AICPA SSAE 18 SOC 1, used by service organisations whose controls are likely to be relevant to user entities' internal control over financial reporting.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 9,
    },
    controls: [
      {
        controlId: "ISAE3402-SD-01",
        name: "System description completeness",
        description:
          "Service organisation prepares a description of its system addressing all elements in Para 14 (services, control environment, control objectives, processes, complementary user-entity controls).",
        category: "audit",
        domain: "system_description",
        regulatoryReference: "ISAE 3402 Para 14",
        severity: "critical",
      },
      {
        controlId: "ISAE3402-CO-01",
        name: "Suitably designed control objectives",
        description:
          "Each control objective is stated in terms of a risk it addresses; controls are designed to provide reasonable assurance the objective is achieved (Para 13).",
        category: "audit",
        domain: "design",
        regulatoryReference: "ISAE 3402 Para 13",
        severity: "critical",
      },
      {
        controlId: "ISAE3402-OE-01",
        name: "Operating effectiveness testing (Type 2)",
        description:
          "For Type 2 reports, test operating effectiveness throughout the period covered, with sample sizes proportional to control frequency (Para 17, A37-A41).",
        category: "audit",
        domain: "testing",
        regulatoryReference: "ISAE 3402 Para 17, A37-A41",
        severity: "critical",
      },
      {
        controlId: "ISAE3402-SO-01",
        name: "Subservice organisation treatment",
        description:
          "Document inclusive vs carve-out method for each subservice organisation; obtain Type 2 reports for carved-out subservices when relying on their controls (Para 24-26).",
        category: "audit",
        domain: "subservice",
        regulatoryReference: "ISAE 3402 Para 24-26",
        severity: "high",
      },
      {
        controlId: "ISAE3402-MR-01",
        name: "Management assertion & written representations",
        description:
          "Obtain management's written assertion confirming description fairness, suitability of design, and operating effectiveness for the period (Para 38, 56).",
        category: "audit",
        domain: "representations",
        regulatoryReference: "ISAE 3402 Para 38, 56",
        severity: "high",
      },
      {
        controlId: "ISAE3402-DV-01",
        name: "Description of control deviations",
        description:
          "All identified deviations are described in the auditor's report with nature, extent, and disposition (Para 53-55).",
        category: "audit",
        domain: "reporting",
        regulatoryReference: "ISAE 3402 Para 53-55",
        severity: "high",
      },
    ],
  },
  {
    framework: {
      shortCode: "COSO-IC-2013",
      name: "COSO Internal Control – Integrated Framework (2013)",
      description:
        "Committee of Sponsoring Organizations of the Treadway Commission (COSO) 2013 update to the Internal Control – Integrated Framework. The dominant framework used by SEC registrants for evaluating internal control over financial reporting under SOX §404. Five components × 17 principles.",
      jurisdiction: "United States",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 12,
    },
    controls: [
      {
        controlId: "COSO-IC-CE-01",
        name: "Demonstrates commitment to integrity & ethics (P1)",
        description:
          "The board and management establish, communicate, and reinforce expectations of integrity and ethical values at all levels (Principle 1).",
        category: "control_environment",
        domain: "tone_at_top",
        regulatoryReference: "COSO 2013 Principle 1",
        severity: "critical",
      },
      {
        controlId: "COSO-IC-CE-02",
        name: "Board exercises oversight (P2)",
        description:
          "Board of directors demonstrates independence from management and oversees the internal control system (Principle 2).",
        category: "control_environment",
        domain: "governance",
        regulatoryReference: "COSO 2013 Principle 2",
        severity: "critical",
      },
      {
        controlId: "COSO-IC-RA-01",
        name: "Specifies suitable objectives (P6)",
        description:
          "Organisation specifies financial reporting, operations, and compliance objectives with sufficient clarity to enable risk identification (Principle 6).",
        category: "risk_assessment",
        domain: "objective_setting",
        regulatoryReference: "COSO 2013 Principle 6",
        severity: "critical",
      },
      {
        controlId: "COSO-IC-RA-02",
        name: "Identifies & analyses risks (P7)",
        description:
          "Organisation identifies risks across the entity, analyses likelihood and impact, and determines management response (Principle 7).",
        category: "risk_assessment",
        domain: "risk_identification",
        regulatoryReference: "COSO 2013 Principle 7",
        severity: "critical",
      },
      {
        controlId: "COSO-IC-RA-03",
        name: "Considers fraud risk (P8)",
        description:
          "Organisation considers the potential for fraud in assessing risks to the achievement of objectives (Principle 8).",
        category: "risk_assessment",
        domain: "fraud",
        regulatoryReference: "COSO 2013 Principle 8",
        severity: "high",
      },
      {
        controlId: "COSO-IC-CA-01",
        name: "Selects & develops control activities (P10)",
        description:
          "Organisation selects and develops control activities that contribute to mitigating risks to acceptable levels (Principle 10).",
        category: "control_activities",
        domain: "design",
        regulatoryReference: "COSO 2013 Principle 10",
        severity: "critical",
      },
      {
        controlId: "COSO-IC-IC-01",
        name: "Uses relevant, quality information (P13)",
        description:
          "Organisation obtains or generates and uses relevant, quality information to support the functioning of internal control (Principle 13).",
        category: "information_communication",
        domain: "information_quality",
        regulatoryReference: "COSO 2013 Principle 13",
        severity: "high",
      },
      {
        controlId: "COSO-IC-MA-01",
        name: "Conducts ongoing & separate evaluations (P16)",
        description:
          "Organisation selects, develops, and performs ongoing and/or separate evaluations to ascertain the components of internal control are present and functioning (Principle 16).",
        category: "monitoring",
        domain: "evaluation",
        regulatoryReference: "COSO 2013 Principle 16",
        severity: "high",
      },
    ],
  },
  {
    framework: {
      shortCode: "COSO-ERM-2017",
      name: "COSO Enterprise Risk Management — Integrating with Strategy and Performance (2017)",
      description:
        "COSO ERM 2017 framework, organised into 5 components and 20 principles. Repositions ERM as a strategy-and-performance discipline rather than a list-of-risks exercise.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 12,
    },
    controls: [
      {
        controlId: "COSO-ERM-GO-01",
        name: "Exercises board risk oversight (P1)",
        description:
          "Board of directors oversees strategy and exercises risk oversight responsibilities (Principle 1).",
        category: "governance",
        domain: "board",
        regulatoryReference: "COSO ERM 2017 Principle 1",
        severity: "critical",
      },
      {
        controlId: "COSO-ERM-GO-02",
        name: "Establishes operating structures (P2)",
        description:
          "Organisation establishes operating structures in pursuit of strategy and business objectives (Principle 2).",
        category: "governance",
        domain: "structure",
        regulatoryReference: "COSO ERM 2017 Principle 2",
        severity: "high",
      },
      {
        controlId: "COSO-ERM-SO-01",
        name: "Analyses business context (P6)",
        description: "Considers effects of business context on risk profile (Principle 6).",
        category: "strategy",
        domain: "context",
        regulatoryReference: "COSO ERM 2017 Principle 6",
        severity: "high",
      },
      {
        controlId: "COSO-ERM-SO-02",
        name: "Defines risk appetite (P7)",
        description:
          "Defines risk appetite in the context of creating, preserving, and realising value (Principle 7).",
        category: "strategy",
        domain: "appetite",
        regulatoryReference: "COSO ERM 2017 Principle 7",
        severity: "critical",
      },
      {
        controlId: "COSO-ERM-PE-01",
        name: "Identifies risk (P10)",
        description:
          "Identifies risk that impacts performance of strategy and business objectives (Principle 10).",
        category: "performance",
        domain: "identification",
        regulatoryReference: "COSO ERM 2017 Principle 10",
        severity: "critical",
      },
      {
        controlId: "COSO-ERM-PE-02",
        name: "Prioritises risks (P12)",
        description: "Prioritises risks as basis for selecting responses (Principle 12).",
        category: "performance",
        domain: "prioritisation",
        regulatoryReference: "COSO ERM 2017 Principle 12",
        severity: "high",
      },
      {
        controlId: "COSO-ERM-RV-01",
        name: "Reviews risk & performance (P15)",
        description: "Reviews entity performance and considers risk (Principle 15).",
        category: "review",
        domain: "monitoring",
        regulatoryReference: "COSO ERM 2017 Principle 15",
        severity: "high",
      },
    ],
  },
  {
    framework: {
      shortCode: "PCAOB-AS2201",
      name: "PCAOB Auditing Standard 2201 (formerly AS5) — Audit of ICFR Integrated with FS Audit",
      description:
        "Public Company Accounting Oversight Board AS 2201 (renumbered from AS5). Mandatory standard for integrated audits of internal control over financial reporting (ICFR) and the financial statements of US public companies under SOX §404(b).",
      jurisdiction: "United States",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 9,
    },
    controls: [
      {
        controlId: "PCAOB-2201-PL-01",
        name: "Top-down risk-based scoping",
        description:
          "Use a top-down approach starting with entity-level controls, drilling to significant accounts, disclosures and assertions (Para 21-26).",
        category: "audit",
        domain: "scoping",
        regulatoryReference: "PCAOB AS 2201 Para 21-26",
        severity: "critical",
      },
      {
        controlId: "PCAOB-2201-PL-02",
        name: "Identify entity-level controls",
        description:
          "Identify and test entity-level controls, including the control environment, period-end financial reporting process, and management's risk assessment (Para 22-25).",
        category: "audit",
        domain: "entity_level",
        regulatoryReference: "PCAOB AS 2201 Para 22-25",
        severity: "critical",
      },
      {
        controlId: "PCAOB-2201-DT-01",
        name: "Test design of controls",
        description:
          "Test the design of controls by determining whether the company's controls satisfy the company's control objectives (Para 39-41).",
        category: "audit",
        domain: "design_testing",
        regulatoryReference: "PCAOB AS 2201 Para 39-41",
        severity: "high",
      },
      {
        controlId: "PCAOB-2201-OE-01",
        name: "Test operating effectiveness",
        description:
          "Test operating effectiveness by determining whether the control is operating as designed and whether the person performing the control has the necessary authority and competence (Para 42-46).",
        category: "audit",
        domain: "operating_effectiveness",
        regulatoryReference: "PCAOB AS 2201 Para 42-46",
        severity: "critical",
      },
      {
        controlId: "PCAOB-2201-DD-01",
        name: "Evaluate identified deficiencies",
        description:
          "Evaluate the severity of each control deficiency to determine whether the deficiencies, individually or in combination, are material weaknesses (Para 62-70).",
        category: "audit",
        domain: "deficiency_evaluation",
        regulatoryReference: "PCAOB AS 2201 Para 62-70",
        severity: "critical",
      },
      {
        controlId: "PCAOB-2201-RW-01",
        name: "Communicate to audit committee",
        description:
          "Communicate in writing to the audit committee all material weaknesses and significant deficiencies identified during the audit (Para 78-80).",
        category: "audit",
        domain: "communication",
        regulatoryReference: "PCAOB AS 2201 Para 78-80",
        severity: "high",
      },
    ],
  },
  {
    framework: {
      shortCode: "IIA-IPPF",
      name: "IIA International Professional Practices Framework (Global Internal Audit Standards 2024)",
      description:
        "Institute of Internal Auditors International Professional Practices Framework. Global Internal Audit Standards 2024 (effective 9 January 2025), reorganised into 5 domains and 15 principles covering governance, mission, ethics, performance, and quality assurance.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: [
      {
        controlId: "IIA-D1-P1",
        name: "Internal audit purpose & mandate",
        description:
          "Document the purpose, scope, authority, and responsibility of internal audit in a board-approved internal audit charter (Domain 1, Principle 1).",
        category: "internal_audit",
        domain: "mandate",
        regulatoryReference: "IIA Standards 2024 D1 P1",
        severity: "critical",
      },
      {
        controlId: "IIA-D2-P2",
        name: "Demonstrate independence & objectivity",
        description:
          "Maintain organisational independence by reporting functionally to the board and free from conditions that threaten objectivity (Domain 2, Principle 2).",
        category: "internal_audit",
        domain: "independence",
        regulatoryReference: "IIA Standards 2024 D2 P2",
        severity: "critical",
      },
      {
        controlId: "IIA-D2-P3",
        name: "Maintain proficiency & due professional care",
        description:
          "Internal auditors possess or obtain the knowledge, skills, and competencies needed and apply due professional care (Domain 2, Principle 3).",
        category: "internal_audit",
        domain: "competence",
        regulatoryReference: "IIA Standards 2024 D2 P3",
        severity: "high",
      },
      {
        controlId: "IIA-D3-P5",
        name: "Risk-based audit plan",
        description:
          "Develop and maintain a risk-based internal audit plan, updated at least annually, approved by the board (Domain 3, Principle 5).",
        category: "internal_audit",
        domain: "planning",
        regulatoryReference: "IIA Standards 2024 D3 P5",
        severity: "critical",
      },
      {
        controlId: "IIA-D4-P9",
        name: "Engagement performance & evidence",
        description:
          "Plan and perform engagements to achieve objectives; gather sufficient, reliable, relevant, and useful evidence (Domain 4, Principle 9).",
        category: "internal_audit",
        domain: "execution",
        regulatoryReference: "IIA Standards 2024 D4 P9",
        severity: "high",
      },
      {
        controlId: "IIA-D4-P10",
        name: "Communicate engagement results",
        description:
          "Communicate engagement results, including conclusions and recommendations, to appropriate parties on a timely basis (Domain 4, Principle 10).",
        category: "internal_audit",
        domain: "communication",
        regulatoryReference: "IIA Standards 2024 D4 P10",
        severity: "high",
      },
      {
        controlId: "IIA-D5-P12",
        name: "Quality assurance & improvement program",
        description:
          "Maintain a quality assurance and improvement program that includes internal and external assessments at least every five years (Domain 5, Principle 12).",
        category: "internal_audit",
        domain: "quality",
        regulatoryReference: "IIA Standards 2024 D5 P12",
        severity: "high",
      },
    ],
  },
];

// =============================================================================
// PACK B — Privacy supplements
// =============================================================================

const PACK_B: FrameworkPack[] = [
  {
    framework: {
      shortCode: "US-VPPA",
      name: "Video Privacy Protection Act (VPPA, 18 U.S.C. § 2710)",
      description:
        "Federal US statute prohibiting video tape service providers from knowingly disclosing personally identifiable information about a consumer's video viewing history without informed written consent. Repeatedly applied to streaming and ad-tech tracking-pixel cases.",
      jurisdiction: "United States",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 3,
    },
    controls: [
      {
        controlId: "VPPA-CN-01",
        name: "Informed written consent for disclosure",
        description:
          "Obtain a separate, opt-in written consent (electronic OK under §2710(b)(2)(B)(ii)) before disclosing PII relating to video content viewed.",
        category: "consent",
        regulatoryReference: "18 U.S.C. § 2710(b)(2)(B)",
        severity: "critical",
      },
      {
        controlId: "VPPA-CN-02",
        name: "Consent withdrawal mechanism",
        description:
          "Provide a clear and conspicuous opportunity to withdraw consent in advance or at any time during the consent period (§2710(b)(2)(B)(iii)).",
        category: "consent",
        regulatoryReference: "18 U.S.C. § 2710(b)(2)(B)(iii)",
        severity: "high",
      },
      {
        controlId: "VPPA-PX-01",
        name: "Tracking-pixel / SDK governance",
        description:
          "Inventory all third-party tracking pixels (Meta Pixel, TikTok, etc.) and SDKs deployed on video pages; confirm they do not transmit video viewing identifiers without consent.",
        category: "third_party",
        regulatoryReference: "VPPA case law (In re Meta Pixel)",
        severity: "critical",
      },
      {
        controlId: "VPPA-RT-01",
        name: "Retention limits",
        description:
          "Destroy PII as soon as practicable but no later than one year after the date the information is no longer necessary for the purpose for which it was collected (§2710(e)).",
        category: "retention",
        regulatoryReference: "18 U.S.C. § 2710(e)",
        severity: "high",
      },
      {
        controlId: "VPPA-IR-01",
        name: "Civil-action readiness",
        description:
          "Maintain logs sufficient to defend or rebut $2,500-per-violation statutory-damages claims under §2710(c).",
        category: "incident_response",
        regulatoryReference: "18 U.S.C. § 2710(c)",
        severity: "medium",
      },
    ],
  },
  {
    framework: {
      shortCode: "US-DPPA",
      name: "Driver's Privacy Protection Act (DPPA, 18 U.S.C. §§ 2721-2725)",
      description:
        "Federal US statute restricting disclosure and use of personal information contained in state motor vehicle records. Applies to DMVs, recipients (including private resellers), and downstream users.",
      jurisdiction: "United States",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 3,
    },
    controls: [
      {
        controlId: "DPPA-PU-01",
        name: "Permitted-use determination",
        description:
          "For each request for motor vehicle record data, document which of the 14 permitted uses in §2721(b) applies before disclosure.",
        category: "use_limitation",
        regulatoryReference: "18 U.S.C. § 2721(b)",
        severity: "critical",
      },
      {
        controlId: "DPPA-CN-01",
        name: "Express consent for marketing uses",
        description:
          "Obtain express consent of the individual before disclosing or using motor vehicle record data for surveys, marketing, or solicitations (§2721(b)(12)).",
        category: "consent",
        regulatoryReference: "18 U.S.C. § 2721(b)(12)",
        severity: "critical",
      },
      {
        controlId: "DPPA-RS-01",
        name: "Resale/redisclosure recordkeeping",
        description:
          "Maintain records identifying each subsequent recipient of personal information for at least 5 years (§2721(c)).",
        category: "recordkeeping",
        regulatoryReference: "18 U.S.C. § 2721(c)",
        severity: "high",
      },
      {
        controlId: "DPPA-SC-01",
        name: "Reasonable safeguards",
        description:
          "Implement reasonable safeguards against unauthorised disclosure, including access controls and audit logging.",
        category: "security",
        severity: "high",
      },
      {
        controlId: "DPPA-CA-01",
        name: "Civil-liability exposure model",
        description:
          "Track exposure to actual damages plus liquidated damages of $2,500 per individual under §2724(b).",
        category: "legal",
        regulatoryReference: "18 U.S.C. § 2724(b)",
        severity: "medium",
      },
    ],
  },
  {
    framework: {
      shortCode: "US-ECPA-SCA",
      name: "ECPA / Stored Communications Act (18 U.S.C. §§ 2510-2523, 2701-2713)",
      description:
        "Federal US statute regulating interception of wire, oral, and electronic communications and access to stored electronic communications. Title I = Wiretap Act, Title II = SCA, Title III = pen registers / trap-and-trace.",
      jurisdiction: "United States",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: [
      {
        controlId: "ECPA-WT-01",
        name: "Wiretap consent posture",
        description:
          "For any audio/video session recording (e.g. customer support, sales calls), confirm at least one-party (or all-party where state law requires) consent before recording (§2511(2)(d)).",
        category: "consent",
        regulatoryReference: "18 U.S.C. § 2511(2)(d)",
        severity: "critical",
      },
      {
        controlId: "SCA-LE-01",
        name: "Law-enforcement request triage",
        description:
          "Maintain a documented process for evaluating and responding to subpoenas, §2703(d) court orders, and warrants for stored communications and subscriber information.",
        category: "law_enforcement",
        regulatoryReference: "18 U.S.C. § 2703",
        severity: "high",
      },
      {
        controlId: "SCA-DI-01",
        name: "Voluntary-disclosure prohibitions",
        description:
          "Do not voluntarily disclose contents of stored communications except as permitted by §2702(b) (e.g. with consent, or under emergency-disclosure provisions).",
        category: "use_limitation",
        regulatoryReference: "18 U.S.C. § 2702(b)",
        severity: "critical",
      },
      {
        controlId: "SCA-EM-01",
        name: "Emergency-disclosure procedures",
        description:
          "Document procedures for §2702(b)(8) emergency disclosures involving danger of death or serious physical injury, including approving authority and audit log.",
        category: "law_enforcement",
        regulatoryReference: "18 U.S.C. § 2702(b)(8)",
        severity: "high",
      },
      {
        controlId: "PEN-01",
        name: "Pen-register / trap-and-trace controls",
        description:
          "Restrict deployment of pen registers and trap-and-trace devices to court-ordered cases under 18 U.S.C. § 3121.",
        category: "use_limitation",
        regulatoryReference: "18 U.S.C. § 3121",
        severity: "high",
      },
    ],
  },
  {
    framework: {
      shortCode: "EU-DATA-ACT",
      name: "EU Data Act (Regulation (EU) 2023/2854)",
      description:
        "Regulation on harmonised rules on fair access to and use of data, applicable from 12 September 2025. Establishes B2C/B2B data sharing rights for connected products and related services, switching obligations for cloud and edge services, and B2G data sharing in exceptional circumstances.",
      jurisdiction: "European Union",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 9,
    },
    controls: [
      {
        controlId: "EUDA-DS-01",
        name: "Data accessibility by design (Art. 3)",
        description:
          "Connected products and related services are designed and manufactured so that product data and related-service data are, by default, easily, securely, and where relevant directly accessible to the user.",
        category: "data_sharing",
        regulatoryReference: "EU Data Act Art. 3",
        severity: "critical",
      },
      {
        controlId: "EUDA-DS-02",
        name: "Pre-contract information to user (Art. 3(2))",
        description:
          "Provide users with pre-contractual information on the type, format, volume, and frequency of data the product is capable of generating.",
        category: "transparency",
        regulatoryReference: "EU Data Act Art. 3(2)",
        severity: "high",
      },
      {
        controlId: "EUDA-DS-03",
        name: "Data-holder obligation to share with third parties (Art. 5)",
        description:
          "Upon user's request, make data available to a third party without undue delay, free of charge to the user, in commonly used machine-readable format.",
        category: "data_sharing",
        regulatoryReference: "EU Data Act Art. 5",
        severity: "critical",
      },
      {
        controlId: "EUDA-FT-01",
        name: "FRAND data-sharing terms (Art. 8-9)",
        description:
          "Where required to share data, do so under fair, reasonable, and non-discriminatory terms; compensation reasonable and where SMEs/microenterprises are recipient, limited to costs.",
        category: "contract",
        regulatoryReference: "EU Data Act Art. 8-9",
        severity: "high",
      },
      {
        controlId: "EUDA-CL-01",
        name: "Cloud / edge switching (Art. 23-31)",
        description:
          "Provide effective contractual, technical, and organisational measures enabling customers to switch between cloud / data-processing service providers within 30 days of switching period.",
        category: "interoperability",
        regulatoryReference: "EU Data Act Art. 23-31",
        severity: "critical",
      },
      {
        controlId: "EUDA-IT-01",
        name: "Interoperability of common European data spaces (Art. 33)",
        description:
          "Ensure interoperability with European common data spaces by complying with essential interoperability requirements adopted by the Commission.",
        category: "interoperability",
        regulatoryReference: "EU Data Act Art. 33",
        severity: "medium",
      },
      {
        controlId: "EUDA-3C-01",
        name: "Third-country government access safeguards (Art. 32)",
        description:
          "Implement technical, legal, and organisational measures to prevent international transfer or governmental access to non-personal data held in the EU that conflicts with EU/Member-State law.",
        category: "data_transfer",
        regulatoryReference: "EU Data Act Art. 32",
        severity: "critical",
      },
    ],
  },
  {
    framework: {
      shortCode: "EU-CSRD",
      name: "EU Corporate Sustainability Reporting Directive (CSRD, 2022/2464/EU) + ESRS",
      description:
        "Directive amending Accounting / Audit / Transparency / Audit-Regulation directives to expand sustainability reporting, applying European Sustainability Reporting Standards (ESRS Set 1 adopted via Delegated Reg 2023/2772). Phased rollout from FY2024 (large public-interest entities) through FY2028 (non-EU groups with EU turnover > €150M).",
      jurisdiction: "European Union",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 18,
    },
    controls: [
      {
        controlId: "CSRD-DM-01",
        name: "Double materiality assessment (ESRS 1)",
        description:
          "Conduct a double materiality assessment covering both impact materiality and financial materiality across all sustainability matters in ESRS topical standards.",
        category: "materiality",
        regulatoryReference: "ESRS 1 §3",
        severity: "critical",
      },
      {
        controlId: "CSRD-GO-01",
        name: "Sustainability governance disclosures (ESRS 2 GOV-1..5)",
        description:
          "Disclose role of administrative, management, and supervisory bodies; integration of sustainability-related performance in incentive schemes; due diligence statement.",
        category: "governance",
        regulatoryReference: "ESRS 2 GOV-1..5",
        severity: "high",
      },
      {
        controlId: "CSRD-E1-01",
        name: "Climate transition plan (ESRS E1-1)",
        description:
          "Disclose transition plan compatible with limiting global warming to 1.5°C, including GHG emission reduction targets aligned with Paris Agreement.",
        category: "environmental",
        regulatoryReference: "ESRS E1-1",
        severity: "critical",
      },
      {
        controlId: "CSRD-S1-01",
        name: "Own workforce policies & metrics (ESRS S1)",
        description:
          "Disclose policies, processes, targets, and metrics on own workforce including diversity, training, working hours, remuneration, and collective bargaining coverage.",
        category: "social",
        regulatoryReference: "ESRS S1",
        severity: "high",
      },
      {
        controlId: "CSRD-AS-01",
        name: "Limited assurance on sustainability reporting",
        description:
          "Obtain limited assurance on the sustainability statement from a statutory auditor or independent assurance services provider per Art. 34a of the Audit Directive (transitioning to reasonable assurance by 2028).",
        category: "assurance",
        regulatoryReference: "Audit Directive Art. 34a",
        severity: "critical",
      },
      {
        controlId: "CSRD-XB-01",
        name: "Digital tagging in iXBRL",
        description:
          "Tag the sustainability statement in inline XBRL using the ESRS XBRL taxonomy for inclusion in the European Single Access Point (ESAP).",
        category: "reporting",
        regulatoryReference: "Transparency Dir. Art. 4(7)",
        severity: "medium",
      },
    ],
  },
  {
    framework: {
      shortCode: "FATCA-CRS",
      name: "FATCA (US) + OECD Common Reporting Standard (CRS) + Crypto-Asset Reporting Framework (CARF)",
      description:
        "Coordinated tax-information exchange regimes. FATCA (Foreign Account Tax Compliance Act, 26 U.S.C. §§ 1471-1474) applies to US persons holding foreign accounts. CRS (OECD MCAA) is the global automatic exchange of financial account information, with CRS 2.0 amendments (2023) extending to e-money and central-bank digital currencies. CARF (OECD 2022) extends similar exchange to crypto-assets.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: true,
      estimatedMonths: 9,
    },
    controls: [
      {
        controlId: "FATCA-RG-01",
        name: "FATCA registration & GIIN",
        description:
          "Register the entity with the IRS and obtain a Global Intermediary Identification Number (GIIN) where required by FATCA classification.",
        category: "registration",
        regulatoryReference: "26 U.S.C. § 1471",
        severity: "critical",
      },
      {
        controlId: "FATCA-DD-01",
        name: "FATCA / CRS account due diligence",
        description:
          "Apply self-certification, indicia search, and aggregation procedures to identify reportable persons (US persons for FATCA; tax-resident persons for CRS).",
        category: "due_diligence",
        regulatoryReference: "FATCA / CRS Sec. III-VII",
        severity: "critical",
      },
      {
        controlId: "FATCA-RP-01",
        name: "Annual reporting (Form 8966 / CRS XML)",
        description:
          "File FATCA Form 8966 (or jurisdiction equivalent) and CRS XML reports to the relevant tax authority by the annual deadline.",
        category: "reporting",
        regulatoryReference: "FATCA / CRS",
        severity: "critical",
      },
      {
        controlId: "CRS-UB-01",
        name: "Controlling-person identification",
        description:
          "Identify and report controlling persons of passive non-financial entities (PNFEs) under CRS Sec. VII.",
        category: "due_diligence",
        regulatoryReference: "CRS Sec. VII",
        severity: "high",
      },
      {
        controlId: "CARF-DD-01",
        name: "Crypto-asset reporting due diligence (CARF)",
        description:
          "Identify reportable users and controlling persons of customers conducting reportable crypto-asset transactions per CARF Sec. III.",
        category: "due_diligence",
        regulatoryReference: "OECD CARF Sec. III",
        severity: "high",
      },
      {
        controlId: "CARF-RP-01",
        name: "CARF annual report",
        description:
          "Submit CARF annual reports of aggregated crypto-asset transaction values per reportable user to relevant tax authority (effective 2026 in early-adopter jurisdictions).",
        category: "reporting",
        regulatoryReference: "OECD CARF Sec. II",
        severity: "high",
      },
      {
        controlId: "FATCA-WP-01",
        name: "Withholding & passthru-payment controls",
        description:
          "Implement 30% withholding on US-source FDAP income paid to non-participating FFIs and recalcitrant account holders under §1471(a).",
        category: "withholding",
        regulatoryReference: "26 U.S.C. § 1471(a)",
        severity: "high",
      },
    ],
  },
];

// =============================================================================
// PACK C — African Tier-2 national DPAs
// =============================================================================

function dpaControls(prefix: string, citation: string): ControlRow[] {
  return [
    {
      controlId: `${prefix}-LB-01`,
      name: "Lawful basis / consent",
      description: `Establish and document a lawful basis for each processing activity, including freely-given, specific, informed and unambiguous consent where consent is the basis. (${citation})`,
      category: "lawful_basis",
      severity: "critical",
      regulatoryReference: citation,
    },
    {
      controlId: `${prefix}-PR-01`,
      name: "Data-controller registration / notification",
      description: `Register or notify the supervisory authority where required for the relevant categories of processing. (${citation})`,
      category: "registration",
      severity: "high",
      regulatoryReference: citation,
    },
    {
      controlId: `${prefix}-DSR-01`,
      name: "Data-subject rights handling (access / rectification / erasure / objection)",
      description: `Provide a documented process to receive and respond to data-subject access, rectification, erasure, and objection requests within the statutory timeframe. (${citation})`,
      category: "data_subject_rights",
      severity: "critical",
      regulatoryReference: citation,
    },
    {
      controlId: `${prefix}-CB-01`,
      name: "Cross-border transfer safeguards",
      description: `Implement adequacy / appropriate safeguards (model clauses, BCRs, certification) before transferring personal data outside the country. (${citation})`,
      category: "data_transfer",
      severity: "critical",
      regulatoryReference: citation,
    },
    {
      controlId: `${prefix}-BN-01`,
      name: "Personal-data breach notification",
      description: `Notify the supervisory authority and, where required, affected data subjects of a personal-data breach within the statutory window. (${citation})`,
      category: "incident_response",
      severity: "critical",
      regulatoryReference: citation,
    },
    {
      controlId: `${prefix}-DPO-01`,
      name: "Data Protection Officer designation",
      description: `Appoint a DPO (or equivalent contact) where required by the law and publish their contact details. (${citation})`,
      category: "governance",
      severity: "high",
      regulatoryReference: citation,
    },
    {
      controlId: `${prefix}-SEC-01`,
      name: "Technical & organisational security",
      description: `Implement appropriate technical and organisational measures including access control, encryption, logging, and supplier oversight. (${citation})`,
      category: "security",
      severity: "high",
      regulatoryReference: citation,
    },
  ];
}

const PACK_C: FrameworkPack[] = [
  {
    framework: {
      shortCode: "NG-NDPA",
      name: "Nigeria Data Protection Act 2023 (NDPA) + NDPR",
      description:
        "Nigeria Data Protection Act 2023 (signed 12 June 2023) and the 2019 Nigeria Data Protection Regulation issued by NITDA, now administered by the Nigeria Data Protection Commission (NDPC). Includes data-controller categorisation (MDCs / Major Data Processing Organisations) and Compliance Officer requirement.",
      jurisdiction: "Nigeria",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("NG-NDPA", "Nigeria Data Protection Act 2023"),
  },
  {
    framework: {
      shortCode: "KE-DPA",
      name: "Kenya Data Protection Act, 2019 (Act No. 24 of 2019)",
      description:
        "Kenya Data Protection Act 2019 administered by the Office of the Data Protection Commissioner (ODPC). Covers registration of controllers/processors, DPIA obligations, and cross-border transfers.",
      jurisdiction: "Kenya",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("KE-DPA", "Kenya Data Protection Act 2019"),
  },
  {
    framework: {
      shortCode: "GH-DPA-843",
      name: "Ghana Data Protection Act 2012 (Act 843)",
      description:
        "Ghana Data Protection Act 2012 (Act 843), administered by the Data Protection Commission. Requires registration of data controllers and biennial renewal.",
      jurisdiction: "Ghana",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("GH-DPA", "Ghana Data Protection Act 2012 (Act 843)"),
  },
  {
    framework: {
      shortCode: "EG-PDPL",
      name: "Egypt Personal Data Protection Law (Law 151/2020)",
      description:
        "Egypt's Personal Data Protection Law 151/2020, enforced by the Personal Data Protection Centre. Includes licensing for cross-border transfers and DPO designation thresholds.",
      jurisdiction: "Egypt",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 9,
    },
    controls: dpaControls("EG-PDPL", "Egypt Law 151/2020"),
  },
  {
    framework: {
      shortCode: "MA-DP-09-08",
      name: "Morocco Law 09-08 on Protection of Individuals",
      description:
        "Loi n° 09-08 relative à la protection des personnes physiques à l'égard des traitements des données à caractère personnel, administered by the CNDP.",
      jurisdiction: "Morocco",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("MA-DP", "Morocco Law 09-08"),
  },
  {
    framework: {
      shortCode: "MU-DPA-2017",
      name: "Mauritius Data Protection Act 2017",
      description:
        "Mauritius Data Protection Act 2017 (in force 15 January 2018), GDPR-aligned. Administered by the Data Protection Office.",
      jurisdiction: "Mauritius",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("MU-DPA", "Mauritius DPA 2017"),
  },
  {
    framework: {
      shortCode: "RW-DPL-058",
      name: "Rwanda Law 058/2021 on Protection of Personal Data and Privacy",
      description:
        "Rwanda Law N° 058/2021 of 13/10/2021 relating to the protection of personal data and privacy, regulated by the National Cyber Security Authority (NCSA).",
      jurisdiction: "Rwanda",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("RW-DPL", "Rwanda Law 058/2021"),
  },
  {
    framework: {
      shortCode: "SN-DP-2008",
      name: "Senegal Law 2008-12 on Personal Data Protection",
      description:
        "Loi n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel, regulated by the Commission de protection des données personnelles (CDP).",
      jurisdiction: "Senegal",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("SN-DP", "Senegal Law 2008-12"),
  },
  {
    framework: {
      shortCode: "TZ-PDPA-2022",
      name: "Tanzania Personal Data Protection Act, 2022",
      description:
        "Personal Data Protection Act 2022 (Act No. 11 of 2022), administered by the Personal Data Protection Commission established under the Act.",
      jurisdiction: "Tanzania",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("TZ-PDPA", "Tanzania PDPA 2022"),
  },
  {
    framework: {
      shortCode: "UG-DPPA-2019",
      name: "Uganda Data Protection and Privacy Act 2019",
      description:
        "Uganda Data Protection and Privacy Act 2019 + Data Protection and Privacy Regulations 2021, administered by the Personal Data Protection Office (PDPO) under NITA-U.",
      jurisdiction: "Uganda",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("UG-DPPA", "Uganda DPPA 2019"),
  },
  {
    framework: {
      shortCode: "ET-PDPP-2024",
      name: "Ethiopia Personal Data Protection Proclamation 1321/2024",
      description:
        "Personal Data Protection Proclamation No. 1321/2024 (March 2024), Ethiopia's first comprehensive data-protection statute. Establishes the Ethiopia Data Protection Commission.",
      jurisdiction: "Ethiopia",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 9,
    },
    controls: dpaControls("ET-PDPP", "Ethiopia Proclamation 1321/2024"),
  },
  {
    framework: {
      shortCode: "TN-DP-63",
      name: "Tunisia Organic Act 63-2004 on Personal Data Protection",
      description:
        "Loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel, regulated by the Instance Nationale de Protection des Données Personnelles (INPDP).",
      jurisdiction: "Tunisia",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("TN-DP", "Tunisia Organic Act 63-2004"),
  },
  {
    framework: {
      shortCode: "CI-DP-2013",
      name: "Côte d'Ivoire Law 2013-450 on Personal Data Protection",
      description:
        "Loi n° 2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel, regulated by the Autorité de régulation des télécommunications de Côte d'Ivoire (ARTCI).",
      jurisdiction: "Côte d'Ivoire",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 6,
    },
    controls: dpaControls("CI-DP", "Côte d'Ivoire Law 2013-450"),
  },
];

// =============================================================================
// Composite list & seed function
// =============================================================================

const ALL_PACKS: { name: string; packs: FrameworkPack[] }[] = [
  { name: "Audit/Assurance Stack", packs: PACK_A },
  { name: "Privacy Supplements", packs: PACK_B },
  { name: "African Tier-2 DPAs", packs: PACK_C },
];

/**
 * Hard threshold: if more than this many rows in a single pack-group fail, we
 * assume systemic schema breakage (e.g., column drift) rather than a one-off
 * data issue and throw so the seed surfaces visibly instead of silently
 * "completing" with zero rows landed.
 */
const MAX_ROW_ERRORS_PER_GROUP = 10;

export async function seedRegulatorySupplements() {
  logger.info("📚 Seeding regulatory supplements (audit + privacy + Africa T2)…");

  let totalFrameworks = 0;
  let totalControls = 0;

  for (const group of ALL_PACKS) {
    let groupFw = 0;
    let groupCtl = 0;
    const groupErrors: string[] = [];

    for (const pack of group.packs) {
      // Insert framework row — wrap so one bad row doesn't bail the whole pack.
      try {
        const fwResult = await db
          .insert(complianceFrameworks)
          .values({
            name: pack.framework.name,
            shortCode: pack.framework.shortCode,
            category: pack.framework.category,
            description: pack.framework.description,
            jurisdiction: pack.framework.jurisdiction,
            blockchainRelevant: pack.framework.blockchainRelevant,
            estimatedMonths: pack.framework.estimatedMonths,
            controlCount: pack.controls.length,
            isActive: true,
          })
          .onConflictDoNothing()
          .returning({ id: complianceFrameworks.id });
        if (fwResult.length > 0) groupFw += 1;
      } catch (err: any) {
        groupErrors.push(`framework ${pack.framework.shortCode}: ${err.message?.split("\n")[0]}`);
        continue; // skip controls for a framework whose row failed
      }

      // Insert controls (raw SQL — schema-drift workaround, see comprehensiveControlsSeed).
      for (const c of pack.controls) {
        try {
          const result: any = await db.execute(sql`
            INSERT INTO compliance_controls (
              control_id, name, description, objective, category, domain,
              framework, regulatory_reference, severity, implementation_status,
              evidence, notes
            ) VALUES (
              ${c.controlId}, ${c.name}, ${c.description}, NULL,
              ${c.category}, ${c.domain ?? null}, ${pack.framework.shortCode},
              ${c.regulatoryReference ?? null}, ${c.severity ?? "medium"},
              'not_started', NULL, NULL
            )
            ON CONFLICT (control_id) DO NOTHING
            RETURNING id
          `);
          const rowsAffected = Array.isArray(result?.rows)
            ? result.rows.length
            : Array.isArray(result)
              ? result.length
              : 0;
          if (rowsAffected > 0) groupCtl += 1;
        } catch (err: any) {
          groupErrors.push(`control ${c.controlId}: ${err.message?.split("\n")[0]}`);
        }
      }
    }

    if (groupErrors.length > 0) {
      logger.warn(
        `    ⚠️  ${group.name}: ${groupErrors.length} row error(s): ${groupErrors.slice(0, 3).join("; ")}${groupErrors.length > 3 ? "…" : ""}`,
      );
    }

    // Surface systemic schema breakage instead of silently skipping every row.
    if (groupErrors.length > MAX_ROW_ERRORS_PER_GROUP) {
      throw new Error(
        `Regulatory supplements: ${group.name} produced ${groupErrors.length} row errors (threshold ${MAX_ROW_ERRORS_PER_GROUP}). First: ${groupErrors[0]}`,
      );
    }

    logger.info(`    - ${group.name}: +${groupFw} frameworks, +${groupCtl} controls`);
    totalFrameworks += groupFw;
    totalControls += groupCtl;
  }

  logger.info(
    `  ✅ Regulatory supplements wired: +${totalFrameworks} frameworks, +${totalControls} controls`,
  );
}

// =============================================================================
// Africa Regional readiness path
// =============================================================================

/**
 * Adds a single cross-jurisdiction readiness path that walks customers through
 * the AU regional baseline (AU-MALABO + ECOWAS-DP + SADC-DP) plus references to
 * the major national DPAs seeded above. The path attaches to whichever framework
 * row has shortCode "AU-MALABO" as the anchor; if AU-MALABO is missing the seed
 * is a no-op.
 */
export async function seedAfricaRegionalReadinessPath() {
  const anchor: any = await db.execute(sql`
    SELECT id FROM compliance_frameworks WHERE short_code = 'AU-MALABO'
  `);
  const anchorRows = Array.isArray(anchor?.rows) ? anchor.rows : anchor;
  if (!anchorRows || anchorRows.length === 0) {
    logger.warn("  ⚠️  AU-MALABO framework not found — skipping Africa Regional readiness path");
    return;
  }
  const anchorId = anchorRows[0].id;

  // Idempotency is enforced by the unique index `readiness_paths_framework_name_uq`
  // declared on the `readinessPaths` table in `shared/schema/enterprise-platform.ts`.
  // The ON CONFLICT clause below relies on that index.
  const description =
    "Cross-jurisdictional readiness path covering the African Union regional baselines (Malabo Convention, ECOWAS Supplementary Act, SADC Model Law) and major Tier-2 national DPAs (Nigeria NDPA 2023, Kenya DPA 2019, South Africa POPIA, Ghana Act 843, Egypt Law 151/2020, Morocco 09-08, Mauritius DPA 2017, Rwanda Law 058/2021, Tanzania PDPA 2022, Uganda DPPA 2019, Ethiopia Proclamation 1321/2024). Designed for digital-asset service providers operating across multiple African jurisdictions.";

  const result: any = await db.execute(sql`
    INSERT INTO readiness_paths (
      framework_id, business_type, name, description,
      total_estimated_days, difficulty, prerequisites, is_active
    ) VALUES (
      ${anchorId}, 'other', 'African Continental Data-Protection Readiness',
      ${description}, 240, 'advanced',
      ARRAY['Documented data inventory', 'DPO appointed', 'Cross-border transfer mechanism selected']::text[],
      true
    )
    ON CONFLICT (framework_id, name) DO NOTHING
    RETURNING id
  `);
  const rowsAffected = Array.isArray(result?.rows)
    ? result.rows.length
    : Array.isArray(result)
      ? result.length
      : 0;
  if (rowsAffected > 0) {
    logger.info("  ✅ Seeded African Continental Data-Protection Readiness path");
  }
}
