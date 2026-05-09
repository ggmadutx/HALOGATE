import { db, withTenantRLS, withPlatformContext } from "../db";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { logger } from "../logger";
import {
  apiKeys,
  apiUsageLogs,
  certificationEvidence,
  certificationReminders,
  certifications,
  diagramEdges,
  diagramNodes,
  diagrams,
  evidenceControlLinks,
  evidenceItems,
  evidenceRequirements,
  integrations,
  privacyControls,
  resellerClientSubmissions,
  securityQuestionnaires,
  thirdPartyVendors,
  trustCenterCertifications,
  trustCenterConfigs,
  trustCenterDocuments,
  trustCenterFaqs,
  trustCenterPublications,
  trustCenterSections,
  vendorAssessments,
  vendorQuestionnaires,
  webhookLogs,
  webhooks,
  type ApiKey,
  type ApiUsageLog,
  type Certification,
  type CertificationEvidence,
  type CertificationReminder,
  type Diagram,
  type DiagramEdge,
  type DiagramNode,
  type EvidenceControlLink,
  type EvidenceItem,
  type EvidenceRequirement,
  type InsertApiKey,
  type InsertApiUsageLog,
  type InsertCertification,
  type InsertCertificationEvidence,
  type InsertCertificationReminder,
  type InsertDiagram,
  type InsertDiagramEdge,
  type InsertDiagramNode,
  type InsertEvidenceControlLink,
  type InsertEvidenceItem,
  type InsertEvidenceRequirement,
  type InsertIntegration,
  type InsertSecurityQuestionnaire,
  type InsertThirdPartyVendor,
  type InsertTrustCenterCertification,
  type InsertTrustCenterConfig,
  type InsertTrustCenterDocument,
  type InsertTrustCenterFaq,
  type InsertTrustCenterPublication,
  type InsertTrustCenterSection,
  type InsertVendorAssessment,
  type InsertVendorQuestionnaire,
  type InsertWebhook,
  type InsertWebhookLog,
  type Integration,
  type ResellerClientSubmission,
  type SecurityQuestionnaire,
  type ThirdPartyVendor,
  type TrustCenterCertification,
  type TrustCenterConfig,
  type TrustCenterDocument,
  type TrustCenterFaq,
  type TrustCenterPublication,
  type TrustCenterSection,
  type VendorAssessment,
  type VendorQuestionnaire,
  type Webhook,
  type WebhookLog,
} from "@shared/schema";

export async function getApiKeys(orgProfileId?: string): Promise<ApiKey[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(apiKeys).where(eq(apiKeys.orgProfileId, orgProfileId)).orderBy(desc(apiKeys.createdAt));
      }
      return await tx.select().from(apiKeys).orderBy(desc(apiKeys.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(apiKeys).where(eq(apiKeys.orgProfileId, orgProfileId)).orderBy(desc(apiKeys.createdAt));
      }
      return await tx.select().from(apiKeys).orderBy(desc(apiKeys.createdAt));
    });
}

export async function getApiKey(id: string): Promise<ApiKey | undefined> {
    return await withPlatformContext(async (tx) => {
      const [key] = await tx.select().from(apiKeys).where(eq(apiKeys.id, id));
      return await key;
    });
}

export async function getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined> {
    return await withPlatformContext(async (tx) => {
      const [key] = await tx.select().from(apiKeys).where(eq(apiKeys.keyHash, keyHash));
      return await key;
    });
}

export async function createApiKey(key: Omit<InsertApiKey, 'keyHash'> & { keyHash: string }): Promise<ApiKey> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(apiKeys).values(key).returning();
      return await created;
    });
}

export async function updateApiKey(id: string, data: Partial<ApiKey>): Promise<ApiKey | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(apiKeys)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(apiKeys.id, id))
        .returning();
      return await updated;
    });
}

export async function revokeApiKey(id: string, revokedBy: string, reason?: string): Promise<ApiKey | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(apiKeys)
        .set({
          status: "revoked",
          revokedAt: new Date(),
          revokedBy,
          revokeReason: reason,
          updatedAt: new Date(),
        })
        .where(eq(apiKeys.id, id))
        .returning();
      return await updated;
    });
}

export async function getWebhooks(orgProfileId?: string): Promise<Webhook[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(webhooks).where(eq(webhooks.orgProfileId, orgProfileId)).orderBy(desc(webhooks.createdAt));
      }
      return await tx.select().from(webhooks).orderBy(desc(webhooks.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(webhooks).where(eq(webhooks.orgProfileId, orgProfileId)).orderBy(desc(webhooks.createdAt));
      }
      return await tx.select().from(webhooks).orderBy(desc(webhooks.createdAt));
    });
}

export async function getWebhook(id: string): Promise<Webhook | undefined> {
    return await withPlatformContext(async (tx) => {
      const [webhook] = await tx.select().from(webhooks).where(eq(webhooks.id, id));
      return await webhook;
    });
}

export async function getWebhooksByEvent(eventType: string, orgProfileId?: string): Promise<Webhook[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const allWebhooks = await tx.select().from(webhooks)
          .where(and(
            eq(webhooks.isActive, true),
            eq(webhooks.orgProfileId, orgProfileId)
          ));
        return await allWebhooks.filter(webhook => webhook.events?.includes(eventType));
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getWebhooksByEvent() called without orgProfileId - should only be used by platform admins');
      const allWebhooks = await tx.select().from(webhooks)
        .where(eq(webhooks.isActive, true));
      return await allWebhooks.filter(webhook => webhook.events?.includes(eventType));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const allWebhooks = await tx.select().from(webhooks)
          .where(and(
            eq(webhooks.isActive, true),
            eq(webhooks.orgProfileId, orgProfileId)
          ));
        return await allWebhooks.filter(webhook => webhook.events?.includes(eventType));
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getWebhooksByEvent() called without orgProfileId - should only be used by platform admins');
      const allWebhooks = await tx.select().from(webhooks)
        .where(eq(webhooks.isActive, true));
      return await allWebhooks.filter(webhook => webhook.events?.includes(eventType));
    });
}

export async function createWebhook(webhook: InsertWebhook): Promise<Webhook> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(webhooks).values(webhook).returning();
      return await created;
    });
}

export async function updateWebhook(id: string, data: Partial<Webhook>): Promise<Webhook | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(webhooks)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(webhooks.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteWebhook(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(webhooks).where(eq(webhooks.id, id));
    });
}

