import { db } from "../db";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  breachNotificationRequirements,
  complianceFrameworks,
  readinessPaths,
  playbookScenarios,
  playbookPhases,
  playbookMilestones,
  playbookActionItems,
} from "@shared/schema";

export async function seedHealthcareGovernance(): Promise<void> {
  const log = logger.child({ seed: "HealthcareGovernance" });

  try {
    const existing = await db
      .select()
      .from(breachNotificationRequirements)
      .where(eq(breachNotificationRequirements.jurisdiction, "US-HIPAA"))
      .limit(1);
    if (existing.length > 0) {
      log.info("Healthcare governance seed data already exists, skipping");
      return;
    }

    await db.insert(breachNotificationRequirements).values([
      {
        jurisdiction: "US-HIPAA",
        regulation: "HIPAA Breach Notification Rule",
        description:
          "HHS notification required within 60 days of discovery for breaches affecting 500+ individuals. For breaches under 500 individuals, annual notification to HHS by March 1 of following year.",
        authorityNotificationHours: 1440,
        individualNotificationHours: 1440,
        mediaNotificationRequired: true,
        thresholdRecords: 500,
        authorityName:
          "U.S. Department of Health and Human Services (HHS) Office for Civil Rights (OCR)",
        authorityContactUrl: "https://ocrportal.hhs.gov/ocr/breach/wizard_breach.jsf",
        regulatoryReference: "45 CFR 164.404-164.410",
        isActive: true,
      },
      {
        jurisdiction: "US-HIPAA-BA",
        regulation: "HIPAA Business Associate Breach Notification",
        description:
          "Business associates must notify covered entities of a breach without unreasonable delay and no later than 60 days after discovery. The BA must identify each individual affected.",
        authorityNotificationHours: 1440,
        individualNotificationHours: null,
        mediaNotificationRequired: false,
        thresholdRecords: 1,
        authorityName: "Covered Entity (via Business Associate Agreement)",
        authorityContactUrl: null,
        regulatoryReference: "45 CFR 164.410",
        isActive: true,
      },
      {
        jurisdiction: "US-HIPAA-STATE-CA",
        regulation: "California CMIA + HIPAA",
        description:
          "California Confidentiality of Medical Information Act requires notification within 15 business days. Operates in parallel with HIPAA 60-day requirement.",
        authorityNotificationHours: 360,
        individualNotificationHours: 360,
        mediaNotificationRequired: false,
        thresholdRecords: 1,
        authorityName: "California Attorney General + HHS OCR",
        authorityContactUrl: "https://oag.ca.gov/privacy/databreach/reporting",
        regulatoryReference: "Cal. Civ. Code 1798.29, 45 CFR 164.404",
        isActive: true,
      },
      {
        jurisdiction: "US-HIPAA-STATE-TX",
        regulation: "Texas HB 300 + HIPAA",
        description:
          "Texas Health & Safety Code requires notification within 60 days, consistent with HIPAA. Texas AG must also be notified if 250+ individuals affected.",
        authorityNotificationHours: 1440,
        individualNotificationHours: 1440,
        mediaNotificationRequired: false,
        thresholdRecords: 250,
        authorityName: "Texas Attorney General + HHS OCR",
        authorityContactUrl:
          "https://www.texasattorneygeneral.gov/consumer-protection/report-breach",
        regulatoryReference: "Tex. Health & Safety Code 181.202, 45 CFR 164.404",
        isActive: true,
      },
      {
        jurisdiction: "US-HIPAA-STATE-NY",
        regulation: "New York SHIELD Act + HIPAA",
        description:
          "New York SHIELD Act requires notification without unreasonable delay. NY AG must be notified if 500+ residents affected. Operates alongside HIPAA requirements.",
        authorityNotificationHours: 1440,
        individualNotificationHours: 720,
        mediaNotificationRequired: false,
        thresholdRecords: 500,
        authorityName: "New York Attorney General + HHS OCR",
        authorityContactUrl: "https://ag.ny.gov/internet/data-breach",
        regulatoryReference: "NY Gen. Bus. Law 899-aa, 45 CFR 164.404",
        isActive: true,
      },
    ]);
    log.info("Seeded HIPAA breach notification requirements (5 jurisdictional rules)");

    const hipaaFramework = await db
      .select()
      .from(complianceFrameworks)
      .where(eq(complianceFrameworks.shortCode, "HIPAA"))
      .limit(1);
    const frameworkId = hipaaFramework[0]?.id || 1;

    const [readinessPath] = await db
      .insert(readinessPaths)
      .values({
        frameworkId,
        businessType: "other",
        name: "HIPAA Healthcare Governance Readiness Path (Sample)",
        description:
          "Comprehensive 6-month readiness path for healthcare organizations, health-tech startups, DeSci protocols, and tokenized health data platforms seeking HIPAA compliance. Covers ePHI identification, administrative/physical/technical safeguards, business associate management, breach notification procedures, and ongoing monitoring. Sample path aligned with 45 CFR Parts 160 and 164.",
        totalEstimatedDays: 180,
        difficulty: "intermediate",
        prerequisites: [
          "Organization handles protected health information (PHI)",
          "Basic information security policies in place",
          "Designated Privacy Officer or Security Officer",
          "Inventory of systems that create, receive, maintain, or transmit ePHI",
        ],
        isActive: true,
      })
      .returning();

    const [scenario] = await db
      .insert(playbookScenarios)
      .values({
        id: "hipaa-healthcare-governance-001",
        name: "HIPAA Healthcare Governance Playbook (Sample)",
        description:
          "Step-by-step playbook for implementing HIPAA Privacy, Security, and Breach Notification Rules. Covers risk analysis, safeguard implementation, BAA management, workforce training, and audit preparation. Designed for both traditional healthcare and emerging health-data Web3 use cases.",
        companyType: "healthcare",
        userCount: 50,
        durationMonths: 6,
        targetMarkets: ["US Healthcare", "Global Health-Tech"],
        currentChallenges: [
          "hipaa-compliance",
          "ephi-protection",
          "baa-management",
          "breach-notification",
          "health-data-tokenization",
        ],
        status: "not_started",
        progressPercent: 0,
      })
      .returning();

    const phases = [
      {
        scenarioId: scenario.id,
        name: "Phase 1: ePHI Discovery & Risk Analysis",
        description:
          "Identify all electronic protected health information, map data flows, and conduct comprehensive risk analysis per 164.308(a)(1)(ii)(A).",
        order: 1,
        durationDays: 30,
        status: "not_started" as const,
      },
      {
        scenarioId: scenario.id,
        name: "Phase 2: Administrative Safeguards",
        description:
          "Implement security management process, workforce security, information access management, and contingency planning per 164.308.",
        order: 2,
        durationDays: 30,
        status: "not_started" as const,
      },
      {
        scenarioId: scenario.id,
        name: "Phase 3: Technical & Physical Safeguards",
        description:
          "Deploy access controls, audit controls, integrity controls, transmission security, facility access controls, and workstation security per 164.310-312.",
        order: 3,
        durationDays: 30,
        status: "not_started" as const,
      },
      {
        scenarioId: scenario.id,
        name: "Phase 4: BAA & Third-Party Management",
        description:
          "Execute business associate agreements, assess vendor security, implement subcontractor flow-down requirements per 164.308(b) and 164.314.",
        order: 4,
        durationDays: 30,
        status: "not_started" as const,
      },
      {
        scenarioId: scenario.id,
        name: "Phase 5: Breach Notification & Incident Response",
        description:
          "Establish breach identification procedures, notification workflows (individual, HHS, media), and incident response protocols per 164.404-410.",
        order: 5,
        durationDays: 30,
        status: "not_started" as const,
      },
      {
        scenarioId: scenario.id,
        name: "Phase 6: Ongoing Monitoring & Audit Readiness",
        description:
          "Implement continuous monitoring, periodic risk assessments, workforce training updates, and audit evidence management. Anchor evidence to Merkle tree for tamper-proof recordkeeping.",
        order: 6,
        durationDays: 30,
        status: "not_started" as const,
      },
    ];

    const insertedPhases = await db.insert(playbookPhases).values(phases).returning();

    const milestones = [
      {
        phaseId: insertedPhases[0].id,
        name: "ePHI Inventory Complete",
        description:
          "All systems creating, receiving, maintaining, or transmitting ePHI identified and documented.",
        targetDay: 15,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[0].id,
        name: "Risk Analysis Report Finalized",
        description:
          "Comprehensive risk analysis per 164.308(a)(1)(ii)(A) completed with threat/vulnerability pairs and risk ratings.",
        targetDay: 30,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[1].id,
        name: "Security Management Process Documented",
        description:
          "Policies and procedures to prevent, detect, contain, and correct security violations established.",
        targetDay: 45,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[1].id,
        name: "Workforce Training Program Launched",
        description:
          "Security awareness and training program operational for all workforce members per 164.308(a)(5).",
        targetDay: 60,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[2].id,
        name: "Access Controls Deployed",
        description:
          "Unique user identification, emergency access procedures, automatic logoff, and encryption mechanisms in place.",
        targetDay: 75,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[2].id,
        name: "Audit Controls Operational",
        description:
          "Hardware, software, and procedural mechanisms recording and examining ePHI system activity.",
        targetDay: 90,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[3].id,
        name: "BAA Inventory Complete",
        description:
          "All business associates identified, BAAs executed or in progress, with required safeguard provisions.",
        targetDay: 105,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[3].id,
        name: "Subcontractor Flow-Down Verified",
        description: "All BA subcontractors have downstream BAAs with equivalent protections.",
        targetDay: 120,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[4].id,
        name: "Breach Response Playbook Tested",
        description:
          "Breach notification workflow tested with tabletop exercise covering individual, HHS, and media notification cascades.",
        targetDay: 135,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[4].id,
        name: "Notification Templates Approved",
        description:
          "Individual, HHS OCR, and media notification templates reviewed by legal counsel and approved.",
        targetDay: 150,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[5].id,
        name: "Continuous Monitoring Active",
        description:
          "Automated monitoring of ePHI access, system activity, and security events operational.",
        targetDay: 165,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[5].id,
        name: "Evidence Anchored to Blockchain",
        description:
          "All HIPAA compliance evidence (policies, training records, risk assessments) hashed and anchored via Merkle tree for tamper-proof audit trail.",
        targetDay: 180,
        status: "not_started" as const,
      },
    ];

    await db.insert(playbookMilestones).values(milestones);

    const actionItems = [
      {
        phaseId: insertedPhases[0].id,
        title: "Map ePHI data flows across all systems",
        description:
          "Document every system, application, and interface that creates, receives, maintains, or transmits ePHI. Include cloud services, mobile devices, and any blockchain/distributed systems.",
        priority: "high" as const,
        estimatedHours: 16,
        order: 1,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[0].id,
        title: "Identify all 18 PHI identifiers in data stores",
        description:
          "Scan databases, file systems, and APIs for the 18 HIPAA identifiers: names, dates, phone numbers, geographic data, SSN, MRN, health plan numbers, etc.",
        priority: "high" as const,
        estimatedHours: 12,
        order: 2,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[0].id,
        title: "Conduct threat and vulnerability assessment",
        description:
          "Identify reasonably anticipated threats (malicious actors, natural disasters, insider threats) and vulnerabilities (unpatched systems, weak access controls) to ePHI.",
        priority: "critical" as const,
        estimatedHours: 24,
        order: 3,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[1].id,
        title: "Designate HIPAA Security Officer",
        description:
          "Formally assign security responsibility per 164.308(a)(2). Document the designation and communicate to all workforce members.",
        priority: "critical" as const,
        estimatedHours: 2,
        order: 1,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[1].id,
        title: "Develop workforce sanction policy",
        description:
          "Create and document sanctions for workforce members who fail to comply with security policies per 164.308(a)(1)(ii)(C).",
        priority: "high" as const,
        estimatedHours: 8,
        order: 2,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[1].id,
        title: "Establish contingency plan (DRP/BCP)",
        description:
          "Create data backup plan, disaster recovery plan, emergency mode operation plan, and testing/revision procedures per 164.308(a)(7).",
        priority: "high" as const,
        estimatedHours: 20,
        order: 3,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[2].id,
        title: "Implement encryption at rest and in transit",
        description:
          "Deploy AES-256 encryption for ePHI at rest and TLS 1.3 for ePHI in transit per 164.312(a)(2)(iv) and 164.312(e)(2)(ii).",
        priority: "critical" as const,
        estimatedHours: 16,
        order: 1,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[2].id,
        title: "Configure audit logging for all ePHI systems",
        description:
          "Implement SIEM or audit log infrastructure recording all access to systems containing ePHI per 164.312(b).",
        priority: "high" as const,
        estimatedHours: 12,
        order: 2,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[2].id,
        title: "Implement facility access controls",
        description:
          "Deploy physical access controls per 164.310(a)(1): badge readers, visitor logs, secure area designation, and environmental controls.",
        priority: "medium" as const,
        estimatedHours: 8,
        order: 3,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[3].id,
        title: "Inventory all business associates",
        description:
          "Compile complete list of entities that create, receive, maintain, or transmit ePHI on your behalf. Include cloud providers, clearinghouses, and analytics vendors.",
        priority: "critical" as const,
        estimatedHours: 8,
        order: 1,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[3].id,
        title: "Execute or update all BAAs",
        description:
          "Ensure every BA has a signed BAA containing required provisions: permitted uses, safeguard requirements, breach notification obligations, and termination clauses per 164.314.",
        priority: "critical" as const,
        estimatedHours: 24,
        order: 2,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[4].id,
        title: "Define breach identification criteria",
        description:
          "Document procedures for identifying a breach vs. a security incident per the four-factor risk assessment: nature/extent of PHI, unauthorized person, whether PHI was actually viewed, and extent of risk mitigation.",
        priority: "high" as const,
        estimatedHours: 8,
        order: 1,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[4].id,
        title: "Build notification cascade workflow",
        description:
          "Implement automated workflow: discovery -> 60-day clock starts -> individual notice -> HHS OCR notice (if 500+) -> media notice (if 500+ in one state) -> annual log (if under 500).",
        priority: "critical" as const,
        estimatedHours: 16,
        order: 2,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[5].id,
        title: "Schedule periodic risk reassessments",
        description:
          "Establish quarterly or bi-annual risk analysis updates per 164.308(a)(8). Document methodology and findings.",
        priority: "medium" as const,
        estimatedHours: 4,
        order: 1,
        status: "not_started" as const,
      },
      {
        phaseId: insertedPhases[5].id,
        title: "Anchor compliance evidence to Merkle tree",
        description:
          "Hash all HIPAA evidence artifacts (policies, training completions, risk assessments, BAAs) and anchor root hash to Bitcoin for tamper-proof, independently verifiable proof of compliance state.",
        priority: "medium" as const,
        estimatedHours: 4,
        order: 2,
        status: "not_started" as const,
      },
    ];

    await db.insert(playbookActionItems).values(actionItems);

    log.info(
      "Seeded HIPAA Healthcare Governance readiness path with 6 phases, 12 milestones, 15 action items",
    );
  } catch (error: any) {
    if (error.message?.includes("duplicate") || error.code === "23505") {
      log.info("Healthcare governance seed data already exists (duplicate key), skipping");
      return;
    }
    log.error("Failed to seed healthcare governance data", { error: error.message });
    throw error;
  }
}
