import { db } from "../db";
import { eq, desc, and, lt } from "drizzle-orm";
import { logger } from "../logger";
import {
  retentionSchedules,
  type RetentionSchedule,
  type InsertRetentionSchedule,
} from "@shared/schema";

export async function getRetentionSchedules(orgProfileId: string): Promise<RetentionSchedule[]> {
  return db
    .select()
    .from(retentionSchedules)
    .where(eq(retentionSchedules.orgProfileId, orgProfileId))
    .orderBy(desc(retentionSchedules.createdAt));
}

export async function getRetentionSchedule(
  id: string,
  orgProfileId: string,
): Promise<RetentionSchedule | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [schedule] = await db
    .select()
    .from(retentionSchedules)
    .where(and(eq(retentionSchedules.id, id), eq(retentionSchedules.orgProfileId, orgProfileId)));
  return schedule;
}

export async function createRetentionSchedule(
  data: InsertRetentionSchedule,
): Promise<RetentionSchedule> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(retentionSchedules).values(data).returning();
  return created;
}

export async function updateRetentionSchedule(
  id: string,
  orgProfileId: string,
  data: Partial<RetentionSchedule>,
): Promise<RetentionSchedule | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(retentionSchedules)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(retentionSchedules.id, id), eq(retentionSchedules.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getOverdueReviews(orgProfileId: string): Promise<RetentionSchedule[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(retentionSchedules)
    .where(
      and(
        eq(retentionSchedules.orgProfileId, orgProfileId),
        lt(retentionSchedules.nextReviewDate, new Date()),
      ),
    )
    .orderBy(retentionSchedules.nextReviewDate);
}
