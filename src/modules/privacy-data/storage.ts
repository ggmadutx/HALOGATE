import { db, withTenantRLS, withPlatformContext } from "../../../server/db";
import { and, desc, eq, sql } from "drizzle-orm";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../../../server/events/events";
import { logger } from "../../../server/logger";
import { createDsarSubmissionTask } from "../../../server/services/phase2AutomationService";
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
  type DsarRequest,
  type InsertDsarRequest,
  type DsarResponseTemplate,
  type InsertDsarResponseTemplate,
} from "../../../shared/schema";

import {
  regulatoryDocuments,
  ropaRecords,
  transferImpactAssessments,
  type InsertRegulatoryDocument,
  type InsertRopaRecord,
  type InsertTransferImpactAssessment,
  type RegulatoryDocument,
  type RopaRecord,
  type TransferImpactAssessment,
} from "../compliance-engine/schema";


export async function getDataInventory(orgProfileId?: string): Promise<DataInventoryItem[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(dataInventory)
          .where(eq(dataInventory.orgProfileId, orgProfileId))
          .orderBy(dataInventory.category);
      }
      return await tx.select().from(dataInventory).orderBy(dataInventory.category).limit(200);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(dataInventory)
          .where(eq(dataInventory.orgProfileId, orgProfileId))
          .orderBy(dataInventory.category);
      }
      return await tx.select().from(dataInventory).orderBy(dataInventory.category).limit(200);
    });
}

export async function getDataInventoryItem(id: string, orgProfileId?: string): Promise<DataInventoryItem | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [item] = await tx.select().from(dataInventory).where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
        return await item;
      }
      logger.debug('[Security] getDataInventoryItem() called without orgProfileId - should only be used by platform admins');
      const [item] = await tx.select().from(dataInventory).where(eq(dataInventory.id, id));
      return await item;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [item] = await tx.select().from(dataInventory).where(and(eq(dataInventory.id, id), eq(dataInventory.orgProfileId, orgProfileId)));
        return await item;
      }
      logger.debug('[Security] getDataInventoryItem() called without orgProfileId - should only be used by platform admins');
      const [item] = await tx.select().from(dataInventory).where(eq(dataInventory.id, id));
      return await item;
    });
}

export async function createDataInventoryItem(item: InsertDataInventoryItem): Promise<DataInventoryItem> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataInventory).values(item).returning();
      return await created;
    });
}

export async function updateDataInventoryItem(id: string, data: Partial<DataInventoryItem>): Promise<DataInventoryItem | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(dataInventory)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataInventory.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteDataInventoryItem(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(dataInventory).where(eq(dataInventory.id, id));
    });
}

export async function getEncryptionKeys(orgProfileId?: string): Promise<EncryptionKey[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(encryptionKeys)
          .where(eq(encryptionKeys.orgProfileId, orgProfileId))
          .orderBy(desc(encryptionKeys.createdAt));
      }
      return await tx.select().from(encryptionKeys).orderBy(desc(encryptionKeys.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(encryptionKeys)
          .where(eq(encryptionKeys.orgProfileId, orgProfileId))
          .orderBy(desc(encryptionKeys.createdAt));
      }
      return await tx.select().from(encryptionKeys).orderBy(desc(encryptionKeys.createdAt));
    });
}

export async function getEncryptionKey(id: string): Promise<EncryptionKey | undefined> {
    return await withPlatformContext(async (tx) => {
      const [key] = await tx.select().from(encryptionKeys).where(eq(encryptionKeys.id, id));
      return await key;
    });
}

export async function createEncryptionKey(key: InsertEncryptionKey): Promise<EncryptionKey> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(encryptionKeys).values(key).returning();
      return await created;
    });
}

export async function deleteEncryptionKey(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx
        .update(encryptionKeys)
        .set({ isActive: false, deletedAt: new Date() })
        .where(eq(encryptionKeys.id, id));
    });
}

export async function getBiometricConsents(): Promise<BiometricConsent[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(biometricConsents).orderBy(desc(biometricConsents.createdAt));
    });
}

export async function getBiometricConsentByEmail(email: string): Promise<BiometricConsent | undefined> {
    return await withPlatformContext(async (tx) => {
      const [consent] = await tx.select().from(biometricConsents).where(eq(biometricConsents.email, email));
      return await consent;
    });
}

export async function createBiometricConsent(consent: InsertBiometricConsent): Promise<BiometricConsent> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(biometricConsents).values(consent).returning();
      return await created;
    });
}

export async function updateBiometricConsent(id: string, data: Partial<BiometricConsent>): Promise<BiometricConsent | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(biometricConsents)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(biometricConsents.id, id))
        .returning();
      return await updated;
    });
}

export async function getCookieConsents(): Promise<CookieConsent[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(cookieConsents).orderBy(desc(cookieConsents.createdAt));
    });
}

export async function getCookieConsentBySession(sessionId: string): Promise<CookieConsent | undefined> {
    return await withPlatformContext(async (tx) => {
      const [consent] = await tx.select().from(cookieConsents).where(eq(cookieConsents.sessionId, sessionId));
      return await consent;
    });
}

export async function createCookieConsent(consent: InsertCookieConsent): Promise<CookieConsent> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(cookieConsents).values(consent).returning();
      return await created;
    });
}

