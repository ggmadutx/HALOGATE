import { db } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { crossPortalEventService } from "../services/crossPortalEventService";
import { logger } from "../logger";
import {
  biometricConsents,
  controlAssessments,
  controlEvidence,
  cookieCategories,
  cookieConsents,
  dataDiscoveryFindings,
  dataDiscoveryRemediations,
  dataDiscoveryScans,
  dataFlowConnections,
  dataInventory,
  dataLabels,
  dataProcessingAgreements,
  dataProtectionImpactAssessments,
  dataSources,
  dsarRequests,
  dsarResponseTemplates,
  encryptionKeys,
  implementationMilestones,
  orgProfiles,
  permissionAudits,
  piiLeakScans,
  privacyArchitecture,
  privacyControls,
  privacyDesignApprovals,
  privacyDesignChecklists,
  privacyDesignProjectChecks,
  privacyDesignProjects,
  privacyImpactAssessments,
  privacyLinterScans,
  privacyPortalConfig,
  privacyRiskRegister,
  publicDsarRequests,
  redactionLogs,
  redactionProfiles,
  redactionRules,
  regulatoryDocuments,
  ropaRecords,
  transferImpactAssessments,
  type BiometricConsent,
  type ControlAssessment,
  type ControlEvidence,
  type CookieCategory,
  type CookieConsent,
  type DataDiscoveryFinding,
  type DataDiscoveryRemediation,
  type DataDiscoveryScan,
  type DataFlowConnection,
  type DataInventoryItem,
  type DataLabel,
  type DataProcessingAgreement,
  type DataProtectionImpactAssessment,
  type DataSource,
  type DsarRequest,
  type DsarResponseTemplate,
  type EncryptionKey,
  type ImplementationMilestone,
  type InsertBiometricConsent,
  type InsertControlAssessment,
  type InsertControlEvidence,
  type InsertCookieCategory,
  type InsertCookieConsent,
  type InsertDataDiscoveryFinding,
  type InsertDataDiscoveryRemediation,
  type InsertDataDiscoveryScan,
  type InsertDataFlowConnection,
  type InsertDataInventoryItem,
  type InsertDataLabel,
  type InsertDataProcessingAgreement,
  type InsertDataProtectionImpactAssessment,
  type InsertDataSource,
  type InsertDsarRequest,
  type InsertDsarResponseTemplate,
  type InsertEncryptionKey,
  type InsertImplementationMilestone,
  type InsertPermissionAudit,
  type InsertPiiLeakScan,
  type InsertPrivacyArchitecture,
  type InsertPrivacyControl,
  type InsertPrivacyDesignApproval,
  type InsertPrivacyDesignChecklist,
  type InsertPrivacyDesignProject,
  type InsertPrivacyDesignProjectCheck,
  type InsertPrivacyImpactAssessment,
  type InsertPrivacyLinterScan,
  type InsertPrivacyPortalConfig,
  type InsertPrivacyRiskRegisterEntry,
  type InsertPublicDsarRequest,
  type InsertRedactionLog,
  type InsertRedactionProfile,
  type InsertRedactionRule,
  type InsertRegulatoryDocument,
  type InsertRopaRecord,
  type InsertTransferImpactAssessment,
  type PermissionAudit,
  type PiiLeakScan,
  type PrivacyArchitecture,
  type PrivacyControl,
  type PrivacyDesignApproval,
  type PrivacyDesignChecklist,
  type PrivacyDesignProject,
  type PrivacyDesignProjectCheck,
  type PrivacyImpactAssessment,
  type PrivacyLinterScan,
  type PrivacyPortalConfig,
  type PrivacyRiskRegisterEntry,
  type PublicDsarRequest,
  type RedactionLog,
  type RedactionProfile,
  type RedactionRule,
  type RegulatoryDocument,
  type RopaRecord,
  type TransferImpactAssessment,
} from "@shared/schema";

export async function getDsarRequests(orgProfileId?: string): Promise<DsarRequest[]> {
  if (!orgProfileId || orgProfileId === 'platform') {
    return db.select().from(dsarRequests)
      .orderBy(desc(dsarRequests.createdAt));
  }
  return db.select().from(dsarRequests)
    .where(eq(dsarRequests.orgProfileId, orgProfileId))
    .orderBy(desc(dsarRequests.createdAt));
}

export async function getDsarRequest(id: string, orgProfileId?: string): Promise<DsarRequest | undefined> {
  const whereClause = orgProfileId && orgProfileId !== 'platform'
    ? and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, orgProfileId))
    : eq(dsarRequests.id, id);

  const [dsar] = await db.select().from(dsarRequests).where(whereClause);
  return dsar;
}

export async function createDsarRequest(orgProfileId: string, dsar: InsertDsarRequest & { ticketNumber: string }): Promise<DsarRequest> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dsarRequests).values({ ...dsar, orgProfileId }).returning();

  if (created) {
    // [Neural Bridge] A new DSAR triggers a cross-border signal to verify data lineage
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId,
      sourceControlId: "GDPR-ART-15", // Rights Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "DSAR_SUBMITTED",
        ticketNumber: created.ticketNumber,
        requesterType: created.type
      },
      severity: "medium"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit DSAR signal:", err));
  }

  return created;
}

export async function updateDsarRequest(id: string, orgProfileId: string, data: Partial<DsarRequest>): Promise<DsarRequest | undefined> {
  const [updated] = await db.update(dsarRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, orgProfileId)))
    .returning();
  
  if (updated) {
    if (data.status === 'completed') {
      emitPlatformEvent(PLATFORM_EVENTS.DSAR_COMPLETED, updated.orgProfileId || 'default', {
        id: updated.id,
        ticketNumber: updated.ticketNumber,
        type: updated.type,
        requesterEmail: updated.requesterEmail,
        status: 'completed',
      });
    }

    // [Neural Bridge] Update signal for Rights Management
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "GDPR-ART-15",
      sourceJurisdiction: "Global",
      payload: { 
        type: "DSAR_UPDATED",
        id: updated.id,
        status: updated.status,
        slaDeadline: updated.deadlineDate
      },
      severity: updated.status === "at_risk" ? "high" : "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit DSAR update signal:", err));
  }
  
  return updated;
}

