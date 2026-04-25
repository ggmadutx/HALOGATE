/**
 * MiCA/DORA Incident Enhancement Tables - Seed Data
 *
 * Seeds the following tables:
 * - incidentTemplates: Pre-configured incident response templates
 * - incidentJurisdictions: Cross-border jurisdiction mappings
 * - incidentExecutiveImpacts: Executive accountability links
 * - incidentWorkflowLinks: Workflow template connections
 * - mockDrillRuns: Mock drill exercise tracking
 * - incidentLiaisonEngagements: Regulatory liaison engagement records
 */

import { db } from "../db";
import {
  incidentTemplates,
  incidentJurisdictions,
  incidentExecutiveImpacts,
  incidentWorkflowLinks,
  mockDrillRuns,
  incidentLiaisonEngagements,
  micaDoraIncidents,
  type InsertIncidentTemplate,
  type InsertIncidentJurisdiction,
  type InsertIncidentExecutiveImpact,
  type InsertIncidentWorkflowLink,
  type InsertMockDrillRun,
  type InsertIncidentLiaisonEngagement,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

// ============================================
// 1. INCIDENT TEMPLATES
// ============================================
const incidentTemplateData: InsertIncidentTemplate[] = [
  {
    name: "Critical System Outage",
    classification: "major",
    defaultSeverity: "critical",
    description:
      "Template for major ICT-related incidents involving critical system outages affecting core services.",
    defaultFields: {
      titlePrefix: "[CRITICAL OUTAGE]",
      descriptionTemplate:
        "A critical system outage has been detected affecting core infrastructure. Immediate response required per DORA Article 17 major incident protocols.",
      suggestedActions: [
        "Activate incident response team immediately",
        "Begin NCA notification within 4 hours (DORA requirement)",
        "Isolate affected systems",
        "Enable backup systems and failover",
        "Document all response actions with timestamps",
        "Prepare initial assessment report for NCA submission",
      ],
      slaHours: 4,
      ncaNotificationRequired: true,
      impactCategories: ["availability", "operations", "customer_services"],
    },
    isActive: true,
  },
  {
    name: "Data Breach Detection",
    classification: "major",
    defaultSeverity: "high",
    description:
      "Template for major ICT-related incidents involving unauthorized data access or exfiltration.",
    defaultFields: {
      titlePrefix: "[DATA BREACH]",
      descriptionTemplate:
        "Unauthorized access to sensitive data has been detected. This incident requires immediate containment and regulatory notification assessment.",
      suggestedActions: [
        "Contain the breach - isolate affected systems",
        "Preserve forensic evidence",
        "Identify scope of affected data subjects",
        "Assess GDPR Article 33 notification requirements (72 hours)",
        "Assess DORA NCA notification requirements (24 hours for major)",
        "Engage legal counsel for regulatory strategy",
        "Prepare data subject notification if required",
      ],
      slaHours: 24,
      ncaNotificationRequired: true,
      gdprNotificationRequired: true,
      impactCategories: ["confidentiality", "data_protection", "regulatory"],
    },
    isActive: true,
  },
  {
    name: "AML Alert Escalation",
    classification: "significant",
    defaultSeverity: "high",
    description:
      "Template for significant cyber threat incidents related to AML/CFT compliance alerts requiring escalation.",
    defaultFields: {
      titlePrefix: "[AML ESCALATION]",
      descriptionTemplate:
        "A significant AML/CFT alert has been triggered requiring compliance escalation. Assessment of transaction patterns and potential suspicious activity reporting required.",
      suggestedActions: [
        "Review transaction patterns triggering the alert",
        "Assess whether STR/SAR filing is required",
        "Document customer due diligence findings",
        "Escalate to MLRO within 4 hours",
        "Consider Travel Rule implications for cross-border transactions",
        "Prepare evidence package for potential regulatory inquiry",
      ],
      slaHours: 4,
      ncaNotificationRequired: false,
      mlroEscalationRequired: true,
      impactCategories: ["aml_cft", "regulatory", "reputational"],
    },
    isActive: true,
  },
  {
    name: "Smart Contract Vulnerability",
    classification: "major",
    defaultSeverity: "medium",
    description:
      "Template for major ICT-related incidents involving smart contract vulnerabilities or exploits.",
    defaultFields: {
      titlePrefix: "[SMART CONTRACT]",
      descriptionTemplate:
        "A vulnerability has been identified in a deployed smart contract. Assessment of potential exploitation and client asset exposure required.",
      suggestedActions: [
        "Pause affected contract functions if possible",
        "Assess on-chain exposure and at-risk funds",
        "Review recent transactions for exploitation attempts",
        "Engage security auditors for vulnerability assessment",
        "Prepare client communication if assets at risk",
        "Document chain analysis and wallet tracing",
      ],
      slaHours: 8,
      ncaNotificationRequired: true,
      chainAnalysisRequired: true,
      impactCategories: ["smart_contracts", "client_assets", "technical"],
    },
    isActive: true,
  },
  {
    name: "Third-Party Service Disruption",
    classification: "major",
    defaultSeverity: "medium",
    description:
      "Template for major ICT-related incidents involving critical third-party or ICT service provider disruptions.",
    defaultFields: {
      titlePrefix: "[THIRD-PARTY DISRUPTION]",
      descriptionTemplate:
        "A critical ICT third-party service provider has experienced a disruption affecting our services. DORA Article 28 concentration risk assessment required.",
      suggestedActions: [
        "Confirm scope of third-party disruption",
        "Activate backup providers if available",
        "Assess service level agreement implications",
        "Notify affected business units",
        "Document concentration risk exposure",
        "Review ICT third-party register for alternatives",
      ],
      slaHours: 8,
      ncaNotificationRequired: true,
      thirdPartyAssessmentRequired: true,
      impactCategories: ["third_party_risk", "operations", "concentration_risk"],
    },
    isActive: true,
  },
  {
    name: "Regulatory Audit Finding",
    classification: "significant",
    defaultSeverity: "low",
    description:
      "Template for significant incidents arising from regulatory audit findings requiring remediation.",
    defaultFields: {
      titlePrefix: "[AUDIT FINDING]",
      descriptionTemplate:
        "A significant finding has been identified during regulatory audit or examination. Remediation planning and response coordination required.",
      suggestedActions: [
        "Review audit finding documentation",
        "Assign remediation ownership",
        "Develop remediation action plan with timeline",
        "Schedule follow-up with regulatory examiner",
        "Update control documentation",
        "Prepare management response for audit report",
      ],
      slaHours: 72,
      ncaNotificationRequired: false,
      remediationPlanRequired: true,
      impactCategories: ["compliance", "governance", "controls"],
    },
    isActive: true,
  },
];

// ============================================
// 2. SAMPLE JURISDICTIONS
// ============================================
const jurisdictionData = [
  { code: "DE", name: "Germany", ncaName: "BaFin" },
  { code: "FR", name: "France", ncaName: "AMF" },
  { code: "UK", name: "United Kingdom", ncaName: "FCA" },
  { code: "NL", name: "Netherlands", ncaName: "AFM" },
];

// ============================================
// 3. SAMPLE EXECUTIVE IMPACTS
// ============================================
const executiveData = [
  { name: "Chief Information Security Officer", role: "CISO", level: "primary" as const },
  { name: "Chief Executive Officer", role: "CEO", level: "informed" as const },
  { name: "Data Protection Officer", role: "DPO", level: "secondary" as const },
];

// ============================================
// 4. SAMPLE WORKFLOW LINKS
// ============================================
const workflowLinkData = [
  { templateId: "wf-breach-detection-triage", templateName: "Breach Detection and Triage" },
  { templateId: "wf-breach-investigation", templateName: "Breach Investigation" },
  { templateId: "wf-breach-notification", templateName: "Breach Notification" },
];

// ============================================
// 5. SAMPLE MOCK DRILL
// ============================================
const mockDrillData: InsertMockDrillRun = {
  name: "Q4 2024 Major ICT Incident Response Drill",
  scenarioType: "ransomware_attack",
  completedAt: new Date("2024-12-15T16:30:00Z"),
  participantCount: 12,
  incidentsCreated: 3,
  status: "completed",
};

// ============================================
// 6. SAMPLE LIAISON ENGAGEMENTS
// ============================================
const liaisonEngagementData = [
  {
    liaisonType: "call" as const,
    regulatorName: "BaFin",
    notes:
      "Initial notification call for INC-2025-001. Confirmed receipt and assigned case reference DE-2025-ICT-0042.",
    status: "completed",
  },
  {
    liaisonType: "meeting" as const,
    regulatorName: "AMF",
    notes:
      "Scheduled follow-up meeting to discuss cross-border incident impact assessment and coordination with other NCAs.",
    status: "scheduled",
  },
  {
    liaisonType: "submission" as const,
    regulatorName: "FCA",
    notes: "Submitted intermediate incident report per DORA Article 17(3) requirements.",
    status: "completed",
  },
];

// ============================================
// MAIN SEED FUNCTION
// ============================================
export async function seedMicaDoraEnhancements(): Promise<{
  templates: { seeded: number; skipped: number };
  jurisdictions: { seeded: number; skipped: number };
  executives: { seeded: number; skipped: number };
  workflows: { seeded: number; skipped: number };
  drills: { seeded: number; skipped: number };
  liaisons: { seeded: number; skipped: number };
}> {
  logger.info("[Seed] Starting MiCA/DORA enhancement tables seeding...");

  const results = {
    templates: { seeded: 0, skipped: 0 },
    jurisdictions: { seeded: 0, skipped: 0 },
    executives: { seeded: 0, skipped: 0 },
    workflows: { seeded: 0, skipped: 0 },
    drills: { seeded: 0, skipped: 0 },
    liaisons: { seeded: 0, skipped: 0 },
  };

  // 1. Seed Incident Templates
  logger.info("[Seed] Seeding incident templates...");
  for (const template of incidentTemplateData) {
    try {
      const existing = await db.query.incidentTemplates.findFirst({
        where: (t, { eq }) => eq(t.name, template.name),
      });

      if (existing) {
        logger.info(`[Seed] Template already exists: ${template.name}`);
        results.templates.skipped++;
        continue;
      }

      await db.insert(incidentTemplates).values(template);
      logger.info(`[Seed] Created template: ${template.name}`);
      results.templates.seeded++;
    } catch (error) {
      logger.error(`[Seed] Failed to seed template: ${template.name}`, error);
    }
  }

  // 2. Seed Mock Drill Run
  logger.info("[Seed] Seeding mock drill run...");
  try {
    const existingDrill = await db.query.mockDrillRuns.findFirst({
      where: (d, { eq }) => eq(d.name, mockDrillData.name),
    });

    if (existingDrill) {
      logger.info(`[Seed] Mock drill already exists: ${mockDrillData.name}`);
      results.drills.skipped++;
    } else {
      await db.insert(mockDrillRuns).values(mockDrillData);
      logger.info(`[Seed] Created mock drill: ${mockDrillData.name}`);
      results.drills.seeded++;
    }
  } catch (error) {
    logger.error(`[Seed] Failed to seed mock drill: ${mockDrillData.name}`, error);
  }

  // 3. Seed Jurisdictions, Executive Impacts, Workflow Links, and Liaison Engagements
  // These require existing incidents, so we look up incidents by incidentNumber
  const incidentNumbers = ["INC-2025-001", "INC-2025-002", "INC-2025-003"];
  const existingIncidents: { id: string; incidentNumber: string }[] = [];

  for (const incidentNumber of incidentNumbers) {
    try {
      const incident = await db.query.micaDoraIncidents.findFirst({
        where: (i, { eq }) => eq(i.incidentNumber, incidentNumber),
        columns: { id: true, incidentNumber: true },
      });
      if (incident) {
        existingIncidents.push({ id: incident.id, incidentNumber: incident.incidentNumber });
      }
    } catch (error) {
      logger.info(`[Seed] Incident not found: ${incidentNumber}`);
    }
  }

  if (existingIncidents.length === 0) {
    logger.info(
      "[Seed] No existing incidents found. Skipping jurisdiction, executive, workflow, and liaison seeding.",
    );
    logger.info("[Seed] Run the micaDoraIncidentsSeed first to create base incidents.");
  } else {
    logger.info(
      `[Seed] Found ${existingIncidents.length} existing incidents for enhancement seeding.`,
    );

    // Seed Jurisdictions for first 2 incidents
    logger.info("[Seed] Seeding incident jurisdictions...");
    for (let i = 0; i < Math.min(2, existingIncidents.length); i++) {
      const incident = existingIncidents[i];
      for (const jurisdiction of jurisdictionData) {
        try {
          const existing = await db.query.incidentJurisdictions.findFirst({
            where: (j, { and, eq }) =>
              and(eq(j.incidentId, incident.id), eq(j.jurisdictionCode, jurisdiction.code)),
          });

          if (existing) {
            results.jurisdictions.skipped++;
            continue;
          }

          const jurisdictionRecord: InsertIncidentJurisdiction = {
            incidentId: incident.id,
            jurisdictionCode: jurisdiction.code,
            jurisdictionName: jurisdiction.name,
            notificationRequired: true,
            ncaName: jurisdiction.ncaName,
          };

          await db.insert(incidentJurisdictions).values(jurisdictionRecord);
          logger.info(
            `[Seed] Added jurisdiction ${jurisdiction.code} to ${incident.incidentNumber}`,
          );
          results.jurisdictions.seeded++;
        } catch (error) {
          logger.error(`[Seed] Failed to seed jurisdiction for ${incident.incidentNumber}:`, error);
        }
      }
    }

    // Seed Executive Impacts for first 3 incidents
    logger.info("[Seed] Seeding executive impacts...");
    for (let i = 0; i < Math.min(3, existingIncidents.length); i++) {
      const incident = existingIncidents[i];
      for (const executive of executiveData) {
        try {
          const existing = await db.query.incidentExecutiveImpacts.findFirst({
            where: (e, { and, eq }) =>
              and(eq(e.incidentId, incident.id), eq(e.role, executive.role)),
          });

          if (existing) {
            results.executives.skipped++;
            continue;
          }

          const impactRecord: InsertIncidentExecutiveImpact = {
            incidentId: incident.id,
            executiveName: executive.name,
            role: executive.role,
            accountabilityLevel: executive.level,
          };

          await db.insert(incidentExecutiveImpacts).values(impactRecord);
          logger.info(`[Seed] Added ${executive.role} to ${incident.incidentNumber}`);
          results.executives.seeded++;
        } catch (error) {
          logger.error(`[Seed] Failed to seed executive for ${incident.incidentNumber}:`, error);
        }
      }
    }

    // Seed Workflow Links for first 3 incidents
    logger.info("[Seed] Seeding workflow links...");
    for (let i = 0; i < Math.min(3, existingIncidents.length); i++) {
      const incident = existingIncidents[i];
      const workflow = workflowLinkData[i % workflowLinkData.length];
      try {
        const existing = await db.query.incidentWorkflowLinks.findFirst({
          where: (w, { and, eq }) =>
            and(eq(w.incidentId, incident.id), eq(w.workflowTemplateId, workflow.templateId)),
        });

        if (existing) {
          results.workflows.skipped++;
          continue;
        }

        const workflowRecord: InsertIncidentWorkflowLink = {
          incidentId: incident.id,
          workflowTemplateId: workflow.templateId,
          workflowTemplateName: workflow.templateName,
          status: i === 0 ? "completed" : i === 1 ? "running" : "pending",
          launchedAt: new Date(),
          completedAt: i === 0 ? new Date() : null,
        };

        await db.insert(incidentWorkflowLinks).values(workflowRecord);
        logger.info(
          `[Seed] Linked workflow ${workflow.templateName} to ${incident.incidentNumber}`,
        );
        results.workflows.seeded++;
      } catch (error) {
        logger.error(`[Seed] Failed to seed workflow for ${incident.incidentNumber}:`, error);
      }
    }

    // Seed Liaison Engagements for first 3 incidents
    logger.info("[Seed] Seeding liaison engagements...");
    for (let i = 0; i < Math.min(3, existingIncidents.length); i++) {
      const incident = existingIncidents[i];
      const liaison = liaisonEngagementData[i];
      try {
        const existing = await db.query.incidentLiaisonEngagements.findFirst({
          where: (l, { and, eq }) =>
            and(eq(l.incidentId, incident.id), eq(l.regulatorName, liaison.regulatorName)),
        });

        if (existing) {
          results.liaisons.skipped++;
          continue;
        }

        const scheduledDate = new Date();
        scheduledDate.setDate(scheduledDate.getDate() + (liaison.status === "scheduled" ? 7 : -3));

        const liaisonRecord: InsertIncidentLiaisonEngagement = {
          incidentId: incident.id,
          liaisonType: liaison.liaisonType,
          regulatorName: liaison.regulatorName,
          scheduledAt: scheduledDate,
          completedAt: liaison.status === "completed" ? new Date() : null,
          notes: liaison.notes,
          status: liaison.status,
        };

        await db.insert(incidentLiaisonEngagements).values(liaisonRecord);
        logger.info(
          `[Seed] Added ${liaison.liaisonType} engagement with ${liaison.regulatorName} to ${incident.incidentNumber}`,
        );
        results.liaisons.seeded++;
      } catch (error) {
        logger.error(`[Seed] Failed to seed liaison for ${incident.incidentNumber}:`, error);
      }
    }
  }

  logger.info("[Seed] MiCA/DORA enhancement tables seeding complete.");
  logger.info(
    `[Seed] Templates: seeded=${results.templates.seeded}, skipped=${results.templates.skipped}`,
  );
  logger.info(
    `[Seed] Jurisdictions: seeded=${results.jurisdictions.seeded}, skipped=${results.jurisdictions.skipped}`,
  );
  logger.info(
    `[Seed] Executives: seeded=${results.executives.seeded}, skipped=${results.executives.skipped}`,
  );
  logger.info(
    `[Seed] Workflows: seeded=${results.workflows.seeded}, skipped=${results.workflows.skipped}`,
  );
  logger.info(`[Seed] Drills: seeded=${results.drills.seeded}, skipped=${results.drills.skipped}`);
  logger.info(
    `[Seed] Liaisons: seeded=${results.liaisons.seeded}, skipped=${results.liaisons.skipped}`,
  );

  return results;
}
