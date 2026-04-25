import { db } from "../db";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";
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
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(apiKeys)
    .where(eq(apiKeys.orgProfileId, resolvedOrgId))
    .orderBy(desc(apiKeys.createdAt));
}

export async function getApiKey(id: string, orgProfileId?: string): Promise<ApiKey | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .select()
    .from(apiKeys)
    .where(and(eq(apiKeys.id, id), eq(apiKeys.orgProfileId, resolvedOrgId)));
  return key;
}

export async function getApiKeyByHash(
  keyHash: string,
  orgProfileId?: string,
): Promise<ApiKey | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [key] = await db
    .select()
    .from(apiKeys)
    .where(and(eq(apiKeys.keyHash, keyHash), eq(apiKeys.orgProfileId, resolvedOrgId)));
  return key;
}

export async function createApiKey(
  key: Omit<InsertApiKey, "keyHash"> & { keyHash: string },
): Promise<ApiKey> {
  const resolvedOrgId = key.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(apiKeys)
    .values({ ...key, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateApiKey(
  id: string,
  orgProfileId: string,
  data: Partial<ApiKey>,
): Promise<ApiKey | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(apiKeys)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function revokeApiKey(
  id: string,
  orgProfileId: string,
  revokedBy: string,
  reason?: string,
): Promise<ApiKey | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(apiKeys)
    .set({
      status: "revoked",
      revokedAt: new Date(),
      revokedBy,
      revokeReason: reason,
      updatedAt: new Date(),
    })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getWebhooks(orgProfileId?: string): Promise<Webhook[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(webhooks)
    .where(eq(webhooks.orgProfileId, resolvedOrgId))
    .orderBy(desc(webhooks.createdAt));
}

export async function getWebhook(id: string, orgProfileId?: string): Promise<Webhook | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [webhook] = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.id, id), eq(webhooks.orgProfileId, resolvedOrgId)));
  return webhook;
}

export async function getWebhooksByEvent(
  eventType: string,
  orgProfileId?: string,
): Promise<Webhook[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const allWebhooks = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.isActive, true), eq(webhooks.orgProfileId, resolvedOrgId)));
  return allWebhooks.filter((webhook) => webhook.events?.includes(eventType));
}

export async function createWebhook(webhook: InsertWebhook): Promise<Webhook> {
  const resolvedOrgId = webhook.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(webhooks)
    .values({ ...webhook, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateWebhook(
  id: string,
  orgProfileId: string,
  data: Partial<Webhook>,
): Promise<Webhook | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(webhooks)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(webhooks.id, id), eq(webhooks.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteWebhook(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(webhooks)
    .where(and(eq(webhooks.id, id), eq(webhooks.orgProfileId, resolvedOrgId)));
}

export async function getWebhookLogs(
  webhookId: string,
  orgProfileId?: string,
  limit = 100,
): Promise<WebhookLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify webhook belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(and(eq(webhookLogs.webhookId, webhookId), eq(webhooks.orgProfileId, resolvedOrgId)))
    .orderBy(desc(webhookLogs.createdAt))
    .limit(limit);
}

export async function createWebhookLog(log: InsertWebhookLog): Promise<WebhookLog> {
  // WebhookLogs reference a webhook, so we rely on the webhook's orgProfileId scoping elsewhere,
  // but for create, we should at least check we aren't creating unlinked logs if possible.
  // However, InsertWebhookLog doesn't have orgProfileId itself, it's linked via webhookId.
  const [created] = await db.insert(webhookLogs).values(log).returning();
  return created;
}

export async function updateWebhookLog(
  id: string,
  orgProfileId?: string,
  data: Partial<WebhookLog> = {},
): Promise<WebhookLog | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify ownership via join
  const [existing] = await db
    .select()
    .from(webhookLogs)
    .innerJoin(webhooks, eq(webhookLogs.webhookId, webhooks.id))
    .where(and(eq(webhookLogs.id, id), eq(webhooks.orgProfileId, resolvedOrgId)));

  if (!existing) return undefined;

  const [updated] = await db
    .update(webhookLogs)
    .set(data)
    .where(eq(webhookLogs.id, id))
    .returning();
  return updated;
}

export async function createApiUsageLog(log: InsertApiUsageLog): Promise<ApiUsageLog> {
  // Usage logs are linked via apiKeyId.
  const [created] = await db.insert(apiUsageLogs).values(log).returning();
  return created;
}

export async function updateApiUsageLog(
  id: string,
  orgProfileId?: string,
  data: Partial<ApiUsageLog> = {},
): Promise<ApiUsageLog | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify ownership via join
  const [existing] = await db
    .select()
    .from(apiUsageLogs)
    .innerJoin(apiKeys, eq(apiUsageLogs.apiKeyId, apiKeys.id))
    .where(and(eq(apiUsageLogs.id, id), eq(apiKeys.orgProfileId, resolvedOrgId)));

  if (!existing) return undefined;

  const [updated] = await db
    .update(apiUsageLogs)
    .set(data)
    .where(eq(apiUsageLogs.id, id))
    .returning();
  return updated;
}

export async function getApiUsageLogs(
  apiKeyId: string,
  orgProfileId?: string,
  limit = 100,
): Promise<ApiUsageLog[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify API key belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(and(eq(apiUsageLogs.apiKeyId, apiKeyId), eq(apiKeys.orgProfileId, resolvedOrgId)))
    .orderBy(desc(apiUsageLogs.createdAt))
    .limit(limit);
}

export async function getIntegrations(orgProfileId?: string): Promise<Integration[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(integrations)
    .where(eq(integrations.orgProfileId, resolvedOrgId))
    .orderBy(desc(integrations.createdAt));
}

export async function getIntegration(
  id: string,
  orgProfileId?: string,
): Promise<Integration | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .select()
    .from(integrations)
    .where(and(eq(integrations.id, id), eq(integrations.orgProfileId, resolvedOrgId)));
  return integration;
}