export async function updateCookieConsent(id: string, data: Partial<CookieConsent>): Promise<CookieConsent | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(cookieConsents)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(cookieConsents.id, id))
        .returning();
      return await updated;
    });
}

export async function getPrivacyControls(orgProfileId?: string): Promise<PrivacyControl[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(privacyControls)
          .where(eq(privacyControls.orgProfileId, orgProfileId))
          .orderBy(desc(privacyControls.createdAt));
      }
      return await tx.select().from(privacyControls).orderBy(desc(privacyControls.createdAt)).limit(200);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(privacyControls)
          .where(eq(privacyControls.orgProfileId, orgProfileId))
          .orderBy(desc(privacyControls.createdAt));
      }
      return await tx.select().from(privacyControls).orderBy(desc(privacyControls.createdAt)).limit(200);
    });
}

export async function getPrivacyControl(id: string): Promise<PrivacyControl | undefined> {
    return await withPlatformContext(async (tx) => {
      const [control] = await tx.select().from(privacyControls).where(eq(privacyControls.id, id));
      return await control;
    });
}

export async function getPrivacyControlByControlId(controlId: string): Promise<PrivacyControl | undefined> {
    return await withPlatformContext(async (tx) => {
      const [control] = await tx.select().from(privacyControls).where(eq(privacyControls.controlId, controlId));
      return await control;
    });
}

export async function createPrivacyControl(control: InsertPrivacyControl): Promise<PrivacyControl> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyControls).values(control).returning();
      return await created;
    });
}

export async function updatePrivacyControl(id: string, data: Partial<PrivacyControl>): Promise<PrivacyControl | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(privacyControls)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyControls.id, id))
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
      
      return await updated;
    });
}

export async function getControlEvidence(controlId: string, orgProfileId?: string): Promise<ControlEvidence[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(controlEvidence)
          .where(and(
            eq(controlEvidence.controlId, controlId),
            eq(controlEvidence.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(controlEvidence.createdAt));
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getControlEvidence() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(controlEvidence)
        .where(eq(controlEvidence.controlId, controlId))
        .orderBy(desc(controlEvidence.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(controlEvidence)
          .where(and(
            eq(controlEvidence.controlId, controlId),
            eq(controlEvidence.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(controlEvidence.createdAt));
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getControlEvidence() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(controlEvidence)
        .where(eq(controlEvidence.controlId, controlId))
        .orderBy(desc(controlEvidence.createdAt));
    });
}

export async function createControlEvidence(evidence: InsertControlEvidence): Promise<ControlEvidence> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(controlEvidence).values(evidence).returning();
      return await created;
    });
}

export async function updateControlEvidence(id: string, data: Partial<ControlEvidence>): Promise<ControlEvidence | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(controlEvidence)
        .set(data)
        .where(eq(controlEvidence.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteControlEvidence(id: string): Promise<boolean> {
    return await withPlatformContext(async (tx) => {
      const result = await tx.delete(controlEvidence).where(eq(controlEvidence.id, id)).returning();
      return await result.length > 0;
    });
}

export async function getControlAssessments(controlId: string, orgProfileId?: string): Promise<ControlAssessment[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify control belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: controlAssessments.id,
          controlId: controlAssessments.controlId,
          assessorId: controlAssessments.assessorId,
          status: controlAssessments.status,
          findings: controlAssessments.findings,
          remediationRequired: controlAssessments.remediationRequired,
          remediationDeadline: controlAssessments.remediationDeadline,
          remediationCompleted: controlAssessments.remediationCompleted,
          walkthroughNotes: controlAssessments.walkthroughNotes,
          followUpQuestions: controlAssessments.followUpQuestions,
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
      return await tx.select().from(controlAssessments)
        .where(eq(controlAssessments.controlId, controlId))
        .orderBy(desc(controlAssessments.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify control belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: controlAssessments.id,
          controlId: controlAssessments.controlId,
          assessorId: controlAssessments.assessorId,
          status: controlAssessments.status,
          findings: controlAssessments.findings,
          remediationRequired: controlAssessments.remediationRequired,
          remediationDeadline: controlAssessments.remediationDeadline,
          remediationCompleted: controlAssessments.remediationCompleted,
          walkthroughNotes: controlAssessments.walkthroughNotes,
          followUpQuestions: controlAssessments.followUpQuestions,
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
      return await tx.select().from(controlAssessments)
        .where(eq(controlAssessments.controlId, controlId))
        .orderBy(desc(controlAssessments.createdAt));
    });
}

export async function createControlAssessment(assessment: InsertControlAssessment): Promise<ControlAssessment> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(controlAssessments).values(assessment).returning();
      return await created;
    });
}

export async function getPrivacyLinterScans(orgProfileId?: string): Promise<PrivacyLinterScan[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(privacyLinterScans)
          .where(eq(privacyLinterScans.orgProfileId, orgProfileId))
          .orderBy(desc(privacyLinterScans.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyLinterScans() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyLinterScans).orderBy(desc(privacyLinterScans.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(privacyLinterScans)
          .where(eq(privacyLinterScans.orgProfileId, orgProfileId))
          .orderBy(desc(privacyLinterScans.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyLinterScans() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyLinterScans).orderBy(desc(privacyLinterScans.createdAt));
    });
}

export async function createPrivacyLinterScan(scan: InsertPrivacyLinterScan): Promise<PrivacyLinterScan> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyLinterScans).values(scan).returning();
      return await created;
    });
}

