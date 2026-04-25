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

  if (resolvedOrgId === "platform") {
    return db.select().from(incidents).orderBy(desc(incidents.createdAt));
  }

  return db
    .select()
    .from(incidents)
    .where(eq(incidents.orgProfileId, resolvedOrgId))
    .orderBy(desc(incidents.createdAt));
}

export async function getIncident(
  id: string,
  orgProfileId?: string,
): Promise<Incident | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause =
    resolvedOrgId !== "platform"
      ? and(eq(incidents.id, id), eq(incidents.orgProfileId, resolvedOrgId))
      : eq(incidents.id, id);

  const [incident] = await db.select().from(incidents).where(whereClause);
  return incident;
}

export async function createIncident(incident: InsertIncident): Promise<Incident> {
  if (!incident.orgProfileId)
    throw new Error("orgProfileId is required for creating incidents (Rule 6 Violation)");
  const [created] = await db.insert(incidents).values(incident).returning();
  return created;
}

export async function updateIncident(
  id: string,
  orgProfileId: string,
  data: Partial<Incident>,
): Promise<Incident | undefined> {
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
            "Please describe the actions taken to address this incident.",
        );
      }

      // Ensure resolvedBy is set
      const resolvedBy = data.resolvedBy || existing.resolvedBy;
      if (!resolvedBy) {
        throw new Error(
          "Cannot resolve incident without specifying who resolved it. " +
            "Please set the resolvedBy field.",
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
              "Please provide a post-incident review and lessons learned to prevent recurrence.",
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
              "Consider adding this information for complete incident documentation.",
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
        .where(
          and(
            eq(breachNotifications.incidentId, id),
            eq(breachNotifications.orgProfileId, orgProfileId),
          ),
        )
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
                  `but notification has not been completed. Please complete breach notification before resolving incident.`,
              );
            }

            throw new Error(
              "Cannot resolve incident - GDPR breach notification is required but not yet completed. " +
                "Please complete notification to regulatory authorities before resolving incident.",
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
              "Complete all required notifications before resolving incident.",
          );
        }

        // If notification sent, ensure data subjects were notified if required
        if (
          breachNotification.gdprNotificationRequired &&
          !breachNotification.dataSubjectsNotified
        ) {
          logger.warn(
            `[SLA Warning] Incident ${id} being resolved but data subjects have not been notified. ` +
              "GDPR Article 34 may require individual notification depending on risk assessment.",
          );
        }
      }
    }

    // Update incident
    const [updated] = await tx
      .update(incidents)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(incidents.id, id), eq(incidents.orgProfileId, orgProfileId)))
      .returning();

    logger.info(`[Incident] Updated incident ${id} - Status: ${updated.status}`);

    return updated;
  });
}

export async function getSmartContractAudits(orgProfileId?: string): Promise<SmartContractAudit[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(smartContractAudits)
    .where(eq(smartContractAudits.orgProfileId, resolvedOrgId))
    .orderBy(desc(smartContractAudits.auditDate));
}

export async function getSmartContractAudit(
  id: string,
  orgProfileId?: string,
): Promise<SmartContractAudit | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [audit] = await db
    .select()
    .from(smartContractAudits)
    .where(
      and(eq(smartContractAudits.id, id), eq(smartContractAudits.orgProfileId, resolvedOrgId)),
    );
  return audit;
}

export async function createSmartContractAudit(
  orgProfileId: string,
  data: InsertSmartContractAudit,
): Promise<SmartContractAudit> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [audit] = await db
    .insert(smartContractAudits)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return audit;
}

export async function updateSmartContractAudit(
  id: string,
  orgProfileId: string,
  data: Partial<SmartContractAudit>,
): Promise<SmartContractAudit | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(smartContractAudits)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(smartContractAudits.id, id), eq(smartContractAudits.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getLawEnforcementRequests(
  orgProfileId?: string,
): Promise<LawEnforcementRequest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(lawEnforcementRequests)
    .where(eq(lawEnforcementRequests.orgProfileId, resolvedOrgId))
    .orderBy(desc(lawEnforcementRequests.receivedAt));
}

export async function getLawEnforcementRequest(
  id: string,
  orgProfileId?: string,
): Promise<LawEnforcementRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db
    .select()
    .from(lawEnforcementRequests)
    .where(
      and(
        eq(lawEnforcementRequests.id, id),
        eq(lawEnforcementRequests.orgProfileId, resolvedOrgId),
      ),
    );
  return request;
}

export async function createLawEnforcementRequest(
  orgProfileId: string,
  data: InsertLawEnforcementRequest,
): Promise<LawEnforcementRequest> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db
    .insert(lawEnforcementRequests)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return request;
}