export async function getDsarResponseTemplates(orgProfileId: string): Promise<DsarResponseTemplate[]> {
  return db.select().from(dsarResponseTemplates)
    .where(eq(dsarResponseTemplates.orgProfileId, orgProfileId))
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDsarResponseTemplate(id: string, orgProfileId: string): Promise<DsarResponseTemplate | undefined> {
  const [template] = await db.select().from(dsarResponseTemplates).where(and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)));
  return template;
}

export async function getDsarResponseTemplatesByType(type: string, orgProfileId: string): Promise<DsarResponseTemplate[]> {
  return db.select().from(dsarResponseTemplates)
    .where(and(
      eq(dsarResponseTemplates.type, type as any),
      eq(dsarResponseTemplates.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDefaultDsarResponseTemplate(type: string, orgProfileId: string): Promise<DsarResponseTemplate | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [template] = await db.select().from(dsarResponseTemplates)
    .where(and(
      eq(dsarResponseTemplates.type, type as any), 
      eq(dsarResponseTemplates.isDefault, true),
      eq(dsarResponseTemplates.orgProfileId, orgProfileId)
    ));
  return template;
}

export async function createDsarResponseTemplate(orgProfileId: string, template: InsertDsarResponseTemplate): Promise<DsarResponseTemplate> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dsarResponseTemplates).values({ ...template, orgProfileId }).returning();
  return created;
}

export async function updateDsarResponseTemplate(id: string, orgProfileId: string, data: Partial<DsarResponseTemplate>): Promise<DsarResponseTemplate | undefined> {
  const [updated] = await db.update(dsarResponseTemplates)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteDsarResponseTemplate(id: string, orgProfileId: string): Promise<void> {
  await db.delete(dsarResponseTemplates).where(and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)));
}

export async function getDataInventory(orgProfileId: string): Promise<DataInventoryItem[]> {
  return db.select().from(dataInventory)
    .where(eq(dataInventory.orgProfileId, orgProfileId))
    .orderBy(dataInventory.category);
}

export async function getDataInventoryItem(id: string, orgProfileId: string): Promise<DataInventoryItem | undefined> {
  const [item] = await db.select().from(dataInventory).where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
  return item;
}

export async function createDataInventoryItem(orgProfileId: string, item: InsertDataInventoryItem): Promise<DataInventoryItem> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataInventory).values({ ...item, orgProfileId }).returning();

  if (created) {
    // [Neural Bridge] New discovery item triggers a "Discovery Bridge" signal for Shadow Auditing
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId,
      sourceControlId: "NIST-CP-9", // Discovery Bridge
      sourceJurisdiction: "Global",
      payload: {
        type: "DATA_DISCOVERY_COMPLETED",
        itemId: created.id,
        category: created.category,
        sensitivity: created.sensitivityLevel
      },
      severity: created.sensitivityLevel === "high" ? "high" : "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Inventory signal:", err));
  }

  return created;
}

export async function updateDataInventoryItem(id: string, orgProfileId: string, data: Partial<DataInventoryItem>): Promise<DataInventoryItem | undefined> {
  const [updated] = await db.update(dataInventory)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)))
    .returning();

  if (updated) {
    // [Neural Bridge] Update signal for Discovery Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "NIST-CP-9",
      sourceJurisdiction: "Global",
      payload: {
        type: "DATA_INVENTORY_UPDATED",
        itemId: updated.id,
        category: updated.category,
        sensitivity: updated.sensitivityLevel
      },
      severity: updated.sensitivityLevel === "high" ? "high" : "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Inventory update signal:", err));

    // [Neural Bridge] Detect Data Residency mutation for the Sovereignty Bridge
    if (data.residency || data.storageLocation) {
      crossPortalEventService.emitCrossBorderSignal({
        orgProfileId: updated.orgProfileId || "default",
        sourceControlId: "NDPA-ART-41", // Sovereignty Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "DATA_RESIDENCY_MUTATED",
          itemId: updated.id,
          previousResidency: (updated as any)._previousResidency || "unknown",
          newResidency: updated.residency
        },
        severity: "critical"
      }).catch(err => logger.error("[NeuralBridge] Failed to emit Residency Mutation signal:", err));
    }
  }

  return updated;
}

export async function deleteDataInventoryItem(id: string, orgProfileId: string): Promise<void> {
  await db.delete(dataInventory).where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
}

export async function getEncryptionKeys(orgProfileId: string): Promise<EncryptionKey[]> {
  return db.select().from(encryptionKeys)
    .where(eq(encryptionKeys.orgProfileId, orgProfileId))
    .orderBy(desc(encryptionKeys.createdAt));
}

export async function getEncryptionKey(id: string, orgProfileId: string): Promise<EncryptionKey | undefined> {
  const [key] = await db.select().from(encryptionKeys).where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.orgProfileId, orgProfileId)));
  return key;
}

export async function createEncryptionKey(orgProfileId: string, key: InsertEncryptionKey): Promise<EncryptionKey> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(encryptionKeys).values({ ...key, orgProfileId }).returning();
  return created;
}

export async function deleteEncryptionKey(id: string, orgProfileId: string): Promise<void> {
  await db.update(encryptionKeys)
    .set({ isActive: false, deletedAt: new Date() })
    .where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.orgProfileId, orgProfileId)));
}

export async function getBiometricConsents(orgProfileId: string): Promise<BiometricConsent[]> {
  return db.select().from(biometricConsents)
    .where(eq(biometricConsents.orgProfileId, orgProfileId))
    .orderBy(desc(biometricConsents.createdAt));
}

export async function getBiometricConsentByEmail(email: string, orgProfileId: string): Promise<BiometricConsent | undefined> {
  const [consent] = await db.select().from(biometricConsents)
    .where(and(
      eq(biometricConsents.email, email),
      eq(biometricConsents.orgProfileId, orgProfileId)
    ));
  return consent;
}

export async function createBiometricConsent(orgProfileId: string, consent: InsertBiometricConsent): Promise<BiometricConsent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(biometricConsents).values({ ...consent, orgProfileId }).returning();

  if (created) {
    // [Neural Bridge] New biometric consent affects privacy assurance (GDPR Art 7)
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId,
      sourceControlId: "GDPR-ART-7", // Consent Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "CONSENT_GRANTED", 
        consentType: "biometric",
        email: created.email
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Biometric Consent signal:", err));
  }

  return created;
}

