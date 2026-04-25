import { db } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { crossPortalEventService } from "../services/crossPortalEventService";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";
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
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  if (resolvedOrgId === "platform") {
    return db.select().from(dsarRequests).orderBy(desc(dsarRequests.createdAt));
  }
  return db
    .select()
    .from(dsarRequests)
    .where(eq(dsarRequests.orgProfileId, resolvedOrgId))
    .orderBy(desc(dsarRequests.createdAt));
}

export async function getDsarRequest(
  id: string,
  orgProfileId?: string,
): Promise<DsarRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause =
    resolvedOrgId === "platform"
      ? eq(dsarRequests.id, id)
      : and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, resolvedOrgId));

  const [dsar] = await db.select().from(dsarRequests).where(whereClause);
  return dsar;
}

export async function createDsarRequest(
  orgProfileId?: string,
  dsar?: InsertDsarRequest & { ticketNumber: string },
): Promise<DsarRequest> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dsarRequests)
    .values({ ...(dsar as any), orgProfileId: resolvedOrgId })
    .returning();

  if (created) {
    // [Neural Bridge] A new DSAR triggers a cross-border signal to verify data lineage
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: created.orgProfileId,
        sourceControlId: "GDPR-ART-15", // Rights Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "DSAR_SUBMITTED",
          ticketNumber: created.ticketNumber,
          requesterType: created.type,
        },
        severity: "medium",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit DSAR signal:", err));
  }

  return created;
}

export async function updateDsarRequest(
  id: string,
  orgProfileId?: string,
  data: Partial<DsarRequest> = {},
): Promise<DsarRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dsarRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, resolvedOrgId)))
    .returning();

  if (updated) {
    if (data.status === "completed") {
      emitPlatformEvent(PLATFORM_EVENTS.DSAR_COMPLETED, updated.orgProfileId || "default", {
        id: updated.id,
        ticketNumber: updated.ticketNumber,
        type: updated.type,
        requesterEmail: updated.requesterEmail,
        status: "completed",
      });
    }

    // [Neural Bridge] Update signal for Rights Management
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: updated.orgProfileId || "default",
        sourceControlId: "GDPR-ART-15",
        sourceJurisdiction: "Global",
        payload: {
          type: "DSAR_UPDATED",
          id: updated.id,
          status: updated.status,
          slaDeadline: updated.deadlineDate,
        },
        severity: updated.status === "at_risk" ? "high" : "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit DSAR update signal:", err));
  }

  return updated;
}

export async function getDsarResponseTemplates(
  orgProfileId?: string,
): Promise<DsarResponseTemplate[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dsarResponseTemplates)
    .where(eq(dsarResponseTemplates.orgProfileId, resolvedOrgId))
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDsarResponseTemplate(
  id: string,
  orgProfileId?: string,
): Promise<DsarResponseTemplate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [template] = await db
    .select()
    .from(dsarResponseTemplates)
    .where(
      and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, resolvedOrgId)),
    );
  return template;
}

export async function getDsarResponseTemplatesByType(
  type: string,
  orgProfileId?: string,
): Promise<DsarResponseTemplate[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dsarResponseTemplates)
    .where(
      and(
        eq(dsarResponseTemplates.type, type as any),
        eq(dsarResponseTemplates.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDefaultDsarResponseTemplate(
  type: string,
  orgProfileId?: string,
): Promise<DsarResponseTemplate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [template] = await db
    .select()
    .from(dsarResponseTemplates)
    .where(
      and(
        eq(dsarResponseTemplates.type, type as any),
        eq(dsarResponseTemplates.isDefault, true),
        eq(dsarResponseTemplates.orgProfileId, resolvedOrgId),
      ),
    );
  return template;
}

export async function createDsarResponseTemplate(
  orgProfileId?: string,
  template?: InsertDsarResponseTemplate,
): Promise<DsarResponseTemplate> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dsarResponseTemplates)
    .values({ ...(template as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDsarResponseTemplate(
  id: string,
  orgProfileId?: string,
  data: Partial<DsarResponseTemplate> = {},
): Promise<DsarResponseTemplate | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dsarResponseTemplates)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, resolvedOrgId)),
    )
    .returning();
  return updated;
}

export async function deleteDsarResponseTemplate(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(dsarResponseTemplates)
    .where(
      and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, resolvedOrgId)),
    );
}

export async function getDataInventory(orgProfileId?: string): Promise<DataInventoryItem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataInventory)
    .where(eq(dataInventory.orgProfileId, resolvedOrgId))
    .orderBy(dataInventory.category);
}

export async function getDataInventoryItem(
  id: string,
  orgProfileId?: string,
): Promise<DataInventoryItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db
    .select()
    .from(dataInventory)
    .where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, resolvedOrgId)));
  return item;
}

export async function createDataInventoryItem(
  orgProfileId?: string,
  item?: InsertDataInventoryItem,
): Promise<DataInventoryItem> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataInventory)
    .values({ ...(item as any), orgProfileId: resolvedOrgId })
    .returning();

  if (created) {
    // [Neural Bridge] New discovery item triggers a "Discovery Bridge" signal for Shadow Auditing
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: created.orgProfileId,
        sourceControlId: "NIST-CP-9", // Discovery Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "DATA_DISCOVERY_COMPLETED",
          itemId: created.id,
          category: created.category,
          sensitivity: created.sensitivityLevel,
        },
        severity: created.sensitivityLevel === "high" ? "high" : "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Inventory signal:", err));
  }

  return created;
}