export async function createIntegration(data: InsertIntegration): Promise<Integration> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .insert(integrations)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return integration;
}

export async function updateIntegration(
  id: string,
  orgProfileId?: string,
  data: Partial<Integration> = {},
): Promise<Integration | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [integration] = await db
    .update(integrations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(integrations.id, id), eq(integrations.orgProfileId, resolvedOrgId)))
    .returning();
  return integration;
}

export async function deleteIntegration(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(integrations)
    .where(and(eq(integrations.id, id), eq(integrations.orgProfileId, resolvedOrgId)));
}

export async function getSecurityQuestionnaires(
  orgProfileId?: string,
): Promise<SecurityQuestionnaire[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(securityQuestionnaires)
    .where(eq(securityQuestionnaires.orgId, resolvedOrgId))
    .orderBy(desc(securityQuestionnaires.createdAt));
}

export async function getSecurityQuestionnaire(
  id: number,
  orgProfileId?: string,
): Promise<SecurityQuestionnaire | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [questionnaire] = await db
    .select()
    .from(securityQuestionnaires)
    .where(and(eq(securityQuestionnaires.id, id), eq(securityQuestionnaires.orgId, resolvedOrgId)));
  return questionnaire;
}

export async function getSecurityQuestionnaireByOrg(
  orgProfileId?: string,
): Promise<SecurityQuestionnaire | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [questionnaire] = await db
    .select()
    .from(securityQuestionnaires)
    .where(eq(securityQuestionnaires.orgId, resolvedOrgId))
    .orderBy(desc(securityQuestionnaires.createdAt))
    .limit(1);
  return questionnaire;
}

export async function getSecurityQuestionnaireByUser(
  userId: string,
  orgProfileId?: string,
): Promise<SecurityQuestionnaire | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [questionnaire] = await db
    .select()
    .from(securityQuestionnaires)
    .where(
      and(
        eq(securityQuestionnaires.submittedBy, userId),
        eq(securityQuestionnaires.orgId, resolvedOrgId),
      ),
    )
    .orderBy(desc(securityQuestionnaires.createdAt))
    .limit(1);
  return questionnaire;
}

export async function createSecurityQuestionnaire(
  questionnaire: InsertSecurityQuestionnaire,
): Promise<SecurityQuestionnaire> {
  const resolvedOrgId = questionnaire.orgId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgId is required for Rule 6 compliance");
  const [created] = await db
    .insert(securityQuestionnaires)
    .values({
      ...(questionnaire as any),
      orgId: resolvedOrgId,
      startedAt: new Date(),
    } as typeof securityQuestionnaires.$inferInsert)
    .returning();
  return created;
}