export async function updateBiometricConsent(id: string, orgProfileId: string, data: Partial<BiometricConsent>): Promise<BiometricConsent | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  const [updated] = await db.update(biometricConsents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(biometricConsents.id, id), eq(biometricConsents.orgProfileId, orgProfileId)))
    .returning();

  if (updated && data.status === 'withdrawn') {
    // [Neural Bridge] Consent withdrawal triggers a predictive legal basis gap
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "GDPR-ART-7",
      sourceJurisdiction: "Global",
      payload: { 
        type: "CONSENT_WITHDRAWN",
        consentType: "biometric",
        email: updated.email
      },
      severity: "high"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Consent Withdrawal signal:", err));
  }

  return updated;
}

export async function getCookieConsents(orgProfileId: string): Promise<CookieConsent[]> {
  return db.select().from(cookieConsents)
    .where(eq(cookieConsents.orgProfileId, orgProfileId))
    .orderBy(desc(cookieConsents.createdAt));
}

export async function getCookieConsentBySession(sessionId: string, orgProfileId: string): Promise<CookieConsent | undefined> {
  const [consent] = await db.select().from(cookieConsents)
    .where(and(
      eq(cookieConsents.sessionId, sessionId),
      eq(cookieConsents.orgProfileId, orgProfileId)
    ));
  return consent;
}

export async function createCookieConsent(orgProfileId: string, consent: InsertCookieConsent): Promise<CookieConsent> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(cookieConsents).values({ ...consent, orgProfileId }).returning();

  if (created) {
    // [Neural Bridge] Cookie consent mutation for the Rights Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId,
      sourceControlId: "GDPR-ART-7",
      sourceJurisdiction: "Global",
      payload: { 
        type: "COOKIE_CONSENT_MUTATED",
        sessionId: created.sessionId,
        preferences: created.preferences
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Cookie Consent signal:", err));
  }

  return created;
}

export async function updateCookieConsent(id: string, orgProfileId: string, data: Partial<CookieConsent>): Promise<CookieConsent | undefined> {
  const [updated] = await db.update(cookieConsents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(cookieConsents.id, id), eq(cookieConsents.orgProfileId, orgProfileId)))
    .returning();

  if (updated) {
    // [Neural Bridge] Update signal for Cookie Consent Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: (updated as any).orgProfileId || "default",
      sourceControlId: "GDPR-ART-7",
      sourceJurisdiction: "Global",
      payload: { 
        type: "COOKIE_CONSENT_MUTATED",
        sessionId: updated.sessionId,
        preferences: updated.preferences
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Cookie Consent update signal:", err));
  }

  return updated;
}

export async function getPrivacyControls(orgProfileId: string): Promise<PrivacyControl[]> {
  return db.select().from(privacyControls)
    .where(eq(privacyControls.orgProfileId, orgProfileId))
    .orderBy(desc(privacyControls.createdAt));
}

export async function getPrivacyControl(id: string, orgProfileId: string): Promise<PrivacyControl | undefined> {
  const [control] = await db.select().from(privacyControls).where(and(eq(privacyControls.id, id), eq(privacyControls.orgProfileId, orgProfileId)));
  return control;
}

export async function getPrivacyControlByControlId(controlId: string, orgProfileId: string): Promise<PrivacyControl | undefined> {
  const [control] = await db.select().from(privacyControls).where(and(eq(privacyControls.controlId, controlId), eq(privacyControls.orgProfileId, orgProfileId)));
  return control;
}

export async function createPrivacyControl(orgProfileId: string, control: InsertPrivacyControl): Promise<PrivacyControl> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyControls).values({ ...control, orgProfileId }).returning();
  return created;
}

export async function updatePrivacyControl(id: string, orgProfileId: string, data: Partial<PrivacyControl>): Promise<PrivacyControl | undefined> {
  const [updated] = await db.update(privacyControls)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyControls.id, id), eq(privacyControls.orgProfileId, orgProfileId)))
    .returning();
  
  if (updated && (data.status === 'verified' || data.status === 'implemented')) {
    emitPlatformEvent(
      data.status === 'verified' ? PLATFORM_EVENTS.CONTROL_VERIFIED : PLATFORM_EVENTS.CONTROL_IMPLEMENTED,
      updated.orgProfileId || 'default',
      {
        controlId: updated.id,
        controlName: updated.title,
        framework: updated.framework,
        status: data.status,
      }
    );
  }
  
  return updated;
}