export async function updateLawEnforcementRequest(
  id: string,
  orgProfileId: string,
  data: Partial<LawEnforcementRequest>,
): Promise<LawEnforcementRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(lawEnforcementRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(lawEnforcementRequests.id, id),
        eq(lawEnforcementRequests.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getDestructionCertificates(
  orgProfileId?: string,
): Promise<DestructionCertificate[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(destructionCertificates)
    .where(eq(destructionCertificates.orgProfileId, resolvedOrgId))
    .orderBy(desc(destructionCertificates.createdAt));
}

export async function getDestructionCertificate(
  id: string,
  orgProfileId?: string,
): Promise<DestructionCertificate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [cert] = await db
    .select()
    .from(destructionCertificates)
    .where(
      and(
        eq(destructionCertificates.id, id),
        eq(destructionCertificates.orgProfileId, resolvedOrgId),
      ),
    );
  return cert;
}

export async function createDestructionCertificate(
  orgProfileId: string,
  cert: InsertDestructionCertificate & { certificateNumber: string },
): Promise<DestructionCertificate> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(destructionCertificates)
    .values({ ...cert, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDestructionCertificate(
  id: string,
  orgProfileId: string,
  data: Partial<DestructionCertificate>,
): Promise<DestructionCertificate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(destructionCertificates)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(destructionCertificates.id, id),
        eq(destructionCertificates.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getPricingInquiries(orgProfileId?: string): Promise<PricingInquiry[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(pricingInquiries)
    .where(eq(pricingInquiries.orgProfileId, resolvedOrgId))
    .orderBy(desc(pricingInquiries.createdAt));
}

export async function getPricingInquiry(
  id: string,
  orgProfileId?: string,
): Promise<PricingInquiry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [inquiry] = await db
    .select()
    .from(pricingInquiries)
    .where(and(eq(pricingInquiries.id, id), eq(pricingInquiries.orgProfileId, resolvedOrgId)))
    .limit(1);
  return inquiry;
}

export async function createPricingInquiry(
  orgProfileId: string,
  inquiry: InsertPricingInquiry,
): Promise<PricingInquiry> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(pricingInquiries)
    .values({ ...inquiry, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePricingInquiry(
  id: string,
  orgProfileId: string,
  data: Partial<PricingInquiry>,
): Promise<PricingInquiry | undefined> {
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
  return db
    .select()
    .from(regulationAnalyses)
    .where(eq(regulationAnalyses.orgProfileId, resolvedOrgId))
    .orderBy(desc(regulationAnalyses.createdAt));
}

export async function getRegulationAnalysis(
  id: string,
  orgProfileId?: string,
): Promise<RegulationAnalysis | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [analysis] = await db
    .select()
    .from(regulationAnalyses)
    .where(and(eq(regulationAnalyses.id, id), eq(regulationAnalyses.orgProfileId, resolvedOrgId)))
    .limit(1);
  return analysis;
}

export async function createRegulationAnalysis(
  orgProfileId: string,
  analysis: InsertRegulationAnalysis,
): Promise<RegulationAnalysis> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(regulationAnalyses)
    .values({ ...analysis, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateRegulationAnalysis(
  id: string,
  orgProfileId: string,
  data: Partial<RegulationAnalysis>,
): Promise<RegulationAnalysis | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(regulationAnalyses)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(regulationAnalyses.id, id), eq(regulationAnalyses.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getGeneratedControls(
  analysisId: string,
  orgProfileId?: string,
): Promise<GeneratedControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(generatedControls)
    .where(
      and(
        eq(generatedControls.analysisId, analysisId),
        eq(generatedControls.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(generatedControls.createdAt));
}

export async function getAllGeneratedControls(orgProfileId?: string): Promise<GeneratedControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(generatedControls)
    .where(eq(generatedControls.orgProfileId, resolvedOrgId))
    .orderBy(desc(generatedControls.createdAt));
}

export async function createGeneratedControl(
  orgProfileId: string,
  control: InsertGeneratedControl,
): Promise<GeneratedControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(generatedControls)
    .values({ ...control, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateGeneratedControl(
  id: string,
  orgProfileId: string,
  data: Partial<GeneratedControl>,
): Promise<GeneratedControl | undefined> {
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
  return db
    .select()
    .from(playbookScenarios)
    .where(eq(playbookScenarios.orgProfileId, resolvedOrgId))
    .orderBy(desc(playbookScenarios.createdAt));
}

export async function getPlaybookScenario(
  id: string,
  orgProfileId?: string,
): Promise<PlaybookScenario | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [scenario] = await db
    .select()
    .from(playbookScenarios)
    .where(and(eq(playbookScenarios.id, id), eq(playbookScenarios.orgProfileId, resolvedOrgId)))
    .limit(1);
  return scenario;
}

export async function createPlaybookScenario(
  orgProfileId: string,
  scenario: InsertPlaybookScenario,
): Promise<PlaybookScenario> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(playbookScenarios)
    .values({ ...scenario, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePlaybookScenario(
  id: string,
  orgProfileId: string,
  data: Partial<PlaybookScenario>,
): Promise<PlaybookScenario | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookScenarios)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(playbookScenarios.id, id), eq(playbookScenarios.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookPhases(
  scenarioId: string,
  orgProfileId?: string,
): Promise<PlaybookPhase[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(playbookPhases)
    .where(
      and(
        eq(playbookPhases.scenarioId, scenarioId),
        eq(playbookPhases.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(playbookPhases.orderIndex);
}

export async function getPlaybookPhase(
  id: string,
  orgProfileId?: string,
): Promise<PlaybookPhase | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [phase] = await db
    .select()
    .from(playbookPhases)
    .where(and(eq(playbookPhases.id, id), eq(playbookPhases.orgProfileId, resolvedOrgId)))
    .limit(1);
  return phase;
}

export async function createPlaybookPhase(
  orgProfileId: string,
  phase: InsertPlaybookPhase,
): Promise<PlaybookPhase> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(playbookPhases)
    .values({ ...phase, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePlaybookPhase(
  id: string,
  orgProfileId: string,
  data: Partial<PlaybookPhase>,
): Promise<PlaybookPhase | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookPhases)
    .set(data)
    .where(and(eq(playbookPhases.id, id), eq(playbookPhases.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookMilestones(
  phaseId: string,
  orgProfileId?: string,
): Promise<PlaybookMilestone[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(playbookMilestones)
    .where(
      and(
        eq(playbookMilestones.phaseId, phaseId),
        eq(playbookMilestones.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(playbookMilestones.orderIndex);
}

export async function getPlaybookMilestone(
  id: string,
  orgProfileId?: string,
): Promise<PlaybookMilestone | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [milestone] = await db
    .select()
    .from(playbookMilestones)
    .where(and(eq(playbookMilestones.id, id), eq(playbookMilestones.orgProfileId, resolvedOrgId)))
    .limit(1);
  return milestone;
}

export async function createPlaybookMilestone(
  orgProfileId: string,
  milestone: InsertPlaybookMilestone,
): Promise<PlaybookMilestone> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(playbookMilestones)
    .values({ ...milestone, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePlaybookMilestone(
  id: string,
  orgProfileId: string,
  data: Partial<PlaybookMilestone>,
): Promise<PlaybookMilestone | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookMilestones)
    .set(data)
    .where(and(eq(playbookMilestones.id, id), eq(playbookMilestones.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookActionItems(
  milestoneId: string,
  orgProfileId?: string,
): Promise<PlaybookActionItem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(playbookActionItems)
    .where(
      and(
        eq(playbookActionItems.milestoneId, milestoneId),
        eq(playbookActionItems.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(playbookActionItems.orderIndex);
}

export async function getPlaybookActionItem(
  id: string,
  orgProfileId?: string,
): Promise<PlaybookActionItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db
    .select()
    .from(playbookActionItems)
    .where(and(eq(playbookActionItems.id, id), eq(playbookActionItems.orgProfileId, resolvedOrgId)))
    .limit(1);
  return item;
}

export async function createPlaybookActionItem(
  orgProfileId: string,
  item: InsertPlaybookActionItem,
): Promise<PlaybookActionItem> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(playbookActionItems)
    .values({ ...item, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePlaybookActionItem(
  id: string,
  orgProfileId: string,
  data: Partial<PlaybookActionItem>,
): Promise<PlaybookActionItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(playbookActionItems)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(playbookActionItems.id, id), eq(playbookActionItems.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPlaybookChangeLogs(
  orgProfileId?: string,
  entityType?: string,
  entityId?: string,
): Promise<PlaybookChangeLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(playbookChangeLogs.orgProfileId, resolvedOrgId)];
  if (entityType) conditions.push(eq(playbookChangeLogs.entityType, entityType));
  if (entityId) conditions.push(eq(playbookChangeLogs.entityId, entityId));
  return db
    .select()
    .from(playbookChangeLogs)
    .where(and(...conditions))
    .orderBy(desc(playbookChangeLogs.createdAt));
}

export async function createPlaybookChangeLog(
  log: InsertPlaybookChangeLog,
): Promise<PlaybookChangeLog> {
  if (!log.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(playbookChangeLogs).values(log).returning();
  return created;
}

// [MOVED to ./playbookScenarioSeeds — re-exported below for back-compat]
export {
  seedChainLinkageScenario,
  seedConsentGateScenario,
  seedBreachResponseScenario,
  seedPrivacyAnalyticsScenario,
  seedMADueDiligenceScenario,
  seedEmployeePrivacyScenario,
  seedSmartContractPrivacyScenario,
  seedDeFiComplianceScenario,
  seedPostQuantumScenario,
  seedAgenticAIScenario,
  seedTradFiOnRampScenario,
  seedZKPKYCScenario,
  seedDSARAutomationScenario,
} from "./playbookScenarioSeeds";

export async function getConsentRecords(orgProfileId: string): Promise<ConsentRecord[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(consentRecords)
    .where(eq(consentRecords.orgProfileId, orgProfileId))
    .orderBy(desc(consentRecords.createdAt));
}

export async function getConsentRecord(
  id: string,
  orgProfileId: string,
): Promise<ConsentRecord | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [record] = await db
    .select()
    .from(consentRecords)
    .where(and(eq(consentRecords.id, id), eq(consentRecords.orgProfileId, orgProfileId)));
  return record;
}

export async function createConsentRecord(record: InsertConsentRecord): Promise<ConsentRecord> {
  if (!record.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(consentRecords).values(record).returning();
  return created;
}

export async function updateConsentRecord(
  id: string,
  data: Partial<ConsentRecord>,
): Promise<ConsentRecord | undefined> {
  // CRITICAL FIX: Implement consent withdrawal cascade to comply with GDPR Article 7(3)
  // When consent is withdrawn, related processing must stop immediately
  return await db.transaction(async (tx) => {
    // 1. Get existing record to find dataSubjectId with tenant scoping
    const [existing] = await tx
      .select()
      .from(consentRecords)
      .where(
        and(
          eq(consentRecords.id, id),
          data.orgProfileId ? eq(consentRecords.orgProfileId, data.orgProfileId) : undefined,
        ),
      )
      .limit(1);

    if (!existing) {
      throw new Error("Consent record not found");
    }

    // 2. Update main consent record with tenant scoping
    const [updated] = await tx
      .update(consentRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(consentRecords.id, id),
          data.orgProfileId ? eq(consentRecords.orgProfileId, data.orgProfileId) : undefined,
        ),
      )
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

      logger.info(
        `[Consent Cascade] Withdrawal processed for data subject: ${existing.dataSubjectId}`,
      );
      logger.info(`[Consent Cascade] - Revoked non-essential cookies`);
      logger.info(`[Consent Cascade] - Disabled all marketing preferences`);
    }

    return updated;
  });
}

export async function getVendors(orgProfileId?: string): Promise<VendorRegistryEntry[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  if (resolvedOrgId === "platform") {
    return db.select().from(vendorRegistry).orderBy(desc(vendorRegistry.createdAt));
  }

  return db
    .select()
    .from(vendorRegistry)
    .where(eq(vendorRegistry.orgProfileId, resolvedOrgId))
    .orderBy(desc(vendorRegistry.createdAt));
}

export async function getVendor(
  id: string,
  orgProfileId?: string,
): Promise<VendorRegistryEntry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause =
    resolvedOrgId !== "platform"
      ? and(eq(vendorRegistry.id, id), eq(vendorRegistry.orgProfileId, resolvedOrgId))
      : eq(vendorRegistry.id, id);

  const [vendor] = await db.select().from(vendorRegistry).where(whereClause);
  return vendor;
}

export async function createVendor(
  vendor: InsertVendorRegistryEntry,
): Promise<VendorRegistryEntry> {
  if (!vendor.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(vendorRegistry).values(vendor).returning();

  if (created) {
    // [Neural Bridge] New vendor creation ripples throughout the Supply Chain Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: created.orgProfileId || "default",
        sourceControlId: "ISO-27001-A.15.1.1", // Supplier Policy Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "VENDOR_CREATED",
          vendorId: created.id,
          classification: (created as any).classification || "standard",
          name: created.name,
        },
        severity: (created as any).classification === "critical" ? "high" : "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Vendor signal:", err));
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
    }).catch((err) =>
      logger.warn("[AutomationWarn] Vendor risk register entry creation failed:", err),
    );
  }

  return created;
}

export async function updateVendor(
  id: string,
  data: Partial<VendorRegistryEntry>,
  orgProfileId?: string,
): Promise<VendorRegistryEntry | undefined> {
  const resolvedOrgId = orgProfileId || data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // HIGH PRIORITY FIX: Validate vendor onboarding workflow before approval with tenant scoping
  const [existing] = await db
    .select()
    .from(vendorRegistry)
    .where(
      and(
        eq(vendorRegistry.id, id),
        resolvedOrgId !== "platform" ? eq(vendorRegistry.orgProfileId, resolvedOrgId) : undefined,
      ),
    )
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
          "Please complete risk assessment before approving vendor.",
      );
    }

    // Ensure risk level is assigned
    if (!existing.riskLevel) {
      throw new Error(
        "Cannot approve vendor without assigned risk level. " +
          "Please complete risk assessment and assign appropriate risk level.",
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
            `(${Math.round(daysSinceAssessment)} days old). Please update risk assessment (must be within 90 days).`,
        );
      }

      // Require certifications for high/critical risk vendors
      if (!existing.certifications || existing.certifications.length === 0) {
        logger.warn(
          `[Vendor Warning] Approving ${existing.riskLevel} risk vendor ${existing.name} ` +
            "without documented security certifications. Consider requiring ISO 27001, SOC 2, or equivalent.",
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
          resolvedOrgId !== "platform"
            ? eq(dataProcessingAgreements.orgProfileId, resolvedOrgId)
            : undefined,
          or(
            eq(dataProcessingAgreements.status, "signed"),
            eq(dataProcessingAgreements.status, "draft"),
            eq(dataProcessingAgreements.status, "sent"),
          ),
        ),
      );

    if (activeDPAs.length > 0) {
      throw new Error(
        `Cannot terminate vendor: ${activeDPAs.length} active DPA(s) must be terminated first. ` +
          `GDPR Article 28 requires valid processing agreements for all data processing activities.`,
      );
    }

    // Check for active data flow connections
    const activeFlows = await db
      .select()
      .from(dataFlowConnections)
      .where(
        and(
          resolvedOrgId !== "platform"
            ? eq(dataFlowConnections.orgProfileId, resolvedOrgId)
            : undefined,
          or(eq(dataFlowConnections.sourceId, id), eq(dataFlowConnections.targetId, id)),
          eq(dataFlowConnections.isActive, true),
        ),
      );

    if (activeFlows.length > 0) {
      throw new Error(
        `Cannot terminate vendor: ${activeFlows.length} active data flow(s) must be disabled first. ` +
          `All data transfers to/from this vendor must cease before termination.`,
      );
    }
    // Require documented termination reason (minimum 20 characters for meaningful explanation)
    if (!data.terminationReason || data.terminationReason.trim().length < 20) {
      throw new Error(
        "Cannot terminate vendor: termination reason is required (minimum 20 characters). " +
          "Please document the reason for vendor termination for audit trail.",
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
    .where(
      and(
        eq(vendorRegistry.id, id),
        resolvedOrgId !== "platform" ? eq(vendorRegistry.orgProfileId, resolvedOrgId) : undefined,
      ),
    )
    .returning();

  return updated;
}

export async function getModuleVendors(orgProfileId: string): Promise<ModuleVendor[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(moduleVendors)
    .where(eq(moduleVendors.orgProfileId, orgProfileId))
    .orderBy(desc(moduleVendors.createdAt));
}

export async function getModuleVendor(
  id: string,
  orgProfileId: string,
): Promise<ModuleVendor | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db
    .select()
    .from(moduleVendors)
    .where(and(eq(moduleVendors.id, id), eq(moduleVendors.orgProfileId, orgProfileId)));
  return vendor;
}

export async function createModuleVendor(data: InsertModuleVendor): Promise<ModuleVendor> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db.insert(moduleVendors).values(data).returning();

  if (vendor) {
    // [Neural Bridge] Module-level vendor creation signal
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: vendor.orgProfileId || "default",
        sourceControlId: "ISO-27001-A.15.1.1",
        sourceJurisdiction: "Global",
        payload: {
          type: "MODULE_VENDOR_CREATED",
          vendorId: vendor.id,
          name: vendor.name,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Module Vendor signal:", err));
  }

  return vendor;
}

export async function updateModuleVendor(
  id: string,
  orgProfileId: string,
  data: Partial<InsertModuleVendor>,
): Promise<ModuleVendor | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db
    .update(moduleVendors)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(moduleVendors.id, id), eq(moduleVendors.orgProfileId, orgProfileId)))
    .returning();
  return vendor;
}

export async function deleteModuleVendor(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(moduleVendors)
    .where(and(eq(moduleVendors.id, id), eq(moduleVendors.orgProfileId, orgProfileId)));
}

export async function getModuleVendorAssessments(
  vendorId: string,
  orgProfileId: string,
): Promise<ModuleVendorAssessment[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify vendor belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(
      and(
        eq(moduleVendorAssessments.vendorId, vendorId),
        eq(moduleVendors.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(moduleVendorAssessments.createdAt));
}

export async function createModuleVendorAssessment(
  data: InsertModuleVendorAssessment,
): Promise<ModuleVendorAssessment> {
  // Note: orgProfileId must be present in the data for correct scoping
  if (!data.vendorId) throw new Error("vendorId is required");
  const [assessment] = await db.insert(moduleVendorAssessments).values(data).returning();

  if (assessment) {
    // [Neural Bridge] Vendor assessment results trigger supply chain resilience adjustments
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: "tenant_scoped", // OrgId logic in moduleAssessments usually needs a join, but we emit placeholders for the Oracle to refine.
        sourceControlId: "ISO-27001-A.15.1.2", // Address Risks to Supplier Relationships
        sourceJurisdiction: "Global",
        payload: {
          type: "VENDOR_ASSESSMENT_COMPLETED",
          assessmentId: assessment.id,
          vendorId: assessment.vendorId,
          score: assessment.score,
          maxScore: assessment.maxScore,
          status: assessment.status,
        },
        severity:
          assessment.score && assessment.maxScore && assessment.score / assessment.maxScore < 0.6
            ? "high"
            : "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Vendor Assessment signal:", err));
  }

  return assessment;
}

export async function updateModuleVendorAssessment(
  id: string,
  orgProfileId: string,
  data: Partial<InsertModuleVendorAssessment>,
): Promise<ModuleVendorAssessment | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verification join to ensure the assessment being updated belongs to a vendor owned by the org
  const [assessment] = await db
    .update(moduleVendorAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(moduleVendorAssessments.id, id),
        inArray(
          moduleVendorAssessments.vendorId,
          db
            .select({ id: moduleVendors.id })
            .from(moduleVendors)
            .where(eq(moduleVendors.orgProfileId, orgProfileId)),
        ),
      ),
    )
    .returning();
  return assessment;
}

export async function deleteModuleVendorAssessment(
  id: string,
  orgProfileId: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify ownership before deletion
  const [existing] = await db
    .select({ id: moduleVendorAssessments.id })
    .from(moduleVendorAssessments)
    .innerJoin(moduleVendors, eq(moduleVendorAssessments.vendorId, moduleVendors.id))
    .where(and(eq(moduleVendorAssessments.id, id), eq(moduleVendors.orgProfileId, orgProfileId)));

  if (!existing) {
    throw new Error("Assessment not found or unauthorized");
  }

  await db.delete(moduleVendorAssessments).where(eq(moduleVendorAssessments.id, id));
}

export async function getModuleDataProcessingAgreements(
  vendorId: string,
  orgProfileId: string,
): Promise<ModuleDataProcessingAgreement[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify vendor belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(
      and(
        eq(moduleDataProcessingAgreements.vendorId, vendorId),
        eq(moduleVendors.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(moduleDataProcessingAgreements.createdAt));
}

export async function createModuleDataProcessingAgreement(
  data: InsertModuleDataProcessingAgreement,
): Promise<ModuleDataProcessingAgreement> {
  // Scoping check for vendor ownership should ideally be here if possible,
  // but at minimum we ensure it's logged and processed.
  const [agreement] = await db.insert(moduleDataProcessingAgreements).values(data).returning();

  if (agreement) {
    // [Neural Bridge] DPA signing triggers the Privacy Assurance boost (GDPR Art 28)
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: "tenant_scoped",
        sourceControlId: "GDPR-ART-28", // Processor Bridge
        sourceJurisdiction: "EU",
        payload: {
          type: "DPA_SIGNED",
          agreementId: agreement.id,
          vendorId: agreement.vendorId,
          status: agreement.status,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit DPA signal:", err));
  }

  return agreement;
}

export async function updateModuleDataProcessingAgreement(
  id: string,
  orgProfileId: string,
  data: Partial<InsertModuleDataProcessingAgreement>,
): Promise<ModuleDataProcessingAgreement | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [agreement] = await db
    .update(moduleDataProcessingAgreements)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(moduleDataProcessingAgreements.id, id),
        inArray(
          moduleDataProcessingAgreements.vendorId,
          db
            .select({ id: moduleVendors.id })
            .from(moduleVendors)
            .where(eq(moduleVendors.orgProfileId, orgProfileId)),
        ),
      ),
    )
    .returning();
  return agreement;
}

export async function deleteModuleDataProcessingAgreement(
  id: string,
  orgProfileId: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db
    .select({ id: moduleDataProcessingAgreements.id })
    .from(moduleDataProcessingAgreements)
    .innerJoin(moduleVendors, eq(moduleDataProcessingAgreements.vendorId, moduleVendors.id))
    .where(
      and(eq(moduleDataProcessingAgreements.id, id), eq(moduleVendors.orgProfileId, orgProfileId)),
    );

  if (!existing) {
    throw new Error("Agreement not found or unauthorized");
  }
  await db.delete(moduleDataProcessingAgreements).where(eq(moduleDataProcessingAgreements.id, id));
}

export async function getCmsConsentPolicies(orgProfileId: string): Promise<CmsConsentPolicy[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(cmsConsentPolicies)
    .where(eq(cmsConsentPolicies.orgProfileId, orgProfileId))
    .orderBy(desc(cmsConsentPolicies.createdAt));
}

export async function getCmsConsentPolicy(
  id: string,
  orgProfileId: string,
): Promise<CmsConsentPolicy | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [policy] = await db
    .select()
    .from(cmsConsentPolicies)
    .where(and(eq(cmsConsentPolicies.id, id), eq(cmsConsentPolicies.orgProfileId, orgProfileId)));
  return policy;
}

export async function createCmsConsentPolicy(
  data: InsertCmsConsentPolicy,
): Promise<CmsConsentPolicy> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [policy] = await db.insert(cmsConsentPolicies).values(data).returning();
  return policy;
}

export async function updateCmsConsentPolicy(
  id: string,
  orgProfileId: string,
  data: Partial<InsertCmsConsentPolicy>,
): Promise<CmsConsentPolicy | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [policy] = await db
    .update(cmsConsentPolicies)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(cmsConsentPolicies.id, id), eq(cmsConsentPolicies.orgProfileId, orgProfileId)))
    .returning();
  return policy;
}

export async function deleteCmsConsentPolicy(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(cmsConsentPolicies)
    .where(and(eq(cmsConsentPolicies.id, id), eq(cmsConsentPolicies.orgProfileId, orgProfileId)));
}

export async function getCmsCookieCategories(orgProfileId: string): Promise<CmsCookieCategory[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(cmsCookieCategories)
    .where(eq(cmsCookieCategories.orgProfileId, orgProfileId))
    .orderBy(desc(cmsCookieCategories.createdAt));
}

export async function createCmsCookieCategory(
  data: InsertCmsCookieCategory,
): Promise<CmsCookieCategory> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(cmsCookieCategories).values(data).returning();
  return created;
}

export async function updateCmsCookieCategory(
  id: string,
  orgProfileId: string,
  data: Partial<InsertCmsCookieCategory>,
): Promise<CmsCookieCategory | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [category] = await db
    .update(cmsCookieCategories)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(cmsCookieCategories.id, id), eq(cmsCookieCategories.orgProfileId, orgProfileId)))
    .returning();
  return category;
}

export async function deleteCmsCookieCategory(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(cmsCookieCategories)
    .where(and(eq(cmsCookieCategories.id, id), eq(cmsCookieCategories.orgProfileId, orgProfileId)));
}

export async function getCmsBannerConfigurations(
  orgProfileId: string,
): Promise<CmsBannerConfiguration[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(cmsBannerConfigurations)
    .where(eq(cmsBannerConfigurations.orgProfileId, orgProfileId))
    .orderBy(desc(cmsBannerConfigurations.createdAt));
}

export async function getActiveCmsBannerConfiguration(
  orgProfileId: string,
): Promise<CmsBannerConfiguration | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(cmsBannerConfigurations)
    .where(
      and(
        eq(cmsBannerConfigurations.orgProfileId, orgProfileId),
        eq(cmsBannerConfigurations.isActive, true),
      ),
    );
  return config;
}

export async function createCmsBannerConfiguration(
  data: InsertCmsBannerConfiguration,
): Promise<CmsBannerConfiguration> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db.insert(cmsBannerConfigurations).values(data).returning();
  return config;
}

export async function updateCmsBannerConfiguration(
  id: string,
  orgProfileId: string,
  data: Partial<InsertCmsBannerConfiguration>,
): Promise<CmsBannerConfiguration | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .update(cmsBannerConfigurations)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(cmsBannerConfigurations.id, id),
        eq(cmsBannerConfigurations.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return config;
}

export async function deleteCmsBannerConfiguration(
  id: string,
  orgProfileId: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(cmsBannerConfigurations)
    .where(
      and(
        eq(cmsBannerConfigurations.id, id),
        eq(cmsBannerConfigurations.orgProfileId, orgProfileId),
      ),
    );
}

export async function getCmsConsentRecords(orgProfileId: string): Promise<CmsConsentRecord[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(cmsConsentRecords)
    .where(eq(cmsConsentRecords.orgProfileId, orgProfileId))
    .orderBy(desc(cmsConsentRecords.createdAt));
}

export async function createCmsConsentRecord(
  data: InsertCmsConsentRecord,
): Promise<CmsConsentRecord> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [record] = await db.insert(cmsConsentRecords).values(data).returning();
  return record;
}

