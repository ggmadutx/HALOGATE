import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, desc, and, lt } from "drizzle-orm";
import { logger } from "../logger";
import {
  retentionSchedules,
  type RetentionSchedule,
  type InsertRetentionSchedule,
} from "@shared/schema";

export async function getRetentionSchedules(orgProfileId?: string): Promise<RetentionSchedule[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(retentionSchedules)
          .where(eq(retentionSchedules.orgProfileId, orgProfileId))
          .orderBy(desc(retentionSchedules.createdAt));
      }
      logger.debug('[Security] getRetentionSchedules() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(retentionSchedules).orderBy(desc(retentionSchedules.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(retentionSchedules)
          .where(eq(retentionSchedules.orgProfileId, orgProfileId))
          .orderBy(desc(retentionSchedules.createdAt));
      }
      logger.debug('[Security] getRetentionSchedules() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(retentionSchedules).orderBy(desc(retentionSchedules.createdAt));
    });
}

export async function getRetentionSchedule(id: string, orgProfileId?: string): Promise<RetentionSchedule | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [schedule] = await tx.select().from(retentionSchedules)
          .where(and(eq(retentionSchedules.id, id), eq(retentionSchedules.orgProfileId, orgProfileId)));
        return await schedule;
      }
      const [schedule] = await tx.select().from(retentionSchedules).where(eq(retentionSchedules.id, id));
      return await schedule;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [schedule] = await tx.select().from(retentionSchedules)
          .where(and(eq(retentionSchedules.id, id), eq(retentionSchedules.orgProfileId, orgProfileId)));
        return await schedule;
      }
      const [schedule] = await tx.select().from(retentionSchedules).where(eq(retentionSchedules.id, id));
      return await schedule;
    });
}

export async function createRetentionSchedule(data: InsertRetentionSchedule): Promise<RetentionSchedule> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(retentionSchedules).values(data).returning();
      return await created;
    });
}

export async function updateRetentionSchedule(id: string, data: Partial<RetentionSchedule>): Promise<RetentionSchedule | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(retentionSchedules)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(retentionSchedules.id, id))
        .returning();
      return await updated;
    });
}

export async function getOverdueReviews(orgProfileId: string): Promise<RetentionSchedule[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(retentionSchedules)
        .where(and(
          eq(retentionSchedules.orgProfileId, orgProfileId),
          lt(retentionSchedules.nextReviewDate, new Date())
        ))
        .orderBy(retentionSchedules.nextReviewDate);
    });
}