export async function getWebhookLogs(webhookId: string, limit = 100, orgProfileId?: string): Promise<WebhookLog[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify webhook belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: webhookLogs.id,
          webhookId: webhookLogs.webhookId,
          eventType: webhookLogs.eventType,
          eventId: webhookLogs.eventId,
          payload: webhookLogs.payload,
          status: webhookLogs.status,
          httpStatusCode: webhookLogs.httpStatusCode,
          responseBody: webhookLogs.responseBody,
          errorMessage: webhookLogs.errorMessage,
          attemptNumber: webhookLogs.attemptNumber,
          nextRetryAt: webhookLogs.nextRetryAt,
          deliveredAt: webhookLogs.deliveredAt,
          createdAt: webhookLogs.createdAt,
        })
          .from(webhookLogs)
          .innerJoin(webhooks, eq(webhookLogs.webhookId, webhooks.id))
          .where(and(
            eq(webhookLogs.webhookId, webhookId),
            eq(webhooks.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(webhookLogs.createdAt))
          .limit(limit);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getWebhookLogs() called without orgProfileId - webhook ownership not verified');
      return await tx.select().from(webhookLogs)
        .where(eq(webhookLogs.webhookId, webhookId))
        .orderBy(desc(webhookLogs.createdAt))
        .limit(limit);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify webhook belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: webhookLogs.id,
          webhookId: webhookLogs.webhookId,
          eventType: webhookLogs.eventType,
          eventId: webhookLogs.eventId,
          payload: webhookLogs.payload,
          status: webhookLogs.status,
          httpStatusCode: webhookLogs.httpStatusCode,
          responseBody: webhookLogs.responseBody,
          errorMessage: webhookLogs.errorMessage,
          attemptNumber: webhookLogs.attemptNumber,
          nextRetryAt: webhookLogs.nextRetryAt,
          deliveredAt: webhookLogs.deliveredAt,
          createdAt: webhookLogs.createdAt,
        })
          .from(webhookLogs)
          .innerJoin(webhooks, eq(webhookLogs.webhookId, webhooks.id))
          .where(and(
            eq(webhookLogs.webhookId, webhookId),
            eq(webhooks.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(webhookLogs.createdAt))
          .limit(limit);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getWebhookLogs() called without orgProfileId - webhook ownership not verified');
      return await tx.select().from(webhookLogs)
        .where(eq(webhookLogs.webhookId, webhookId))
        .orderBy(desc(webhookLogs.createdAt))
        .limit(limit);
    });
}

export async function createWebhookLog(log: InsertWebhookLog): Promise<WebhookLog> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(webhookLogs).values(log).returning();
      return await created;
    });
}

export async function updateWebhookLog(id: string, data: Partial<WebhookLog>): Promise<WebhookLog | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(webhookLogs)
        .set(data)
        .where(eq(webhookLogs.id, id))
        .returning();
      return await updated;
    });
}

export async function createApiUsageLog(log: InsertApiUsageLog): Promise<ApiUsageLog> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(apiUsageLogs).values(log).returning();
      return await created;
    });
}

export async function updateApiUsageLog(id: string, data: Partial<ApiUsageLog>): Promise<ApiUsageLog | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(apiUsageLogs)
        .set(data)
        .where(eq(apiUsageLogs.id, id))
        .returning();
      return await updated;
    });
}

export async function getApiUsageLogs(apiKeyId: string, limit = 100, orgProfileId?: string): Promise<ApiUsageLog[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify API key belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: apiUsageLogs.id,
          apiKeyId: apiUsageLogs.apiKeyId,
          endpoint: apiUsageLogs.endpoint,
          method: apiUsageLogs.method,
          statusCode: apiUsageLogs.statusCode,
          responseTimeMs: apiUsageLogs.responseTimeMs,
          ipAddress: apiUsageLogs.ipAddress,
          userAgent: apiUsageLogs.userAgent,
          createdAt: apiUsageLogs.createdAt,
        })
          .from(apiUsageLogs)
          .innerJoin(apiKeys, eq(apiUsageLogs.apiKeyId, apiKeys.id))
          .where(and(
            eq(apiUsageLogs.apiKeyId, apiKeyId),
            eq(apiKeys.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(apiUsageLogs.createdAt))
          .limit(limit);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getApiUsageLogs() called without orgProfileId - API key ownership not verified');
      return await tx.select().from(apiUsageLogs)
        .where(eq(apiUsageLogs.apiKeyId, apiKeyId))
        .orderBy(desc(apiUsageLogs.createdAt))
        .limit(limit);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify API key belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: apiUsageLogs.id,
          apiKeyId: apiUsageLogs.apiKeyId,
          endpoint: apiUsageLogs.endpoint,
          method: apiUsageLogs.method,
          statusCode: apiUsageLogs.statusCode,
          responseTimeMs: apiUsageLogs.responseTimeMs,
          ipAddress: apiUsageLogs.ipAddress,
          userAgent: apiUsageLogs.userAgent,
          createdAt: apiUsageLogs.createdAt,
        })
          .from(apiUsageLogs)
          .innerJoin(apiKeys, eq(apiUsageLogs.apiKeyId, apiKeys.id))
          .where(and(
            eq(apiUsageLogs.apiKeyId, apiKeyId),
            eq(apiKeys.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(apiUsageLogs.createdAt))
          .limit(limit);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getApiUsageLogs() called without orgProfileId - API key ownership not verified');
      return await tx.select().from(apiUsageLogs)
        .where(eq(apiUsageLogs.apiKeyId, apiKeyId))
        .orderBy(desc(apiUsageLogs.createdAt))
        .limit(limit);
    });
}

export async function getIntegrations(): Promise<Integration[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(integrations).orderBy(desc(integrations.createdAt));
    });
}

export async function getIntegration(id: string): Promise<Integration | undefined> {
    return await withPlatformContext(async (tx) => {
      const [integration] = await tx.select().from(integrations).where(eq(integrations.id, id));
      return await integration;
    });
}

export async function createIntegration(data: InsertIntegration): Promise<Integration> {
    return await withPlatformContext(async (tx) => {
      const [integration] = await tx.insert(integrations).values(data).returning();
      return await integration;
    });
}

export async function updateIntegration(id: string, data: Partial<Integration>): Promise<Integration | undefined> {
    return await withPlatformContext(async (tx) => {
      const [integration] = await tx.update(integrations).set({ ...data, updatedAt: new Date() }).where(eq(integrations.id, id)).returning();
      return await integration;
    });
}

export async function deleteIntegration(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(integrations).where(eq(integrations.id, id));
    });
}

export async function getSecurityQuestionnaires(): Promise<SecurityQuestionnaire[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(securityQuestionnaires).orderBy(desc(securityQuestionnaires.createdAt));
    });
}

