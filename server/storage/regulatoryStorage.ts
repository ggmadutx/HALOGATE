import { db } from "../db";
import { and, count, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { crossPortalEventService } from "../services/crossPortalEventService";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  auditReadinessScores,
  blockchainComplianceContent,
  blockchainConnectionAuditLog,
  blockchainConnectionEvents,
  blockchainCustomerConnections,
  blockchainIntegrations,
  blockchainRiskEvents,
  byokClientKeys,
  byokHandshakeEvents,
  calculationLinkbaseRules,
  carfReportableUsers,
  carfTransactions,
  complianceArtifacts,
  complianceAttestations,
  complianceChecklistItems,
  complianceEvents,
  complianceGapRecords,
  complianceProcesses,
  complianceReminders,
  complianceWorkbookProgress,
  esmaTaxonomyMappings,
  executiveComplianceObligations,
  executiveLiabilityEvents,
  executiveLiabilityProfiles,
  executiveObligations,
  executiveProfiles,
  ictControls,
  incidentEvidence,
  incidentTimeline,
  incidents,
  liabilityIncidents,
  micaDoraIncidents,
  micaObligations,
  ncaNotifications,
  ncaPassportApplications,
  ncaPassportNotifications,
  ncaRequirements,
  notifications,
  policies,
  readinessPaths,
  regulatoryAlerts,
  regulatoryImpactAnalysis,
  regulatorySubscriptions,
  regulatoryUpdates,
  reportSignatures,
  smartPathItems,
  sovereignReportAuditLog,
  sovereignReports,
  travelRuleProtocolStats,
  travelRuleTransmissions,
  travelRuleVaspConnections,
  walletProfiles,
  type AuditReadinessScore,
  type BlockchainComplianceContent,
  type BlockchainConnectionAuditLog,
  type BlockchainConnectionEvent,
  type BlockchainCustomerConnection,
  type BlockchainIntegration,
  type BlockchainRiskEvent,
  type ByokClientKey,
  type ByokHandshakeEvent,
  type CalculationLinkbaseRule,
  type CarfReportableUser,
  type ComplianceArtifact,
  type ComplianceAttestation,
  type ComplianceEvent,
  type ComplianceGapRecord,
  type ComplianceProcess,
  type ComplianceReminder,
  type EsmaTaxonomyMapping,
  type ExecutiveComplianceObligation,
  type ExecutiveLiabilityEvent,
  type ExecutiveLiabilityProfile,
  type ExecutiveObligation,
  type ExecutiveProfile,
  type IctControl,
  type IncidentEvidence,
  type IncidentTimeline,
  type InsertAuditReadinessScore,
  type InsertBlockchainComplianceContent,
  type InsertBlockchainConnectionAuditLog,
  type InsertBlockchainConnectionEvent,
  type InsertBlockchainCustomerConnection,
  type InsertBlockchainIntegration,
  type InsertBlockchainRiskEvent,
  type InsertByokClientKey,
  type InsertByokHandshakeEvent,
  type InsertCalculationLinkbaseRule,
  type InsertCarfReportableUser,
  type InsertComplianceArtifact,
  type InsertComplianceAttestation,
  type InsertComplianceEvent,
  type InsertComplianceGapRecord,
  type InsertComplianceProcess,
  type InsertComplianceReminder,
  type InsertEsmaTaxonomyMapping,
  type InsertExecutiveComplianceObligation,
  type InsertExecutiveLiabilityEvent,
  type InsertExecutiveLiabilityProfile,
  type InsertExecutiveObligation,
  type InsertExecutiveProfile,
  type InsertIctControl,
  type InsertIncidentEvidence,
  type InsertIncidentTimeline,
  type InsertLiabilityIncident,
  type InsertMicaDoraIncident,
  type InsertMicaObligation,
  type InsertNcaNotification,
  type InsertNcaPassportApplication,
  type InsertNcaPassportNotification,
  type InsertNcaRequirement,
  type InsertReadinessPath,
  type InsertRegulatoryAlert,
  type InsertRegulatoryImpactAnalysis,
  type InsertRegulatorySubscription,
  type InsertRegulatoryUpdate,
  type InsertReportSignature,
  type InsertSovereignReport,
  type InsertSovereignReportAuditLog,
  type InsertTravelRuleProtocolStats,
  type InsertTravelRuleTransmission,
  type InsertTravelRuleVaspConnection,
  type InsertWalletProfile,
  type LiabilityIncident,
  type MicaDoraIncident,
  type MicaObligation,
  type NcaNotification,
  type NcaPassportApplication,
  type NcaPassportNotification,
  type NcaRequirement,
  type ReadinessPath,
  type RegulatoryAlert,
  type RegulatoryImpactAnalysis,
  type RegulatorySubscription,
  type RegulatoryUpdate,
  type ReportSignature,
  type SmartPathItem,
  type SovereignReport,
  type SovereignReportAuditLog,
  type TravelRuleProtocolStats,
  type TravelRuleTransmission,
  type TravelRuleVaspConnection,
  type WalletProfile,
} from "@shared/schema";

export async function getMicaObligations(orgProfileId?: string): Promise<MicaObligation[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(micaObligations)
    .where(eq(micaObligations.orgProfileId, resolvedOrgId))
    .orderBy(desc(micaObligations.createdAt));
}

export async function getMicaObligation(
  id: string,
  orgProfileId?: string,
): Promise<MicaObligation | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [obligation] = await db
    .select()
    .from(micaObligations)
    .where(and(eq(micaObligations.id, id), eq(micaObligations.orgProfileId, resolvedOrgId)));
  return obligation;
}

export async function createMicaObligation(
  orgProfileId: string,
  data: InsertMicaObligation,
): Promise<MicaObligation> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [obligation] = await db
    .insert(micaObligations)
    .values({ ...data, orgProfileId })
    .returning();
  return obligation;
}

export async function updateMicaObligation(
  id: string,
  orgProfileId: string,
  data: Partial<InsertMicaObligation>,
): Promise<MicaObligation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [obligation] = await db
    .update(micaObligations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(micaObligations.id, id), eq(micaObligations.orgProfileId, orgProfileId)))
    .returning();
  return obligation;
}

export async function deleteMicaObligation(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(micaObligations)
    .where(and(eq(micaObligations.id, id), eq(micaObligations.orgProfileId, orgProfileId)));
}

export async function getComplianceArtifacts(orgProfileId?: string): Promise<ComplianceArtifact[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(complianceArtifacts)
    .where(eq(complianceArtifacts.orgProfileId, resolvedOrgId))
    .orderBy(desc(complianceArtifacts.createdAt));
}

export async function getComplianceArtifact(
  id: string,
  orgProfileId: string,
): Promise<ComplianceArtifact | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [artifact] = await db
    .select()
    .from(complianceArtifacts)
    .where(and(eq(complianceArtifacts.id, id), eq(complianceArtifacts.orgProfileId, orgProfileId)));
  return artifact;
}

export async function createComplianceArtifact(
  orgProfileId: string,
  data: InsertComplianceArtifact,
): Promise<ComplianceArtifact> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [artifact] = await db
    .insert(complianceArtifacts)
    .values({ ...data, orgProfileId })
    .returning();
  return artifact;
}

export async function updateComplianceArtifact(
  id: string,
  orgProfileId: string,
  data: Partial<InsertComplianceArtifact>,
): Promise<ComplianceArtifact | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [artifact] = await db
    .update(complianceArtifacts)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(complianceArtifacts.id, id), eq(complianceArtifacts.orgProfileId, orgProfileId)))
    .returning();
  return artifact;
}

export async function deleteComplianceArtifact(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(complianceArtifacts)
    .where(and(eq(complianceArtifacts.id, id), eq(complianceArtifacts.orgProfileId, orgProfileId)));
}

export async function getIctControls(orgProfileId?: string): Promise<IctControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(ictControls)
    .where(eq(ictControls.orgProfileId, resolvedOrgId))
    .orderBy(desc(ictControls.createdAt));
}

export async function getIctControl(
  id: string,
  orgProfileId: string,
): Promise<IctControl | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .select()
    .from(ictControls)
    .where(and(eq(ictControls.id, id), eq(ictControls.orgProfileId, orgProfileId)));
  return control;
}

export async function createIctControl(
  orgProfileId: string,
  data: InsertIctControl,
): Promise<IctControl> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .insert(ictControls)
    .values({ ...data, orgProfileId })
    .returning();
  return control;
}

export async function updateIctControl(
  id: string,
  orgProfileId: string,
  data: Partial<InsertIctControl>,
): Promise<IctControl | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .update(ictControls)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(ictControls.id, id), eq(ictControls.orgProfileId, orgProfileId)))
    .returning();
  return control;
}

export async function deleteIctControl(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(ictControls)
    .where(and(eq(ictControls.id, id), eq(ictControls.orgProfileId, orgProfileId)));
}

export async function getTravelRuleTransmissions(
  orgProfileId?: string,
): Promise<TravelRuleTransmission[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(travelRuleTransmissions)
    .where(eq(travelRuleTransmissions.orgProfileId, resolvedOrgId))
    .orderBy(desc(travelRuleTransmissions.createdAt));
}

export async function getTravelRuleTransmission(
  id: string,
  orgProfileId: string,
): Promise<TravelRuleTransmission | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [transmission] = await db
    .select()
    .from(travelRuleTransmissions)
    .where(
      and(
        eq(travelRuleTransmissions.id, id),
        eq(travelRuleTransmissions.orgProfileId, orgProfileId),
      ),
    );
  return transmission;
}

export async function createTravelRuleTransmission(
  orgProfileId: string,
  data: InsertTravelRuleTransmission,
): Promise<TravelRuleTransmission> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [transmission] = await db
    .insert(travelRuleTransmissions)
    .values({ ...data, orgProfileId })
    .returning();
  return transmission;
}

export async function getComplianceEvents(orgProfileId?: string): Promise<ComplianceEvent[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(complianceEvents)
    .where(eq(complianceEvents.orgProfileId, resolvedOrgId))
    .orderBy(desc(complianceEvents.startDate));
}

export async function getComplianceEvent(
  id: string,
  orgProfileId: string,
): Promise<ComplianceEvent | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [event] = await db
    .select()
    .from(complianceEvents)
    .where(and(eq(complianceEvents.id, id), eq(complianceEvents.orgProfileId, orgProfileId)));
  return event;
}

export async function createComplianceEvent(
  orgProfileId: string,
  data: InsertComplianceEvent,
): Promise<ComplianceEvent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [event] = await db
    .insert(complianceEvents)
    .values({ ...data, orgProfileId })
    .returning();
  return event;
}

export async function updateComplianceEvent(
  id: string,
  orgProfileId: string,
  data: Partial<InsertComplianceEvent>,
): Promise<ComplianceEvent | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [event] = await db
    .update(complianceEvents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(complianceEvents.id, id), eq(complianceEvents.orgProfileId, orgProfileId)))
    .returning();
  return event;
}

export async function deleteComplianceEvent(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(complianceEvents)
    .where(and(eq(complianceEvents.id, id), eq(complianceEvents.orgProfileId, orgProfileId)));
}

export async function getComplianceReminders(
  eventId: string,
  orgProfileId: string,
): Promise<ComplianceReminder[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
      id: complianceReminders.id,
      eventId: complianceReminders.eventId,
      reminderType: complianceReminders.reminderType,
      reminderDate: complianceReminders.reminderDate,
      status: complianceReminders.status,
      message: complianceReminders.message,
      recipient: complianceReminders.recipient,
      createdAt: complianceReminders.createdAt,
      updatedAt: complianceReminders.updatedAt,
    })
    .from(complianceReminders)
    .innerJoin(complianceEvents, eq(complianceReminders.eventId, complianceEvents.id))
    .where(
      and(
        eq(complianceReminders.eventId, eventId),
        eq(complianceEvents.orgProfileId, orgProfileId),
      ),
    );
}

export async function createComplianceReminder(
  orgProfileId: string,
  data: InsertComplianceReminder,
): Promise<ComplianceReminder> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify event belongs to org
  const [event] = await db
    .select()
    .from(complianceEvents)
    .where(
      and(eq(complianceEvents.id, data.eventId), eq(complianceEvents.orgProfileId, orgProfileId)),
    );
  if (!event) throw new Error("Invalid eventId or cross-tenant access denied");

  const [reminder] = await db.insert(complianceReminders).values(data).returning();
  return reminder;
}

export async function updateComplianceReminder(
  id: string,
  orgProfileId: string,
  data: Partial<InsertComplianceReminder>,
): Promise<ComplianceReminder | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [reminder] = await db
    .update(complianceReminders)
    .set(data)
    .where(
      and(
        eq(complianceReminders.id, id),
        inArray(
          complianceReminders.eventId,
          db
            .select({ id: complianceEvents.id })
            .from(complianceEvents)
            .where(eq(complianceEvents.orgProfileId, orgProfileId)),
        ),
      ),
    )
    .returning();
  return reminder;
}