export async function getControlEvidence(controlId: string, orgProfileId: string): Promise<ControlEvidence[]> {
  return db.select().from(controlEvidence)
    .where(and(
      eq(controlEvidence.controlId, controlId),
      eq(controlEvidence.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(controlEvidence.createdAt));
}

export async function createControlEvidence(orgProfileId: string, evidence: InsertControlEvidence): Promise<ControlEvidence> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(controlEvidence).values({ ...evidence, orgProfileId }).returning();
  return created;
}

export async function updateControlEvidence(id: string, orgProfileId: string, data: Partial<ControlEvidence>): Promise<ControlEvidence | undefined> {
  const [updated] = await db.update(controlEvidence)
    .set(data)
    .where(and(eq(controlEvidence.id, id), eq(controlEvidence.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteControlEvidence(id: string, orgProfileId: string): Promise<boolean> {
  const result = await db.delete(controlEvidence)
    .where(and(eq(controlEvidence.id, id), eq(controlEvidence.orgProfileId, orgProfileId)))
    .returning();
  return result.length > 0;
}

export async function getControlAssessments(controlId: string, orgProfileId: string): Promise<ControlAssessment[]> {
  return db.select().from(controlAssessments)
    .where(and(
      eq(controlAssessments.controlId, controlId),
      eq(controlAssessments.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(controlAssessments.createdAt));
}

export async function createControlAssessment(orgProfileId: string, assessment: InsertControlAssessment): Promise<ControlAssessment> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(controlAssessments).values({ ...assessment, orgProfileId }).returning();
  return created;
}

export async function getPrivacyLinterScans(orgProfileId: string): Promise<PrivacyLinterScan[]> {
  return db.select().from(privacyLinterScans)
    .where(eq(privacyLinterScans.orgProfileId, orgProfileId))
    .orderBy(desc(privacyLinterScans.createdAt));
}

export async function createPrivacyLinterScan(orgProfileId: string, scan: InsertPrivacyLinterScan): Promise<PrivacyLinterScan> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyLinterScans).values({ ...scan, orgProfileId }).returning();
  return created;
}

export async function getDataLabels(orgProfileId: string): Promise<DataLabel[]> {
  return db.select().from(dataLabels)
    .where(eq(dataLabels.orgProfileId, orgProfileId))
    .orderBy(desc(dataLabels.createdAt));
}

export async function getDataLabel(id: string, orgProfileId: string): Promise<DataLabel | undefined> {
  const [label] = await db.select().from(dataLabels)
    .where(and(
      eq(dataLabels.id, id),
      eq(dataLabels.orgProfileId, orgProfileId)
    ));
  return label;
}

export async function createDataLabel(orgProfileId: string, label: InsertDataLabel): Promise<DataLabel> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataLabels).values({ ...label, orgProfileId }).returning();
  return created;
}

export async function updateDataLabel(id: string, orgProfileId: string, data: Partial<DataLabel>): Promise<DataLabel | undefined> {
  const [updated] = await db.update(dataLabels)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataLabels.id, id), eq(dataLabels.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getPermissionAudits(orgProfileId: string): Promise<PermissionAudit[]> {
  return db.select().from(permissionAudits)
    .where(eq(permissionAudits.orgProfileId, orgProfileId))
    .orderBy(desc(permissionAudits.createdAt));
}

export async function getPermissionAuditViolations(orgProfileId: string): Promise<PermissionAudit[]> {
  return db.select().from(permissionAudits)
    .where(and(
      eq(permissionAudits.isViolation, true),
      eq(permissionAudits.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(permissionAudits.createdAt));
}

export async function createPermissionAudit(orgProfileId: string, audit: InsertPermissionAudit): Promise<PermissionAudit> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(permissionAudits).values({ ...audit, orgProfileId }).returning();
  return created;
}

export async function updatePermissionAudit(id: string, orgProfileId: string, data: Partial<PermissionAudit>): Promise<PermissionAudit | undefined> {
  const [updated] = await db
    .update(permissionAudits)
    .set(data)
    .where(and(eq(permissionAudits.id, id), eq(permissionAudits.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getPrivacyArchitectureComponents(orgProfileId: string): Promise<PrivacyArchitecture[]> {
  return db.select().from(privacyArchitecture)
    .where(eq(privacyArchitecture.orgProfileId, orgProfileId))
    .orderBy(desc(privacyArchitecture.createdAt));
}

export async function getPrivacyArchitectureComponent(id: string, orgProfileId: string): Promise<PrivacyArchitecture | undefined> {
  const [component] = await db.select().from(privacyArchitecture).where(and(eq(privacyArchitecture.id, id), eq(privacyArchitecture.orgProfileId, orgProfileId)));
  return component;
}

export async function createPrivacyArchitectureComponent(orgProfileId: string, component: InsertPrivacyArchitecture): Promise<PrivacyArchitecture> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyArchitecture).values({ ...component, orgProfileId }).returning();
  return created;
}

export async function updatePrivacyArchitectureComponent(id: string, orgProfileId: string, data: Partial<PrivacyArchitecture>): Promise<PrivacyArchitecture | undefined> {
  const [updated] = await db
    .update(privacyArchitecture)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyArchitecture.id, id), eq(privacyArchitecture.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getRegulatoryDocuments(orgProfileId: string): Promise<RegulatoryDocument[]> {
  return db.select().from(regulatoryDocuments)
    .where(eq(regulatoryDocuments.orgProfileId, orgProfileId))
    .orderBy(desc(regulatoryDocuments.createdAt));
}

export async function getRegulatoryDocument(id: string, orgProfileId: string): Promise<RegulatoryDocument | undefined> {
  const [doc] = await db.select().from(regulatoryDocuments)
    .where(and(
      eq(regulatoryDocuments.id, id),
      eq(regulatoryDocuments.orgProfileId, orgProfileId)
    ));
  return doc;
}

export async function createRegulatoryDocument(orgProfileId: string, doc: InsertRegulatoryDocument): Promise<RegulatoryDocument> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(regulatoryDocuments).values({ ...doc, orgProfileId }).returning();
  return created;
}

export async function updateRegulatoryDocument(id: string, orgProfileId: string, data: Partial<RegulatoryDocument>): Promise<RegulatoryDocument | undefined> {
  const [updated] = await db
    .update(regulatoryDocuments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(regulatoryDocuments.id, id), eq(regulatoryDocuments.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getPiiLeakScans(orgProfileId: string): Promise<PiiLeakScan[]> {
  return db.select().from(piiLeakScans)
    .where(eq(piiLeakScans.orgProfileId, orgProfileId))
    .orderBy(desc(piiLeakScans.createdAt));
}

export async function getUnresolvedPiiLeaks(orgProfileId: string): Promise<PiiLeakScan[]> {
  return db.select().from(piiLeakScans)
    .where(and(
      eq(piiLeakScans.isResolved, false),
      eq(piiLeakScans.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(piiLeakScans.createdAt));
}

export async function createPiiLeakScan(orgProfileId: string, scan: InsertPiiLeakScan): Promise<PiiLeakScan> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(piiLeakScans).values({ ...scan, orgProfileId }).returning();
  return created;
}

export async function updatePiiLeakScan(id: string, orgProfileId: string, data: Partial<PiiLeakScan>): Promise<PiiLeakScan | undefined> {
  const [updated] = await db
    .update(piiLeakScans)
    .set(data)
    .where(and(eq(piiLeakScans.id, id), eq(piiLeakScans.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getImplementationMilestones(orgProfileId: string): Promise<ImplementationMilestone[]> {
  return db.select().from(implementationMilestones)
    .where(eq(implementationMilestones.orgProfileId, orgProfileId))
    .orderBy(desc(implementationMilestones.createdAt));
}

export async function getImplementationMilestone(id: string, orgProfileId: string): Promise<ImplementationMilestone | undefined> {
  const [milestone] = await db.select().from(implementationMilestones)
    .where(and(
      eq(implementationMilestones.id, id),
      eq(implementationMilestones.orgProfileId, orgProfileId)
    ));
  return milestone;
}

export async function createImplementationMilestone(orgProfileId: string, milestone: InsertImplementationMilestone): Promise<ImplementationMilestone> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(implementationMilestones).values({ ...milestone, orgProfileId }).returning();
  return created;
}

export async function updateImplementationMilestone(id: string, orgProfileId: string, data: Partial<ImplementationMilestone>): Promise<ImplementationMilestone | undefined> {
  const [updated] = await db
    .update(implementationMilestones)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(implementationMilestones.id, id), eq(implementationMilestones.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getPrivacyImpactAssessments(orgProfileId: string): Promise<PrivacyImpactAssessment[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select().from(privacyImpactAssessments)
    .where(eq(privacyImpactAssessments.orgProfileId, orgProfileId))
    .orderBy(desc(privacyImpactAssessments.createdAt));
}

export async function getPrivacyImpactAssessment(id: string, orgProfileId: string): Promise<PrivacyImpactAssessment | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [pia] = await db.select().from(privacyImpactAssessments).where(and(eq(privacyImpactAssessments.id, id), eq(privacyImpactAssessments.orgProfileId, orgProfileId)));
  return pia;
}

export async function createPrivacyImpactAssessment(orgProfileId: string, pia: InsertPrivacyImpactAssessment & { assessmentNumber: string }): Promise<PrivacyImpactAssessment> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyImpactAssessments).values({ ...pia, orgProfileId }).returning();
  return created;
}

export async function updatePrivacyImpactAssessment(id: string, orgProfileId: string, data: Partial<PrivacyImpactAssessment>): Promise<PrivacyImpactAssessment | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyImpactAssessments.id, id), eq(privacyImpactAssessments.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getDataProtectionImpactAssessments(orgProfileId: string): Promise<DataProtectionImpactAssessment[]> {
  return db.select().from(dataProtectionImpactAssessments)
    .where(eq(dataProtectionImpactAssessments.orgProfileId, orgProfileId))
    .orderBy(desc(dataProtectionImpactAssessments.createdAt));
}

export async function getDataProtectionImpactAssessment(id: string, orgProfileId: string): Promise<DataProtectionImpactAssessment | undefined> {
  const [dpia] = await db.select().from(dataProtectionImpactAssessments)
    .where(and(
      eq(dataProtectionImpactAssessments.id, id),
      eq(dataProtectionImpactAssessments.orgProfileId, orgProfileId)
    ));
  return dpia;
}

export async function createDataProtectionImpactAssessment(orgProfileId: string, dpia: InsertDataProtectionImpactAssessment & { assessmentNumber: string }): Promise<DataProtectionImpactAssessment> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataProtectionImpactAssessments).values({ ...dpia, orgProfileId }).returning();
  return created;
}

export async function updateDataProtectionImpactAssessment(id: string, orgProfileId: string, data: Partial<DataProtectionImpactAssessment>): Promise<DataProtectionImpactAssessment | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataProtectionImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataProtectionImpactAssessments.id, id), eq(dataProtectionImpactAssessments.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getCookieCategories(): Promise<CookieCategory[]> {
  return db.select().from(cookieCategories).orderBy(cookieCategories.name);
}

export async function createCookieCategory(category: InsertCookieCategory): Promise<CookieCategory> {
  const [created] = await db.insert(cookieCategories).values(category).returning();
  return created;
}

export async function updateCookieCategory(id: string, data: Partial<CookieCategory>): Promise<CookieCategory | undefined> {
  const [updated] = await db
    .update(cookieCategories)
    .set(data)
    .where(eq(cookieCategories.id, id))
    .returning();
  return updated;
}

export async function deleteCookieCategory(id: string): Promise<boolean> {
  const result = await db.delete(cookieCategories).where(eq(cookieCategories.id, id));
  return !!result;
}

export async function getDpas(orgProfileId: string): Promise<DataProcessingAgreement[]> {
  return db.select().from(dataProcessingAgreements)
    .where(eq(dataProcessingAgreements.orgProfileId, orgProfileId))
    .orderBy(desc(dataProcessingAgreements.createdAt));
}

export async function getDpasByVendor(vendorId: string, orgProfileId: string): Promise<DataProcessingAgreement[]> {
  return db.select().from(dataProcessingAgreements)
    .where(and(
      eq(dataProcessingAgreements.vendorId, vendorId),
      eq(dataProcessingAgreements.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(dataProcessingAgreements.createdAt));
}

export async function createDpa(orgProfileId: string, dpa: InsertDataProcessingAgreement): Promise<DataProcessingAgreement> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataProcessingAgreements).values({ ...dpa, orgProfileId }).returning();
  return created;
}

export async function updateDpa(id: string, orgProfileId: string, data: Partial<DataProcessingAgreement>): Promise<DataProcessingAgreement | undefined> {
  const [updated] = await db.update(dataProcessingAgreements)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataProcessingAgreements.id, id), eq(dataProcessingAgreements.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getRopaRecords(orgProfileId: string): Promise<RopaRecord[]> {
  return db.select().from(ropaRecords)
    .where(eq(ropaRecords.orgProfileId, orgProfileId))
    .orderBy(desc(ropaRecords.createdAt));
}

export async function getRopaRecord(id: string, orgProfileId: string): Promise<RopaRecord | undefined> {
  const [record] = await db.select().from(ropaRecords).where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, orgProfileId)));
  return record;
}

export async function createRopaRecord(orgProfileId: string, record: InsertRopaRecord): Promise<RopaRecord> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(ropaRecords).values({ ...record, orgProfileId }).returning();
  return created;
}

export async function updateRopaRecord(id: string, orgProfileId: string, data: Partial<RopaRecord>): Promise<RopaRecord | undefined> {
  const [updated] = await db.update(ropaRecords)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getTias(orgProfileId: string): Promise<TransferImpactAssessment[]> {
  return db.select().from(transferImpactAssessments)
    .where(eq(transferImpactAssessments.orgProfileId, orgProfileId))
    .orderBy(desc(transferImpactAssessments.createdAt));
}

export async function getTia(id: string, orgProfileId: string): Promise<TransferImpactAssessment | undefined> {
  const [tia] = await db.select().from(transferImpactAssessments).where(and(eq(transferImpactAssessments.id, id), eq(transferImpactAssessments.orgProfileId, orgProfileId)));
  return tia;
}

export async function createTia(orgProfileId: string, tia: InsertTransferImpactAssessment): Promise<TransferImpactAssessment> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(transferImpactAssessments).values({ ...tia, orgProfileId }).returning();

  if (created) {
    // [Neural Bridge] New TIA creation for the Sovereignty Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId,
      sourceControlId: "GDPR-ART-44", // Transfer Bridge
      sourceJurisdiction: "EU",
      payload: { 
        type: "TIA_CREATED",
        tiaId: created.id,
        transferType: created.transferType,
        destinationCountry: created.destinationCountry
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit TIA signal:", err));
  }

  return created;
}

export async function updateTia(id: string, orgProfileId: string, data: Partial<TransferImpactAssessment>): Promise<TransferImpactAssessment | undefined> {
  const [updated] = await db.update(transferImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(transferImpactAssessments.id, id), eq(transferImpactAssessments.orgProfileId, orgProfileId)))
    .returning();

  if (updated) {
    // [Neural Bridge] TIA completion result updates the Sovereignty Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "GDPR-ART-44",
      sourceJurisdiction: "EU",
      payload: { 
        type: "TIA_COMPLETED",
        tiaId: updated.id,
        status: updated.status,
        riskLevel: (updated as any).riskLevel
      },
      severity: updated.status === 'failed' ? 'critical' : 'low'
    }).catch(err => logger.error("[NeuralBridge] Failed to emit TIA update signal:", err));
  }

  return updated;
}

export async function getPrivacyRisks(orgProfileId: string): Promise<PrivacyRiskRegisterEntry[]> {
  return db.select().from(privacyRiskRegister)
    .where(eq(privacyRiskRegister.orgProfileId, orgProfileId))
    .orderBy(desc(privacyRiskRegister.createdAt));
}

export async function getPrivacyRisk(id: string, orgProfileId: string): Promise<PrivacyRiskRegisterEntry | undefined> {
  const [risk] = await db.select().from(privacyRiskRegister).where(and(eq(privacyRiskRegister.id, id), eq(privacyRiskRegister.orgProfileId, orgProfileId)));
  return risk;
}

export async function createPrivacyRisk(orgProfileId: string, risk: InsertPrivacyRiskRegisterEntry): Promise<PrivacyRiskRegisterEntry> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyRiskRegister).values({ ...risk, orgProfileId }).returning();
  return created;
}

export async function updatePrivacyRisk(id: string, orgProfileId: string, data: Partial<PrivacyRiskRegisterEntry>): Promise<PrivacyRiskRegisterEntry | undefined> {
  const [updated] = await db.update(privacyRiskRegister)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyRiskRegister.id, id), eq(privacyRiskRegister.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getDataFlowConnections(orgProfileId: string): Promise<DataFlowConnection[]> {
  return db.select().from(dataFlowConnections)
    .where(eq(dataFlowConnections.orgProfileId, orgProfileId))
    .orderBy(desc(dataFlowConnections.createdAt));
}

export async function getDataFlowConnection(id: string, orgProfileId: string): Promise<DataFlowConnection | undefined> {
  const [connection] = await db.select().from(dataFlowConnections).where(and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, orgProfileId)));
  return connection;
}

export async function createDataFlowConnection(orgProfileId: string, data: InsertDataFlowConnection): Promise<DataFlowConnection> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [connection] = await db.insert(dataFlowConnections).values({ ...data, orgProfileId }).returning();
  return connection;
}

export async function updateDataFlowConnection(id: string, orgProfileId: string, data: Partial<DataFlowConnection>): Promise<DataFlowConnection | undefined> {
  const [connection] = await db.update(dataFlowConnections)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, orgProfileId)))
    .returning();
  return connection;
}