export async function getSecurityQuestionnaire(id: number): Promise<SecurityQuestionnaire | undefined> {
    return await withPlatformContext(async (tx) => {
      const [questionnaire] = await tx.select().from(securityQuestionnaires).where(eq(securityQuestionnaires.id, id));
      return await questionnaire;
    });
}

export async function getSecurityQuestionnaireByOrg(orgId: string): Promise<SecurityQuestionnaire | undefined> {
    return await withTenantRLS(orgId, async (tx) => {
      const [questionnaire] = await tx.select().from(securityQuestionnaires)
        .where(eq(securityQuestionnaires.orgId, orgId))
        .orderBy(desc(securityQuestionnaires.createdAt))
        .limit(1);
      return await questionnaire;
    });
}

export async function getSecurityQuestionnaireByUser(userId: string): Promise<SecurityQuestionnaire | undefined> {
    return await withPlatformContext(async (tx) => {
      const [questionnaire] = await tx.select().from(securityQuestionnaires)
        .where(eq(securityQuestionnaires.submittedBy, userId))
        .orderBy(desc(securityQuestionnaires.createdAt))
        .limit(1);
      return await questionnaire;
    });
}

export async function createSecurityQuestionnaire(questionnaire: InsertSecurityQuestionnaire): Promise<SecurityQuestionnaire> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(securityQuestionnaires).values({
        ...(questionnaire as any),
        startedAt: new Date(),
      } as typeof securityQuestionnaires.$inferInsert).returning();
      return await created;
    });
}

export async function updateSecurityQuestionnaire(id: number, data: Partial<SecurityQuestionnaire>): Promise<SecurityQuestionnaire | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(securityQuestionnaires).set({
        ...data,
        updatedAt: new Date(),
      }).where(eq(securityQuestionnaires.id, id)).returning();
      return await updated;
    });
}

export async function deleteSecurityQuestionnaire(id: number): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(securityQuestionnaires).where(eq(securityQuestionnaires.id, id));
    });
}

export async function getThirdPartyVendors(orgProfileId?: string): Promise<ThirdPartyVendor[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(thirdPartyVendors)
          .where(eq(thirdPartyVendors.orgProfileId, orgProfileId))
          .orderBy(desc(thirdPartyVendors.createdAt));
      }
      return await tx.select().from(thirdPartyVendors)
        .orderBy(desc(thirdPartyVendors.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(thirdPartyVendors)
          .where(eq(thirdPartyVendors.orgProfileId, orgProfileId))
          .orderBy(desc(thirdPartyVendors.createdAt));
      }
      return await tx.select().from(thirdPartyVendors)
        .orderBy(desc(thirdPartyVendors.createdAt));
    });
}

export async function getThirdPartyVendor(id: string): Promise<ThirdPartyVendor | undefined> {
    return await withPlatformContext(async (tx) => {
      const [vendor] = await tx.select().from(thirdPartyVendors)
        .where(eq(thirdPartyVendors.id, id));
      return await vendor;
    });
}

export async function createThirdPartyVendor(data: InsertThirdPartyVendor): Promise<ThirdPartyVendor> {
    return await withPlatformContext(async (tx) => {
      const [vendor] = await tx.insert(thirdPartyVendors).values(data).returning();
      return await vendor;
    });
}

export async function updateThirdPartyVendor(id: string, data: Partial<InsertThirdPartyVendor>): Promise<ThirdPartyVendor | undefined> {
    return await withPlatformContext(async (tx) => {
      const [vendor] = await tx.update(thirdPartyVendors)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(thirdPartyVendors.id, id))
        .returning();
      return await vendor;
    });
}

export async function deleteThirdPartyVendor(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(thirdPartyVendors).where(eq(thirdPartyVendors.id, id));
    });
}

export async function getVendorAssessments(vendorId: string, orgProfileId?: string): Promise<VendorAssessment[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify vendor belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: vendorAssessments.id,
          vendorId: vendorAssessments.vendorId,
          assessmentType: vendorAssessments.assessmentType,
          assessorId: vendorAssessments.assessorId,
          assessmentDate: vendorAssessments.assessmentDate,
          overallScore: vendorAssessments.overallScore,
          dataSecurityScore: vendorAssessments.dataSecurityScore,
          privacyComplianceScore: vendorAssessments.privacyComplianceScore,
          contractualScore: vendorAssessments.contractualScore,
          findings: vendorAssessments.findings,
          recommendations: vendorAssessments.recommendations,
          status: vendorAssessments.status,
          nextReviewDate: vendorAssessments.nextReviewDate,
          createdAt: vendorAssessments.createdAt,
        })
          .from(vendorAssessments)
          .innerJoin(thirdPartyVendors, eq(vendorAssessments.vendorId, thirdPartyVendors.id))
          .where(and(
            eq(vendorAssessments.vendorId, vendorId),
            eq(thirdPartyVendors.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(vendorAssessments.assessmentDate));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getVendorAssessments() called without orgProfileId - vendor ownership not verified');
      return await tx.select().from(vendorAssessments)
        .where(eq(vendorAssessments.vendorId, vendorId))
        .orderBy(desc(vendorAssessments.assessmentDate));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify vendor belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: vendorAssessments.id,
          vendorId: vendorAssessments.vendorId,
          assessmentType: vendorAssessments.assessmentType,
          assessorId: vendorAssessments.assessorId,
          assessmentDate: vendorAssessments.assessmentDate,
          overallScore: vendorAssessments.overallScore,
          dataSecurityScore: vendorAssessments.dataSecurityScore,
          privacyComplianceScore: vendorAssessments.privacyComplianceScore,
          contractualScore: vendorAssessments.contractualScore,
          findings: vendorAssessments.findings,
          recommendations: vendorAssessments.recommendations,
          status: vendorAssessments.status,
          nextReviewDate: vendorAssessments.nextReviewDate,
          createdAt: vendorAssessments.createdAt,
        })
          .from(vendorAssessments)
          .innerJoin(thirdPartyVendors, eq(vendorAssessments.vendorId, thirdPartyVendors.id))
          .where(and(
            eq(vendorAssessments.vendorId, vendorId),
            eq(thirdPartyVendors.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(vendorAssessments.assessmentDate));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getVendorAssessments() called without orgProfileId - vendor ownership not verified');
      return await tx.select().from(vendorAssessments)
        .where(eq(vendorAssessments.vendorId, vendorId))
        .orderBy(desc(vendorAssessments.assessmentDate));
    });
}

export async function getVendorAssessment(id: string): Promise<VendorAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [assessment] = await tx.select().from(vendorAssessments)
        .where(eq(vendorAssessments.id, id));
      return await assessment;
    });
}

