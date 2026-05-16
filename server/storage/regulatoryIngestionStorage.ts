import { db, withPlatformContext } from "../db";
import { griotPredictiveAlerts, type InsertGriotPredictiveAlert, type GriotPredictiveAlert } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export async function createGriotPredictiveAlert(data: InsertGriotPredictiveAlert): Promise<GriotPredictiveAlert[]> {
  return await withPlatformContext(async (tx) => {
    return await tx.insert(griotPredictiveAlerts).values(data).returning();
  });
}

export async function getGriotPredictiveAlerts(orgProfileId: string, limit = 50): Promise<GriotPredictiveAlert[]> {
  return await withPlatformContext(async (tx) => {
    return await tx
      .select()
      .from(griotPredictiveAlerts)
      .where(eq(griotPredictiveAlerts.orgProfileId, orgProfileId))
      .orderBy(desc(griotPredictiveAlerts.createdAt))
      .limit(limit);
  });
}