export async function updateSecurityQuestionnaire(
  id: number,
  orgProfileId?: string,
  data: Partial<SecurityQuestionnaire> = {},
): Promise<SecurityQuestionnaire | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(securityQuestionnaires)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(securityQuestionnaires.id, id), eq(securityQuestionnaires.orgId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteSecurityQuestionnaire(
  id: number,
  orgProfileId?: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(securityQuestionnaires)
    .where(and(eq(securityQuestionnaires.id, id), eq(securityQuestionnaires.orgId, resolvedOrgId)));
}

export async function getThirdPartyVendors(orgProfileId?: string): Promise<ThirdPartyVendor[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(thirdPartyVendors)
    .where(eq(thirdPartyVendors.orgProfileId, resolvedOrgId))
    .orderBy(desc(thirdPartyVendors.createdAt));
}

export async function getThirdPartyVendor(
  id: string,
  orgProfileId?: string,
): Promise<ThirdPartyVendor | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db
    .select()
    .from(thirdPartyVendors)
    .where(and(eq(thirdPartyVendors.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));
  return vendor;
}

export async function createThirdPartyVendor(
  data: InsertThirdPartyVendor,
): Promise<ThirdPartyVendor> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db
    .insert(thirdPartyVendors)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return vendor;
}

export async function updateThirdPartyVendor(
  id: string,
  orgProfileId: string,
  data: Partial<InsertThirdPartyVendor>,
): Promise<ThirdPartyVendor | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [vendor] = await db
    .update(thirdPartyVendors)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(thirdPartyVendors.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)))
    .returning();
  return vendor;
}