export async function createVendorAssessment(data: InsertVendorAssessment): Promise<VendorAssessment> {
    return await withPlatformContext(async (tx) => {
      const [assessment] = await tx.insert(vendorAssessments).values(data).returning();
      return await assessment;
    });
}

export async function updateVendorAssessment(id: string, data: Partial<InsertVendorAssessment>): Promise<VendorAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [assessment] = await tx.update(vendorAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(vendorAssessments.id, id))
        .returning();
      return await assessment;
    });
}

export async function deleteVendorAssessment(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(vendorAssessments).where(eq(vendorAssessments.id, id));
    });
}

export async function getVendorQuestionnaires(vendorId: string, orgProfileId?: string): Promise<VendorQuestionnaire[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify vendor belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: vendorQuestionnaires.id,
          vendorId: vendorQuestionnaires.vendorId,
          templateName: vendorQuestionnaires.templateName,
          questions: vendorQuestionnaires.questions,
          responses: vendorQuestionnaires.responses,
          status: vendorQuestionnaires.status,
          sentDate: vendorQuestionnaires.sentDate,
          completedDate: vendorQuestionnaires.completedDate,
          createdAt: vendorQuestionnaires.createdAt,
          updatedAt: vendorQuestionnaires.updatedAt,
        })
          .from(vendorQuestionnaires)
          .innerJoin(thirdPartyVendors, eq(vendorQuestionnaires.vendorId, thirdPartyVendors.id))
          .where(and(
            eq(vendorQuestionnaires.vendorId, vendorId),
            eq(thirdPartyVendors.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(vendorQuestionnaires.createdAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getVendorQuestionnaires() called without orgProfileId - vendor ownership not verified');
      return await tx.select().from(vendorQuestionnaires)
        .where(eq(vendorQuestionnaires.vendorId, vendorId))
        .orderBy(desc(vendorQuestionnaires.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify vendor belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: vendorQuestionnaires.id,
          vendorId: vendorQuestionnaires.vendorId,
          templateName: vendorQuestionnaires.templateName,
          questions: vendorQuestionnaires.questions,
          responses: vendorQuestionnaires.responses,
          status: vendorQuestionnaires.status,
          sentDate: vendorQuestionnaires.sentDate,
          completedDate: vendorQuestionnaires.completedDate,
          createdAt: vendorQuestionnaires.createdAt,
          updatedAt: vendorQuestionnaires.updatedAt,
        })
          .from(vendorQuestionnaires)
          .innerJoin(thirdPartyVendors, eq(vendorQuestionnaires.vendorId, thirdPartyVendors.id))
          .where(and(
            eq(vendorQuestionnaires.vendorId, vendorId),
            eq(thirdPartyVendors.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(vendorQuestionnaires.createdAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getVendorQuestionnaires() called without orgProfileId - vendor ownership not verified');
      return await tx.select().from(vendorQuestionnaires)
        .where(eq(vendorQuestionnaires.vendorId, vendorId))
        .orderBy(desc(vendorQuestionnaires.createdAt));
    });
}

export async function getVendorQuestionnaire(id: string): Promise<VendorQuestionnaire | undefined> {
    return await withPlatformContext(async (tx) => {
      const [questionnaire] = await tx.select().from(vendorQuestionnaires)
        .where(eq(vendorQuestionnaires.id, id));
      return await questionnaire;
    });
}

export async function createVendorQuestionnaire(data: InsertVendorQuestionnaire): Promise<VendorQuestionnaire> {
    return await withPlatformContext(async (tx) => {
      const [questionnaire] = await tx.insert(vendorQuestionnaires).values(data).returning();
      return await questionnaire;
    });
}

export async function updateVendorQuestionnaire(id: string, data: Partial<InsertVendorQuestionnaire>): Promise<VendorQuestionnaire | undefined> {
    return await withPlatformContext(async (tx) => {
      const [questionnaire] = await tx.update(vendorQuestionnaires)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(vendorQuestionnaires.id, id))
        .returning();
      return await questionnaire;
    });
}

export async function deleteVendorQuestionnaire(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(vendorQuestionnaires).where(eq(vendorQuestionnaires.id, id));
    });
}

export async function getEvidenceItems(orgProfileId?: string): Promise<EvidenceItem[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(evidenceItems)
          .where(eq(evidenceItems.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceItems.createdAt));
      }
      return await tx.select().from(evidenceItems)
        .orderBy(desc(evidenceItems.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(evidenceItems)
          .where(eq(evidenceItems.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceItems.createdAt));
      }
      return await tx.select().from(evidenceItems)
        .orderBy(desc(evidenceItems.createdAt));
    });
}

export async function getEvidenceItem(id: string): Promise<EvidenceItem | undefined> {
    return await withPlatformContext(async (tx) => {
      const [item] = await tx.select().from(evidenceItems)
        .where(eq(evidenceItems.id, id));
      return await item;
    });
}

export async function createEvidenceItem(data: InsertEvidenceItem): Promise<EvidenceItem> {
    return await withPlatformContext(async (tx) => {
      const [item] = await tx.insert(evidenceItems).values(data).returning();
      return await item;
    });
}

export async function updateEvidenceItem(id: string, data: Partial<InsertEvidenceItem>): Promise<EvidenceItem | undefined> {
    return await withPlatformContext(async (tx) => {
      const [item] = await tx.update(evidenceItems)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(evidenceItems.id, id))
        .returning();
      return await item;
    });
}

export async function deleteEvidenceItem(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(evidenceControlLinks).where(eq(evidenceControlLinks.evidenceId, id));
      await tx.delete(evidenceItems).where(eq(evidenceItems.id, id));
    });
}