export async function deleteComplianceReminder(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Security check before delete
  const [existing] = await db
    .select()
    .from(complianceReminders)
    .innerJoin(complianceEvents, eq(complianceReminders.eventId, complianceEvents.id))
    .where(and(eq(complianceReminders.id, id), eq(complianceEvents.orgProfileId, orgProfileId)));

  if (existing) {
    await db.delete(complianceReminders).where(eq(complianceReminders.id, id));
  }
}

export async function getBlockchainIntegrations(
  orgProfileId?: string,
): Promise<BlockchainIntegration[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(blockchainIntegrations)
    .where(eq(blockchainIntegrations.orgProfileId, resolvedOrgId))
    .orderBy(desc(blockchainIntegrations.createdAt));
}

export async function getBlockchainIntegration(
  id: string,
  orgProfileId: string,
): Promise<BlockchainIntegration | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .select()
    .from(blockchainIntegrations)
    .where(
      and(eq(blockchainIntegrations.id, id), eq(blockchainIntegrations.orgProfileId, orgProfileId)),
    );
  return integration;
}

export async function createBlockchainIntegration(
  orgProfileId: string,
  data: InsertBlockchainIntegration,
): Promise<BlockchainIntegration> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .insert(blockchainIntegrations)
    .values({ ...data, orgProfileId })
    .returning();
  return integration;
}

export async function updateBlockchainIntegration(
  id: string,
  orgProfileId: string,
  data: Partial<InsertBlockchainIntegration>,
): Promise<BlockchainIntegration | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .update(blockchainIntegrations)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(blockchainIntegrations.id, id), eq(blockchainIntegrations.orgProfileId, orgProfileId)),
    )
    .returning();
  return integration;
}

export async function deleteBlockchainIntegration(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(blockchainIntegrations)
    .where(
      and(eq(blockchainIntegrations.id, id), eq(blockchainIntegrations.orgProfileId, orgProfileId)),
    );
}

export async function getWalletProfiles(orgProfileId?: string): Promise<WalletProfile[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(walletProfiles)
    .where(eq(walletProfiles.orgProfileId, resolvedOrgId))
    .orderBy(desc(walletProfiles.createdAt));
}

export async function getWalletProfile(
  id: string,
  orgProfileId: string,
): Promise<WalletProfile | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(walletProfiles)
    .where(and(eq(walletProfiles.id, id), eq(walletProfiles.orgProfileId, orgProfileId)));
  return profile;
}

export async function getWalletProfileByAddress(
  orgProfileId: string,
  address: string,
): Promise<WalletProfile | undefined> {
  const [profile] = await db
    .select()
    .from(walletProfiles)
    .where(
      and(eq(walletProfiles.orgProfileId, orgProfileId), eq(walletProfiles.walletAddress, address)),
    );
  return profile;
}

export async function createWalletProfile(
  orgProfileId: string,
  data: InsertWalletProfile,
): Promise<WalletProfile> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [profile] = await db
    .insert(walletProfiles)
    .values({ ...data, orgProfileId })
    .returning();
  return profile;
}

export async function updateWalletProfile(
  id: string,
  orgProfileId: string,
  data: Partial<InsertWalletProfile>,
): Promise<WalletProfile | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [profile] = await db
    .update(walletProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(walletProfiles.id, id), eq(walletProfiles.orgProfileId, orgProfileId)))
    .returning();
  return profile;
}

export async function deleteWalletProfile(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(walletProfiles)
    .where(and(eq(walletProfiles.id, id), eq(walletProfiles.orgProfileId, orgProfileId)));
}

export async function getBlockchainRiskEvents(
  orgProfileId?: string,
): Promise<BlockchainRiskEvent[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(blockchainRiskEvents)
    .where(eq(blockchainRiskEvents.orgProfileId, resolvedOrgId))
    .orderBy(desc(blockchainRiskEvents.createdAt));
}

export async function getBlockchainRiskEvent(
  id: string,
  orgProfileId: string,
): Promise<BlockchainRiskEvent | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [event] = await db
    .select()
    .from(blockchainRiskEvents)
    .where(
      and(eq(blockchainRiskEvents.id, id), eq(blockchainRiskEvents.orgProfileId, orgProfileId)),
    );
  return event;
}

export async function createBlockchainRiskEvent(
  orgProfileId: string,
  data: InsertBlockchainRiskEvent,
): Promise<BlockchainRiskEvent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [event] = await db
    .insert(blockchainRiskEvents)
    .values({ ...data, orgProfileId })
    .returning();
  return event;
}

export async function updateBlockchainRiskEvent(
  id: string,
  orgProfileId: string,
  data: Partial<InsertBlockchainRiskEvent>,
): Promise<BlockchainRiskEvent | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [event] = await db
    .update(blockchainRiskEvents)
    .set(data)
    .where(
      and(eq(blockchainRiskEvents.id, id), eq(blockchainRiskEvents.orgProfileId, orgProfileId)),
    )
    .returning();
  return event;
}

export async function getRegulatoryAlerts(
  orgProfileId?: string,
  regulation?: string,
): Promise<RegulatoryAlert[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (regulation) {
    return db
      .select()
      .from(regulatoryAlerts)
      .where(
        and(
          eq(regulatoryAlerts.regulation, regulation as any),
          eq(regulatoryAlerts.orgProfileId, resolvedOrgId),
        ),
      )
      .orderBy(desc(regulatoryAlerts.createdAt));
  }
  return db
    .select()
    .from(regulatoryAlerts)
    .where(eq(regulatoryAlerts.orgProfileId, resolvedOrgId))
    .orderBy(desc(regulatoryAlerts.createdAt));
}

export async function getRegulatoryAlert(
  id: number,
  orgProfileId: string,
): Promise<RegulatoryAlert | undefined> {
  // Regulatory alerts are tenant-scoped in Halogate
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [alert] = await db
    .select()
    .from(regulatoryAlerts)
    .where(and(eq(regulatoryAlerts.id, id), eq(regulatoryAlerts.orgProfileId, orgProfileId)));
  return alert;
}

export async function getUnreadRegulatoryAlertsCount(orgProfileId: string): Promise<number> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const result = await db
    .select()
    .from(regulatoryAlerts)
    .where(
      and(eq(regulatoryAlerts.isRead, false), eq(regulatoryAlerts.orgProfileId, orgProfileId)),
    );
  return result.length;
}

export async function createRegulatoryAlert(
  orgProfileId: string,
  data: InsertRegulatoryAlert,
): Promise<RegulatoryAlert> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [alert] = await db
    .insert(regulatoryAlerts)
    .values({ ...data, orgProfileId })
    .returning();
  return alert;
}

export async function markRegulatoryAlertAsRead(
  id: number,
  orgProfileId: string,
): Promise<RegulatoryAlert | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [alert] = await db
    .update(regulatoryAlerts)
    .set({ isRead: true })
    .where(and(eq(regulatoryAlerts.id, id), eq(regulatoryAlerts.orgProfileId, orgProfileId)))
    .returning();
  return alert;
}

export async function getRegulatoryUpdates(orgProfileId?: string): Promise<RegulatoryUpdate[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Note: regulatoryUpdates may be global, but access must still be requested in tenant context
  return db.select().from(regulatoryUpdates).orderBy(desc(regulatoryUpdates.createdAt));
}

export async function getRegulatoryUpdate(
  id: string,
  orgProfileId: string,
): Promise<RegulatoryUpdate | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [update] = await db.select().from(regulatoryUpdates).where(eq(regulatoryUpdates.id, id));
  return update;
}

export async function createRegulatoryUpdate(
  orgProfileId: string,
  data: InsertRegulatoryUpdate,
): Promise<RegulatoryUpdate> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Updates are often global system records, but creation must be attributed
  const [update] = await db.insert(regulatoryUpdates).values(data).returning();
  return update;
}

export async function updateRegulatoryUpdate(
  id: string,
  orgProfileId: string,
  data: Partial<InsertRegulatoryUpdate>,
): Promise<RegulatoryUpdate | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [update] = await db
    .update(regulatoryUpdates)
    .set(data)
    .where(eq(regulatoryUpdates.id, id))
    .returning();
  return update;
}

export async function deleteRegulatoryUpdate(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(regulatoryUpdates).where(eq(regulatoryUpdates.id, id));
}

export async function getRegulatorySubscription(
  orgProfileId: string,
): Promise<RegulatorySubscription | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [subscription] = await db
    .select()
    .from(regulatorySubscriptions)
    .where(eq(regulatorySubscriptions.orgProfileId, orgProfileId));
  return subscription;
}

export async function getAllRegulatorySubscriptions(): Promise<RegulatorySubscription[]> {
  return db.select().from(regulatorySubscriptions);
}

export async function createRegulatorySubscription(
  orgProfileId: string,
  data: InsertRegulatorySubscription,
): Promise<RegulatorySubscription> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [subscription] = await db
    .insert(regulatorySubscriptions)
    .values({ ...data, orgProfileId })
    .returning();
  return subscription;
}

export async function updateRegulatorySubscription(
  id: string,
  orgProfileId: string,
  data: Partial<InsertRegulatorySubscription>,
): Promise<RegulatorySubscription | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [subscription] = await db
    .update(regulatorySubscriptions)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(regulatorySubscriptions.id, id),
        eq(regulatorySubscriptions.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return subscription;
}

export async function upsertRegulatorySubscription(
  orgProfileId: string,
  data: InsertRegulatorySubscription,
): Promise<RegulatorySubscription> {
  const existing = await getRegulatorySubscription(orgProfileId);
  if (existing) {
    const [updated] = await db
      .update(regulatorySubscriptions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(regulatorySubscriptions.orgProfileId, orgProfileId))
      .returning();
    return updated;
  } else {
    const [created] = await db
      .insert(regulatorySubscriptions)
      .values({ ...data, orgProfileId })
      .returning();
    return created;
  }
}

export async function getRegulatoryImpactAnalysesByUpdate(
  updateId: string,
  orgProfileId: string,
): Promise<RegulatoryImpactAnalysis[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(regulatoryImpactAnalysis)
    .where(
      and(
        eq(regulatoryImpactAnalysis.updateId, updateId),
        eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(regulatoryImpactAnalysis.createdAt));
}

export async function getRegulatoryImpactAnalysis(
  id: string,
  orgProfileId: string,
): Promise<RegulatoryImpactAnalysis | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [analysis] = await db
    .select()
    .from(regulatoryImpactAnalysis)
    .where(
      and(
        eq(regulatoryImpactAnalysis.id, id),
        eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId),
      ),
    );
  return analysis;
}

export async function getAllRegulatoryImpactAnalyses(): Promise<RegulatoryImpactAnalysis[]> {
  return db
    .select()
    .from(regulatoryImpactAnalysis)
    .orderBy(desc(regulatoryImpactAnalysis.createdAt));
}

export async function createRegulatoryImpactAnalysis(
  orgProfileId: string,
  data: InsertRegulatoryImpactAnalysis,
): Promise<RegulatoryImpactAnalysis> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [analysis] = await db
    .insert(regulatoryImpactAnalysis)
    .values({ ...data, orgProfileId })
    .returning();
  return analysis;
}

export async function updateRegulatoryImpactAnalysis(
  id: string,
  orgProfileId: string,
  data: Partial<InsertRegulatoryImpactAnalysis>,
): Promise<RegulatoryImpactAnalysis | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [analysis] = await db
    .update(regulatoryImpactAnalysis)
    .set(data)
    .where(
      and(
        eq(regulatoryImpactAnalysis.id, id),
        eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return analysis;
}

export async function deleteRegulatoryImpactAnalysis(
  id: string,
  orgProfileId: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(regulatoryImpactAnalysis)
    .where(
      and(
        eq(regulatoryImpactAnalysis.id, id),
        eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId),
      ),
    );
}