export async function deleteThirdPartyVendor(id: string, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(thirdPartyVendors)
    .where(and(eq(thirdPartyVendors.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));
}

export async function getVendorAssessments(
  vendorId: string,
  orgProfileId?: string,
): Promise<VendorAssessment[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify vendor belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(
      and(
        eq(vendorAssessments.vendorId, vendorId),
        eq(thirdPartyVendors.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(vendorAssessments.assessmentDate));
}

export async function getVendorAssessment(
  id: string,
  orgProfileId?: string,
): Promise<VendorAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [assessment] = await db
    .select({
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
    .where(and(eq(vendorAssessments.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));
  return assessment;
}

export async function createVendorAssessment(
  data: InsertVendorAssessment,
): Promise<VendorAssessment> {
  // Assessment links to vendor. Defense-in-depth: caller should verify vendor ownership.
  // InsertVendorAssessment doesn't have orgProfileId directly.
  const [assessment] = await db.insert(vendorAssessments).values(data).returning();
  return assessment;
}

export async function updateVendorAssessment(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertVendorAssessment> = {},
): Promise<VendorAssessment | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify ownership via join
  const [existing] = await db
    .select()
    .from(vendorAssessments)
    .innerJoin(thirdPartyVendors, eq(vendorAssessments.vendorId, thirdPartyVendors.id))
    .where(and(eq(vendorAssessments.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));

  if (!existing) return undefined;

  const [assessment] = await db
    .update(vendorAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(vendorAssessments.id, id))
    .returning();
  return assessment;
}

export async function deleteVendorAssessment(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(vendorAssessments)
    .innerJoin(thirdPartyVendors, eq(vendorAssessments.vendorId, thirdPartyVendors.id))
    .where(and(eq(vendorAssessments.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));

  if (!existing) return;

  await db.delete(vendorAssessments).where(eq(vendorAssessments.id, id));
}

export async function getVendorQuestionnaires(
  vendorId: string,
  orgProfileId?: string,
): Promise<VendorQuestionnaire[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify vendor belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(
      and(
        eq(vendorQuestionnaires.vendorId, vendorId),
        eq(thirdPartyVendors.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(vendorQuestionnaires.createdAt));
}

export async function getVendorQuestionnaire(
  id: string,
  orgProfileId?: string,
): Promise<VendorQuestionnaire | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [questionnaire] = await db
    .select({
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
    .where(and(eq(vendorQuestionnaires.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));
  return questionnaire;
}

export async function createVendorQuestionnaire(
  data: InsertVendorQuestionnaire,
): Promise<VendorQuestionnaire> {
  // Scoped via vendorId linkage. Defense-in-depth: caller should verify vendor ownership.
  const [questionnaire] = await db.insert(vendorQuestionnaires).values(data).returning();
  return questionnaire;
}

export async function updateVendorQuestionnaire(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertVendorQuestionnaire> = {},
): Promise<VendorQuestionnaire | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(vendorQuestionnaires)
    .innerJoin(thirdPartyVendors, eq(vendorQuestionnaires.vendorId, thirdPartyVendors.id))
    .where(and(eq(vendorQuestionnaires.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));

  if (!existing) return undefined;

  const [questionnaire] = await db
    .update(vendorQuestionnaires)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(vendorQuestionnaires.id, id))
    .returning();
  return questionnaire;
}

export async function deleteVendorQuestionnaire(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(vendorQuestionnaires)
    .innerJoin(thirdPartyVendors, eq(vendorQuestionnaires.vendorId, thirdPartyVendors.id))
    .where(and(eq(vendorQuestionnaires.id, id), eq(thirdPartyVendors.orgProfileId, resolvedOrgId)));

  if (!existing) return;

  await db.delete(vendorQuestionnaires).where(eq(vendorQuestionnaires.id, id));
}

export async function getEvidenceItems(orgProfileId?: string): Promise<EvidenceItem[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(evidenceItems)
    .where(eq(evidenceItems.orgProfileId, resolvedOrgId))
    .orderBy(desc(evidenceItems.createdAt));
}

export async function getEvidenceItem(
  id: string,
  orgProfileId?: string,
): Promise<EvidenceItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db
    .select()
    .from(evidenceItems)
    .where(and(eq(evidenceItems.id, id), eq(evidenceItems.orgProfileId, resolvedOrgId)));
  return item;
}

export async function createEvidenceItem(data: InsertEvidenceItem): Promise<EvidenceItem> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db
    .insert(evidenceItems)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return item;
}

export async function updateEvidenceItem(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertEvidenceItem> = {},
): Promise<EvidenceItem | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [item] = await db
    .update(evidenceItems)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(evidenceItems.id, id), eq(evidenceItems.orgProfileId, resolvedOrgId)))
    .returning();
  return item;
}

export async function deleteEvidenceItem(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [item] = await db
    .select()
    .from(evidenceItems)
    .where(and(eq(evidenceItems.id, id), eq(evidenceItems.orgProfileId, resolvedOrgId)));
  if (!item) return;

  await db.delete(evidenceControlLinks).where(eq(evidenceControlLinks.evidenceId, id));
  await db.delete(evidenceItems).where(eq(evidenceItems.id, id));
}

export async function getEvidenceControlLinks(
  evidenceId: string,
  orgProfileId?: string,
): Promise<EvidenceControlLink[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify evidence belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(
      and(
        eq(evidenceControlLinks.evidenceId, evidenceId),
        eq(evidenceItems.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(evidenceControlLinks.linkedAt));
}

export async function getEvidenceControlLinksByControl(
  controlId: string,
  orgProfileId?: string,
): Promise<EvidenceControlLink[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify control belongs to org via JOIN for defense-in-depth
  return db
    .select({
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
    .where(
      and(
        eq(evidenceControlLinks.controlId, controlId),
        eq(privacyControls.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(evidenceControlLinks.linkedAt));
}

export async function getEvidenceWithControlLinks(
  controlId: string,
  orgProfileId?: string,
): Promise<Array<EvidenceControlLink & { evidence: EvidenceItem | null }>> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify control belongs to org and fetch evidence in single query
  return db
    .select({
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
      },
    } as any)
    .from(evidenceControlLinks)
    .innerJoin(privacyControls, eq(evidenceControlLinks.controlId, privacyControls.id))
    .leftJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
    .where(
      and(
        eq(evidenceControlLinks.controlId, controlId),
        eq(privacyControls.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(evidenceControlLinks.linkedAt));
}

export async function createEvidenceControlLink(
  data: InsertEvidenceControlLink,
): Promise<EvidenceControlLink> {
  // Scoped via evidenceId linkage.
  const [link] = await db.insert(evidenceControlLinks).values(data).returning();
  return link;
}

export async function deleteEvidenceControlLink(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [link] = await db
    .select()
    .from(evidenceControlLinks)
    .innerJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
    .where(and(eq(evidenceControlLinks.id, id), eq(evidenceItems.orgProfileId, resolvedOrgId)));

  if (!link) return;

  await db.delete(evidenceControlLinks).where(eq(evidenceControlLinks.id, id));
}

export async function getEvidenceRequirements(
  orgProfileId?: string,
): Promise<EvidenceRequirement[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(evidenceRequirements)
    .where(eq(evidenceRequirements.orgProfileId, resolvedOrgId))
    .orderBy(desc(evidenceRequirements.createdAt));
}

export async function getEvidenceRequirement(
  id: string,
  orgProfileId?: string,
): Promise<EvidenceRequirement | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [req] = await db
    .select()
    .from(evidenceRequirements)
    .where(
      and(eq(evidenceRequirements.id, id), eq(evidenceRequirements.orgProfileId, resolvedOrgId)),
    );
  return req;
}

export async function createEvidenceRequirement(
  data: InsertEvidenceRequirement,
): Promise<EvidenceRequirement> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [req] = await db
    .insert(evidenceRequirements)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return req;
}

export async function updateEvidenceRequirement(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertEvidenceRequirement> = {},
): Promise<EvidenceRequirement | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [req] = await db
    .update(evidenceRequirements)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(evidenceRequirements.id, id), eq(evidenceRequirements.orgProfileId, resolvedOrgId)),
    )
    .returning();
  return req;
}

export async function getTrustCenterSection(
  orgProfileId?: string,
): Promise<TrustCenterSection | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [section] = await db
    .select()
    .from(trustCenterSections)
    .where(eq(trustCenterSections.orgProfileId, resolvedOrgId));
  return section;
}

export async function upsertTrustCenterSection(
  data: InsertTrustCenterSection,
): Promise<TrustCenterSection> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const existing = await getTrustCenterSection(resolvedOrgId);
  if (existing) {
    const [updated] = await db
      .update(trustCenterSections)
      .set({ ...data, orgProfileId: resolvedOrgId, updatedAt: new Date() })
      .where(eq(trustCenterSections.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(trustCenterSections)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function getTrustCenterCertifications(
  orgProfileId?: string,
): Promise<TrustCenterCertification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(trustCenterCertifications)
    .where(eq(trustCenterCertifications.orgProfileId, resolvedOrgId))
    .orderBy(trustCenterCertifications.displayOrder);
}

export async function createTrustCenterCertification(
  data: InsertTrustCenterCertification,
): Promise<TrustCenterCertification> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(trustCenterCertifications)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateTrustCenterCertification(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertTrustCenterCertification> = {},
): Promise<TrustCenterCertification | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(trustCenterCertifications)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(trustCenterCertifications.id, id),
        eq(trustCenterCertifications.orgProfileId, resolvedOrgId),
      ),
    )
    .returning();
  return updated;
}

export async function deleteTrustCenterCertification(
  id: string,
  orgProfileId?: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(trustCenterCertifications)
    .where(
      and(
        eq(trustCenterCertifications.id, id),
        eq(trustCenterCertifications.orgProfileId, resolvedOrgId),
      ),
    );
}

export async function getTrustCenterDocuments(
  orgProfileId?: string,
): Promise<TrustCenterDocument[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(trustCenterDocuments)
    .where(eq(trustCenterDocuments.orgProfileId, resolvedOrgId))
    .orderBy(trustCenterDocuments.displayOrder);
}

export async function createTrustCenterDocument(
  data: InsertTrustCenterDocument,
): Promise<TrustCenterDocument> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(trustCenterDocuments)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateTrustCenterDocument(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertTrustCenterDocument> = {},
): Promise<TrustCenterDocument | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(trustCenterDocuments)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(trustCenterDocuments.id, id), eq(trustCenterDocuments.orgProfileId, resolvedOrgId)),
    )
    .returning();
  return updated;
}