export async function getDataLabels(): Promise<DataLabel[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dataLabels).orderBy(desc(dataLabels.createdAt));
    });
}

export async function getDataLabel(id: string): Promise<DataLabel | undefined> {
    return await withPlatformContext(async (tx) => {
      const [label] = await tx.select().from(dataLabels).where(eq(dataLabels.id, id));
      return await label;
    });
}

export async function createDataLabel(label: InsertDataLabel): Promise<DataLabel> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataLabels).values(label).returning();
      return await created;
    });
}

export async function updateDataLabel(id: string, data: Partial<DataLabel>): Promise<DataLabel | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(dataLabels)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataLabels.id, id))
        .returning();
      return await updated;
    });
}

export async function getPermissionAudits(): Promise<PermissionAudit[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(permissionAudits).orderBy(desc(permissionAudits.createdAt));
    });
}

export async function getPermissionAuditViolations(): Promise<PermissionAudit[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(permissionAudits).where(eq(permissionAudits.isViolation, true)).orderBy(desc(permissionAudits.createdAt));
    });
}

export async function createPermissionAudit(audit: InsertPermissionAudit): Promise<PermissionAudit> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(permissionAudits).values(audit).returning();
      return await created;
    });
}

export async function updatePermissionAudit(id: string, data: Partial<PermissionAudit>): Promise<PermissionAudit | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(permissionAudits)
        .set(data)
        .where(eq(permissionAudits.id, id))
        .returning();
      return await updated;
    });
}

export async function getPrivacyArchitectureComponents(orgProfileId?: string): Promise<PrivacyArchitecture[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(privacyArchitecture)
          .where(eq(privacyArchitecture.orgProfileId, orgProfileId))
          .orderBy(desc(privacyArchitecture.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyArchitectureComponents() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyArchitecture).orderBy(desc(privacyArchitecture.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(privacyArchitecture)
          .where(eq(privacyArchitecture.orgProfileId, orgProfileId))
          .orderBy(desc(privacyArchitecture.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyArchitectureComponents() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyArchitecture).orderBy(desc(privacyArchitecture.createdAt));
    });
}

export async function getPrivacyArchitectureComponent(id: string): Promise<PrivacyArchitecture | undefined> {
    return await withPlatformContext(async (tx) => {
      const [component] = await tx.select().from(privacyArchitecture).where(eq(privacyArchitecture.id, id));
      return await component;
    });
}

export async function createPrivacyArchitectureComponent(component: InsertPrivacyArchitecture): Promise<PrivacyArchitecture> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyArchitecture).values(component).returning();
      return await created;
    });
}

export async function updatePrivacyArchitectureComponent(id: string, data: Partial<PrivacyArchitecture>): Promise<PrivacyArchitecture | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(privacyArchitecture)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyArchitecture.id, id))
        .returning();
      return await updated;
    });
}

export async function getRegulatoryDocuments(): Promise<RegulatoryDocument[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(regulatoryDocuments).orderBy(desc(regulatoryDocuments.createdAt));
    });
}

export async function getRegulatoryDocument(id: string): Promise<RegulatoryDocument | undefined> {
    return await withPlatformContext(async (tx) => {
      const [doc] = await tx.select().from(regulatoryDocuments).where(eq(regulatoryDocuments.id, id));
      return await doc;
    });
}

export async function createRegulatoryDocument(doc: InsertRegulatoryDocument): Promise<RegulatoryDocument> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(regulatoryDocuments).values(doc).returning();
      return await created;
    });
}

export async function updateRegulatoryDocument(id: string, data: Partial<RegulatoryDocument>): Promise<RegulatoryDocument | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(regulatoryDocuments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(regulatoryDocuments.id, id))
        .returning();
      return await updated;
    });
}

export async function getPiiLeakScans(): Promise<PiiLeakScan[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(piiLeakScans).orderBy(desc(piiLeakScans.createdAt));
    });
}

export async function getUnresolvedPiiLeaks(): Promise<PiiLeakScan[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(piiLeakScans).where(eq(piiLeakScans.isResolved, false)).orderBy(desc(piiLeakScans.createdAt));
    });
}

export async function createPiiLeakScan(scan: InsertPiiLeakScan): Promise<PiiLeakScan> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(piiLeakScans).values(scan).returning();
      return await created;
    });
}

export async function updatePiiLeakScan(id: string, data: Partial<PiiLeakScan>): Promise<PiiLeakScan | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(piiLeakScans)
        .set(data)
        .where(eq(piiLeakScans.id, id))
        .returning();
      return await updated;
    });
}

export async function getImplementationMilestones(): Promise<ImplementationMilestone[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(implementationMilestones).orderBy(desc(implementationMilestones.createdAt));
    });
}

export async function getImplementationMilestone(id: string): Promise<ImplementationMilestone | undefined> {
    return await withPlatformContext(async (tx) => {
      const [milestone] = await tx.select().from(implementationMilestones).where(eq(implementationMilestones.id, id));
      return await milestone;
    });
}

export async function createImplementationMilestone(milestone: InsertImplementationMilestone): Promise<ImplementationMilestone> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(implementationMilestones).values(milestone).returning();
      return await created;
    });
}