export async function getDashboardMetrics(orgProfileId: string): Promise<DashboardMetric[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dashboardMetrics)
    .where(eq(dashboardMetrics.orgProfileId, orgProfileId))
    .orderBy(desc(dashboardMetrics.calculatedAt));
}

export async function createDashboardMetric(data: InsertDashboardMetric): Promise<DashboardMetric> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [metric] = await db.insert(dashboardMetrics).values(data).returning();
  return metric;
}

export async function upsertDashboardMetric(
  orgProfileId: string,
  metricType: string,
  data: InsertDashboardMetric,
): Promise<DashboardMetric> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db
    .select()
    .from(dashboardMetrics)
    .where(
      and(
        eq(dashboardMetrics.orgProfileId, orgProfileId),
        eq(dashboardMetrics.metricType, metricType),
      ),
    );

  if (existing) {
    const [updated] = await db
      .update(dashboardMetrics)
      .set({ ...data, calculatedAt: new Date(), orgProfileId }) // Force org ownership
      .where(eq(dashboardMetrics.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(dashboardMetrics)
    .values({ ...data, orgProfileId })
    .returning();
  return created;
}

export async function getComplianceScores(orgProfileId: string): Promise<ComplianceScore[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(complianceScores)
    .where(eq(complianceScores.orgProfileId, orgProfileId))
    .orderBy(desc(complianceScores.calculatedAt));
}

export async function createComplianceScore(data: InsertComplianceScore): Promise<ComplianceScore> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [score] = await db.insert(complianceScores).values(data).returning();
  return score;
}

export async function upsertComplianceScore(
  orgProfileId: string,
  framework: string,
  data: InsertComplianceScore,
): Promise<ComplianceScore> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(complianceScores)
    .where(
      and(
        eq(complianceScores.orgProfileId, orgProfileId),
        eq(complianceScores.framework, framework),
      ),
    );

  if (existing) {
    const [updated] = await db
      .update(complianceScores)
      .set({ ...data, calculatedAt: new Date(), orgProfileId })
      .where(eq(complianceScores.id, existing.id))
      .returning();
    return updated;
  }
  const [created] = await db
    .insert(complianceScores)
    .values({ ...data, orgProfileId })
    .returning();
  return created;
}

