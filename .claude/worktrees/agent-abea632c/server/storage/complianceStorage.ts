import { db } from "../db";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { crossPortalEventService } from "../services/crossPortalEventService";
import { logger } from "../logger";
import {
  aiAssessments,
  aiConversations,
  aiMessages,
  aiRiskAssessments,
  aiSystems,
  biasTests,
  breachIncidents,
  breachNotificationRequirements,
  breachNotifications,
  certifications,
  remediationPlans,
  remediationTasks,
  cmsBannerConfigurations,
  cmsConsentPolicies,
  cmsConsentRecords,
  cmsCookieCategories,
  complianceChecklistItems,
  complianceScores,
  complianceWorkbookProgress,
  consentActivityLog,
  consentIntegrations,
  consentPreferences,
  consentRecords,
  cookieConsents,
  cookieScans,
  dashboardExports,
  dashboardMetrics,
  dataFlowConnections,
  dataProcessingAgreements,
  destructionCertificates,
  diagrams,
  enterpriseControls,
  generatedControls,
  incidents,
  integrations,
  lawEnforcementRequests,
  legalBasisJustifications,
  legitimateInterestAssessments,
  moduleDataProcessingAgreements,
  moduleVendorAssessments,
  moduleVendors,
  notifications,
  playbookActionItems,
  playbookChangeLogs,
  playbookMilestones,
  playbookPhases,
  playbookScenarios,
  policies,
  pricingInquiries,
  regulationAnalyses,
  regulatoryCrossReferences,
  regulatoryHierarchy,
  reports,
  smartContractAudits,
  trainingDatasets,
  users,
  vendorRegistry,
  type AiAssessment,
  type AiConversation,
  type AiMessage,
  type AiRiskAssessment,
  type AiSystem,
  type BiasTest,
  type BreachIncident,
  type BreachNotificationRequirement,
  type CmsBannerConfiguration,
  type CmsConsentPolicy,
  type CmsConsentRecord,
  type CmsCookieCategory,
  type ComplianceChecklistItem,
  type ComplianceScore,
  type ComplianceWorkbookProgress,
  type ConsentActivityLog,
  type ConsentIntegration,
  type ConsentPreference,
  type ConsentRecord,
  type CookieScan,
  type DashboardExport,
  type DashboardMetric,
  type DestructionCertificate,
  type EnterpriseControl,
  type GeneratedControl,
  type Incident,
  type InsertAiAssessment,
  type InsertAiConversation,
  type InsertAiMessage,
  type InsertAiRiskAssessment,
  type InsertAiSystem,
  type InsertBiasTest,
  type InsertBreachIncident,
  type InsertCmsBannerConfiguration,
  type InsertCmsConsentPolicy,
  type InsertCmsConsentRecord,
  type InsertCmsCookieCategory,
  type InsertComplianceChecklistItem,
  type InsertComplianceScore,
  type InsertComplianceWorkbookProgress,
  type InsertConsentActivityLog,
  type InsertConsentIntegration,
  type InsertConsentPreference,
  type InsertConsentRecord,
  type InsertCookieScan,
  type InsertDashboardExport,
  type InsertDashboardMetric,
  type InsertDestructionCertificate,
  type InsertEnterpriseControl,
  type InsertGeneratedControl,
  type InsertIncident,
  type InsertLawEnforcementRequest,
  type InsertLegalBasisJustification,
  type InsertLegitimateInterestAssessment,
  type InsertModuleDataProcessingAgreement,
  type InsertModuleVendor,
  type InsertModuleVendorAssessment,
  type InsertPlaybookActionItem,
  type InsertPlaybookChangeLog,
  type InsertPlaybookMilestone,
  type InsertPlaybookPhase,
  type InsertPlaybookScenario,
  type InsertPolicy,
  type InsertPricingInquiry,
  type InsertRegulationAnalysis,
  type InsertRegulatoryCrossReference,
  type InsertRegulatoryHierarchy,
  type InsertReport,
  type InsertSmartContractAudit,
  type InsertTrainingDataset,
  type InsertVendorRegistryEntry,
  type Integration,
  type LawEnforcementRequest,
  type LegalBasisJustification,
  type LegitimateInterestAssessment,
  type ModuleDataProcessingAgreement,
  type ModuleVendor,
  type ModuleVendorAssessment,
  type Notification,
  type PlaybookActionItem,
  type PlaybookChangeLog,
  type PlaybookMilestone,
  type PlaybookPhase,
  type PlaybookScenario,
  type Policy,
  type PricingInquiry,
  type RegulationAnalysis,
  type RegulatoryCrossReference,
  type RegulatoryHierarchy,
  type Report,
  type SmartContractAudit,
  type TrainingDataset,
  type User,
  type VendorRegistryEntry,
  type RemediationPlan,
  type InsertRemediationPlan,
  type RemediationTask,
  type InsertRemediationTask,
  type Webhook,
} from "@shared/schema";
import {
  policyControlMappings,
  riskRegister,
  type PolicyControlMapping,
  type InsertPolicyControlMapping,
} from "@shared/schema-certification-gaps";
import { createVendorRiskRegisterEntry } from "../services/phase2AutomationService";

import { getTenantContext } from "../lib/asyncTenantContext";

export async function getIncidents(orgProfileId?: string): Promise<Incident[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  if (resolvedOrgId === 'platform') {
    return db.select().from(incidents)
      .orderBy(desc(incidents.createdAt));
  }

  return db.select().from(incidents)
    .where(eq(incidents.orgProfileId, resolvedOrgId))
    .orderBy(desc(incidents.createdAt));
}

export async function getIncident(id: string, orgProfileId?: string): Promise<Incident | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause = resolvedOrgId !== 'platform'
    ? and(eq(incidents.id, id), eq(incidents.orgProfileId, resolvedOrgId))
    : eq(incidents.id, id);

  const [incident] = await db.select().from(incidents).where(whereClause);
  return incident;
}

export async function createIncident(incident: InsertIncident): Promise<Incident> {
  if (!incident.orgProfileId) throw new Error("orgProfileId is required for creating incidents (Rule 6 Violation)");
  const [created] = await db.insert(incidents).values(incident).returning();
  return created;
}

export async function updateIncident(id: string, orgProfileId: string, data: Partial<Incident>): Promise<Incident | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // CRITICAL FIX: Enforce breach notification SLA tracking before status transitions
  return await db.transaction(async (tx) => {
    // Get existing incident - enforced by orgProfileId
    const [existing] = await tx
      .select()
      .from(incidents)
      .where(and(eq(incidents.id, id), eq(incidents.orgProfileId, orgProfileId)))
      .limit(1);

    if (!existing) {
      throw new Error("Incident not found or unauthorized");
    }

    // HIGH PRIORITY FIX: Validate mandatory fields before resolution/closure
    if (data.status && ["resolved", "closed"].includes(data.status)) {
      // Ensure response actions are documented
      const responseActions = data.responseActions || existing.responseActions;
      if (!responseActions || responseActions.trim().length === 0) {
        throw new Error(
          "Cannot resolve incident without documented response actions. " +
          "Please describe the actions taken to address this incident."
        );
      }

      // Ensure resolvedBy is set
      const resolvedBy = data.resolvedBy || existing.resolvedBy;
      if (!resolvedBy) {
        throw new Error(
          "Cannot resolve incident without specifying who resolved it. " +
          "Please set the resolvedBy field."
        );
      }

      // Ensure resolvedAt timestamp is set
      if (!data.resolvedAt) {
        data.resolvedAt = new Date();
      }

      // For high/critical severity incidents, require lessons learned
      const severity = data.severity || existing.severity;
      if (severity && ["high", "critical"].includes(severity)) {
        const lessonsLearned = data.lessonsLearned || existing.lessonsLearned;
        if (!lessonsLearned || lessonsLearned.trim().length === 0) {
          throw new Error(
            `Cannot resolve ${severity} severity incident without documented lessons learned. ` +
            "Please provide a post-incident review and lessons learned to prevent recurrence."
          );
        }
      }

      // Ensure affected systems are documented for non-mock drills
      const isMockDrill = data.isMockDrill ?? existing.isMockDrill;
      if (!isMockDrill) {
        const affectedSystems = data.affectedSystems || existing.affectedSystems;
        if (!affectedSystems || affectedSystems.trim().length === 0) {
          logger.warn(
            `[Incident Warning] Incident ${id} resolved without documenting affected systems. ` +
            "Consider adding this information for complete incident documentation."
          );
        }
      }
    }

    // If attempting to resolve/close incident, check for breach notification requirements
    if (data.status && ["resolved", "closed"].includes(data.status)) {
      // Check if there's an associated breach notification
      const [breachNotification] = await tx
        .select()
        .from(breachNotifications)
        .where(and(eq(breachNotifications.incidentId, id), eq(breachNotifications.orgProfileId, orgProfileId)))
        .limit(1);

      if (breachNotification) {
        // GDPR 72-hour deadline enforcement
        if (breachNotification.gdprNotificationRequired) {
          // Check if notification was completed
          if (!breachNotification.gdprNotifiedAt) {
            // Check if deadline has passed
            const now = new Date();
            const deadline = breachNotification.gdpr72HourDeadline;

            if (deadline && now > deadline) {
              throw new Error(
                `Cannot resolve incident - GDPR 72-hour breach notification deadline has passed (${deadline.toISOString()}) ` +
                `but notification has not been completed. Please complete breach notification before resolving incident.`
              );
            }

            throw new Error(
              "Cannot resolve incident - GDPR breach notification is required but not yet completed. " +
              "Please complete notification to regulatory authorities before resolving incident."
            );
          }
        }

        // Check overall notification status
        if (
          breachNotification.status === "notification_required" ||
          breachNotification.status === "assessment"
        ) {
          throw new Error(
            `Cannot resolve incident - breach notification is in '${breachNotification.status}' status. ` +
            "Complete all required notifications before resolving incident."
          );
        }

        // If notification sent, ensure data subjects were notified if required
        if (breachNotification.gdprNotificationRequired && !breachNotification.dataSubjectsNotified) {
          logger.warn(
            `[SLA Warning] Incident ${id} being resolved but data subjects have not been notified. ` +
            "GDPR Article 34 may require individual notification depending on risk assessment."
          );
        }
      }
    }

    // Update incident
    const [updated] = await tx
      .update(incidents)
      .set({ ...data, updatedAt: new Date() })
      .where(and(
        eq(incidents.id, id),
        eq(incidents.orgProfileId, orgProfileId)
      ))
      .returning();

    logger.info(`[Incident] Updated incident ${id} - Status: ${updated.status}`);

    return updated;
  });
}

export async function getSmartContractAudits(orgProfileId?: string): Promise<SmartContractAudit[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(smartContractAudits)
    .where(eq(smartContractAudits.orgProfileId, resolvedOrgId))
    .orderBy(desc(smartContractAudits.auditDate));
}

export async function getSmartContractAudit(id: string, orgProfileId?: string): Promise<SmartContractAudit | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [audit] = await db.select().from(smartContractAudits).where(and(eq(smartContractAudits.id, id), eq(smartContractAudits.orgProfileId, resolvedOrgId)));
  return audit;
}

export async function createSmartContractAudit(orgProfileId: string, data: InsertSmartContractAudit): Promise<SmartContractAudit> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [audit] = await db.insert(smartContractAudits).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return audit;
}

export async function updateSmartContractAudit(id: string, orgProfileId: string, data: Partial<SmartContractAudit>): Promise<SmartContractAudit | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(smartContractAudits)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(smartContractAudits.id, id), eq(smartContractAudits.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getLawEnforcementRequests(orgProfileId?: string): Promise<LawEnforcementRequest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(lawEnforcementRequests)
    .where(eq(lawEnforcementRequests.orgProfileId, resolvedOrgId))
    .orderBy(desc(lawEnforcementRequests.receivedAt));
}

export async function getLawEnforcementRequest(id: string, orgProfileId?: string): Promise<LawEnforcementRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db.select().from(lawEnforcementRequests).where(and(eq(lawEnforcementRequests.id, id), eq(lawEnforcementRequests.orgProfileId, resolvedOrgId)));
  return request;
}

export async function createLawEnforcementRequest(orgProfileId: string, data: InsertLawEnforcementRequest): Promise<LawEnforcementRequest> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db.insert(lawEnforcementRequests).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return request;
}