export async function deleteTrustCenterDocument(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(trustCenterDocuments)
    .where(
      and(eq(trustCenterDocuments.id, id), eq(trustCenterDocuments.orgProfileId, resolvedOrgId)),
    );
}

export async function getTrustCenterFaqs(orgProfileId?: string): Promise<TrustCenterFaq[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(trustCenterFaqs)
    .where(eq(trustCenterFaqs.orgProfileId, resolvedOrgId))
    .orderBy(trustCenterFaqs.displayOrder);
}

export async function createTrustCenterFaq(data: InsertTrustCenterFaq): Promise<TrustCenterFaq> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(trustCenterFaqs)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateTrustCenterFaq(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertTrustCenterFaq> = {},
): Promise<TrustCenterFaq | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(trustCenterFaqs)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(trustCenterFaqs.id, id), eq(trustCenterFaqs.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteTrustCenterFaq(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(trustCenterFaqs)
    .where(and(eq(trustCenterFaqs.id, id), eq(trustCenterFaqs.orgProfileId, resolvedOrgId)));
}

export async function getCertifications(orgProfileId?: string): Promise<Certification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(certifications)
    .where(eq(certifications.orgProfileId, resolvedOrgId))
    .orderBy(desc(certifications.createdAt));
}

export async function getCertification(
  id: string,
  orgProfileId?: string,
): Promise<Certification | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [cert] = await db
    .select()
    .from(certifications)
    .where(and(eq(certifications.id, id), eq(certifications.orgProfileId, resolvedOrgId)));
  return cert;
}