export async function seedRegulatoryUpdates(): Promise<void> {
  const updates: InsertRegulatoryUpdate[] = [
    {
      regulation: "gdpr",
      title: "EDPB Guidelines on AI and Data Protection",
      summary:
        "The European Data Protection Board has released new guidelines on the interaction between the GDPR and artificial intelligence systems, clarifying requirements for automated decision-making and profiling.",
      fullContent:
        "The EDPB guidelines provide detailed analysis of how GDPR principles apply to AI systems, including transparency requirements, the right to explanation for automated decisions, and the necessity of human oversight. Organizations deploying AI must ensure data minimization, purpose limitation, and implement appropriate technical measures.",
      sourceUrl: "https://edpb.europa.eu/guidelines",
      publishedDate: new Date("2025-12-01"),
      effectiveDate: new Date("2025-06-01"),
      impactLevel: "high",
      regions: ["EU", "EEA"],
      tags: ["AI", "automated-decision-making", "transparency"],
      status: "new",
    },
    {
      regulation: "ccpa",
      title: "CPRA Enforcement Actions Update - Q4 2024",
      summary:
        "California Attorney General announces increased enforcement of CPRA provisions, with focus on opt-out mechanisms and data broker registration requirements.",
      fullContent:
        "The California Privacy Protection Agency has issued guidance on enforcement priorities for 2025, emphasizing consumer opt-out rights, data broker registration, and automated decision-making disclosures. Companies must ensure their privacy notices clearly explain data sales and sharing practices.",
      sourceUrl: "https://oag.ca.gov/privacy/ccpa",
      publishedDate: new Date("2025-11-15"),
      effectiveDate: new Date("2025-01-01"),
      impactLevel: "critical",
      regions: ["US-CA"],
      tags: ["enforcement", "opt-out", "data-brokers"],
      status: "new",
    },
    {
      regulation: "ai_governance",
      title: "EU AI Act Implementation Timeline Finalized",
      summary:
        "The European Commission has published the official implementation timeline for the EU AI Act, with phased requirements beginning February 2025.",
      fullContent:
        "High-risk AI systems used in critical infrastructure, education, employment, and essential services must comply by August 2025. Prohibited AI practices take effect February 2025. General-purpose AI models have compliance deadlines of August 2025, with transparency requirements for foundation models.",
      sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
      publishedDate: new Date("2025-10-20"),
      effectiveDate: new Date("2025-02-02"),
      impactLevel: "critical",
      regions: ["EU", "EEA"],
      tags: ["AI", "high-risk", "compliance-timeline"],
      status: "new",
    },
    {
      regulation: "dora",
      title: "DORA Compliance Deadline Approaching",
      summary:
        "Digital Operational Resilience Act requirements become mandatory for financial entities operating in the EU starting January 17, 2025.",
      fullContent:
        "Financial institutions must implement ICT risk management frameworks, incident reporting mechanisms, digital operational resilience testing, and third-party risk management programs. Regulatory technical standards have been finalized by the European Supervisory Authorities.",
      sourceUrl: "https://www.eba.europa.eu/regulation-and-policy/operational-resilience",
      publishedDate: new Date("2025-09-01"),
      effectiveDate: new Date("2025-01-17"),
      impactLevel: "critical",
      regions: ["EU", "EEA"],
      tags: ["ICT-risk", "financial-services", "operational-resilience"],
      status: "acknowledged",
    },
    {
      regulation: "mica",
      title: "MiCA Stablecoin Requirements Now Effective",
      summary:
        "Markets in Crypto-Assets Regulation stablecoin provisions are now in force, requiring issuers to obtain authorization and maintain reserves.",
      fullContent:
        "Stablecoin issuers must be authorized as e-money institutions or credit institutions, maintain 1:1 reserve requirements, and implement robust governance frameworks. Asset-referenced token issuers face additional capital requirements based on token significance.",
      sourceUrl: "https://www.esma.europa.eu/crypto-assets",
      publishedDate: new Date("2025-06-30"),
      effectiveDate: new Date("2025-06-30"),
      impactLevel: "high",
      regions: ["EU", "EEA"],
      tags: ["stablecoins", "reserves", "authorization"],
      status: "actioned",
    },
    {
      regulation: "lgpd",
      title: "ANPD Guidance on International Data Transfers",
      summary:
        "Brazil's National Data Protection Authority issues new guidance on mechanisms for international personal data transfers under LGPD.",
      fullContent:
        "The ANPD has approved standard contractual clauses for international transfers and clarified the requirements for adequacy decisions. Organizations must assess transfer mechanisms and implement appropriate safeguards for data sent outside Brazil.",
      sourceUrl: "https://www.gov.br/anpd",
      publishedDate: new Date("2025-11-01"),
      effectiveDate: new Date("2025-03-01"),
      impactLevel: "medium",
      regions: ["BR"],
      tags: ["international-transfers", "SCCs", "adequacy"],
      status: "new",
    },
    {
      regulation: "hipaa",
      title: "HHS Updates HIPAA Security Rule for Modern Threats",
      summary:
        "Department of Health and Human Services proposes updates to HIPAA Security Rule addressing ransomware, cloud computing, and AI in healthcare.",
      fullContent:
        "Proposed updates include mandatory multi-factor authentication, enhanced encryption requirements for data at rest and in transit, specific provisions for cloud service providers, and requirements for AI system security assessments in healthcare settings.",
      sourceUrl: "https://www.hhs.gov/hipaa",
      publishedDate: new Date("2025-12-10"),
      effectiveDate: new Date("2025-12-01"),
      impactLevel: "high",
      regions: ["US"],
      tags: ["healthcare", "cybersecurity", "ransomware"],
      status: "new",
    },
    {
      regulation: "gdpr",
      title: "CJEU Ruling on Consent and Legitimate Interest",
      summary:
        "Court of Justice of the EU clarifies the relationship between consent and legitimate interest as legal bases for processing personal data.",
      fullContent:
        "The ruling establishes that organizations cannot rely on legitimate interest when they have previously obtained consent that was later withdrawn. This decision has significant implications for marketing and analytics processing activities across the EU.",
      sourceUrl: "https://curia.europa.eu",
      publishedDate: new Date("2025-10-15"),
      impactLevel: "high",
      regions: ["EU", "EEA"],
      tags: ["consent", "legitimate-interest", "court-ruling"],
      status: "new",
    },
  ];

  for (const update of updates) {
    await db.insert(regulatoryUpdates).values(update).onConflictDoNothing();
  }
}

export async function getReadinessPaths(orgProfileId?: string): Promise<ReadinessPath[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(readinessPaths)
    .where(and(eq(readinessPaths.isActive, true), eq(readinessPaths.orgProfileId, resolvedOrgId)))
    .orderBy(desc(readinessPaths.createdAt));
}

export async function getReadinessPath(
  id: number,
  orgProfileId: string,
): Promise<ReadinessPath | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [path] = await db
    .select()
    .from(readinessPaths)
    .where(and(eq(readinessPaths.id, id), eq(readinessPaths.orgProfileId, orgProfileId)));
  return path;
}

export async function createReadinessPath(
  orgProfileId: string,
  path: InsertReadinessPath,
): Promise<ReadinessPath> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(readinessPaths)
    .values({ ...path, orgProfileId })
    .returning();
  return created;
}

export async function updateReadinessPath(
  id: number,
  orgProfileId: string,
  data: Partial<InsertReadinessPath>,
): Promise<ReadinessPath | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(readinessPaths)
    .set(data)
    .where(and(eq(readinessPaths.id, id), eq(readinessPaths.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getComplianceProcesses(orgProfileId?: string): Promise<ComplianceProcess[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(complianceProcesses)
    .where(
      and(
        eq(complianceProcesses.isActive, true),
        eq(complianceProcesses.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(complianceProcesses.createdAt));
}

export async function getComplianceProcess(
  id: number,
  orgProfileId: string,
): Promise<ComplianceProcess | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [process] = await db
    .select()
    .from(complianceProcesses)
    .where(and(eq(complianceProcesses.id, id), eq(complianceProcesses.orgProfileId, orgProfileId)));
  return process;
}

export async function createComplianceProcess(
  orgProfileId: string,
  process: InsertComplianceProcess,
): Promise<ComplianceProcess> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(complianceProcesses)
    .values({ ...process, orgProfileId })
    .returning();
  return created;
}

export async function updateComplianceProcess(
  id: number,
  orgProfileId: string,
  data: Partial<InsertComplianceProcess>,
): Promise<ComplianceProcess | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(complianceProcesses)
    .set(data)
    .where(and(eq(complianceProcesses.id, id), eq(complianceProcesses.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getAuditReadinessScores(
  organizationId?: string,
): Promise<(AuditReadinessScore & { isStale: boolean })[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  const scores = await db
    .select()
    .from(auditReadinessScores)
    .where(eq(auditReadinessScores.orgProfileId, resolvedOrgId))
    .orderBy(desc(auditReadinessScores.updatedAt));

  const now = new Date();
  const IS_STALE_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours

  return scores.map((score) => ({
    ...score,
    isStale: score.updatedAt
      ? now.getTime() - new Date(score.updatedAt).getTime() > IS_STALE_THRESHOLD
      : true,
  }));
}

export async function getAuditReadinessScore(
  organizationId: string,
  frameworkId: number,
): Promise<(AuditReadinessScore & { isStale: boolean }) | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [score] = await db
    .select()
    .from(auditReadinessScores)
    .where(
      and(
        eq(auditReadinessScores.orgProfileId, organizationId),
        eq(auditReadinessScores.frameworkId, frameworkId),
      ),
    );

  if (!score) return undefined;

  const now = new Date();
  const IS_STALE_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours

  return {
    ...score,
    isStale: score.updatedAt
      ? now.getTime() - new Date(score.updatedAt).getTime() > IS_STALE_THRESHOLD
      : true,
  };
}

export async function createAuditReadinessScore(
  organizationId: string,
  score: InsertAuditReadinessScore,
): Promise<AuditReadinessScore> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [created] = await db
    .insert(auditReadinessScores)
    .values({ ...score, orgProfileId: organizationId })
    .returning();
  return created;
}

export async function updateAuditReadinessScore(
  organizationId: string,
  frameworkId: number,
  data: Partial<InsertAuditReadinessScore>,
): Promise<AuditReadinessScore | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(auditReadinessScores)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(auditReadinessScores.orgProfileId, organizationId),
        eq(auditReadinessScores.frameworkId, frameworkId),
      ),
    )
    .returning();
  return updated;
}

export async function getComplianceGaps(orgProfileId?: string): Promise<ComplianceGapRecord[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(complianceGapRecords)
    .where(eq(complianceGapRecords.orgProfileId, resolvedOrgId))
    .orderBy(desc(complianceGapRecords.createdAt));
}

export async function getComplianceGap(
  id: number,
  orgProfileId?: string,
): Promise<ComplianceGapRecord | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [gap] = await db
    .select()
    .from(complianceGapRecords)
    .where(
      and(eq(complianceGapRecords.id, id), eq(complianceGapRecords.orgProfileId, resolvedOrgId)),
    );
  return gap;
}

export async function createComplianceGap(
  orgProfileId: string,
  gap: InsertComplianceGapRecord,
): Promise<ComplianceGapRecord> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(complianceGapRecords)
    .values({ ...gap, orgProfileId })
    .returning();
  return created;
}

export async function updateComplianceGap(
  id: number,
  orgProfileId: string,
  data: Partial<InsertComplianceGapRecord>,
): Promise<ComplianceGapRecord | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(complianceGapRecords)
    .set(data)
    .where(
      and(eq(complianceGapRecords.id, id), eq(complianceGapRecords.orgProfileId, orgProfileId)),
    )
    .returning();
  return updated;
}

export async function updateSmartPathItemFeedback(
  itemId: number,
  orgProfileId: string,
  feedback: {
    feedbackStatus: "pending" | "effective" | "ineffective" | "skipped" | "not_applicable";
    feedbackNotes?: string;
    actualEffortHours?: number;
    completedAt?: Date;
  },
): Promise<SmartPathItem | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(smartPathItems)
    .set({
      feedbackStatus: feedback.feedbackStatus,
      feedbackNotes: feedback.feedbackNotes,
      feedbackDate: new Date(),
      actualEffortHours: feedback.actualEffortHours,
      completedAt: feedback.completedAt,
      status:
        feedback.feedbackStatus === "effective" || feedback.feedbackStatus === "skipped"
          ? "completed"
          : feedback.feedbackStatus === "ineffective"
            ? "in_progress"
            : undefined,
    })
    .where(
      and(
        eq(smartPathItems.id, itemId),
        inArray(
          smartPathItems.planId,
          db
            .select({ id: readinessPaths.id })
            .from(readinessPaths)
            .where(eq(readinessPaths.orgProfileId, orgProfileId)),
        ),
      ),
    )
    .returning();
  return updated;
}

export async function getSmartPathEffectivenessStats(
  planId: number,
  orgProfileId: string,
): Promise<{
  // ... return type same ...
}> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const items = await db
    .select()
    .from(smartPathItems)
    .innerJoin(readinessPaths, eq(smartPathItems.planId, readinessPaths.id))
    .where(and(eq(smartPathItems.planId, planId), eq(readinessPaths.orgProfileId, orgProfileId)));

  // Drizzle map fix for joined items
  const mappedItems = items.map((i) => i.smart_path_items);

  const totalItems = items.length;
  const effectiveCount = items.filter((i) => i.feedbackStatus === "effective").length;
  const ineffectiveCount = items.filter((i) => i.feedbackStatus === "ineffective").length;
  const skippedCount = items.filter((i) => i.feedbackStatus === "skipped").length;
  const notApplicableCount = items.filter((i) => i.feedbackStatus === "not_applicable").length;
  const pendingCount = items.filter(
    (i) => i.feedbackStatus === "pending" || !i.feedbackStatus,
  ).length;
  const completedItems = effectiveCount + skippedCount + notApplicableCount;

  const reviewedItems = effectiveCount + ineffectiveCount;
  const successRate = reviewedItems > 0 ? Math.round((effectiveCount / reviewedItems) * 100) : 0;

  const itemsWithEstimates = items.filter((i) => i.estimatedHours !== null && i.estimatedHours > 0);
  const itemsWithActual = items.filter(
    (i) => i.actualEffortHours !== null && i.actualEffortHours > 0,
  );

  const avgEstimatedHours =
    itemsWithEstimates.length > 0
      ? Math.round(
          itemsWithEstimates.reduce((sum, i) => sum + (i.estimatedHours || 0), 0) /
            itemsWithEstimates.length,
        )
      : 0;

  const avgActualHours =
    itemsWithActual.length > 0
      ? Math.round(
          itemsWithActual.reduce((sum, i) => sum + (i.actualEffortHours || 0), 0) /
            itemsWithActual.length,
        )
      : 0;

  const effortVariancePercent =
    avgEstimatedHours > 0
      ? Math.round(((avgActualHours - avgEstimatedHours) / avgEstimatedHours) * 100)
      : 0;

  const itemsByStatus = [
    { status: "effective", count: effectiveCount },
    { status: "ineffective", count: ineffectiveCount },
    { status: "skipped", count: skippedCount },
    { status: "not_applicable", count: notApplicableCount },
    { status: "pending", count: pendingCount },
  ];

  return {
    totalItems,
    completedItems,
    effectiveCount,
    ineffectiveCount,
    skippedCount,
    notApplicableCount,
    pendingCount,
    successRate,
    avgEstimatedHours,
    avgActualHours,
    effortVariancePercent,
    itemsByStatus,
  };
}