export async function updateImplementationMilestone(id: string, data: Partial<ImplementationMilestone>): Promise<ImplementationMilestone | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(implementationMilestones)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(implementationMilestones.id, id))
        .returning();
      return await updated;
    });
}

export async function getPrivacyImpactAssessments(orgProfileId?: string): Promise<PrivacyImpactAssessment[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(privacyImpactAssessments)
          .where(eq(privacyImpactAssessments.orgProfileId, orgProfileId))
          .orderBy(desc(privacyImpactAssessments.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyImpactAssessments() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyImpactAssessments).orderBy(desc(privacyImpactAssessments.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(privacyImpactAssessments)
          .where(eq(privacyImpactAssessments.orgProfileId, orgProfileId))
          .orderBy(desc(privacyImpactAssessments.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyImpactAssessments() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyImpactAssessments).orderBy(desc(privacyImpactAssessments.createdAt));
    });
}

export async function getPrivacyImpactAssessment(id: string): Promise<PrivacyImpactAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [pia] = await tx.select().from(privacyImpactAssessments).where(eq(privacyImpactAssessments.id, id));
      return await pia;
    });
}

export async function createPrivacyImpactAssessment(pia: InsertPrivacyImpactAssessment & { assessmentNumber: string }): Promise<PrivacyImpactAssessment> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyImpactAssessments).values(pia).returning();
      return await created;
    });
}

export async function updatePrivacyImpactAssessment(id: string, data: Partial<PrivacyImpactAssessment>): Promise<PrivacyImpactAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(privacyImpactAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyImpactAssessments.id, id))
        .returning();
      return await updated;
    });
}

export async function getDataProtectionImpactAssessments(): Promise<DataProtectionImpactAssessment[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dataProtectionImpactAssessments).orderBy(desc(dataProtectionImpactAssessments.createdAt));
    });
}

export async function getDataProtectionImpactAssessment(id: string): Promise<DataProtectionImpactAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [dpia] = await tx.select().from(dataProtectionImpactAssessments).where(eq(dataProtectionImpactAssessments.id, id));
      return await dpia;
    });
}

export async function createDataProtectionImpactAssessment(dpia: InsertDataProtectionImpactAssessment & { assessmentNumber: string }): Promise<DataProtectionImpactAssessment> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataProtectionImpactAssessments).values(dpia).returning();
      return await created;
    });
}

export async function updateDataProtectionImpactAssessment(id: string, data: Partial<DataProtectionImpactAssessment>): Promise<DataProtectionImpactAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(dataProtectionImpactAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataProtectionImpactAssessments.id, id))
        .returning();
      return await updated;
    });
}

export async function getCookieCategories(): Promise<CookieCategory[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(cookieCategories).orderBy(cookieCategories.name);
    });
}

export async function createCookieCategory(category: InsertCookieCategory): Promise<CookieCategory> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(cookieCategories).values(category).returning();
      return await created;
    });
}

export async function updateCookieCategory(id: string, data: Partial<CookieCategory>): Promise<CookieCategory | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(cookieCategories)
        .set(data)
        .where(eq(cookieCategories.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteCookieCategory(id: string): Promise<boolean> {
    return await withPlatformContext(async (tx) => {
      const result = await tx.delete(cookieCategories).where(eq(cookieCategories.id, id));
      return await !!result;
    });
}

export async function getDpas(): Promise<DataProcessingAgreement[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dataProcessingAgreements).orderBy(desc(dataProcessingAgreements.createdAt));
    });
}

export async function getDpasByVendor(vendorId: string): Promise<DataProcessingAgreement[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dataProcessingAgreements)
        .where(eq(dataProcessingAgreements.vendorId, vendorId))
        .orderBy(desc(dataProcessingAgreements.createdAt));
    });
}

export async function createDpa(dpa: InsertDataProcessingAgreement): Promise<DataProcessingAgreement> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataProcessingAgreements).values(dpa).returning();
      return await created;
    });
}

export async function updateDpa(id: string, data: Partial<DataProcessingAgreement>): Promise<DataProcessingAgreement | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(dataProcessingAgreements)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataProcessingAgreements.id, id))
        .returning();
      return await updated;
    });
}

export async function getRopaRecords(orgProfileId?: string): Promise<RopaRecord[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(ropaRecords)
          .where(eq(ropaRecords.orgProfileId, orgProfileId))
          .orderBy(desc(ropaRecords.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getRopaRecords() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(ropaRecords).orderBy(desc(ropaRecords.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(ropaRecords)
          .where(eq(ropaRecords.orgProfileId, orgProfileId))
          .orderBy(desc(ropaRecords.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getRopaRecords() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(ropaRecords).orderBy(desc(ropaRecords.createdAt));
    });
}

export async function getRopaRecord(id: string, orgProfileId?: string): Promise<RopaRecord | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [record] = await tx.select().from(ropaRecords).where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, orgProfileId)));
        return await record;
      }
      logger.debug('[Security] getRopaRecord() called without orgProfileId - should only be used by platform admins');
      const [record] = await tx.select().from(ropaRecords).where(eq(ropaRecords.id, id));
      return await record;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [record] = await tx.select().from(ropaRecords).where(and(eq(ropaRecords.id, id), eq(ropaRecords.orgProfileId, orgProfileId)));
        return await record;
      }
      logger.debug('[Security] getRopaRecord() called without orgProfileId - should only be used by platform admins');
      const [record] = await tx.select().from(ropaRecords).where(eq(ropaRecords.id, id));
      return await record;
    });
}