export async function updateDataInventoryItem(
  id: string,
  orgProfileId?: string,
  data: Partial<DataInventoryItem> = {},
): Promise<DataInventoryItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataInventory)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, resolvedOrgId)))
    .returning();

  if (updated) {
    // [Neural Bridge] Update signal for Discovery Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: updated.orgProfileId || "default",
        sourceControlId: "NIST-CP-9",
        sourceJurisdiction: "Global",
        payload: {
          type: "DATA_INVENTORY_UPDATED",
          itemId: updated.id,
          category: updated.category,
          sensitivity: updated.sensitivityLevel,
        },
        severity: updated.sensitivityLevel === "high" ? "high" : "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Inventory update signal:", err));

    // [Neural Bridge] Detect Data Residency mutation for the Sovereignty Bridge
    if (data.residency || data.storageLocation) {
      crossPortalEventService
        .emitCrossBorderSignal({
          orgProfileId: updated.orgProfileId || "default",
          sourceControlId: "NDPA-ART-41", // Sovereignty Bridge
          sourceJurisdiction: "Global",
          payload: {
            type: "DATA_RESIDENCY_MUTATED",
            itemId: updated.id,
            previousResidency: (updated as any)._previousResidency || "unknown",
            newResidency: updated.residency,
          },
          severity: "critical",
        })
        .catch((err) =>
          logger.error("[NeuralBridge] Failed to emit Residency Mutation signal:", err),
        );
    }
  }

  return updated;
}

export async function deleteDataInventoryItem(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(dataInventory)
    .where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, resolvedOrgId)));
}

export async function getEncryptionKeys(orgProfileId?: string): Promise<EncryptionKey[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(encryptionKeys)
    .where(eq(encryptionKeys.orgProfileId, resolvedOrgId))
    .orderBy(desc(encryptionKeys.createdAt));
}

export async function getEncryptionKey(
  id: string,
  orgProfileId?: string,
): Promise<EncryptionKey | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .select()
    .from(encryptionKeys)
    .where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.orgProfileId, resolvedOrgId)));
  return key;
}

export async function createEncryptionKey(
  orgProfileId?: string,
  key?: InsertEncryptionKey,
): Promise<EncryptionKey> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(encryptionKeys)
    .values({ ...(key as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function deleteEncryptionKey(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .update(encryptionKeys)
    .set({ isActive: false, deletedAt: new Date() })
    .where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.orgProfileId, resolvedOrgId)));
}

export async function getBiometricConsents(orgProfileId?: string): Promise<BiometricConsent[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(biometricConsents)
    .where(eq(biometricConsents.orgProfileId, resolvedOrgId))
    .orderBy(desc(biometricConsents.createdAt));
}

export async function getBiometricConsentByEmail(
  email: string,
  orgProfileId?: string,
): Promise<BiometricConsent | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [consent] = await db
    .select()
    .from(biometricConsents)
    .where(
      and(eq(biometricConsents.email, email), eq(biometricConsents.orgProfileId, resolvedOrgId)),
    );
  return consent;
}

export async function createBiometricConsent(
  orgProfileId?: string,
  consent?: InsertBiometricConsent,
): Promise<BiometricConsent> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(biometricConsents)
    .values({ ...(consent as any), orgProfileId: resolvedOrgId })
    .returning();

  if (created) {
    // [Neural Bridge] New biometric consent affects privacy assurance (GDPR Art 7)
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: created.orgProfileId,
        sourceControlId: "GDPR-ART-7", // Consent Bridge
        sourceJurisdiction: "Global",
        payload: {
          type: "CONSENT_GRANTED",
          consentType: "biometric",
          email: created.email,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Biometric Consent signal:", err));
  }

  return created;
}

export async function updateBiometricConsent(
  id: string,
  orgProfileId?: string,
  data: Partial<BiometricConsent> = {},
): Promise<BiometricConsent | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [updated] = await db
    .update(biometricConsents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(biometricConsents.id, id), eq(biometricConsents.orgProfileId, resolvedOrgId)))
    .returning();

  if (updated && data.status === "withdrawn") {
    // [Neural Bridge] Consent withdrawal triggers a predictive legal basis gap
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: updated.orgProfileId || "default",
        sourceControlId: "GDPR-ART-7",
        sourceJurisdiction: "Global",
        payload: {
          type: "CONSENT_WITHDRAWN",
          consentType: "biometric",
          email: updated.email,
        },
        severity: "high",
      })
      .catch((err) =>
        logger.error("[NeuralBridge] Failed to emit Consent Withdrawal signal:", err),
      );
  }

  return updated;
}

export async function getCookieConsents(orgProfileId?: string): Promise<CookieConsent[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(cookieConsents)
    .where(eq(cookieConsents.orgProfileId, resolvedOrgId))
    .orderBy(desc(cookieConsents.createdAt));
}

export async function getCookieConsentBySession(
  sessionId: string,
  orgProfileId?: string,
): Promise<CookieConsent | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [consent] = await db
    .select()
    .from(cookieConsents)
    .where(
      and(eq(cookieConsents.sessionId, sessionId), eq(cookieConsents.orgProfileId, resolvedOrgId)),
    );
  return consent;
}

export async function createCookieConsent(
  orgProfileId?: string,
  consent?: InsertCookieConsent,
): Promise<CookieConsent> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(cookieConsents)
    .values({ ...(consent as any), orgProfileId: resolvedOrgId })
    .returning();

  if (created) {
    // [Neural Bridge] Cookie consent mutation for the Rights Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: created.orgProfileId,
        sourceControlId: "GDPR-ART-7",
        sourceJurisdiction: "Global",
        payload: {
          type: "COOKIE_CONSENT_MUTATED",
          sessionId: created.sessionId,
          preferences: created.preferences,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Cookie Consent signal:", err));
  }

  return created;
}