export async function updateLawEnforcementRequest(id: string, orgProfileId: string, data: Partial<LawEnforcementRequest>): Promise<LawEnforcementRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db.update(lawEnforcementRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(lawEnforcementRequests.id, id), eq(lawEnforcementRequests.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getDestructionCertificates(orgProfileId?: string): Promise<DestructionCertificate[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(destructionCertificates)
    .where(eq(destructionCertificates.orgProfileId, resolvedOrgId))
    .orderBy(desc(destructionCertificates.createdAt));
}

export async function getDestructionCertificate(id: string, orgProfileId?: string): Promise<DestructionCertificate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [cert] = await db.select().from(destructionCertificates).where(and(eq(destructionCertificates.id, id), eq(destructionCertificates.orgProfileId, resolvedOrgId)));
  return cert;
}

export async function createDestructionCertificate(orgProfileId: string, cert: InsertDestructionCertificate & { certificateNumber: string }): Promise<DestructionCertificate> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(destructionCertificates).values({ ...cert, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updateDestructionCertificate(id: string, orgProfileId: string, data: Partial<DestructionCertificate>): Promise<DestructionCertificate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(destructionCertificates)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(destructionCertificates.id, id), eq(destructionCertificates.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPricingInquiries(orgProfileId?: string): Promise<PricingInquiry[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(pricingInquiries).where(eq(pricingInquiries.orgProfileId, resolvedOrgId)).orderBy(desc(pricingInquiries.createdAt));
}

export async function getPricingInquiry(id: string, orgProfileId?: string): Promise<PricingInquiry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [inquiry] = await db.select().from(pricingInquiries).where(and(eq(pricingInquiries.id, id), eq(pricingInquiries.orgProfileId, resolvedOrgId))).limit(1);
  return inquiry;
}

export async function createPricingInquiry(orgProfileId: string, inquiry: InsertPricingInquiry): Promise<PricingInquiry> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(pricingInquiries).values({ ...inquiry, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updatePricingInquiry(id: string, orgProfileId: string, data: Partial<PricingInquiry>): Promise<PricingInquiry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(pricingInquiries)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(pricingInquiries.id, id), eq(pricingInquiries.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getRegulationAnalyses(orgProfileId?: string): Promise<RegulationAnalysis[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(regulationAnalyses).where(eq(regulationAnalyses.orgProfileId, resolvedOrgId)).orderBy(desc(regulationAnalyses.createdAt));
}

export async function getRegulationAnalysis(id: string, orgProfileId?: string): Promise<RegulationAnalysis | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [analysis] = await db.select().from(regulationAnalyses).where(and(eq(regulationAnalyses.id, id), eq(regulationAnalyses.orgProfileId, resolvedOrgId))).limit(1);
  return analysis;
}

export async function createRegulationAnalysis(orgProfileId: string, analysis: InsertRegulationAnalysis): Promise<RegulationAnalysis> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(regulationAnalyses).values({ ...analysis, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updateRegulationAnalysis(id: string, orgProfileId: string, data: Partial<RegulationAnalysis>): Promise<RegulationAnalysis | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(regulationAnalyses)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(regulationAnalyses.id, id), eq(regulationAnalyses.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getGeneratedControls(analysisId: string, orgProfileId?: string): Promise<GeneratedControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(generatedControls).where(and(eq(generatedControls.analysisId, analysisId), eq(generatedControls.orgProfileId, resolvedOrgId))).orderBy(desc(generatedControls.createdAt));
}

export async function getAllGeneratedControls(orgProfileId?: string): Promise<GeneratedControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(generatedControls).where(eq(generatedControls.orgProfileId, resolvedOrgId)).orderBy(desc(generatedControls.createdAt));
}

export async function createGeneratedControl(orgProfileId: string, control: InsertGeneratedControl): Promise<GeneratedControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(generatedControls).values({ ...control, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updateGeneratedControl(id: string, orgProfileId: string, data: Partial<GeneratedControl>): Promise<GeneratedControl | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(generatedControls)
    .set(data)
    .where(and(eq(generatedControls.id, id), eq(generatedControls.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookScenarios(orgProfileId?: string): Promise<PlaybookScenario[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(playbookScenarios).where(eq(playbookScenarios.orgProfileId, resolvedOrgId)).orderBy(desc(playbookScenarios.createdAt));
}

export async function getPlaybookScenario(id: string, orgProfileId?: string): Promise<PlaybookScenario | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [scenario] = await db.select().from(playbookScenarios).where(and(eq(playbookScenarios.id, id), eq(playbookScenarios.orgProfileId, resolvedOrgId))).limit(1);
  return scenario;
}

export async function createPlaybookScenario(orgProfileId: string, scenario: InsertPlaybookScenario): Promise<PlaybookScenario> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(playbookScenarios).values({ ...scenario, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updatePlaybookScenario(id: string, orgProfileId: string, data: Partial<PlaybookScenario>): Promise<PlaybookScenario | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookScenarios)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(playbookScenarios.id, id), eq(playbookScenarios.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookPhases(scenarioId: string, orgProfileId?: string): Promise<PlaybookPhase[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(playbookPhases).where(and(eq(playbookPhases.scenarioId, scenarioId), eq(playbookPhases.orgProfileId, resolvedOrgId))).orderBy(playbookPhases.orderIndex);
}

export async function getPlaybookPhase(id: string, orgProfileId?: string): Promise<PlaybookPhase | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [phase] = await db.select().from(playbookPhases).where(and(eq(playbookPhases.id, id), eq(playbookPhases.orgProfileId, resolvedOrgId))).limit(1);
  return phase;
}

export async function createPlaybookPhase(orgProfileId: string, phase: InsertPlaybookPhase): Promise<PlaybookPhase> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(playbookPhases).values({ ...phase, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updatePlaybookPhase(id: string, orgProfileId: string, data: Partial<PlaybookPhase>): Promise<PlaybookPhase | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookPhases)
    .set(data)
    .where(and(eq(playbookPhases.id, id), eq(playbookPhases.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookMilestones(phaseId: string, orgProfileId?: string): Promise<PlaybookMilestone[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(playbookMilestones).where(and(eq(playbookMilestones.phaseId, phaseId), eq(playbookMilestones.orgProfileId, resolvedOrgId))).orderBy(playbookMilestones.orderIndex);
}

export async function getPlaybookMilestone(id: string, orgProfileId?: string): Promise<PlaybookMilestone | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [milestone] = await db.select().from(playbookMilestones).where(and(eq(playbookMilestones.id, id), eq(playbookMilestones.orgProfileId, resolvedOrgId))).limit(1);
  return milestone;
}

export async function createPlaybookMilestone(orgProfileId: string, milestone: InsertPlaybookMilestone): Promise<PlaybookMilestone> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(playbookMilestones).values({ ...milestone, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updatePlaybookMilestone(id: string, orgProfileId: string, data: Partial<PlaybookMilestone>): Promise<PlaybookMilestone | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookMilestones)
    .set(data)
    .where(and(eq(playbookMilestones.id, id), eq(playbookMilestones.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookActionItems(milestoneId: string, orgProfileId?: string): Promise<PlaybookActionItem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(playbookActionItems).where(and(eq(playbookActionItems.milestoneId, milestoneId), eq(playbookActionItems.orgProfileId, resolvedOrgId))).orderBy(playbookActionItems.orderIndex);
}

export async function getPlaybookActionItem(id: string, orgProfileId?: string): Promise<PlaybookActionItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db.select().from(playbookActionItems).where(and(eq(playbookActionItems.id, id), eq(playbookActionItems.orgProfileId, resolvedOrgId))).limit(1);
  return item;
}

export async function createPlaybookActionItem(orgProfileId: string, item: InsertPlaybookActionItem): Promise<PlaybookActionItem> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(playbookActionItems).values({ ...item, orgProfileId: resolvedOrgId }).returning();
  return created;
}

export async function updatePlaybookActionItem(id: string, orgProfileId: string, data: Partial<PlaybookActionItem>): Promise<PlaybookActionItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookActionItems)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(playbookActionItems.id, id), eq(playbookActionItems.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookChangeLogs(orgProfileId?: string, entityType?: string, entityId?: string): Promise<PlaybookChangeLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(playbookChangeLogs.orgProfileId, resolvedOrgId)];
  if (entityType) conditions.push(eq(playbookChangeLogs.entityType, entityType));
  if (entityId) conditions.push(eq(playbookChangeLogs.entityId, entityId));
  return db.select().from(playbookChangeLogs)
    .where(and(...conditions))
    .orderBy(desc(playbookChangeLogs.createdAt));
}

export async function createPlaybookChangeLog(log: InsertPlaybookChangeLog): Promise<PlaybookChangeLog> {
  if (!log.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(playbookChangeLogs).values(log).returning();
  return created;
}

export async function seedChainLinkageScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Company DeFi Privacy Transformation";
  
  // Check if already seeded for this organization
  const [existing] = await db.select().from(playbookScenarios).where(and(eq(playbookScenarios.name, scenarioName), eq(playbookScenarios.orgProfileId, orgProfileId)));
  if (existing) {
    return existing;
  }

  // Create the main scenario
  const [scenario] = await db.insert(playbookScenarios).values({
    name: scenarioName,
    description: "A 12-month privacy compliance transformation for a mid-sized DeFi protocol with 50,000 active users, a growing institutional lending arm, and zero formal privacy structure. Currently storing user emails and IP addresses in AWS RDS linked directly to public wallet addresses.",
    companyType: "DeFi",
    userCount: 50000,
    durationMonths: 12,
    orgProfileId: orgProfileId,
    targetMarkets: ["EU", "Singapore", "USA"],
    currentChallenges: [
      "User emails and IPs stored in standard AWS RDS",
      "Direct linkage between PII and public wallet addresses",
      "Zero formal privacy structure",
      "Growing institutional lending arm requiring compliance"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: The Horizon (Months 1-2)
  const [phase1] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 1: The Horizon",
    codename: "Horizon",
    description: "Governance, Risk, and Discovery phase focusing on regulatory analysis and data flow mapping.",
    focus: "Governance, Risk, and Discovery",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  // Phase 1 Milestones
  const [milestone1_1] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "The Conflict Scan",
    description: "Run the Halogate Regulatory Intelligence Engine on target markets to identify regulatory collisions.",
    expectedOutcome: "Identification of conflicts between Singapore data retention laws and GDPR right to erasure, with AI-suggested 'Redact-but-Retain' policy resolution.",
    linkedFeature: "regulatory-intelligence",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_1.id, title: "Navigate to Regulatory Intelligence Engine", description: "Access the AI-powered regulation analysis tool", instructions: "Go to Regulatory Intelligence in the sidebar. Click 'Analyze Regulation' to begin.", priority: "high", estimatedHours: 1, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Analyze EU GDPR Requirements", description: "Run AI analysis on GDPR text for your use case", instructions: "Select 'GDPR' as regulatory source. Paste Article 17 (Right to Erasure) and Article 6 (Lawful Basis) text. Click 'Analyze and Generate Controls'.", priority: "high", estimatedHours: 2, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Analyze Singapore PDPA Requirements", description: "Run AI analysis on Singapore data retention laws", instructions: "Select 'Other' as regulatory source. Enter 'Singapore PDPA' as source ID. Paste relevant retention requirement text.", priority: "high", estimatedHours: 2, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Run Conflict Detection", description: "Identify collisions between regulatory requirements", instructions: "Click 'Conflict Detection'. Select the GDPR erasure control as Control A and Singapore retention control as Control B. Run analysis.", priority: "critical", estimatedHours: 1, orderIndex: 4, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Document Resolution Strategy", description: "Apply AI-suggested 'Redact-but-Retain' policy", instructions: "Review the suggested remediation. Create a policy documenting the crypto-shredding approach that satisfies both jurisdictions.", priority: "high", estimatedHours: 3, orderIndex: 5, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Data Flow Mapping",
    description: "Use Halogate discovery tools to identify all PII spillage points where unencrypted user data hits application logs.",
    expectedOutcome: "Identification of 14+ PII spillage points with remediation priorities.",
    linkedFeature: "privacy-linter",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_2.id, title: "Run Privacy Linter Scan", description: "Scan your codebase for PII exposure patterns", instructions: "Navigate to Privacy Linter. Enter your repository URL or paste code snippets. Run the scanner to identify forbidden patterns.", priority: "high", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_2.id, title: "Map Data Inventory", description: "Document all data types and storage locations", instructions: "Go to Data Inventory. Add entries for each data type: email, IP address, wallet address, transaction history. Mark storage locations.", priority: "high", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_2.id, title: "Classify Data Sensitivity", description: "Apply classification labels to each data type", instructions: "For each data inventory item, set classification: emails=confidential, IPs=internal, wallet addresses=public.", priority: "medium", estimatedHours: 2, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_2.id, title: "Create PII Spillage Report", description: "Document all identified spillage points", instructions: "Export Privacy Linter results. Document each finding with file location, pattern matched, and recommended fix.", priority: "high", estimatedHours: 3, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: The Vault (Months 3-5)
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 2: The Vault",
    codename: "Vault",
    description: "Technical Infrastructure Migration phase focusing on implementing the 3-Tier Vault architecture and CI/CD privacy gates.",
    focus: "Technical Infrastructure Migration",
    monthStart: 3,
    monthEnd: 5,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Tiered Vault Deployment",
    description: "Implement the 3-Tier Vault API and migrate all emails from RDS to Tier 3 (HSM-Backed) Vault.",
    expectedOutcome: "RDS database contains only Halogate UUIDs. Even if DB is hacked, attackers find zero PII.",
    linkedFeature: "privacy-architecture",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Design Vault Architecture", description: "Plan the 3-tier encryption strategy", instructions: "Review Privacy Architecture page. Design: Tier 1 (Application) for session data, Tier 2 (Salted Hash DB) for encrypted PII, Tier 3 (HSM) for master keys.", priority: "critical", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Set Up HSM Integration", description: "Configure HashiCorp Vault or AWS CloudHSM", instructions: "Deploy Vault instance. Enable Transit secrets engine. Create encryption keys: halogate-customer-key, halogate-session-key.", priority: "critical", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Create UUID Mapping Table", description: "Build the linkage between UUIDs and encrypted data", instructions: "Create migration script: For each user, generate UUID, encrypt PII with Vault Transit, store ciphertext in Tier 2, replace RDS PII with UUID.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Migrate Email Data", description: "Move all user emails to encrypted vault storage", instructions: "Run migration batch job. Verify: RDS email column now contains only vault:v1:* ciphertext references. Test decryption via Vault API.", priority: "critical", estimatedHours: 8, orderIndex: 4, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Migrate IP Address Data", description: "Move all IP logs to encrypted vault storage", instructions: "Apply same migration pattern to IP addresses. Consider retention policy: auto-purge after 30 days using Vault TTL.", priority: "high", estimatedHours: 6, orderIndex: 5, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Validate Migration", description: "Verify zero PII remains in plaintext", instructions: "Run Privacy Linter post-migration. Confirm zero PII pattern matches. Document successful migration with before/after evidence.", priority: "critical", estimatedHours: 4, orderIndex: 6, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "The CI/CD Gate",
    description: "Install the Halogate Privacy Linter in GitHub repo to block commits that expose PII.",
    expectedOutcome: "Automated pre-commit checks that fail builds when developers attempt to log user data in plaintext.",
    linkedFeature: "privacy-linter",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_2.id, title: "Install Pre-commit Hook", description: "Add Privacy Linter to local development workflow", instructions: "Copy the pre-commit hook from Privacy Linter page. Add to .git/hooks/pre-commit in your repository. Make executable.", priority: "high", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Configure GitHub Actions", description: "Set up automated CI/CD privacy scanning", instructions: "Copy the GitHub Actions workflow YAML from Privacy Linter. Add to .github/workflows/privacy-check.yml. Configure to run on all PRs.", priority: "high", estimatedHours: 3, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Test Build Failure", description: "Verify the gate catches privacy violations", instructions: "Create a test branch. Add code that logs user phone number in plaintext. Commit and verify build fails with clear error message.", priority: "medium", estimatedHours: 1, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Train Development Team", description: "Educate developers on new privacy gates", instructions: "Schedule training session. Cover: Why gates exist, how to use Vault API instead of logging PII, how to request exceptions.", priority: "high", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 3: The Glass (Months 6-8)
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 3: The Glass",
    codename: "Glass",
    description: "Individual Rights and User Trust phase focusing on user-facing privacy features.",
    focus: "Individual Rights and User Trust",
    monthStart: 6,
    monthEnd: 8,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "The Sovereignty Portal",
    description: "Launch a user dashboard with 'Download My Data' functionality powered by Halogate DSAR Automation.",
    expectedOutcome: "Users can self-serve data access requests with cryptographic identity verification.",
    linkedFeature: "dsar-portal",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Deploy DSAR Portal", description: "Set up the public-facing data request interface", instructions: "The DSAR Portal is already available at /dsar-portal. Customize branding and configure email notifications.", priority: "high", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Implement Wallet Signature Verification", description: "Add cryptographic identity proofing", instructions: "Integrate Web3 wallet connection. Require users to sign a message to prove wallet ownership before DSAR processing.", priority: "critical", estimatedHours: 8, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Build Download My Data Feature", description: "Create automated data export functionality", instructions: "Implement the DSAR retrieval script that queries Vault, decrypts data, and packages as JSON. Include transaction references.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Add Privacy Linter to Export", description: "Ensure no data spillage in exports", instructions: "Run Privacy Linter on all DSAR exports before delivery. Verify no third-party data is included.", priority: "high", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "The Shredder Activation",
    description: "Implement automated Crypto-Shredding for deletion requests (Right to be Forgotten).",
    expectedOutcome: "When a user requests deletion, their encryption key is destroyed, making their data mathematically irrecoverable.",
    linkedFeature: "crypto-shredding",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_2.id, title: "Implement Key Deletion API", description: "Create the crypto-shredding endpoint", instructions: "Build API endpoint that calls Vault to delete user-specific encryption key. This makes ciphertext in DB unrecoverable.", priority: "critical", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_2.id, title: "Create Destruction Certificate", description: "Generate audit-ready proof of deletion", instructions: "After key deletion, generate certificate with: User UUID, timestamp, key fingerprint hash, operator ID. Store in audit log.", priority: "high", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_2.id, title: "Test Deletion Flow", description: "Verify crypto-shredding works end-to-end", instructions: "Create test user. Populate with encrypted data. Trigger deletion. Verify: Key deleted, ciphertext unreadable, certificate generated.", priority: "critical", estimatedHours: 4, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_2.id, title: "Handle Retention Conflicts", description: "Implement legal hold checking", instructions: "Before deletion, check if user is under legal hold or AML investigation. If yes, queue deletion for after hold expires.", priority: "high", estimatedHours: 6, orderIndex: 4, status: "not_started" },
  ]);

  return scenario;
}

export async function seedConsentGateScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Check if scenario already exists for this organization
  const existingScenario = await db.select().from(playbookScenarios).where(and(eq(playbookScenarios.name, "Consent Gate Lifecycle Implementation"), eq(playbookScenarios.orgProfileId, orgProfileId))).limit(1);
  if (existingScenario.length > 0) {
    return existingScenario[0];
  }
  // Create the main scenario
  const [scenario] = await db.insert(playbookScenarios).values({
    name: "Consent Gate Lifecycle Implementation",
    description: "End-to-end implementation of a cryptographic consent management system.",
    companyType: "DeFi",
    userCount: 50000,
    durationMonths: 3,
    orgProfileId: orgProfileId,
    targetMarkets: ["EU", "Singapore", "USA"],
    currentChallenges: [
      "Traditional cookie banners fire trackers before user clicks",
      "No cryptographic proof of consent",
      "Generic logs insufficient for auditors",
      "Dark patterns in consent UI design"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: Zero-Knowledge Landing (Initial Ingest)
  const [phase1] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 1: Zero-Knowledge Landing",
    codename: "Clean Entry",
    description: "Ensure users land on your site 100% anonymous with no trackers firing before consent. The Privacy-by-Design Linter scrubs all hard-coded analytics and wraps them in Halogate Conditional Wrappers.",
    focus: "Initial Ingest & Tracker Removal",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  // Phase 1 Milestones
  const [milestone1_1] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Tracker Identification & Removal",
    description: "Use the Privacy-by-Design Linter (P-01) to identify and remove all pre-consent trackers from your frontend code.",
    expectedOutcome: "Zero tracking scripts fire on page load. Users are 100% anonymous until they provide consent.",
    linkedFeature: "privacy-linter",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_1.id, title: "Audit Current Tracking Scripts", description: "Identify all Google Analytics, Facebook Pixels, and third-party trackers", instructions: "Open browser DevTools Network tab. Load your site. Document every third-party request that fires on page load before any user action.", priority: "critical", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Run Privacy Linter Scan", description: "Use Halogate Privacy Linter to detect hard-coded trackers", instructions: "Navigate to Privacy Linter. Paste your frontend code. Look for patterns: gtag(), fbq(), analytics.track(), etc.", priority: "high", estimatedHours: 1, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Implement Conditional Wrappers", description: "Wrap all tracker scripts in Halogate consent-gated loaders", instructions: "Replace direct script tags with: HalogateConsentGate.loadIfConsented('marketing', () => { /* original tracker */ });", priority: "critical", estimatedHours: 4, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Verify Zero Pre-Consent Tracking", description: "Confirm no trackers fire before consent", instructions: "Clear cookies. Open DevTools. Load site. Verify: Zero third-party tracking requests until user interacts with consent banner.", priority: "critical", estimatedHours: 1, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: Transparency Banner (The Choice)
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 2: Transparency Banner",
    codename: "The Choice",
    description: "Deploy the Halogate Sovereignty Portal (RIGHT-03) with a clean consent banner that avoids dark patterns. Equal-sized Accept/Reject buttons, clear explanations, and granular consent options.",
    focus: "User Choice & Dark Pattern Prevention",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Deploy Consent Banner UI",
    description: "Implement a GDPR-compliant consent banner using Halogate Sovereignty Portal design principles.",
    expectedOutcome: "Clean 'Deep Vault Blue' banner with no dark patterns. Accept and Reject buttons are equal size. Users can select granular consent categories.",
    linkedFeature: "cookie-profiling",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Design Consent Categories", description: "Define the consent options users will choose from", instructions: "Create categories: Essential (always on), Functional (site features), Analytics (anonymous stats), Marketing (tracking/ads). Document each clearly.", priority: "high", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Implement Equal-Weight Buttons", description: "Ensure no dark patterns in button design", instructions: "Both 'Accept All' and 'Reject Non-Essential' buttons must be same size, same color weight, same position prominence. No pre-checked boxes.", priority: "critical", estimatedHours: 2, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Add Policy Version Tracking", description: "Track which version of privacy policy user consented to", instructions: "Each consent record must include policy_version field. When policy changes, existing consents remain valid for old version.", priority: "high", estimatedHours: 3, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Implement Remember Choice", description: "Store consent preferences without tracking", instructions: "Use localStorage with encrypted consent token. Token includes: categories selected, timestamp, policy version. No cookies before consent!", priority: "high", estimatedHours: 2, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Consent Receipt Generation",
    description: "Generate Halogate Consent Receipts that provide cryptographic proof of user choice.",
    expectedOutcome: "Each consent generates an immutable receipt: [UUID_User] -> [Consent_Level] -> [Timestamp] -> [Policy_Version]",
    linkedFeature: "data-inventory",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_2.id, title: "Design Receipt Schema", description: "Define the consent receipt data structure", instructions: "Receipt fields: userUUID, consentCategories[], timestamp, policyVersion, userAgentHash, ipHash (salted, for fraud prevention only).", priority: "high", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Implement Vault Storage", description: "Store consent receipts in Tier 2 Salted Vault", instructions: "Send receipt to Vault API. Create immutable entry with TTL matching your retention policy. Generate receipt ID for user dashboard.", priority: "critical", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Build User Consent Dashboard", description: "Allow users to view their consent history", instructions: "Create /my-privacy page. Show all consent receipts for authenticated user. Include: date, categories, policy version, 'Withdraw' button.", priority: "high", estimatedHours: 6, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Implement Consent Withdrawal", description: "Allow users to revoke consent at any time", instructions: "Add 'Withdraw Consent' button. On click: create new receipt with all categories = false, notify downstream systems, clear marketing cookies.", priority: "critical", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 3: Cryptographic Recording (The Proof)
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 3: Cryptographic Recording",
    codename: "The Proof",
    description: "Implement the Vault API (P-02) to create immutable, auditable consent records. When auditors ask 'Did this user agree?', you show a specific, timestamped cryptographic proof.",
    focus: "Audit-Ready Consent Proof",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Vault Integration for Consent",
    description: "Connect your consent system to the Halogate Vault for cryptographic proof storage.",
    expectedOutcome: "Every consent action creates a Vault entry that can be presented to auditors as legally-valid proof.",
    linkedFeature: "crypto-shredding",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Configure Vault Consent Namespace", description: "Set up dedicated storage for consent proofs", instructions: "Create Vault path: halogate/consent/{user_uuid}/. Enable versioning. Set retention policy matching regulatory requirements (GDPR: 7 years).", priority: "high", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Implement Consent Hash Chain", description: "Create tamper-evident consent history", instructions: "Each new consent receipt includes hash of previous receipt. This creates a blockchain-like chain proving no tampering occurred.", priority: "high", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Build Auditor Export", description: "Create compliance-ready consent reports", instructions: "Build /api/consent/audit-export endpoint. Returns: all receipts for a user, hash chain verification, policy versions at each consent point.", priority: "high", estimatedHours: 4, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Test Audit Scenario", description: "Verify consent proof holds up to scrutiny", instructions: "Simulate auditor request: 'Prove user X consented to marketing on date Y.' Export proof, verify hash chain, confirm policy version matches.", priority: "critical", estimatedHours: 2, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 4: Real-Time Data Gating (The Execution)
  const [phase4] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Phase 4: Real-Time Data Gating",
    codename: "The Execution",
    description: "Deploy the Halogate Proxy that checks the Vault before loading any third-party scripts. If user consent level is insufficient, scripts are physically blocked from downloading.",
    focus: "Technical Enforcement",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 4,
    status: "not_started",
  }).returning();

  const [milestone4_1] = await db.insert(playbookMilestones).values({
    phaseId: phase4.id,
    name: "Deploy Consent Proxy",
    description: "Implement real-time consent checking that blocks non-consented scripts.",
    expectedOutcome: "Third-party marketing scripts are never even downloaded by users who rejected Marketing consent.",
    linkedFeature: "privacy-controls",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone4_1.id, title: "Implement Consent Check API", description: "Create fast consent verification endpoint", instructions: "Build /api/consent/check endpoint. Input: user token, required category. Output: allowed/denied. Cache aggressively (consent rarely changes).", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "Build Script Loader Gate", description: "Create client-side consent enforcement", instructions: "Implement: if (await HalogateConsent.check('marketing')) { loadMarketingScripts(); } else { logger.info('Blocked by consent'); }", priority: "critical", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "Configure Server-Side Blocking", description: "Block tracking at the edge for additional protection", instructions: "Add Cloudflare Worker or edge function that checks consent header before proxying requests to analytics endpoints.", priority: "high", estimatedHours: 6, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "Monitor Blocked Requests", description: "Track how often consent gates activate", instructions: "Log (anonymously) when scripts are blocked due to consent. Dashboard shows: % users accepting each category, blocked request counts.", priority: "medium", estimatedHours: 3, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone4_2] = await db.insert(playbookMilestones).values({
    phaseId: phase4.id,
    name: "Integration Testing",
    description: "End-to-end verification that the Consent Gate works correctly for all user journeys.",
    expectedOutcome: "All consent scenarios tested: first visit, returning user, consent change, consent withdrawal.",
    linkedFeature: "incidents",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone4_2.id, title: "Test: First-Time Visitor", description: "Verify zero tracking before consent", instructions: "Clear all data. Visit site. Verify: No third-party requests. Banner appears. Select 'Functional Only'. Verify: Only functional scripts load.", priority: "critical", estimatedHours: 1, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone4_2.id, title: "Test: Returning User", description: "Verify consent is remembered correctly", instructions: "With previous consent stored, revisit site. Verify: Banner does not reappear. Correct scripts load based on stored consent. No re-consent prompts.", priority: "high", estimatedHours: 1, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone4_2.id, title: "Test: Consent Upgrade", description: "Verify changing consent works", instructions: "User previously rejected Marketing. Open privacy settings. Add Marketing consent. Verify: New receipt created. Marketing scripts now load.", priority: "high", estimatedHours: 1, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone4_2.id, title: "Test: Consent Withdrawal", description: "Verify revocation is immediate", instructions: "User with full consent clicks 'Withdraw All'. Verify: New receipt with all=false. All marketing scripts stop. Cookies cleared. Immediate effect.", priority: "critical", estimatedHours: 1, orderIndex: 4, status: "not_started" },
    { milestoneId: milestone4_2.id, title: "Document Compliance Evidence", description: "Create audit-ready documentation", instructions: "Screenshot each test. Export Vault receipts. Create compliance document showing: consent flow, proof generation, enforcement mechanism.", priority: "high", estimatedHours: 2, orderIndex: 5, status: "not_started" },
  ]);

  return scenario;
}

export async function seedBreachResponseScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Privacy Breach Response";
  
  // Check if already seeded for this organization
  const [existing] = await db.select().from(playbookScenarios).where(and(eq(playbookScenarios.name, scenarioName), eq(playbookScenarios.orgProfileId, orgProfileId)));
  if (existing) {
    return existing;
  }

  const [scenario] = await db.insert(playbookScenarios).values({
    name: scenarioName,
    description: "72-Hour War Room protocol for breach detection, containment, forensics, and regulatory notification under GDPR and SOC 2.",
    companyType: "Financial Services",
    orgProfileId: orgProfileId,
    targetMarkets: ["EU", "US", "Global"],
    currentChallenges: [
      "72-hour GDPR notification deadline is legally binding",
      "Forensic evidence must prove data integrity and encryption status",
      "Regulatory templates must cite specific PCM controls",
      "Containment must be immediate without disrupting business"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: T+0 Detection
  const [phase1] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "T+0: Detection & Freeze",
    description: "Anomaly detected - trigger automatic Vault Freeze and alert war room team.",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Anomaly Detection System",
    description: "Deploy monitoring that detects unauthorized access to Tier 2 Salted Vault.",
    expectedOutcome: "Real-time alerts fire within seconds of suspicious access patterns.",
    linkedFeature: "incidents",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_1.id, title: "Configure Vault Access Monitoring", description: "Set up logging for all Vault access", instructions: "Enable comprehensive audit logging on Tier 2 Vault. Log: user ID, timestamp, data category accessed, source IP, access pattern.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Define Anomaly Thresholds", description: "Set triggers for suspicious behavior", instructions: "Define: >100 records/minute = alert, access from new IP = verify, access outside business hours = flag, bulk export attempt = block + alert.", priority: "critical", estimatedHours: 3, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Implement Automatic Vault Freeze", description: "Auto-lock Vault when anomaly detected", instructions: "When critical anomaly fires: (1) Freeze all Vault write operations, (2) Revoke active sessions for affected user, (3) Enable read-only mode.", priority: "critical", estimatedHours: 6, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Configure War Room Alerts", description: "Notify incident response team immediately", instructions: "Trigger: PagerDuty alert to DPO + Security Lead, Auto-create incident ticket, Start 72-hour countdown timer in dashboard.", priority: "critical", estimatedHours: 2, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: T+2 Containment
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "T+2: Containment",
    description: "Halogate Kill Switch isolates affected region. Privacy Linter scans egress logs.",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Kill Switch Activation",
    description: "Isolate affected region and prevent further data exposure.",
    expectedOutcome: "Affected systems isolated within 2 hours of detection.",
    linkedFeature: "crypto-shredding",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Activate Region Isolation", description: "Disconnect affected systems", instructions: "Execute Kill Switch: (1) Revoke all API keys for affected region, (2) Block network egress to external IPs, (3) Preserve all logs for forensics.", priority: "critical", estimatedHours: 1, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Run Privacy Linter on Egress", description: "Determine what data may have leaked", instructions: "Scan last 24h egress logs. Categorize: Plaintext PII (highest risk), Encrypted blobs (lower risk), Salted hashes (minimal risk). Report counts.", priority: "critical", estimatedHours: 2, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Identify Affected Data Subjects", description: "Determine who may need notification", instructions: "Query logs to identify unique user UUIDs accessed. Cross-reference with Data Inventory. Categorize by jurisdiction (GDPR vs CCPA).", priority: "high", estimatedHours: 3, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 3: T+12 Forensics
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "T+12: Forensics & Integrity",
    description: "Use Privacy Ledger to prove data integrity and encryption status.",
    monthStart: 3,
    monthEnd: 3,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Forensic Evidence Collection",
    description: "Build legal-grade evidence package proving encryption and integrity.",
    expectedOutcome: "Forensics prove leaked data was encrypted, significantly reducing breach severity.",
    linkedFeature: "policies",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Export Privacy Ledger Proof", description: "Generate cryptographic proof of data state", instructions: "Export Merkle proofs from Privacy Ledger showing: (1) All affected records were encrypted at rest, (2) Encryption keys stored in separate HSM, (3) No key material in breach scope.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Document Tier Separation", description: "Prove encryption key isolation", instructions: "Create diagram showing: Tier 2 Vault (data) vs HSM (keys) are physically separate. Even with Vault access, attacker cannot decrypt without HSM access.", priority: "critical", estimatedHours: 2, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Calculate Breach Severity Score", description: "Quantify risk for regulators", instructions: "Apply GDPR breach severity formula: Number of records x Sensitivity x Encryption factor. Encrypted data = 0.1x multiplier. Document methodology.", priority: "high", estimatedHours: 2, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Prepare Legal Defense Package", description: "Compile evidence for regulators", instructions: "Package includes: Timeline of events, Containment actions taken, Encryption proofs, PCM controls in place pre-breach, Affected subject count.", priority: "critical", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 4: T+48 Notification
  const [phase4] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "T+48: Regulatory Notification",
    description: "Generate automated templates for regulators citing PCM controls.",
    monthStart: 4,
    monthEnd: 4,
    orderIndex: 4,
    status: "not_started",
  }).returning();

  const [milestone4_1] = await db.insert(playbookMilestones).values({
    phaseId: phase4.id,
    name: "Regulator Notification",
    description: "File required notifications with supervisory authorities.",
    expectedOutcome: "Compliant notification filed within 72 hours, citing protective measures that reduce fine exposure.",
    linkedFeature: "incidents",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone4_1.id, title: "Generate GDPR Article 33 Template", description: "Complete supervisory authority notification", instructions: "Auto-populate template with: Nature of breach, Categories of data, Approximate records affected, DPO contact, Measures taken, Encryption evidence.", priority: "critical", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "Cite PCM Controls", description: "Document protective measures in place", instructions: "List PCM controls: PC-01 (Governance), PC-02 (Encryption), PC-03 (Access Control). Show these were implemented pre-breach. Attach audit evidence.", priority: "critical", estimatedHours: 2, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "Assess Data Subject Notification", description: "Determine if individuals must be notified", instructions: "If encrypted: likely no individual notification required (GDPR Art 34(3)(a)). If plaintext: prepare individual notification templates with identity protection offers.", priority: "high", estimatedHours: 3, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "File Within 72 Hours", description: "Submit to supervisory authority", instructions: "Submit via official portal (e.g., ICO UK, CNIL France). Document submission timestamp. Archive confirmation receipt.", priority: "critical", estimatedHours: 1, orderIndex: 4, status: "not_started" },
    { milestoneId: milestone4_1.id, title: "Post-Incident Review", description: "Learn and improve defenses", instructions: "Within 30 days: Hold blameless post-mortem. Document root cause. Update PCM controls. Schedule penetration test. Report improvements to board.", priority: "high", estimatedHours: 4, orderIndex: 5, status: "not_started" },
  ]);

  return scenario;
}

export async function seedPrivacyAnalyticsScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Privacy-Preserving Analytics";
  
  // Check if already seeded
  const [existing] = await db.select().from(playbookScenarios).where(eq(playbookScenarios.name, scenarioName));
  if (existing) {
    return existing;
  }

  const [scenario] = await db.insert(playbookScenarios).values({
    name: scenarioName,
    description: "Enable product analytics that answer 'How many users?' without revealing 'Which users?' using K-Anonymity, Differential Privacy, and Aggregation.",
    companyType: "Technology",
    targetMarkets: ["EU", "US", "Global"],
    currentChallenges: [
      "Product teams need usage insights but cannot access PII",
      "Regulatory pressure prohibits user-level tracking",
      "Existing analytics tools expose individual user data",
      "Aggregate reports must be statistically useful"
    ],
    durationMonths: 2,
    status: "not_started",
  }).returning();

  // Phase 1: K-Anonymity
  const [phase1] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "K-Anonymity Implementation",
    description: "Group data into cohorts of at least N users. Block queries that are too specific.",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Cohort Grouping System",
    description: "Implement K-Anonymity grouping that prevents individual identification.",
    expectedOutcome: "All query results contain at least K users, preventing re-identification.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_1.id, title: "Define Minimum Cohort Size", description: "Set K value for anonymity threshold", instructions: "Set K=50 minimum. Any query returning fewer than 50 users is blocked. Document rationale: industry standard is K=5-100 depending on sensitivity.", priority: "critical", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Implement Query Interceptor", description: "Check all analytics queries before execution", instructions: "Wrap analytics DB with interceptor. Before returning results: count unique users in result set. If < K, return error: 'Query too specific'.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Add L-Diversity Check", description: "Ensure diversity within cohorts", instructions: "Beyond K-anonymity: ensure each cohort has at least L different values for sensitive attributes. Prevents 'everyone in group X has disease Y' attacks.", priority: "high", estimatedHours: 4, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Block Micro-Targeting Queries", description: "Prevent overly specific filters", instructions: "Detect queries like 'users in ZIP 12345 who joined yesterday'. If combination of filters yields < K results across entire dataset, block upfront.", priority: "high", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: Differential Privacy
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Differential Privacy Layer",
    description: "Inject mathematical noise (epsilon) that prevents individual identification while preserving aggregate accuracy.",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Noise Injection Engine",
    description: "Add calibrated random noise to query results.",
    expectedOutcome: "Individual values cannot be determined, but aggregate statistics remain accurate within acceptable margins.",
    linkedFeature: "privacy-controls",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Select Epsilon Value", description: "Calibrate privacy-utility tradeoff", instructions: "Epsilon (privacy budget): Lower = more privacy, less accuracy. Start with epsilon=1.0. Document: 'Average balance query has +/- 5% error, acceptable for product decisions'.", priority: "critical", estimatedHours: 3, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Implement Laplace Mechanism", description: "Add noise to numeric queries", instructions: "For count/sum/average queries: Add Laplace noise with scale = sensitivity/epsilon. Example: true_avg=1000, noise=+47, returned=1047.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Track Privacy Budget", description: "Limit total queries per dataset", instructions: "Each query consumes epsilon. Track cumulative epsilon per dataset per time period. When budget exhausted, block queries until reset (weekly).", priority: "high", estimatedHours: 4, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Document Accuracy Bounds", description: "Explain noise impact to analysts", instructions: "For each query type, document expected error range. Example: 'User counts accurate to +/- 3%'. Analysts can factor this into decisions.", priority: "medium", estimatedHours: 2, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 3: Aggregated Reporting
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Privacy-Safe Reporting",
    description: "Generate reports that never contain user_uuid or other identifiers.",
    monthStart: 3,
    monthEnd: 3,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Anonymized Report Templates",
    description: "Create report formats that are structurally incapable of exposing individuals.",
    expectedOutcome: "Product teams get actionable insights from reports that contain zero PII.",
    linkedFeature: "policies",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Define Report Schema", description: "Structure reports without identifiers", instructions: "Report fields: time_bucket, geographic_region (country only), user_cohort_size, metric_value, confidence_interval. Never: user_id, email, IP, device_id.", priority: "critical", estimatedHours: 3, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Implement Output Sanitizer", description: "Final check before report delivery", instructions: "Scan all output for potential identifiers. Regex patterns for emails, UUIDs, IPs, phone numbers. Block if found. Log as security event.", priority: "critical", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Create Analyst Dashboard", description: "Self-service privacy-safe analytics", instructions: "Build dashboard where analysts can: Select pre-approved metrics, Choose time ranges, View cohort breakdowns. All queries go through K-anon + DP layers.", priority: "high", estimatedHours: 8, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Train Product Team", description: "Educate on privacy-safe analytics", instructions: "Workshop covering: Why raw data access is prohibited, How to interpret noisy results, How to request new approved metrics, Escalation path for edge cases.", priority: "medium", estimatedHours: 2, orderIndex: 4, status: "not_started" },
  ]);

  return scenario;
}

export async function seedMADueDiligenceScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "M&A Privacy Due Diligence";
  
  // Check if already seeded
  const [existing] = await db.select().from(playbookScenarios).where(eq(playbookScenarios.name, scenarioName));
  if (existing) {
    return existing;
  }

  const [scenario] = await db.insert(playbookScenarios).values({
    name: scenarioName,
    description: "Enable investors and acquirers to evaluate your data practices without exposing user PII through Virtual Data Rooms and Clean Room Audits.",
    companyType: "Financial Services",
    targetMarkets: ["US", "EU", "Global"],
    currentChallenges: [
      "Acquirers need to assess data assets without accessing PII",
      "Due diligence typically requires sharing sensitive information",
      "Data sovereignty claims must be legally defensible",
      "Speed of deal depends on audit efficiency"
    ],
    durationMonths: 1,
    status: "not_started",
  }).returning();

  // Phase 1: Virtual Data Room
  const [phase1] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Virtual Data Room Setup",
    description: "Prepare all documentation and sample datasets through the Halogate Scrubber.",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Document Scrubbing Pipeline",
    description: "Ensure all shared documents contain zero PII.",
    expectedOutcome: "Every document in the VDR has been scrubbed and verified PII-free.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_1.id, title: "Inventory Due Diligence Documents", description: "List all documents acquirers will need", instructions: "Standard list: Corporate structure, Financial statements, Customer contracts (redacted), Technical architecture, Security policies, Privacy policies, Incident history.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Run Halogate Scrubber", description: "Remove PII from all documents", instructions: "For each document: Run NER (Named Entity Recognition) to find names, emails, addresses. Replace with [REDACTED]. Verify manually for edge cases.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Prepare Sample Datasets", description: "Create synthetic data samples", instructions: "Generate synthetic datasets that match schema of real data but contain only fake values. Use Faker.js or similar. Include: sample user records, transaction patterns, usage metrics.", priority: "high", estimatedHours: 4, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Configure VDR Access Controls", description: "Set up secure access for auditors", instructions: "Use enterprise VDR (Intralinks, Datasite). Configure: User-level access logging, Watermarking on downloads, Time-limited access, 2FA required.", priority: "high", estimatedHours: 3, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: Clean Room Audit
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Clean Room Audit",
    description: "Provide auditors with PCM documentation and validated audit trails instead of live database access.",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Audit Package Preparation",
    description: "Compile comprehensive audit evidence without exposing production systems.",
    expectedOutcome: "Auditors can verify compliance posture without touching live user data.",
    linkedFeature: "policies",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Export PCM Compliance Matrix", description: "Document all privacy controls", instructions: "Export full PCM (PC-01 through PC-06). For each control: Description, Implementation evidence, Last audit date, Responsible party.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Generate Audit Trail Report", description: "Prove historical compliance", instructions: "Export last 12 months: DSAR completion rates, Consent collection logs, Data deletion certificates, Training completion, Incident response times.", priority: "critical", estimatedHours: 4, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Prepare Architecture Diagrams", description: "Show data flow without exposing internals", instructions: "Create sanitized diagrams showing: Data classification tiers, Encryption boundaries, Access control zones, Backup locations (regions only).", priority: "high", estimatedHours: 3, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Schedule Q&A Sessions", description: "Allow auditor questions without live access", instructions: "Offer 2-hour video sessions where auditors can ask questions. DPO + Security Lead attend. Record sessions. No screen sharing of production systems.", priority: "medium", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 3: Attestation
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Data Sovereignty Attestation",
    description: "Provide signed legal attestation that reduces buyer's future risk profile.",
    monthStart: 3,
    monthEnd: 3,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Legal Attestation Package",
    description: "Formal legal representation of data practices.",
    expectedOutcome: "Signed attestation proving 'we do not own user data, users do' lowers acquirer liability.",
    linkedFeature: "policies",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Draft Data Sovereignty Statement", description: "Legal representation of data ownership", instructions: "Statement attests: (1) Users own their data, (2) We are data processors not controllers, (3) Users can delete at any time, (4) No data sold to third parties.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Legal Review of Attestation", description: "Ensure legal accuracy", instructions: "Outside counsel reviews attestation. Verify all claims are accurate. Add qualifications where needed. CEO and DPO sign.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Document Transfer Procedures", description: "Explain post-acquisition data handling", instructions: "If acquired: Users notified of new controller, New consent collected if purposes change, Data stays encrypted during transfer, Keys transferred separately.", priority: "high", estimatedHours: 3, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Prepare Indemnification Language", description: "Reduce acquirer risk exposure", instructions: "Offer rep & warranty: 'No known undisclosed data breaches', 'All DSARs processed within legal timelines', 'No outstanding regulatory investigations'.", priority: "high", estimatedHours: 3, orderIndex: 4, status: "not_started" },
  ]);

  return scenario;
}

export async function seedEmployeePrivacyScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Internal Employee Privacy";
  
  // Check if already seeded
  const [existing] = await db.select().from(playbookScenarios).where(eq(playbookScenarios.name, scenarioName));
  if (existing) {
    return existing;
  }

  const [scenario] = await db.insert(playbookScenarios).values({
    name: scenarioName,
    description: "Balance insider threat monitoring with employee privacy rights. Implement workplace monitoring, two-party authorization, and BYOD isolation.",
    companyType: "Enterprise",
    targetMarkets: ["EU", "US", "Global"],
    currentChallenges: [
      "Insider threats require monitoring but employees have privacy rights",
      "Accessing employee communications requires proper authorization",
      "BYOD policies blur work/personal boundaries",
      "Regulatory requirements vary by jurisdiction"
    ],
    durationMonths: 2,
    status: "not_started",
  }).returning();

  // Phase 1: Monitoring (The Shield)
  const [phase1] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Workplace Monitoring Framework",
    description: "Log access to Vault and KMS with full transparency. Disclosed in employee handbook.",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Access Logging System",
    description: "Comprehensive logging of sensitive system access by employees.",
    expectedOutcome: "All Vault/KMS access logged, disclosed to employees, available for security review.",
    linkedFeature: "access-control",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_1.id, title: "Define Monitoring Scope", description: "Document exactly what is monitored", instructions: "Monitored: Vault access times/IPs, KMS key usage, Data export events, Admin console actions. NOT monitored: Personal email, personal device usage, break times.", priority: "critical", estimatedHours: 3, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Implement Access Logging", description: "Technical logging infrastructure", instructions: "Log to immutable store: Employee ID, Timestamp, Resource accessed, Action taken, Source IP, Device ID. Retain 2 years per legal requirements.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Update Employee Handbook", description: "Disclose monitoring practices", instructions: "Add section: 'Workplace Monitoring Disclosure'. List exactly what is logged, why, who can access logs, retention period. Require signed acknowledgment.", priority: "critical", estimatedHours: 2, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone1_1.id, title: "Configure Anomaly Alerts", description: "Detect unusual employee behavior", instructions: "Alert on: Access outside normal hours, Bulk data exports, Access to unassigned data categories, Login from new locations. Route to Security team.", priority: "high", estimatedHours: 4, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: Privacy (The Vault)
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Employee Data Protection",
    description: "Treat personal communications as Employee PII. Require two-party authorization for access.",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Two-Party Authorization System",
    description: "Require DPO + CEO approval to access employee communications.",
    expectedOutcome: "No single person can access employee personal data without oversight.",
    linkedFeature: "access-control",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Classify Employee Data", description: "Define what is protected", instructions: "Protected: Personal email, Personal Slack DMs, Personal calendar entries, Health info, Performance reviews. Work content: Project Slack, Work email, Shared docs.", priority: "critical", estimatedHours: 2, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Implement Dual Authorization", description: "Technical control requiring two approvers", instructions: "Access request workflow: Requester submits reason + scope + duration. DPO reviews legal basis. CEO/CPO reviews business need. Both must approve. All logged.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Create Access Request Form", description: "Standardize access requests", instructions: "Form fields: Employee ID (target), Reason for access, Specific data needed, Time period, Expected outcome, Legal basis (investigation, litigation hold, etc.).", priority: "high", estimatedHours: 2, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Establish Time Limits", description: "Access expires automatically", instructions: "Default access window: 7 days. After 7 days, access revoked automatically. Extension requires new approval cycle. All access logged with timestamps.", priority: "high", estimatedHours: 3, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 3: BYOD Isolation
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "BYOD Secure Enclave",
    description: "Mandate secure separation between work apps and personal data on employee devices.",
    monthStart: 3,
    monthEnd: 3,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Device Containerization",
    description: "Implement Knox/Apple sandbox to separate work from personal.",
    expectedOutcome: "Work apps cannot access personal photos, contacts, or apps. Remote wipe affects only work container.",
    linkedFeature: "privacy-controls",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Select MDM Solution", description: "Choose mobile device management platform", instructions: "Evaluate: Microsoft Intune, VMware Workspace ONE, Jamf (Apple). Requirements: Work container, Selective wipe, App distribution, Encryption enforcement.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Configure Work Container", description: "Set up isolated work environment", instructions: "Work container includes: Email, Slack, Document apps, VPN. Container cannot: Access personal photos, Read personal contacts, Share to personal apps.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Document Wipe Policy", description: "Define remote wipe scope", instructions: "If device lost/stolen: Wipe work container only (preserve personal photos). If employee leaves: Wipe work container, return personal device. Document in handbook.", priority: "high", estimatedHours: 2, orderIndex: 3, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Employee BYOD Agreement", description: "Signed consent for device management", instructions: "Agreement covers: What MDM can see, What we cannot see, Wipe scenarios, Employee rights, How to opt-out (use company device instead).", priority: "high", estimatedHours: 2, orderIndex: 4, status: "not_started" },
  ]);

  return scenario;
}

export async function seedSmartContractPrivacyScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Smart Contract Privacy-by-Design";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));
    
  if (existing) {
    return existing;
  }

  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "Ensure no PII ever hits the public mempool. Implement Zero-Knowledge Proofs for verification and Off-Chain Anchoring for sensitive data.",
    companyType: "DeFi",
    targetMarkets: ["Global", "DeFi", "Web3"],
    currentChallenges: [
      "Blockchain immutability conflicts with right to deletion",
      "Public mempool exposes transaction details",
      "KYC/AML requirements need identity verification without exposure",
      "Business logic may be commercially sensitive"
    ],
    durationMonths: 3,
    status: "not_started",
  }).returning();

  // Phase 1: Zero-Knowledge Proofs
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Zero-Knowledge Proof Implementation",
    description: "Verify user attributes (age, jurisdiction, accreditation) without revealing underlying data.",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "ZKP Circuit Design",
    description: "Design circuits for common verification needs.",
    expectedOutcome: "Users can prove 'I am over 18' without revealing birthdate or ID document.",
    linkedFeature: "crypto-shredding",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Identify Verification Needs", description: "List what must be proven", instructions: "Common proofs: Age >= 18, Jurisdiction in allowed list, Accredited investor status, Not on sanctions list, Account balance >= threshold.", priority: "critical", estimatedHours: 3, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Select ZKP Framework", description: "Choose proving system", instructions: "Options: Circom/SnarkJS (PLONK), Noir (Aztec), ZoKrates, Halo2. Consider: Proof size, Verification time on-chain, Developer ecosystem, Audit availability.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Design Age Verification Circuit", description: "Prove age without revealing birthdate", instructions: "Circuit inputs: Birthdate (private), Current date (public), Threshold age (public). Output: Boolean 'age >= threshold'. User submits proof, verifier learns only pass/fail.", priority: "critical", estimatedHours: 8, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Integrate with Tier 3 Vault", description: "Vault generates proofs from stored data", instructions: "Flow: User requests proof from Vault. Vault loads private data internally. Vault generates ZKP. Only proof leaves Vault. Original data never exposed.", priority: "critical", estimatedHours: 8, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "On-Chain Verifier",
    description: "Deploy smart contract that verifies ZKPs on-chain.",
    expectedOutcome: "DeFi protocols can gate access based on ZKP verification in a single transaction.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_2.id, title: "Deploy Verifier Contract", description: "On-chain ZKP verification", instructions: "Deploy verifier generated by ZKP framework. Contract function: verify(proof, public_inputs) returns bool. Gas-optimized for L2 deployment.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Integrate with Protocol", description: "Gate protocol access on ZKP", instructions: "Modify protocol entry point: require(AgeVerifier.verify(proof, [18, block.timestamp]), 'Age verification failed'). User submits proof with transaction.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Audit ZKP Implementation", description: "Security review of circuits", instructions: "Engage ZKP-specialized auditor. Review: Circuit soundness, No information leakage, Proof forgery resistance, Gas efficiency. Fix any findings.", priority: "critical", estimatedHours: 40, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 2: Off-Chain Anchoring
  const [phase2] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Off-Chain Anchoring System",
    description: "Keep sensitive business logic in Side-Vault. Post only Merkle roots on-chain as integrity proofs.",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Side-Vault Architecture",
    description: "Private compute environment for sensitive operations.",
    expectedOutcome: "Private trades, business logic execute off-chain. Only fingerprint posted on-chain.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_1.id, title: "Design Side-Vault Infrastructure", description: "Secure off-chain compute", instructions: "Side-Vault requirements: Encrypted at rest, HSM for signing, Isolated network, Comprehensive logging. Can be: Private cloud, TEE (Intel SGX), Validium.", priority: "critical", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Implement Merkle Tree", description: "Generate integrity proofs", instructions: "For each operation batch: Hash all transactions into Merkle tree. Root = fingerprint of entire batch. Publish root on-chain with batch ID.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Create Proof-of-Inclusion API", description: "Allow verification without revealing", instructions: "API endpoint: Given transaction ID, return Merkle proof. Anyone can verify 'this transaction is in batch X' without seeing other transactions.", priority: "high", estimatedHours: 4, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Regulatory Compliance Bridge",
    description: "Allow regulators to audit off-chain data when legally required.",
    expectedOutcome: "Regulators can verify compliance without public exposure of all transactions.",
    linkedFeature: "law-enforcement",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_2.id, title: "Design Regulator Portal", description: "Secure access for authorities", instructions: "Portal allows: Query specific transaction by ID (with warrant), Aggregate statistics (no individual data), Audit trail of all regulator queries.", priority: "high", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Implement Selective Disclosure", description: "Reveal only what is legally required", instructions: "With valid legal request: Disclose specific transaction details. Do not disclose: Other transactions, Other users, Unrelated data. Log all disclosures.", priority: "high", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Document Compliance Procedures", description: "Legal playbook for data requests", instructions: "Document: How to verify legal request validity, Approval workflow, What can/cannot be disclosed, User notification requirements (where permitted).", priority: "medium", estimatedHours: 4, orderIndex: 3, status: "not_started" },
  ]);

  return scenario;
}