export async function deleteDataFlowConnection(id: string, orgProfileId: string): Promise<void> {
  await db.delete(dataFlowConnections).where(and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, orgProfileId)));
}

export async function getPrivacyPortalConfig(orgProfileId: string): Promise<PrivacyPortalConfig | undefined> {
  const [config] = await db.select().from(privacyPortalConfig)
    .where(eq(privacyPortalConfig.orgProfileId, orgProfileId));
  return config;
}

export async function getPrivacyPortalConfigByOrgSlug(orgSlug: string): Promise<PrivacyPortalConfig | undefined> {
  const [org] = await db.select().from(orgProfiles)
    .where(eq(orgProfiles.orgSlug, orgSlug));
  if (!org) return undefined;
  
  const [config] = await db.select().from(privacyPortalConfig)
    .where(eq(privacyPortalConfig.orgProfileId, org.id));
  return config;
}

export async function createPrivacyPortalConfig(orgProfileId: string, data: InsertPrivacyPortalConfig): Promise<PrivacyPortalConfig> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db.insert(privacyPortalConfig).values({ ...data, orgProfileId }).returning();
  return config;
}

export async function updatePrivacyPortalConfig(id: string, orgProfileId: string, data: Partial<InsertPrivacyPortalConfig>): Promise<PrivacyPortalConfig | undefined> {
  const [config] = await db.update(privacyPortalConfig)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyPortalConfig.id, id), eq(privacyPortalConfig.orgProfileId, orgProfileId)))
    .returning();
  return config;
}

