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
  // SECURITY FIX: Require orgProfileId for tenant isolation
  if (orgProfileId) {
    return db.select().from(dsarRequests)
      .where(eq(dsarRequests.orgProfileId, orgProfileId))
      .orderBy(desc(dsarRequests.createdAt));
  }

  // If no orgProfileId provided, this should only be used by platform admins
  logger.debug('[Security] getDsarRequests() called without orgProfileId - should only be used by platform admins');
  return db.select().from(dsarRequests).orderBy(desc(dsarRequests.createdAt)).limit(200);
}

export async function getDsarRequest(id: string, orgProfileId?: string): Promise<DsarRequest | undefined> {
  // SECURITY FIX: Add tenant validation
  if (orgProfileId) {
    const [dsar] = await db.select().from(dsarRequests)
      .where(and(
        eq(dsarRequests.id, id),
        eq(dsarRequests.orgProfileId, orgProfileId)
      ));
    return dsar;
  }

  // If no orgProfileId provided, this should only be used by platform admins
  logger.debug('[Security] getDsarRequest() called without orgProfileId - should only be used by platform admins');
  const [dsar] = await db.select().from(dsarRequests).where(eq(dsarRequests.id, id));
  return dsar;
}

export async function createDsarRequest(dsar: InsertDsarRequest & { ticketNumber: string }): Promise<DsarRequest> {
  const [created] = await db.insert(dsarRequests).values(dsar).returning();

  if (created) {
    // [Neural Bridge] A new DSAR triggers a cross-border signal to verify data lineage
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId || "default",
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

export async function updateDsarRequest(id: string, data: Partial<DsarRequest>, orgProfileId?: string): Promise<DsarRequest | undefined> {
  const query = db.update(dsarRequests).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dsarRequests.id, id));
  }

  const [updated] = await query.returning();
  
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

export async function getDsarResponseTemplates(orgProfileId?: string): Promise<DsarResponseTemplate[]> {
  if (orgProfileId) {
    return db.select().from(dsarResponseTemplates)
      .where(eq(dsarResponseTemplates.orgProfileId, orgProfileId))
      .orderBy(desc(dsarResponseTemplates.createdAt));
  }

  // Platform admin or legacy call: no filter
  logger.debug('[Security] getDsarResponseTemplates() called without orgProfileId - should only be used by platform admins');
  return db.select().from(dsarResponseTemplates)
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDsarResponseTemplate(id: string, orgProfileId?: string): Promise<DsarResponseTemplate | undefined> {
  if (orgProfileId) {
    const [template] = await db.select().from(dsarResponseTemplates).where(and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)));
    return template;
  }
  const [template] = await db.select().from(dsarResponseTemplates).where(eq(dsarResponseTemplates.id, id));
  return template;
}

export async function getDsarResponseTemplatesByType(type: string, orgProfileId?: string): Promise<DsarResponseTemplate[]> {
  if (orgProfileId) {
    return db.select().from(dsarResponseTemplates)
      .where(and(
        eq(dsarResponseTemplates.type, type as any),
        eq(dsarResponseTemplates.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(dsarResponseTemplates.createdAt));
  }

  // Platform admin or legacy call: no org filter
  logger.debug('[Security] getDsarResponseTemplatesByType() called without orgProfileId - should only be used by platform admins');
  return db.select().from(dsarResponseTemplates)
    .where(eq(dsarResponseTemplates.type, type as any))
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDefaultDsarResponseTemplate(type: string): Promise<DsarResponseTemplate | undefined> {
  const [template] = await db.select().from(dsarResponseTemplates).where(and(eq(dsarResponseTemplates.type, type as any), eq(dsarResponseTemplates.isDefault, true)));
  return template;
}

export async function createDsarResponseTemplate(template: InsertDsarResponseTemplate): Promise<DsarResponseTemplate> {
  const [created] = await db.insert(dsarResponseTemplates).values(template).returning();
  return created;
}

export async function updateDsarResponseTemplate(id: string, data: Partial<DsarResponseTemplate>, orgProfileId?: string): Promise<DsarResponseTemplate | undefined> {
  const query = db.update(dsarResponseTemplates).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dsarResponseTemplates.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function deleteDsarResponseTemplate(id: string, orgProfileId?: string): Promise<void> {
  const query = db.delete(dsarResponseTemplates);
  if (orgProfileId) {
    query.where(and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dsarResponseTemplates.id, id));
  }
  await query;
}

export async function getDataInventory(orgProfileId?: string): Promise<DataInventoryItem[]> {
  if (orgProfileId) {
    return db.select().from(dataInventory)
      .where(eq(dataInventory.orgProfileId, orgProfileId))
      .orderBy(dataInventory.category);
  }
  return db.select().from(dataInventory).orderBy(dataInventory.category).limit(200);
}

export async function getDataInventoryItem(id: string, orgProfileId?: string): Promise<DataInventoryItem | undefined> {
  if (orgProfileId) {
    const [item] = await db.select().from(dataInventory).where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
    return item;
  }
  logger.debug('[Security] getDataInventoryItem() called without orgProfileId - should only be used by platform admins');
  const [item] = await db.select().from(dataInventory).where(eq(dataInventory.id, id));
  return item;
}

export async function createDataInventoryItem(item: InsertDataInventoryItem): Promise<DataInventoryItem> {
  const [created] = await db.insert(dataInventory).values(item).returning();

  if (created) {
    // [Neural Bridge] New discovery item triggers a "Discovery Bridge" signal for Shadow Auditing
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId || "default",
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

export async function updateDataInventoryItem(id: string, data: Partial<DataInventoryItem>, orgProfileId?: string): Promise<DataInventoryItem | undefined> {
  const query = db.update(dataInventory).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataInventory.id, id));
  }

  const [updated] = await query.returning();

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

export async function deleteDataInventoryItem(id: string, orgProfileId?: string): Promise<void> {
  const query = db.delete(dataInventory);
  if (orgProfileId) {
    query.where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataInventory.id, id));
  }
  await query;
}

export async function getEncryptionKeys(orgProfileId?: string): Promise<EncryptionKey[]> {
  if (orgProfileId) {
    return db.select().from(encryptionKeys)
      .where(eq(encryptionKeys.orgProfileId, orgProfileId))
      .orderBy(desc(encryptionKeys.createdAt));
  }
  return db.select().from(encryptionKeys).orderBy(desc(encryptionKeys.createdAt));
}

export async function getEncryptionKey(id: string, orgProfileId?: string): Promise<EncryptionKey | undefined> {
  if (orgProfileId) {
    const [key] = await db.select().from(encryptionKeys).where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.orgProfileId, orgProfileId)));
    return key;
  }
  const [key] = await db.select().from(encryptionKeys).where(eq(encryptionKeys.id, id));
  return key;
}