export async function getCarfReportableUsers(
  reportId: string,
  orgProfileId?: string,
): Promise<CarfReportableUser[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select({
      id: carfReportableUsers.id,
      reportId: carfReportableUsers.reportId,
      userIdentifier: carfReportableUsers.userIdentifier,
      totalValue: carfReportableUsers.totalValue,
      totalGains: carfReportableUsers.totalGains,
      totalLosses: carfReportableUsers.totalLosses,
      transactionCount: carfReportableUsers.transactionCount,
      status: carfReportableUsers.status,
      riskLevel: carfReportableUsers.riskLevel,
      metadata: carfReportableUsers.metadata,
      createdAt: carfReportableUsers.createdAt,
      updatedAt: carfReportableUsers.updatedAt,
    })
    .from(carfReportableUsers)
    .innerJoin(sovereignReports, eq(carfReportableUsers.reportId, sovereignReports.id))
    .where(
      and(
        eq(carfReportableUsers.reportId, reportId),
        eq(sovereignReports.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(carfReportableUsers.totalValue));
}

export async function getCarfReportableUser(
  id: string,
  orgProfileId: string,
): Promise<CarfReportableUser | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [user] = await db
    .select({
      id: carfReportableUsers.id,
      reportId: carfReportableUsers.reportId,
      userIdentifier: carfReportableUsers.userIdentifier,
      totalValue: carfReportableUsers.totalValue,
      totalGains: carfReportableUsers.totalGains,
      totalLosses: carfReportableUsers.totalLosses,
      transactionCount: carfReportableUsers.transactionCount,
      status: carfReportableUsers.status,
      riskLevel: carfReportableUsers.riskLevel,
      metadata: carfReportableUsers.metadata,
      createdAt: carfReportableUsers.createdAt,
      updatedAt: carfReportableUsers.updatedAt,
    })
    .from(carfReportableUsers)
    .innerJoin(sovereignReports, eq(carfReportableUsers.reportId, sovereignReports.id))
    .where(and(eq(carfReportableUsers.id, id), eq(sovereignReports.orgProfileId, orgProfileId)));
  return user;
}

export async function createCarfReportableUser(
  orgProfileId: string,
  data: InsertCarfReportableUser,
): Promise<CarfReportableUser> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify report ownership
  const [report] = await db
    .select()
    .from(sovereignReports)
    .where(
      and(
        eq(sovereignReports.id, Number(data.reportId)),
        eq(sovereignReports.orgProfileId, orgProfileId),
      ),
    );
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  const [user] = await db.insert(carfReportableUsers).values(data).returning();
  return user;
}

export async function createCarfReportableUsers(
  orgProfileId: string,
  data: InsertCarfReportableUser[],
): Promise<CarfReportableUser[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (data.length === 0) return [];

  // Verify report ownership for first item (assume all target same report in batch)
  const [report] = await db
    .select()
    .from(sovereignReports)
    .where(
      and(
        eq(sovereignReports.id, Number(data[0].reportId)),
        eq(sovereignReports.orgProfileId, orgProfileId),
      ),
    );
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  return await db.insert(carfReportableUsers).values(data).returning();
}

export async function updateCarfReportableUser(
  id: string,
  orgProfileId: string,
  data: Partial<CarfReportableUser>,
): Promise<CarfReportableUser | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify ownership before update
  const [existing] = await db
    .select()
    .from(carfReportableUsers)
    .innerJoin(sovereignReports, eq(carfReportableUsers.reportId, sovereignReports.id))
    .where(and(eq(carfReportableUsers.id, id), eq(sovereignReports.orgProfileId, orgProfileId)));

  if (!existing) return undefined;

  const [updated] = await db
    .update(carfReportableUsers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(carfReportableUsers.id, id))
    .returning();
  return updated;
}

export async function deleteCarfReportableUsersByReport(
  reportId: string,
  orgProfileId: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify report ownership
  const [report] = await db
    .select()
    .from(sovereignReports)
    .where(
      and(
        eq(sovereignReports.id, Number(reportId)),
        eq(sovereignReports.orgProfileId, orgProfileId),
      ),
    );
  if (!report) return;

  await db.delete(carfReportableUsers).where(eq(carfReportableUsers.reportId, reportId));
}

export async function aggregateTransactionsByUser(
  reportId: string,
  orgProfileId: string,
): Promise<
  Map<string, { count: number; totalValue: number; totalGains: number; totalLosses: number }>
> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const transactions = await db
    .select()
    .from(carfTransactions)
    .innerJoin(sovereignReports, eq(carfTransactions.reportId, sovereignReports.id))
    .where(
      and(
        eq(carfTransactions.reportId, Number(reportId)),
        eq(sovereignReports.orgProfileId, orgProfileId),
      ),
    );

  const aggregation = new Map<
    string,
    { count: number; totalValue: number; totalGains: number; totalLosses: number }
  >();

  for (const tx of transactions) {
    const key = tx.counterpartyWallet || "unknown";
    const current = aggregation.get(key) || {
      count: 0,
      totalValue: 0,
      totalGains: 0,
      totalLosses: 0,
    };

    const fiatValue = parseFloat(tx.fiatValue?.toString() || "0");
    const gainLoss = parseFloat(tx.gainLoss?.toString() || "0");

    current.count++;
    current.totalValue += fiatValue;
    if (gainLoss >= 0) {
      current.totalGains += gainLoss;
    } else {
      current.totalLosses += Math.abs(gainLoss);
    }

    aggregation.set(key, current);
  }

  return aggregation;
}

export async function getExecutiveProfiles(organizationId?: string): Promise<ExecutiveProfile[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(executiveProfiles)
    .where(eq(executiveProfiles.organizationId, resolvedOrgId))
    .orderBy(desc(executiveProfiles.createdAt));
}

export async function getExecutiveProfile(
  id: string,
  organizationId: string,
): Promise<ExecutiveProfile | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(executiveProfiles)
    .where(and(eq(executiveProfiles.id, id), eq(executiveProfiles.organizationId, organizationId)));
  return profile;
}

export async function createExecutiveProfile(
  organizationId: string,
  data: InsertExecutiveProfile,
): Promise<ExecutiveProfile> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .insert(executiveProfiles)
    .values({ ...data, organizationId })
    .returning();
  return profile;
}

export async function updateExecutiveProfile(
  id: string,
  organizationId: string,
  data: Partial<ExecutiveProfile>,
): Promise<ExecutiveProfile | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(executiveProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(executiveProfiles.id, id), eq(executiveProfiles.organizationId, organizationId)))
    .returning();
  return updated;
}

export async function getExecutiveObligations(
  executiveId: string,
  organizationId?: string,
): Promise<ExecutiveObligation[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select({
      id: executiveObligations.id,
      executiveId: executiveObligations.executiveId,
      title: executiveObligations.title,
      description: executiveObligations.description,
      dueDate: executiveObligations.dueDate,
      status: executiveObligations.status,
      priority: executiveObligations.priority,
      completionDate: executiveObligations.completionDate,
      createdAt: executiveObligations.createdAt,
      updatedAt: executiveObligations.updatedAt,
    })
    .from(executiveObligations)
    .innerJoin(executiveProfiles, eq(executiveObligations.executiveId, executiveProfiles.id))
    .where(
      and(
        eq(executiveObligations.executiveId, executiveId),
        eq(executiveProfiles.organizationId, resolvedOrgId),
      ),
    )
    .orderBy(desc(executiveObligations.dueDate));
}

export async function createExecutiveObligation(
  organizationId: string,
  data: InsertExecutiveObligation,
): Promise<ExecutiveObligation> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  // verify executiveId belongs to org
  const [profile] = await db
    .select()
    .from(executiveProfiles)
    .where(
      and(
        eq(executiveProfiles.id, data.executiveId),
        eq(executiveProfiles.organizationId, organizationId),
      ),
    );
  if (!profile) throw new Error("Invalid executiveId or cross-tenant access denied");

  const [obligation] = await db.insert(executiveObligations).values(data).returning();
  return obligation;
}

export async function updateExecutiveObligation(
  id: string,
  organizationId: string,
  data: Partial<ExecutiveObligation>,
): Promise<ExecutiveObligation | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  // Verify ownership via path
  const [existing] = await db
    .select()
    .from(executiveObligations)
    .innerJoin(executiveProfiles, eq(executiveObligations.executiveId, executiveProfiles.id))
    .where(
      and(eq(executiveObligations.id, id), eq(executiveProfiles.organizationId, organizationId)),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(executiveObligations)
    .set(data)
    .where(eq(executiveObligations.id, id))
    .returning();
  return updated;
}

export async function getLiabilityIncidents(
  executiveId: string,
  organizationId: string,
): Promise<LiabilityIncident[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select({
      id: liabilityIncidents.id,
      executiveId: liabilityIncidents.executiveId,
      incidentType: liabilityIncidents.incidentType,
      severity: liabilityIncidents.severity,
      status: liabilityIncidents.status,
      description: liabilityIncidents.description,
      financialExposure: liabilityIncidents.financialExposure,
      resolvedAt: liabilityIncidents.resolvedAt,
      createdAt: liabilityIncidents.createdAt,
      updatedAt: liabilityIncidents.updatedAt,
    })
    .from(liabilityIncidents)
    .innerJoin(executiveProfiles, eq(liabilityIncidents.executiveId, executiveProfiles.id))
    .where(
      and(
        eq(liabilityIncidents.executiveId, executiveId),
        eq(executiveProfiles.organizationId, organizationId),
      ),
    )
    .orderBy(desc(liabilityIncidents.createdAt));
}

export async function createLiabilityIncident(
  organizationId: string,
  data: InsertLiabilityIncident,
): Promise<LiabilityIncident> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(executiveProfiles)
    .where(
      and(
        eq(executiveProfiles.id, data.executiveId),
        eq(executiveProfiles.organizationId, organizationId),
      ),
    );
  if (!profile) throw new Error("Invalid executiveId or cross-tenant access denied");

  const [incident] = await db.insert(liabilityIncidents).values(data).returning();
  return incident;
}

export async function updateLiabilityIncident(
  id: string,
  organizationId: string,
  data: Partial<LiabilityIncident>,
): Promise<LiabilityIncident | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(liabilityIncidents)
    .innerJoin(executiveProfiles, eq(liabilityIncidents.executiveId, executiveProfiles.id))
    .where(
      and(eq(liabilityIncidents.id, id), eq(executiveProfiles.organizationId, organizationId)),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(liabilityIncidents)
    .set(data)
    .where(eq(liabilityIncidents.id, id))
    .returning();
  return updated;
}

export async function getComplianceAttestations(
  executiveId: string,
  organizationId: string,
): Promise<ComplianceAttestation[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select({
      id: complianceAttestations.id,
      executiveId: complianceAttestations.executiveId,
      attestationType: complianceAttestations.attestationType,
      status: complianceAttestations.status,
      attestedAt: complianceAttestations.attestedAt,
      metadata: complianceAttestations.metadata,
      createdAt: complianceAttestations.createdAt,
    })
    .from(complianceAttestations)
    .innerJoin(executiveProfiles, eq(complianceAttestations.executiveId, executiveProfiles.id))
    .where(
      and(
        eq(complianceAttestations.executiveId, executiveId),
        eq(executiveProfiles.organizationId, organizationId),
      ),
    )
    .orderBy(desc(complianceAttestations.attestedAt));
}

export async function createComplianceAttestation(
  organizationId: string,
  data: InsertComplianceAttestation,
): Promise<ComplianceAttestation> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(executiveProfiles)
    .where(
      and(
        eq(executiveProfiles.id, data.executiveId),
        eq(executiveProfiles.organizationId, organizationId),
      ),
    );
  if (!profile) throw new Error("Invalid executiveId or cross-tenant access denied");

  const [attestation] = await db.insert(complianceAttestations).values(data).returning();
  return attestation;
}

export async function getExecutiveLiabilityProfiles(
  organizationId: string,
): Promise<ExecutiveLiabilityProfile[]> {
  return await db
    .select()
    .from(executiveLiabilityProfiles)
    .where(eq(executiveLiabilityProfiles.organizationId, organizationId))
    .orderBy(desc(executiveLiabilityProfiles.createdAt));
}