export async function getPublicDsarRequests(orgProfileId?: string): Promise<PublicDsarRequest[]> {
  if (!orgProfileId || orgProfileId === 'platform') {
    return db.select().from(publicDsarRequests)
      .orderBy(desc(publicDsarRequests.submittedAt));
  }
  return db.select().from(publicDsarRequests)
    .where(eq(publicDsarRequests.orgProfileId, orgProfileId))
    .orderBy(desc(publicDsarRequests.submittedAt));
}

export async function getPublicDsarRequest(id: string, orgProfileId?: string): Promise<PublicDsarRequest | undefined> {
  const whereClause = orgProfileId && orgProfileId !== 'platform'
    ? and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId))
    : eq(publicDsarRequests.id, id);

  const [request] = await db.select().from(publicDsarRequests).where(whereClause);
  return request;
}

export async function getPublicDsarRequestByTrackingCode(trackingCode: string): Promise<PublicDsarRequest | undefined> {
  const [request] = await db.select().from(publicDsarRequests)
    .where(eq(publicDsarRequests.trackingCode, trackingCode));
  return request;
}

export async function createPublicDsarRequest(orgProfileId: string, data: InsertPublicDsarRequest & { trackingCode: string }): Promise<PublicDsarRequest> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db.insert(publicDsarRequests).values({ ...data, orgProfileId }).returning();
  return request;
}