export async function getDashboardExports(orgProfileId?: string): Promise<DashboardExport[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dashboardExports)
    .where(eq(dashboardExports.orgProfileId, resolvedOrgId))
    .orderBy(desc(dashboardExports.createdAt));
}

export async function getDashboardExport(
  id: string,
  orgProfileId?: string,
): Promise<DashboardExport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [exportRecord] = await db
    .select()
    .from(dashboardExports)
    .where(and(eq(dashboardExports.id, id), eq(dashboardExports.orgProfileId, resolvedOrgId)));
  return exportRecord;
}

export async function createDashboardExport(
  orgProfileId: string,
  data: InsertDashboardExport,
): Promise<DashboardExport> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [exportRecord] = await db
    .insert(dashboardExports)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return exportRecord;
}

export async function updateDashboardExport(
  id: string,
  orgProfileId: string,
  data: Partial<InsertDashboardExport>,
): Promise<DashboardExport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [exportRecord] = await db
    .update(dashboardExports)
    .set(data)
    .where(and(eq(dashboardExports.id, id), eq(dashboardExports.orgProfileId, resolvedOrgId)))
    .returning();
  return exportRecord;
}

export async function deleteDashboardExport(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(dashboardExports)
    .where(and(eq(dashboardExports.id, id), eq(dashboardExports.orgProfileId, resolvedOrgId)));
}

export async function getAiSystems(orgProfileId?: string): Promise<AiSystem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.orgProfileId, resolvedOrgId))
    .orderBy(desc(aiSystems.createdAt));
}

export async function getAiSystem(
  id: string,
  orgProfileId?: string,
): Promise<AiSystem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [system] = await db
    .select()
    .from(aiSystems)
    .where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));
  return system;
}

export async function createAiSystem(
  orgProfileId: string,
  data: InsertAiSystem,
): Promise<AiSystem> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [system] = await db
    .insert(aiSystems)
    .values({ ...data, orgProfileId: resolvedOrgId } as typeof aiSystems.$inferInsert)
    .returning();
  return system;
}

export async function updateAiSystem(
  id: string,
  orgProfileId: string,
  data: Partial<InsertAiSystem>,
): Promise<AiSystem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [system] = await db
    .update(aiSystems)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .returning();
  return system;
}

export async function deleteAiSystem(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(aiSystems)
    .where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));
}

export async function getAiAssessments(
  aiSystemId: string,
  orgProfileId?: string,
): Promise<AiAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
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
      updatedAt: aiAssessments.updatedAt,
    })
    .from(aiAssessments)
    .innerJoin(aiSystems, eq(aiAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiAssessments.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .orderBy(desc(aiAssessments.createdAt));
}

export async function createAiAssessment(
  orgProfileId: string,
  data: InsertAiAssessment,
): Promise<AiAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .insert(aiAssessments)
    .values({ ...data, orgProfileId: resolvedOrgId } as any)
    .returning();
  return assessment;
}

export async function updateAiAssessment(
  id: string,
  orgProfileId: string,
  data: Partial<InsertAiAssessment>,
): Promise<AiAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .update(aiAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(aiAssessments.id, id),
        inArray(
          aiAssessments.aiSystemId,
          db
            .select({ id: aiSystems.id })
            .from(aiSystems)
            .where(eq(aiSystems.orgProfileId, resolvedOrgId)),
        ),
      ),
    )
    .returning();
  return assessment;
}

export async function deleteAiAssessment(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verification join
  const [existing] = await db
    .select({ id: aiAssessments.id })
    .from(aiAssessments)
    .innerJoin(aiSystems, eq(aiAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiAssessments.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));

  if (!existing) throw new Error("AI assessment not found or unauthorized");
  await db.delete(aiAssessments).where(eq(aiAssessments.id, id));
}

export async function getBiasTests(aiSystemId: string, orgProfileId?: string): Promise<BiasTest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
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
      createdAt: biasTests.createdAt,
    })
    .from(biasTests)
    .innerJoin(aiSystems, eq(biasTests.aiSystemId, aiSystems.id))
    .where(and(eq(biasTests.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)))
    .orderBy(desc(biasTests.createdAt));
}