export async function createRopaRecord(record: InsertRopaRecord): Promise<RopaRecord> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(ropaRecords).values(record).returning();
      return await created;
    });
}

export async function updateRopaRecord(id: string, data: Partial<RopaRecord>): Promise<RopaRecord | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(ropaRecords)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(ropaRecords.id, id))
        .returning();
      return await updated;
    });
}

export async function getTias(): Promise<TransferImpactAssessment[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(transferImpactAssessments).orderBy(desc(transferImpactAssessments.createdAt));
    });
}

export async function getTia(id: string): Promise<TransferImpactAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [tia] = await tx.select().from(transferImpactAssessments).where(eq(transferImpactAssessments.id, id));
      return await tia;
    });
}

export async function createTia(tia: InsertTransferImpactAssessment): Promise<TransferImpactAssessment> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(transferImpactAssessments).values(tia).returning();
      return await created;
    });
}

export async function updateTia(id: string, data: Partial<TransferImpactAssessment>): Promise<TransferImpactAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(transferImpactAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(transferImpactAssessments.id, id))
        .returning();
      return await updated;
    });
}

export async function getPrivacyRisks(orgProfileId?: string): Promise<PrivacyRiskRegisterEntry[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(privacyRiskRegister)
          .where(eq(privacyRiskRegister.orgProfileId, orgProfileId))
          .orderBy(desc(privacyRiskRegister.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyRisks() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyRiskRegister).orderBy(desc(privacyRiskRegister.createdAt)).limit(200);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(privacyRiskRegister)
          .where(eq(privacyRiskRegister.orgProfileId, orgProfileId))
          .orderBy(desc(privacyRiskRegister.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getPrivacyRisks() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyRiskRegister).orderBy(desc(privacyRiskRegister.createdAt)).limit(200);
    });
}

export async function getPrivacyRisk(id: string): Promise<PrivacyRiskRegisterEntry | undefined> {
    return await withPlatformContext(async (tx) => {
      const [risk] = await tx.select().from(privacyRiskRegister).where(eq(privacyRiskRegister.id, id));
      return await risk;
    });
}

export async function createPrivacyRisk(risk: InsertPrivacyRiskRegisterEntry): Promise<PrivacyRiskRegisterEntry> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyRiskRegister).values(risk).returning();
      return await created;
    });
}

export async function updatePrivacyRisk(id: string, data: Partial<PrivacyRiskRegisterEntry>): Promise<PrivacyRiskRegisterEntry | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(privacyRiskRegister)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyRiskRegister.id, id))
        .returning();
      return await updated;
    });
}

export async function getDataFlowConnections(): Promise<DataFlowConnection[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dataFlowConnections).orderBy(desc(dataFlowConnections.createdAt));
    });
}

export async function getDataFlowConnection(id: string): Promise<DataFlowConnection | undefined> {
    return await withPlatformContext(async (tx) => {
      const [connection] = await tx.select().from(dataFlowConnections).where(eq(dataFlowConnections.id, id));
      return await connection;
    });
}

export async function createDataFlowConnection(data: InsertDataFlowConnection): Promise<DataFlowConnection> {
    return await withPlatformContext(async (tx) => {
      const [connection] = await tx.insert(dataFlowConnections).values(data).returning();
      return await connection;
    });
}

export async function updateDataFlowConnection(id: string, data: Partial<DataFlowConnection>): Promise<DataFlowConnection | undefined> {
    return await withPlatformContext(async (tx) => {
      const [connection] = await tx.update(dataFlowConnections).set({ ...data, updatedAt: new Date() }).where(eq(dataFlowConnections.id, id)).returning();
      return await connection;
    });
}

export async function deleteDataFlowConnection(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(dataFlowConnections).where(eq(dataFlowConnections.id, id));
    });
}

export async function getPrivacyPortalConfig(orgProfileId: string): Promise<PrivacyPortalConfig | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [config] = await tx.select().from(privacyPortalConfig)
        .where(eq(privacyPortalConfig.orgProfileId, orgProfileId));
      return await config;
    });
}

export async function getPrivacyPortalConfigByOrgSlug(orgSlug: string): Promise<PrivacyPortalConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [org] = await tx.select().from(orgProfiles)
        .where(eq(orgProfiles.orgSlug, orgSlug));
      if (!org) return await undefined;
      
      const [config] = await tx.select().from(privacyPortalConfig)
        .where(eq(privacyPortalConfig.orgProfileId, org.id));
      return await config;
    });
}

export async function createPrivacyPortalConfig(data: InsertPrivacyPortalConfig): Promise<PrivacyPortalConfig> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.insert(privacyPortalConfig).values(data).returning();
      return await config;
    });
}

export async function updatePrivacyPortalConfig(id: string, data: Partial<InsertPrivacyPortalConfig>): Promise<PrivacyPortalConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.update(privacyPortalConfig)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyPortalConfig.id, id))
        .returning();
      return await config;
    });
}