export async function updatePublicDsarRequest(id: string, orgProfileId: string, data: Partial<PublicDsarRequest>): Promise<PublicDsarRequest | undefined> {
  const [request] = await db.update(publicDsarRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)))
    .returning();
  return request;
}

export async function getDataSources(orgProfileId: string): Promise<DataSource[]> {
  return db.select().from(dataSources)
    .where(eq(dataSources.orgProfileId, orgProfileId))
    .orderBy(desc(dataSources.createdAt));
}

export async function getDataSource(id: string, orgProfileId: string): Promise<DataSource | undefined> {
  const [source] = await db.select().from(dataSources)
    .where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, orgProfileId)));
  return source;
}

export async function createDataSource(orgProfileId: string, data: InsertDataSource): Promise<DataSource> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataSources).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function updateDataSource(id: string, orgProfileId: string, data: Partial<InsertDataSource>): Promise<DataSource | undefined> {
  const [updated] = await db.update(dataSources)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteDataSource(id: string, orgProfileId: string): Promise<void> {
  await db.delete(dataSources).where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, orgProfileId)));
}

export async function getDataDiscoveryScans(orgProfileId: string): Promise<DataDiscoveryScan[]> {
  return db.select().from(dataDiscoveryScans)
    .where(eq(dataDiscoveryScans.orgProfileId, orgProfileId))
    .orderBy(desc(dataDiscoveryScans.createdAt));
}

export async function getDataDiscoveryScan(id: string, orgProfileId: string): Promise<DataDiscoveryScan | undefined> {
  const [scan] = await db.select().from(dataDiscoveryScans)
    .where(and(eq(dataDiscoveryScans.id, id), eq(dataDiscoveryScans.orgProfileId, orgProfileId)));
  return scan;
}

export async function createDataDiscoveryScan(orgProfileId: string, data: InsertDataDiscoveryScan): Promise<DataDiscoveryScan> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataDiscoveryScans).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function updateDataDiscoveryScan(id: string, orgProfileId: string, data: Partial<InsertDataDiscoveryScan>): Promise<DataDiscoveryScan | undefined> {
  const [updated] = await db.update(dataDiscoveryScans)
    .set(data)
    .where(and(eq(dataDiscoveryScans.id, id), eq(dataDiscoveryScans.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getDataDiscoveryFindings(orgProfileId: string, filters?: { scanId?: string; severity?: string; status?: string; dataType?: string }): Promise<DataDiscoveryFinding[]> {
  const conditions: any[] = [eq(dataDiscoveryFindings.orgProfileId, orgProfileId)];
  
  if (filters?.scanId) {
    conditions.push(eq(dataDiscoveryFindings.scanId, filters.scanId));
  }
  if (filters?.severity) {
    conditions.push(eq(dataDiscoveryFindings.severity, filters.severity as any));
  }
  if (filters?.status) {
    conditions.push(eq(dataDiscoveryFindings.remediationStatus, filters.status as any));
  }
  if (filters?.dataType) {
    conditions.push(eq(dataDiscoveryFindings.piiType, filters.dataType));
  }
  
  return db.select().from(dataDiscoveryFindings)
    .where(and(...conditions))
    .orderBy(desc(dataDiscoveryFindings.createdAt));
}

export async function createDataDiscoveryFinding(orgProfileId: string, data: InsertDataDiscoveryFinding): Promise<DataDiscoveryFinding> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataDiscoveryFindings).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function updateDataDiscoveryFinding(id: string, orgProfileId: string, data: Partial<InsertDataDiscoveryFinding>): Promise<DataDiscoveryFinding | undefined> {
  const [updated] = await db.update(dataDiscoveryFindings)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataDiscoveryFindings.id, id), eq(dataDiscoveryFindings.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getDataDiscoveryRemediations(findingId: string, orgProfileId: string): Promise<DataDiscoveryRemediation[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db.select({
    id: dataDiscoveryRemediations.id,
    findingId: dataDiscoveryRemediations.findingId,
    actionNeeded: dataDiscoveryRemediations.actionNeeded,
    assigneeId: dataDiscoveryRemediations.assigneeId,
    status: dataDiscoveryRemediations.status,
    dueDate: dataDiscoveryRemediations.dueDate,
    createdAt: dataDiscoveryRemediations.createdAt,
    updatedAt: dataDiscoveryRemediations.updatedAt,
  })
    .from(dataDiscoveryRemediations)
    .innerJoin(dataDiscoveryFindings, eq(dataDiscoveryRemediations.findingId, dataDiscoveryFindings.id))
    .where(and(eq(dataDiscoveryRemediations.findingId, findingId), eq(dataDiscoveryFindings.orgProfileId, orgProfileId)))
    .orderBy(desc(dataDiscoveryRemediations.createdAt));
}

export async function createDataDiscoveryRemediation(orgProfileId: string, data: InsertDataDiscoveryRemediation): Promise<DataDiscoveryRemediation> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Ensure the finding belongs to the same org
  const [finding] = await db.select().from(dataDiscoveryFindings)
    .where(and(eq(dataDiscoveryFindings.id, data.findingId), eq(dataDiscoveryFindings.orgProfileId, orgProfileId)));
  if (!finding) throw new Error("Invalid findingId or cross-tenant access denied");

  const [created] = await db.insert(dataDiscoveryRemediations).values(data).returning();
  return created;
}

export async function updateDataDiscoveryRemediation(id: string, orgProfileId: string, data: Partial<InsertDataDiscoveryRemediation>): Promise<DataDiscoveryRemediation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  // Verify finding belongs to org
  const [existing] = await db.select()
    .from(dataDiscoveryRemediations)
    .innerJoin(dataDiscoveryFindings, eq(dataDiscoveryRemediations.findingId, dataDiscoveryFindings.id))
    .where(and(eq(dataDiscoveryRemediations.id, id), eq(dataDiscoveryFindings.orgProfileId, orgProfileId)));
  
  if (!existing) return undefined;

  const [updated] = await db.update(dataDiscoveryRemediations)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(dataDiscoveryRemediations.id, id))
    .returning();
  return updated;
}

export async function getPrivacyDesignProjects(orgProfileId: string): Promise<PrivacyDesignProject[]> {
  return db.select().from(privacyDesignProjects)
    .where(eq(privacyDesignProjects.orgProfileId, orgProfileId))
    .orderBy(desc(privacyDesignProjects.createdAt));
}

export async function getPrivacyDesignProject(id: string, orgProfileId: string): Promise<PrivacyDesignProject | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [project] = await db.select().from(privacyDesignProjects)
    .where(and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, orgProfileId)));
  return project;
}