export async function updateCookieConsent(
  id: string,
  orgProfileId?: string,
  data: Partial<CookieConsent> = {},
): Promise<CookieConsent | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(cookieConsents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(cookieConsents.id, id), eq(cookieConsents.orgProfileId, resolvedOrgId)))
    .returning();

  if (updated) {
    // [Neural Bridge] Update signal for Cookie Consent Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: (updated as any).orgProfileId || "default",
        sourceControlId: "GDPR-ART-7",
        sourceJurisdiction: "Global",
        payload: {
          type: "COOKIE_CONSENT_MUTATED",
          sessionId: updated.sessionId,
          preferences: updated.preferences,
        },
        severity: "low",
      })
      .catch((err) =>
        logger.error("[NeuralBridge] Failed to emit Cookie Consent update signal:", err),
      );
  }

  return updated;
}

export async function getPrivacyControls(orgProfileId?: string): Promise<PrivacyControl[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyControls)
    .where(eq(privacyControls.orgProfileId, resolvedOrgId))
    .orderBy(desc(privacyControls.createdAt));
}

export async function getPrivacyControl(
  id: string,
  orgProfileId?: string,
): Promise<PrivacyControl | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .select()
    .from(privacyControls)
    .where(and(eq(privacyControls.id, id), eq(privacyControls.orgProfileId, resolvedOrgId)));
  return control;
}

export async function getPrivacyControlByControlId(
  controlId: string,
  orgProfileId?: string,
): Promise<PrivacyControl | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [control] = await db
    .select()
    .from(privacyControls)
    .where(
      and(
        eq(privacyControls.controlId, controlId),
        eq(privacyControls.orgProfileId, resolvedOrgId),
      ),
    );
  return control;
}

export async function createPrivacyControl(
  orgProfileId?: string,
  control?: InsertPrivacyControl,
): Promise<PrivacyControl> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyControls)
    .values({ ...(control as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePrivacyControl(
  id: string,
  orgProfileId?: string,
  data: Partial<PrivacyControl> = {},
): Promise<PrivacyControl | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyControls)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyControls.id, id), eq(privacyControls.orgProfileId, resolvedOrgId)))
    .returning();

  if (updated && (data.status === "verified" || data.status === "implemented")) {
    emitPlatformEvent(
      data.status === "verified"
        ? PLATFORM_EVENTS.CONTROL_VERIFIED
        : PLATFORM_EVENTS.CONTROL_IMPLEMENTED,
      updated.orgProfileId || "default",
      {
        controlId: updated.id,
        controlName: updated.title,
        framework: updated.framework,
        status: data.status,
      },
    );
  }

  return updated;
}