export async function getPublicDsarRequests(orgProfileId?: string): Promise<PublicDsarRequest[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(publicDsarRequests)
          .where(eq(publicDsarRequests.orgProfileId, orgProfileId))
          .orderBy(desc(publicDsarRequests.submittedAt));
      }
      return await tx.select().from(publicDsarRequests)
        .orderBy(desc(publicDsarRequests.submittedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(publicDsarRequests)
          .where(eq(publicDsarRequests.orgProfileId, orgProfileId))
          .orderBy(desc(publicDsarRequests.submittedAt));
      }
      return await tx.select().from(publicDsarRequests)
        .orderBy(desc(publicDsarRequests.submittedAt));
    });
}

export async function getPublicDsarRequest(id: string): Promise<PublicDsarRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.select().from(publicDsarRequests)
        .where(eq(publicDsarRequests.id, id));
      return await request;
    });
}

export async function getPublicDsarRequestByTrackingCode(trackingCode: string): Promise<PublicDsarRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.select().from(publicDsarRequests)
        .where(eq(publicDsarRequests.trackingCode, trackingCode));
      return await request;
    });
}

export async function createPublicDsarRequest(data: InsertPublicDsarRequest & { trackingCode: string }): Promise<PublicDsarRequest> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.insert(publicDsarRequests).values(data).returning();
      return await request;
    });
}

export async function updatePublicDsarRequest(id: string, data: Partial<PublicDsarRequest>): Promise<PublicDsarRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.update(publicDsarRequests)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(publicDsarRequests.id, id))
        .returning();
      return await request;
    });
}

export async function getDataSources(orgProfileId: string): Promise<DataSource[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(dataSources)
        .where(eq(dataSources.orgProfileId, orgProfileId))
        .orderBy(desc(dataSources.createdAt));
    });
}

export async function getDataSource(id: string): Promise<DataSource | undefined> {
    return await withPlatformContext(async (tx) => {
      const [source] = await tx.select().from(dataSources)
        .where(eq(dataSources.id, id));
      return await source;
    });
}

export async function createDataSource(data: InsertDataSource): Promise<DataSource> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataSources).values(data).returning();
      return await created;
    });
}

export async function updateDataSource(id: string, data: Partial<InsertDataSource>): Promise<DataSource | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(dataSources)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataSources.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteDataSource(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(dataSources).where(eq(dataSources.id, id));
    });
}

export async function getDataDiscoveryScans(orgProfileId: string): Promise<DataDiscoveryScan[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(dataDiscoveryScans)
        .where(eq(dataDiscoveryScans.orgProfileId, orgProfileId))
        .orderBy(desc(dataDiscoveryScans.createdAt));
    });
}

export async function getDataDiscoveryScan(id: string): Promise<DataDiscoveryScan | undefined> {
    return await withPlatformContext(async (tx) => {
      const [scan] = await tx.select().from(dataDiscoveryScans)
        .where(eq(dataDiscoveryScans.id, id));
      return await scan;
    });
}

export async function createDataDiscoveryScan(data: InsertDataDiscoveryScan): Promise<DataDiscoveryScan> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataDiscoveryScans).values(data).returning();
      return await created;
    });
}

export async function updateDataDiscoveryScan(id: string, data: Partial<InsertDataDiscoveryScan>): Promise<DataDiscoveryScan | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(dataDiscoveryScans)
        .set(data)
        .where(eq(dataDiscoveryScans.id, id))
        .returning();
      return await updated;
    });
}

export async function getDataDiscoveryFindings(orgProfileId: string, filters?: { scanId?: string; severity?: string; status?: string; dataType?: string }): Promise<DataDiscoveryFinding[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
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
      
      return await tx.select().from(dataDiscoveryFindings)
        .where(and(...conditions))
        .orderBy(desc(dataDiscoveryFindings.createdAt));
    });
}

export async function createDataDiscoveryFinding(data: InsertDataDiscoveryFinding): Promise<DataDiscoveryFinding> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataDiscoveryFindings).values(data).returning();
      return await created;
    });
}

export async function updateDataDiscoveryFinding(id: string, data: Partial<InsertDataDiscoveryFinding>): Promise<DataDiscoveryFinding | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(dataDiscoveryFindings)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataDiscoveryFindings.id, id))
        .returning();
      return await updated;
    });
}

export async function getDataDiscoveryRemediations(findingId: string): Promise<DataDiscoveryRemediation[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dataDiscoveryRemediations)
        .where(eq(dataDiscoveryRemediations.findingId, findingId))
        .orderBy(desc(dataDiscoveryRemediations.createdAt));
    });
}

export async function createDataDiscoveryRemediation(data: InsertDataDiscoveryRemediation): Promise<DataDiscoveryRemediation> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataDiscoveryRemediations).values(data).returning();
      return await created;
    });
}

export async function updateDataDiscoveryRemediation(id: string, data: Partial<InsertDataDiscoveryRemediation>): Promise<DataDiscoveryRemediation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(dataDiscoveryRemediations)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataDiscoveryRemediations.id, id))
        .returning();
      return await updated;
    });
}

export async function getPrivacyDesignProjects(orgProfileId: string): Promise<PrivacyDesignProject[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(privacyDesignProjects)
        .where(eq(privacyDesignProjects.orgProfileId, orgProfileId))
        .orderBy(desc(privacyDesignProjects.createdAt));
    });
}