export async function seedDeFiComplianceScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "DeFi Compliance Revolution";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));

  if (existing) {
    return existing;
  }

  // Create the main scenario - DeFi Compliance Revolution (UAE Federal Decree Law No. 6 of 2025)
  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "A 6-month compliance transformation addressing the UAE's Federal Decree Law No. 6 of 2025, which ends the 'just code' defense. This playbook helps DeFi protocols maintain decentralized nature while satisfying UAE, EU (MiCA), and US (GENIUS/CLARITY Acts) requirements.",
    companyType: "DeFi",
    userCount: 100000,
    durationMonths: 6,
    targetMarkets: ["UAE", "EU", "USA"],
    currentChallenges: [
      "Protocol offers lending, swapping, or stablecoin issuance",
      "No VASP Facilitator license for identifiable entities",
      "No Travel Rule integration for FATF compliance",
      "No real-time reserve attestation for MiCA/VARA",
      "Dual-mode frontend not implemented"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: Facilitation Audit (Month 1)
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "The Facilitation Audit",
    description: "UAE Article 61/62 captures anyone 'facilitating' a financial activity - including infrastructure providers and frontends. Identify and categorize all regulated activities.",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Activity Classification",
    description: "Identify if protocol offers lending, swapping, or stablecoin issuance.",
    expectedOutcome: "Complete inventory of regulated financial activities.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Enumerate Protocol Functions", description: "List all financial activities", instructions: "Document every smart contract function that: Moves value between parties, Provides lending/borrowing, Enables token swaps, Issues or manages stablecoins. Tag each as 'Regulated' or 'Non-Regulated'.", priority: "critical", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Map Jurisdiction Triggers", description: "Identify regulatory touchpoints", instructions: "For each function, determine: Which jurisdictions' users interact, What data is collected, Whether fiat on/off ramps exist. Create jurisdiction-to-function matrix.", priority: "critical", estimatedHours: 6, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Legal Opinion on Facilitation", description: "External counsel review", instructions: "Engage licensed UAE/EU/US counsel to opine on: Which activities trigger 'facilitation', Who qualifies as 'controller', Potential licensing requirements. Document all opinions.", priority: "critical", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Compliance Middleware Deployment",
    description: "Deploy IP-based screening at RPC/API layer forcing UAE/EU users through Sovereignty Portal.",
    expectedOutcome: "Regulated jurisdiction users must complete KYC before smart contract interaction.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_2.id, title: "Deploy Geo-Fence Middleware", description: "IP-based jurisdiction detection", instructions: "Halogate Solution: Deploy 'Compliance Middleware' at RPC/API layer. Screen UAE and EU IP addresses. Force through Sovereignty Portal for KYC before contract interaction.", priority: "critical", estimatedHours: 12, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Build Sovereignty Portal", description: "KYC gateway for regulated users", instructions: "Portal requirements: Collect required PII, Perform identity verification, Issue session tokens for authorized access, Log all access attempts. Integrate with existing KYC providers.", priority: "critical", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Configure VPN Detection", description: "Prevent jurisdiction bypass", instructions: "Implement VPN/proxy detection. For detected VPN users: Require additional verification, or Block access to regulated functions. Log all VPN attempts.", priority: "high", estimatedHours: 8, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 2: Interface Licensing (Months 2-3)
  const [phase2] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Licensing the Interface, Not the Code",
    description: "Regulators target identifiable entities (developers, foundations, labs). License the access points while keeping smart contracts immutable on-chain.",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Legal Entity Formation",
    description: "Establish licensable foundation or lab entity.",
    expectedOutcome: "Legal entity prepared for VASP Facilitator license application.",
    linkedFeature: "policy-library",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_1.id, title: "Form Company Foundation", description: "Create licensable legal entity", instructions: "Establish legal entity (Foundation/Lab) in UAE-friendly jurisdiction. Entity will: Apply for VASP Facilitator license, Own and operate websites/APIs, Maintain compliance obligations.", priority: "critical", estimatedHours: 40, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Apply for VASP Facilitator License", description: "UAE regulatory application", instructions: "Submit to VARA/SCA: Entity documentation, AML/CFT policies, Compliance officer appointment, Capital requirements proof (5M AED). Timeline: 3-6 months.", priority: "critical", estimatedHours: 80, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Document Code vs. Interface Separation", description: "Legal distinction framework", instructions: "Create legal memorandum: Smart contracts = immutable public code, Websites/APIs = regulated 'Financial Communications', Foundation owns interfaces not contracts. Preserve decentralization.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Dual-Mode Frontend Architecture",
    description: "Build 'Sovereign' mode for regulated users and 'Core' mode for permissionless access.",
    expectedOutcome: "Two operational modes serving both regulated and decentralized users.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_2.id, title: "Build Sovereign Mode", description: "Licensed mode for UAE/EU/US users", instructions: "Sovereign Mode features: Full KYC required, Consumer protections, Consent Receipts issued, Fiat ramps enabled. Available for: UAE, EU, US users.", priority: "critical", estimatedHours: 24, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Build Core Mode", description: "Permissionless mode for 'Green' jurisdictions", instructions: "Core Mode features: No KYC required, Decentralized access, Restricted from licensed activities (fiat-ramps), For: Jurisdictions without crypto regulations. Document which countries qualify.", priority: "high", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Implement Mode Switching Logic", description: "Automatic mode detection", instructions: "Mode selection: Detect user jurisdiction automatically, Route to appropriate mode, Allow mode switch with consent, Maintain separate compliance records per mode.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 3: Travel Rule Integration (Month 4)
  const [phase3] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Travel Rule Integration (FATF Compliance)",
    description: "For swaps >$1,000, sender/receiver data must be exchanged. Implement Privacy-Preserving KYC Oracle using Zero-Knowledge Proofs.",
    monthStart: 4,
    monthEnd: 4,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "ZKP-Based KYC Oracle",
    description: "User proves 'I am a KYC'd human over 18' without revealing passport to smart contract.",
    expectedOutcome: "PII stays in Tier 3 Vault, only ZKP 'Pass' sent to blockchain.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_1.id, title: "Design ZKP Circuit", description: "Prove KYC without revealing PII", instructions: "Halogate Solution: ZKP proves 'I am a KYC'd human over 18' without revealing passport. Circuit inputs: KYC provider attestation (private), User age (private), Current timestamp (public). Output: Boolean pass/fail.", priority: "critical", estimatedHours: 20, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Deploy Verifier Contract", description: "On-chain ZKP verification", instructions: "Deploy ZKP verifier to chain. Contract function: verifyKYCProof(proof, publicInputs). Returns true if proof valid. Gas-optimized for high-volume transactions.", priority: "critical", estimatedHours: 8, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Implement Tier 3 Vault Integration", description: "Secure PII storage", instructions: "PII (passport, address) stored in Halogate Tier 3 Vault. Only ZKP 'Pass' token transmitted on-chain. Vault provides: KYC attestation, Age verification, Jurisdiction confirmation.", priority: "critical", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Travel Rule Message Protocol",
    description: "Implement counterparty data exchange for qualifying transactions.",
    expectedOutcome: "Compliant sender/receiver data exchange for transactions >$1,000.",
    linkedFeature: "law-enforcement",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_2.id, title: "Integrate Travel Rule Provider", description: "VASP-to-VASP messaging", instructions: "Select Travel Rule provider (Notabene, Sygna, etc.). Integrate API for: Counterparty identification, Secure data exchange, Transaction correlation. Document all integrations.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Implement Threshold Detection", description: "Identify qualifying transactions", instructions: "Monitor all transactions. For swaps >$1,000: Trigger Travel Rule flow, Collect sender data, Request receiver data from counterparty VASP, Block if data incomplete.", priority: "high", estimatedHours: 8, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Audit Travel Rule Implementation", description: "Compliance verification", instructions: "External audit of Travel Rule implementation. Verify: All qualifying transactions captured, Data exchange is timely and complete, Records maintained for 5 years. Address any findings.", priority: "high", estimatedHours: 20, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 4: Reserve Attestation (Months 5-6)
  const [phase4] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Real-Time Reserve Attestation",
    description: "MiCA and VARA (UAE) require 1:1 backing for stablecoins/RWAs. Implement Proof of Reserves with daily automated reconciliation.",
    monthStart: 5,
    monthEnd: 6,
    orderIndex: 4,
    status: "not_started",
  }).returning();

  const [milestone4_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase4.id,
    name: "Proof of Reserves System",
    description: "Daily automated reconciliation between Tier 3 Vault (bank statements) and On-Chain Supply.",
    expectedOutcome: "Real-time proof that all issued tokens are 1:1 backed.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone4_1.id, title: "Connect Bank Account Feeds", description: "Automated reserve balance fetching", instructions: "Halogate Solution: Daily automated reconciliation. Connect custodian bank APIs. Fetch: Current balance, Transaction history, Account attestation. Store in Tier 3 Vault.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_1.id, title: "Build Reconciliation Engine", description: "On-chain vs. off-chain comparison", instructions: "Reconciliation compares: Total on-chain token supply, Total off-chain reserve balance. Generate: Match/mismatch status, Variance report, Historical trend. Run daily minimum.", priority: "critical", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_1.id, title: "Deploy Public Attestation Dashboard", description: "Transparency for users and regulators", instructions: "Public dashboard showing: Current reserve ratio, Last attestation timestamp, Attestor identity, Historical compliance. Automatically updated after each reconciliation.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone4_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase4.id,
    name: "Regulatory Reporting Automation",
    description: "Automated reporting to UAE VARA, EU regulators, and internal compliance.",
    expectedOutcome: "Compliance reports generated and submitted automatically.",
    linkedFeature: "policy-library",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone4_2.id, title: "Configure VARA Reporting", description: "UAE regulatory submissions", instructions: "Configure automated VARA reports: Monthly activity summary, Reserve attestation, AML/CFT statistics, Incident reports (if any). Use VARA-specified formats and channels.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_2.id, title: "Configure MiCA Reporting", description: "EU regulatory submissions", instructions: "For EU operations: Quarterly whitepaper updates, Annual audit reports, Significant incident notifications, Reserve composition disclosure. Match MiCA Article 22 requirements.", priority: "critical", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_2.id, title: "Build Penalty Risk Dashboard", description: "Non-compliance exposure tracking", instructions: "Track penalty exposure: UAE: Up to 1B AED (~$272M) + imprisonment, EU: Up to 10% global turnover, USA: Broker-dealer charges + 1:1 restitution. Alert on approaching thresholds.", priority: "high", estimatedHours: 8, orderIndex: 3, status: "not_started" },
  ]);

  return scenario;
}

export async function seedPostQuantumScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Post-Quantum Cryptographic Transition";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));

  if (existing) {
    return existing;
  }

  // Create the main scenario - Post-Quantum Cryptographic Transition (SEC Spring 2025 Agenda)
  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "A 12-month cryptographic modernization program addressing the SEC's Spring 2025 'Modernizing Custody' agenda. Prepares for Quantum Supremacy by inventorying Classic algorithms (RSA, ECC) and piloting Hybrid encryption with post-quantum algorithms (Kyber, Dilithium).",
    companyType: "Enterprise",
    userCount: 50000,
    durationMonths: 12,
    targetMarkets: ["Global"],
    currentChallenges: [
      "Harvest Now, Decrypt Later threat is real",
      "No inventory of cryptographic algorithms in use",
      "Classic algorithms (RSA, ECC) vulnerable to quantum attack",
      "No hybrid encryption strategy",
      "SEC custody modernization requirements approaching"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: Cryptographic Inventory (Months 1-3)
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Cryptographic Inventory",
    description: "Map every cryptographic asset and algorithm in use across the organization. Identify Classic vs. Quantum-Resistant algorithms.",
    monthStart: 1,
    monthEnd: 3,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Algorithm Discovery",
    description: "Scan all systems for cryptographic algorithm usage.",
    expectedOutcome: "Complete inventory of all encryption algorithms in production.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Deploy Crypto Scanner", description: "Automated algorithm detection", instructions: "Deploy scanning tools to identify: RSA key sizes (1024, 2048, 4096), ECC curves (P-256, P-384, secp256k1), AES modes (GCM, CBC, CTR), Hash functions (SHA-256, SHA-3, MD5). Tag each as 'Classic' or 'Quantum-Safe'.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Inventory Key Management Systems", description: "Map HSMs and key stores", instructions: "Document all: Hardware Security Modules (HSMs), Key Management Services (AWS KMS, Azure Key Vault), Certificate Authorities, Blockchain wallet encryption. Note key rotation policies.", priority: "critical", estimatedHours: 12, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Classify Data Sensitivity", description: "Prioritize by HNDL risk", instructions: "For each encrypted dataset: Classify sensitivity (public, internal, confidential, secret), Estimate 'shelf life' (how long must it remain secret?), Calculate HNDL risk (Harvest Now, Decrypt Later exposure).", priority: "high", estimatedHours: 8, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Quantum Risk Assessment",
    description: "Evaluate which assets are most vulnerable to quantum attack.",
    expectedOutcome: "Risk-ranked list of cryptographic assets requiring migration.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_2.id, title: "Calculate Q-Day Exposure", description: "Timeline to quantum threat", instructions: "For each Classic algorithm: Estimate years until quantum break (RSA-2048 ~10-15 years), Calculate data shelf life, Flag 'Urgent' if shelf life > Q-Day estimate. Prioritize long-lived secrets.", priority: "critical", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Map Crypto Dependencies", description: "Third-party exposure", instructions: "Identify cryptographic dependencies in: Cloud providers, Payment processors, Identity providers, Blockchain networks. Request PQC roadmaps from critical vendors.", priority: "high", estimatedHours: 12, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Document Migration Priorities", description: "Create PQC roadmap", instructions: "Generate prioritized migration plan: Tier 1 (Immediate): Long-lived secrets with HNDL risk, Tier 2 (2026): Customer PII and financial data, Tier 3 (2027): General operational data.", priority: "high", estimatedHours: 6, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 2: Hybrid Encryption Pilot (Months 4-8)
  const [phase2] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Hybrid Encryption Pilot",
    description: "Layer post-quantum algorithms (Kyber, Dilithium) over existing AES-256 encryption. Test performance and compatibility.",
    monthStart: 4,
    monthEnd: 8,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Algorithm Selection",
    description: "Choose NIST-approved post-quantum algorithms for pilot.",
    expectedOutcome: "Selected PQC algorithms for key encapsulation and signatures.",
    linkedFeature: "encryption-keys",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_1.id, title: "Evaluate ML-KEM (Kyber)", description: "Key encapsulation mechanism", instructions: "Test NIST ML-KEM (formerly Kyber): Key sizes (ML-KEM-768, ML-KEM-1024), Performance benchmarks, Integration with existing TLS, Compatibility with HSMs.", priority: "critical", estimatedHours: 20, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Evaluate ML-DSA (Dilithium)", description: "Digital signature algorithm", instructions: "Test NIST ML-DSA (formerly Dilithium): Signature sizes and speed, Blockchain transaction signing, Code signing applications, Certificate chain implications.", priority: "critical", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Design Hybrid Protocol", description: "Classic + PQC layering", instructions: "Create hybrid protocol: Classic algorithm (RSA/ECC) + PQC algorithm, Both must be broken for compromise, Maintain backward compatibility, Document failover procedures.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Pilot Deployment",
    description: "Deploy hybrid encryption in controlled environment.",
    expectedOutcome: "Working hybrid encryption for Tier 1 assets.",
    linkedFeature: "encryption-keys",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_2.id, title: "Deploy Hybrid TLS", description: "Transport layer security", instructions: "Implement hybrid TLS 1.3: Configure servers for hybrid key exchange, Test with major browsers and clients, Monitor performance impact, Document fallback procedures.", priority: "critical", estimatedHours: 24, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Hybrid Vault Encryption", description: "Data at rest protection", instructions: "Upgrade Tier 3 Vault encryption: Layer ML-KEM over AES-256-GCM, Test key rotation procedures, Verify backup/restore with hybrid keys, Benchmark throughput impact.", priority: "critical", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Document Performance Baseline", description: "Measure impact", instructions: "Record performance metrics: Encryption/decryption latency, Key generation time, Signature verification speed, Storage overhead. Compare to Classic-only baseline.", priority: "high", estimatedHours: 8, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 3: Production Rollout (Months 9-12)
  const [phase3] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Production Rollout & Governance",
    description: "Migrate Tier 1 assets to hybrid encryption. Establish ongoing crypto-agility governance.",
    monthStart: 9,
    monthEnd: 12,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Tier 1 Migration",
    description: "Migrate highest-priority assets to hybrid encryption.",
    expectedOutcome: "All HNDL-risk assets protected with quantum-resistant encryption.",
    linkedFeature: "encryption-keys",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_1.id, title: "Migrate Long-Lived Secrets", description: "Highest HNDL risk assets", instructions: "Priority migration: Master keys and root certificates, Customer wallet encryption keys, Long-term API secrets, Regulatory-protected data. Verify each migration.", priority: "critical", estimatedHours: 32, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Update Key Rotation Policies", description: "PQC-aware lifecycle", instructions: "Revise key management: Shorter rotation cycles for Classic-only keys, Hybrid keys can have longer lifecycles, Automated rotation with PQC support, Emergency re-key procedures.", priority: "high", estimatedHours: 12, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Audit Migration Completeness", description: "Verify no gaps", instructions: "Conduct post-migration audit: Verify all Tier 1 assets migrated, Test decryption with hybrid keys, Confirm no Classic-only exposure, Document any exceptions.", priority: "high", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Crypto-Agility Framework",
    description: "Establish ongoing governance for cryptographic modernization.",
    expectedOutcome: "Sustainable process for future algorithm transitions.",
    linkedFeature: "policy-library",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_2.id, title: "Establish Crypto Review Board", description: "Governance structure", instructions: "Create Crypto Review Board: Quarterly algorithm risk reviews, Vendor PQC roadmap tracking, NIST/industry standard monitoring, Budget for ongoing migration.", priority: "high", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Build Algorithm Abstraction Layer", description: "Future-proof architecture", instructions: "Design crypto abstraction: Algorithm-agnostic interfaces, Hot-swappable implementations, Configuration-driven algorithm selection, Zero-downtime rotation support.", priority: "high", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Document SEC Compliance", description: "Regulatory attestation", instructions: "Prepare SEC compliance documentation: Cryptographic inventory (current state), PQC migration roadmap, Risk assessment methodology, Governance framework. Ready for custody modernization audit.", priority: "critical", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  return scenario;
}

export async function seedAgenticAIScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "Agentic AI Governance (NHI Framework)";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));

  if (existing) {
    return existing;
  }

  // Create the main scenario - Agentic AI Governance (NHI Framework)
  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "A 6-month program to establish Machine-to-Human Attestation for autonomous AI agents. Creates 'Agent Passports' that cryptographically link AI bots to their owner's KYC, ensuring clear liability chains as required by GENIUS Act and MiCA extensions.",
    companyType: "DeFi",
    userCount: 100000,
    durationMonths: 6,
    targetMarkets: ["Global", "UAE", "EU", "USA"],
    currentChallenges: [
      "85% of enterprises deploying autonomous AI agents by 2026",
      "AI agents trading, lending, and managing DAOs",
      "No linkage between Non-Human Identities (NHI) and human Principals",
      "GENIUS Act and MiCA expanding to cover AI agent activities",
      "Liability unclear when AI agents 'break the law'"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: NHI Identity Framework (Months 1-2)
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "NHI Identity Framework",
    description: "Design the Non-Human Identity (NHI) architecture that links AI agents to human principals through cryptographic attestation.",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Agent Passport Design",
    description: "Define the cryptographic structure of Agent Passports.",
    expectedOutcome: "Agent Passport specification stored in Tier 3 Vault.",
    linkedFeature: "encryption-keys",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Define Agent Identity Schema", description: "NHI data structure", instructions: "Agent Passport contains: Unique Agent ID (UUID v7), Agent Type (trading, lending, governance, oracle), Capability Scope (what actions allowed), Creation timestamp, Expiration policy.", priority: "critical", estimatedHours: 12, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Design Principal Linkage", description: "Human accountability chain", instructions: "Link Agent to Principal: Principal's KYC ID (from Tier 3 Vault), Delegation certificate (what Principal authorized), Revocation mechanism, Liability acceptance signature.", priority: "critical", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Implement Cryptographic Binding", description: "Tamper-proof attestation", instructions: "Cryptographic binding: Agent's signing key generated in HSM, Principal signs Agent Passport with their identity key, Passport hash anchored on-chain, Revocation published to on-chain registry.", priority: "critical", estimatedHours: 20, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Agent Registry Infrastructure",
    description: "Build the registry for Agent Passport storage and lookup.",
    expectedOutcome: "Operational Agent Registry with on-chain anchoring.",
    linkedFeature: "data-inventory",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_2.id, title: "Deploy Agent Registry Contract", description: "On-chain identity anchor", instructions: "Smart contract functions: registerAgent(passportHash, principalId), revokeAgent(agentId, reason), lookupAgent(agentId) returns (principalId, status), Events for compliance monitoring.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Build Vault Agent Storage", description: "Off-chain passport details", instructions: "Tier 3 Vault storage: Full Agent Passport (encrypted), Principal KYC linkage, Activity audit trail, Capability change history. API for authorized lookups.", priority: "critical", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Implement Lookup APIs", description: "Query agent-principal relationships", instructions: "API endpoints: GET /api/agents/:agentId - Agent status and type, GET /api/agents/:agentId/principal - Principal identity (auth required), POST /api/agents/verify - Verify agent signature.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 2: Agent Lifecycle Management (Months 3-4)
  const [phase2] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Agent Lifecycle Management",
    description: "Implement creation, delegation, monitoring, and revocation of AI agent identities.",
    monthStart: 3,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Agent Onboarding Flow",
    description: "Principal-controlled agent creation and delegation.",
    expectedOutcome: "Self-service agent creation with KYC verification.",
    linkedFeature: "dsar-management",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_1.id, title: "Build Agent Creation Portal", description: "Principal self-service", instructions: "Portal allows Principal to: Create new Agent Passport, Define capability scope, Set expiration and limits, Accept liability terms, Generate Agent signing keys.", priority: "critical", estimatedHours: 24, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Implement Delegation Limits", description: "Constrain agent authority", instructions: "Configurable limits: Maximum transaction value, Allowed protocols/contracts, Geographic restrictions, Time-of-day constraints, Rate limits per hour/day.", priority: "high", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "KYC Verification Gate", description: "Principal identity check", instructions: "Before agent creation: Verify Principal's KYC is current, Check Principal's risk tier, Validate Principal not on sanctions list, Log creation for audit trail.", priority: "critical", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Agent Activity Monitoring",
    description: "Real-time monitoring of agent actions with anomaly detection.",
    expectedOutcome: "Continuous monitoring with automatic alerts.",
    linkedFeature: "audit-logs",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_2.id, title: "Deploy Activity Logger", description: "Comprehensive audit trail", instructions: "Log every agent action: Transaction hash and timestamp, Contract and function called, Value transferred, Gas used, Success/failure status. Store in tamper-evident log.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Build Anomaly Detection", description: "Behavioral monitoring", instructions: "Detect anomalies: Unusual transaction patterns, Limit violations, Interactions with flagged addresses, Activity outside normal hours, Sudden behavior changes.", priority: "high", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Implement Auto-Revocation", description: "Emergency circuit breaker", instructions: "Automatic revocation triggers: Sanctions list match, Principal KYC expiration, Anomaly score threshold, Principal manual revocation, Regulatory order received.", priority: "critical", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 3: Regulatory Compliance (Months 5-6)
  const [phase3] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Regulatory Compliance & Reporting",
    description: "Implement GENIUS Act and MiCA compliance for AI agent activities.",
    monthStart: 5,
    monthEnd: 6,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Liability Chain Documentation",
    description: "Clear documentation of agent-principal liability relationships.",
    expectedOutcome: "Auditable liability chain for every agent action.",
    linkedFeature: "policy-library",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_1.id, title: "Generate Liability Reports", description: "Agent accountability records", instructions: "For each agent: Total transaction volume, Actions by category, Limit utilization, Principal liability exposure, Compliance status. Available for regulator requests.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Implement Subpoena Response", description: "Law enforcement cooperation", instructions: "Response procedures: Identify agent from transaction, Retrieve Agent Passport, Link to Principal KYC, Provide activity history, Log disclosure for audit.", priority: "high", estimatedHours: 12, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Document Legal Framework", description: "Terms and attestations", instructions: "Legal documentation: Agent Terms of Service, Principal Liability Agreement, Regulatory compliance attestation, Insurance requirements, Dispute resolution process.", priority: "high", estimatedHours: 8, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Regulatory Reporting Automation",
    description: "Automated reporting to regulators on AI agent activities.",
    expectedOutcome: "Compliance reports generated for GENIUS Act and MiCA.",
    linkedFeature: "audit-logs",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_2.id, title: "Configure GENIUS Act Reports", description: "US regulatory submissions", instructions: "GENIUS Act compliance: Total agent count and types, Transaction volumes by category, Revocation events and reasons, Principal verification status, Incident summaries.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Configure MiCA NHI Reports", description: "EU regulatory submissions", instructions: "MiCA AI agent reporting: Agent registry attestation, Cross-border activity summary, Risk management documentation, Consumer protection measures, Annual audit results.", priority: "critical", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Build Principal Dashboard", description: "Self-service compliance view", instructions: "Dashboard for Principals: All their agents and status, Activity summaries, Liability exposure, Compliance alerts, Self-service revocation.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  return scenario;
}