export async function getExecutiveLiabilityProfile(
  id: string,
  organizationId: string,
): Promise<ExecutiveLiabilityProfile | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(executiveLiabilityProfiles)
    .where(
      and(
        eq(executiveLiabilityProfiles.id, id),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );
  return profile;
}

export async function createExecutiveLiabilityProfile(
  organizationId: string,
  data: InsertExecutiveLiabilityProfile,
): Promise<ExecutiveLiabilityProfile> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .insert(executiveLiabilityProfiles)
    .values({ ...data, organizationId })
    .returning();
  return profile;
}

export async function updateExecutiveLiabilityProfile(
  id: string,
  organizationId: string,
  data: Partial<ExecutiveLiabilityProfile>,
): Promise<ExecutiveLiabilityProfile | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(executiveLiabilityProfiles)
    .set(data)
    .where(
      and(
        eq(executiveLiabilityProfiles.id, id),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    )
    .returning();
  return updated;
}

export async function getExecutivesByOrg(
  organizationId: string,
): Promise<ExecutiveLiabilityProfile[]> {
  return await db
    .select()
    .from(executiveLiabilityProfiles)
    .where(eq(executiveLiabilityProfiles.organizationId, organizationId))
    .orderBy(executiveLiabilityProfiles.role);
}

export async function getExecutiveComplianceObligations(
  profileId: string,
  organizationId: string,
): Promise<ExecutiveComplianceObligation[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select({
      id: executiveComplianceObligations.id,
      profileId: executiveComplianceObligations.profileId,
      obligationType: executiveComplianceObligations.obligationType,
      title: executiveComplianceObligations.title,
      description: executiveComplianceObligations.description,
      dueDate: executiveComplianceObligations.dueDate,
      status: executiveComplianceObligations.status,
      completionDate: executiveComplianceObligations.completionDate,
      createdAt: executiveComplianceObligations.createdAt,
      updatedAt: executiveComplianceObligations.updatedAt,
    })
    .from(executiveComplianceObligations)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveComplianceObligations.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveComplianceObligations.profileId, profileId),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    )
    .orderBy(desc(executiveComplianceObligations.dueDate));
}

export async function getExecutiveComplianceObligation(
  id: string,
  organizationId: string,
): Promise<ExecutiveComplianceObligation | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [obligation] = await db
    .select({
      id: executiveComplianceObligations.id,
      profileId: executiveComplianceObligations.profileId,
      obligationType: executiveComplianceObligations.obligationType,
      title: executiveComplianceObligations.title,
      description: executiveComplianceObligations.description,
      dueDate: executiveComplianceObligations.dueDate,
      status: executiveComplianceObligations.status,
      completionDate: executiveComplianceObligations.completionDate,
      createdAt: executiveComplianceObligations.createdAt,
      updatedAt: executiveComplianceObligations.updatedAt,
    })
    .from(executiveComplianceObligations)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveComplianceObligations.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveComplianceObligations.id, id),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );
  return obligation;
}

export async function createExecutiveComplianceObligation(
  organizationId: string,
  data: InsertExecutiveComplianceObligation,
): Promise<ExecutiveComplianceObligation> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(executiveLiabilityProfiles)
    .where(
      and(
        eq(executiveLiabilityProfiles.id, data.profileId),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );
  if (!profile) throw new Error("Invalid profileId or cross-tenant access denied");

  const [obligation] = await db.insert(executiveComplianceObligations).values(data).returning();
  return obligation;
}

export async function updateExecutiveComplianceObligation(
  id: string,
  organizationId: string,
  data: Partial<ExecutiveComplianceObligation>,
): Promise<ExecutiveComplianceObligation | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(executiveComplianceObligations)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveComplianceObligations.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveComplianceObligations.id, id),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(executiveComplianceObligations)
    .set(data)
    .where(eq(executiveComplianceObligations.id, id))
    .returning();
  return updated;
}

export async function getObligationsDue(
  organizationId: string,
  daysAhead: number = 30,
): Promise<ExecutiveComplianceObligation[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);
  return await db
    .select({
      id: executiveComplianceObligations.id,
      profileId: executiveComplianceObligations.profileId,
      obligationType: executiveComplianceObligations.obligationType,
      title: executiveComplianceObligations.title,
      description: executiveComplianceObligations.description,
      dueDate: executiveComplianceObligations.dueDate,
      status: executiveComplianceObligations.status,
      completionDate: executiveComplianceObligations.completionDate,
      createdAt: executiveComplianceObligations.createdAt,
      updatedAt: executiveComplianceObligations.updatedAt,
    })
    .from(executiveComplianceObligations)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveComplianceObligations.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveLiabilityProfiles.organizationId, organizationId),
        sql`${executiveComplianceObligations.dueDate} <= ${futureDate}`,
        or(
          eq(executiveComplianceObligations.status, "pending"),
          eq(executiveComplianceObligations.status, "overdue"),
        ),
      ),
    )
    .orderBy(executiveComplianceObligations.dueDate);
}

export async function getExecutiveLiabilityEvents(
  profileId: string,
  organizationId: string,
): Promise<ExecutiveLiabilityEvent[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select({
      id: executiveLiabilityEvents.id,
      profileId: executiveLiabilityEvents.profileId,
      eventType: executiveLiabilityEvents.eventType,
      impact: executiveLiabilityEvents.impact,
      description: executiveLiabilityEvents.description,
      occurredAt: executiveLiabilityEvents.occurredAt,
      createdAt: executiveLiabilityEvents.createdAt,
    })
    .from(executiveLiabilityEvents)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveLiabilityEvents.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveLiabilityEvents.profileId, profileId),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    )
    .orderBy(desc(executiveLiabilityEvents.occurredAt));
}

export async function getExecutiveLiabilityEvent(
  id: string,
  organizationId: string,
): Promise<ExecutiveLiabilityEvent | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [event] = await db
    .select({
      id: executiveLiabilityEvents.id,
      profileId: executiveLiabilityEvents.profileId,
      eventType: executiveLiabilityEvents.eventType,
      impact: executiveLiabilityEvents.impact,
      description: executiveLiabilityEvents.description,
      occurredAt: executiveLiabilityEvents.occurredAt,
      createdAt: executiveLiabilityEvents.createdAt,
    })
    .from(executiveLiabilityEvents)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveLiabilityEvents.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveLiabilityEvents.id, id),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );
  return event;
}

export async function createExecutiveLiabilityEvent(
  organizationId: string,
  data: InsertExecutiveLiabilityEvent,
): Promise<ExecutiveLiabilityEvent> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(executiveLiabilityProfiles)
    .where(
      and(
        eq(executiveLiabilityProfiles.id, data.profileId),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );
  if (!profile) throw new Error("Invalid profileId or cross-tenant access denied");

  const [event] = await db.insert(executiveLiabilityEvents).values(data).returning();
  return event;
}

export async function updateExecutiveLiabilityEvent(
  id: string,
  organizationId: string,
  data: Partial<ExecutiveLiabilityEvent>,
): Promise<ExecutiveLiabilityEvent | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(executiveLiabilityEvents)
    .innerJoin(
      executiveLiabilityProfiles,
      eq(executiveLiabilityEvents.profileId, executiveLiabilityProfiles.id),
    )
    .where(
      and(
        eq(executiveLiabilityEvents.id, id),
        eq(executiveLiabilityProfiles.organizationId, organizationId),
      ),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(executiveLiabilityEvents)
    .set(data)
    .where(eq(executiveLiabilityEvents.id, id))
    .returning();
  return updated;
}

export async function getLiabilityEventsByOrg(
  organizationId: string,
): Promise<ExecutiveLiabilityEvent[]> {
  const profiles = await getExecutiveLiabilityProfiles(organizationId);
  const profileIds = profiles.map((p) => p.id);
  if (profileIds.length === 0) return [];

  return await db
    .select()
    .from(executiveLiabilityEvents)
    .where(inArray(executiveLiabilityEvents.profileId, profileIds))
    .orderBy(desc(executiveLiabilityEvents.occurredAt));
}

export async function getTravelRuleVaspConnections(
  orgId: number,
): Promise<TravelRuleVaspConnection[]> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  return await db
    .select()
    .from(travelRuleVaspConnections)
    .where(eq(travelRuleVaspConnections.orgId, orgId))
    .orderBy(desc(travelRuleVaspConnections.createdAt));
}

export async function getTravelRuleVaspConnection(
  id: number,
  orgId: number,
): Promise<TravelRuleVaspConnection | undefined> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const [connection] = await db
    .select()
    .from(travelRuleVaspConnections)
    .where(and(eq(travelRuleVaspConnections.id, id), eq(travelRuleVaspConnections.orgId, orgId)));
  return connection;
}

export async function createTravelRuleVaspConnection(
  orgId: number,
  data: InsertTravelRuleVaspConnection,
): Promise<TravelRuleVaspConnection> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const [connection] = await db
    .insert(travelRuleVaspConnections)
    .values({ ...data, orgId })
    .returning();
  return connection;
}

export async function updateTravelRuleVaspConnection(
  id: number,
  orgId: number,
  data: Partial<TravelRuleVaspConnection>,
): Promise<TravelRuleVaspConnection | undefined> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const [updated] = await db
    .update(travelRuleVaspConnections)
    .set(data)
    .where(and(eq(travelRuleVaspConnections.id, id), eq(travelRuleVaspConnections.orgId, orgId)))
    .returning();
  return updated;
}

export async function searchTravelRuleVaspConnections(
  query: string,
  orgId: number,
): Promise<TravelRuleVaspConnection[]> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const searchPattern = `%${query.toLowerCase()}%`;
  return await db
    .select()
    .from(travelRuleVaspConnections)
    .where(
      and(
        eq(travelRuleVaspConnections.orgId, orgId),
        or(
          sql`LOWER(${travelRuleVaspConnections.vaspName}) LIKE ${searchPattern}`,
          sql`LOWER(${travelRuleVaspConnections.vaspLei}) LIKE ${searchPattern}`,
        ),
      ),
    )
    .orderBy(travelRuleVaspConnections.vaspName);
}

export async function getTravelRuleProtocolStats(
  orgId: number,
): Promise<TravelRuleProtocolStats[]> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  return await db
    .select()
    .from(travelRuleProtocolStats)
    .where(eq(travelRuleProtocolStats.orgId, orgId))
    .orderBy(travelRuleProtocolStats.protocol);
}

export async function getTravelRuleProtocolStatsByProtocol(
  protocol: string,
  orgId: number,
): Promise<TravelRuleProtocolStats | undefined> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const [stats] = await db
    .select()
    .from(travelRuleProtocolStats)
    .where(
      and(eq(travelRuleProtocolStats.protocol, protocol), eq(travelRuleProtocolStats.orgId, orgId)),
    );
  return stats;
}

export async function createTravelRuleProtocolStats(
  orgId: number,
  data: InsertTravelRuleProtocolStats,
): Promise<TravelRuleProtocolStats> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const [stats] = await db
    .insert(travelRuleProtocolStats)
    .values({ ...data, orgId })
    .returning();
  return stats;
}

export async function updateTravelRuleProtocolStats(
  id: number,
  orgId: number,
  data: Partial<TravelRuleProtocolStats>,
): Promise<TravelRuleProtocolStats | undefined> {
  if (!orgId) throw new Error("orgId is required for Rule 6 compliance");
  const [updated] = await db
    .update(travelRuleProtocolStats)
    .set({ ...data, lastUpdated: new Date() })
    .where(and(eq(travelRuleProtocolStats.id, id), eq(travelRuleProtocolStats.orgId, orgId)))
    .returning();
  return updated;
}

export async function upsertTravelRuleProtocolStats(
  protocol: string,
  orgId: number,
  data: Partial<InsertTravelRuleProtocolStats>,
): Promise<TravelRuleProtocolStats> {
  const existing = await getTravelRuleProtocolStatsByProtocol(protocol, orgId);
  if (existing) {
    const updated = await updateTravelRuleProtocolStats(existing.id, data);
    return updated!;
  }
  return await createTravelRuleProtocolStats({
    protocol,
    orgId,
    ...data,
  } as InsertTravelRuleProtocolStats);
}

export async function getNcaPassportApplications(
  organizationId: string,
): Promise<NcaPassportApplication[]> {
  return await db
    .select()
    .from(ncaPassportApplications)
    .where(eq(ncaPassportApplications.organizationId, organizationId))
    .orderBy(desc(ncaPassportApplications.createdAt));
}

export async function getNcaPassportApplication(
  id: string,
  organizationId: string,
): Promise<NcaPassportApplication | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [app] = await db
    .select()
    .from(ncaPassportApplications)
    .where(
      and(
        eq(ncaPassportApplications.id, id),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    );
  return app;
}

export async function createNcaPassportApplication(
  organizationId: string,
  data: InsertNcaPassportApplication,
): Promise<NcaPassportApplication> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [app] = await db
    .insert(ncaPassportApplications)
    .values({ ...data, organizationId })
    .returning();
  return app;
}

export async function updateNcaPassportApplication(
  id: string,
  organizationId: string,
  data: Partial<NcaPassportApplication>,
): Promise<NcaPassportApplication | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(ncaPassportApplications)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(ncaPassportApplications.id, id),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    )
    .returning();
  return updated;
}