export async function createCertification(data: InsertCertification): Promise<Certification> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(certifications)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateCertification(
  id: string,
  orgProfileId?: string,
  data: Partial<InsertCertification> = {},
): Promise<Certification | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(certifications)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(certifications.id, id), eq(certifications.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteCertification(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [cert] = await db
    .select()
    .from(certifications)
    .where(and(eq(certifications.id, id), eq(certifications.orgProfileId, resolvedOrgId)));
  if (!cert) return;

  await db.delete(certificationEvidence).where(eq(certificationEvidence.certificationId, id));
  await db.delete(certificationReminders).where(eq(certificationReminders.certificationId, id));
  await db.delete(certifications).where(eq(certifications.id, id));
}

export async function getCertificationEvidence(
  certificationId: string,
  orgProfileId?: string,
): Promise<CertificationEvidence[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (resolvedOrgId) {
    // Verify certification belongs to org via JOIN for defense-in-depth
    return db
      .select({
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
      .where(
        and(
          eq(certificationEvidence.certificationId, certificationId),
          eq(certifications.orgProfileId, resolvedOrgId),
        ),
      )
      .orderBy(desc(certificationEvidence.uploadedAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug(
    "[Security] getCertificationEvidence() called without orgProfileId - certification ownership not verified",
  );
  return db
    .select()
    .from(certificationEvidence)
    .where(eq(certificationEvidence.certificationId, certificationId))
    .orderBy(desc(certificationEvidence.uploadedAt));
}

export async function createCertificationEvidence(
  data: InsertCertificationEvidence,
): Promise<CertificationEvidence> {
  // Scoped via certificationId. Defense-in-depth: caller should verify cert ownership.
  const [created] = await db.insert(certificationEvidence).values(data).returning();
  return created;
}

export async function deleteCertificationEvidence(
  id: string,
  orgProfileId?: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [evidence] = await db
    .select()
    .from(certificationEvidence)
    .innerJoin(certifications, eq(certificationEvidence.certificationId, certifications.id))
    .where(and(eq(certificationEvidence.id, id), eq(certifications.orgProfileId, resolvedOrgId)));

  if (!evidence) return;

  await db.delete(certificationEvidence).where(eq(certificationEvidence.id, id));
}

export async function getCertificationReminders(
  certificationId: string,
  orgProfileId?: string,
): Promise<CertificationReminder[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (resolvedOrgId) {
    // Verify certification belongs to org via JOIN for defense-in-depth
    return db
      .select({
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
      .where(
        and(
          eq(certificationReminders.certificationId, certificationId),
          eq(certifications.orgProfileId, resolvedOrgId),
        ),
      )
      .orderBy(certificationReminders.reminderDate);
  }

  // Platform admin or legacy call: no org verification
  logger.debug(
    "[Security] getCertificationReminders() called without orgProfileId - certification ownership not verified",
  );
  return db
    .select()
    .from(certificationReminders)
    .where(eq(certificationReminders.certificationId, certificationId))
    .orderBy(certificationReminders.reminderDate);
}

export async function createCertificationReminder(
  data: InsertCertificationReminder,
): Promise<CertificationReminder> {
  // Scoped via certificationId.
  const [created] = await db.insert(certificationReminders).values(data).returning();
  return created;
}

export async function getUpcomingCertificationExpiries(
  orgProfileId?: string,
  days: number = 30,
): Promise<Certification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const { lte, gte } = await import("drizzle-orm");
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return db
    .select()
    .from(certifications)
    .where(
      and(
        eq(certifications.orgProfileId, resolvedOrgId),
        gte(certifications.expiryDate, now),
        lte(certifications.expiryDate, futureDate),
      ),
    )
    .orderBy(certifications.expiryDate);
}

export async function getTrustCenterConfig(
  orgProfileId?: string,
): Promise<TrustCenterConfig | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(trustCenterConfigs)
    .where(eq(trustCenterConfigs.orgProfileId, resolvedOrgId));
  return config;
}

export async function getTrustCenterConfigBySlug(
  slug: string,
  orgProfileId?: string,
): Promise<TrustCenterConfig | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(trustCenterConfigs)
    .where(
      and(
        eq(trustCenterConfigs.customSlug, slug),
        eq(trustCenterConfigs.orgProfileId, resolvedOrgId),
      ),
    );
  return config;
}

export async function createTrustCenterConfig(
  data: InsertTrustCenterConfig,
): Promise<TrustCenterConfig> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .insert(trustCenterConfigs)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return config;
}

export async function updateTrustCenterConfig(
  orgProfileId?: string,
  data: Partial<InsertTrustCenterConfig> = {},
): Promise<TrustCenterConfig | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .update(trustCenterConfigs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(trustCenterConfigs.orgProfileId, resolvedOrgId))
    .returning();
  return config;
}

export async function upsertTrustCenterConfig(
  data: InsertTrustCenterConfig,
): Promise<TrustCenterConfig> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const existing = await getTrustCenterConfig(resolvedOrgId);
  if (existing) {
    const [updated] = await db
      .update(trustCenterConfigs)
      .set({ ...data, orgProfileId: resolvedOrgId, updatedAt: new Date() })
      .where(eq(trustCenterConfigs.id, existing.id))
      .returning();
    return updated;
  }
  return createTrustCenterConfig({ ...data, orgProfileId: resolvedOrgId });
}

export async function getTrustCenterPublications(
  orgProfileId?: string,
): Promise<TrustCenterPublication[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(trustCenterPublications)
    .where(eq(trustCenterPublications.orgProfileId, resolvedOrgId))
    .orderBy(desc(trustCenterPublications.publishedAt));
}

export async function getActivePublication(
  orgProfileId?: string,
): Promise<TrustCenterPublication | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [pub] = await db
    .select()
    .from(trustCenterPublications)
    .where(
      and(
        eq(trustCenterPublications.orgProfileId, resolvedOrgId),
        eq(trustCenterPublications.isActive, true),
      ),
    );
  return pub;
}

export async function createTrustCenterPublication(
  data: InsertTrustCenterPublication,
): Promise<TrustCenterPublication> {
  const resolvedOrgId = data.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Deactivate all existing publications for this org
  await db
    .update(trustCenterPublications)
    .set({ isActive: false })
    .where(eq(trustCenterPublications.orgProfileId, resolvedOrgId));

  const [pub] = await db
    .insert(trustCenterPublications)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return pub;
}

export async function getLatestPublicationVersion(orgProfileId?: string): Promise<number> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [latest] = await db
    .select()
    .from(trustCenterPublications)
    .where(eq(trustCenterPublications.orgProfileId, resolvedOrgId))
    .orderBy(desc(trustCenterPublications.version))
    .limit(1);
  return latest?.version || 0;
}