export async function getEvidenceControlLinks(evidenceId: string, orgProfileId?: string): Promise<EvidenceControlLink[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify evidence belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: evidenceControlLinks.id,
          evidenceId: evidenceControlLinks.evidenceId,
          controlId: evidenceControlLinks.controlId,
          linkType: evidenceControlLinks.linkType,
          linkedAt: evidenceControlLinks.linkedAt,
          linkedBy: evidenceControlLinks.linkedBy,
          notes: evidenceControlLinks.notes,
        })
          .from(evidenceControlLinks)
          .innerJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
          .where(and(
            eq(evidenceControlLinks.evidenceId, evidenceId),
            eq(evidenceItems.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(evidenceControlLinks.linkedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getEvidenceControlLinks() called without orgProfileId - evidence ownership not verified');
      return await tx.select().from(evidenceControlLinks)
        .where(eq(evidenceControlLinks.evidenceId, evidenceId))
        .orderBy(desc(evidenceControlLinks.linkedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify evidence belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: evidenceControlLinks.id,
          evidenceId: evidenceControlLinks.evidenceId,
          controlId: evidenceControlLinks.controlId,
          linkType: evidenceControlLinks.linkType,
          linkedAt: evidenceControlLinks.linkedAt,
          linkedBy: evidenceControlLinks.linkedBy,
          notes: evidenceControlLinks.notes,
        })
          .from(evidenceControlLinks)
          .innerJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
          .where(and(
            eq(evidenceControlLinks.evidenceId, evidenceId),
            eq(evidenceItems.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(evidenceControlLinks.linkedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getEvidenceControlLinks() called without orgProfileId - evidence ownership not verified');
      return await tx.select().from(evidenceControlLinks)
        .where(eq(evidenceControlLinks.evidenceId, evidenceId))
        .orderBy(desc(evidenceControlLinks.linkedAt));
    });
}

export async function getEvidenceControlLinksByControl(controlId: string, orgProfileId?: string): Promise<EvidenceControlLink[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify control belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: evidenceControlLinks.id,
          evidenceId: evidenceControlLinks.evidenceId,
          controlId: evidenceControlLinks.controlId,
          linkType: evidenceControlLinks.linkType,
          linkedAt: evidenceControlLinks.linkedAt,
          linkedBy: evidenceControlLinks.linkedBy,
          notes: evidenceControlLinks.notes,
        })
          .from(evidenceControlLinks)
          .innerJoin(privacyControls, eq(evidenceControlLinks.controlId, privacyControls.id))
          .where(and(
            eq(evidenceControlLinks.controlId, controlId),
            eq(privacyControls.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(evidenceControlLinks.linkedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getEvidenceControlLinksByControl() called without orgProfileId - control ownership not verified');
      return await tx.select().from(evidenceControlLinks)
        .where(eq(evidenceControlLinks.controlId, controlId))
        .orderBy(desc(evidenceControlLinks.linkedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify control belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: evidenceControlLinks.id,
          evidenceId: evidenceControlLinks.evidenceId,
          controlId: evidenceControlLinks.controlId,
          linkType: evidenceControlLinks.linkType,
          linkedAt: evidenceControlLinks.linkedAt,
          linkedBy: evidenceControlLinks.linkedBy,
          notes: evidenceControlLinks.notes,
        })
          .from(evidenceControlLinks)
          .innerJoin(privacyControls, eq(evidenceControlLinks.controlId, privacyControls.id))
          .where(and(
            eq(evidenceControlLinks.controlId, controlId),
            eq(privacyControls.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(evidenceControlLinks.linkedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getEvidenceControlLinksByControl() called without orgProfileId - control ownership not verified');
      return await tx.select().from(evidenceControlLinks)
        .where(eq(evidenceControlLinks.controlId, controlId))
        .orderBy(desc(evidenceControlLinks.linkedAt));
    });
}

export async function getEvidenceWithControlLinks(controlId: string, orgProfileId?: string): Promise<Array<EvidenceControlLink & { evidence: EvidenceItem | null }>> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify control belongs to org and fetch evidence in single query
        return await tx.select({
          // Link fields
          id: evidenceControlLinks.id,
          evidenceId: evidenceControlLinks.evidenceId,
          controlId: evidenceControlLinks.controlId,
          linkType: evidenceControlLinks.linkType,
          linkedAt: evidenceControlLinks.linkedAt,
          linkedBy: evidenceControlLinks.linkedBy,
          notes: evidenceControlLinks.notes,
          // Evidence fields (nested as 'evidence')
          evidence: {
            id: evidenceItems.id,
            orgProfileId: evidenceItems.orgProfileId,
            title: evidenceItems.title,
            description: evidenceItems.description,
            fileName: evidenceItems.fileName,
            fileUrl: evidenceItems.fileUrl,
            fileSize: evidenceItems.fileSize,
            mimeType: evidenceItems.mimeType,
            uploadedBy: evidenceItems.uploadedBy,
            uploadedAt: evidenceItems.uploadedAt,
            documentType: evidenceItems.documentType,
            tags: evidenceItems.tags,
            status: evidenceItems.status,
            reviewedBy: evidenceItems.reviewedBy,
            reviewedAt: evidenceItems.reviewedAt,
            expiresAt: evidenceItems.expiresAt,
            createdAt: evidenceItems.createdAt,
            updatedAt: evidenceItems.updatedAt,
          }
        } as any)
          .from(evidenceControlLinks)
          .innerJoin(privacyControls, eq(evidenceControlLinks.controlId, privacyControls.id))
          .leftJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
          .where(and(
            eq(evidenceControlLinks.controlId, controlId),
            eq(privacyControls.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(evidenceControlLinks.linkedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getEvidenceWithControlLinks() called without orgProfileId - control ownership not verified');
      return await tx.select({
        // Link fields
        id: evidenceControlLinks.id,
        evidenceId: evidenceControlLinks.evidenceId,
        controlId: evidenceControlLinks.controlId,
        linkType: evidenceControlLinks.linkType,
        linkedAt: evidenceControlLinks.linkedAt,
        linkedBy: evidenceControlLinks.linkedBy,
        notes: evidenceControlLinks.notes,
        // Evidence fields (nested as 'evidence')
        evidence: {
          id: evidenceItems.id,
          orgProfileId: evidenceItems.orgProfileId,
          title: evidenceItems.title,
          description: evidenceItems.description,
          fileName: evidenceItems.fileName,
          fileUrl: evidenceItems.fileUrl,
          fileSize: evidenceItems.fileSize,
          mimeType: evidenceItems.mimeType,
          uploadedBy: evidenceItems.uploadedBy,
          uploadedAt: evidenceItems.uploadedAt,
          documentType: evidenceItems.documentType,
          tags: evidenceItems.tags,
          status: evidenceItems.status,
          reviewedBy: evidenceItems.reviewedBy,
          reviewedAt: evidenceItems.reviewedAt,
          expiresAt: evidenceItems.expiresAt,
          createdAt: evidenceItems.createdAt,
          updatedAt: evidenceItems.updatedAt,
        }
      } as any)
        .from(evidenceControlLinks)
        .leftJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
        .where(eq(evidenceControlLinks.controlId, controlId))
        .orderBy(desc(evidenceControlLinks.linkedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify control belongs to org and fetch evidence in single query
        return await tx.select({
          // Link fields
          id: evidenceControlLinks.id,
          evidenceId: evidenceControlLinks.evidenceId,
          controlId: evidenceControlLinks.controlId,
          linkType: evidenceControlLinks.linkType,
          linkedAt: evidenceControlLinks.linkedAt,
          linkedBy: evidenceControlLinks.linkedBy,
          notes: evidenceControlLinks.notes,
          // Evidence fields (nested as 'evidence')
          evidence: {
            id: evidenceItems.id,
            orgProfileId: evidenceItems.orgProfileId,
            title: evidenceItems.title,
            description: evidenceItems.description,
            fileName: evidenceItems.fileName,
            fileUrl: evidenceItems.fileUrl,
            fileSize: evidenceItems.fileSize,
            mimeType: evidenceItems.mimeType,
            uploadedBy: evidenceItems.uploadedBy,
            uploadedAt: evidenceItems.uploadedAt,
            documentType: evidenceItems.documentType,
            tags: evidenceItems.tags,
            status: evidenceItems.status,
            reviewedBy: evidenceItems.reviewedBy,
            reviewedAt: evidenceItems.reviewedAt,
            expiresAt: evidenceItems.expiresAt,
            createdAt: evidenceItems.createdAt,
            updatedAt: evidenceItems.updatedAt,
          }
        } as any)
          .from(evidenceControlLinks)
          .innerJoin(privacyControls, eq(evidenceControlLinks.controlId, privacyControls.id))
          .leftJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
          .where(and(
            eq(evidenceControlLinks.controlId, controlId),
            eq(privacyControls.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(evidenceControlLinks.linkedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getEvidenceWithControlLinks() called without orgProfileId - control ownership not verified');
      return await tx.select({
        // Link fields
        id: evidenceControlLinks.id,
        evidenceId: evidenceControlLinks.evidenceId,
        controlId: evidenceControlLinks.controlId,
        linkType: evidenceControlLinks.linkType,
        linkedAt: evidenceControlLinks.linkedAt,
        linkedBy: evidenceControlLinks.linkedBy,
        notes: evidenceControlLinks.notes,
        // Evidence fields (nested as 'evidence')
        evidence: {
          id: evidenceItems.id,
          orgProfileId: evidenceItems.orgProfileId,
          title: evidenceItems.title,
          description: evidenceItems.description,
          fileName: evidenceItems.fileName,
          fileUrl: evidenceItems.fileUrl,
          fileSize: evidenceItems.fileSize,
          mimeType: evidenceItems.mimeType,
          uploadedBy: evidenceItems.uploadedBy,
          uploadedAt: evidenceItems.uploadedAt,
          documentType: evidenceItems.documentType,
          tags: evidenceItems.tags,
          status: evidenceItems.status,
          reviewedBy: evidenceItems.reviewedBy,
          reviewedAt: evidenceItems.reviewedAt,
          expiresAt: evidenceItems.expiresAt,
          createdAt: evidenceItems.createdAt,
          updatedAt: evidenceItems.updatedAt,
        }
      } as any)
        .from(evidenceControlLinks)
        .leftJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
        .where(eq(evidenceControlLinks.controlId, controlId))
        .orderBy(desc(evidenceControlLinks.linkedAt));
    });
}

export async function createEvidenceControlLink(data: InsertEvidenceControlLink): Promise<EvidenceControlLink> {
    return await withPlatformContext(async (tx) => {
      const [link] = await tx.insert(evidenceControlLinks).values(data).returning();
      return await link;
    });
}

export async function deleteEvidenceControlLink(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(evidenceControlLinks).where(eq(evidenceControlLinks.id, id));
    });
}

export async function getEvidenceRequirements(orgProfileId?: string): Promise<EvidenceRequirement[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(evidenceRequirements)
          .where(eq(evidenceRequirements.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceRequirements.createdAt));
      }
      return await tx.select().from(evidenceRequirements)
        .orderBy(desc(evidenceRequirements.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(evidenceRequirements)
          .where(eq(evidenceRequirements.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceRequirements.createdAt));
      }
      return await tx.select().from(evidenceRequirements)
        .orderBy(desc(evidenceRequirements.createdAt));
    });
}

export async function getEvidenceRequirement(id: string): Promise<EvidenceRequirement | undefined> {
    return await withPlatformContext(async (tx) => {
      const [req] = await tx.select().from(evidenceRequirements)
        .where(eq(evidenceRequirements.id, id));
      return await req;
    });
}

export async function createEvidenceRequirement(data: InsertEvidenceRequirement): Promise<EvidenceRequirement> {
    return await withPlatformContext(async (tx) => {
      const [req] = await tx.insert(evidenceRequirements).values(data).returning();
      return await req;
    });
}

export async function updateEvidenceRequirement(id: string, data: Partial<InsertEvidenceRequirement>): Promise<EvidenceRequirement | undefined> {
    return await withPlatformContext(async (tx) => {
      const [req] = await tx.update(evidenceRequirements)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(evidenceRequirements.id, id))
        .returning();
      return await req;
    });
}

export async function getTrustCenterSection(orgProfileId: string): Promise<TrustCenterSection | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [section] = await tx.select().from(trustCenterSections)
        .where(eq(trustCenterSections.orgProfileId, orgProfileId));
      return await section;
    });
}

export async function upsertTrustCenterSection(data: InsertTrustCenterSection): Promise<TrustCenterSection> {
    return await withPlatformContext(async (tx) => {
      if (data.orgProfileId) {
        const existing = await getTrustCenterSection(data.orgProfileId);
        if (existing) {
          const [updated] = await tx.update(trustCenterSections)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(trustCenterSections.id, existing.id))
            .returning();
          return await updated;
        }
      }
      const [created] = await tx.insert(trustCenterSections).values(data).returning();
      return await created;
    });
}

export async function getTrustCenterCertifications(orgProfileId: string): Promise<TrustCenterCertification[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(trustCenterCertifications)
        .where(eq(trustCenterCertifications.orgProfileId, orgProfileId))
        .orderBy(trustCenterCertifications.displayOrder);
    });
}

export async function createTrustCenterCertification(data: InsertTrustCenterCertification): Promise<TrustCenterCertification> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(trustCenterCertifications).values(data).returning();
      return await created;
    });
}

export async function updateTrustCenterCertification(id: string, data: Partial<InsertTrustCenterCertification>): Promise<TrustCenterCertification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(trustCenterCertifications)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(trustCenterCertifications.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteTrustCenterCertification(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(trustCenterCertifications).where(eq(trustCenterCertifications.id, id));
    });
}

export async function getTrustCenterDocuments(orgProfileId: string): Promise<TrustCenterDocument[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(trustCenterDocuments)
        .where(eq(trustCenterDocuments.orgProfileId, orgProfileId))
        .orderBy(trustCenterDocuments.displayOrder);
    });
}