export async function seedTradFiOnRampScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "TradFi Institutional On-Ramp";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));

  if (existing) {
    return existing;
  }

  // Create the main scenario - TradFi Institutional On-Ramp
  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "A 9-month program to build institutional-grade infrastructure for traditional finance integration. Addresses the 2026 'Institutional On-Shoring' trend with privacy-focused chain integration, tokenization support, and enterprise compliance frameworks.",
    companyType: "Enterprise",
    userCount: 10000,
    durationMonths: 9,
    targetMarkets: ["Global", "USA", "EU", "Singapore"],
    currentChallenges: [
      "Major banks choosing privacy-focused chains (Canton Network)",
      "Tokenization of real-world assets accelerating",
      "Institutional investors require enterprise-grade custody",
      "Regulatory clarity creating institutional demand",
      "Need for privacy + compliance simultaneously"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: Institutional Identity Layer (Months 1-3)
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Institutional Identity Layer",
    description: "Build enterprise-grade identity and KYC infrastructure that satisfies institutional compliance requirements.",
    monthStart: 1,
    monthEnd: 3,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Institutional KYC Framework",
    description: "Enhanced KYC for institutional investors and counterparties.",
    expectedOutcome: "Institutional-grade identity verification system.",
    linkedFeature: "dsar-management",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Deploy Institutional KYC Portal", description: "Enterprise onboarding", instructions: "Portal supports: Corporate entity verification, Ultimate Beneficial Owner (UBO) identification, Board resolution documentation, Authorized signatory management, Multi-level approval workflows.", priority: "critical", estimatedHours: 32, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Integrate KYC Providers", description: "Third-party verification", instructions: "Integrate with: Refinitiv World-Check, Dow Jones Risk & Compliance, LexisNexis Risk Solutions, Bureau van Dijk (Orbis). Support continuous monitoring.", priority: "critical", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Build Accreditation Verification", description: "Qualified investor checks", instructions: "Verify accreditation: SEC Qualified Institutional Buyer (QIB), EU Professional Investor classification, Singapore Accredited Investor, Wealth/income verification documentation.", priority: "high", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    phaseId: phase1.id,
    name: "Counterparty Risk Management",
    description: "Continuous monitoring and risk scoring of institutional counterparties.",
    expectedOutcome: "Real-time counterparty risk dashboard.",
    linkedFeature: "audit-logs",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone1_2.id, title: "Build Risk Scoring Engine", description: "Counterparty assessment", instructions: "Risk factors: Credit rating, Regulatory status, Sanctions exposure, Adverse media, Transaction history. Generate composite risk score with explanation.", priority: "critical", estimatedHours: 20, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone1_2.id, title: "Implement Continuous Monitoring", description: "Ongoing due diligence", instructions: "Monitor for: Rating changes, Regulatory actions, Sanctions updates, Beneficial ownership changes, Adverse news. Alert on material changes.", priority: "high", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone1_2.id, title: "Configure Risk Limits", description: "Exposure management", instructions: "Set limits by: Individual counterparty, Country/region, Industry sector, Risk tier. Automatic blocking when limits exceeded.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 2: Privacy-Preserving Settlement (Months 4-6)
  const [phase2] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Privacy-Preserving Settlement",
    description: "Implement confidential transaction and settlement infrastructure that protects institutional trading strategies while maintaining regulatory compliance.",
    monthStart: 4,
    monthEnd: 6,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Confidential Transaction Layer",
    description: "Enable private transactions that hide amounts and parties from public view.",
    expectedOutcome: "Transaction privacy with selective disclosure for regulators.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_1.id, title: "Deploy Confidential Transfers", description: "Hidden amounts and parties", instructions: "Implement: Pedersen commitments for amount hiding, Stealth addresses for recipient privacy, Ring signatures for sender privacy, Selective disclosure keys for auditors.", priority: "critical", estimatedHours: 32, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Build Auditor Access System", description: "Regulator transparency", instructions: "Auditor capabilities: View keys for specific transactions, Aggregate volume reporting, Compliance attestation generation, Real-time monitoring feeds.", priority: "critical", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_1.id, title: "Implement Settlement Finality", description: "Instant settlement confirmation", instructions: "Settlement guarantees: Atomic transaction execution, Finality within 2 seconds, Rollback protection, Settlement confirmation receipts.", priority: "high", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    phaseId: phase2.id,
    name: "Tokenization Infrastructure",
    description: "Support for tokenized real-world assets (RWA) with privacy controls.",
    expectedOutcome: "Institutional-grade tokenization platform.",
    linkedFeature: "data-inventory",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone2_2.id, title: "Build Asset Tokenization Engine", description: "RWA issuance platform", instructions: "Support tokenization of: Bonds and fixed income, Real estate, Private equity, Trade finance, Commodities. Include legal wrapper documentation.", priority: "critical", estimatedHours: 40, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Implement Transfer Restrictions", description: "Compliance-enforced trading", instructions: "Enforce: Investor accreditation checks, Holding period requirements, Jurisdictional restrictions, Ownership concentration limits, Blackout period compliance.", priority: "critical", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone2_2.id, title: "Deploy Dividend/Coupon Engine", description: "Automated distributions", instructions: "Distribution capabilities: Scheduled payment execution, Tax withholding automation, Multi-currency support, Fractional share handling, Payment confirmation receipts.", priority: "high", estimatedHours: 20, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 3: Enterprise Integration (Months 7-9)
  const [phase3] = await db.insert(playbookPhases).values({
    scenarioId: scenario.id,
    name: "Enterprise Integration & Custody",
    description: "Connect to institutional custody, banking, and reporting systems.",
    monthStart: 7,
    monthEnd: 9,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Custody Integration",
    description: "Integration with institutional custody providers.",
    expectedOutcome: "Seamless custody provider connectivity.",
    linkedFeature: "encryption-keys",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_1.id, title: "Integrate Major Custodians", description: "Custody connectivity", instructions: "Integrate with: Fireblocks, BitGo, Anchorage Digital, Coinbase Custody, Bank of New York Mellon. Support MPC and HSM custody models.", priority: "critical", estimatedHours: 40, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Implement Sub-Custody", description: "Multi-level custody support", instructions: "Sub-custody features: Segregated accounts per client, Bankruptcy remote structures, Insurance attestation, SOC 2 compliance verification.", priority: "high", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_1.id, title: "Build Custody Reporting", description: "Position and NAV reporting", instructions: "Reporting capabilities: Real-time position updates, End-of-day NAV calculations, Historical transaction reports, Tax lot tracking, Audit-ready exports.", priority: "high", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    phaseId: phase3.id,
    name: "Banking & Reporting Integration",
    description: "Connect to traditional banking rails and institutional reporting systems.",
    expectedOutcome: "Fiat on/off ramps and regulatory reporting.",
    linkedFeature: "policy-library",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { milestoneId: milestone3_2.id, title: "Deploy Fiat Rails", description: "Banking connectivity", instructions: "Payment rails: SWIFT/Wire integration, ACH/SEPA support, FX conversion service, Correspondent banking relationships, Real-time payment status.", priority: "critical", estimatedHours: 32, orderIndex: 1, status: "not_started" },
    { milestoneId: milestone3_2.id, title: "Build Institutional Reporting", description: "Enterprise data feeds", instructions: "Reporting formats: SWIFT MT messages, ISO 20022 compliance, FIX protocol support, Custom API feeds, Scheduled report delivery.", priority: "high", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { milestoneId: milestone3_2.id, title: "Implement Tax Reporting", description: "Global tax compliance", instructions: "Tax reporting: 1099/1042-S (US), DAC6/DAC7 (EU), CRS/FATCA, Cost basis methods, Tax lot optimization. Integration with tax software.", priority: "high", estimatedHours: 20, orderIndex: 3, status: "not_started" },
  ]);

  return scenario;
}

export async function seedZKPKYCScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "ZKP-KYC Compliance";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));

  if (existing) {
    return existing;
  }

  // Create the main scenario - ZKP-KYC Compliance (Privacy-Preserving Identity)
  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "A 4-month program to implement privacy-preserving Know Your Customer (KYC) using Zero-Knowledge Proofs. Transforms traditional 'honeypot' identity collection into cryptographic verification that proves compliance without revealing personal data.",
    companyType: "DeFi",
    userCount: 100000,
    durationMonths: 4,
    targetMarkets: ["Global", "EU", "USA", "UAE"],
    currentChallenges: [
      "Traditional KYC creates 'honeypot' data breach risks",
      "Users hate sharing passports with every protocol",
      "MiCA and GENIUS Act require identity but allow privacy",
      "Travel Rule compliance for transfers over $1,000",
      "Need tiered access without excessive friction"
    ],
    status: "not_started",
  }).returning();

  // Phase 1: ZKP Identity Infrastructure (Months 1-2)
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "ZKP Identity Infrastructure",
    codename: "Credential",
    description: "Build the Zero-Knowledge Proof identity system where users verify once and prove compliance without revealing personal data.",
    focus: "Identity, Verification, ZKP",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Verifiable Credential System",
    description: "Deploy the identity provider and credential issuance system.",
    expectedOutcome: "Users can obtain Verifiable Credentials (VCs) from trusted providers.",
    linkedFeature: "encryption-keys",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Deploy Halogate Identity Provider", description: "Trusted credential issuer", instructions: "The Identity Provider: Accepts KYC documents from users, Performs liveness and document verification, Issues cryptographically signed Verifiable Credentials (W3C VC format), Stores PII in Tier 3 Vault only. User's wallet receives the VC.", priority: "critical", estimatedHours: 32, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Integrate Third-Party IdPs", description: "Federated identity support", instructions: "Support multiple identity sources: Partner KYC providers (Jumio, Onfido, Sumsub), Bank-issued digital identities, Government eID systems (EU eIDAS), Mobile secure enclaves (Apple/Google). All issue compatible VCs.", priority: "high", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Build Credential Wallet Integration", description: "User-held credentials", instructions: "Wallet integration: Users store VCs in their crypto wallet, VC contains: issuer signature, claims hash, expiration, Support MetaMask Snaps, WalletConnect, Rainbow, Users can revoke/refresh their own credentials.", priority: "critical", estimatedHours: 20, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "ZKP Proof Generation",
    description: "Enable wallets to generate Zero-Knowledge Proofs from Verifiable Credentials.",
    expectedOutcome: "Users can prove 'YES I am compliant' without revealing identity.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_2.id, title: "Deploy ZK Circuit Library (Privado ID)", description: "Proof templates using credentialAtomicQuerySigV2", instructions: "Use Privado ID (formerly Polygon ID) as ZKP infrastructure. Define kycRequest with: circuitId='credentialAtomicQuerySigV2', allowedIssuers (trusted KYC provider DIDs), context schema URL, credentialSubject queries like {is_verified: {$eq: true}, country_code: {$nin: ['KP','IR','SY']}}. Pre-built circuits for: sanctions check, age verification, KYC status, accredited investor. No personal data revealed.", priority: "critical", estimatedHours: 40, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Build QR Code Verification Flow", description: "Frontend proof request with instant verification", instructions: "Implement triggerVerification(): Generate unique request ID, Build kycRequest JSON with circuitId and query conditions, Display QR code for user to scan with Privado ID wallet, Wallet generates proof locally (< 10 seconds), Proof submitted to smart contract. Legacy KYC: hours/days. Halogate ZKP: instant verification. User scans, proves, transacts.", priority: "critical", estimatedHours: 32, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Deploy Nullifier-Based Verifier Contract", description: "Sybil-resistant on-chain verification", instructions: "Solidity contract pattern: IZKPVerifier interface, mapping(uint256 => bool) usedNullifiers for double-KYC prevention. depositFunds(amount, ZKProof proof): verify proof via verifier.verify(proof), check !usedNullifiers[proof.nullifier], mark nullifier used, proceed with transaction. Nullifier = unique ID proving person is unique without revealing identity. Zero data storage - only 'Pass' hash stored.", priority: "high", estimatedHours: 16, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 2: Travel Rule Automation (Month 2-3)
  const [phase2] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Travel Rule Automation",
    codename: "Handshake",
    description: "Implement FATF Travel Rule compliance for transfers over $1,000 using secure VASP-to-VASP identity handshakes.",
    focus: "Compliance, FATF, VASP",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Transaction Threshold Detection",
    description: "Automatically detect transactions requiring Travel Rule compliance.",
    expectedOutcome: "All transfers over $1,000 flagged for Travel Rule processing.",
    linkedFeature: "audit-logs",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_1.id, title: "Deploy Threshold Monitor", description: "Real-time transaction scanning", instructions: "Vault API (P-02) integration: Monitor all outgoing transactions, Flag transfers over $1,000 (or local equivalent), Calculate USD value at time of transaction, Account for multi-hop transactions, Queue flagged transactions for Travel Rule.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Build VASP Registry", description: "Known counterparty database", instructions: "VASP Registry contains: Known VASP identifiers and endpoints, Travel Rule protocol capabilities (IVMS101, TRP, OpenVASP), Regulatory status and licenses, Compliance rating. Auto-lookup receiving address.", priority: "high", estimatedHours: 12, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Implement Unhosted Wallet Detection", description: "Non-custodial address handling", instructions: "For transfers to unhosted wallets: Require sender declaration of ownership, Collect receiving party information manually, Store attestation in Tier 3 Vault, Flag for enhanced monitoring if unverified.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "VASP Identity Handshake",
    description: "Secure exchange of originator/beneficiary information between VASPs.",
    expectedOutcome: "Automated, encrypted PII exchange for Travel Rule compliance.",
    linkedFeature: "encryption-keys",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_2.id, title: "Implement IVMS101 Protocol", description: "Standard message format", instructions: "IVMS101 (InterVASP Messaging Standard): Originator name, address, account, Beneficiary name, address, account, Transaction reference, Encrypted with recipient VASP's public key. Sent via secure API.", priority: "critical", estimatedHours: 24, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Build Secure Tunnel", description: "Encrypted VASP-to-VASP channel", instructions: "Secure channel features: mTLS authentication between VASPs, End-to-end encryption (separate from TLS), Message signing for non-repudiation, Async retry with acknowledgment, Audit trail in both Tier 3 Vaults.", priority: "critical", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Deploy Travel Rule Dashboard", description: "Compliance monitoring", instructions: "Dashboard shows: Pending Travel Rule transactions, Handshake status (initiated/completed/failed), Counterparty response times, Compliance rate metrics, Escalation for failed handshakes.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  // Phase 3: Tiered KYC System (Months 3-4)
  const [phase3] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenario.id,
    name: "Tiered KYC System",
    codename: "Gate",
    description: "Implement risk-based access tiers that match verification requirements to activity levels, reducing friction for low-risk users.",
    focus: "Risk-Based Access, Tiers, Limits",
    monthStart: 3,
    monthEnd: 4,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Tier Definition & Gates",
    description: "Define activity limits and verification requirements for each tier.",
    expectedOutcome: "Four-tier system with clear progression paths.",
    linkedFeature: "dsar-management",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_1.id, title: "Configure Tier 0 (Explore)", description: "Minimal verification", instructions: "Tier 0 limits: Activity < $100/day, Requirements: Email or social auth only, Access: View-only, small swaps, DeFi exploration, Gate: ZKP proof of 'not on sanctions list' (email-derived).", priority: "critical", estimatedHours: 8, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Configure Tier 1 (Standard)", description: "Basic KYC", instructions: "Tier 1 limits: Activity < $10k/year, Requirements: Liveness check + ID document, Access: Standard DeFi (swaps, staking, lending), Gate: ZKP proof of 'KYC verified human from non-sanctioned country'.", priority: "critical", estimatedHours: 8, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Configure Tier 2 & 3 (Enhanced)", description: "Full and institutional KYC", instructions: "Tier 2: < $100k/year, Source of funds declaration, Full DeFi access. Tier 3: Unlimited, Accredited investor proof, Institutional documentation, Full access + governance rights. Each tier has corresponding ZKP gates.", priority: "critical", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Dynamic Tier Enforcement",
    description: "Real-time tier checking and automatic limit enforcement.",
    expectedOutcome: "Seamless tier-based access control across all protocol interactions.",
    linkedFeature: "smart-contract-audit",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_2.id, title: "Deploy Tier Gate Contract", description: "On-chain access control", instructions: "Smart contract functions: checkTier(address) returns (tier, limits), verifyAndExecute(action, proof) - tier-gated execution, Modifier: requireTier(minTier) for protocol functions, Events for tier changes and limit approaching.", priority: "critical", estimatedHours: 24, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Build Limit Tracking System", description: "Rolling activity aggregation", instructions: "Track per-user: Daily rolling transaction volume, Annual rolling transaction volume, Approaching-limit warnings (80%, 95%), Automatic tier upgrade prompts, Cooldown periods for limit resets.", priority: "high", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Implement Upgrade Flow", description: "Seamless tier progression", instructions: "Upgrade experience: In-app prompts when limits approached, One-click verification upgrade path, No re-verification of existing data, Instant tier upgrade upon completion, Notification of new capabilities.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
  ]);

  return scenario;
}

export async function seedDSARAutomationScenario(orgProfileId: string): Promise<PlaybookScenario> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const scenarioName = "DSAR Automation";
  
  // Check if already seeded for this org
  const [existing] = await db.select()
    .from(playbookScenarios)
    .where(and(
      eq(playbookScenarios.name, scenarioName),
      eq(playbookScenarios.orgProfileId, orgProfileId)
    ));

  if (existing) {
    return existing;
  }

  // Create the main scenario - DSAR Automation
  const [scenario] = await db.insert(playbookScenarios).values({
    orgProfileId,
    name: scenarioName,
    description: "Automate Data Subject Access Requests (DSARs) from intake to completion. Includes identity verification, automated data discovery, redaction, and secure delivery.",
    companyType: "Enterprise",
    userCount: 50000,
    durationMonths: 6,
    targetMarkets: ["Global", "EU", "USA"],
    currentChallenges: [
      "Manual DSAR processing is slow and expensive",
      "Risk of manual errors and data leaks",
      "Strict regulatory deadlines (30-45 days)",
      "Data spread across multiple fragmented systems",
      "Verification of identity is inconsistent"
    ],
    status: "not_started",
  }).returning();

  const scenarioId = scenario.id;

  // Phase 1: DSAR Request Intake & Verification (Month 1)
  const [phase1] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenarioId,
    name: "Phase 1: DSAR Request Intake & Verification",
    codename: "The Gateway",
    description: "Establish a streamlined intake system for Data Subject Access Requests with automated identity verification, request validation, and tracking setup. This phase ensures every request is properly captured, authenticated, and assigned within SLA deadlines.",
    focus: "Intake, Identity Verification, Request Tracking",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
  }).returning();

  const [milestone1_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Multi-Channel Intake Portal",
    description: "Deploy a unified intake system that accepts DSARs via web form, email, API, and in-app requests with automatic classification.",
    expectedOutcome: "All DSAR requests captured in a single system with automatic ticket creation and SLA timer initiation.",
    linkedFeature: "dsar-management",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_1.id, title: "Deploy DSAR Web Portal", description: "Create public-facing request submission form", instructions: "Build a GDPR/CCPA compliant web form with: Request type selection (access, erasure, portability, rectification), Identity fields (name, email, account identifiers), Jurisdiction selection for regulatory routing, File upload for identity verification documents. Form must be accessible and mobile-responsive.", priority: "critical", estimatedHours: 12, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Configure Email Intake Parser", description: "Auto-process DSARs sent via email", instructions: "Set up email intake at privacy@domain.com: NLP-based request type classification, Auto-extract sender identity from email headers, Create draft ticket with extracted information, Flag ambiguous requests for human review. Integrate with existing email security.", priority: "high", estimatedHours: 8, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Build API Intake Endpoint", description: "Programmatic DSAR submission", instructions: "Create REST API endpoint /api/dsar/submit: Accept JSON payload with request details, Return unique ticket ID and estimated completion date, Webhook callback for status updates, Rate limiting to prevent abuse. Document API for partner integrations.", priority: "medium", estimatedHours: 6, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_1.id, title: "Implement Request Classification", description: "Auto-categorize and prioritize requests", instructions: "Build classification engine: Identify request type from free-text descriptions, Detect jurisdiction from location/IP/stated residence, Calculate SLA deadline (30 days GDPR, 45 days CCPA), Assign priority based on request age and complexity. Route to appropriate queue.", priority: "high", estimatedHours: 10, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone1_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase1.id,
    name: "Identity Verification System",
    description: "Implement automated identity verification to confirm requesters are who they claim to be before processing their DSAR.",
    expectedOutcome: "95%+ of identity verifications automated, with fraud detection and escalation for suspicious requests.",
    linkedFeature: "encryption-keys",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone1_2.id, title: "Deploy Email Verification Flow", description: "Confirm requester owns the email address", instructions: "Send verification email with: Unique one-time link (expires in 24 hours), Magic code for manual entry, Clear instructions in multiple languages. Track: Click-through rates, Verification completion time, Failed verification attempts.", priority: "critical", estimatedHours: 4, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Integrate Document Verification", description: "Validate government-issued ID for high-risk requests", instructions: "For erasure/portability requests: Accept passport, driver license, national ID, Use OCR to extract name and DOB, Cross-reference with account data, Store document hash (not document) for audit. Partner with identity verification service (Onfido, Jumio).", priority: "high", estimatedHours: 16, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Build Account Matching Engine", description: "Link request to internal user records", instructions: "Match requester to internal data: Email exact match, Phone number match (normalized format), Name fuzzy match with confidence score, Historical transaction/account identifiers. Return: Matched accounts list, Confidence percentage, Data sources identified.", priority: "critical", estimatedHours: 12, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone1_2.id, title: "Implement Fraud Detection", description: "Flag suspicious or fraudulent requests", instructions: "Detect anomalies: Multiple requests from same IP for different identities, Request volume spikes from single source, Known malicious email domains, Mismatched geolocation data. Create escalation workflow for security review.", priority: "high", estimatedHours: 8, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 2: Data Discovery & Retrieval (Month 2)
  const [phase2] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenarioId,
    name: "Phase 2: Data Discovery & Retrieval",
    codename: "The Hunt",
    description: "Automate the discovery and collection of personal data across all systems, databases, and third-party integrations. Build connectors to all data sources and create a unified data map for each data subject.",
    focus: "Data Mapping, System Integration, Collection Automation",
    monthStart: 2,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
  }).returning();

  const [milestone2_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Data Source Connector Library",
    description: "Build and deploy connectors to all internal and external systems containing personal data.",
    expectedOutcome: "Automated data retrieval from 90%+ of data sources within minutes of request approval.",
    linkedFeature: "data-inventory",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_1.id, title: "Map All Personal Data Sources", description: "Create comprehensive data inventory", instructions: "Document every system containing PII: Primary databases (users, transactions, logs), Third-party services (CRM, marketing, analytics), Legacy systems and backups, Employee data stores. For each: Data types stored, Retention periods, Access methods, Data owner contact.", priority: "critical", estimatedHours: 20, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Build Database Query Connectors", description: "Automated data extraction from internal DBs", instructions: "Create query templates for each database: User profile data (name, email, preferences), Transaction history with metadata, Activity logs and timestamps, Support tickets and communications. Include data transformation to common format.", priority: "critical", estimatedHours: 24, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Integrate Third-Party APIs", description: "Retrieve data from external services", instructions: "Build API integrations for: Marketing platforms (Salesforce, HubSpot, Mailchimp), Analytics tools (Google Analytics, Mixpanel), Support systems (Zendesk, Intercom), Payment processors (Stripe, PayPal). Handle rate limits and pagination.", priority: "high", estimatedHours: 32, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_1.id, title: "Handle Unstructured Data", description: "Search documents, files, and archives", instructions: "Implement search for: Email archives (Exchange, Gmail), File storage (S3, Google Drive, SharePoint), Chat logs (Slack, Teams), Document management systems. Use text search and metadata matching.", priority: "medium", estimatedHours: 16, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone2_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase2.id,
    name: "Data Aggregation Pipeline",
    description: "Create an automated pipeline that collects, normalizes, and compiles all personal data for a single data subject.",
    expectedOutcome: "Complete data package assembled within 2 hours of initiating retrieval for 80% of requests.",
    linkedFeature: "privacy-controls",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone2_2.id, title: "Build Orchestration Engine", description: "Coordinate parallel data retrieval", instructions: "Create workflow engine that: Triggers all relevant connectors in parallel, Tracks completion status per source, Handles timeouts and retries, Escalates failed retrievals to manual queue. Dashboard shows real-time progress.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Implement Data Normalization", description: "Transform data to consistent format", instructions: "Standardize retrieved data: Common date/time format (ISO 8601), Consistent field naming convention, Currency normalization, PII field tagging (name, email, phone, address). Output: JSON schema-validated package.", priority: "high", estimatedHours: 12, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Create Data Deduplication", description: "Remove redundant records", instructions: "Deduplicate collected data: Identify same record from multiple sources, Merge with conflict resolution rules, Preserve source attribution for audit, Flag inconsistencies for human review (e.g., different addresses in different systems).", priority: "medium", estimatedHours: 8, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone2_2.id, title: "Build Privacy Linter for Output", description: "Ensure no third-party data leaks", instructions: "Scan data package before delivery: Detect other users' data accidentally included, Flag sensitive fields requiring redaction, Verify all data belongs to requester. Block package if contamination detected.", priority: "critical", estimatedHours: 10, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 3: Response Generation & Review (Month 3)
  const [phase3] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenarioId,
    name: "Phase 3: Response Generation & Review",
    codename: "The Drafting Room",
    description: "Automate the generation of DSAR response documents with AI-assisted drafting, templated responses, and a streamlined legal review workflow. Ensure all responses are compliant and audit-ready.",
    focus: "Response Drafting, Legal Review, Quality Assurance",
    monthStart: 3,
    monthEnd: 3,
    orderIndex: 3,
    status: "not_started",
  }).returning();

  const [milestone3_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Automated Response Drafting",
    description: "Generate compliant DSAR response documents automatically based on request type and jurisdiction.",
    expectedOutcome: "First-draft responses generated automatically for 80% of standard requests.",
    linkedFeature: "policies",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_1.id, title: "Build Response Template Library", description: "Create jurisdiction-specific templates", instructions: "Develop templates for: GDPR Article 15 (access) response, CCPA Section 1798.100 response, Deletion confirmation (GDPR Article 17), Portability package cover letter, Exemption/denial letters with reasoning. Include required regulatory language.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Implement AI Response Generator", description: "Auto-draft personalized responses", instructions: "AI-powered drafting: Insert requester name and request details, Summarize data categories included, Explain any exemptions applied, Add retention period information, Generate in requester's preferred language. Human review required before sending.", priority: "high", estimatedHours: 20, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Create Data Package Formatter", description: "Format data for human readability", instructions: "Transform raw data to readable format: Generate table of contents, Organize by data category, Include data source attribution, Add explanation of technical fields, Provide machine-readable (JSON) and human-readable (PDF) versions.", priority: "high", estimatedHours: 12, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_1.id, title: "Handle Exemptions Automatically", description: "Detect and apply legal exemptions", instructions: "Exemption detection: Third-party data (requires redaction), Legal hold data (cannot be deleted), Regulatory required data (retention exceptions), Trade secrets/IP. Auto-generate exemption justification for reviewer.", priority: "critical", estimatedHours: 14, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone3_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase3.id,
    name: "Legal Review Workflow",
    description: "Establish a streamlined approval workflow for legal/privacy team review before response delivery.",
    expectedOutcome: "Average review time under 24 hours with clear escalation paths for complex requests.",
    linkedFeature: "audit-logs",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone3_2.id, title: "Build Review Queue Dashboard", description: "Central hub for pending reviews", instructions: "Reviewer dashboard showing: Pending responses by priority and age, SLA countdown for each request, Quick actions (approve, request changes, escalate), Workload distribution across team. Mobile-friendly for urgent approvals.", priority: "critical", estimatedHours: 12, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Implement Tiered Approval", description: "Route by complexity and risk", instructions: "Tiered routing rules: Standard access requests → Junior reviewer, Deletion requests → Senior privacy officer, Exemption applications → Legal counsel, High-profile/sensitive → DPO approval. Configure escalation timeouts.", priority: "high", estimatedHours: 10, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Create Redaction Tools", description: "Easy marking of sensitive content", instructions: "Reviewer tools: One-click redaction of third-party data, Highlight and comment for issues, Compare multiple data sources, Preview final response as requester will see it. Track all redaction decisions for audit.", priority: "high", estimatedHours: 14, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone3_2.id, title: "Document Review Decisions", description: "Audit trail for all approvals", instructions: "For every response: Record reviewer identity and timestamp, Capture approval/rejection reason, Store version history of changes, Link to exemption justifications. Meets GDPR accountability requirements.", priority: "critical", estimatedHours: 6, orderIndex: 4, status: "not_started" },
  ]);

  // Phase 4: Delivery & Compliance Reporting (Month 4)
  const [phase4] = await db.insert(playbookPhases).values({
    orgProfileId,
    scenarioId: scenarioId,
    name: "Phase 4: Delivery & Compliance Reporting",
    codename: "The Vault",
    description: "Implement secure delivery mechanisms for DSAR responses, establish comprehensive audit trails, and build SLA monitoring dashboards. Ensure ongoing compliance visibility and regulatory reporting capabilities.",
    focus: "Secure Delivery, Audit Trails, SLA Monitoring",
    monthStart: 4,
    monthEnd: 4,
    orderIndex: 4,
    status: "not_started",
  }).returning();

  const [milestone4_1] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase4.id,
    name: "Secure Delivery System",
    description: "Deploy secure, authenticated delivery channels for DSAR responses that protect sensitive data in transit.",
    expectedOutcome: "100% of responses delivered through encrypted, access-controlled channels with delivery confirmation.",
    linkedFeature: "crypto-shredding",
    orderIndex: 1,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone4_1.id, title: "Build Secure Download Portal", description: "Authenticated response access", instructions: "Create secure portal: Unique download link per response (expires after 7 days), Require re-authentication before download, Encrypt files at rest (AES-256), Log every access attempt with IP and timestamp, Allow single or limited downloads.", priority: "critical", estimatedHours: 16, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_1.id, title: "Implement Encrypted Email Delivery", description: "Alternative secure delivery method", instructions: "For users preferring email: Password-protected ZIP attachment, Separate password delivery via SMS, S/MIME or PGP encryption if recipient supports, Clear instructions for decryption. Track email delivery status.", priority: "high", estimatedHours: 10, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_1.id, title: "Configure Delivery Notifications", description: "Confirm receipt of response", instructions: "Notification workflow: Email when response ready for download, SMS reminder if not accessed within 48 hours, Escalation to support if expired without access, Confirmation receipt when download complete. Document all delivery attempts.", priority: "high", estimatedHours: 6, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_1.id, title: "Handle Deletion Confirmations", description: "Proof of erasure for deletion requests", instructions: "For Right to Erasure: Generate Destruction Certificate with timestamp, List all systems where data was removed, Document any retained data with legal justification, Include certificate hash for verification. Store copy for 7 years.", priority: "critical", estimatedHours: 8, orderIndex: 4, status: "not_started" },
  ]);

  const [milestone4_2] = await db.insert(playbookMilestones).values({
    orgProfileId,
    phaseId: phase4.id,
    name: "SLA Monitoring & Compliance Reporting",
    description: "Build dashboards for real-time SLA tracking and generate regulatory-ready compliance reports.",
    expectedOutcome: "98%+ SLA compliance with proactive alerting and automated regulatory reporting.",
    linkedFeature: "incidents",
    orderIndex: 2,
    status: "not_started",
  }).returning();

  await db.insert(playbookActionItems).values([
    { orgProfileId, milestoneId: milestone4_2.id, title: "Deploy SLA Dashboard", description: "Real-time compliance visibility", instructions: "Dashboard metrics: Open requests by age and type, Requests approaching SLA deadline (7, 3, 1 day warnings), Average completion time by request type, Team performance and workload. Color-coded urgency indicators.", priority: "critical", estimatedHours: 14, orderIndex: 1, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_2.id, title: "Implement Proactive Alerting", description: "Early warning for SLA risks", instructions: "Alert configuration: Daily digest of approaching deadlines, Immediate alert at 80% of SLA elapsed, Escalation to manager at 90% elapsed, Executive notification for any SLA breach. Integration with Slack/Teams/email.", priority: "high", estimatedHours: 8, orderIndex: 2, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_2.id, title: "Build Regulatory Report Generator", description: "Automated compliance reporting", instructions: "Generate reports for: GDPR Article 30 Records of Processing, CCPA annual metrics report, Board-level compliance summary, Regulator inquiry responses. Include: Request volumes, response times, exemption usage, breach of SLA analysis.", priority: "high", estimatedHours: 16, orderIndex: 3, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_2.id, title: "Create Audit Trail Export", description: "Complete request lifecycle documentation", instructions: "For each request, export: Complete timeline of all actions, Identity verification evidence, Data sources queried, Reviewer decisions and justifications, Delivery confirmation, Retention/deletion status. Meets regulatory inspection requirements.", priority: "critical", estimatedHours: 10, orderIndex: 4, status: "not_started" },
    { orgProfileId, milestoneId: milestone4_2.id, title: "Implement Continuous Improvement Loop", description: "Learn from DSAR patterns", instructions: "Analytics for improvement: Common data sources missing from initial retrieval, Frequent exemption applications (update processes), Bottleneck identification in workflow, User feedback on response clarity. Quarterly process review meetings.", priority: "medium", estimatedHours: 8, orderIndex: 5, status: "not_started" },
  ]);

  return existingScenario;
}