export async function getControlEvidence(
  controlId: string,
  orgProfileId?: string,
): Promise<ControlEvidence[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(controlEvidence)
    .where(
      and(
        eq(controlEvidence.controlId, controlId),
        eq(controlEvidence.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(controlEvidence.createdAt));
}

export async function createControlEvidence(
  orgProfileId: string,
  evidence: InsertControlEvidence,
): Promise<ControlEvidence> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(controlEvidence)
    .values({ ...evidence, orgProfileId })
    .returning();
  return created;
}

export async function updateControlEvidence(
  id: string,
  orgProfileId: string,
  data: Partial<ControlEvidence>,
): Promise<ControlEvidence | undefined> {
  const [updated] = await db
    .update(controlEvidence)
    .set(data)
    .where(and(eq(controlEvidence.id, id), eq(controlEvidence.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteControlEvidence(id: string, orgProfileId: string): Promise<boolean> {
  const result = await db
    .delete(controlEvidence)
    .where(and(eq(controlEvidence.id, id), eq(controlEvidence.orgProfileId, orgProfileId)))
    .returning();
  return result.length > 0;
}

export async function getControlAssessments(
  controlId: string,
  orgProfileId?: string,
): Promise<ControlAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(controlAssessments)
    .where(
      and(
        eq(controlAssessments.controlId, controlId),
        eq(controlAssessments.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(controlAssessments.createdAt));
}

export async function createControlAssessment(
  orgProfileId: string,
  assessment: InsertControlAssessment,
): Promise<ControlAssessment> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(controlAssessments)
    .values({ ...assessment, orgProfileId })
    .returning();
  return created;
}

export async function getPrivacyLinterScans(orgProfileId?: string): Promise<PrivacyLinterScan[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyLinterScans)
    .where(eq(privacyLinterScans.orgProfileId, resolvedOrgId))
    .orderBy(desc(privacyLinterScans.createdAt));
}

export async function createPrivacyLinterScan(
  orgProfileId?: string,
  scan?: InsertPrivacyLinterScan,
): Promise<PrivacyLinterScan> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyLinterScans)
    .values({ ...(scan as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function getDataLabels(orgProfileId?: string): Promise<DataLabel[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataLabels)
    .where(eq(dataLabels.orgProfileId, resolvedOrgId))
    .orderBy(desc(dataLabels.createdAt));
}

export async function getDataLabel(
  id: string,
  orgProfileId?: string,
): Promise<DataLabel | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [label] = await db
    .select()
    .from(dataLabels)
    .where(and(eq(dataLabels.id, id), eq(dataLabels.orgProfileId, resolvedOrgId)));
  return label;
}

export async function createDataLabel(
  orgProfileId?: string,
  label?: InsertDataLabel,
): Promise<DataLabel> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataLabels)
    .values({ ...(label as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDataLabel(
  id: string,
  orgProfileId?: string,
  data: Partial<DataLabel> = {},
): Promise<DataLabel | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataLabels)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataLabels.id, id), eq(dataLabels.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPermissionAudits(orgProfileId?: string): Promise<PermissionAudit[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(permissionAudits)
    .where(eq(permissionAudits.orgProfileId, resolvedOrgId))
    .orderBy(desc(permissionAudits.createdAt));
}

export async function getPermissionAuditViolations(
  orgProfileId?: string,
): Promise<PermissionAudit[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(permissionAudits)
    .where(
      and(eq(permissionAudits.isViolation, true), eq(permissionAudits.orgProfileId, resolvedOrgId)),
    )
    .orderBy(desc(permissionAudits.createdAt));
}

export async function createPermissionAudit(
  orgProfileId?: string,
  audit?: InsertPermissionAudit,
): Promise<PermissionAudit> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(permissionAudits)
    .values({ ...(audit as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePermissionAudit(
  id: string,
  orgProfileId?: string,
  data: Partial<PermissionAudit> = {},
): Promise<PermissionAudit | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(permissionAudits)
    .set(data)
    .where(and(eq(permissionAudits.id, id), eq(permissionAudits.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPrivacyArchitectureComponents(
  orgProfileId?: string,
): Promise<PrivacyArchitecture[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyArchitecture)
    .where(eq(privacyArchitecture.orgProfileId, resolvedOrgId))
    .orderBy(desc(privacyArchitecture.createdAt));
}

export async function getPrivacyArchitectureComponent(
  id: string,
  orgProfileId?: string,
): Promise<PrivacyArchitecture | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [component] = await db
    .select()
    .from(privacyArchitecture)
    .where(
      and(eq(privacyArchitecture.id, id), eq(privacyArchitecture.orgProfileId, resolvedOrgId)),
    );
  return component;
}

export async function createPrivacyArchitectureComponent(
  orgProfileId?: string,
  component?: InsertPrivacyArchitecture,
): Promise<PrivacyArchitecture> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyArchitecture)
    .values({ ...(component as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePrivacyArchitectureComponent(
  id: string,
  orgProfileId?: string,
  data: Partial<PrivacyArchitecture> = {},
): Promise<PrivacyArchitecture | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyArchitecture)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyArchitecture.id, id), eq(privacyArchitecture.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getRegulatoryDocuments(orgProfileId?: string): Promise<RegulatoryDocument[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(regulatoryDocuments)
    .where(eq(regulatoryDocuments.orgProfileId, resolvedOrgId))
    .orderBy(desc(regulatoryDocuments.createdAt));
}

export async function getRegulatoryDocument(
  id: string,
  orgProfileId?: string,
): Promise<RegulatoryDocument | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [doc] = await db
    .select()
    .from(regulatoryDocuments)
    .where(
      and(eq(regulatoryDocuments.id, id), eq(regulatoryDocuments.orgProfileId, resolvedOrgId)),
    );
  return doc;
}

export async function createRegulatoryDocument(
  orgProfileId?: string,
  doc?: InsertRegulatoryDocument,
): Promise<RegulatoryDocument> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(regulatoryDocuments)
    .values({ ...(doc as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateRegulatoryDocument(
  id: string,
  orgProfileId?: string,
  data: Partial<RegulatoryDocument> = {},
): Promise<RegulatoryDocument | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(regulatoryDocuments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(regulatoryDocuments.id, id), eq(regulatoryDocuments.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getPiiLeakScans(orgProfileId?: string): Promise<PiiLeakScan[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(piiLeakScans)
    .where(eq(piiLeakScans.orgProfileId, resolvedOrgId))
    .orderBy(desc(piiLeakScans.createdAt));
}

export async function getUnresolvedPiiLeaks(orgProfileId?: string): Promise<PiiLeakScan[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(piiLeakScans)
    .where(and(eq(piiLeakScans.isResolved, false), eq(piiLeakScans.orgProfileId, resolvedOrgId)))
    .orderBy(desc(piiLeakScans.createdAt));
}

export async function createPiiLeakScan(
  orgProfileId?: string,
  scan?: InsertPiiLeakScan,
): Promise<PiiLeakScan> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(piiLeakScans)
    .values({ ...(scan as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePiiLeakScan(
  id: string,
  orgProfileId?: string,
  data: Partial<PiiLeakScan> = {},
): Promise<PiiLeakScan | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(piiLeakScans)
    .set(data)
    .where(and(eq(piiLeakScans.id, id), eq(piiLeakScans.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getImplementationMilestones(
  orgProfileId?: string,
): Promise<ImplementationMilestone[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(implementationMilestones)
    .where(eq(implementationMilestones.orgProfileId, resolvedOrgId))
    .orderBy(desc(implementationMilestones.createdAt));
}

export async function getImplementationMilestone(
  id: string,
  orgProfileId?: string,
): Promise<ImplementationMilestone | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [milestone] = await db
    .select()
    .from(implementationMilestones)
    .where(
      and(
        eq(implementationMilestones.id, id),
        eq(implementationMilestones.orgProfileId, resolvedOrgId),
      ),
    );
  return milestone;
}

export async function createImplementationMilestone(
  orgProfileId?: string,
  milestone?: InsertImplementationMilestone,
): Promise<ImplementationMilestone> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(implementationMilestones)
    .values({ ...(milestone as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateImplementationMilestone(
  id: string,
  orgProfileId?: string,
  data: Partial<ImplementationMilestone> = {},
): Promise<ImplementationMilestone | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(implementationMilestones)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(implementationMilestones.id, id),
        eq(implementationMilestones.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getPrivacyImpactAssessments(
  orgProfileId?: string,
): Promise<PrivacyImpactAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyImpactAssessments)
    .where(eq(privacyImpactAssessments.orgProfileId, resolvedOrgId))
    .orderBy(desc(privacyImpactAssessments.createdAt));
}

export async function getPrivacyImpactAssessment(
  id: string,
  orgProfileId?: string,
): Promise<PrivacyImpactAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [pia] = await db
    .select()
    .from(privacyImpactAssessments)
    .where(
      and(
        eq(privacyImpactAssessments.id, id),
        eq(privacyImpactAssessments.orgProfileId, resolvedOrgId),
      ),
    );
  return pia;
}

export async function createPrivacyImpactAssessment(
  orgProfileId?: string,
  pia?: InsertPrivacyImpactAssessment & { assessmentNumber: string },
): Promise<PrivacyImpactAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyImpactAssessments)
    .values({ ...(pia as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePrivacyImpactAssessment(
  id: string,
  orgProfileId?: string,
  data: Partial<PrivacyImpactAssessment> = {},
): Promise<PrivacyImpactAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(privacyImpactAssessments.id, id),
        eq(privacyImpactAssessments.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getDataProtectionImpactAssessments(
  orgProfileId?: string,
): Promise<DataProtectionImpactAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataProtectionImpactAssessments)
    .where(eq(dataProtectionImpactAssessments.orgProfileId, resolvedOrgId))
    .orderBy(desc(dataProtectionImpactAssessments.createdAt));
}

export async function getDataProtectionImpactAssessment(
  id: string,
  orgProfileId?: string,
): Promise<DataProtectionImpactAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [dpia] = await db
    .select()
    .from(dataProtectionImpactAssessments)
    .where(
      and(
        eq(dataProtectionImpactAssessments.id, id),
        eq(dataProtectionImpactAssessments.orgProfileId, resolvedOrgId),
      ),
    );
  return dpia;
}

export async function createDataProtectionImpactAssessment(
  orgProfileId?: string,
  dpia?: InsertDataProtectionImpactAssessment & { assessmentNumber: string },
): Promise<DataProtectionImpactAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataProtectionImpactAssessments)
    .values({ ...(dpia as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDataProtectionImpactAssessment(
  id: string,
  orgProfileId?: string,
  data: Partial<DataProtectionImpactAssessment> = {},
): Promise<DataProtectionImpactAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataProtectionImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(dataProtectionImpactAssessments.id, id),
        eq(dataProtectionImpactAssessments.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getCookieCategories(): Promise<CookieCategory[]> {
  return db.select().from(cookieCategories).orderBy(cookieCategories.name);
}

export async function createCookieCategory(
  category: InsertCookieCategory,
): Promise<CookieCategory> {
  const [created] = await db.insert(cookieCategories).values(category).returning();
  return created;
}

export async function updateCookieCategory(
  id: string,
  data: Partial<CookieCategory>,
): Promise<CookieCategory | undefined> {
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

export async function getDpas(orgProfileId?: string): Promise<DataProcessingAgreement[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataProcessingAgreements)
    .where(eq(dataProcessingAgreements.orgProfileId, resolvedOrgId))
    .orderBy(desc(dataProcessingAgreements.createdAt));
}

export async function getDpasByVendor(
  vendorId: string,
  orgProfileId?: string,
): Promise<DataProcessingAgreement[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataProcessingAgreements)
    .where(
      and(
        eq(dataProcessingAgreements.vendorId, vendorId),
        eq(dataProcessingAgreements.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(dataProcessingAgreements.createdAt));
}

export async function createDpa(
  orgProfileId?: string,
  dpa?: InsertDataProcessingAgreement,
): Promise<DataProcessingAgreement> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataProcessingAgreements)
    .values({ ...(dpa as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDpa(
  id: string,
  orgProfileId?: string,
  data: Partial<DataProcessingAgreement> = {},
): Promise<DataProcessingAgreement | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataProcessingAgreements)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(dataProcessingAgreements.id, id),
        eq(dataProcessingAgreements.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getRopaRecords(orgProfileId?: string): Promise<RopaRecord[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(ropaRecords)
    .where(eq(ropaRecords.orgProfileId, resolvedOrgId))
    .orderBy(desc(ropaRecords.createdAt));
}

export async function getRopaRecord(
  id: string,
  orgProfileId?: string,
): Promise<RopaRecord | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [record] = await db
    .select()
    .from(ropaRecords)
    .where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, resolvedOrgId)));
  return record;
}

export async function createRopaRecord(
  orgProfileId?: string,
  record?: InsertRopaRecord,
): Promise<RopaRecord> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(ropaRecords)
    .values({ ...(record as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateRopaRecord(
  id: string,
  orgProfileId?: string,
  data: Partial<RopaRecord> = {},
): Promise<RopaRecord | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(ropaRecords)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getTias(orgProfileId?: string): Promise<TransferImpactAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(transferImpactAssessments)
    .where(eq(transferImpactAssessments.orgProfileId, resolvedOrgId))
    .orderBy(desc(transferImpactAssessments.createdAt));
}

export async function getTia(
  id: string,
  orgProfileId?: string,
): Promise<TransferImpactAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [tia] = await db
    .select()
    .from(transferImpactAssessments)
    .where(
      and(
        eq(transferImpactAssessments.id, id),
        eq(transferImpactAssessments.orgProfileId, resolvedOrgId),
      ),
    );
  return tia;
}

export async function createTia(
  orgProfileId?: string,
  tia?: InsertTransferImpactAssessment,
): Promise<TransferImpactAssessment> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(transferImpactAssessments)
    .values({ ...(tia as any), orgProfileId: resolvedOrgId })
    .returning();

  if (created) {
    // [Neural Bridge] New TIA creation for the Sovereignty Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: created.orgProfileId,
        sourceControlId: "GDPR-ART-44", // Transfer Bridge
        sourceJurisdiction: "EU",
        payload: {
          type: "TIA_CREATED",
          tiaId: created.id,
          transferType: created.transferType,
          destinationCountry: created.destinationCountry,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit TIA signal:", err));
  }

  return created;
}

export async function updateTia(
  id: string,
  orgProfileId?: string,
  data: Partial<TransferImpactAssessment> = {},
): Promise<TransferImpactAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(transferImpactAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(transferImpactAssessments.id, id),
        eq(transferImpactAssessments.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();

  if (updated) {
    // [Neural Bridge] TIA completion result updates the Sovereignty Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: updated.orgProfileId || "default",
        sourceControlId: "GDPR-ART-44",
        sourceJurisdiction: "EU",
        payload: {
          type: "TIA_COMPLETED",
          tiaId: updated.id,
          status: updated.status,
          riskLevel: (updated as any).riskLevel,
        },
        severity: updated.status === "failed" ? "critical" : "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit TIA update signal:", err));
  }

  return updated;
}

export async function getPrivacyRisks(orgProfileId?: string): Promise<PrivacyRiskRegisterEntry[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyRiskRegister)
    .where(eq(privacyRiskRegister.orgProfileId, resolvedOrgId))
    .orderBy(desc(privacyRiskRegister.createdAt));
}

export async function getPrivacyRisk(
  id: string,
  orgProfileId?: string,
): Promise<PrivacyRiskRegisterEntry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [risk] = await db
    .select()
    .from(privacyRiskRegister)
    .where(
      and(eq(privacyRiskRegister.id, id), eq(privacyRiskRegister.orgProfileId, resolvedOrgId)),
    );
  return risk;
}

export async function createPrivacyRisk(
  orgProfileId?: string,
  risk?: InsertPrivacyRiskRegisterEntry,
): Promise<PrivacyRiskRegisterEntry> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyRiskRegister)
    .values({ ...(risk as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePrivacyRisk(
  id: string,
  orgProfileId?: string,
  data: Partial<PrivacyRiskRegisterEntry> = {},
): Promise<PrivacyRiskRegisterEntry | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyRiskRegister)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyRiskRegister.id, id), eq(privacyRiskRegister.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getDataFlowConnections(orgProfileId?: string): Promise<DataFlowConnection[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataFlowConnections)
    .where(eq(dataFlowConnections.orgProfileId, resolvedOrgId))
    .orderBy(desc(dataFlowConnections.createdAt));
}

export async function getDataFlowConnection(
  id: string,
  orgProfileId?: string,
): Promise<DataFlowConnection | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [connection] = await db
    .select()
    .from(dataFlowConnections)
    .where(
      and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, resolvedOrgId)),
    );
  return connection;
}

export async function createDataFlowConnection(
  orgProfileId?: string,
  data?: InsertDataFlowConnection,
): Promise<DataFlowConnection> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [connection] = await db
    .insert(dataFlowConnections)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return connection;
}

export async function updateDataFlowConnection(
  id: string,
  orgProfileId?: string,
  data: Partial<DataFlowConnection> = {},
): Promise<DataFlowConnection | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [connection] = await db
    .update(dataFlowConnections)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, resolvedOrgId)))
    .returning();
  return connection;
}

export async function deleteDataFlowConnection(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(dataFlowConnections)
    .where(
      and(eq(dataFlowConnections.id, id), eq(dataFlowConnections.orgProfileId, resolvedOrgId)),
    );
}

export async function getPrivacyPortalConfig(
  orgProfileId?: string,
): Promise<PrivacyPortalConfig | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(privacyPortalConfig)
    .where(eq(privacyPortalConfig.orgProfileId, resolvedOrgId));
  return config;
}

export async function getPrivacyPortalConfigByOrgSlug(
  orgSlug: string,
): Promise<PrivacyPortalConfig | undefined> {
  const [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.orgSlug, orgSlug));
  if (!org) return undefined;

  const [config] = await db
    .select()
    .from(privacyPortalConfig)
    .where(eq(privacyPortalConfig.orgProfileId, org.id));
  return config;
}

export async function createPrivacyPortalConfig(
  orgProfileId?: string,
  data?: InsertPrivacyPortalConfig,
): Promise<PrivacyPortalConfig> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .insert(privacyPortalConfig)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return config;
}

export async function updatePrivacyPortalConfig(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertPrivacyPortalConfig> = {},
): Promise<PrivacyPortalConfig | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .update(privacyPortalConfig)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyPortalConfig.id, id), eq(privacyPortalConfig.orgProfileId, resolvedOrgId)))
    .returning();
  return config;
}

export async function getPublicDsarRequests(orgProfileId?: string): Promise<PublicDsarRequest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  if (resolvedOrgId === "platform") {
    return db.select().from(publicDsarRequests).orderBy(desc(publicDsarRequests.submittedAt));
  }
  return db
    .select()
    .from(publicDsarRequests)
    .where(eq(publicDsarRequests.orgProfileId, resolvedOrgId))
    .orderBy(desc(publicDsarRequests.submittedAt));
}

export async function getPublicDsarRequest(
  id: string,
  orgProfileId?: string,
): Promise<PublicDsarRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause =
    resolvedOrgId === "platform"
      ? eq(publicDsarRequests.id, id)
      : and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, resolvedOrgId));

  const [request] = await db.select().from(publicDsarRequests).where(whereClause);
  return request;
}

export async function getPublicDsarRequestByTrackingCode(
  trackingCode: string,
): Promise<PublicDsarRequest | undefined> {
  const [request] = await db
    .select()
    .from(publicDsarRequests)
    .where(eq(publicDsarRequests.trackingCode, trackingCode));
  return request;
}

export async function createPublicDsarRequest(
  orgProfileId?: string,
  data?: InsertPublicDsarRequest & { trackingCode: string },
): Promise<PublicDsarRequest> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db
    .insert(publicDsarRequests)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return request;
}