export async function createBiasTest(
  orgProfileId: string,
  data: InsertBiasTest,
): Promise<BiasTest> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [test] = await db
    .insert(biasTests)
    .values({ ...data, orgProfileId: resolvedOrgId } as any)
    .returning();
  return test;
}

export async function updateBiasTest(
  id: string,
  orgProfileId: string,
  data: Partial<InsertBiasTest>,
): Promise<BiasTest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [test] = await db
    .update(biasTests)
    .set(data)
    .where(
      and(
        eq(biasTests.id, id),
        inArray(
          biasTests.aiSystemId,
          db
            .select({ id: aiSystems.id })
            .from(aiSystems)
            .where(eq(aiSystems.orgProfileId, resolvedOrgId)),
        ),
      ),
    )
    .returning();
  return test;
}

export async function deleteBiasTest(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db
    .select({ id: biasTests.id })
    .from(biasTests)
    .innerJoin(aiSystems, eq(biasTests.aiSystemId, aiSystems.id))
    .where(and(eq(biasTests.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));

  if (!existing) throw new Error("Bias test not found or unauthorized");
  await db.delete(biasTests).where(eq(biasTests.id, id));
}

export async function getTrainingDatasets(
  aiSystemId: string,
  orgProfileId?: string,
): Promise<TrainingDataset[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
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
      updatedAt: trainingDatasets.updatedAt,
    })
    .from(trainingDatasets)
    .innerJoin(aiSystems, eq(trainingDatasets.aiSystemId, aiSystems.id))
    .where(
      and(eq(trainingDatasets.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)),
    )
    .orderBy(desc(trainingDatasets.createdAt));
}

export async function createTrainingDataset(
  orgProfileId: string,
  data: InsertTrainingDataset,
): Promise<TrainingDataset> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [dataset] = await db
    .insert(trainingDatasets)
    .values({ ...data, orgProfileId: resolvedOrgId } as any)
    .returning();
  return dataset;
}

export async function updateTrainingDataset(
  id: string,
  orgProfileId: string,
  data: Partial<InsertTrainingDataset>,
): Promise<TrainingDataset | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [dataset] = await db
    .update(trainingDatasets)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(trainingDatasets.id, id),
        inArray(
          trainingDatasets.aiSystemId,
          db
            .select({ id: aiSystems.id })
            .from(aiSystems)
            .where(eq(aiSystems.orgProfileId, resolvedOrgId)),
        ),
      ),
    )
    .returning();
  return dataset;
}

export async function deleteTrainingDataset(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db
    .select({ id: trainingDatasets.id })
    .from(trainingDatasets)
    .innerJoin(aiSystems, eq(trainingDatasets.aiSystemId, aiSystems.id))
    .where(and(eq(trainingDatasets.id, id), eq(aiSystems.orgProfileId, resolvedOrgId)));

  if (!existing) throw new Error("Training dataset not found or unauthorized");
  await db.delete(trainingDatasets).where(eq(trainingDatasets.id, id));
}

export async function getAiRiskAssessments(
  aiSystemId: string,
  orgProfileId?: string,
): Promise<AiRiskAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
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
    .where(
      and(eq(aiRiskAssessments.aiSystemId, aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)),
    )
    .orderBy(desc(aiRiskAssessments.assessmentDate));
}

export async function getAiRiskAssessment(
  id: string,
  orgProfileId?: string,
): Promise<AiRiskAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .select({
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

export async function createAiRiskAssessment(
  orgProfileId: string,
  data: InsertAiRiskAssessment,
): Promise<AiRiskAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verification: Ensure the AI system belongs to the org
  const [aiSystem] = await db
    .select()
    .from(aiSystems)
    .where(and(eq(aiSystems.id, data.aiSystemId), eq(aiSystems.orgProfileId, resolvedOrgId)));
  if (!aiSystem) throw new Error("AI system not found or unauthorized");

  const [assessment] = await db
    .insert(aiRiskAssessments)
    .values({
      ...(data as typeof aiRiskAssessments.$inferInsert),
      orgProfileId: resolvedOrgId,
    } as any)
    .returning();
  return assessment;
}

export async function updateAiRiskAssessment(
  id: string,
  orgProfileId: string,
  data: Partial<InsertAiRiskAssessment>,
): Promise<AiRiskAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .update(aiRiskAssessments)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(
      and(
        eq(aiRiskAssessments.id, id),
        inArray(
          aiRiskAssessments.aiSystemId,
          db
            .select({ id: aiSystems.id })
            .from(aiSystems)
            .where(eq(aiSystems.orgProfileId, resolvedOrgId)),
        ),
      ),
    )
    .returning();
  return assessment;
}

export async function deleteAiRiskAssessment(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db
    .select({ id: aiRiskAssessments.id })
    .from(aiRiskAssessments)
    .innerJoin(aiSystems, eq(aiRiskAssessments.aiSystemId, aiSystems.id))
    .where(and(eq(aiRiskAssessments.id, id), eq(aiSystems.orgProfileId, orgProfileId)));

  if (!existing) throw new Error("AI risk assessment not found or unauthorized");
  await db.delete(aiRiskAssessments).where(eq(aiRiskAssessments.id, id));
}
export async function getAiConversations(
  userId: string,
  orgProfileId?: string,
): Promise<AiConversation[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(aiConversations)
    .where(and(eq(aiConversations.userId, userId), eq(aiConversations.orgProfileId, resolvedOrgId)))
    .orderBy(desc(aiConversations.updatedAt));
}

export async function getAiConversation(
  id: number,
  orgProfileId?: string,
): Promise<AiConversation | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [conversation] = await db
    .select()
    .from(aiConversations)
    .where(and(eq(aiConversations.id, id), eq(aiConversations.orgProfileId, resolvedOrgId)));
  return conversation;
}

export async function createAiConversation(
  orgProfileId: string,
  data: InsertAiConversation,
): Promise<AiConversation> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [conversation] = await db
    .insert(aiConversations)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return conversation;
}

export async function updateAiConversation(
  id: number,
  orgProfileId: string,
  data: Partial<InsertAiConversation>,
): Promise<AiConversation | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [conversation] = await db
    .update(aiConversations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(aiConversations.id, id), eq(aiConversations.orgProfileId, resolvedOrgId)))
    .returning();
  return conversation;
}

export async function deleteAiConversation(id: number, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify ownership
  const [existing] = await db
    .select({ id: aiConversations.id })
    .from(aiConversations)
    .where(and(eq(aiConversations.id, id), eq(aiConversations.orgProfileId, resolvedOrgId)));
  if (!existing) throw new Error("Conversation not found or unauthorized");

  await db.delete(aiMessages).where(eq(aiMessages.conversationId, id));
  await db.delete(aiConversations).where(eq(aiConversations.id, id));
}

export async function getAiMessages(
  conversationId: number,
  orgProfileId?: string,
): Promise<AiMessage[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
      id: aiMessages.id,
      conversationId: aiMessages.conversationId,
      role: aiMessages.role,
      content: aiMessages.content,
      createdAt: aiMessages.createdAt,
    })
    .from(aiMessages)
    .innerJoin(aiConversations, eq(aiMessages.conversationId, aiConversations.id))
    .where(
      and(
        eq(aiMessages.conversationId, conversationId),
        eq(aiConversations.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(aiMessages.createdAt);
}

export async function createAiMessage(data: InsertAiMessage): Promise<AiMessage> {
  // Implicit verification through conversation ownership check if we had orgProfileId in data,
  // but aiMessages usually depends on the conversationId lookup.
  const [message] = await db.insert(aiMessages).values(data).returning();
  return message;
}

export async function getReports(
  orgProfileId?: string,
  limit?: number,
  offset?: number,
): Promise<Report[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const query = db
    .select()
    .from(reports)
    .where(eq(reports.orgProfileId, resolvedOrgId))
    .orderBy(desc(reports.createdAt));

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

  const [report] = await db
    .select()
    .from(reports)
    .where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)));
  return report;
}

export async function createReport(orgProfileId: string, data: InsertReport): Promise<Report> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .insert(reports)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return report;
}

export async function updateReport(
  id: number,
  orgProfileId: string,
  data: Partial<InsertReport>,
): Promise<Report | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .update(reports)
    .set(data)
    .where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)))
    .returning();
  return report;
}

export async function deleteReport(id: number, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(reports).where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)));
}

export async function getRegulatoryHierarchyByOrg(
  orgProfileId?: string,
): Promise<RegulatoryHierarchy[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(regulatoryHierarchy)
    .where(eq(regulatoryHierarchy.orgProfileId, resolvedOrgId))
    .orderBy(regulatoryHierarchy.hierarchyLevel, regulatoryHierarchy.regulationName);
}

