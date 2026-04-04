import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";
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
  if (orgProfileId) {
    return db.select().from(dsarRequests)
      .where(eq(dsarRequests.orgProfileId, orgProfileId))
      .orderBy(desc(dsarRequests.createdAt));
  }
  logger.debug('[Security] getDsarRequests() called without orgProfileId - should only be used by platform admins');
  return db.select().from(dsarRequests).orderBy(desc(dsarRequests.createdAt));
}

export async function getDsarRequest(id: string, orgProfileId?: string): Promise<DsarRequest | undefined> {
  if (orgProfileId) {
    const [dsar] = await db.select().from(dsarRequests)
      .where(and(
        eq(dsarRequests.id, id),
        eq(dsarRequests.orgProfileId, orgProfileId)
      ));
    return dsar;
  }
  logger.debug('[Security] getDsarRequest() called without orgProfileId - should only be used by platform admins');
  const [dsar] = await db.select().from(dsarRequests).where(eq(dsarRequests.id, id));
  return dsar;
}

export async function createDsarRequest(dsar: InsertDsarRequest & { ticketNumber: string }): Promise<DsarRequest> {
  const [created] = await db.insert(dsarRequests).values(dsar).returning();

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
}

export async function updateDsarRequest(id: string, data: Partial<DsarRequest>, orgProfileId?: string): Promise<DsarRequest | undefined> {
  const query = db.update(dsarRequests).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(dsarRequests.id, id));
  }

  const [updated] = await query.returning();
  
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
}

export async function getDsarResponseTemplates(orgProfileId?: string): Promise<DsarResponseTemplate[]> {
  if (orgProfileId) {
    return db.select().from(dsarResponseTemplates)
      .where(eq(dsarResponseTemplates.orgProfileId, orgProfileId))
      .orderBy(desc(dsarResponseTemplates.createdAt));
  }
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

export async function getPublicDsarRequests(orgProfileId: string): Promise<PublicDsarRequest[]> {
  return db.select().from(publicDsarRequests)
    .where(eq(publicDsarRequests.orgProfileId, orgProfileId))
    .orderBy(desc(publicDsarRequests.createdAt));
}

export async function getPublicDsarRequest(id: string, orgProfileId?: string): Promise<PublicDsarRequest | undefined> {
  if (orgProfileId) {
    const [request] = await db.select().from(publicDsarRequests).where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)));
    return request;
  }
  const [request] = await db.select().from(publicDsarRequests).where(eq(publicDsarRequests.id, id));
  return request;
}

export async function getPublicDsarRequestByTrackingCode(trackingCode: string): Promise<PublicDsarRequest | undefined> {
  const [request] = await db.select().from(publicDsarRequests).where(eq(publicDsarRequests.trackingCode, trackingCode));
  return request;
}

export async function createPublicDsarRequest(request: InsertPublicDsarRequest): Promise<PublicDsarRequest> {
  const [created] = await db.insert(publicDsarRequests).values(request).returning();
  return created;
}

export async function updatePublicDsarRequest(id: string, data: Partial<PublicDsarRequest>, orgProfileId?: string): Promise<PublicDsarRequest | undefined> {
  const query = db.update(publicDsarRequests).set({ ...data, updatedAt: new Date() });
  
  if (orgProfileId) {
    query.where(and(eq(publicDsarRequests.id, id), eq(publicDsarRequests.orgProfileId, orgProfileId)));
  } else {
    query.where(eq(publicDsarRequests.id, id));
  }

  const [updated] = await query.returning();
  return updated;
}

export async function getDsarSlaConfig(orgProfileId: string): Promise<DsarSlaConfig | undefined> {
  const [config] = await db.select().from(dsarSlaConfig).where(eq(dsarSlaConfig.orgProfileId, orgProfileId));
  return config;
}

export async function upsertDsarSlaConfig(config: InsertDsarSlaConfig): Promise<DsarSlaConfig> {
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