export async function updatePublicDsarRequest(
  id: string,
  orgProfileId?: string,
  data: Partial<PublicDsarRequest> = {},
): Promise<PublicDsarRequest | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db
    .update(publicDsarRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, resolvedOrgId)))
    .returning();
  return request;
}

export async function getDataSources(orgProfileId?: string): Promise<DataSource[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataSources)
    .where(eq(dataSources.orgProfileId, resolvedOrgId))
    .orderBy(desc(dataSources.createdAt));
}

export async function getDataSource(
  id: string,
  orgProfileId?: string,
): Promise<DataSource | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [source] = await db
    .select()
    .from(dataSources)
    .where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, resolvedOrgId)));
  return source;
}

export async function createDataSource(
  orgProfileId?: string,
  data?: InsertDataSource,
): Promise<DataSource> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataSources)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDataSource(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertDataSource> = {},
): Promise<DataSource | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataSources)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteDataSource(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(dataSources)
    .where(and(eq(dataSources.id, id), eq(dataSources.orgProfileId, resolvedOrgId)));
}

export async function getDataDiscoveryScans(orgProfileId?: string): Promise<DataDiscoveryScan[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(dataDiscoveryScans)
    .where(eq(dataDiscoveryScans.orgProfileId, resolvedOrgId))
    .orderBy(desc(dataDiscoveryScans.createdAt));
}