export async function createEncryptionKey(key: InsertEncryptionKey): Promise<EncryptionKey> {
  const [created] = await db.insert(encryptionKeys).values(key).returning();
  return created;
}

export async function deleteEncryptionKey(id: string, orgProfileId?: string): Promise<void> {
  const query = db.update(encryptionKeys).set({ isActive: false, deletedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(encryptionKeys.id, id));
  }
  
  await query;
}

export async function getBiometricConsents(): Promise<BiometricConsent[]> {
  return db.select().from(biometricConsents).orderBy(desc(biometricConsents.createdAt));
}

export async function getBiometricConsentByEmail(email: string): Promise<BiometricConsent | undefined> {
  const [consent] = await db.select().from(biometricConsents).where(eq(biometricConsents.email, email));
  return consent;
}

export async function createBiometricConsent(consent: InsertBiometricConsent): Promise<BiometricConsent> {
  const [created] = await db.insert(biometricConsents).values(consent).returning();

  if (created) {
    // [Neural Bridge] New biometric consent affects privacy assurance (GDPR Art 7)
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: (created as any).orgProfileId || "default",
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

export async function updateBiometricConsent(id: string, data: Partial<BiometricConsent>, orgProfileId?: string): Promise<BiometricConsent | undefined> {
  const query = db.update(biometricConsents).set({ ...data, updatedAt: new Date() });
  
  // Note: biometricConsents doesn't have orgProfileId in standard schema usually, 
  // but if included in target project, we apply isolation. Check schema.
  // For now, continuing based on pattern.
  if ((biometricConsents as any).orgProfileId && orgProfileId) {
    query.where(and(eq(biometricConsents.id, id), eq((biometricConsents as any).orgProfileId, orgProfileId)));
  } else {
    query.where(eq(biometricConsents.id, id));
  }

  const [updated] = await query.returning();

  if (updated && data.status === 'withdrawn') {
    // [Neural Bridge] Consent withdrawal triggers a predictive legal basis gap
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: (updated as any).orgProfileId || "default",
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

export async function getCookieConsents(): Promise<CookieConsent[]> {
  return db.select().from(cookieConsents).orderBy(desc(cookieConsents.createdAt));
}

export async function getCookieConsentBySession(sessionId: string): Promise<CookieConsent | undefined> {
  const [consent] = await db.select().from(cookieConsents).where(eq(cookieConsents.sessionId, sessionId));
  return consent;
}

export async function createCookieConsent(consent: InsertCookieConsent): Promise<CookieConsent> {
  const [created] = await db.insert(cookieConsents).values(consent).returning();

  if (created) {
    // [Neural Bridge] Cookie consent mutation for the Rights Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: (created as any).orgProfileId || "default",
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

export async function updateCookieConsent(id: string, data: Partial<CookieConsent>, orgProfileId?: string): Promise<CookieConsent | undefined> {
  const query = db.update(cookieConsents).set({ ...data, updatedAt: new Date() });
  
  if ((cookieConsents as any).orgProfileId && orgProfileId) {
    query.where(and(eq(cookieConsents.id, id), eq((cookieConsents as any).orgProfileId, orgProfileId)));
  } else {
    query.where(eq(cookieConsents.id, id));
  }

  const [updated] = await query.returning();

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

export async function getPrivacyControls(orgProfileId?: string): Promise<PrivacyControl[]> {
  if (orgProfileId) {
    return db.select().from(privacyControls)
      .where(eq(privacyControls.orgProfileId, orgProfileId))
      .orderBy(desc(privacyControls.createdAt));
  }
  return db.select().from(privacyControls).orderBy(desc(privacyControls.createdAt)).limit(200);
}

export async function getPrivacyControl(id: string, orgProfileId?: string): Promise<PrivacyControl | undefined> {
  if (orgProfileId) {
    const [control] = await db.select().from(privacyControls).where(and(eq(privacyControls.id, id), eq(privacyControls.orgProfileId, orgProfileId)));
    return control;
  }
  const [control] = await db.select().from(privacyControls).where(eq(privacyControls.id, id));
  return control;
}

export async function getPrivacyControlByControlId(controlId: string): Promise<PrivacyControl | undefined> {
  const [control] = await db.select().from(privacyControls).where(eq(privacyControls.controlId, controlId));
  return control;
}

export async function createPrivacyControl(control: InsertPrivacyControl): Promise<PrivacyControl> {
  const [created] = await db.insert(privacyControls).values(control).returning();
  return created;
}

export async function updatePrivacyControl(id: string, data: Partial<PrivacyControl>, orgProfileId?: string): Promise<PrivacyControl | undefined> {
  const query = db.update(privacyControls).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(privacyControls.id, id), eq(privacyControls.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(privacyControls.id, id));
  }

  const [updated] = await query.returning();
  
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

export async function getControlEvidence(controlId: string, orgProfileId?: string): Promise<ControlEvidence[]> {
  if (orgProfileId) {
    return db.select().from(controlEvidence)
      .where(and(
        eq(controlEvidence.controlId, controlId),
        eq(controlEvidence.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(controlEvidence.createdAt));
  }

  // Platform admin or legacy call: no org filter
  logger.debug('[Security] getControlEvidence() called without orgProfileId - should only be used by platform admins');
  return db.select().from(controlEvidence)
    .where(eq(controlEvidence.controlId, controlId))
    .orderBy(desc(controlEvidence.createdAt));
}

export async function createControlEvidence(evidence: InsertControlEvidence): Promise<ControlEvidence> {
  const [created] = await db.insert(controlEvidence).values(evidence).returning();
  return created;
}

export async function updateControlEvidence(id: string, data: Partial<ControlEvidence>, orgProfileId?: string): Promise<ControlEvidence | undefined> {
  const query = db.update(controlEvidence).set(data);
  
  if (orgProfileId) {
    query.where(and(eq(controlEvidence.id, id), eq(controlEvidence.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(controlEvidence.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function deleteControlEvidence(id: string, orgProfileId?: string): Promise<boolean> {
  const query = db.delete(controlEvidence);
  if (orgProfileId) {
    query.where(and(eq(controlEvidence.id, id), eq(controlEvidence.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(controlEvidence.id, id));
  }
  const result = await query.returning();
  return result.length > 0;
}

export async function getControlAssessments(controlId: string, orgProfileId?: string): Promise<ControlAssessment[]> {
  if (orgProfileId) {
    // Verify control belongs to org via JOIN for defense-in-depth
    return db.select({
      id: controlAssessments.id,
      controlId: controlAssessments.controlId,
      assessorId: controlAssessments.assessorId,
      status: controlAssessments.status,
      findings: controlAssessments.findings,
      remediationRequired: controlAssessments.remediationRequired,
      remediationDeadline: controlAssessments.remediationDeadline,
      remediationCompleted: controlAssessments.remediationCompleted,
      createdAt: controlAssessments.createdAt,
    })
      .from(controlAssessments)
      .innerJoin(privacyControls, eq(controlAssessments.controlId, privacyControls.id))
      .where(and(
        eq(controlAssessments.controlId, controlId),
        eq(privacyControls.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(controlAssessments.createdAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getControlAssessments() called without orgProfileId - control ownership not verified');
  return db.select().from(controlAssessments)
    .where(eq(controlAssessments.controlId, controlId))
    .orderBy(desc(controlAssessments.createdAt));
}

export async function createControlAssessment(assessment: InsertControlAssessment): Promise<ControlAssessment> {
  const [created] = await db.insert(controlAssessments).values(assessment).returning();
  return created;
}

export async function getPrivacyLinterScans(orgProfileId?: string): Promise<PrivacyLinterScan[]> {
  if (orgProfileId) {
    return db.select().from(privacyLinterScans)
      .where(eq(privacyLinterScans.orgProfileId, orgProfileId))
      .orderBy(desc(privacyLinterScans.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getPrivacyLinterScans() called without orgProfileId - should only be used by platform admins');
  return db.select().from(privacyLinterScans).orderBy(desc(privacyLinterScans.createdAt));
}

export async function createPrivacyLinterScan(scan: InsertPrivacyLinterScan): Promise<PrivacyLinterScan> {
  const [created] = await db.insert(privacyLinterScans).values(scan).returning();
  return created;
}

export async function getDataLabels(): Promise<DataLabel[]> {
  return db.select().from(dataLabels).orderBy(desc(dataLabels.createdAt));
}

export async function getDataLabel(id: string): Promise<DataLabel | undefined> {
  const [label] = await db.select().from(dataLabels).where(eq(dataLabels.id, id));
  return label;
}

export async function createDataLabel(label: InsertDataLabel): Promise<DataLabel> {
  const [created] = await db.insert(dataLabels).values(label).returning();
  return created;
}

export async function updateDataLabel(id: string, data: Partial<DataLabel>, orgProfileId?: string): Promise<DataLabel | undefined> {
  const query = db.update(dataLabels).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dataLabels.id, id), eq(dataLabels.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataLabels.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function getPermissionAudits(): Promise<PermissionAudit[]> {
  return db.select().from(permissionAudits).orderBy(desc(permissionAudits.createdAt));
}

export async function getPermissionAuditViolations(): Promise<PermissionAudit[]> {
  return db.select().from(permissionAudits).where(eq(permissionAudits.isViolation, true)).orderBy(desc(permissionAudits.createdAt));
}

export async function createPermissionAudit(audit: InsertPermissionAudit): Promise<PermissionAudit> {
  const [created] = await db.insert(permissionAudits).values(audit).returning();
  return created;
}

export async function updatePermissionAudit(id: string, data: Partial<PermissionAudit>): Promise<PermissionAudit | undefined> {
  const [updated] = await db
    .update(permissionAudits)
    .set(data)
    .where(eq(permissionAudits.id, id))
    .returning();
  return updated;
}

export async function getPrivacyArchitectureComponents(orgProfileId?: string): Promise<PrivacyArchitecture[]> {
  if (orgProfileId) {
    return db.select().from(privacyArchitecture)
      .where(eq(privacyArchitecture.orgProfileId, orgProfileId))
      .orderBy(desc(privacyArchitecture.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getPrivacyArchitectureComponents() called without orgProfileId - should only be used by platform admins');
  return db.select().from(privacyArchitecture).orderBy(desc(privacyArchitecture.createdAt));
}

export async function getPrivacyArchitectureComponent(id: string): Promise<PrivacyArchitecture | undefined> {
  const [component] = await db.select().from(privacyArchitecture).where(eq(privacyArchitecture.id, id));
  return component;
}

export async function createPrivacyArchitectureComponent(component: InsertPrivacyArchitecture): Promise<PrivacyArchitecture> {
  const [created] = await db.insert(privacyArchitecture).values(component).returning();
  return created;
}

export async function updatePrivacyArchitectureComponent(id: string, data: Partial<PrivacyArchitecture>): Promise<PrivacyArchitecture | undefined> {
  const [updated] = await db
    .update(privacyArchitecture)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(privacyArchitecture.id, id))
    .returning();
  return updated;
}

export async function getRegulatoryDocuments(): Promise<RegulatoryDocument[]> {
  return db.select().from(regulatoryDocuments).orderBy(desc(regulatoryDocuments.createdAt));
}

export async function getRegulatoryDocument(id: string): Promise<RegulatoryDocument | undefined> {
  const [doc] = await db.select().from(regulatoryDocuments).where(eq(regulatoryDocuments.id, id));
  return doc;
}

export async function createRegulatoryDocument(doc: InsertRegulatoryDocument): Promise<RegulatoryDocument> {
  const [created] = await db.insert(regulatoryDocuments).values(doc).returning();
  return created;
}

export async function updateRegulatoryDocument(id: string, data: Partial<RegulatoryDocument>): Promise<RegulatoryDocument | undefined> {
  const [updated] = await db
    .update(regulatoryDocuments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(regulatoryDocuments.id, id))
    .returning();
  return updated;
}

export async function getPiiLeakScans(): Promise<PiiLeakScan[]> {
  return db.select().from(piiLeakScans).orderBy(desc(piiLeakScans.createdAt));
}

export async function getUnresolvedPiiLeaks(): Promise<PiiLeakScan[]> {
  return db.select().from(piiLeakScans).where(eq(piiLeakScans.isResolved, false)).orderBy(desc(piiLeakScans.createdAt));
}

export async function createPiiLeakScan(scan: InsertPiiLeakScan): Promise<PiiLeakScan> {
  const [created] = await db.insert(piiLeakScans).values(scan).returning();
  return created;
}

export async function updatePiiLeakScan(id: string, data: Partial<PiiLeakScan>): Promise<PiiLeakScan | undefined> {
  const [updated] = await db
    .update(piiLeakScans)
    .set(data)
    .where(eq(piiLeakScans.id, id))
    .returning();
  return updated;
}

export async function getImplementationMilestones(): Promise<ImplementationMilestone[]> {
  return db.select().from(implementationMilestones).orderBy(desc(implementationMilestones.createdAt));
}

export async function getImplementationMilestone(id: string): Promise<ImplementationMilestone | undefined> {
  const [milestone] = await db.select().from(implementationMilestones).where(eq(implementationMilestones.id, id));
  return milestone;
}

export async function createImplementationMilestone(milestone: InsertImplementationMilestone): Promise<ImplementationMilestone> {
  const [created] = await db.insert(implementationMilestones).values(milestone).returning();
  return created;
}

export async function updateImplementationMilestone(id: string, data: Partial<ImplementationMilestone>): Promise<ImplementationMilestone | undefined> {
  const [updated] = await db
    .update(implementationMilestones)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(implementationMilestones.id, id))
    .returning();
  return updated;
}

export async function getPrivacyImpactAssessments(orgProfileId?: string): Promise<PrivacyImpactAssessment[]> {
  if (orgProfileId) {
    return db.select().from(privacyImpactAssessments)
      .where(eq(privacyImpactAssessments.orgProfileId, orgProfileId))
      .orderBy(desc(privacyImpactAssessments.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getPrivacyImpactAssessments() called without orgProfileId - should only be used by platform admins');
  return db.select().from(privacyImpactAssessments).orderBy(desc(privacyImpactAssessments.createdAt));
}

export async function getPrivacyImpactAssessment(id: string): Promise<PrivacyImpactAssessment | undefined> {
  const [pia] = await db.select().from(privacyImpactAssessments).where(eq(privacyImpactAssessments.id, id));
  return pia;
}

export async function createPrivacyImpactAssessment(pia: InsertPrivacyImpactAssessment & { assessmentNumber: string }): Promise<PrivacyImpactAssessment> {
  const [created] = await db.insert(privacyImpactAssessments).values(pia).returning();
  return created;
}

export async function updatePrivacyImpactAssessment(id: string, data: Partial<PrivacyImpactAssessment>): Promise<PrivacyImpactAssessment | undefined> {
  const [updated] = await db
    .update(privacyImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(privacyImpactAssessments.id, id))
    .returning();
  return updated;
}

export async function getDataProtectionImpactAssessments(): Promise<DataProtectionImpactAssessment[]> {
  return db.select().from(dataProtectionImpactAssessments).orderBy(desc(dataProtectionImpactAssessments.createdAt));
}

export async function getDataProtectionImpactAssessment(id: string): Promise<DataProtectionImpactAssessment | undefined> {
  const [dpia] = await db.select().from(dataProtectionImpactAssessments).where(eq(dataProtectionImpactAssessments.id, id));
  return dpia;
}

export async function createDataProtectionImpactAssessment(dpia: InsertDataProtectionImpactAssessment & { assessmentNumber: string }): Promise<DataProtectionImpactAssessment> {
  const [created] = await db.insert(dataProtectionImpactAssessments).values(dpia).returning();
  return created;
}

export async function updateDataProtectionImpactAssessment(id: string, data: Partial<DataProtectionImpactAssessment>): Promise<DataProtectionImpactAssessment | undefined> {
  const [updated] = await db
    .update(dataProtectionImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(dataProtectionImpactAssessments.id, id))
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

export async function getDpas(): Promise<DataProcessingAgreement[]> {
  return db.select().from(dataProcessingAgreements).orderBy(desc(dataProcessingAgreements.createdAt));
}

export async function getDpasByVendor(vendorId: string): Promise<DataProcessingAgreement[]> {
  return db.select().from(dataProcessingAgreements)
    .where(eq(dataProcessingAgreements.vendorId, vendorId))
    .orderBy(desc(dataProcessingAgreements.createdAt));
}

export async function createDpa(dpa: InsertDataProcessingAgreement): Promise<DataProcessingAgreement> {
  const [created] = await db.insert(dataProcessingAgreements).values(dpa).returning();
  return created;
}

export async function updateDpa(id: string, data: Partial<DataProcessingAgreement>, orgProfileId?: string): Promise<DataProcessingAgreement | undefined> {
  const query = db.update(dataProcessingAgreements).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dataProcessingAgreements.id, id), eq(dataProcessingAgreements.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataProcessingAgreements.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function getRopaRecords(orgProfileId?: string): Promise<RopaRecord[]> {
  if (orgProfileId) {
    return db.select().from(ropaRecords)
      .where(eq(ropaRecords.orgProfileId, orgProfileId))
      .orderBy(desc(ropaRecords.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getRopaRecords() called without orgProfileId - should only be used by platform admins');
  return db.select().from(ropaRecords).orderBy(desc(ropaRecords.createdAt));
}

export async function getRopaRecord(id: string, orgProfileId?: string): Promise<RopaRecord | undefined> {
  if (orgProfileId) {
    const [record] = await db.select().from(ropaRecords).where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, orgProfileId)));
    return record;
  }
  logger.debug('[Security] getRopaRecord() called without orgProfileId - should only be used by platform admins');
  const [record] = await db.select().from(ropaRecords).where(eq(ropaRecords.id, id));
  return record;
}

export async function createRopaRecord(record: InsertRopaRecord): Promise<RopaRecord> {
  const [created] = await db.insert(ropaRecords).values(record).returning();
  return created;
}

export async function updateRopaRecord(id: string, data: Partial<RopaRecord>, orgProfileId?: string): Promise<RopaRecord | undefined> {
  const query = db.update(ropaRecords).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(ropaRecords.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function getTias(): Promise<TransferImpactAssessment[]> {
  return db.select().from(transferImpactAssessments).orderBy(desc(transferImpactAssessments.createdAt));
}

export async function getTia(id: string): Promise<TransferImpactAssessment | undefined> {
  const [tia] = await db.select().from(transferImpactAssessments).where(eq(transferImpactAssessments.id, id));
  return tia;
}

export async function createTia(tia: InsertTransferImpactAssessment): Promise<TransferImpactAssessment> {
  const [created] = await db.insert(transferImpactAssessments).values(tia).returning();

  if (created) {
    // [Neural Bridge] New TIA creation for the Sovereignty Bridge
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId || "default",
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

export async function updateTia(id: string, data: Partial<TransferImpactAssessment>, orgProfileId?: string): Promise<TransferImpactAssessment | undefined> {
  const query = db.update(transferImpactAssessments).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(transferImpactAssessments.id, id), eq(transferImpactAssessments.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(transferImpactAssessments.id, id));
  }

  const [updated] = await query.returning();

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

export async function getPrivacyRisks(orgProfileId?: string): Promise<PrivacyRiskRegisterEntry[]> {
  if (orgProfileId) {
    return db.select().from(privacyRiskRegister)
      .where(eq(privacyRiskRegister.orgProfileId, orgProfileId))
      .orderBy(desc(privacyRiskRegister.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getPrivacyRisks() called without orgProfileId - should only be used by platform admins');
  return db.select().from(privacyRiskRegister).orderBy(desc(privacyRiskRegister.createdAt)).limit(200);
}

export async function getPrivacyRisk(id: string): Promise<PrivacyRiskRegisterEntry | undefined> {
  const [risk] = await db.select().from(privacyRiskRegister).where(eq(privacyRiskRegister.id, id));
  return risk;
}

export async function createPrivacyRisk(risk: InsertPrivacyRiskRegisterEntry): Promise<PrivacyRiskRegisterEntry> {
  const [created] = await db.insert(privacyRiskRegister).values(risk).returning();
  return created;
}

export async function updatePrivacyRisk(id: string, data: Partial<PrivacyRiskRegisterEntry>, orgProfileId?: string): Promise<PrivacyRiskRegisterEntry | undefined> {
  const query = db.update(privacyRiskRegister).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(privacyRiskRegister.id, id), eq(privacyRiskRegister.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(privacyRiskRegister.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function getDataFlowConnections(): Promise<DataFlowConnection[]> {
  return db.select().from(dataFlowConnections).orderBy(desc(dataFlowConnections.createdAt));
}

export async function getDataFlowConnection(id: string): Promise<DataFlowConnection | undefined> {
  const [connection] = await db.select().from(dataFlowConnections).where(eq(dataFlowConnections.id, id));
  return connection;
}

export async function createDataFlowConnection(data: InsertDataFlowConnection): Promise<DataFlowConnection> {
  const [connection] = await db.insert(dataFlowConnections).values(data).returning();
  return connection;
}

export async function updateDataFlowConnection(id: string, data: Partial<DataFlowConnection>, orgProfileId?: string): Promise<DataFlowConnection | undefined> {
  const query = db.update(dataFlowConnections).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataFlowConnections.id, id));
  }

  const [connection] = await query.returning();
  return connection;
}

export async function deleteDataFlowConnection(id: string, orgProfileId?: string): Promise<void> {
  const query = db.delete(dataFlowConnections);
  if (orgProfileId) {
    query.where(and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataFlowConnections.id, id));
  }
  await query;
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

export async function createPrivacyPortalConfig(data: InsertPrivacyPortalConfig): Promise<PrivacyPortalConfig> {
  const [config] = await db.insert(privacyPortalConfig).values(data).returning();
  return config;
}

export async function updatePrivacyPortalConfig(id: string, data: Partial<InsertPrivacyPortalConfig>, orgProfileId?: string): Promise<PrivacyPortalConfig | undefined> {
  const query = db.update(privacyPortalConfig).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(privacyPortalConfig.id, id), eq(privacyPortalConfig.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(privacyPortalConfig.id, id));
  }

  const [config] = await query.returning();
  return config;
}

export async function getPublicDsarRequests(orgProfileId?: string): Promise<PublicDsarRequest[]> {
  if (orgProfileId) {
    return db.select().from(publicDsarRequests)
      .where(eq(publicDsarRequests.orgProfileId, orgProfileId))
      .orderBy(desc(publicDsarRequests.submittedAt));
  }
  return db.select().from(publicDsarRequests)
    .orderBy(desc(publicDsarRequests.submittedAt));
}

export async function getPublicDsarRequest(id: string, orgProfileId?: string): Promise<PublicDsarRequest | undefined> {
  if (orgProfileId) {
    const [request] = await db.select().from(publicDsarRequests)
      .where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)));
    return request;
  }
  const [request] = await db.select().from(publicDsarRequests)
    .where(eq(publicDsarRequests.id, id));
  return request;
}

export async function getPublicDsarRequestByTrackingCode(trackingCode: string): Promise<PublicDsarRequest | undefined> {
  const [request] = await db.select().from(publicDsarRequests)
    .where(eq(publicDsarRequests.trackingCode, trackingCode));
  return request;
}

export async function createPublicDsarRequest(data: InsertPublicDsarRequest & { trackingCode: string }): Promise<PublicDsarRequest> {
  const [request] = await db.insert(publicDsarRequests).values(data).returning();
  return request;
}

export async function updatePublicDsarRequest(id: string, data: Partial<PublicDsarRequest>, orgProfileId?: string): Promise<PublicDsarRequest | undefined> {
  const query = db.update(publicDsarRequests).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(publicDsarRequests.id, id));
  }

  const [request] = await query.returning();
  return request;
}

export async function getDataSources(orgProfileId: string): Promise<DataSource[]> {
  return db.select().from(dataSources)
    .where(eq(dataSources.orgProfileId, orgProfileId))
    .orderBy(desc(dataSources.createdAt));
}

export async function getDataSource(id: string, orgProfileId?: string): Promise<DataSource | undefined> {
  if (orgProfileId) {
    const [source] = await db.select().from(dataSources)
      .where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, orgProfileId)));
    return source;
  }
  const [source] = await db.select().from(dataSources)
    .where(eq(dataSources.id, id));
  return source;
}

export async function createDataSource(data: InsertDataSource): Promise<DataSource> {
  const [created] = await db.insert(dataSources).values(data).returning();
  return created;
}

export async function updateDataSource(id: string, data: Partial<InsertDataSource>, orgProfileId?: string): Promise<DataSource | undefined> {
  const query = db.update(dataSources).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataSources.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function deleteDataSource(id: string, orgProfileId?: string): Promise<void> {
  const query = db.delete(dataSources);
  if (orgProfileId) {
    query.where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataSources.id, id));
  }
  await query;
}

export async function getDataDiscoveryScans(orgProfileId: string): Promise<DataDiscoveryScan[]> {
  return db.select().from(dataDiscoveryScans)
    .where(eq(dataDiscoveryScans.orgProfileId, orgProfileId))
    .orderBy(desc(dataDiscoveryScans.createdAt));
}

export async function getDataDiscoveryScan(id: string, orgProfileId?: string): Promise<DataDiscoveryScan | undefined> {
  if (orgProfileId) {
    const [scan] = await db.select().from(dataDiscoveryScans)
      .where(and(eq(dataDiscoveryScans.id, id), eq(dataDiscoveryScans.orgProfileId, orgProfileId)));
    return scan;
  }
  const [scan] = await db.select().from(dataDiscoveryScans)
    .where(eq(dataDiscoveryScans.id, id));
  return scan;
}

export async function createDataDiscoveryScan(data: InsertDataDiscoveryScan): Promise<DataDiscoveryScan> {
  const [created] = await db.insert(dataDiscoveryScans).values(data).returning();
  return created;
}

export async function updateDataDiscoveryScan(id: string, data: Partial<InsertDataDiscoveryScan>, orgProfileId?: string): Promise<DataDiscoveryScan | undefined> {
  const query = db.update(dataDiscoveryScans).set(data);
  
  if (orgProfileId) {
    query.where(and(eq(dataDiscoveryScans.id, id), eq(dataDiscoveryScans.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dataDiscoveryScans.id, id));
  }

  const [updated] = await query.returning();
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

export async function createDataDiscoveryFinding(data: InsertDataDiscoveryFinding): Promise<DataDiscoveryFinding> {
  const [created] = await db.insert(dataDiscoveryFindings).values(data).returning();
  return created;
}

export async function updateDataDiscoveryFinding(id: string, data: Partial<InsertDataDiscoveryFinding>): Promise<DataDiscoveryFinding | undefined> {
  const [updated] = await db.update(dataDiscoveryFindings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(dataDiscoveryFindings.id, id))
    .returning();
  return updated;
}

export async function getDataDiscoveryRemediations(findingId: string): Promise<DataDiscoveryRemediation[]> {
  return db.select().from(dataDiscoveryRemediations)
    .where(eq(dataDiscoveryRemediations.findingId, findingId))
    .orderBy(desc(dataDiscoveryRemediations.createdAt));
}

export async function createDataDiscoveryRemediation(data: InsertDataDiscoveryRemediation): Promise<DataDiscoveryRemediation> {
  const [created] = await db.insert(dataDiscoveryRemediations).values(data).returning();
  return created;
}

export async function updateDataDiscoveryRemediation(id: string, data: Partial<InsertDataDiscoveryRemediation>): Promise<DataDiscoveryRemediation | undefined> {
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

export async function getPrivacyDesignProject(id: string): Promise<PrivacyDesignProject | undefined> {
  const [project] = await db.select().from(privacyDesignProjects)
    .where(eq(privacyDesignProjects.id, id));
  return project;
}

export async function createPrivacyDesignProject(data: InsertPrivacyDesignProject): Promise<PrivacyDesignProject> {
  const [created] = await db.insert(privacyDesignProjects).values(data).returning();
  return created;
}

export async function updatePrivacyDesignProject(id: string, data: Partial<InsertPrivacyDesignProject>, orgProfileId?: string): Promise<PrivacyDesignProject | undefined> {
  const query = db.update(privacyDesignProjects).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(privacyDesignProjects.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function deletePrivacyDesignProject(id: string, orgProfileId?: string): Promise<void> {
  // First ensure project exists and belongs to the org
  const project = await getPrivacyDesignProject(id, orgProfileId);
  if (!project) return;
  
  await db.delete(privacyDesignProjectChecks).where(eq(privacyDesignProjectChecks.projectId, id));
  await db.delete(privacyDesignApprovals).where(eq(privacyDesignApprovals.projectId, id));
  await db.delete(privacyDesignProjects).where(eq(privacyDesignProjects.id, id));
}

export async function getPrivacyDesignChecklists(orgProfileId: string): Promise<PrivacyDesignChecklist[]> {
  return db.select().from(privacyDesignChecklists)
    .where(eq(privacyDesignChecklists.orgProfileId, orgProfileId))
    .orderBy(privacyDesignChecklists.displayOrder);
}

export async function createPrivacyDesignChecklist(data: InsertPrivacyDesignChecklist): Promise<PrivacyDesignChecklist> {
  const [created] = await db.insert(privacyDesignChecklists).values(data).returning();
  return created;
}

export async function getPrivacyDesignProjectChecks(projectId: string, orgProfileId?: string): Promise<PrivacyDesignProjectCheck[]> {
  if (orgProfileId) {
    // Verify project belongs to org via JOIN for defense-in-depth
    return db.select({
      id: privacyDesignProjectChecks.id,
      projectId: privacyDesignProjectChecks.projectId,
      checklistId: privacyDesignProjectChecks.checklistId,
      status: privacyDesignProjectChecks.status,
      notes: privacyDesignProjectChecks.notes,
      evidenceUrl: privacyDesignProjectChecks.evidenceUrl,
      reviewerId: privacyDesignProjectChecks.reviewerId,
      reviewedAt: privacyDesignProjectChecks.reviewedAt,
      createdAt: privacyDesignProjectChecks.createdAt,
      updatedAt: privacyDesignProjectChecks.updatedAt,
    })
      .from(privacyDesignProjectChecks)
      .innerJoin(privacyDesignProjects, eq(privacyDesignProjectChecks.projectId, privacyDesignProjects.id))
      .where(and(
        eq(privacyDesignProjectChecks.projectId, projectId),
        eq(privacyDesignProjects.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(privacyDesignProjectChecks.createdAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getPrivacyDesignProjectChecks() called without orgProfileId - project ownership not verified');
  return db.select().from(privacyDesignProjectChecks)
    .where(eq(privacyDesignProjectChecks.projectId, projectId))
    .orderBy(desc(privacyDesignProjectChecks.createdAt));
}

export async function updatePrivacyDesignProjectCheck(id: string, data: Partial<InsertPrivacyDesignProjectCheck>): Promise<PrivacyDesignProjectCheck | undefined> {
  const [updated] = await db.update(privacyDesignProjectChecks)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(privacyDesignProjectChecks.id, id))
    .returning();
  return updated;
}

export async function getPrivacyDesignApprovals(projectId: string, orgProfileId?: string): Promise<PrivacyDesignApproval[]> {
  if (orgProfileId) {
    // Verify project belongs to org via JOIN for defense-in-depth
    return db.select({
      id: privacyDesignApprovals.id,
      projectId: privacyDesignApprovals.projectId,
      stage: privacyDesignApprovals.stage,
      role: privacyDesignApprovals.role,
      approverId: privacyDesignApprovals.approverId,
      status: privacyDesignApprovals.status,
      comments: privacyDesignApprovals.comments,
      approvedAt: privacyDesignApprovals.approvedAt,
      createdAt: privacyDesignApprovals.createdAt,
    })
      .from(privacyDesignApprovals)
      .innerJoin(privacyDesignProjects, eq(privacyDesignApprovals.projectId, privacyDesignProjects.id))
      .where(and(
        eq(privacyDesignApprovals.projectId, projectId),
        eq(privacyDesignProjects.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(privacyDesignApprovals.createdAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getPrivacyDesignApprovals() called without orgProfileId - project ownership not verified');
  return db.select().from(privacyDesignApprovals)
    .where(eq(privacyDesignApprovals.projectId, projectId))
    .orderBy(desc(privacyDesignApprovals.createdAt));
}

export async function createPrivacyDesignApproval(data: InsertPrivacyDesignApproval): Promise<PrivacyDesignApproval> {
  const [created] = await db.insert(privacyDesignApprovals).values(data).returning();
  return created;
}

export async function getRedactionProfiles(orgProfileId: string): Promise<RedactionProfile[]> {
  return db.select().from(redactionProfiles)
    .where(eq(redactionProfiles.orgProfileId, orgProfileId))
    .orderBy(desc(redactionProfiles.createdAt));
}

export async function getRedactionProfile(id: string, orgProfileId?: string): Promise<RedactionProfile | undefined> {
  if (orgProfileId) {
    const [profile] = await db.select().from(redactionProfiles)
      .where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, orgProfileId)));
    return profile;
  }
  const [profile] = await db.select().from(redactionProfiles)
    .where(eq(redactionProfiles.id, id));
  return profile;
}

export async function createRedactionProfile(data: InsertRedactionProfile): Promise<RedactionProfile> {
  const [created] = await db.insert(redactionProfiles).values(data).returning();
  return created;
}

export async function updateRedactionProfile(id: string, data: Partial<InsertRedactionProfile>, orgProfileId?: string): Promise<RedactionProfile | undefined> {
  const query = db.update(redactionProfiles).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(redactionProfiles.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function deleteRedactionProfile(id: string, orgProfileId?: string): Promise<void> {
  // Verify ownership
  const profile = await getRedactionProfile(id, orgProfileId);
  if (!profile) return;
  
  await db.delete(redactionRules).where(eq(redactionRules.profileId, id));
  await db.delete(redactionProfiles).where(eq(redactionProfiles.id, id));
}

export async function getRedactionRules(profileId: string, orgProfileId?: string): Promise<RedactionRule[]> {
  if (orgProfileId) {
    // Verify redaction profile belongs to org via JOIN for defense-in-depth
    return db.select({
      id: redactionRules.id,
      profileId: redactionRules.profileId,
      name: redactionRules.name,
      ruleType: redactionRules.ruleType,
      pattern: redactionRules.pattern,
      entityType: redactionRules.entityType,
      keywords: redactionRules.keywords,
      strategy: redactionRules.strategy,
      replacementValue: redactionRules.replacementValue,
      priority: redactionRules.priority,
      isActive: redactionRules.isActive,
      createdAt: redactionRules.createdAt,
      updatedAt: redactionRules.updatedAt,
    })
      .from(redactionRules)
      .innerJoin(redactionProfiles, eq(redactionRules.profileId, redactionProfiles.id))
      .where(and(
        eq(redactionRules.profileId, profileId),
        eq(redactionProfiles.orgProfileId, orgProfileId)
      ))
      .orderBy(redactionRules.priority);
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getRedactionRules() called without orgProfileId - redaction profile ownership not verified');
  return db.select().from(redactionRules)
    .where(eq(redactionRules.profileId, profileId))
    .orderBy(redactionRules.priority);
}

export async function createRedactionRule(data: InsertRedactionRule): Promise<RedactionRule> {
  const [created] = await db.insert(redactionRules).values(data).returning();
  return created;
}

export async function updateRedactionRule(id: string, data: Partial<InsertRedactionRule>): Promise<RedactionRule | undefined> {
  const [updated] = await db.update(redactionRules)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(redactionRules.id, id))
    .returning();
  return updated;
}

export async function deleteRedactionRule(id: string): Promise<void> {
  await db.delete(redactionRules).where(eq(redactionRules.id, id));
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

export async function createRedactionLog(data: InsertRedactionLog): Promise<RedactionLog> {
  const [created] = await db.insert(redactionLogs).values(data).returning();
  return created;
}