export async function getConsentRecords(orgProfileId: string): Promise<ConsentRecord[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(consentRecords)
    .where(eq(consentRecords.orgProfileId, orgProfileId))
    .orderBy(desc(consentRecords.createdAt));
}

export async function getConsentRecord(id: string, orgProfileId: string): Promise<ConsentRecord | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [record] = await db.select().from(consentRecords).where(and(eq(consentRecords.id, id), eq(consentRecords.orgProfileId, orgProfileId)));
  return record;
}

export async function createConsentRecord(record: InsertConsentRecord): Promise<ConsentRecord> {
  if (!record.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(consentRecords).values(record).returning();
  return created;
}

export async function updateConsentRecord(id: string, data: Partial<ConsentRecord>): Promise<ConsentRecord | undefined> {
  // CRITICAL FIX: Implement consent withdrawal cascade to comply with GDPR Article 7(3)
  // When consent is withdrawn, related processing must stop immediately
  return await db.transaction(async (tx) => {
    // 1. Get existing record to find dataSubjectId with tenant scoping
    const [existing] = await tx
      .select()
      .from(consentRecords)
      .where(and(eq(consentRecords.id, id), data.orgProfileId ? eq(consentRecords.orgProfileId, data.orgProfileId) : undefined))
      .limit(1);

    if (!existing) {
      throw new Error("Consent record not found");
    }

    // 2. Update main consent record with tenant scoping
    const [updated] = await tx
      .update(consentRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(consentRecords.id, id), data.orgProfileId ? eq(consentRecords.orgProfileId, data.orgProfileId) : undefined))
      .returning();

    // 3. If consent withdrawn, cascade to related entities
    if (data.status === "withdrawn") {
      // Set withdrawnAt timestamp if not already set
      if (!data.withdrawnAt) {
        await tx
          .update(consentRecords)
          .set({ withdrawnAt: new Date() })
          .where(eq(consentRecords.id, id));
      }

      // Revoke non-essential cookie consents (keep only essential)
      await tx
        .update(cookieConsents)
        .set({
          analytics: false,
          marketing: false,
          riskScoring: false,
          deviceFingerprinting: false,
          crossBorderTransfer: false,
          updatedAt: new Date(),
        })
        .where(eq(cookieConsents.userId, existing.dataSubjectId));

      // Update consent preferences - disable all marketing channels
      await tx
        .update(consentPreferences)
        .set({
          marketingEmail: false,
          marketingSms: false,
          marketingPush: false,
          marketingPostal: false,
          updatedAt: new Date(),
        })
        .where(eq(consentPreferences.dataSubjectId, existing.dataSubjectId));

      logger.info(`[Consent Cascade] Withdrawal processed for data subject: ${existing.dataSubjectId}`);
      logger.info(`[Consent Cascade] - Revoked non-essential cookies`);
      logger.info(`[Consent Cascade] - Disabled all marketing preferences`);
    }

    return updated;
  });
}

export async function getVendors(orgProfileId?: string): Promise<VendorRegistryEntry[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  if (resolvedOrgId === 'platform') {
    return db.select().from(vendorRegistry)
      .orderBy(desc(vendorRegistry.createdAt));
  }

  return db.select().from(vendorRegistry)
    .where(eq(vendorRegistry.orgProfileId, resolvedOrgId))
    .orderBy(desc(vendorRegistry.createdAt));
}

export async function getVendor(id: string, orgProfileId?: string): Promise<VendorRegistryEntry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause = resolvedOrgId !== 'platform'
    ? and(eq(vendorRegistry.id, id), eq(vendorRegistry.orgProfileId, resolvedOrgId))
    : eq(vendorRegistry.id, id);

  const [vendor] = await db.select().from(vendorRegistry).where(whereClause);
  return vendor;
}

export async function createVendor(vendor: InsertVendorRegistryEntry): Promise<VendorRegistryEntry> {
  if (!vendor.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(vendorRegistry).values(vendor).returning();

  if (created) {
    // [Neural Bridge] New vendor creation ripples throughout the Supply Chain Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.15.1.1", // Supplier Policy Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "VENDOR_CREATED",
        vendorId: created.id,
        classification: (created as any).classification || "standard",
        name: created.name
      },
      severity: (created as any).classification === 'critical' ? 'high' : 'low'
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Vendor signal:", err));
  }

  // Wire: Vendors → Risk Register — auto-create a risk register entry for
  // high/critical-risk vendors so supply-chain risk is centrally tracked.
  if (created.riskLevel && (created.riskLevel === "high" || created.riskLevel === "critical")) {
    createVendorRiskRegisterEntry({
      id: created.id,
      name: created.name,
      orgProfileId: created.orgProfileId,
      riskLevel: created.riskLevel,
      riskScore: created.riskScore,
      category: created.category,
    }).catch(err => logger.warn("[AutomationWarn] Vendor risk register entry creation failed:", err));
  }

  return created;
}

export async function updateVendor(id: string, data: Partial<VendorRegistryEntry>, orgProfileId?: string): Promise<VendorRegistryEntry | undefined> {
  const resolvedOrgId = orgProfileId || data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // HIGH PRIORITY FIX: Validate vendor onboarding workflow before approval with tenant scoping
  const [existing] = await db
    .select()
    .from(vendorRegistry)
    .where(and(
      eq(vendorRegistry.id, id),
      resolvedOrgId !== 'platform' ? eq(vendorRegistry.orgProfileId, resolvedOrgId) : undefined
    ))
    .limit(1);

  if (!existing) {
    throw new Error("Vendor not found or access denied");
  }

  // If attempting to approve vendor, ensure risk assessment is complete
  if (data.status === "approved" && existing.status !== "approved") {
    // Validate risk assessment has been completed
    if (!existing.lastRiskAssessmentAt) {
      throw new Error(
        "Cannot approve vendor without completed risk assessment. " +
        "Please complete risk assessment before approving vendor."
      );
    }

    // Ensure risk level is assigned
    if (!existing.riskLevel) {
      throw new Error(
        "Cannot approve vendor without assigned risk level. " +
        "Please complete risk assessment and assign appropriate risk level."
      );
    }

    // For high/critical risk vendors, require additional validations
    if (existing.riskLevel === "high" || existing.riskLevel === "critical") {
      // Ensure security review is recent (within last 90 days)
      const daysSinceAssessment = existing.lastRiskAssessmentAt
        ? (new Date().getTime() - existing.lastRiskAssessmentAt.getTime()) / (1000 * 60 * 60 * 24)
        : 999;

      if (daysSinceAssessment > 90) {
        throw new Error(
          `Cannot approve ${existing.riskLevel} risk vendor with stale risk assessment ` +
          `(${Math.round(daysSinceAssessment)} days old). Please update risk assessment (must be within 90 days).`
        );
      }

      // Require certifications for high/critical risk vendors
      if (!existing.certifications || existing.certifications.length === 0) {
        logger.warn(
          `[Vendor Warning] Approving ${existing.riskLevel} risk vendor ${existing.name} ` +
          "without documented security certifications. Consider requiring ISO 27001, SOC 2, or equivalent."
        );
      }
    }

    // Set onboardedAt timestamp
    if (!data.onboardedAt) {
      data.onboardedAt = new Date();
    }

    logger.info(`[Vendor] Approved vendor: ${existing.name} (Risk: ${existing.riskLevel})`);
  }

  // CRITICAL FIX: Validate termination workflow with active dependency checks
  if (data.status === "terminated" && existing.status !== "terminated") {
    // Check for active Data Processing Agreements
    const activeDPAs = await db
      .select()
      .from(dataProcessingAgreements)
      .where(
        and(
          eq(dataProcessingAgreements.vendorId, id),
          resolvedOrgId !== 'platform' ? eq(dataProcessingAgreements.orgProfileId, resolvedOrgId) : undefined,
          or(
            eq(dataProcessingAgreements.status, "signed"),
            eq(dataProcessingAgreements.status, "draft"),
            eq(dataProcessingAgreements.status, "sent")
          )
        )
      );

    if (activeDPAs.length > 0) {
      throw new Error(
        `Cannot terminate vendor: ${activeDPAs.length} active DPA(s) must be terminated first. ` +
        `GDPR Article 28 requires valid processing agreements for all data processing activities.`
      );
    }

    // Check for active data flow connections
    const activeFlows = await db
      .select()
      .from(dataFlowConnections)
      .where(
        and(
          resolvedOrgId !== 'platform' ? eq(dataFlowConnections.orgProfileId, resolvedOrgId) : undefined,
          or(
            eq(dataFlowConnections.sourceId, id),
            eq(dataFlowConnections.targetId, id)
          ),
          eq(dataFlowConnections.isActive, true)
        )
      );

    if (activeFlows.length > 0) {
      throw new Error(
        `Cannot terminate vendor: ${activeFlows.length} active data flow(s) must be disabled first. ` +
        `All data transfers to/from this vendor must cease before termination.`
      );
    }
    // Require documented termination reason (minimum 20 characters for meaningful explanation)
    if (!data.terminationReason || data.terminationReason.trim().length < 20) {
      throw new Error(
        "Cannot terminate vendor: termination reason is required (minimum 20 characters). " +
        "Please document the reason for vendor termination for audit trail."
      );
    }

    if (!data.terminatedAt) {
      data.terminatedAt = new Date();
    }

    logger.info(`[Vendor] Terminated vendor: ${existing.name} - Reason: ${data.terminationReason}`);

    logger.info(`[Vendor] - Verified no active DPAs or data flows`);
  }

  const [updated] = await db
    .update(vendorRegistry)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(vendorRegistry.id, id),
      resolvedOrgId !== 'platform' ? eq(vendorRegistry.orgProfileId, resolvedOrgId) : undefined
    ))
    .returning();

  return updated;
}

export async function getModuleVendors(orgProfileId: string): Promise<ModuleVendor[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(moduleVendors).where(eq(moduleVendors.orgProfileId, orgProfileId)).orderBy(desc(moduleVendors.createdAt));
}

export async function getModuleVendor(id: string, orgProfileId: string): Promise<ModuleVendor | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db.select().from(moduleVendors).where(and(eq(moduleVendors.id, id), eq(moduleVendors.orgProfileId, orgProfileId)));
  return vendor;
}

export async function createModuleVendor(data: InsertModuleVendor): Promise<ModuleVendor> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db.insert(moduleVendors).values(data).returning();

  if (vendor) {
    // [Neural Bridge] Module-level vendor creation signal
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: vendor.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.15.1.1",
      sourceJurisdiction: "Global",
      payload: { 
        type: "MODULE_VENDOR_CREATED",
        vendorId: vendor.id,
        name: vendor.name
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Module Vendor signal:", err));
  }

  return vendor;
}

export async function updateModuleVendor(id: string, orgProfileId: string, data: Partial<InsertModuleVendor>): Promise<ModuleVendor | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db.update(moduleVendors).set({ ...data, updatedAt: new Date() }).where(and(eq(moduleVendors.id, id), eq(moduleVendors.orgProfileId, orgProfileId))).returning();
  return vendor;
}

export async function deleteModuleVendor(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(moduleVendors).where(and(eq(moduleVendors.id, id), eq(moduleVendors.orgProfileId, orgProfileId)));
}

export async function getModuleVendorAssessments(vendorId: string, orgProfileId: string): Promise<ModuleVendorAssessment[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify vendor belongs to org via JOIN for defense-in-depth
  return db.select({
    id: moduleVendorAssessments.id,
    vendorId: moduleVendorAssessments.vendorId,
    assessmentType: moduleVendorAssessments.assessmentType,
    status: moduleVendorAssessments.status,
    score: moduleVendorAssessments.score,
    maxScore: moduleVendorAssessments.maxScore,
    findings: moduleVendorAssessments.findings,
    recommendations: moduleVendorAssessments.recommendations,
    assessedBy: moduleVendorAssessments.assessedBy,
    assessedAt: moduleVendorAssessments.assessedAt,
    responses: moduleVendorAssessments.responses,
    createdAt: moduleVendorAssessments.createdAt,
    updatedAt: moduleVendorAssessments.updatedAt,
  })
    .from(moduleVendorAssessments)
    .innerJoin(moduleVendors, eq(moduleVendorAssessments.vendorId, moduleVendors.id))
    .where(and(
      eq(moduleVendorAssessments.vendorId, vendorId),
      eq(moduleVendors.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(moduleVendorAssessments.createdAt));
}

export async function createModuleVendorAssessment(data: InsertModuleVendorAssessment): Promise<ModuleVendorAssessment> {
  // Note: orgProfileId must be present in the data for correct scoping
  if (!data.vendorId) throw new Error("vendorId is required");
  const [assessment] = await db.insert(moduleVendorAssessments).values(data).returning();

  if (assessment) {
    // [Neural Bridge] Vendor assessment results trigger supply chain resilience adjustments
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: "tenant_scoped", // OrgId logic in moduleAssessments usually needs a join, but we emit placeholders for the Oracle to refine.
      sourceControlId: "ISO-27001-A.15.1.2", // Address Risks to Supplier Relationships
      sourceJurisdiction: "Global",
      payload: { 
        type: "VENDOR_ASSESSMENT_COMPLETED",
        assessmentId: assessment.id,
        vendorId: assessment.vendorId,
        score: assessment.score,
        maxScore: assessment.maxScore,
        status: assessment.status
      },
      severity: (assessment.score && assessment.maxScore && (assessment.score / assessment.maxScore) < 0.6) ? 'high' : 'low'
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Vendor Assessment signal:", err));
  }

  return assessment;
}

export async function updateModuleVendorAssessment(id: string, orgProfileId: string, data: Partial<InsertModuleVendorAssessment>): Promise<ModuleVendorAssessment | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verification join to ensure the assessment being updated belongs to a vendor owned by the org
  const [assessment] = await db.update(moduleVendorAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(moduleVendorAssessments.id, id),
      inArray(moduleVendorAssessments.vendorId, 
        db.select({ id: moduleVendors.id }).from(moduleVendors).where(eq(moduleVendors.orgProfileId, orgProfileId))
      )
    ))
    .returning();
  return assessment;
}

export async function deleteModuleVendorAssessment(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify ownership before deletion
  const [existing] = await db.select({ id: moduleVendorAssessments.id })
    .from(moduleVendorAssessments)
    .innerJoin(moduleVendors, eq(moduleVendorAssessments.vendorId, moduleVendors.id))
    .where(and(
      eq(moduleVendorAssessments.id, id),
      eq(moduleVendors.orgProfileId, orgProfileId)
    ));

  if (!existing) {
    throw new Error("Assessment not found or unauthorized");
  }

  await db.delete(moduleVendorAssessments).where(eq(moduleVendorAssessments.id, id));
}

export async function getModuleDataProcessingAgreements(vendorId: string, orgProfileId: string): Promise<ModuleDataProcessingAgreement[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify vendor belongs to org via JOIN for defense-in-depth
  return db.select({
    id: moduleDataProcessingAgreements.id,
    vendorId: moduleDataProcessingAgreements.vendorId,
    title: moduleDataProcessingAgreements.title,
    version: moduleDataProcessingAgreements.version,
    status: moduleDataProcessingAgreements.status,
    effectiveDate: moduleDataProcessingAgreements.effectiveDate,
    expirationDate: moduleDataProcessingAgreements.expirationDate,
    content: moduleDataProcessingAgreements.content,
    fileUrl: moduleDataProcessingAgreements.fileUrl,
    signedBy: moduleDataProcessingAgreements.signedBy,
    signedAt: moduleDataProcessingAgreements.signedAt,
    createdAt: moduleDataProcessingAgreements.createdAt,
    updatedAt: moduleDataProcessingAgreements.updatedAt,
  })
    .from(moduleDataProcessingAgreements)
    .innerJoin(moduleVendors, eq(moduleDataProcessingAgreements.vendorId, moduleVendors.id))
    .where(and(
      eq(moduleDataProcessingAgreements.vendorId, vendorId),
      eq(moduleVendors.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(moduleDataProcessingAgreements.createdAt));
}

export async function createModuleDataProcessingAgreement(data: InsertModuleDataProcessingAgreement): Promise<ModuleDataProcessingAgreement> {
  // Scoping check for vendor ownership should ideally be here if possible, 
  // but at minimum we ensure it's logged and processed.
  const [agreement] = await db.insert(moduleDataProcessingAgreements).values(data).returning();

  if (agreement) {
    // [Neural Bridge] DPA signing triggers the Privacy Assurance boost (GDPR Art 28)
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: "tenant_scoped",
      sourceControlId: "GDPR-ART-28", // Processor Bridge
      sourceJurisdiction: "EU",
      payload: { 
        type: "DPA_SIGNED",
        agreementId: agreement.id,
        vendorId: agreement.vendorId,
        status: agreement.status
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit DPA signal:", err));
  }

  return agreement;
}

export async function updateModuleDataProcessingAgreement(id: string, orgProfileId: string, data: Partial<InsertModuleDataProcessingAgreement>): Promise<ModuleDataProcessingAgreement | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [agreement] = await db.update(moduleDataProcessingAgreements)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(moduleDataProcessingAgreements.id, id),
      inArray(moduleDataProcessingAgreements.vendorId, 
        db.select({ id: moduleVendors.id }).from(moduleVendors).where(eq(moduleVendors.orgProfileId, orgProfileId))
      )
    ))
    .returning();
  return agreement;
}

export async function deleteModuleDataProcessingAgreement(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db.select({ id: moduleDataProcessingAgreements.id })
    .from(moduleDataProcessingAgreements)
    .innerJoin(moduleVendors, eq(moduleDataProcessingAgreements.vendorId, moduleVendors.id))
    .where(and(
      eq(moduleDataProcessingAgreements.id, id),
      eq(moduleVendors.orgProfileId, orgProfileId)
    ));

  if (!existing) {
    throw new Error("Agreement not found or unauthorized");
  }
  await db.delete(moduleDataProcessingAgreements).where(eq(moduleDataProcessingAgreements.id, id));
}

export async function getCmsConsentPolicies(orgProfileId: string): Promise<CmsConsentPolicy[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(cmsConsentPolicies).where(eq(cmsConsentPolicies.orgProfileId, orgProfileId)).orderBy(desc(cmsConsentPolicies.createdAt));
}

export async function getCmsConsentPolicy(id: string, orgProfileId: string): Promise<CmsConsentPolicy | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [policy] = await db.select().from(cmsConsentPolicies).where(and(eq(cmsConsentPolicies.id, id), eq(cmsConsentPolicies.orgProfileId, orgProfileId)));
  return policy;
}

export async function createCmsConsentPolicy(data: InsertCmsConsentPolicy): Promise<CmsConsentPolicy> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [policy] = await db.insert(cmsConsentPolicies).values(data).returning();
  return policy;
}