export async function getDataDiscoveryScan(
  id: string,
  orgProfileId?: string,
): Promise<DataDiscoveryScan | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [scan] = await db
    .select()
    .from(dataDiscoveryScans)
    .where(and(eq(dataDiscoveryScans.id, id), eq(dataDiscoveryScans.orgProfileId, resolvedOrgId)));
  return scan;
}

export async function createDataDiscoveryScan(
  orgProfileId?: string,
  data?: InsertDataDiscoveryScan,
): Promise<DataDiscoveryScan> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataDiscoveryScans)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDataDiscoveryScan(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertDataDiscoveryScan> = {},
): Promise<DataDiscoveryScan | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataDiscoveryScans)
    .set(data)
    .where(and(eq(dataDiscoveryScans.id, id), eq(dataDiscoveryScans.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getDataDiscoveryFindings(
  orgProfileId?: string,
  filters?: { scanId?: string; severity?: string; status?: string; dataType?: string },
): Promise<DataDiscoveryFinding[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const conditions: any[] = [eq(dataDiscoveryFindings.orgProfileId, resolvedOrgId)];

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

  return db
    .select()
    .from(dataDiscoveryFindings)
    .where(and(...conditions))
    .orderBy(desc(dataDiscoveryFindings.createdAt));
}

export async function createDataDiscoveryFinding(
  orgProfileId?: string,
  data?: InsertDataDiscoveryFinding,
): Promise<DataDiscoveryFinding> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(dataDiscoveryFindings)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDataDiscoveryFinding(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertDataDiscoveryFinding> = {},
): Promise<DataDiscoveryFinding | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataDiscoveryFindings)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(dataDiscoveryFindings.id, id), eq(dataDiscoveryFindings.orgProfileId, resolvedOrgId)),
    )
    .returning();
  return updated;
}