export async function getResellerClientSubmissionByOrgId(
  orgId: string,
  orgProfileId?: string,
): Promise<ResellerClientSubmission | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [submission] = await db
    .select()
    .from(resellerClientSubmissions)
    .where(
      and(
        eq(resellerClientSubmissions.provisionedOrgId, orgId),
        eq(resellerClientSubmissions.orgProfileId, resolvedOrgId),
      ),
    );
  return submission;
}

export async function getDiagrams(orgProfileId?: string, type?: string): Promise<Diagram[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(diagrams.orgProfileId, resolvedOrgId)];
  if (type) {
    conditions.push(eq(diagrams.type, type as any));
  }
  return await db
    .select()
    .from(diagrams)
    .where(and(...conditions))
    .orderBy(desc(diagrams.updatedAt));
}

export async function getDiagram(id: string, orgProfileId?: string): Promise<Diagram | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [diagram] = await db
    .select()
    .from(diagrams)
    .where(and(eq(diagrams.id, id), eq(diagrams.orgProfileId, resolvedOrgId)));
  return diagram;
}

export async function createDiagram(diagram: InsertDiagram): Promise<Diagram> {
  const resolvedOrgId = diagram.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(diagrams)
    .values({ ...diagram, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateDiagram(
  id: string,
  orgProfileId?: string,
  updates: Partial<InsertDiagram> = {},
): Promise<Diagram> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(diagrams)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(diagrams.id, id), eq(diagrams.orgProfileId, resolvedOrgId)))
    .returning();
  if (!updated) throw new Error("Diagram not found or access denied");
  return updated;
}

