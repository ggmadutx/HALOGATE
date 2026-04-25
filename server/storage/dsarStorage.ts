import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";
import { createDsarSubmissionTask } from "../services/phase2AutomationService";
import {
  dsarRequests,
  dsarResponseTemplates,
  publicDsarRequests,
  dsarSlaConfig,
  type DsarRequest,
  type InsertDsarRequest,
  type DsarResponseTemplate,
  type InsertDsarResponseTemplate,
  type PublicDsarRequest,
  type InsertPublicDsarRequest,
  type DsarSlaConfig,
  type InsertDsarSlaConfig,
} from "@shared/schema";

export async function getDsarRequests(orgProfileId?: string): Promise<DsarRequest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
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
  const [dsar] = await db
    .select()
    .from(dsarRequests)
    .where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, resolvedOrgId)));
  return dsar;
}

export async function createDsarRequest(
  dsar: InsertDsarRequest & { ticketNumber: string },
): Promise<DsarRequest> {
  if (!dsar.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dsarRequests).values(dsar).returning();

  // Wire: DSAR → Lifecycle Tasks
  createDsarSubmissionTask({
    id: created.id,
    ticketNumber: created.ticketNumber,
    orgProfileId: created.orgProfileId,
    type: created.type,
    requesterEmail: created.requesterEmail,
    deadlineDate: created.deadlineDate,
  }).catch((err) => logger.warn("[AutomationWarn] DSAR submission task creation failed:", err));

  return created;
}

export async function updateDsarRequest(
  id: string,
  orgProfileId: string,
  data: Partial<DsarRequest>,
): Promise<DsarRequest | undefined> {
  const [updated] = await db
    .update(dsarRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, orgProfileId)))
    .returning();

  if (updated && data.status === "completed") {
    emitPlatformEvent(PLATFORM_EVENTS.DSAR_COMPLETED, updated.orgProfileId || "default", {
      id: updated.id,
      ticketNumber: updated.ticketNumber,
      type: updated.type,
      requesterEmail: updated.requesterEmail,
      status: "completed",
    });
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
  orgProfileId: string,
): Promise<DsarResponseTemplate | undefined> {
  const [template] = await db
    .select()
    .from(dsarResponseTemplates)
    .where(
      and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)),
    );
  return template;
}

export async function getDsarResponseTemplatesByType(
  type: string,
  orgProfileId: string,
): Promise<DsarResponseTemplate[]> {
  return db
    .select()
    .from(dsarResponseTemplates)
    .where(
      and(
        eq(dsarResponseTemplates.type, type as any),
        eq(dsarResponseTemplates.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(dsarResponseTemplates.createdAt));
}

export async function getDefaultDsarResponseTemplate(
  type: string,
  orgProfileId: string,
): Promise<DsarResponseTemplate | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [template] = await db
    .select()
    .from(dsarResponseTemplates)
    .where(
      and(
        eq(dsarResponseTemplates.type, type as any),
        eq(dsarResponseTemplates.isDefault, true),
        eq(dsarResponseTemplates.orgProfileId, orgProfileId),
      ),
    );
  return template;
}

export async function createDsarResponseTemplate(
  template: InsertDsarResponseTemplate,
): Promise<DsarResponseTemplate> {
  if (!template.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dsarResponseTemplates).values(template).returning();
  return created;
}

export async function updateDsarResponseTemplate(
  id: string,
  orgProfileId: string,
  data: Partial<DsarResponseTemplate>,
): Promise<DsarResponseTemplate | undefined> {
  const [updated] = await db
    .update(dsarResponseTemplates)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)),
    )
    .returning();
  return updated;
}

export async function deleteDsarResponseTemplate(id: string, orgProfileId: string): Promise<void> {
  await db
    .delete(dsarResponseTemplates)
    .where(
      and(eq(dsarResponseTemplates.id, id), eq(dsarResponseTemplates.orgProfileId, orgProfileId)),
    );
}

export async function getPublicDsarRequests(orgProfileId?: string): Promise<PublicDsarRequest[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(publicDsarRequests)
    .where(eq(publicDsarRequests.orgProfileId, resolvedOrgId))
    .orderBy(desc(publicDsarRequests.createdAt));
}

export async function getPublicDsarRequest(
  id: string,
  orgProfileId: string,
): Promise<PublicDsarRequest | undefined> {
  const [request] = await db
    .select()
    .from(publicDsarRequests)
    .where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)));
  return request;
}

export async function getPublicDsarRequestByTrackingCode(
  trackingCode: string,
  orgProfileId: string,
): Promise<PublicDsarRequest | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [request] = await db
    .select()
    .from(publicDsarRequests)
    .where(
      and(
        eq(publicDsarRequests.trackingCode, trackingCode),
        eq(publicDsarRequests.orgProfileId, orgProfileId),
      ),
    );
  return request;
}

export async function createPublicDsarRequest(
  request: InsertPublicDsarRequest,
): Promise<PublicDsarRequest> {
  if (!request.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(publicDsarRequests).values(request).returning();
  return created;
}

export async function updatePublicDsarRequest(
  id: string,
  orgProfileId: string,
  data: Partial<PublicDsarRequest>,
): Promise<PublicDsarRequest | undefined> {
  const [updated] = await db
    .update(publicDsarRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getDsarSlaConfig(orgProfileId?: string): Promise<DsarSlaConfig | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(dsarSlaConfig)
    .where(eq(dsarSlaConfig.orgProfileId, resolvedOrgId));
  return config;
}

export async function upsertDsarSlaConfig(config: InsertDsarSlaConfig): Promise<DsarSlaConfig> {
  if (!config.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [result] = await db
    .insert(dsarSlaConfig)
    .values(config)
    .onConflictDoUpdate({
      target: dsarSlaConfig.orgProfileId,
      set: { ...config, updatedAt: new Date() },
    })
    .returning();
  return result;
}