export async function deleteNcaPassportApplication(
  id: string,
  organizationId: string,
): Promise<boolean> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  // Verify ownership
  const [existing] = await db
    .select()
    .from(ncaPassportApplications)
    .where(
      and(
        eq(ncaPassportApplications.id, id),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    );
  if (!existing) return false;

  await db.delete(ncaPassportNotifications).where(eq(ncaPassportNotifications.applicationId, id));
  const result = await db
    .delete(ncaPassportApplications)
    .where(eq(ncaPassportApplications.id, id))
    .returning();
  return result.length > 0;
}

export async function getNcaPassportNotifications(
  applicationId: string,
  organizationId: string,
): Promise<NcaPassportNotification[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select({
      id: ncaPassportNotifications.id,
      applicationId: ncaPassportNotifications.applicationId,
      ncaId: ncaPassportNotifications.ncaId,
      notificationType: ncaPassportNotifications.notificationType,
      status: ncaPassportNotifications.status,
      message: ncaPassportNotifications.message,
      sentAt: ncaPassportNotifications.sentAt,
    })
    .from(ncaPassportNotifications)
    .innerJoin(
      ncaPassportApplications,
      eq(ncaPassportNotifications.applicationId, ncaPassportApplications.id),
    )
    .where(
      and(
        eq(ncaPassportNotifications.applicationId, applicationId),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    )
    .orderBy(desc(ncaPassportNotifications.sentAt));
}

export async function getNcaPassportNotification(
  id: string,
  organizationId: string,
): Promise<NcaPassportNotification | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [notif] = await db
    .select({
      id: ncaPassportNotifications.id,
      applicationId: ncaPassportNotifications.applicationId,
      ncaId: ncaPassportNotifications.ncaId,
      notificationType: ncaPassportNotifications.notificationType,
      status: ncaPassportNotifications.status,
      message: ncaPassportNotifications.message,
      sentAt: ncaPassportNotifications.sentAt,
    })
    .from(ncaPassportNotifications)
    .innerJoin(
      ncaPassportApplications,
      eq(ncaPassportNotifications.applicationId, ncaPassportApplications.id),
    )
    .where(
      and(
        eq(ncaPassportNotifications.id, id),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    );
  return notif;
}

export async function createNcaPassportNotification(
  organizationId: string,
  data: InsertNcaPassportNotification,
): Promise<NcaPassportNotification> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  // Verify application ownership
  const [app] = await db
    .select()
    .from(ncaPassportApplications)
    .where(
      and(
        eq(ncaPassportApplications.id, data.applicationId),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    );
  if (!app) throw new Error("Invalid applicationId or cross-tenant access denied");

  const [notif] = await db.insert(ncaPassportNotifications).values(data).returning();
  return notif;
}

export async function updateNcaPassportNotification(
  id: string,
  organizationId: string,
  data: Partial<NcaPassportNotification>,
): Promise<NcaPassportNotification | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(ncaPassportNotifications)
    .innerJoin(
      ncaPassportApplications,
      eq(ncaPassportNotifications.applicationId, ncaPassportApplications.id),
    )
    .where(
      and(
        eq(ncaPassportNotifications.id, id),
        eq(ncaPassportApplications.organizationId, organizationId),
      ),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(ncaPassportNotifications)
    .set(data)
    .where(eq(ncaPassportNotifications.id, id))
    .returning();
  return updated;
}

export async function getAllNcaRequirements(): Promise<NcaRequirement[]> {
  return await db.select().from(ncaRequirements).orderBy(ncaRequirements.country);
}

export async function getNcaRequirement(id: string): Promise<NcaRequirement | undefined> {
  const [nca] = await db.select().from(ncaRequirements).where(eq(ncaRequirements.id, id));
  return nca;
}

export async function getNcaRequirementByCode(
  ncaCode: string,
): Promise<NcaRequirement | undefined> {
  const [nca] = await db.select().from(ncaRequirements).where(eq(ncaRequirements.ncaCode, ncaCode));
  return nca;
}

export async function createNcaRequirement(
  orgProfileId: string,
  data: InsertNcaRequirement,
): Promise<NcaRequirement> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [nca] = await db.insert(ncaRequirements).values(data).returning();
  return nca;
}

export async function updateNcaRequirement(
  id: string,
  orgProfileId: string,
  data: Partial<NcaRequirement>,
): Promise<NcaRequirement | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(ncaRequirements)
    .set({ ...data, lastUpdated: new Date() })
    .where(eq(ncaRequirements.id, id))
    .returning();
  return updated;
}

export async function upsertNcaRequirement(data: InsertNcaRequirement): Promise<NcaRequirement> {
  const existing = await getNcaRequirementByCode(data.ncaCode);
  if (existing) {
    const updated = await updateNcaRequirement(existing.id, data);
    return updated!;
  }
  return await createNcaRequirement(data);
}

export async function getBlockchainComplianceContent(
  id: number,
  orgProfileId?: string,
): Promise<BlockchainComplianceContent | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [content] = await db
    .select()
    .from(blockchainComplianceContent)
    .where(
      and(
        eq(blockchainComplianceContent.id, id),
        eq(blockchainComplianceContent.orgProfileId, resolvedOrgId),
      ),
    );
  return content;
}

export async function getAllBlockchainComplianceContent(
  organizationId?: string,
): Promise<BlockchainComplianceContent[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.orgProfileId, resolvedOrgId))
    .orderBy(desc(blockchainComplianceContent.createdAt));
}

export async function getContentByFeature(
  orgProfileId: string,
  featureArea: string,
  contentType?: string,
): Promise<BlockchainComplianceContent[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (contentType) {
    return await db
      .select()
      .from(blockchainComplianceContent)
      .where(
        and(
          eq(blockchainComplianceContent.orgProfileId, orgProfileId),
          eq(blockchainComplianceContent.featureArea, featureArea as any),
          eq(blockchainComplianceContent.contentType, contentType as any),
        ),
      )
      .orderBy(desc(blockchainComplianceContent.createdAt));
  }
  return await db
    .select()
    .from(blockchainComplianceContent)
    .where(
      and(
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
        eq(blockchainComplianceContent.featureArea, featureArea as any),
      ),
    )
    .orderBy(desc(blockchainComplianceContent.createdAt));
}

export async function getContentCountsByFeatureArea(
  orgProfileId: string,
): Promise<Array<{ featureArea: string; contentCount: number }>> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const results = await db
    .select({
      featureArea: blockchainComplianceContent.featureArea,
      contentCount: sql<number>`count(*)::int`.as("contentCount"),
    })
    .from(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.orgProfileId, orgProfileId))
    .groupBy(blockchainComplianceContent.featureArea);

  return results;
}

export async function getContentSummaryByFeatureArea(orgProfileId: string): Promise<
  Array<{
    featureArea: string;
    contentCount: number;
    workbookCount: number;
    policyCount: number;
    assessmentCount: number;
    checklistCount: number;
    workflowCount: number;
  }>
> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const results = await db
    .select({
      featureArea: blockchainComplianceContent.featureArea,
      contentCount: sql<number>`count(*)::int`.as("contentCount"),
      workbookCount: sql<number>`count(*) FILTER (WHERE content_type = 'workbook')::int`.as(
        "workbookCount",
      ),
      policyCount:
        sql<number>`count(*) FILTER (WHERE content_type IN ('policy', 'procedure', 'standard', 'guideline'))::int`.as(
          "policyCount",
        ),
      assessmentCount: sql<number>`count(*) FILTER (WHERE content_type = 'assessment')::int`.as(
        "assessmentCount",
      ),
      checklistCount: sql<number>`count(*) FILTER (WHERE content_type = 'checklist')::int`.as(
        "checklistCount",
      ),
      workflowCount: sql<number>`count(*) FILTER (WHERE content_type = 'workflow')::int`.as(
        "workflowCount",
      ),
    })
    .from(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.orgProfileId, orgProfileId))
    .groupBy(blockchainComplianceContent.featureArea);

  return results;
}

export async function getContentByType(
  orgProfileId: string,
  contentType: string,
): Promise<BlockchainComplianceContent[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select()
    .from(blockchainComplianceContent)
    .where(
      and(
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
        eq(blockchainComplianceContent.contentType, contentType as any),
      ),
    )
    .orderBy(desc(blockchainComplianceContent.createdAt));
}

export async function createBlockchainComplianceContent(
  orgProfileId: string,
  data: InsertBlockchainComplianceContent,
): Promise<BlockchainComplianceContent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const orgIdInt = parseInt(orgProfileId);
  const organizationId = isNaN(orgIdInt) ? 0 : orgIdInt;
  const [content] = await db
    .insert(blockchainComplianceContent)
    .values({ ...data, organizationId })
    .returning();
  return content;
}

export async function updateBlockchainComplianceContent(
  id: number,
  orgProfileId: string,
  data: Partial<BlockchainComplianceContent>,
): Promise<BlockchainComplianceContent | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(blockchainComplianceContent)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(blockchainComplianceContent.id, id),
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return updated;
}

export async function deleteBlockchainComplianceContent(
  id: number,
  orgProfileId: string,
): Promise<boolean> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify ownership
  const [existing] = await db
    .select()
    .from(blockchainComplianceContent)
    .where(
      and(
        eq(blockchainComplianceContent.id, id),
        eq(blockchainComplianceContent.orgProfileId, orgProfileId),
      ),
    );
  if (!existing) return false;

  await db.delete(complianceChecklistItems).where(eq(complianceChecklistItems.contentId, id));
  await db.delete(complianceWorkbookProgress).where(eq(complianceWorkbookProgress.contentId, id));
  const result = await db
    .delete(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.id, id))
    .returning();
  return result.length > 0;
}

export async function getByokClientKey(
  id: number,
  orgProfileId: string,
): Promise<ByokClientKey | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .select()
    .from(byokClientKeys)
    .where(and(eq(byokClientKeys.id, id), eq(byokClientKeys.orgProfileId, orgProfileId)));
  return key;
}

export async function getByokClientKeyByArn(
  keyArn: string,
  orgProfileId: string,
): Promise<ByokClientKey | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .select()
    .from(byokClientKeys)
    .where(and(eq(byokClientKeys.keyArn, keyArn), eq(byokClientKeys.orgProfileId, orgProfileId)));
  return key;
}

export async function getByokClientKeysByOrganization(
  orgProfileId?: string,
): Promise<ByokClientKey[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select()
    .from(byokClientKeys)
    .where(eq(byokClientKeys.orgProfileId, resolvedOrgId))
    .orderBy(desc(byokClientKeys.registeredAt));
}

export async function getActiveByokKey(orgProfileId: string): Promise<ByokClientKey | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .select()
    .from(byokClientKeys)
    .where(and(eq(byokClientKeys.orgProfileId, orgProfileId), eq(byokClientKeys.status, "active")));
  return key;
}

export async function createByokClientKey(
  orgProfileId: string,
  data: InsertByokClientKey,
): Promise<ByokClientKey> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .insert(byokClientKeys)
    .values({ ...data, orgProfileId })
    .returning();

  if (key) {
    // [Neural Bridge] New BYOK key triggers a "Sovereign Bridge" signal
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: key.orgProfileId || "default",
        sourceControlId: "NIST-SC-12", // Sovereign Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "BYOK_KEY_CREATED",
          keyArn: key.keyArn,
          status: key.status,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit BYOK signal:", err));
  }

  return key;
}

export async function updateByokClientKey(
  id: number,
  orgProfileId: string,
  data: Partial<ByokClientKey>,
): Promise<ByokClientKey | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .update(byokClientKeys)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(byokClientKeys.id, id), eq(byokClientKeys.orgProfileId, orgProfileId)))
    .returning();

  if (key) {
    // [Neural Bridge] Key rotation triggers a "Sovereign Bridge" signal
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: key.orgProfileId || "default",
        sourceControlId: "NIST-SC-12",
        sourceJurisdiction: "Global",
        payload: {
          type: "BYOK_KEY_ROTATED",
          keyArn: key.keyArn,
          status: key.status,
        },
        severity: "medium",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit BYOK update signal:", err));
  }

  return key;
}

export async function getByokHandshakeEvents(
  keyId: number,
  orgProfileId: string,
): Promise<ByokHandshakeEvent[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select({
      id: byokHandshakeEvents.id,
      keyId: byokHandshakeEvents.keyId,
      performedAt: byokHandshakeEvents.performedAt,
      status: byokHandshakeEvents.status,
      errorMessage: byokHandshakeEvents.errorMessage,
      requestMetadata: byokHandshakeEvents.requestMetadata,
      responseMetadata: byokHandshakeEvents.responseMetadata,
    })
    .from(byokHandshakeEvents)
    .innerJoin(byokClientKeys, eq(byokHandshakeEvents.keyId, byokClientKeys.id))
    .where(and(eq(byokHandshakeEvents.keyId, keyId), eq(byokClientKeys.orgProfileId, orgProfileId)))
    .orderBy(desc(byokHandshakeEvents.performedAt));
}