export async function deleteDiagram(id: string, orgProfileId?: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const diagram = await getDiagram(id, resolvedOrgId);
  if (diagram) {
    await db.delete(diagramEdges).where(eq(diagramEdges.diagramId, id));
    await db.delete(diagramNodes).where(eq(diagramNodes.diagramId, id));
    await db
      .delete(diagrams)
      .where(and(eq(diagrams.id, id), eq(diagrams.orgProfileId, resolvedOrgId)));
  }
}

export async function getDiagramNodes(
  diagramId: string,
  orgProfileId?: string,
): Promise<DiagramNode[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select({
      id: diagramNodes.id,
      diagramId: diagramNodes.diagramId,
      type: diagramNodes.type,
      data: diagramNodes.data,
      position: diagramNodes.position,
      createdAt: diagramNodes.createdAt,
    })
    .from(diagramNodes)
    .innerJoin(diagrams, eq(diagramNodes.diagramId, diagrams.id))
    .where(and(eq(diagramNodes.diagramId, diagramId), eq(diagrams.orgProfileId, resolvedOrgId)));
}

export async function getDiagramEdges(
  diagramId: string,
  orgProfileId?: string,
): Promise<DiagramEdge[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select({
      id: diagramEdges.id,
      diagramId: diagramEdges.diagramId,
      source: diagramEdges.source,
      target: diagramEdges.target,
      label: diagramEdges.label,
      data: diagramEdges.data,
      createdAt: diagramEdges.createdAt,
    })
    .from(diagramEdges)
    .innerJoin(diagrams, eq(diagramEdges.diagramId, diagrams.id))
    .where(and(eq(diagramEdges.diagramId, diagramId), eq(diagrams.orgProfileId, resolvedOrgId)));
}

export async function saveDiagramGraph(
  diagramId: string,
  orgProfileId: string,
  nodes: InsertDiagramNode[],
  edges: InsertDiagramEdge[],
): Promise<{ nodes: DiagramNode[]; edges: DiagramEdge[] }> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const diagram = await getDiagram(diagramId, resolvedOrgId);
  if (!diagram) throw new Error("Diagram not found or access denied");

  await db.delete(diagramEdges).where(eq(diagramEdges.diagramId, diagramId));
  await db.delete(diagramNodes).where(eq(diagramNodes.diagramId, diagramId));

  let newNodes: DiagramNode[] = [];
  let newEdges: DiagramEdge[] = [];

  if (nodes.length > 0) {
    newNodes = await db
      .insert(diagramNodes)
      .values(nodes.map((n) => ({ ...n, diagramId })))
      .returning();
  }
  if (edges.length > 0) {
    newEdges = await db
      .insert(diagramEdges)
      .values(edges.map((e) => ({ ...e, diagramId })))
      .returning();
  }

  await db.update(diagrams).set({ updatedAt: new Date() }).where(eq(diagrams.id, diagramId));

  return { nodes: newNodes, edges: newEdges };
}