export async function createPrivacyDesignProject(orgProfileId: string, data: InsertPrivacyDesignProject): Promise<PrivacyDesignProject> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyDesignProjects).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function updatePrivacyDesignProject(id: string, orgProfileId: string, data: Partial<InsertPrivacyDesignProject>): Promise<PrivacyDesignProject | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db.update(privacyDesignProjects)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deletePrivacyDesignProject(id: string, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // First ensure project exists and belongs to the org
  const project = await getPrivacyDesignProject(id, orgProfileId);
  if (!project) return;
  
  await db.delete(privacyDesignProjectChecks).where(and(eq(privacyDesignProjectChecks.projectId, id), eq(privacyDesignProjectChecks.orgProfileId, orgProfileId)));
  await db.delete(privacyDesignApprovals).where(and(eq(privacyDesignApprovals.projectId, id), eq(privacyDesignApprovals.orgProfileId, orgProfileId)));
  await db.delete(privacyDesignProjects).where(and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, orgProfileId)));
}

export async function getPrivacyDesignChecklists(orgProfileId: string): Promise<PrivacyDesignChecklist[]> {
  return db.select().from(privacyDesignChecklists)
    .where(eq(privacyDesignChecklists.orgProfileId, orgProfileId))
    .orderBy(privacyDesignChecklists.displayOrder);
}

export async function createPrivacyDesignChecklist(orgProfileId: string, data: InsertPrivacyDesignChecklist): Promise<PrivacyDesignChecklist> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyDesignChecklists).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function getPrivacyDesignProjectChecks(projectId: string, orgProfileId: string): Promise<PrivacyDesignProjectCheck[]> {
  return db.select()
    .from(privacyDesignProjectChecks)
    .where(and(
      eq(privacyDesignProjectChecks.projectId, projectId),
      eq(privacyDesignProjectChecks.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(privacyDesignProjectChecks.createdAt));
}

export async function updatePrivacyDesignProjectCheck(id: string, orgProfileId: string, data: Partial<InsertPrivacyDesignProjectCheck>): Promise<PrivacyDesignProjectCheck | undefined> {
  const [updated] = await db.update(privacyDesignProjectChecks)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyDesignProjectChecks.id, id), eq(privacyDesignProjectChecks.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getPrivacyDesignApprovals(projectId: string, orgProfileId: string): Promise<PrivacyDesignApproval[]> {
  return db.select()
    .from(privacyDesignApprovals)
    .where(and(
      eq(privacyDesignApprovals.projectId, projectId),
      eq(privacyDesignApprovals.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(privacyDesignApprovals.createdAt));
}

export async function createPrivacyDesignApproval(orgProfileId: string, data: InsertPrivacyDesignApproval): Promise<PrivacyDesignApproval> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyDesignApprovals).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function getRedactionProfiles(orgProfileId: string): Promise<RedactionProfile[]> {
  return db.select().from(redactionProfiles)
    .where(eq(redactionProfiles.orgProfileId, orgProfileId))
    .orderBy(desc(redactionProfiles.createdAt));
}

export async function getRedactionProfile(id: string, orgProfileId: string): Promise<RedactionProfile | undefined> {
  const [profile] = await db.select().from(redactionProfiles)
    .where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, orgProfileId)));
  return profile;
}

export async function createRedactionProfile(orgProfileId: string, data: InsertRedactionProfile): Promise<RedactionProfile> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(redactionProfiles).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function updateRedactionProfile(id: string, orgProfileId: string, data: Partial<InsertRedactionProfile>): Promise<RedactionProfile | undefined> {
  const [updated] = await db.update(redactionProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteRedactionProfile(id: string, orgProfileId: string): Promise<void> {
  // Use AND clause for atomic tenant-scoped delete
  await db.delete(redactionRules).where(and(eq(redactionRules.profileId, id), eq(redactionRules.orgProfileId, orgProfileId)));
  await db.delete(redactionProfiles).where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, orgProfileId)));
}

export async function getRedactionRules(profileId: string, orgProfileId: string): Promise<RedactionRule[]> {
  return db.select()
    .from(redactionRules)
    .where(and(
      eq(redactionRules.profileId, profileId),
      eq(redactionRules.orgProfileId, orgProfileId)
    ))
    .orderBy(redactionRules.priority);
}

export async function createRedactionRule(orgProfileId: string, data: InsertRedactionRule): Promise<RedactionRule> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(redactionRules).values({ ...data, orgProfileId }).returning();
  return created;
}

export async function updateRedactionRule(id: string, orgProfileId: string, data: Partial<InsertRedactionRule>): Promise<RedactionRule | undefined> {
  const [updated] = await db.update(redactionRules)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(redactionRules.id, id), eq(redactionRules.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteRedactionRule(id: string, orgProfileId: string): Promise<void> {
  await db.delete(redactionRules).where(and(eq(redactionRules.id, id), eq(redactionRules.orgProfileId, orgProfileId)));
}

export async function getRedactionLogs(orgProfileId: string, filters?: { profileId?: string; limit?: number; offset?: number }): Promise<RedactionLog[]> {
  let query = db.select().from(redactionLogs)
    .where(eq(redactionLogs.orgProfileId, orgProfileId));
  
  if (filters?.profileId) {
    query = db.select().from(redactionLogs)
      .where(and(
        eq(redactionLogs.orgProfileId, orgProfileId),
        eq(redactionLogs.profileId, filters.profileId)
      )) as any;
  }

  return query
    .orderBy(desc(redactionLogs.executedAt))
    .limit(filters?.limit || 100)
    .offset(filters?.offset || 0);
}

export async function createRedactionLog(orgProfileId: string, data: InsertRedactionLog): Promise<RedactionLog> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(redactionLogs).values({ ...data, orgProfileId }).returning();
  return created;
}