export async function createByokHandshakeEvent(
  orgProfileId: string,
  data: InsertByokHandshakeEvent,
): Promise<ByokHandshakeEvent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // verify keyId belongs to org
  const [key] = await db
    .select()
    .from(byokClientKeys)
    .where(and(eq(byokClientKeys.id, data.keyId), eq(byokClientKeys.orgProfileId, orgProfileId)));
  if (!key) throw new Error("Invalid keyId or cross-tenant access denied");

  const [event] = await db.insert(byokHandshakeEvents).values(data).returning();
  return event;
}

export async function getSovereignReport(
  id: number,
  orgProfileId: string,
): Promise<SovereignReport | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(sovereignReports)
    .where(and(eq(sovereignReports.id, id), eq(sovereignReports.orgProfileId, orgProfileId)));
  return report;
}

export async function getSovereignReportsByOrganization(
  orgProfileId?: string,
): Promise<SovereignReport[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select()
    .from(sovereignReports)
    .where(eq(sovereignReports.orgProfileId, resolvedOrgId))
    .orderBy(desc(sovereignReports.createdAt));
}

export async function getSovereignReportsByType(
  reportType: string,
  orgProfileId: string,
): Promise<SovereignReport[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select()
    .from(sovereignReports)
    .where(
      and(
        eq(sovereignReports.reportType, reportType as any),
        eq(sovereignReports.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(sovereignReports.createdAt));
}

export async function createSovereignReport(
  orgProfileId: string,
  data: InsertSovereignReport,
): Promise<SovereignReport> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .insert(sovereignReports)
    .values({ ...data, orgProfileId })
    .returning();

  if (report) {
    // [Neural Bridge] New report triggers a predictive audit readiness signal
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: report.orgProfileId || "default",
        sourceControlId: "ISO-27001-A.12.4", // Immutability Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "SOVEREIGN_REPORT_CREATED",
          reportId: report.id,
          reportType: report.reportType,
        },
        severity: "medium",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Sovereign Report signal:", err));
  }

  return report;
}

export async function updateSovereignReport(
  id: number,
  orgProfileId: string,
  data: Partial<SovereignReport>,
): Promise<SovereignReport | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(sovereignReports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(sovereignReports.id, id), eq(sovereignReports.orgProfileId, orgProfileId)))
    .returning();

  if (updated && updated.status === "validated") {
    // [Neural Bridge] Report validation triggers a trust-boost signal
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: updated.orgProfileId || "default",
        sourceControlId: "ISO-27001-A.12.4",
        sourceJurisdiction: "Global",
        payload: {
          type: "SOVEREIGN_REPORT_VALIDATED",
          reportId: updated.id,
          reportType: updated.reportType,
        },
        severity: "low",
      })
      .catch((err) =>
        logger.error("[NeuralBridge] Failed to emit Sovereign Report update signal:", err),
      );
  }

  return updated;
}

export async function getReportSignature(
  id: number,
  orgProfileId: string,
): Promise<ReportSignature | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [sig] = await db
    .select({
      id: reportSignatures.id,
      reportId: reportSignatures.reportId,
      byokKeyId: reportSignatures.byokKeyId,
      documentHash: reportSignatures.documentHash,
      hashAlgorithm: reportSignatures.hashAlgorithm,
      signatureAlgorithm: reportSignatures.signatureAlgorithm,
      signatureValue: reportSignatures.signatureValue,
      signingKeyArn: reportSignatures.signingKeyArn,
      signedAt: reportSignatures.signedAt,
      signedBy: reportSignatures.signedBy,
      verificationStatus: reportSignatures.verificationStatus,
      lastVerifiedAt: reportSignatures.lastVerifiedAt,
      certificateChain: reportSignatures.certificateChain,
      timestampToken: reportSignatures.timestampToken,
      metadata: reportSignatures.metadata,
    })
    .from(reportSignatures)
    .innerJoin(sovereignReports, eq(reportSignatures.reportId, sovereignReports.id))
    .where(and(eq(reportSignatures.id, id), eq(sovereignReports.orgProfileId, orgProfileId)));
  return sig;
}

export async function getReportSignaturesByReport(
  reportId: number,
  orgProfileId: string,
): Promise<ReportSignature[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify report belongs to org via JOIN
  return await db
    .select({
      id: reportSignatures.id,
      reportId: reportSignatures.reportId,
      byokKeyId: reportSignatures.byokKeyId,
      documentHash: reportSignatures.documentHash,
      hashAlgorithm: reportSignatures.hashAlgorithm,
      signatureAlgorithm: reportSignatures.signatureAlgorithm,
      signatureValue: reportSignatures.signatureValue,
      signingKeyArn: reportSignatures.signingKeyArn,
      signedAt: reportSignatures.signedAt,
      signedBy: reportSignatures.signedBy,
      verificationStatus: reportSignatures.verificationStatus,
      lastVerifiedAt: reportSignatures.lastVerifiedAt,
      certificateChain: reportSignatures.certificateChain,
      timestampToken: reportSignatures.timestampToken,
      metadata: reportSignatures.metadata,
    })
    .from(reportSignatures)
    .innerJoin(sovereignReports, eq(reportSignatures.reportId, sovereignReports.id))
    .where(
      and(eq(reportSignatures.reportId, reportId), eq(sovereignReports.orgProfileId, orgProfileId)),
    )
    .orderBy(desc(reportSignatures.signedAt));
}

export async function createReportSignature(
  orgProfileId: string,
  data: InsertReportSignature,
): Promise<ReportSignature> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // verify reportId belongs to org
  const [report] = await db
    .select()
    .from(sovereignReports)
    .where(
      and(eq(sovereignReports.id, data.reportId), eq(sovereignReports.orgProfileId, orgProfileId)),
    );
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  const [sig] = await db.insert(reportSignatures).values(data).returning();

  if (sig) {
    // [Neural Bridge] New signature triggers "Sovereign Bridge" verification ripple
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: orgProfileId,
        sourceControlId: "NIST-SC-12",
        sourceJurisdiction: "Global",
        payload: {
          type: "REPORT_SIGNATURE_CREATED",
          reportId: sig.reportId,
          algorithm: sig.signatureAlgorithm,
          signedBy: sig.signedBy,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Signature signal:", err));
  }

  return sig;
}

export async function getSovereignReportAuditLog(
  reportId: number,
  orgProfileId: string,
): Promise<SovereignReportAuditLog[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select({
      id: sovereignReportAuditLog.id,
      reportId: sovereignReportAuditLog.reportId,
      action: sovereignReportAuditLog.action,
      performedBy: sovereignReportAuditLog.performedBy,
      timestamp: sovereignReportAuditLog.timestamp,
      details: sovereignReportAuditLog.details,
      metadata: sovereignReportAuditLog.metadata,
    })
    .from(sovereignReportAuditLog)
    .innerJoin(sovereignReports, eq(sovereignReportAuditLog.reportId, sovereignReports.id))
    .where(
      and(
        eq(sovereignReportAuditLog.reportId, reportId),
        eq(sovereignReports.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(sovereignReportAuditLog.timestamp));
}

export async function createSovereignReportAuditLog(
  orgProfileId: string,
  data: InsertSovereignReportAuditLog,
): Promise<SovereignReportAuditLog> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // verify report belongs to org
  const [report] = await db
    .select()
    .from(sovereignReports)
    .where(
      and(eq(sovereignReports.id, data.reportId), eq(sovereignReports.orgProfileId, orgProfileId)),
    );
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  const [log] = await db.insert(sovereignReportAuditLog).values(data).returning();
  return log;
}

export async function getEsmaTaxonomyMappings(
  organizationId?: string,
): Promise<EsmaTaxonomyMapping[]> {
  const resolvedOrgId = organizationId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(esmaTaxonomyMappings)
    .where(eq(esmaTaxonomyMappings.organizationId, resolvedOrgId));
}

export async function getEsmaTaxonomyMapping(
  id: number,
  organizationId: string,
): Promise<EsmaTaxonomyMapping | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [mapping] = await db
    .select()
    .from(esmaTaxonomyMappings)
    .where(
      and(eq(esmaTaxonomyMappings.id, id), eq(esmaTaxonomyMappings.organizationId, organizationId)),
    );
  return mapping;
}

export async function createEsmaTaxonomyMapping(
  organizationId: string,
  data: InsertEsmaTaxonomyMapping,
): Promise<EsmaTaxonomyMapping> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [mapping] = await db
    .insert(esmaTaxonomyMappings)
    .values({ ...data, organizationId })
    .returning();
  return mapping;
}

export async function updateEsmaTaxonomyMapping(
  id: number,
  organizationId: string,
  data: Partial<EsmaTaxonomyMapping>,
): Promise<EsmaTaxonomyMapping | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(esmaTaxonomyMappings)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(esmaTaxonomyMappings.id, id), eq(esmaTaxonomyMappings.organizationId, organizationId)),
    )
    .returning();
  return updated;
}

export async function getCalculationLinkbaseRules(
  reportType?: string,
): Promise<CalculationLinkbaseRule[]> {
  if (reportType) {
    return await db
      .select()
      .from(calculationLinkbaseRules)
      .where(sql`${reportType} = ANY(${calculationLinkbaseRules.reportTypes})`);
  }
  return await db.select().from(calculationLinkbaseRules);
}

export async function getCalculationLinkbaseRule(
  id: number,
): Promise<CalculationLinkbaseRule | undefined> {
  const [rule] = await db
    .select()
    .from(calculationLinkbaseRules)
    .where(eq(calculationLinkbaseRules.id, id));
  return rule;
}

export async function createCalculationLinkbaseRule(
  data: InsertCalculationLinkbaseRule,
): Promise<CalculationLinkbaseRule> {
  const [rule] = await db.insert(calculationLinkbaseRules).values(data).returning();
  return rule;
}

export async function getBlockchainConnections(
  orgProfileId?: string,
): Promise<BlockchainCustomerConnection[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select()
    .from(blockchainCustomerConnections)
    .where(eq(blockchainCustomerConnections.orgProfileId, resolvedOrgId))
    .orderBy(desc(blockchainCustomerConnections.createdAt));
}

export async function getBlockchainConnectionById(
  id: string,
  orgProfileId: string,
): Promise<BlockchainCustomerConnection | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const result = await db
    .select()
    .from(blockchainCustomerConnections)
    .where(
      and(
        eq(blockchainCustomerConnections.id, id),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    );
  return result[0];
}

export async function createBlockchainConnection(
  orgProfileId: string,
  data: InsertBlockchainCustomerConnection,
): Promise<BlockchainCustomerConnection> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const result = await db
    .insert(blockchainCustomerConnections)
    .values({ ...data, orgProfileId })
    .returning();
  return result[0];
}

export async function updateBlockchainConnection(
  id: string,
  orgProfileId: string,
  data: Partial<InsertBlockchainCustomerConnection>,
): Promise<BlockchainCustomerConnection | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const result = await db
    .update(blockchainCustomerConnections)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(blockchainCustomerConnections.id, id),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return result[0];
}

