import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, desc, and, sql } from "drizzle-orm";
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
  return withTenantRLS(dsar.orgProfileId, async (tx) => {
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
  return withTenantRLS(template.orgProfileId, async (tx) => {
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

export async function getPublicDsarRequests(orgProfileId: string): Promise<PublicDsarRequest[]> {
  return withTenantRLS(orgProfileId, async (tx) => {
    return tx.select().from(publicDsarRequests)
      .where(eq(publicDsarRequests.orgProfileId, orgProfileId))
      .orderBy(desc(publicDsarRequests.createdAt));
  });
}

export async function getPublicDsarRequest(id: string): Promise<PublicDsarRequest | undefined> {
  return withPlatformContext(async (tx) => {
    const [request] = await tx.select().from(publicDsarRequests).where(eq(publicDsarRequests.id, id));
    return request;
  });
}

export async function getPublicDsarRequestByTrackingCode(trackingCode: string): Promise<PublicDsarRequest | undefined> {
  return withPlatformContext(async (tx) => {
    const [request] = await tx.select().from(publicDsarRequests).where(eq(publicDsarRequests.trackingCode, trackingCode));
    return request;
  });
}

export async function createPublicDsarRequest(request: InsertPublicDsarRequest): Promise<PublicDsarRequest> {
  return withTenantRLS(request.orgProfileId, async (tx) => {
    const [created] = await tx.insert(publicDsarRequests).values(request).returning();
    return created;
  });
}

export async function updatePublicDsarRequest(id: string, data: Partial<PublicDsarRequest>): Promise<PublicDsarRequest | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(publicDsarRequests)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(publicDsarRequests.id, id))
      .returning();
    return updated;
  });
}

export async function getDsarSlaConfig(orgProfileId: string): Promise<DsarSlaConfig | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [config] = await tx.select().from(dsarSlaConfig).where(eq(dsarSlaConfig.orgProfileId, orgProfileId));
    return config;
  });
}

export async function upsertDsarSlaConfig(config: InsertDsarSlaConfig): Promise<DsarSlaConfig> {
  return withTenantRLS(config.orgProfileId, async (tx) => {
    const [result] = await tx
      .insert(dsarSlaConfig)
      .values(config)
      .onConflictDoUpdate({
        target: dsarSlaConfig.orgProfileId,
        set: { ...config, updatedAt: new Date() },
      })
      .returning();
    return result;
  });
}