export async function getPrivacyDesignProject(id: string): Promise<PrivacyDesignProject | undefined> {
    return await withPlatformContext(async (tx) => {
      const [project] = await tx.select().from(privacyDesignProjects)
        .where(eq(privacyDesignProjects.id, id));
      return await project;
    });
}

export async function createPrivacyDesignProject(data: InsertPrivacyDesignProject): Promise<PrivacyDesignProject> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyDesignProjects).values(data).returning();
      return await created;
    });
}

export async function updatePrivacyDesignProject(id: string, data: Partial<InsertPrivacyDesignProject>): Promise<PrivacyDesignProject | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(privacyDesignProjects)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyDesignProjects.id, id))
        .returning();
      return await updated;
    });
}

export async function deletePrivacyDesignProject(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(privacyDesignProjectChecks).where(eq(privacyDesignProjectChecks.projectId, id));
      await tx.delete(privacyDesignApprovals).where(eq(privacyDesignApprovals.projectId, id));
      await tx.delete(privacyDesignProjects).where(eq(privacyDesignProjects.id, id));
    });
}

export async function getPrivacyDesignChecklists(orgProfileId: string): Promise<PrivacyDesignChecklist[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(privacyDesignChecklists)
        .where(eq(privacyDesignChecklists.orgProfileId, orgProfileId))
        .orderBy(privacyDesignChecklists.displayOrder);
    });
}

export async function createPrivacyDesignChecklist(data: InsertPrivacyDesignChecklist): Promise<PrivacyDesignChecklist> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyDesignChecklists).values(data).returning();
      return await created;
    });
}

export async function getPrivacyDesignProjectChecks(projectId: string, orgProfileId?: string): Promise<PrivacyDesignProjectCheck[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify project belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(privacyDesignProjectChecks)
        .where(eq(privacyDesignProjectChecks.projectId, projectId))
        .orderBy(desc(privacyDesignProjectChecks.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify project belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(privacyDesignProjectChecks)
        .where(eq(privacyDesignProjectChecks.projectId, projectId))
        .orderBy(desc(privacyDesignProjectChecks.createdAt));
    });
}

export async function updatePrivacyDesignProjectCheck(id: string, data: Partial<InsertPrivacyDesignProjectCheck>): Promise<PrivacyDesignProjectCheck | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(privacyDesignProjectChecks)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyDesignProjectChecks.id, id))
        .returning();
      return await updated;
    });
}

export async function getPrivacyDesignApprovals(projectId: string, orgProfileId?: string): Promise<PrivacyDesignApproval[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify project belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(privacyDesignApprovals)
        .where(eq(privacyDesignApprovals.projectId, projectId))
        .orderBy(desc(privacyDesignApprovals.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify project belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(privacyDesignApprovals)
        .where(eq(privacyDesignApprovals.projectId, projectId))
        .orderBy(desc(privacyDesignApprovals.createdAt));
    });
}

export async function createPrivacyDesignApproval(data: InsertPrivacyDesignApproval): Promise<PrivacyDesignApproval> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyDesignApprovals).values(data).returning();
      return await created;
    });
}

export async function getRedactionProfiles(orgProfileId: string): Promise<RedactionProfile[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(redactionProfiles)
        .where(eq(redactionProfiles.orgProfileId, orgProfileId))
        .orderBy(desc(redactionProfiles.createdAt));
    });
}

export async function getRedactionProfile(id: string): Promise<RedactionProfile | undefined> {
    return await withPlatformContext(async (tx) => {
      const [profile] = await tx.select().from(redactionProfiles)
        .where(eq(redactionProfiles.id, id));
      return await profile;
    });
}

export async function createRedactionProfile(data: InsertRedactionProfile): Promise<RedactionProfile> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(redactionProfiles).values(data).returning();
      return await created;
    });
}

export async function updateRedactionProfile(id: string, data: Partial<InsertRedactionProfile>): Promise<RedactionProfile | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(redactionProfiles)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(redactionProfiles.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteRedactionProfile(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(redactionRules).where(eq(redactionRules.profileId, id));
      await tx.delete(redactionProfiles).where(eq(redactionProfiles.id, id));
    });
}

export async function getRedactionRules(profileId: string, orgProfileId?: string): Promise<RedactionRule[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify redaction profile belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(redactionRules)
        .where(eq(redactionRules.profileId, profileId))
        .orderBy(redactionRules.priority);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify redaction profile belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(redactionRules)
        .where(eq(redactionRules.profileId, profileId))
        .orderBy(redactionRules.priority);
    });
}

export async function createRedactionRule(data: InsertRedactionRule): Promise<RedactionRule> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(redactionRules).values(data).returning();
      return await created;
    });
}

export async function updateRedactionRule(id: string, data: Partial<InsertRedactionRule>): Promise<RedactionRule | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(redactionRules)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(redactionRules.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteRedactionRule(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(redactionRules).where(eq(redactionRules.id, id));
    });
}

export async function getRedactionLogs(orgProfileId: string, filters?: { profileId?: string; limit?: number; offset?: number }): Promise<RedactionLog[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      let query = tx.select().from(redactionLogs)
        .where(eq(redactionLogs.orgProfileId, orgProfileId));
      
      if (filters?.profileId) {
        query = tx.select().from(redactionLogs)
          .where(and(
            eq(redactionLogs.orgProfileId, orgProfileId),
            eq(redactionLogs.profileId, filters.profileId)
          )) as any;
      }

      return await query
        .orderBy(desc(redactionLogs.executedAt))
        .limit(filters?.limit || 100)
        .offset(filters?.offset || 0);
    });
}