export async function deleteBlockchainConnection(
  id: string,
  orgProfileId: string,
): Promise<boolean> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const result = await db
    .delete(blockchainCustomerConnections)
    .where(
      and(
        eq(blockchainCustomerConnections.id, id),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return result.length > 0;
}

export async function getBlockchainConnectionEvents(
  connectionId: string,
  orgProfileId: string,
): Promise<BlockchainConnectionEvent[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify connection belongs to org via JOIN for defense-in-depth
  return await db
    .select({
      id: blockchainConnectionEvents.id,
      connectionId: blockchainConnectionEvents.connectionId,
      eventType: blockchainConnectionEvents.eventType,
      eventData: blockchainConnectionEvents.eventData,
      processedAt: blockchainConnectionEvents.processedAt,
      processingStatus: blockchainConnectionEvents.processingStatus,
      complianceResult: blockchainConnectionEvents.complianceResult,
      createdAt: blockchainConnectionEvents.createdAt,
    })
    .from(blockchainConnectionEvents)
    .innerJoin(
      blockchainCustomerConnections,
      eq(blockchainConnectionEvents.connectionId, blockchainCustomerConnections.id),
    )
    .where(
      and(
        eq(blockchainConnectionEvents.connectionId, connectionId),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(blockchainConnectionEvents.createdAt));
}

export async function createBlockchainConnectionEvent(
  orgProfileId: string,
  data: InsertBlockchainConnectionEvent,
): Promise<BlockchainConnectionEvent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // verify connection belongs to org
  const [conn] = await db
    .select()
    .from(blockchainCustomerConnections)
    .where(
      and(
        eq(blockchainCustomerConnections.id, data.connectionId),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    );
  if (!conn) throw new Error("Invalid connectionId or cross-tenant access denied");

  const result = await db.insert(blockchainConnectionEvents).values(data).returning();
  return result[0];
}

export async function getBlockchainConnectionAuditLog(
  connectionId: string,
  orgProfileId: string,
): Promise<BlockchainConnectionAuditLog[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify connection belongs to org via JOIN for defense-in-depth
  return await db
    .select({
      id: blockchainConnectionAuditLog.id,
      connectionId: blockchainConnectionAuditLog.connectionId,
      action: blockchainConnectionAuditLog.action,
      performedBy: blockchainConnectionAuditLog.performedBy,
      previousState: blockchainConnectionAuditLog.previousState,
      newState: blockchainConnectionAuditLog.newState,
      details: blockchainConnectionAuditLog.details,
      ipAddress: blockchainConnectionAuditLog.ipAddress,
      createdAt: blockchainConnectionAuditLog.createdAt,
    })
    .from(blockchainConnectionAuditLog)
    .innerJoin(
      blockchainCustomerConnections,
      eq(blockchainConnectionAuditLog.connectionId, blockchainCustomerConnections.id),
    )
    .where(
      and(
        eq(blockchainConnectionAuditLog.connectionId, connectionId),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(blockchainConnectionAuditLog.createdAt));
}

export async function createBlockchainConnectionAuditEntry(
  orgProfileId: string,
  data: InsertBlockchainConnectionAuditLog,
): Promise<BlockchainConnectionAuditLog> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify connection belongs to org
  const [conn] = await db
    .select()
    .from(blockchainCustomerConnections)
    .where(
      and(
        eq(blockchainCustomerConnections.id, data.connectionId),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      ),
    );
  if (!conn) throw new Error("Invalid connectionId or cross-tenant access denied");

  const result = await db.insert(blockchainConnectionAuditLog).values(data).returning();
  return result[0];
}

export async function getMicaDoraIncidents(
  orgProfileId?: string,
  filters?: { phase?: string; classification?: string; priority?: string },
): Promise<MicaDoraIncident[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const query = db.select().from(micaDoraIncidents);
  const conditions: any[] = [eq(micaDoraIncidents.orgProfileId, resolvedOrgId)];

  if (filters?.phase) {
    conditions.push(eq(micaDoraIncidents.currentPhase, filters.phase as any));
  }
  if (filters?.classification) {
    conditions.push(eq(micaDoraIncidents.doraClassification, filters.classification as any));
  }
  if (filters?.priority) {
    conditions.push(eq(micaDoraIncidents.priority, filters.priority as any));
  }

  return await db
    .select()
    .from(micaDoraIncidents)
    .where(and(...conditions))
    .orderBy(desc(micaDoraIncidents.createdAt));
}

export async function getMicaDoraIncident(
  id: string,
  orgProfileId: string,
): Promise<MicaDoraIncident | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [
    eq(micaDoraIncidents.id, id),
    eq(micaDoraIncidents.orgProfileId, orgProfileId),
  ];
  const [incident] = await db
    .select()
    .from(micaDoraIncidents)
    .where(and(...conditions));
  return incident;
}

export async function createMicaDoraIncident(
  orgProfileId: string,
  data: InsertMicaDoraIncident,
): Promise<MicaDoraIncident> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [incident] = await db
    .insert(micaDoraIncidents)
    .values({ ...data, orgProfileId })
    .returning();
  return incident;
}

export async function updateMicaDoraIncident(
  id: string,
  orgProfileId: string,
  data: Partial<MicaDoraIncident>,
): Promise<MicaDoraIncident | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [
    eq(micaDoraIncidents.id, id),
    eq(micaDoraIncidents.orgProfileId, orgProfileId),
  ];

  const [updated] = await db
    .update(micaDoraIncidents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(...conditions))
    .returning();
  return updated;
}

export async function deleteMicaDoraIncident(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [
    eq(micaDoraIncidents.id, id),
    eq(micaDoraIncidents.orgProfileId, orgProfileId),
  ];
  await db.delete(micaDoraIncidents).where(and(...conditions));
}

export async function getNcaNotifications(
  orgProfileId?: string,
  filters?: { incidentId?: string; status?: string },
): Promise<NcaNotification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions: any[] = [eq(ncaNotifications.orgProfileId, resolvedOrgId)];

  if (filters?.incidentId) {
    conditions.push(eq(ncaNotifications.incidentId, filters.incidentId));
  }
  if (filters?.status) {
    conditions.push(eq(ncaNotifications.status, filters.status as any));
  }

  return await db
    .select()
    .from(ncaNotifications)
    .where(and(...conditions))
    .orderBy(desc(ncaNotifications.createdAt));
}

export async function getNcaNotification(
  id: string,
  orgProfileId: string,
): Promise<NcaNotification | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(ncaNotifications.id, id), eq(ncaNotifications.orgProfileId, orgProfileId)];
  const [notification] = await db
    .select()
    .from(ncaNotifications)
    .where(and(...conditions));
  return notification;
}

export async function createNcaNotification(
  orgProfileId: string,
  data: InsertNcaNotification,
): Promise<NcaNotification> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [notification] = await db
    .insert(ncaNotifications)
    .values({ ...data, orgProfileId })
    .returning();
  return notification;
}

export async function updateNcaNotification(
  id: string,
  orgProfileId: string,
  data: Partial<NcaNotification>,
): Promise<NcaNotification | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(ncaNotifications.id, id), eq(ncaNotifications.orgProfileId, orgProfileId)];
  const [updated] = await db
    .update(ncaNotifications)
    .set({ ...data, updatedAt: new Date() })
    .where(and(...conditions))
    .returning();
  return updated;
}

export async function getIncidentEvidence(
  incidentId: string,
  orgProfileId: string,
): Promise<IncidentEvidence[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify incident belongs to org via JOIN for defense-in-depth
  return await db
    .select({
      id: incidentEvidence.id,
      incidentId: incidentEvidence.incidentId,
      title: incidentEvidence.title,
      description: incidentEvidence.description,
      evidenceType: incidentEvidence.evidenceType,
      fileUrl: incidentEvidence.fileUrl,
      fileHash: incidentEvidence.fileHash,
      fileSizeBytes: incidentEvidence.fileSizeBytes,
      mimeType: incidentEvidence.mimeType,
      content: incidentEvidence.content,
      collectedAt: incidentEvidence.collectedAt,
      collectedBy: incidentEvidence.collectedBy,
      sourceSystem: incidentEvidence.sourceSystem,
      preservationMethod: incidentEvidence.preservationMethod,
      transactionHash: incidentEvidence.transactionHash,
      blockNumber: incidentEvidence.blockNumber,
      chainId: incidentEvidence.chainId,
      contractAddress: incidentEvidence.contractAddress,
      isVerified: incidentEvidence.isVerified,
      verifiedBy: incidentEvidence.verifiedBy,
      verifiedAt: incidentEvidence.verifiedAt,
      source: incidentEvidence.source,
      integrationId: incidentEvidence.integrationId,
      captureMetadata: incidentEvidence.captureMetadata,
      metadata: incidentEvidence.metadata,
      createdAt: incidentEvidence.createdAt,
    })
    .from(incidentEvidence)
    .innerJoin(micaDoraIncidents, eq(incidentEvidence.incidentId, micaDoraIncidents.id))
    .where(
      and(
        eq(incidentEvidence.incidentId, incidentId),
        eq(micaDoraIncidents.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(incidentEvidence.createdAt));
}

export async function getIncidentEvidenceItem(
  id: string,
  orgProfileId: string,
): Promise<IncidentEvidence | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [evidence] = await db
    .select({
      id: incidentEvidence.id,
      incidentId: incidentEvidence.incidentId,
      title: incidentEvidence.title,
      description: incidentEvidence.description,
      evidenceType: incidentEvidence.evidenceType,
      fileUrl: incidentEvidence.fileUrl,
      fileHash: incidentEvidence.fileHash,
      fileSizeBytes: incidentEvidence.fileSizeBytes,
      mimeType: incidentEvidence.mimeType,
      content: incidentEvidence.content,
      collectedAt: incidentEvidence.collectedAt,
      collectedBy: incidentEvidence.collectedBy,
      sourceSystem: incidentEvidence.sourceSystem,
      preservationMethod: incidentEvidence.preservationMethod,
      transactionHash: incidentEvidence.transactionHash,
      blockNumber: incidentEvidence.blockNumber,
      chainId: incidentEvidence.chainId,
      contractAddress: incidentEvidence.contractAddress,
      isVerified: incidentEvidence.isVerified,
      verifiedBy: incidentEvidence.verifiedBy,
      verifiedAt: incidentEvidence.verifiedAt,
      source: incidentEvidence.source,
      integrationId: incidentEvidence.integrationId,
      captureMetadata: incidentEvidence.captureMetadata,
      metadata: incidentEvidence.metadata,
      createdAt: incidentEvidence.createdAt,
    })
    .from(incidentEvidence)
    .innerJoin(micaDoraIncidents, eq(incidentEvidence.incidentId, micaDoraIncidents.id))
    .where(and(eq(incidentEvidence.id, id), eq(micaDoraIncidents.orgProfileId, orgProfileId)));
  return evidence;
}

export async function createIncidentEvidence(
  orgProfileId: string,
  data: InsertIncidentEvidence,
): Promise<IncidentEvidence> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // verify incident belongs to org
  const [incident] = await db
    .select()
    .from(micaDoraIncidents)
    .where(
      and(
        eq(micaDoraIncidents.id, data.incidentId),
        eq(micaDoraIncidents.orgProfileId, orgProfileId),
      ),
    );
  if (!incident) throw new Error("Invalid incidentId or cross-tenant access denied");

  const [evidence] = await db.insert(incidentEvidence).values(data).returning();
  return evidence;
}

export async function updateIncidentEvidence(
  id: string,
  orgProfileId: string,
  data: Partial<IncidentEvidence>,
): Promise<IncidentEvidence | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Check ownership first for update
  const existing = await getIncidentEvidenceItem(id, orgProfileId);
  if (!existing) return undefined;

  const [updated] = await db
    .update(incidentEvidence)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(incidentEvidence.id, id))
    .returning();
  return updated;
}

export async function getIncidentTimeline(
  incidentId: string,
  orgProfileId: string,
): Promise<IncidentTimeline[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify incident belongs to org via JOIN for defense-in-depth
  return await db
    .select({
      id: incidentTimeline.id,
      incidentId: incidentTimeline.incidentId,
      timestamp: incidentTimeline.timestamp,
      phase: incidentTimeline.phase,
      action: incidentTimeline.action,
      description: incidentTimeline.description,
      actorId: incidentTimeline.actorId,
      actorRole: incidentTimeline.actorRole,
      isAutomated: incidentTimeline.isAutomated,
      evidenceIds: incidentTimeline.evidenceIds,
      metadata: incidentTimeline.metadata,
    })
    .from(incidentTimeline)
    .innerJoin(micaDoraIncidents, eq(incidentTimeline.incidentId, micaDoraIncidents.id))
    .where(
      and(
        eq(incidentTimeline.incidentId, incidentId),
        eq(micaDoraIncidents.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(incidentTimeline.timestamp));
}

export async function createIncidentTimelineEntry(
  orgProfileId: string,
  data: InsertIncidentTimeline,
): Promise<IncidentTimeline> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // verify incident belongs to org
  const [incident] = await db
    .select()
    .from(micaDoraIncidents)
    .where(
      and(
        eq(micaDoraIncidents.id, data.incidentId),
        eq(micaDoraIncidents.orgProfileId, orgProfileId),
      ),
    );
  if (!incident) throw new Error("Invalid incidentId or cross-tenant access denied");

  const [entry] = await db.insert(incidentTimeline).values(data).returning();
  return entry;
}

export async function getMicaDoraDashboardStats(orgProfileId?: string): Promise<{
  totalIncidents: number;
  byClassification: { classification: string; count: number }[];
  pendingNcaNotifications: number;
  slaBreaches: number;
  incidentsByPhase: { phase: string; count: number }[];
}> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Get all incidents (filtered by org)
  const incidents = await getMicaDoraIncidents(resolvedOrgId);
  const notifications = await getNcaNotifications(resolvedOrgId);

  // Total incidents
  const totalIncidents = incidents.length;

  // By classification
  const classificationCounts = incidents.reduce(
    (acc, inc) => {
      const classification = inc.classification || "unknown";
      acc[classification] = (acc[classification] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const byClassification = Object.entries(classificationCounts).map(([classification, count]) => ({
    classification,
    count,
  }));

  // Pending NCA notifications (draft or pending_review status)
  const pendingNcaNotifications = notifications.filter(
    (n) => n.status === "draft" || n.status === "pending_review",
  ).length;

  // SLA breaches (incidents where ncaNotificationDue has passed and no submitted notification)
  const now = new Date();
  const slaBreaches = incidents.filter((inc) => {
    if (!inc.ncaNotificationDue) return false;
    const dueDate = new Date(inc.ncaNotificationDue);
    if (dueDate > now) return false;
    // Check if there's a submitted notification for this incident
    const hasSubmitted = notifications.some(
      (n) => n.incidentId === inc.id && (n.status === "submitted" || n.status === "acknowledged"),
    );
    return !hasSubmitted;
  }).length;

  // By phase
  const phaseCounts = incidents.reduce(
    (acc, inc) => {
      const phase = inc.responsePhase || "unknown";
      acc[phase] = (acc[phase] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const incidentsByPhase = Object.entries(phaseCounts).map(([phase, count]) => ({
    phase,
    count,
  }));

  return {
    totalIncidents,
    byClassification,
    pendingNcaNotifications,
    slaBreaches,
    incidentsByPhase,
  };
}