export async function getRegulatoryHierarchyByLevel(
  hierarchyLevel: string,
  orgProfileId?: string,
): Promise<RegulatoryHierarchy[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(regulatoryHierarchy)
    .where(
      and(
        eq(regulatoryHierarchy.hierarchyLevel, hierarchyLevel as any),
        eq(regulatoryHierarchy.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(regulatoryHierarchy.regulationName);
}

export async function createRegulatoryHierarchy(
  orgProfileId: string,
  data: InsertRegulatoryHierarchy,
): Promise<RegulatoryHierarchy> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [hierarchy] = await db
    .insert(regulatoryHierarchy)
    .values({ ...data, orgProfileId: resolvedOrgId } as typeof regulatoryHierarchy.$inferInsert)
    .returning();
  return hierarchy;
}

export async function seedRegulatoryHierarchy(orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Check if data already exists to ensure idempotency
  const existing = await db
    .select()
    .from(regulatoryHierarchy)
    .where(eq(regulatoryHierarchy.orgProfileId, orgProfileId))
    .limit(1);
  if (existing.length > 0) {
    return; // Already seeded, skip
  }

  const { regulatoryHierarchySeedData } = await import("../seeds/enterpriseSeedData");
  for (const item of regulatoryHierarchySeedData) {
    await db
      .insert(regulatoryHierarchy)
      .values({
        ...item,
        orgProfileId,
      } as typeof regulatoryHierarchy.$inferInsert)
      .onConflictDoNothing();
  }
}

export async function getLegalBasisJustifications(
  orgProfileId?: string,
): Promise<LegalBasisJustification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(legalBasisJustifications)
    .where(eq(legalBasisJustifications.orgProfileId, resolvedOrgId))
    .orderBy(desc(legalBasisJustifications.createdAt));
}

export async function getLegalBasisJustificationById(
  id: string,
  orgProfileId?: string,
): Promise<LegalBasisJustification | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [justification] = await db
    .select()
    .from(legalBasisJustifications)
    .where(
      and(
        eq(legalBasisJustifications.id, id),
        eq(legalBasisJustifications.orgProfileId, resolvedOrgId),
      ),
    );
  return justification;
}

export async function createLegalBasisJustification(
  orgProfileId: string,
  data: InsertLegalBasisJustification,
): Promise<LegalBasisJustification> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [justification] = await db
    .insert(legalBasisJustifications)
    .values({
      ...data,
      orgProfileId: resolvedOrgId,
    } as typeof legalBasisJustifications.$inferInsert)
    .returning();
  return justification;
}

export async function updateLegalBasisJustification(
  id: string,
  orgProfileId: string,
  data: Partial<InsertLegalBasisJustification>,
): Promise<LegalBasisJustification> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [justification] = await db
    .update(legalBasisJustifications)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(
      and(
        eq(legalBasisJustifications.id, id),
        eq(legalBasisJustifications.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return justification;
}

export async function getLegitimateInterestAssessments(
  orgProfileId?: string,
): Promise<LegitimateInterestAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(legitimateInterestAssessments)
    .where(eq(legitimateInterestAssessments.orgProfileId, resolvedOrgId))
    .orderBy(desc(legitimateInterestAssessments.createdAt));
}

export async function getLegitimateInterestAssessmentById(
  id: string,
  orgProfileId?: string,
): Promise<LegitimateInterestAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .select()
    .from(legitimateInterestAssessments)
    .where(
      and(
        eq(legitimateInterestAssessments.id, id),
        eq(legitimateInterestAssessments.orgProfileId, resolvedOrgId),
      ),
    );
  return assessment;
}

export async function createLegitimateInterestAssessment(
  orgProfileId: string,
  data: InsertLegitimateInterestAssessment,
): Promise<LegitimateInterestAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .insert(legitimateInterestAssessments)
    .values({
      ...data,
      orgProfileId: resolvedOrgId,
    } as typeof legitimateInterestAssessments.$inferInsert)
    .returning();
  return assessment;
}

export async function updateLegitimateInterestAssessment(
  id: string,
  orgProfileId: string,
  data: Partial<InsertLegitimateInterestAssessment>,
): Promise<LegitimateInterestAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .update(legitimateInterestAssessments)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(
      and(
        eq(legitimateInterestAssessments.id, id),
        eq(legitimateInterestAssessments.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return assessment;
}

export async function getRegulatoryCrossReferences(): Promise<RegulatoryCrossReference[]> {
  return db
    .select()
    .from(regulatoryCrossReferences)
    .orderBy(regulatoryCrossReferences.sourceRegulation, regulatoryCrossReferences.sourceArticle);
}

export async function getRegulatoryCrossReferencesByRegulation(
  regulation: string,
): Promise<RegulatoryCrossReference[]> {
  return db
    .select()
    .from(regulatoryCrossReferences)
    .where(eq(regulatoryCrossReferences.sourceRegulation, regulation))
    .orderBy(regulatoryCrossReferences.sourceArticle);
}

export async function createRegulatoryCrossReference(
  data: InsertRegulatoryCrossReference,
): Promise<RegulatoryCrossReference> {
  const [crossRef] = await db
    .insert(regulatoryCrossReferences)
    .values(data as typeof regulatoryCrossReferences.$inferInsert)
    .returning();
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
  return db
    .select()
    .from(enterpriseControls)
    .where(eq(enterpriseControls.orgProfileId, resolvedOrgId))
    .orderBy(enterpriseControls.controlId);
}

export async function getEnterpriseControlById(
  id: string,
  orgProfileId?: string,
): Promise<EnterpriseControl | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .select()
    .from(enterpriseControls)
    .where(and(eq(enterpriseControls.id, id), eq(enterpriseControls.orgProfileId, resolvedOrgId)));
  return control;
}

export async function createEnterpriseControl(
  orgProfileId: string,
  data: InsertEnterpriseControl,
): Promise<EnterpriseControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .insert(enterpriseControls)
    .values({ ...data, orgProfileId: resolvedOrgId } as typeof enterpriseControls.$inferInsert)
    .returning();
  return control;
}

export async function updateEnterpriseControl(
  id: string,
  orgProfileId: string,
  data: Partial<InsertEnterpriseControl>,
): Promise<EnterpriseControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .update(enterpriseControls)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(enterpriseControls.id, id), eq(enterpriseControls.orgProfileId, resolvedOrgId)))
    .returning();
  return control;
}

export async function seedEnterpriseControls(orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Check if data already exists for this org to ensure idempotency
  const existing = await db
    .select()
    .from(enterpriseControls)
    .where(eq(enterpriseControls.orgProfileId, orgProfileId))
    .limit(1);
  if (existing.length > 0) {
    return; // Already seeded, skip
  }

  const { defaultEnterpriseControlsSeedData } = await import("../seeds/enterpriseSeedData");
  for (const item of defaultEnterpriseControlsSeedData) {
    await db
      .insert(enterpriseControls)
      .values({
        ...item,
        orgProfileId,
        implementationStatus: "not_started",
      } as typeof enterpriseControls.$inferInsert)
      .onConflictDoNothing();
  }
}

export async function getBreachIncidents(orgProfileId?: string): Promise<BreachIncident[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  return db
    .select()
    .from(breachIncidents)
    .where(eq(breachIncidents.orgProfileId, resolvedOrgId))
    .orderBy(desc(breachIncidents.createdAt));
}

export async function getBreachIncidentById(
  id: string,
  orgProfileId?: string,
): Promise<BreachIncident | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [incident] = await db
    .select()
    .from(breachIncidents)
    .where(and(eq(breachIncidents.id, id), eq(breachIncidents.orgProfileId, resolvedOrgId)));
  return incident;
}

export async function createBreachIncident(
  orgProfileId: string,
  data: InsertBreachIncident,
): Promise<BreachIncident> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [incident] = await db
    .insert(breachIncidents)
    .values({ ...data, orgProfileId: resolvedOrgId } as typeof breachIncidents.$inferInsert)
    .returning();
  return incident;
}

export async function updateBreachIncident(
  id: string,
  orgProfileId: string,
  data: Partial<InsertBreachIncident>,
): Promise<BreachIncident> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [incident] = await db
    .update(breachIncidents)
    .set({ ...(data as any), updatedAt: new Date() })
    .where(and(eq(breachIncidents.id, id), eq(breachIncidents.orgProfileId, resolvedOrgId)))
    .returning();
  return incident;
}

export async function getBreachNotificationRequirements(): Promise<
  BreachNotificationRequirement[]
> {
  return db
    .select()
    .from(breachNotificationRequirements)
    .orderBy(breachNotificationRequirements.jurisdiction);
}

export async function getBreachNotificationRequirementsByJurisdiction(
  jurisdiction: string,
): Promise<BreachNotificationRequirement[]> {
  return db
    .select()
    .from(breachNotificationRequirements)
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
  return db
    .select()
    .from(consentPreferences)
    .where(eq(consentPreferences.orgProfileId, resolvedOrgId))
    .orderBy(desc(consentPreferences.lastUpdatedAt));
}

export async function getConsentPreferenceByDataSubject(
  orgProfileId: string,
  dataSubjectId: string,
): Promise<ConsentPreference | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db
    .select()
    .from(consentPreferences)
    .where(
      and(
        eq(consentPreferences.orgProfileId, resolvedOrgId),
        eq(consentPreferences.dataSubjectId, dataSubjectId),
      ),
    );
  return preference;
}

export async function getConsentPreferenceById(
  id: string,
  orgProfileId?: string,
): Promise<ConsentPreference | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db
    .select()
    .from(consentPreferences)
    .where(and(eq(consentPreferences.id, id), eq(consentPreferences.orgProfileId, resolvedOrgId)));
  return preference;
}

export async function createConsentPreference(
  orgProfileId: string,
  data: InsertConsentPreference,
): Promise<ConsentPreference> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db
    .insert(consentPreferences)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return preference;
}

export async function updateConsentPreference(
  id: string,
  orgProfileId: string,
  data: Partial<InsertConsentPreference>,
): Promise<ConsentPreference> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [preference] = await db
    .update(consentPreferences)
    .set({ ...data, lastUpdatedAt: new Date() })
    .where(and(eq(consentPreferences.id, id), eq(consentPreferences.orgProfileId, resolvedOrgId)))
    .returning();
  return preference;
}

export async function getCookieScans(orgProfileId?: string): Promise<CookieScan[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(cookieScans)
    .where(eq(cookieScans.orgProfileId, resolvedOrgId))
    .orderBy(desc(cookieScans.lastScanned));
}