export async function updateCmsConsentPolicy(id: string, orgProfileId: string, data: Partial<InsertCmsConsentPolicy>): Promise<CmsConsentPolicy | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [policy] = await db.update(cmsConsentPolicies).set({ ...data, updatedAt: new Date() }).where(and(eq(cmsConsentPolicies.id, id), eq(cmsConsentPolicies.orgProfileId, orgProfileId))).returning();
  return policy;
}

export async function deleteCmsConsentPolicy(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(cmsConsentPolicies).where(and(eq(cmsConsentPolicies.id, id), eq(cmsConsentPolicies.orgProfileId, orgProfileId)));
}

export async function getCmsCookieCategories(orgProfileId: string): Promise<CmsCookieCategory[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(cmsCookieCategories).where(eq(cmsCookieCategories.orgProfileId, orgProfileId)).orderBy(desc(cmsCookieCategories.createdAt));
}

export async function createCmsCookieCategory(data: InsertCmsCookieCategory): Promise<CmsCookieCategory> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(cmsCookieCategories).values(data).returning();
  return created;
}

export async function updateCmsCookieCategory(id: string, orgProfileId: string, data: Partial<InsertCmsCookieCategory>): Promise<CmsCookieCategory | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [category] = await db.update(cmsCookieCategories).set({ ...data, updatedAt: new Date() }).where(and(eq(cmsCookieCategories.id, id), eq(cmsCookieCategories.orgProfileId, orgProfileId))).returning();
  return category;
}

export async function deleteCmsCookieCategory(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(cmsCookieCategories).where(and(eq(cmsCookieCategories.id, id), eq(cmsCookieCategories.orgProfileId, orgProfileId)));
}

export async function getCmsBannerConfigurations(orgProfileId: string): Promise<CmsBannerConfiguration[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(cmsBannerConfigurations).where(eq(cmsBannerConfigurations.orgProfileId, orgProfileId)).orderBy(desc(cmsBannerConfigurations.createdAt));
}

export async function getActiveCmsBannerConfiguration(orgProfileId: string): Promise<CmsBannerConfiguration | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db.select().from(cmsBannerConfigurations).where(and(eq(cmsBannerConfigurations.orgProfileId, orgProfileId), eq(cmsBannerConfigurations.isActive, true)));
  return config;
}

export async function createCmsBannerConfiguration(data: InsertCmsBannerConfiguration): Promise<CmsBannerConfiguration> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db.insert(cmsBannerConfigurations).values(data).returning();
  return config;
}

export async function updateCmsBannerConfiguration(id: string, orgProfileId: string, data: Partial<InsertCmsBannerConfiguration>): Promise<CmsBannerConfiguration | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db.update(cmsBannerConfigurations).set({ ...data, updatedAt: new Date() }).where(and(eq(cmsBannerConfigurations.id, id), eq(cmsBannerConfigurations.orgProfileId, orgProfileId))).returning();
  return config;
}

export async function deleteCmsBannerConfiguration(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(cmsBannerConfigurations).where(and(eq(cmsBannerConfigurations.id, id), eq(cmsBannerConfigurations.orgProfileId, orgProfileId)));
}

export async function getCmsConsentRecords(orgProfileId: string): Promise<CmsConsentRecord[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(cmsConsentRecords).where(eq(cmsConsentRecords.orgProfileId, orgProfileId)).orderBy(desc(cmsConsentRecords.createdAt));
}

export async function createCmsConsentRecord(data: InsertCmsConsentRecord): Promise<CmsConsentRecord> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [record] = await db.insert(cmsConsentRecords).values(data).returning();
  return record;
}

export async function getDashboardMetrics(orgProfileId: string): Promise<DashboardMetric[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(dashboardMetrics).where(eq(dashboardMetrics.orgProfileId, orgProfileId)).orderBy(desc(dashboardMetrics.calculatedAt));
}

export async function createDashboardMetric(data: InsertDashboardMetric): Promise<DashboardMetric> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [metric] = await db.insert(dashboardMetrics).values(data).returning();
  return metric;
}

export async function upsertDashboardMetric(orgProfileId: string, metricType: string, data: InsertDashboardMetric): Promise<DashboardMetric> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db.select().from(dashboardMetrics)
    .where(and(eq(dashboardMetrics.orgProfileId, orgProfileId), eq(dashboardMetrics.metricType, metricType)));
  
  if (existing) {
    const [updated] = await db.update(dashboardMetrics)
      .set({ ...data, calculatedAt: new Date(), orgProfileId }) // Force org ownership
      .where(eq(dashboardMetrics.id, existing.id))
      .returning();
    return updated;
  }
  
  const [created] = await db.insert(dashboardMetrics).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function getComplianceScores(orgProfileId: string): Promise<ComplianceScore[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(complianceScores).where(eq(complianceScores.orgProfileId, orgProfileId)).orderBy(desc(complianceScores.calculatedAt));
}

export async function createComplianceScore(data: InsertComplianceScore): Promise<ComplianceScore> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [score] = await db.insert(complianceScores).values(data).returning();
  return score;
}

export async function upsertComplianceScore(orgProfileId: string, framework: string, data: InsertComplianceScore): Promise<ComplianceScore> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  const [existing] = await db.select().from(complianceScores)
    .where(and(eq(complianceScores.orgProfileId, orgProfileId), eq(complianceScores.framework, framework)));
  
  if (existing) {
    const [updated] = await db.update(complianceScores)
      .set({ ...data, calculatedAt: new Date(), orgProfileId })
      .where(eq(complianceScores.id, existing.id))
      .returning();
    return updated;
  }
  const [created] = await db.insert(complianceScores).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function getDashboardExports(orgProfileId?: string): Promise<DashboardExport[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(dashboardExports).where(eq(dashboardExports.orgProfileId, resolvedOrgId)).orderBy(desc(dashboardExports.createdAt));
}

export async function getDashboardExport(id: string, orgProfileId?: string): Promise<DashboardExport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [exportRecord] = await db.select().from(dashboardExports).where(and(eq(dashboardExports.id, id), eq(dashboardExports.orgProfileId, resolvedOrgId)));
  return exportRecord;
}

export async function createDashboardExport(orgProfileId: string, data: InsertDashboardExport): Promise<DashboardExport> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [exportRecord] = await db.insert(dashboardExports).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return exportRecord;
}

export async function updateDashboardExport(id: string, orgProfileId: string, data: Partial<InsertDashboardExport>): Promise<DashboardExport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [exportRecord] = await db.update(dashboardExports).set(data).where(and(eq(dashboardExports.id, id), eq(dashboardExports.orgProfileId, resolvedOrgId))).returning();
  return exportRecord;
}

export async function deleteDashboardExport(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(dashboardExports).where(and(eq(dashboardExports.id, id), eq(dashboardExports.orgProfileId, resolvedOrgId)));
}

export async function getAiSystems(orgProfileId?: string): Promise<AiSystem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(aiSystems).where(eq(aiSystems.orgProfileId, resolvedOrgId)).orderBy(desc(aiSystems.createdAt));
}

export async function getAiSystem(id: string, orgProfileId?: string): Promise<AiSystem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [system] = await db.select().from(aiSystems).where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));
  return system;
}

export async function createAiSystem(orgProfileId: string, data: InsertAiSystem): Promise<AiSystem> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [system] = await db.insert(aiSystems).values({ ...data, orgProfileId: resolvedOrgId } as typeof aiSystems.$inferInsert).returning();
  return system;
}

export async function updateAiSystem(id: string, orgProfileId: string, data: Partial<InsertAiSystem>): Promise<AiSystem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [system] = await db.update(aiSystems).set({ ...(data as any), updatedAt: new Date() }).where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, resolvedOrgId))).returning();
  return system;
}

export async function deleteAiSystem(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(aiSystems).where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));
}

export async function getAiAssessments(aiSystemId: string, orgProfileId?: string): Promise<AiAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select({
    id: aiAssessments.id,
    aiSystemId: aiAssessments.aiSystemId,
    assessmentType: aiAssessments.assessmentType,
    status: aiAssessments.status,
    riskScore: aiAssessments.riskScore,
    findings: aiAssessments.findings,
    recommendations: aiAssessments.recommendations,
    mitigations: aiAssessments.mitigations,
    assessedBy: aiAssessments.assessedBy,
    assessedAt: aiAssessments.assessedAt,
    nextReviewDate: aiAssessments.nextReviewDate,
    createdAt: aiAssessments.createdAt,
    updatedAt: aiAssessments.updatedAt
  })
    .from(aiAssessments)
    .innerJoin(aiSystems, eq(aiAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiAssessments.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .orderBy(desc(aiAssessments.createdAt));
}

export async function createAiAssessment(orgProfileId: string, data: InsertAiAssessment): Promise<AiAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.insert(aiAssessments).values({ ...data, orgProfileId: resolvedOrgId } as any).returning();
  return assessment;
}

export async function updateAiAssessment(id: string, orgProfileId: string, data: Partial<InsertAiAssessment>): Promise<AiAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.update(aiAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(aiAssessments.id, id),
      inArray(aiAssessments.aiSystemId, 
        db.select({ id: aiSystems.id }).from(aiSystems).where(eq(aiSystems.orgProfileId, resolvedOrgId))
      )
    ))
    .returning();
  return assessment;
}

export async function deleteAiAssessment(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verification join
  const [existing] = await db.select({ id: aiAssessments.id })
    .from(aiAssessments)
    .innerJoin(aiSystems, eq(aiAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiAssessments.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));

  if (!existing) throw new Error("AI assessment not found or unauthorized");
  await db.delete(aiAssessments).where(eq(aiAssessments.id, id));
}

export async function getBiasTests(aiSystemId: string, orgProfileId?: string): Promise<BiasTest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select({
    id: biasTests.id,
    aiSystemId: biasTests.aiSystemId,
    testName: biasTests.testName,
    testType: biasTests.testType,
    protectedAttribute: biasTests.protectedAttribute,
    baselineMetric: biasTests.baselineMetric,
    testResult: biasTests.testResult,
    disparityScore: biasTests.disparityScore,
    passed: biasTests.passed,
    evidence: biasTests.evidence,
    testedBy: biasTests.testedBy,
    testedAt: biasTests.testedAt,
    createdAt: biasTests.createdAt
  })
    .from(biasTests)
    .innerJoin(aiSystems, eq(biasTests.aiSystemId, aiSystems.id))
    .where(and(eq(biasTests.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .orderBy(desc(biasTests.createdAt));
}

export async function createBiasTest(orgProfileId: string, data: InsertBiasTest): Promise<BiasTest> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [test] = await db.insert(biasTests).values({ ...data, orgProfileId: resolvedOrgId } as any).returning();
  return test;
}

export async function updateBiasTest(id: string, orgProfileId: string, data: Partial<InsertBiasTest>): Promise<BiasTest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [test] = await db.update(biasTests)
    .set(data)
    .where(and(
      eq(biasTests.id, id),
      inArray(biasTests.aiSystemId, 
        db.select({ id: aiSystems.id }).from(aiSystems).where(eq(aiSystems.orgProfileId, resolvedOrgId))
      )
    ))
    .returning();
  return test;
}

export async function deleteBiasTest(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db.select({ id: biasTests.id })
    .from(biasTests)
    .innerJoin(aiSystems, eq(biasTests.aiSystemId, aiSystems.id))
    .where(and(eq(biasTests.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));

  if (!existing) throw new Error("Bias test not found or unauthorized");
  await db.delete(biasTests).where(eq(biasTests.id, id));
}

export async function getTrainingDatasets(aiSystemId: string, orgProfileId?: string): Promise<TrainingDataset[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select({
    id: trainingDatasets.id,
    aiSystemId: trainingDatasets.aiSystemId,
    name: trainingDatasets.name,
    description: trainingDatasets.description,
    source: trainingDatasets.source,
    size: trainingDatasets.size,
    containsPii: trainingDatasets.containsPii,
    piiTypes: trainingDatasets.piiTypes,
    consentBasis: trainingDatasets.consentBasis,
    retentionPeriod: trainingDatasets.retentionPeriod,
    lastAuditDate: trainingDatasets.lastAuditDate,
    createdAt: trainingDatasets.createdAt,
    updatedAt: trainingDatasets.updatedAt
  })
    .from(trainingDatasets)
    .innerJoin(aiSystems, eq(trainingDatasets.aiSystemId, aiSystems.id))
    .where(and(eq(trainingDatasets.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .orderBy(desc(trainingDatasets.createdAt));
}

export async function createTrainingDataset(orgProfileId: string, data: InsertTrainingDataset): Promise<TrainingDataset> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [dataset] = await db.insert(trainingDatasets).values({ ...data, orgProfileId: resolvedOrgId } as any).returning();
  return dataset;
}

export async function updateTrainingDataset(id: string, orgProfileId: string, data: Partial<InsertTrainingDataset>): Promise<TrainingDataset | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [dataset] = await db.update(trainingDatasets)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(trainingDatasets.id, id),
      inArray(trainingDatasets.aiSystemId, 
        db.select({ id: aiSystems.id }).from(aiSystems).where(eq(aiSystems.orgProfileId, resolvedOrgId))
      )
    ))
    .returning();
  return dataset;
}

export async function deleteTrainingDataset(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db.select({ id: trainingDatasets.id })
    .from(trainingDatasets)
    .innerJoin(aiSystems, eq(trainingDatasets.aiSystemId, aiSystems.id))
    .where(and(eq(trainingDatasets.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));

  if (!existing) throw new Error("Training dataset not found or unauthorized");
  await db.delete(trainingDatasets).where(eq(trainingDatasets.id, id));
}

export async function getAiRiskAssessments(aiSystemId: string, orgProfileId?: string): Promise<AiRiskAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select({
    id: aiRiskAssessments.id,
    aiSystemId: aiRiskAssessments.aiRiskAssessments.aiSystemId,
    assessorName: aiRiskAssessments.assessorName,
    assessmentDate: aiRiskAssessments.assessmentDate,
    riskScore: aiRiskAssessments.riskScore,
    riskLevel: aiRiskAssessments.riskLevel,
    mitigationStatus: aiRiskAssessments.mitigationStatus,
    findings: aiRiskAssessments.findings,
    recommendations: aiRiskAssessments.recommendations,
    createdAt: aiRiskAssessments.createdAt,
    updatedAt: aiRiskAssessments.updatedAt,
  })
    .from(aiRiskAssessments)
    .innerJoin(aiSystems, eq(aiRiskAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiRiskAssessments.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .orderBy(desc(aiRiskAssessments.assessmentDate));
}

export async function getAiRiskAssessment(id: string, orgProfileId?: string): Promise<AiRiskAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.select({
    id: aiRiskAssessments.id,
    aiSystemId: aiRiskAssessments.aiSystemId,
    assessorName: aiRiskAssessments.assessorName,
    assessmentDate: aiRiskAssessments.assessmentDate,
    riskScore: aiRiskAssessments.riskScore,
    riskLevel: aiRiskAssessments.riskLevel,
    mitigationStatus: aiRiskAssessments.mitigationStatus,
    findings: aiRiskAssessments.findings,
    recommendations: aiRiskAssessments.recommendations,
    createdAt: aiRiskAssessments.createdAt,
    updatedAt: aiRiskAssessments.updatedAt,
  })
    .from(aiRiskAssessments)
    .innerJoin(aiSystems, eq(aiRiskAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiRiskAssessments.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));
  return assessment;
}

export async function createAiRiskAssessment(orgProfileId: string, data: InsertAiRiskAssessment): Promise<AiRiskAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verification: Ensure the AI system belongs to the org
  const [aiSystem] = await db.select().from(aiSystems).where(and(eq(aiSystems.id, data.aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)));
  if (!aiSystem) throw new Error("AI system not found or unauthorized");
  
  const [assessment] = await db.insert(aiRiskAssessments).values({ ...(data as typeof aiRiskAssessments.$inferInsert), orgProfileId: resolvedOrgId } as any).returning();
  return assessment;
}

export async function updateAiRiskAssessment(id: string, orgProfileId: string, data: Partial<InsertAiRiskAssessment>): Promise<AiRiskAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.update(aiRiskAssessments)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(
      eq(aiRiskAssessments.id, id),
      inArray(aiRiskAssessments.aiSystemId, 
        db.select({ id: aiSystems.id }).from(aiSystems).where(eq(aiSystems.orgProfileId, resolvedOrgId))
      )
    ))
    .returning();
  return assessment;
}

export async function deleteAiRiskAssessment(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db.select({ id: aiRiskAssessments.id })
    .from(aiRiskAssessments)
    .innerJoin(aiSystems, eq(aiRiskAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiRiskAssessments.id, id), eq(aiSystems.orgProfileId, orgProfileId)));

  if (!existing) throw new Error("AI risk assessment not found or unauthorized");
  await db.delete(aiRiskAssessments).where(eq(aiRiskAssessments.id, id));
}
export async function getAiConversations(userId: string, orgProfileId?: string): Promise<AiConversation[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(aiConversations).where(and(eq(aiConversations.userId, userId), eq(aiConversations.orgProfileId, resolvedOrgId))).orderBy(desc(aiConversations.updatedAt));
}

export async function getAiConversation(id: number, orgProfileId?: string): Promise<AiConversation | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [conversation] = await db.select().from(aiConversations).where(and(eq(aiConversations.id, id), eq(aiConversations.orgProfileId, resolvedOrgId)));
  return conversation;
}

export async function createAiConversation(orgProfileId: string, data: InsertAiConversation): Promise<AiConversation> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [conversation] = await db.insert(aiConversations).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return conversation;
}

export async function updateAiConversation(id: number, orgProfileId: string, data: Partial<InsertAiConversation>): Promise<AiConversation | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [conversation] = await db.update(aiConversations).set({ ...data, updatedAt: new Date() }).where(and(eq(aiConversations.id, id), eq(aiConversations.orgProfileId, resolvedOrgId))).returning();
  return conversation;
}

export async function deleteAiConversation(id: number, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify ownership
  const [existing] = await db.select({ id: aiConversations.id }).from(aiConversations).where(and(eq(aiConversations.id, id), eq(aiConversations.orgProfileId, resolvedOrgId)));
  if (!existing) throw new Error("Conversation not found or unauthorized");

  await db.delete(aiMessages).where(eq(aiMessages.conversationId, id));
  await db.delete(aiConversations).where(eq(aiConversations.id, id));
}

export async function getAiMessages(conversationId: number, orgProfileId?: string): Promise<AiMessage[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select({
    id: aiMessages.id,
    conversationId: aiMessages.conversationId,
    role: aiMessages.role,
    content: aiMessages.content,
    createdAt: aiMessages.createdAt,
  })
    .from(aiMessages)
    .innerJoin(aiConversations, eq(aiMessages.conversationId, aiConversations.id))
    .where(and(eq(aiMessages.conversationId, conversationId), eq(aiConversations.orgProfileId, resolvedOrgId)))
    .orderBy(aiMessages.createdAt);
}

export async function createAiMessage(data: InsertAiMessage): Promise<AiMessage> {
  // Implicit verification through conversation ownership check if we had orgProfileId in data, 
  // but aiMessages usually depends on the conversationId lookup.
  const [message] = await db.insert(aiMessages).values(data).returning();
  return message;
}

export async function getReports(orgProfileId?: string, limit?: number, offset?: number): Promise<Report[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  let query = db.select().from(reports).where(eq(reports.orgProfileId, resolvedOrgId)).orderBy(desc(reports.createdAt));

  if (limit !== undefined) {
    query.limit(limit);
  }
  if (offset !== undefined) {
    query.offset(offset);
  }

  return query;
}

export async function getReport(id: number, orgProfileId?: string): Promise<Report | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [report] = await db.select().from(reports)
    .where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)));
  return report;
}

export async function createReport(orgProfileId: string, data: InsertReport): Promise<Report> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db.insert(reports).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return report;
}

export async function updateReport(id: number, orgProfileId: string, data: Partial<InsertReport>): Promise<Report | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db.update(reports).set(data).where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId))).returning();
  return report;
}

export async function deleteReport(id: number, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(reports).where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)));
}

export async function getRegulatoryHierarchyByOrg(orgProfileId?: string): Promise<RegulatoryHierarchy[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(regulatoryHierarchy)
    .where(eq(regulatoryHierarchy.orgProfileId, resolvedOrgId))
    .orderBy(regulatoryHierarchy.hierarchyLevel, regulatoryHierarchy.regulationName);
}

export async function getRegulatoryHierarchyByLevel(hierarchyLevel: string, orgProfileId?: string): Promise<RegulatoryHierarchy[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(regulatoryHierarchy)
    .where(and(
      eq(regulatoryHierarchy.hierarchyLevel, hierarchyLevel as any),
      eq(regulatoryHierarchy.orgProfileId, resolvedOrgId)
    ))
    .orderBy(regulatoryHierarchy.regulationName);
}

export async function createRegulatoryHierarchy(orgProfileId: string, data: InsertRegulatoryHierarchy): Promise<RegulatoryHierarchy> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [hierarchy] = await db.insert(regulatoryHierarchy).values({ ...data, orgProfileId: resolvedOrgId } as typeof regulatoryHierarchy.$inferInsert).returning();
  return hierarchy;
}

export async function seedRegulatoryHierarchy(orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Check if data already exists to ensure idempotency
  const existing = await db.select().from(regulatoryHierarchy).where(eq(regulatoryHierarchy.orgProfileId, orgProfileId)).limit(1);
  if (existing.length > 0) {
    return; // Already seeded, skip
  }
  
  const { regulatoryHierarchySeedData } = await import("../seeds/enterpriseSeedData");
  for (const item of regulatoryHierarchySeedData) {
    await db.insert(regulatoryHierarchy).values({
      ...item,
      orgProfileId,
    } as typeof regulatoryHierarchy.$inferInsert).onConflictDoNothing();
  }
}

export async function getLegalBasisJustifications(orgProfileId?: string): Promise<LegalBasisJustification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(legalBasisJustifications)
    .where(eq(legalBasisJustifications.orgProfileId, resolvedOrgId))
    .orderBy(desc(legalBasisJustifications.createdAt));
}

export async function getLegalBasisJustificationById(id: string, orgProfileId?: string): Promise<LegalBasisJustification | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [justification] = await db.select().from(legalBasisJustifications)
    .where(and(eq(legalBasisJustifications.id, id), eq(legalBasisJustifications.orgProfileId, resolvedOrgId)));
  return justification;
}

export async function createLegalBasisJustification(orgProfileId: string, data: InsertLegalBasisJustification): Promise<LegalBasisJustification> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [justification] = await db.insert(legalBasisJustifications).values({ ...data, orgProfileId: resolvedOrgId } as typeof legalBasisJustifications.$inferInsert).returning();
  return justification;
}

export async function updateLegalBasisJustification(id: string, orgProfileId: string, data: Partial<InsertLegalBasisJustification>): Promise<LegalBasisJustification> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [justification] = await db.update(legalBasisJustifications)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(legalBasisJustifications.id, id), eq(legalBasisJustifications.orgProfileId, resolvedOrgId)))
    .returning();
  return justification;
}

export async function getLegitimateInterestAssessments(orgProfileId?: string): Promise<LegitimateInterestAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(legitimateInterestAssessments)
    .where(eq(legitimateInterestAssessments.orgProfileId, resolvedOrgId))
    .orderBy(desc(legitimateInterestAssessments.createdAt));
}

export async function getLegitimateInterestAssessmentById(id: string, orgProfileId?: string): Promise<LegitimateInterestAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.select().from(legitimateInterestAssessments)
    .where(and(eq(legitimateInterestAssessments.id, id), eq(legitimateInterestAssessments.orgProfileId, resolvedOrgId)));
  return assessment;
}

export async function createLegitimateInterestAssessment(orgProfileId: string, data: InsertLegitimateInterestAssessment): Promise<LegitimateInterestAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.insert(legitimateInterestAssessments).values({ ...data, orgProfileId: resolvedOrgId } as typeof legitimateInterestAssessments.$inferInsert).returning();
  return assessment;
}

export async function updateLegitimateInterestAssessment(id: string, orgProfileId: string, data: Partial<InsertLegitimateInterestAssessment>): Promise<LegitimateInterestAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db.update(legitimateInterestAssessments)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(legitimateInterestAssessments.id, id), eq(legitimateInterestAssessments.orgProfileId, resolvedOrgId)))
    .returning();
  return assessment;
}

