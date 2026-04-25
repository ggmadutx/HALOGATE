/**
 * MiCA/DORA Readiness Paths and Compliance Playbooks - Seed Data
 *
 * Creates:
 * - 3 Readiness Paths for MiCA/DORA compliance preparation
 * - 3 Compliance Playbooks for incident management operations
 *
 * All sample data is labeled with (Sample) for authenticity compliance.
 * Uses existing database tables: readiness_paths, playbook_scenarios, playbook_phases,
 * playbook_milestones, playbook_action_items
 */

import { db } from "../db";
import {
  readinessPaths,
  playbookScenarios,
  playbookPhases,
  playbookMilestones,
  playbookActionItems,
  complianceFrameworks,
  type InsertReadinessPath,
  type InsertPlaybookScenario,
  type InsertPlaybookPhase,
  type InsertPlaybookMilestone,
  type InsertPlaybookActionItem,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

// ============================================
// 1. READINESS PATHS DATA
// ============================================

const micaAuthorizationPath: InsertReadinessPath = {
  frameworkId: 1, // Will be dynamically set from MiCA framework
  businessType: "crypto_exchange",
  name: "MiCA Authorization Readiness Path (Sample)",
  description:
    "Comprehensive readiness path for crypto-asset service providers (CASPs) seeking MiCA authorization. Covers all regulatory requirements from initial assessment through authorization application and ongoing compliance. This sample path includes typical milestones and steps based on MiCA Article 59-68 requirements.",
  totalEstimatedDays: 180,
  difficulty: "advanced",
  prerequisites: [
    "Existing business operations in EU",
    "Legal entity established",
    "Adequate capital reserves",
    "Compliance team in place",
  ],
  isActive: true,
};

const doraResiliencePath: InsertReadinessPath = {
  frameworkId: 2, // Will be dynamically set from DORA framework
  businessType: "crypto_exchange",
  name: "DORA ICT Risk Management Readiness Path (Sample)",
  description:
    "Digital Operational Resilience Act (DORA) readiness path for financial entities and crypto-asset service providers. Focuses on ICT risk management framework, incident reporting, digital resilience testing, and third-party risk management. Sample milestones aligned with DORA Articles 5-16.",
  totalEstimatedDays: 120,
  difficulty: "advanced",
  prerequisites: [
    "ICT risk management policy exists",
    "Asset inventory documented",
    "Incident response team designated",
  ],
  isActive: true,
};

const combinedIncidentPath: InsertReadinessPath = {
  frameworkId: 1, // Will reference combined MiCA/DORA framework
  businessType: "crypto_exchange",
  name: "MiCA/DORA Incident Response Readiness Path (Sample)",
  description:
    "Integrated readiness path combining MiCA operational resilience requirements with DORA incident management obligations. Designed for organizations that must comply with both regulations simultaneously. Sample path covers incident detection, classification, NCA notification, and post-incident review processes.",
  totalEstimatedDays: 90,
  difficulty: "intermediate",
  prerequisites: [
    "MiCA authorization in progress or granted",
    "DORA compliance program initiated",
    "Incident response policy approved",
  ],
  isActive: true,
};

// ============================================
// 2. PLAYBOOK SCENARIOS DATA (using existing tables)
// ============================================

const generateId = () => `mica-dora-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const majorIncidentScenario: InsertPlaybookScenario = {
  id: "mica-dora-major-ict-incident-001",
  name: "Major ICT Incident Response Playbook (Sample)",
  description:
    "Step-by-step playbook for responding to major ICT-related incidents under DORA classification. Covers detection, triage, containment, NCA notification, resolution, and post-incident review phases. Sample playbook aligned with DORA Article 17-18 requirements.",
  companyType: "crypto_exchange",
  userCount: 50,
  durationMonths: 1,
  targetMarkets: ["EU", "EEA"],
  currentChallenges: ["incident-response", "dora-compliance", "nca-notification"],
  status: "not_started",
  progressPercent: 0,
};

const ncaNotificationScenario: InsertPlaybookScenario = {
  id: "mica-dora-nca-notification-001",
  name: "NCA Notification Playbook (Sample)",
  description:
    "Comprehensive playbook for notifying National Competent Authorities of ICT-related incidents per DORA Article 19 requirements. Covers initial notification (within 4 hours), intermediate reports, and final reports. Sample procedures for EU-wide NCA engagement.",
  companyType: "crypto_exchange",
  userCount: 50,
  durationMonths: 1,
  targetMarkets: ["EU", "EEA"],
  currentChallenges: ["regulatory-notification", "dora-article-19", "nca-engagement"],
  status: "not_started",
  progressPercent: 0,
};

const liaisonEngagementScenario: InsertPlaybookScenario = {
  id: "mica-dora-liaison-engagement-001",
  name: "Regulatory Liaison Engagement Playbook (Sample)",
  description:
    "Playbook for establishing and maintaining effective relationships with National Competent Authorities. Covers pre-engagement preparation, communication protocols, information requests, and ongoing liaison management. Sample engagement framework for MiCA/DORA compliance.",
  companyType: "crypto_exchange",
  userCount: 50,
  durationMonths: 3,
  targetMarkets: ["EU", "EEA"],
  currentChallenges: ["regulatory-liaison", "nca-relationship", "communication-protocols"],
  status: "not_started",
  progressPercent: 0,
};

// Phases for Major ICT Incident Playbook
const majorIncidentPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "mica-dora-major-ict-incident-001",
    name: "Detection & Triage",
    codename: "DETECT",
    description: "Initial incident detection, team activation, and severity assessment phase.",
    focus: "Early detection and proper classification",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-major-ict-incident-001",
    name: "Containment & Classification",
    codename: "CONTAIN",
    description: "Contain the incident and classify per DORA framework (Major/Significant/Minor).",
    focus: "Prevent spread and determine notification requirements",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-major-ict-incident-001",
    name: "NCA Notification",
    codename: "NOTIFY",
    description: "Prepare and submit required notifications to National Competent Authorities.",
    focus: "Regulatory compliance within 4-hour deadline for major incidents",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-major-ict-incident-001",
    name: "Resolution & Recovery",
    codename: "RESOLVE",
    description:
      "Investigate root cause, remediate vulnerabilities, and restore normal operations.",
    focus: "Full resolution with enhanced controls",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-major-ict-incident-001",
    name: "Post-Incident Review",
    codename: "REVIEW",
    description: "Complete lessons learned, submit final NCA report, and implement improvements.",
    focus: "Continuous improvement and regulatory closure",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// Phases for NCA Notification Playbook
const ncaNotificationPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "mica-dora-nca-notification-001",
    name: "NCA Identification",
    codename: "IDENTIFY",
    description:
      "Identify relevant National Competent Authority(ies) based on authorization jurisdiction.",
    focus: "Correct authority identification",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-nca-notification-001",
    name: "Initial Notification",
    codename: "INITIAL",
    description: "Prepare and submit initial notification within 4 hours for major incidents.",
    focus: "Timely compliance with DORA Article 19",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-nca-notification-001",
    name: "Intermediate Reporting",
    codename: "INTERIM",
    description: "Prepare intermediate status reports as investigation progresses.",
    focus: "Ongoing regulatory communication",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-nca-notification-001",
    name: "Final Report",
    codename: "FINAL",
    description: "Complete comprehensive final report within one month of incident resolution.",
    focus: "Complete regulatory closure",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
];

// Phases for Liaison Engagement Playbook
const liaisonEngagementPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "mica-dora-liaison-engagement-001",
    name: "Contact Point Setup",
    codename: "CONTACTS",
    description: "Establish and register designated NCA contact points within your organization.",
    focus: "Clear communication channels",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-liaison-engagement-001",
    name: "Communication Protocols",
    codename: "PROTOCOLS",
    description: "Research and document NCA communication preferences and protocols.",
    focus: "Effective regulatory engagement",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-liaison-engagement-001",
    name: "Information Request Management",
    codename: "REQUESTS",
    description: "Process and respond to NCA information requests efficiently.",
    focus: "Timely and complete responses",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "mica-dora-liaison-engagement-001",
    name: "Ongoing Relationship Management",
    codename: "ONGOING",
    description: "Maintain proactive, constructive relationship with NCAs.",
    focus: "Long-term regulatory trust",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
];

// Milestones for Major ICT Incident (Phase 1 - Detection & Triage)
const generateMajorIncidentMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Detection & Triage
      {
        phaseId,
        name: "Confirm Incident Detection",
        description:
          "Validate incident detection source, capture initial indicators, and activate incident response team.",
        expectedOutcome: "Incident confirmed and response team mobilized",
        linkedFeature: "/mica-dora-incidents",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Incident Command",
        description:
          "Designate Incident Commander, establish command structure, and begin timeline documentation.",
        expectedOutcome: "Clear command structure with accountability",
        linkedFeature: "/incident-command",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Initial Scope Assessment",
        description:
          "Assess initial scope of affected systems, services, and potential impact on clients/assets.",
        expectedOutcome: "Preliminary impact assessment completed",
        linkedFeature: "/mica-dora-incidents",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // Containment & Classification
      {
        phaseId,
        name: "Execute Containment Measures",
        description:
          "Isolate affected systems, preserve forensic evidence, and prevent incident expansion.",
        expectedOutcome: "Incident contained with evidence preserved",
        linkedFeature: "/incident-command",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Apply DORA Classification",
        description:
          "Classify incident as Major, Significant, or Minor per DORA Article 18 criteria.",
        expectedOutcome: "Formal classification with notification requirements identified",
        linkedFeature: "/mica-dora-incidents",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      // NCA Notification
      {
        phaseId,
        name: "Prepare Initial Notification",
        description:
          "Complete DORA notification template with available information within 4-hour deadline.",
        expectedOutcome: "Notification document ready for submission",
        linkedFeature: "/mica-dora-incidents",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit to NCA Portal",
        description:
          "Submit notification through designated NCA channel and obtain acknowledgment receipt.",
        expectedOutcome: "Confirmed submission with reference number",
        linkedFeature: "/regulator-submissions",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    4: [
      // Resolution & Recovery
      {
        phaseId,
        name: "Root Cause Investigation",
        description:
          "Conduct thorough investigation to identify root cause, attack vectors, and full scope.",
        expectedOutcome: "Confirmed root cause with documented findings",
        linkedFeature: "/mica-dora-incidents",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Remediation",
        description:
          "Execute remediation plan, patch vulnerabilities, and restore systems from verified backups.",
        expectedOutcome: "Systems restored with enhanced controls",
        linkedFeature: "/incident-command",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      // Post-Incident Review
      {
        phaseId,
        name: "Submit Final NCA Report",
        description:
          "Prepare comprehensive final report including root cause, timeline, and preventive measures.",
        expectedOutcome: "Final report submitted within one month deadline",
        linkedFeature: "/mica-dora-incidents",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Conduct Post-Incident Review",
        description:
          "Facilitate lessons learned session, document findings, and create improvement action items.",
        expectedOutcome: "Lessons documented with assigned improvements",
        linkedFeature: "/audit-findings",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };

  return milestonesByPhase[phaseIndex] || [];
};

// Action items for milestones
const generateActionItems = (
  milestoneId: string,
  milestoneIndex: number,
): Omit<InsertPlaybookActionItem, "id">[] => {
  const baseItems: Omit<InsertPlaybookActionItem, "id">[] = [
    {
      milestoneId,
      title: "Review and verify completion criteria",
      description: "Ensure all milestone requirements are understood and prerequisites are met.",
      instructions:
        "Review milestone description and expected outcomes. Verify that all necessary resources and access are available.",
      priority: "high",
      estimatedHours: 1,
      orderIndex: 1,
      status: "not_started",
    },
    {
      milestoneId,
      title: "Document actions and decisions",
      description: "Maintain detailed documentation of all actions taken with timestamps.",
      instructions:
        "Use the incident timeline feature to log all activities. Include who, what, when, and why for each action.",
      priority: "high",
      estimatedHours: 1,
      orderIndex: 2,
      status: "not_started",
    },
    {
      milestoneId,
      title: "Verify and sign-off completion",
      description: "Confirm milestone completion with appropriate stakeholder sign-off.",
      instructions:
        "Review all deliverables against expected outcomes. Obtain sign-off from designated authority.",
      priority: "medium",
      estimatedHours: 1,
      orderIndex: 3,
      status: "not_started",
    },
  ];

  return baseItems;
};

// ============================================
// 3. SEED FUNCTION
// ============================================

export async function seedMicaDoraReadinessPaths(): Promise<void> {
  logger.info("[Seed] Starting MiCA/DORA Readiness Paths and Playbooks seeding...");

  try {
    // Get or create framework IDs
    let micaFrameworkId = 1;
    let doraFrameworkId = 2;

    const existingMica = await db.query.complianceFrameworks.findFirst({
      where: eq(complianceFrameworks.shortCode, "MICA"),
    });
    if (existingMica) {
      micaFrameworkId = existingMica.id;
    } else {
      const [newMica] = await db
        .insert(complianceFrameworks)
        .values({
          name: "Markets in Crypto-Assets Regulation",
          shortCode: "MICA",
          category: "blockchain",
          description:
            "EU regulation establishing a comprehensive framework for crypto-assets, issuers, and service providers.",
          jurisdiction: "European Union",
          blockchainRelevant: true,
          estimatedMonths: 12,
          controlCount: 85,
          isActive: true,
        })
        .returning();
      micaFrameworkId = newMica.id;
    }

    const existingDora = await db.query.complianceFrameworks.findFirst({
      where: eq(complianceFrameworks.shortCode, "DORA"),
    });
    if (existingDora) {
      doraFrameworkId = existingDora.id;
    } else {
      const [newDora] = await db
        .insert(complianceFrameworks)
        .values({
          name: "Digital Operational Resilience Act",
          shortCode: "DORA",
          category: "operational",
          description:
            "EU regulation on digital operational resilience for the financial sector, covering ICT risk management and incident reporting.",
          jurisdiction: "European Union",
          blockchainRelevant: true,
          estimatedMonths: 9,
          controlCount: 64,
          isActive: true,
        })
        .returning();
      doraFrameworkId = newDora.id;
    }

    logger.info(`[Seed] Using framework IDs - MiCA: ${micaFrameworkId}, DORA: ${doraFrameworkId}`);

    // ============================================
    // SEED READINESS PATHS
    // ============================================
    const pathsData = [
      { ...micaAuthorizationPath, frameworkId: micaFrameworkId },
      { ...doraResiliencePath, frameworkId: doraFrameworkId },
      { ...combinedIncidentPath, frameworkId: micaFrameworkId },
    ];

    for (const pathData of pathsData) {
      const existingPath = await db.query.readinessPaths.findFirst({
        where: eq(readinessPaths.name, pathData.name),
      });

      if (existingPath) {
        logger.info(`[Seed] Readiness path "${pathData.name}" already exists, skipping...`);
        continue;
      }

      const [insertedPath] = await db.insert(readinessPaths).values(pathData).returning();
      logger.info(`[Seed] Created readiness path: ${pathData.name} (ID: ${insertedPath.id})`);
    }

    // ============================================
    // SEED PLAYBOOK SCENARIOS
    // ============================================
    const scenariosData = [
      { scenario: majorIncidentScenario, phases: majorIncidentPhases },
      { scenario: ncaNotificationScenario, phases: ncaNotificationPhases },
      { scenario: liaisonEngagementScenario, phases: liaisonEngagementPhases },
    ];

    for (const { scenario, phases } of scenariosData) {
      // Check if scenario exists
      const existingScenario = await db.query.playbookScenarios.findFirst({
        where: eq(playbookScenarios.id, scenario.id),
      });

      if (existingScenario) {
        logger.info(`[Seed] Playbook scenario "${scenario.name}" already exists, skipping...`);
        continue;
      }

      // Insert scenario
      await db.insert(playbookScenarios).values(scenario);
      logger.info(`[Seed] Created playbook scenario: ${scenario.name} (ID: ${scenario.id})`);

      // Insert phases for this scenario
      let phaseIndex = 0;
      for (const phaseTemplate of phases) {
        phaseIndex++;
        const phaseId = `${scenario.id}-phase-${phaseIndex}`;

        await db.insert(playbookPhases).values({
          id: phaseId,
          ...phaseTemplate,
        });

        // Insert milestones for major incident playbook phases
        if (scenario.id === "mica-dora-major-ict-incident-001") {
          const milestones = generateMajorIncidentMilestones(phaseId, phaseIndex);
          let milestoneIdx = 0;
          for (const milestoneTemplate of milestones) {
            milestoneIdx++;
            const milestoneId = `${phaseId}-milestone-${milestoneIdx}`;

            await db.insert(playbookMilestones).values({
              id: milestoneId,
              ...milestoneTemplate,
            });

            // Insert action items for each milestone
            const actionItems = generateActionItems(milestoneId, milestoneIdx);
            for (const actionItem of actionItems) {
              await db.insert(playbookActionItems).values({
                id: `${milestoneId}-action-${actionItem.orderIndex}`,
                ...actionItem,
              });
            }
          }
        }
      }
    }

    logger.info("[Seed] MiCA/DORA Readiness Paths seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding MiCA/DORA Readiness Paths:", error);
    throw error;
  }
}