export async function createCookieScan(
  orgProfileId: string,
  data: InsertCookieScan,
): Promise<CookieScan> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [scan] = await db
    .insert(cookieScans)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return scan;
}

export async function getConsentIntegrations(orgProfileId?: string): Promise<ConsentIntegration[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(consentIntegrations)
    .where(eq(consentIntegrations.orgProfileId, resolvedOrgId))
    .orderBy(desc(consentIntegrations.lastSync));
}

export async function createConsentIntegration(
  orgProfileId: string,
  data: InsertConsentIntegration,
): Promise<ConsentIntegration> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .insert(consentIntegrations)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return integration;
}

export async function updateConsentIntegration(
  id: string,
  orgProfileId: string,
  data: Partial<InsertConsentIntegration>,
): Promise<ConsentIntegration> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .update(consentIntegrations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(consentIntegrations.id, id), eq(consentIntegrations.orgProfileId, resolvedOrgId)))
    .returning();
  return integration;
}

export async function getConsentActivityLog(
  orgProfileId?: string,
  limit: number = 20,
): Promise<ConsentActivityLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(consentActivityLog)
    .where(eq(consentActivityLog.orgProfileId, resolvedOrgId))
    .orderBy(desc(consentActivityLog.timestamp))
    .limit(limit);
}

export async function createConsentActivityLog(
  orgProfileId: string,
  data: InsertConsentActivityLog,
): Promise<ConsentActivityLog> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [activity] = await db
    .insert(consentActivityLog)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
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
    {
      orgProfileId,
      domain: "app.halogate.io",
      lastScanned: hoursAgo(4),
      totalCookies: 24,
      essentialCount: 8,
      analyticsCount: 6,
      marketingCount: 7,
      functionalCount: 3,
      complianceStatus: "compliant",
      undeclaredCookies: 0,
    },
    {
      orgProfileId,
      domain: "blog.halogate.io",
      lastScanned: hoursAgo(12),
      totalCookies: 18,
      essentialCount: 5,
      analyticsCount: 4,
      marketingCount: 6,
      functionalCount: 3,
      complianceStatus: "warning",
      undeclaredCookies: 2,
    },
    {
      orgProfileId,
      domain: "docs.halogate.io",
      lastScanned: daysAgo(1),
      totalCookies: 12,
      essentialCount: 6,
      analyticsCount: 3,
      marketingCount: 2,
      functionalCount: 1,
      complianceStatus: "compliant",
      undeclaredCookies: 0,
    },
    {
      orgProfileId,
      domain: "portal.halogate.io",
      lastScanned: daysAgo(2),
      totalCookies: 31,
      essentialCount: 10,
      analyticsCount: 8,
      marketingCount: 9,
      functionalCount: 4,
      complianceStatus: "non-compliant",
      undeclaredCookies: 5,
    },
  ];

  for (const scan of cookieScanData) {
    await createCookieScan(scan);
  }

  const integrationData: InsertConsentIntegration[] = [
    {
      orgProfileId,
      platform: "Salesforce CRM",
      iconType: "database",
      lastSync: hoursAgo(1),
      status: "synced",
      recordsSynced: 12450,
      pendingChanges: 0,
    },
    {
      orgProfileId,
      platform: "HubSpot Marketing",
      iconType: "mail",
      lastSync: hoursAgo(3),
      status: "synced",
      recordsSynced: 8920,
      pendingChanges: 15,
    },
    {
      orgProfileId,
      platform: "Marketo",
      iconType: "target",
      lastSync: hoursAgo(6),
      status: "warning",
      recordsSynced: 5430,
      pendingChanges: 234,
    },
    {
      orgProfileId,
      platform: "Segment CDP",
      iconType: "zap",
      lastSync: daysAgo(1),
      status: "error",
      recordsSynced: 0,
      pendingChanges: 1280,
    },
    {
      orgProfileId,
      platform: "Intercom",
      iconType: "bell",
      lastSync: hoursAgo(2),
      status: "synced",
      recordsSynced: 3200,
      pendingChanges: 8,
    },
  ];

  for (const integration of integrationData) {
    await createConsentIntegration(integration);
  }

  const preferenceData: InsertConsentPreference[] = [
    {
      orgProfileId,
      dataSubjectId: "USR-001",
      email: "john.smith@example.com",
      marketingEmail: true,
      marketingSms: false,
      marketingPush: true,
      thirdPartySharing: false,
      cookieAnalytics: true,
    },
    {
      orgProfileId,
      dataSubjectId: "USR-002",
      email: "sarah.johnson@example.com",
      marketingEmail: true,
      marketingSms: true,
      marketingPush: true,
      thirdPartySharing: true,
      cookieAnalytics: true,
    },
    {
      orgProfileId,
      dataSubjectId: "USR-003",
      email: "michael.chen@example.com",
      marketingEmail: false,
      marketingSms: false,
      marketingPush: false,
      thirdPartySharing: false,
      cookieAnalytics: false,
    },
    {
      orgProfileId,
      dataSubjectId: "USR-004",
      email: "emma.wilson@example.com",
      marketingEmail: true,
      marketingSms: false,
      marketingPush: true,
      thirdPartySharing: false,
      cookieAnalytics: true,
    },
    {
      orgProfileId,
      dataSubjectId: "USR-005",
      email: "david.brown@example.com",
      marketingEmail: false,
      marketingSms: false,
      marketingPush: true,
      thirdPartySharing: false,
      cookieAnalytics: true,
    },
  ];

  for (const pref of preferenceData) {
    const existing = await getConsentPreferenceByDataSubject(orgProfileId, pref.dataSubjectId);
    if (!existing) {
      await createConsentPreference(pref);
    }
  }

  const activityData: InsertConsentActivityLog[] = [
    {
      orgProfileId,
      action: "Consent Granted",
      subject: "john.smith@example.com",
      details: "Marketing",
      timestamp: hoursAgo(1),
    },
    {
      orgProfileId,
      action: "Preference Updated",
      subject: "sarah.johnson@example.com",
      details: "Email Opt-out",
      timestamp: hoursAgo(3),
    },
    {
      orgProfileId,
      action: "Cookie Scan Completed",
      subject: "app.halogate.io",
      details: "24 cookies detected",
      timestamp: hoursAgo(4),
    },
    {
      orgProfileId,
      action: "Consent Withdrawn",
      subject: "michael.chen@example.com",
      details: "Third-Party Sharing",
      timestamp: hoursAgo(8),
    },
    {
      orgProfileId,
      action: "New Integration Synced",
      subject: "HubSpot Marketing",
      details: "8920 records",
      timestamp: hoursAgo(12),
    },
    {
      orgProfileId,
      action: "Cookie Scan Completed",
      subject: "blog.halogate.io",
      details: "18 cookies detected",
      timestamp: hoursAgo(14),
    },
    {
      orgProfileId,
      action: "Preference Updated",
      subject: "emma.wilson@example.com",
      details: "Push Opt-in",
      timestamp: hoursAgo(18),
    },
    {
      orgProfileId,
      action: "Consent Granted",
      subject: "new.user@example.com",
      details: "Analytics",
      timestamp: hoursAgo(24),
    },
    {
      orgProfileId,
      action: "Integration Error",
      subject: "Segment CDP",
      details: "Connection timeout",
      timestamp: daysAgo(1),
    },
    {
      orgProfileId,
      action: "Preference Updated",
      subject: "david.brown@example.com",
      details: "SMS Opt-out",
      timestamp: daysAgo(2),
    },
  ];

  for (const activity of activityData) {
    await createConsentActivityLog(activity);
  }
}

export async function getComplianceWorkbookProgress(
  id: number,
  organizationId?: number,
): Promise<ComplianceWorkbookProgress | undefined> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [progress] = await db
    .select()
    .from(complianceWorkbookProgress)
    .where(
      and(
        eq(complianceWorkbookProgress.id, id),
        eq(complianceWorkbookProgress.organizationId, resolvedOrgId),
      ),
    );
  return progress;
}

export async function getAllComplianceWorkbookProgress(
  organizationId?: number,
): Promise<ComplianceWorkbookProgress[]> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(complianceWorkbookProgress)
    .where(eq(complianceWorkbookProgress.organizationId, resolvedOrgId))
    .orderBy(desc(complianceWorkbookProgress.createdAt));
}

export async function getUserProgress(
  userId: number,
  contentId: number,
  organizationId?: number,
): Promise<ComplianceWorkbookProgress | undefined> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [progress] = await db
    .select()
    .from(complianceWorkbookProgress)
    .where(
      and(
        eq(complianceWorkbookProgress.userId, userId),
        eq(complianceWorkbookProgress.contentId, contentId),
        eq(complianceWorkbookProgress.organizationId, resolvedOrgId),
      ),
    );
  return progress;
}

export async function getUserAllProgress(
  userId: number,
  organizationId?: number,
): Promise<ComplianceWorkbookProgress[]> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (resolvedOrgId) {
    return await db
      .select()
      .from(complianceWorkbookProgress)
      .where(
        and(
          eq(complianceWorkbookProgress.userId, userId),
          eq(complianceWorkbookProgress.organizationId, resolvedOrgId),
        ),
      )
      .orderBy(desc(complianceWorkbookProgress.createdAt));
  }

  logger.warn(
    "[Security] getUserAllProgress() called without organizationId - should only be used by platform admins",
  );
  return await db
    .select()
    .from(complianceWorkbookProgress)
    .where(eq(complianceWorkbookProgress.userId, userId))
    .orderBy(desc(complianceWorkbookProgress.createdAt));
}

export async function createComplianceWorkbookProgress(
  organizationId: number,
  data: InsertComplianceWorkbookProgress,
): Promise<ComplianceWorkbookProgress> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [progress] = await db
    .insert(complianceWorkbookProgress)
    .values({ ...data, organizationId: resolvedOrgId })
    .returning();
  return progress;
}