export async function createRedactionLog(data: InsertRedactionLog): Promise<RedactionLog> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(redactionLogs).values(data).returning();
      return await created;
    });
}


// ========================================== //
// DSAR Specific Storage Operations          //
// ========================================== //


export async function getDsarRequests(orgProfileId?: string): Promise<DsarRequest[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(dsarRequests)
        .where(eq(dsarRequests.orgProfileId, orgProfileId))
        .orderBy(desc(dsarRequests.createdAt));
    });
  }
  logger.debug('[Security] getDsarRequests() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    return tx.select().from(dsarRequests).orderBy(desc(dsarRequests.createdAt));
  });
}

export async function getDsarRequest(id: string, orgProfileId?: string): Promise<DsarRequest | undefined> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      const [dsar] = await tx.select().from(dsarRequests)
        .where(and(
          eq(dsarRequests.id, id),
          eq(dsarRequests.orgProfileId, orgProfileId)
        ));
      return dsar;
    });
  }
  logger.debug('[Security] getDsarRequest() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    const [dsar] = await tx.select().from(dsarRequests).where(eq(dsarRequests.id, id));
    return dsar;
  });
}

export async function createDsarRequest(dsar: InsertDsarRequest & { ticketNumber: string }): Promise<DsarRequest> {
  return withTenantRLS(dsar.orgProfileId as string, async (tx) => {
    const [created] = await tx.insert(dsarRequests).values(dsar).returning();

    // Wire: DSAR → Lifecycle Tasks — auto-create a processing task so the
    // compliance team has a tracked work item from the moment of submission.
    createDsarSubmissionTask({
      id: created.id,
      ticketNumber: created.ticketNumber,
      orgProfileId: created.orgProfileId,
      type: created.type,
      requesterEmail: created.requesterEmail,
      deadlineDate: created.deadlineDate,
    }).catch(err => logger.warn("[AutomationWarn] DSAR submission task creation failed:", err));

    return created;
  });
}

export async function updateDsarRequest(id: string, data: Partial<DsarRequest>): Promise<DsarRequest | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(dsarRequests)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(dsarRequests.id, id))
      .returning();
    
    if (updated && data.status === 'completed') {
      emitPlatformEvent(PLATFORM_EVENTS.DSAR_COMPLETED, updated.orgProfileId || 'default', {
        id: updated.id,
        ticketNumber: updated.ticketNumber,
        type: updated.type,
        requesterEmail: updated.requesterEmail,
        status: 'completed',
      });
    }
    
    return updated;
  });
}

export async function getDsarResponseTemplates(orgProfileId?: string): Promise<DsarResponseTemplate[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(dsarResponseTemplates)
        .where(eq(dsarResponseTemplates.orgProfileId, orgProfileId))
        .orderBy(desc(dsarResponseTemplates.createdAt));
    });
  }
  logger.debug('[Security] getDsarResponseTemplates() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    return tx.select().from(dsarResponseTemplates)
      .orderBy(desc(dsarResponseTemplates.createdAt));
  });
}

export async function getDsarResponseTemplate(id: string): Promise<DsarResponseTemplate | undefined> {
  return withPlatformContext(async (tx) => {
    const [template] = await tx.select().from(dsarResponseTemplates).where(eq(dsarResponseTemplates.id, id));
    return template;
  });
}

export async function getDsarResponseTemplatesByType(type: string, orgProfileId?: string): Promise<DsarResponseTemplate[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(dsarResponseTemplates)
        .where(and(
          eq(dsarResponseTemplates.type, type as any),
          eq(dsarResponseTemplates.orgProfileId, orgProfileId)
        ))
        .orderBy(desc(dsarResponseTemplates.createdAt));
    });
  }
  logger.debug('[Security] getDsarResponseTemplatesByType() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    return tx.select().from(dsarResponseTemplates)
      .where(eq(dsarResponseTemplates.type, type as any))
      .orderBy(desc(dsarResponseTemplates.createdAt));
  });
}

export async function getDefaultDsarResponseTemplate(type: string): Promise<DsarResponseTemplate | undefined> {
    return await withPlatformContext(async (tx) => {
      const [template] = await tx.select().from(dsarResponseTemplates).where(and(eq(dsarResponseTemplates.type, type as any), eq(dsarResponseTemplates.isDefault, true)));
      return await template;
    });
}

export async function createDsarResponseTemplate(template: InsertDsarResponseTemplate): Promise<DsarResponseTemplate> {
  return withTenantRLS(template.orgProfileId as string, async (tx) => {
    const [created] = await tx.insert(dsarResponseTemplates).values(template).returning();
    return created;
  });
}

export async function updateDsarResponseTemplate(id: string, data: Partial<DsarResponseTemplate>): Promise<DsarResponseTemplate | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(dsarResponseTemplates)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(dsarResponseTemplates.id, id))
      .returning();
    return updated;
  });
}

export async function deleteDsarResponseTemplate(id: string): Promise<void> {
  return withPlatformContext(async (tx) => {
    await tx.delete(dsarResponseTemplates).where(eq(dsarResponseTemplates.id, id));
  });
}