export async function getDataDiscoveryRemediations(
  findingId: string,
  orgProfileId?: string,
): Promise<DataDiscoveryRemediation[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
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
    .innerJoin(
      dataDiscoveryFindings,
      eq(dataDiscoveryRemediations.findingId, dataDiscoveryFindings.id),
    )
    .where(
      and(
        eq(dataDiscoveryRemediations.findingId, findingId),
        eq(dataDiscoveryFindings.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(dataDiscoveryRemediations.createdAt));
}

export async function createDataDiscoveryRemediation(
  orgProfileId?: string,
  data?: InsertDataDiscoveryRemediation,
): Promise<DataDiscoveryRemediation> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Ensure the finding belongs to the same org
  const [finding] = await db
    .select()
    .from(dataDiscoveryFindings)
    .where(
      and(
        eq(dataDiscoveryFindings.id, (data as any).findingId),
        eq(dataDiscoveryFindings.orgProfileId, resolvedOrgId),
      ),
    );
  if (!finding) throw new Error("Invalid findingId or cross-tenant access denied");

  const [created] = await db
    .insert(dataDiscoveryRemediations)
    .values(data as any)
    .returning();
  return created;
}

export async function updateDataDiscoveryRemediation(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertDataDiscoveryRemediation> = {},
): Promise<DataDiscoveryRemediation | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify finding belongs to org
  const [existing] = await db
    .select()
    .from(dataDiscoveryRemediations)
    .innerJoin(
      dataDiscoveryFindings,
      eq(dataDiscoveryRemediations.findingId, dataDiscoveryFindings.id),
    )
    .where(
      and(
        eq(dataDiscoveryRemediations.id, id),
        eq(dataDiscoveryFindings.orgProfileId, resolvedOrgId),
      ),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(dataDiscoveryRemediations)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(dataDiscoveryRemediations.id, id))
    .returning();
  return updated;
}

export async function getPrivacyDesignProjects(
  orgProfileId?: string,
): Promise<PrivacyDesignProject[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyDesignProjects)
    .where(eq(privacyDesignProjects.orgProfileId, resolvedOrgId))
    .orderBy(desc(privacyDesignProjects.createdAt));
}

export async function getPrivacyDesignProject(
  id: string,
  orgProfileId?: string,
): Promise<PrivacyDesignProject | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [project] = await db
    .select()
    .from(privacyDesignProjects)
    .where(
      and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, resolvedOrgId)),
    );
  return project;
}