export async function createTrustCenterDocument(data: InsertTrustCenterDocument): Promise<TrustCenterDocument> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(trustCenterDocuments).values(data).returning();
      return await created;
    });
}

export async function updateTrustCenterDocument(id: string, data: Partial<InsertTrustCenterDocument>): Promise<TrustCenterDocument | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(trustCenterDocuments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(trustCenterDocuments.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteTrustCenterDocument(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(trustCenterDocuments).where(eq(trustCenterDocuments.id, id));
    });
}

export async function getTrustCenterFaqs(orgProfileId: string): Promise<TrustCenterFaq[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(trustCenterFaqs)
        .where(eq(trustCenterFaqs.orgProfileId, orgProfileId))
        .orderBy(trustCenterFaqs.displayOrder);
    });
}

export async function createTrustCenterFaq(data: InsertTrustCenterFaq): Promise<TrustCenterFaq> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(trustCenterFaqs).values(data).returning();
      return await created;
    });
}

export async function updateTrustCenterFaq(id: string, data: Partial<InsertTrustCenterFaq>): Promise<TrustCenterFaq | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(trustCenterFaqs)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(trustCenterFaqs.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteTrustCenterFaq(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(trustCenterFaqs).where(eq(trustCenterFaqs.id, id));
    });
}

export async function getCertifications(orgProfileId: string): Promise<Certification[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(certifications)
        .where(eq(certifications.orgProfileId, orgProfileId))
        .orderBy(desc(certifications.createdAt));
    });
}