export async function getRegulatoryCrossReferences(): Promise<RegulatoryCrossReference[]> {
  return db.select().from(regulatoryCrossReferences)
    .orderBy(regulatoryCrossReferences.sourceRegulation, regulatoryCrossReferences.sourceArticle);
}

export async function getRegulatoryCrossReferencesByRegulation(regulation: string): Promise<RegulatoryCrossReference[]> {
  return db.select().from(regulatoryCrossReferences)
    .where(eq(regulatoryCrossReferences.sourceRegulation, regulation))
    .orderBy(regulatoryCrossReferences.sourceArticle);
}

export async function createRegulatoryCrossReference(data: InsertRegulatoryCrossReference): Promise<RegulatoryCrossReference> {
  const [crossRef] = await db.insert(regulatoryCrossReferences).values(data as typeof regulatoryCrossReferences.$inferInsert).returning();
  return crossRef;
}

export async function seedRegulatoryCrossReferences(): Promise<void> {
  // Check if data already exists to ensure idempotency
  const existing = await db.select().from(regulatoryCrossReferences).limit(1);
  if (existing.length > 0) {
    return; // Already seeded, skip
  }
  // Note: regulatoryCrossReferencesSeedData not yet implemented in enterprise-seed-data.ts
}

export async function getEnterpriseControls(orgProfileId?: string): Promise<EnterpriseControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(enterpriseControls)
    .where(eq(enterpriseControls.orgProfileId, resolvedOrgId))
    .orderBy(enterpriseControls.controlId);
}

export async function getEnterpriseControlById(id: string, orgProfileId?: string): Promise<EnterpriseControl | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db.select().from(enterpriseControls)
    .where(and(eq(enterpriseControls.id, id), eq(enterpriseControls.orgProfileId, resolvedOrgId)));
  return control;
}

export async function createEnterpriseControl(orgProfileId: string, data: InsertEnterpriseControl): Promise<EnterpriseControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db.insert(enterpriseControls).values({ ...data, orgProfileId: resolvedOrgId } as typeof enterpriseControls.$inferInsert).returning();
  return control;
}

export async function updateEnterpriseControl(id: string, orgProfileId: string, data: Partial<InsertEnterpriseControl>): Promise<EnterpriseControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db.update(enterpriseControls)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(enterpriseControls.id, id), eq(enterpriseControls.orgProfileId, resolvedOrgId)))
    .returning();
  return control;
}

export async function seedEnterpriseControls(orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Check if data already exists for this org to ensure idempotency
  const existing = await db.select().from(enterpriseControls)
    .where(eq(enterpriseControls.orgProfileId, orgProfileId))
    .limit(1);
  if (existing.length > 0) {
    return; // Already seeded, skip
  }
  
  const { defaultEnterpriseControlsSeedData } = await import("../seeds/enterpriseSeedData");
  for (const item of defaultEnterpriseControlsSeedData) {
    await db.insert(enterpriseControls).values({
      ...item,
      orgProfileId,
      implementationStatus: "not_started",
    } as typeof enterpriseControls.$inferInsert).onConflictDoNothing();
  }
}

export async function getBreachIncidents(orgProfileId?: string): Promise<BreachIncident[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  return db.select().from(breachIncidents)
    .where(eq(breachIncidents.orgProfileId, resolvedOrgId))
    .orderBy(desc(breachIncidents.createdAt));
}

export async function getBreachIncidentById(id: string, orgProfileId?: string): Promise<BreachIncident | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [incident] = await db.select().from(breachIncidents)
    .where(and(eq(breachIncidents.id, id), eq(breachIncidents.orgProfileId, resolvedOrgId)));
  return incident;
}

export async function createBreachIncident(orgProfileId: string, data: InsertBreachIncident): Promise<BreachIncident> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [incident] = await db.insert(breachIncidents).values({ ...data, orgProfileId: resolvedOrgId } as typeof breachIncidents.$inferInsert).returning();
  return incident;
}

export async function updateBreachIncident(id: string, orgProfileId: string, data: Partial<InsertBreachIncident>): Promise<BreachIncident> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [incident] = await db.update(breachIncidents)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(breachIncidents.id, id), eq(breachIncidents.orgProfileId, resolvedOrgId)))
    .returning();
  return incident;
}

export async function getBreachNotificationRequirements(): Promise<BreachNotificationRequirement[]> {
  return db.select().from(breachNotificationRequirements)
    .orderBy(breachNotificationRequirements.jurisdiction);
}

export async function getBreachNotificationRequirementsByJurisdiction(jurisdiction: string): Promise<BreachNotificationRequirement[]> {
  return db.select().from(breachNotificationRequirements)
    .where(eq(breachNotificationRequirements.jurisdiction, jurisdiction));
}

export async function seedBreachNotificationRequirements(): Promise<void> {
  const { breachNotificationRequirementsSeedData } = await import("../seeds/enterpriseSeedData");
  for (const item of breachNotificationRequirementsSeedData) {
    await db.insert(breachNotificationRequirements).values(item).onConflictDoNothing();
  }
}

export async function getConsentPreferences(orgProfileId?: string): Promise<ConsentPreference[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(consentPreferences)
    .where(eq(consentPreferences.orgProfileId, resolvedOrgId))
    .orderBy(desc(consentPreferences.lastUpdatedAt));
}

export async function getConsentPreferenceByDataSubject(orgProfileId: string, dataSubjectId: string): Promise<ConsentPreference | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db.select().from(consentPreferences)
    .where(and(
      eq(consentPreferences.orgProfileId, resolvedOrgId),
      eq(consentPreferences.dataSubjectId, dataSubjectId)
    ));
  return preference;
}

export async function createConsentPreference(orgProfileId: string, data: InsertConsentPreference): Promise<ConsentPreference> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db.insert(consentPreferences).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return preference;
}

export async function updateConsentPreference(id: string, orgProfileId: string, data: Partial<InsertConsentPreference>): Promise<ConsentPreference> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db.update(consentPreferences)
    .set({ ...data, lastUpdatedAt: new Date() })
    .where(and(eq(consentPreferences.id, id), eq(consentPreferences.orgProfileId, resolvedOrgId)))
    .returning();
  return preference;
}

export async function getCookieScans(orgProfileId?: string): Promise<CookieScan[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(cookieScans)
    .where(eq(cookieScans.orgProfileId, resolvedOrgId))
    .orderBy(desc(cookieScans.lastScanned));
}

export async function createCookieScan(orgProfileId: string, data: InsertCookieScan): Promise<CookieScan> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [scan] = await db.insert(cookieScans).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return scan;
}

export async function getConsentIntegrations(orgProfileId?: string): Promise<ConsentIntegration[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(consentIntegrations)
    .where(eq(consentIntegrations.orgProfileId, resolvedOrgId))
    .orderBy(desc(consentIntegrations.lastSync));
}

export async function createConsentIntegration(orgProfileId: string, data: InsertConsentIntegration): Promise<ConsentIntegration> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db.insert(consentIntegrations).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return integration;
}

export async function updateConsentIntegration(id: string, orgProfileId: string, data: Partial<InsertConsentIntegration>): Promise<ConsentIntegration> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db.update(consentIntegrations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(consentIntegrations.id, id), eq(consentIntegrations.orgProfileId, resolvedOrgId)))
    .returning();
  return integration;
}

export async function getConsentActivityLog(orgProfileId?: string, limit: number = 20): Promise<ConsentActivityLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(consentActivityLog)
    .where(eq(consentActivityLog.orgProfileId, resolvedOrgId))
    .orderBy(desc(consentActivityLog.timestamp))
    .limit(limit);
}

export async function createConsentActivityLog(orgProfileId: string, data: InsertConsentActivityLog): Promise<ConsentActivityLog> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [activity] = await db.insert(consentActivityLog).values({ ...data, orgProfileId: resolvedOrgId }).returning();
  return activity;
}

export async function seedConsentHubData(orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const existingScans = await getCookieScans(orgProfileId);
  if (existingScans.length > 0) return;

  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  const cookieScanData: InsertCookieScan[] = [
    { orgProfileId, domain: "app.halogate.io", lastScanned: hoursAgo(4), totalCookies: 24, essentialCount: 8, analyticsCount: 6, marketingCount: 7, functionalCount: 3, complianceStatus: "compliant", undeclaredCookies: 0 },
    { orgProfileId, domain: "blog.halogate.io", lastScanned: hoursAgo(12), totalCookies: 18, essentialCount: 5, analyticsCount: 4, marketingCount: 6, functionalCount: 3, complianceStatus: "warning", undeclaredCookies: 2 },
    { orgProfileId, domain: "docs.halogate.io", lastScanned: daysAgo(1), totalCookies: 12, essentialCount: 6, analyticsCount: 3, marketingCount: 2, functionalCount: 1, complianceStatus: "compliant", undeclaredCookies: 0 },
    { orgProfileId, domain: "portal.halogate.io", lastScanned: daysAgo(2), totalCookies: 31, essentialCount: 10, analyticsCount: 8, marketingCount: 9, functionalCount: 4, complianceStatus: "non-compliant", undeclaredCookies: 5 },
  ];

  for (const scan of cookieScanData) {
    await createCookieScan(scan);
  }

  const integrationData: InsertConsentIntegration[] = [
    { orgProfileId, platform: "Salesforce CRM", iconType: "database", lastSync: hoursAgo(1), status: "synced", recordsSynced: 12450, pendingChanges: 0 },
    { orgProfileId, platform: "HubSpot Marketing", iconType: "mail", lastSync: hoursAgo(3), status: "synced", recordsSynced: 8920, pendingChanges: 15 },
    { orgProfileId, platform: "Marketo", iconType: "target", lastSync: hoursAgo(6), status: "warning", recordsSynced: 5430, pendingChanges: 234 },
    { orgProfileId, platform: "Segment CDP", iconType: "zap", lastSync: daysAgo(1), status: "error", recordsSynced: 0, pendingChanges: 1280 },
    { orgProfileId, platform: "Intercom", iconType: "bell", lastSync: hoursAgo(2), status: "synced", recordsSynced: 3200, pendingChanges: 8 },
  ];

  for (const integration of integrationData) {
    await createConsentIntegration(integration);
  }

  const preferenceData: InsertConsentPreference[] = [
    { orgProfileId, dataSubjectId: "USR-001", email: "john.smith@example.com", marketingEmail: true, marketingSms: false, marketingPush: true, thirdPartySharing: false, cookieAnalytics: true },
    { orgProfileId, dataSubjectId: "USR-002", email: "sarah.johnson@example.com", marketingEmail: true, marketingSms: true, marketingPush: true, thirdPartySharing: true, cookieAnalytics: true },
    { orgProfileId, dataSubjectId: "USR-003", email: "michael.chen@example.com", marketingEmail: false, marketingSms: false, marketingPush: false, thirdPartySharing: false, cookieAnalytics: false },
    { orgProfileId, dataSubjectId: "USR-004", email: "emma.wilson@example.com", marketingEmail: true, marketingSms: false, marketingPush: true, thirdPartySharing: false, cookieAnalytics: true },
    { orgProfileId, dataSubjectId: "USR-005", email: "david.brown@example.com", marketingEmail: false, marketingSms: false, marketingPush: true, thirdPartySharing: false, cookieAnalytics: true },
  ];

  for (const pref of preferenceData) {
    const existing = await getConsentPreferenceByDataSubject(orgProfileId, pref.dataSubjectId);
    if (!existing) {
      await createConsentPreference(pref);
    }
  }

  const activityData: InsertConsentActivityLog[] = [
    { orgProfileId, action: "Consent Granted", subject: "john.smith@example.com", details: "Marketing", timestamp: hoursAgo(1) },
    { orgProfileId, action: "Preference Updated", subject: "sarah.johnson@example.com", details: "Email Opt-out", timestamp: hoursAgo(3) },
    { orgProfileId, action: "Cookie Scan Completed", subject: "app.halogate.io", details: "24 cookies detected", timestamp: hoursAgo(4) },
    { orgProfileId, action: "Consent Withdrawn", subject: "michael.chen@example.com", details: "Third-Party Sharing", timestamp: hoursAgo(8) },
    { orgProfileId, action: "New Integration Synced", subject: "HubSpot Marketing", details: "8920 records", timestamp: hoursAgo(12) },
    { orgProfileId, action: "Cookie Scan Completed", subject: "blog.halogate.io", details: "18 cookies detected", timestamp: hoursAgo(14) },
    { orgProfileId, action: "Preference Updated", subject: "emma.wilson@example.com", details: "Push Opt-in", timestamp: hoursAgo(18) },
    { orgProfileId, action: "Consent Granted", subject: "new.user@example.com", details: "Analytics", timestamp: hoursAgo(24) },
    { orgProfileId, action: "Integration Error", subject: "Segment CDP", details: "Connection timeout", timestamp: daysAgo(1) },
    { orgProfileId, action: "Preference Updated", subject: "david.brown@example.com", details: "SMS Opt-out", timestamp: daysAgo(2) },
  ];

  for (const activity of activityData) {
    await createConsentActivityLog(activity);
  }
}

export async function getComplianceWorkbookProgress(id: number, organizationId?: number): Promise<ComplianceWorkbookProgress | undefined> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [progress] = await db.select().from(complianceWorkbookProgress)
    .where(and(eq(complianceWorkbookProgress.id, id), eq(complianceWorkbookProgress.organizationId, resolvedOrgId)));
  return progress;
}

export async function getAllComplianceWorkbookProgress(organizationId?: number): Promise<ComplianceWorkbookProgress[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db.select().from(complianceWorkbookProgress)
    .where(eq(complianceWorkbookProgress.organizationId, resolvedOrgId))
    .orderBy(desc(complianceWorkbookProgress.createdAt));
}

export async function getUserProgress(userId: number, contentId: number, organizationId?: number): Promise<ComplianceWorkbookProgress | undefined> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [progress] = await db.select().from(complianceWorkbookProgress)
    .where(and(
      eq(complianceWorkbookProgress.userId, userId),
      eq(complianceWorkbookProgress.contentId, contentId),
      eq(complianceWorkbookProgress.organizationId, resolvedOrgId)
    ));
  return progress;
}

export async function getUserAllProgress(userId: number, organizationId?: number): Promise<ComplianceWorkbookProgress[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (resolvedOrgId) {
    return await db.select().from(complianceWorkbookProgress)
      .where(and(
        eq(complianceWorkbookProgress.userId, userId),
        eq(complianceWorkbookProgress.organizationId, resolvedOrgId)
      ))
      .orderBy(desc(complianceWorkbookProgress.createdAt));
  }

  logger.warn('[Security] getUserAllProgress() called without organizationId - should only be used by platform admins');
  return await db.select().from(complianceWorkbookProgress)
    .where(eq(complianceWorkbookProgress.userId, userId))
    .orderBy(desc(complianceWorkbookProgress.createdAt));
}

export async function createComplianceWorkbookProgress(organizationId: number, data: InsertComplianceWorkbookProgress): Promise<ComplianceWorkbookProgress> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [progress] = await db.insert(complianceWorkbookProgress).values({ ...data, organizationId: resolvedOrgId }).returning();
  return progress;
}

export async function updateComplianceWorkbookProgress(id: number, organizationId: number, data: Partial<ComplianceWorkbookProgress>): Promise<ComplianceWorkbookProgress | undefined> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db.update(complianceWorkbookProgress)
    .set(data)
    .where(and(eq(complianceWorkbookProgress.id, id), eq(complianceWorkbookProgress.organizationId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteComplianceWorkbookProgress(id: number, organizationId: number): Promise<boolean> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId ? Number(getTenantContext()?.organizationId) : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const result = await db.delete(complianceWorkbookProgress).where(and(eq(complianceWorkbookProgress.id, id), eq(complianceWorkbookProgress.organizationId, resolvedOrgId))).returning();
  return result.length > 0;
}

export async function getComplianceChecklistItem(id: number, orgProfileId?: string): Promise<ComplianceChecklistItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db.select({
    id: complianceChecklistItems.id,
    contentId: complianceChecklistItems.contentId,
    itemOrder: complianceChecklistItems.itemOrder,
    category: complianceChecklistItems.category,
    title: complianceChecklistItems.title,
    description: complianceChecklistItems.description,
    requiresEvidence: complianceChecklistItems.requiresEvidence,
    evidenceType: complianceChecklistItems.evidenceType,
    regulatoryRef: complianceChecklistItems.regulatoryRef,
    isRequired: complianceChecklistItems.isRequired
  })
    .from(complianceChecklistItems)
    .innerJoin(blockchainComplianceContent, eq(complianceChecklistItems.contentId, blockchainComplianceContent.id))
    .where(and(eq(complianceChecklistItems.id, id), eq(blockchainComplianceContent.orgProfileId, resolvedOrgId)));
  return item;
}

export async function getChecklistItems(contentId: number, orgProfileId?: string): Promise<ComplianceChecklistItem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db.select({
    id: complianceChecklistItems.id,
    contentId: complianceChecklistItems.contentId,
    itemOrder: complianceChecklistItems.itemOrder,
    category: complianceChecklistItems.category,
    title: complianceChecklistItems.title,
    description: complianceChecklistItems.description,
    requiresEvidence: complianceChecklistItems.requiresEvidence,
    evidenceType: complianceChecklistItems.evidenceType,
    regulatoryRef: complianceChecklistItems.regulatoryRef,
    isRequired: complianceChecklistItems.isRequired
  })
    .from(complianceChecklistItems)
    .innerJoin(blockchainComplianceContent, eq(complianceChecklistItems.contentId, blockchainComplianceContent.id))
    .where(and(eq(complianceChecklistItems.contentId, contentId), eq(blockchainComplianceContent.orgProfileId, resolvedOrgId)))
    .orderBy(complianceChecklistItems.itemOrder);
}

export async function createComplianceChecklistItem(data: InsertComplianceChecklistItem, orgProfileId: string): Promise<ComplianceChecklistItem> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Ownership verification
  const [parent] = await db.select().from(blockchainComplianceContent).where(and(eq(blockchainComplianceContent.id, data.contentId), eq(blockchainComplianceContent.orgProfileId, orgProfileId)));
  if (!parent) throw new Error("Parent content not found or unauthorized");

  const [item] = await db.insert(complianceChecklistItems).values(data).returning();
  return item;
}

export async function createBulkComplianceChecklistItems(data: InsertComplianceChecklistItem[], orgProfileId: string): Promise<ComplianceChecklistItem[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (data.length === 0) return [];
  
  // Verify all items belong to organization via parent content
  const contentIds = [...new Set(data.map(d => d.contentId))];
  for (const cid of contentIds) {
    const [parent] = await db.select().from(blockchainComplianceContent).where(and(eq(blockchainComplianceContent.id, cid), eq(blockchainComplianceContent.orgProfileId, orgProfileId)));
    if (!parent) throw new Error(`Parent content ${cid} not found or unauthorized for organization`);
  }

  return await db.insert(complianceChecklistItems).values(data).returning();
}

export async function updateComplianceChecklistItem(id: number, orgProfileId: string, data: Partial<ComplianceChecklistItem>): Promise<ComplianceChecklistItem | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db.update(complianceChecklistItems)
    .set(data)
    .where(and(
      eq(complianceChecklistItems.id, id),
      inArray(complianceChecklistItems.contentId, 
        db.select({ id: blockchainComplianceContent.id }).from(blockchainComplianceContent).where(eq(blockchainComplianceContent.orgProfileId, orgProfileId))
      )
    ))
    .returning();
  return updated;
}

export async function deleteComplianceChecklistItem(id: number, orgProfileId: string): Promise<boolean> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db.select({ id: complianceChecklistItems.id })
    .from(complianceChecklistItems)
    .innerJoin(blockchainComplianceContent, eq(complianceChecklistItems.contentId, blockchainComplianceContent.id))
    .where(and(eq(complianceChecklistItems.id, id), eq(blockchainComplianceContent.orgProfileId, orgProfileId)));

  if (!existing) return false;

  const result = await db.delete(complianceChecklistItems).where(eq(complianceChecklistItems.id, id)).returning();
  return result.length > 0;
}

export async function deleteChecklistItemsByContent(contentId: number, orgProfileId: string): Promise<boolean> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [parent] = await db.select().from(blockchainComplianceContent).where(and(eq(blockchainComplianceContent.id, contentId), eq(blockchainComplianceContent.orgProfileId, orgProfileId)));
  if (!parent) return false;

  const result = await db.delete(complianceChecklistItems).where(eq(complianceChecklistItems.contentId, contentId)).returning();
  return result.length > 0;
}

// ─── Policy ↔ Control Mappings ───────────────────────────────────────────────

export async function linkPolicyToControl(
  orgProfileId: string,
  policyId: string,
  controlId: string,
  mappingType: string = "implements",
  notes?: string,
  createdBy?: string
): Promise<PolicyControlMapping> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  const [mapping] = await db
    .insert(policyControlMappings)
    .values({ orgProfileId: resolvedOrgId, policyId, controlId, mappingType, notes, createdBy })
    .onConflictDoNothing()
    .returning();
  return mapping;
}

export async function unlinkPolicyFromControl(
  orgProfileId: string,
  policyId: string,
  controlId: string
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  await db
    .delete(policyControlMappings)
    .where(
      and(
        eq(policyControlMappings.orgProfileId, resolvedOrgId),
        eq(policyControlMappings.policyId, policyId),
        eq(policyControlMappings.controlId, controlId)
      )
    );
}

export async function getPolicyControls(orgProfileId: string, policyId: string): Promise<PolicyControlMapping[]> {
  return db
    .select()
    .from(policyControlMappings)
    .where(
      and(
        eq(policyControlMappings.orgProfileId, orgProfileId),
        eq(policyControlMappings.policyId, policyId)
      )
    );
}

export async function getControlPolicies(orgProfileId: string, controlId: string): Promise<PolicyControlMapping[]> {
  return db
    .select()
    .from(policyControlMappings)
    .where(
      and(
        eq(policyControlMappings.orgProfileId, orgProfileId),
        eq(policyControlMappings.controlId, controlId)
      )
    );
}


// Remediation Agent Storage Integration
export async function createRemediationPlan(plan: InsertRemediationPlan, tasks: InsertRemediationTask[]): Promise<RemediationPlan> {
  if (!plan.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(remediationPlans).values(plan).returning();
  
  if (tasks.length > 0) {
    const tasksWithPlanId = tasks.map(t => ({ ...t, remediationPlanId: created.id, orgProfileId: plan.orgProfileId }));
    await db.insert(remediationTasks).values(tasksWithPlanId);
  }
  
  return created;
}

export async function getRemediationPlansByOrg(orgProfileId: string): Promise<RemediationPlan[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(remediationPlans)
    .where(eq(remediationPlans.orgProfileId, orgProfileId))
    .orderBy(desc(remediationPlans.createdAt));
}

export async function getRemediationTasks(planId: string, orgProfileId: string): Promise<RemediationTask[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(remediationTasks)
    .where(and(eq(remediationTasks.remediationPlanId, planId), eq(remediationTasks.orgProfileId, orgProfileId)))
    .orderBy(remediationTasks.stepNumber);
}

export async function updateRemediationTaskStatus(id: string, orgProfileId: string, status: string, deliverableLink?: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [task] = await db.select()
    .from(remediationTasks)
    .where(and(eq(remediationTasks.id, id), eq(remediationTasks.orgProfileId, orgProfileId)))
    .limit(1);

  if (!task) return;

  await db.update(remediationTasks)
    .set({ 
      status: status as any, 
      deliverableLink, 
      completedAt: status === 'completed' ? new Date() : null, 
      updatedAt: new Date() 
    })
    .where(and(eq(remediationTasks.id, id), eq(remediationTasks.orgProfileId, orgProfileId)));

  // If task is completed, trigger the Evidence Collection Agent
  if (status === 'completed') {
    const [plan] = await db.select()
      .from(remediationPlans)
      .where(eq(remediationPlans.id, task.remediationPlanId))
      .limit(1);

    if (plan) {
      logger.info(`[Remediation] Task ${id} completed. Signaling Evidence Collection Agent for ${plan.sourceControlId}`);
      await crossPortalEventService.publishEvent("remediation.task_completed", {
        taskId: id,
        orgProfileId: task.orgProfileId,
        sourceControlId: plan.sourceControlId,
        deliverableLink
      }, { sourcePortal: "remediation-engine" });
    }
  }
}