export async function updateComplianceWorkbookProgress(
  id: number,
  organizationId: number,
  data: Partial<ComplianceWorkbookProgress>,
): Promise<ComplianceWorkbookProgress | undefined> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(complianceWorkbookProgress)
    .set(data)
    .where(
      and(
        eq(complianceWorkbookProgress.id, id),
        eq(complianceWorkbookProgress.organizationId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function deleteComplianceWorkbookProgress(
  id: number,
  organizationId: number,
): Promise<boolean> {
  const resolvedOrgId =
    organizationId || getTenantContext()?.organizationId
      ? Number(getTenantContext()?.organizationId)
      : undefined;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const result = await db
    .delete(complianceWorkbookProgress)
    .where(
      and(
        eq(complianceWorkbookProgress.id, id),
        eq(complianceWorkbookProgress.organizationId, resolvedOrgId),
      ),
    )
    .returning();
  return result.length > 0;
}

export async function getComplianceChecklistItem(
  id: number,
  orgProfileId?: string,
): Promise<ComplianceChecklistItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db
    .select({
      id: complianceChecklistItems.id,
      contentId: complianceChecklistItems.contentId,
      itemOrder: complianceChecklistItems.itemOrder,
      category: complianceChecklistItems.category,
      title: complianceChecklistItems.title,
      description: complianceChecklistItems.description,
      requiresEvidence: complianceChecklistItems.requiresEvidence,
      evidenceType: complianceChecklistItems.evidenceType,
      regulatoryRef: complianceChecklistItems.regulatoryRef,
      isRequired: complianceChecklistItems.isRequired,
    })
    .from(complianceChecklistItems)
    .innerJoin(
      blockchainComplianceContent,
      eq(complianceChecklistItems.contentId, blockchainComplianceContent.id),
    )
    .where(
      and(
        eq(complianceChecklistItems.id, id),
        eq(blockchainComplianceContent.orgProfileId, resolvedOrgId),
      ),
    );
  return item;
}

export async function getChecklistItems(
  contentId: number,
  orgProfileId?: string,
): Promise<ComplianceChecklistItem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select({
      id: complianceChecklistItems.id,
      contentId: complianceChecklistItems.contentId,
      itemOrder: complianceChecklistItems.itemOrder,
      category: complianceChecklistItems.category,
      title: complianceChecklistItems.title,
      description: complianceChecklistItems.description,
      requiresEvidence: complianceChecklistItems.requiresEvidence,
      evidenceType: complianceChecklistItems.evidenceType,
      regulatoryRef: complianceChecklistItems.regulatoryRef,
      isRequired: complianceChecklistItems.isRequired,
    })
    .from(complianceChecklistItems)
    .innerJoin(
      blockchainComplianceContent,
      eq(complianceChecklistItems.contentId, blockchainComplianceContent.id),
    )
    .where(
      and(
        eq(complianceChecklistItems.contentId, contentId),
        eq(blockchainComplianceContent.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(complianceChecklistItems.itemOrder);
}

export async function createComplianceChecklistItem(
  data: InsertComplianceChecklistItem,
  orgProfileId: string,
): Promise<ComplianceChecklistItem> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Ownership verification
  const [parent] = await db
    .select()
    .from(blockchainComplianceContent)
    .where(
      and(
        eq(blockchainComplianceContent.id, data.contentId),
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
      ),
    );
  if (!parent) throw new Error("Parent content not found or unauthorized");

  const [item] = await db.insert(complianceChecklistItems).values(data).returning();
  return item;
}

export async function createBulkComplianceChecklistItems(
  data: InsertComplianceChecklistItem[],
  orgProfileId: string,
): Promise<ComplianceChecklistItem[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (data.length === 0) return [];

  // Verify all items belong to organization via parent content
  const contentIds = [...new Set(data.map((d) => d.contentId))];
  for (const cid of contentIds) {
    const [parent] = await db
      .select()
      .from(blockchainComplianceContent)
      .where(
        and(
          eq(blockchainComplianceContent.id, cid),
          eq(blockchainComplianceContent.orgProfileId, orgProfileId),
        ),
      );
    if (!parent)
      throw new Error(`Parent content ${cid} not found or unauthorized for organization`);
  }

  return await db.insert(complianceChecklistItems).values(data).returning();
}

export async function updateComplianceChecklistItem(
  id: number,
  orgProfileId: string,
  data: Partial<ComplianceChecklistItem>,
): Promise<ComplianceChecklistItem | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(complianceChecklistItems)
    .set(data)
    .where(
      and(
        eq(complianceChecklistItems.id, id),
        inArray(
          complianceChecklistItems.contentId,
          db
            .select({ id: blockchainComplianceContent.id })
            .from(blockchainComplianceContent)
            .where(eq(blockchainComplianceContent.orgProfileId, orgProfileId)),
        ),
      ),
    )
    .returning();
  return updated;
}

export async function deleteComplianceChecklistItem(
  id: number,
  orgProfileId: string,
): Promise<boolean> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [existing] = await db
    .select({ id: complianceChecklistItems.id })
    .from(complianceChecklistItems)
    .innerJoin(
      blockchainComplianceContent,
      eq(complianceChecklistItems.contentId, blockchainComplianceContent.id),
    )
    .where(
      and(
        eq(complianceChecklistItems.id, id),
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
      ),
    );

  if (!existing) return false;

  const result = await db
    .delete(complianceChecklistItems)
    .where(eq(complianceChecklistItems.id, id))
    .returning();
  return result.length > 0;
}

export async function deleteChecklistItemsByContent(
  contentId: number,
  orgProfileId: string,
): Promise<boolean> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [parent] = await db
    .select()
    .from(blockchainComplianceContent)
    .where(
      and(
        eq(blockchainComplianceContent.id, contentId),
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
      ),
    );
  if (!parent) return false;

  const result = await db
    .delete(complianceChecklistItems)
    .where(eq(complianceChecklistItems.contentId, contentId))
    .returning();
  return result.length > 0;
}

// ─── Policy ↔ Control Mappings ───────────────────────────────────────────────

export async function linkPolicyToControl(
  orgProfileId: string,
  policyId: string,
  controlId: string,
  mappingType: string = "implements",
  notes?: string,
  createdBy?: string,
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
  controlId: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  await db
    .delete(policyControlMappings)
    .where(
      and(
        eq(policyControlMappings.orgProfileId, resolvedOrgId),
        eq(policyControlMappings.policyId, policyId),
        eq(policyControlMappings.controlId, controlId),
      ),
    );
}

export async function getPolicyControls(
  orgProfileId: string,
  policyId: string,
): Promise<PolicyControlMapping[]> {
  return db
    .select()
    .from(policyControlMappings)
    .where(
      and(
        eq(policyControlMappings.orgProfileId, orgProfileId),
        eq(policyControlMappings.policyId, policyId),
      ),
    );
}

export async function getControlPolicies(
  orgProfileId: string,
  controlId: string,
): Promise<PolicyControlMapping[]> {
  return db
    .select()
    .from(policyControlMappings)
    .where(
      and(
        eq(policyControlMappings.orgProfileId, orgProfileId),
        eq(policyControlMappings.controlId, controlId),
      ),
    );
}

// Remediation Agent Storage Integration
export async function createRemediationPlan(
  plan: InsertRemediationPlan,
  tasks: InsertRemediationTask[],
): Promise<RemediationPlan> {
  if (!plan.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(remediationPlans).values(plan).returning();

  if (tasks.length > 0) {
    const tasksWithPlanId = tasks.map((t) => ({
      ...t,
      remediationPlanId: created.id,
      orgProfileId: plan.orgProfileId,
    }));
    await db.insert(remediationTasks).values(tasksWithPlanId);
  }

  return created;
}

export async function getRemediationPlansByOrg(orgProfileId: string): Promise<RemediationPlan[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(remediationPlans)
    .where(eq(remediationPlans.orgProfileId, orgProfileId))
    .orderBy(desc(remediationPlans.createdAt));
}

export async function getRemediationTasks(
  planId: string,
  orgProfileId: string,
): Promise<RemediationTask[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(remediationTasks)
    .where(
      and(
        eq(remediationTasks.remediationPlanId, planId),
        eq(remediationTasks.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(remediationTasks.stepNumber);
}

export async function updateRemediationTaskStatus(
  id: string,
  orgProfileId: string,
  status: string,
  deliverableLink?: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [task] = await db
    .select()
    .from(remediationTasks)
    .where(and(eq(remediationTasks.id, id), eq(remediationTasks.orgProfileId, orgProfileId)))
    .limit(1);

  if (!task) return;

  await db
    .update(remediationTasks)
    .set({
      status: status as any,
      deliverableLink,
      completedAt: status === "completed" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(and(eq(remediationTasks.id, id), eq(remediationTasks.orgProfileId, orgProfileId)));

  // If task is completed, trigger the Evidence Collection Agent
  if (status === "completed") {
    const [plan] = await db
      .select()
      .from(remediationPlans)
      .where(eq(remediationPlans.id, task.remediationPlanId))
      .limit(1);

    if (plan) {
      logger.info(
        `[Remediation] Task ${id} completed. Signaling Evidence Collection Agent for ${plan.sourceControlId}`,
      );
      await crossPortalEventService.publishEvent(
        "remediation.task_completed",
        {
          taskId: id,
          orgProfileId: task.orgProfileId,
          sourceControlId: plan.sourceControlId,
          deliverableLink,
        },
        { sourcePortal: "remediation-engine" },
      );
    }
  }
}