export async function getCertification(id: string): Promise<Certification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [cert] = await tx.select().from(certifications)
        .where(eq(certifications.id, id));
      return await cert;
    });
}

export async function createCertification(data: InsertCertification): Promise<Certification> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(certifications).values(data).returning();
      return await created;
    });
}

export async function updateCertification(id: string, data: Partial<InsertCertification>): Promise<Certification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(certifications)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(certifications.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteCertification(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(certificationEvidence).where(eq(certificationEvidence.certificationId, id));
      await tx.delete(certificationReminders).where(eq(certificationReminders.certificationId, id));
      await tx.delete(certifications).where(eq(certifications.id, id));
    });
}

export async function getCertificationEvidence(certificationId: string, orgProfileId?: string): Promise<CertificationEvidence[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify certification belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: certificationEvidence.id,
          certificationId: certificationEvidence.certificationId,
          title: certificationEvidence.title,
          description: certificationEvidence.description,
          fileName: certificationEvidence.fileName,
          fileUrl: certificationEvidence.fileUrl,
          fileSize: certificationEvidence.fileSize,
          uploadedBy: certificationEvidence.uploadedBy,
          uploadedAt: certificationEvidence.uploadedAt,
        })
          .from(certificationEvidence)
          .innerJoin(certifications, eq(certificationEvidence.certificationId, certifications.id))
          .where(and(
            eq(certificationEvidence.certificationId, certificationId),
            eq(certifications.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(certificationEvidence.uploadedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getCertificationEvidence() called without orgProfileId - certification ownership not verified');
      return await tx.select().from(certificationEvidence)
        .where(eq(certificationEvidence.certificationId, certificationId))
        .orderBy(desc(certificationEvidence.uploadedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify certification belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: certificationEvidence.id,
          certificationId: certificationEvidence.certificationId,
          title: certificationEvidence.title,
          description: certificationEvidence.description,
          fileName: certificationEvidence.fileName,
          fileUrl: certificationEvidence.fileUrl,
          fileSize: certificationEvidence.fileSize,
          uploadedBy: certificationEvidence.uploadedBy,
          uploadedAt: certificationEvidence.uploadedAt,
        })
          .from(certificationEvidence)
          .innerJoin(certifications, eq(certificationEvidence.certificationId, certifications.id))
          .where(and(
            eq(certificationEvidence.certificationId, certificationId),
            eq(certifications.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(certificationEvidence.uploadedAt));
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getCertificationEvidence() called without orgProfileId - certification ownership not verified');
      return await tx.select().from(certificationEvidence)
        .where(eq(certificationEvidence.certificationId, certificationId))
        .orderBy(desc(certificationEvidence.uploadedAt));
    });
}

export async function createCertificationEvidence(data: InsertCertificationEvidence): Promise<CertificationEvidence> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(certificationEvidence).values(data).returning();
      return await created;
    });
}

export async function deleteCertificationEvidence(id: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(certificationEvidence).where(eq(certificationEvidence.id, id));
    });
}

export async function getCertificationReminders(certificationId: string, orgProfileId?: string): Promise<CertificationReminder[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify certification belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: certificationReminders.id,
          certificationId: certificationReminders.certificationId,
          leadDays: certificationReminders.leadDays,
          reminderDate: certificationReminders.reminderDate,
          isSent: certificationReminders.isSent,
          sentAt: certificationReminders.sentAt,
          createdAt: certificationReminders.createdAt,
        })
          .from(certificationReminders)
          .innerJoin(certifications, eq(certificationReminders.certificationId, certifications.id))
          .where(and(
            eq(certificationReminders.certificationId, certificationId),
            eq(certifications.orgProfileId, orgProfileId)
          ))
          .orderBy(certificationReminders.reminderDate);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getCertificationReminders() called without orgProfileId - certification ownership not verified');
      return await tx.select().from(certificationReminders)
        .where(eq(certificationReminders.certificationId, certificationId))
        .orderBy(certificationReminders.reminderDate);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify certification belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: certificationReminders.id,
          certificationId: certificationReminders.certificationId,
          leadDays: certificationReminders.leadDays,
          reminderDate: certificationReminders.reminderDate,
          isSent: certificationReminders.isSent,
          sentAt: certificationReminders.sentAt,
          createdAt: certificationReminders.createdAt,
        })
          .from(certificationReminders)
          .innerJoin(certifications, eq(certificationReminders.certificationId, certifications.id))
          .where(and(
            eq(certificationReminders.certificationId, certificationId),
            eq(certifications.orgProfileId, orgProfileId)
          ))
          .orderBy(certificationReminders.reminderDate);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getCertificationReminders() called without orgProfileId - certification ownership not verified');
      return await tx.select().from(certificationReminders)
        .where(eq(certificationReminders.certificationId, certificationId))
        .orderBy(certificationReminders.reminderDate);
    });
}

export async function createCertificationReminder(data: InsertCertificationReminder): Promise<CertificationReminder> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(certificationReminders).values(data).returning();
      return await created;
    });
}