export async function createPrivacyDesignProject(
  orgProfileId?: string,
  data?: InsertPrivacyDesignProject,
): Promise<PrivacyDesignProject> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyDesignProjects)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updatePrivacyDesignProject(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertPrivacyDesignProject> = {},
): Promise<PrivacyDesignProject | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyDesignProjects)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, resolvedOrgId)),
    )
    .returning();
  return updated;
}

export async function deletePrivacyDesignProject(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // First ensure project exists and belongs to the org
  const project = await getPrivacyDesignProject(id, resolvedOrgId);
  if (!project) return;

  await db
    .delete(privacyDesignProjectChecks)
    .where(
      and(
        eq(privacyDesignProjectChecks.projectId, id),
        eq(privacyDesignProjectChecks.orgProfileId, resolvedOrgId),
      ),
    );
  await db
    .delete(privacyDesignApprovals)
    .where(
      and(
        eq(privacyDesignApprovals.projectId, id),
        eq(privacyDesignApprovals.orgProfileId, resolvedOrgId),
      ),
    );
  await db
    .delete(privacyDesignProjects)
    .where(
      and(eq(privacyDesignProjects.id, id), eq(privacyDesignProjects.orgProfileId, resolvedOrgId)),
    );
}

export async function getPrivacyDesignChecklists(
  orgProfileId?: string,
): Promise<PrivacyDesignChecklist[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyDesignChecklists)
    .where(eq(privacyDesignChecklists.orgProfileId, resolvedOrgId))
    .orderBy(privacyDesignChecklists.displayOrder);
}

export async function createPrivacyDesignChecklist(
  orgProfileId?: string,
  data?: InsertPrivacyDesignChecklist,
): Promise<PrivacyDesignChecklist> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyDesignChecklists)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function getPrivacyDesignProjectChecks(
  projectId: string,
  orgProfileId?: string,
): Promise<PrivacyDesignProjectCheck[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyDesignProjectChecks)
    .where(
      and(
        eq(privacyDesignProjectChecks.projectId, projectId),
        eq(privacyDesignProjectChecks.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(privacyDesignProjectChecks.createdAt));
}

export async function updatePrivacyDesignProjectCheck(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertPrivacyDesignProjectCheck> = {},
): Promise<PrivacyDesignProjectCheck | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyDesignProjectChecks)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(privacyDesignProjectChecks.id, id),
        eq(privacyDesignProjectChecks.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function getPrivacyDesignApprovals(
  projectId: string,
  orgProfileId?: string,
): Promise<PrivacyDesignApproval[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(privacyDesignApprovals)
    .where(
      and(
        eq(privacyDesignApprovals.projectId, projectId),
        eq(privacyDesignApprovals.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(privacyDesignApprovals.createdAt));
}

export async function createPrivacyDesignApproval(
  orgProfileId?: string,
  data?: InsertPrivacyDesignApproval,
): Promise<PrivacyDesignApproval> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(privacyDesignApprovals)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function getRedactionProfiles(orgProfileId?: string): Promise<RedactionProfile[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(redactionProfiles)
    .where(eq(redactionProfiles.orgProfileId, resolvedOrgId))
    .orderBy(desc(redactionProfiles.createdAt));
}

export async function getRedactionProfile(
  id: string,
  orgProfileId?: string,
): Promise<RedactionProfile | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [profile] = await db
    .select()
    .from(redactionProfiles)
    .where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, resolvedOrgId)));
  return profile;
}

export async function createRedactionProfile(
  orgProfileId?: string,
  data?: InsertRedactionProfile,
): Promise<RedactionProfile> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(redactionProfiles)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateRedactionProfile(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertRedactionProfile> = {},
): Promise<RedactionProfile | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(redactionProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteRedactionProfile(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Use AND clause for atomic tenant-scoped delete
  await db
    .delete(redactionRules)
    .where(and(eq(redactionRules.profileId, id), eq(redactionRules.orgProfileId, resolvedOrgId)));
  await db
    .delete(redactionProfiles)
    .where(and(eq(redactionProfiles.id, id), eq(redactionProfiles.orgProfileId, resolvedOrgId)));
}

export async function getRedactionRules(
  profileId: string,
  orgProfileId?: string,
): Promise<RedactionRule[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(redactionRules)
    .where(
      and(eq(redactionRules.profileId, profileId), eq(redactionRules.orgProfileId, resolvedOrgId)),
    )
    .orderBy(redactionRules.priority);
}

export async function createRedactionRule(
  orgProfileId?: string,
  data?: InsertRedactionRule,
): Promise<RedactionRule> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(redactionRules)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateRedactionRule(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertRedactionRule> = {},
): Promise<RedactionRule | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(redactionRules)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(redactionRules.id, id), eq(redactionRules.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteRedactionRule(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(redactionRules)
    .where(and(eq(redactionRules.id, id), eq(redactionRules.orgProfileId, resolvedOrgId)));
}

export async function getRedactionLogs(
  orgProfileId?: string,
  filters?: { profileId?: string; limit?: number; offset?: number },
): Promise<RedactionLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  let query = db.select().from(redactionLogs).where(eq(redactionLogs.orgProfileId, resolvedOrgId));

  if (filters?.profileId) {
    query = db
      .select()
      .from(redactionLogs)
      .where(
        and(
          eq(redactionLogs.orgProfileId, resolvedOrgId),
          eq(redactionLogs.profileId, filters.profileId),
        ),
      ) as any;
  }

  return query
    .orderBy(desc(redactionLogs.executedAt))
    .limit(filters?.limit || 100)
    .offset(filters?.offset || 0);
}

export async function createRedactionLog(
  orgProfileId?: string,
  data?: InsertRedactionLog,
): Promise<RedactionLog> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(redactionLogs)
    .values({ ...(data as any), orgProfileId: resolvedOrgId })
    .returning();
  return created;
}
