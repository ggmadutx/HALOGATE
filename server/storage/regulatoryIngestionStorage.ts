import { db, withPlatformContext, withTenantRLS } from "../db";
import { griotPredictiveAlerts, type InsertGriotPredictiveAlert, type GriotPredictiveAlert } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export async function createGriotPredictiveAlert(data: InsertGriotPredictiveAlert): Promise<GriotPredictiveAlert[]> {
  return await withPlatformContext(async (tx) => {
    return await tx.insert(griotPredictiveAlerts).values(data).returning();
  });
}