export async function getUpcomingCertificationExpiries(orgProfileId: string, days: number): Promise<Certification[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const { lte, gte } = await import("drizzle-orm");
      const now = new Date();
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);
      
      return await tx.select().from(certifications)
        .where(and(
          eq(certifications.orgProfileId, orgProfileId),
          gte(certifications.expiryDate, now),
          lte(certifications.expiryDate, futureDate)
        ))
        .orderBy(certifications.expiryDate);
    });
}

export async function getTrustCenterConfig(orgProfileId: string): Promise<TrustCenterConfig | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [config] = await tx.select().from(trustCenterConfigs)
        .where(eq(trustCenterConfigs.orgProfileId, orgProfileId));
      return await config;
    });
}

export async function getTrustCenterConfigBySlug(slug: string): Promise<TrustCenterConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.select().from(trustCenterConfigs)
        .where(eq(trustCenterConfigs.customSlug, slug));
      return await config;
    });
}

export async function createTrustCenterConfig(data: InsertTrustCenterConfig): Promise<TrustCenterConfig> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.insert(trustCenterConfigs).values(data).returning();
      return await config;
    });
}

export async function updateTrustCenterConfig(orgProfileId: string, data: Partial<InsertTrustCenterConfig>): Promise<TrustCenterConfig | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [config] = await tx.update(trustCenterConfigs)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(trustCenterConfigs.orgProfileId, orgProfileId))
        .returning();
      return await config;
    });
}

export async function upsertTrustCenterConfig(data: InsertTrustCenterConfig): Promise<TrustCenterConfig> {
    return await withPlatformContext(async (tx) => {
      const existing = await getTrustCenterConfig(data.orgProfileId);
      if (existing) {
        const [updated] = await tx.update(trustCenterConfigs)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(trustCenterConfigs.id, existing.id))
          .returning();
        return await updated;
      }
      return await createTrustCenterConfig(data);
    });
}

export async function getTrustCenterPublications(orgProfileId: string): Promise<TrustCenterPublication[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(trustCenterPublications)
        .where(eq(trustCenterPublications.orgProfileId, orgProfileId))
        .orderBy(desc(trustCenterPublications.publishedAt));
    });
}

export async function getActivePublication(orgProfileId: string): Promise<TrustCenterPublication | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [pub] = await tx.select().from(trustCenterPublications)
        .where(and(
          eq(trustCenterPublications.orgProfileId, orgProfileId),
          eq(trustCenterPublications.isActive, true)
        ));
      return await pub;
    });
}

export async function createTrustCenterPublication(data: InsertTrustCenterPublication): Promise<TrustCenterPublication> {
    return await withPlatformContext(async (tx) => {
      // Deactivate all existing publications for this org
      await tx.update(trustCenterPublications)
        .set({ isActive: false })
        .where(eq(trustCenterPublications.orgProfileId, data.orgProfileId));
      
      const [pub] = await tx.insert(trustCenterPublications).values(data).returning();
      return await pub;
    });
}

export async function getLatestPublicationVersion(orgProfileId: string): Promise<number> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [latest] = await tx.select().from(trustCenterPublications)
        .where(eq(trustCenterPublications.orgProfileId, orgProfileId))
        .orderBy(desc(trustCenterPublications.version))
        .limit(1);
      return await latest?.version || 0;
    });
}

export async function getResellerClientSubmissionByOrgId(orgId: string): Promise<ResellerClientSubmission | undefined> {
    return await withTenantRLS(orgId, async (tx) => {
      const [submission] = await tx.select().from(resellerClientSubmissions).where(eq(resellerClientSubmissions.provisionedOrgId, orgId));
      return await submission;
    });
}

export async function getDiagrams(orgProfileId: string, type?: string): Promise<Diagram[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const conditions = [eq(diagrams.orgProfileId, orgProfileId)];
      if (type) {
        conditions.push(eq(diagrams.type, type as any));
      }
      return await await tx.select().from(diagrams).where(and(...conditions)).orderBy(desc(diagrams.updatedAt));
    });
}

export async function getDiagram(id: string, orgProfileId: string): Promise<Diagram | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [diagram] = await tx.select().from(diagrams).where(and(eq(diagrams.id, id), eq(diagrams.orgProfileId, orgProfileId)));
      return await diagram;
    });
}

export async function createDiagram(diagram: InsertDiagram): Promise<Diagram> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(diagrams).values(diagram).returning();
      return await created;
    });
}

export async function updateDiagram(id: string, orgProfileId: string, updates: Partial<InsertDiagram>): Promise<Diagram> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [updated] = await tx.update(diagrams).set({ ...updates, updatedAt: new Date() }).where(and(eq(diagrams.id, id), eq(diagrams.orgProfileId, orgProfileId))).returning();
      return await updated;
    });
}

export async function deleteDiagram(id: string, orgProfileId: string): Promise<void> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const diagram = await getDiagram(id, orgProfileId);
      if (diagram) {
        await tx.delete(diagramEdges).where(eq(diagramEdges.diagramId, id));
        await tx.delete(diagramNodes).where(eq(diagramNodes.diagramId, id));
        await tx.delete(diagrams).where(and(eq(diagrams.id, id), eq(diagrams.orgProfileId, orgProfileId)));
      }
    });
}

export async function getDiagramNodes(diagramId: string): Promise<DiagramNode[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(diagramNodes).where(eq(diagramNodes.diagramId, diagramId));
    });
}

export async function getDiagramEdges(diagramId: string): Promise<DiagramEdge[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(diagramEdges).where(eq(diagramEdges.diagramId, diagramId));
    });
}

export async function saveDiagramGraph(diagramId: string, orgProfileId: string, nodes: InsertDiagramNode[], edges: InsertDiagramEdge[]): Promise<{ nodes: DiagramNode[], edges: DiagramEdge[] }> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const diagram = await getDiagram(diagramId, orgProfileId);
      if (!diagram) throw new Error("Diagram not found");

      await tx.delete(diagramEdges).where(eq(diagramEdges.diagramId, diagramId));
      await tx.delete(diagramNodes).where(eq(diagramNodes.diagramId, diagramId));

      let newNodes: DiagramNode[] = [];
      let newEdges: DiagramEdge[] = [];

      if (nodes.length > 0) {
        newNodes = await tx.insert(diagramNodes).values(nodes.map(n => ({ ...n, diagramId }))).returning();
      }
      if (edges.length > 0) {
        newEdges = await tx.insert(diagramEdges).values(edges.map(e => ({ ...e, diagramId }))).returning();
      }

      await tx.update(diagrams).set({ updatedAt: new Date() }).where(eq(diagrams.id, diagramId));

      return await { nodes: newNodes, edges: newEdges };
    });
}
