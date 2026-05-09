import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  dataCorrectionPropagations,
  type DataCorrectionPropagation,
  type InsertDataCorrectionPropagation,
} from "@shared/schema";

export async function getCorrectionPropagations(orgProfileId?: string): Promise<DataCorrectionPropagation[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(dataCorrectionPropagations)
          .where(eq(dataCorrectionPropagations.orgProfileId, orgProfileId))
          .orderBy(desc(dataCorrectionPropagations.createdAt));
      }
      logger.debug('[Security] getCorrectionPropagations() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(dataCorrectionPropagations).orderBy(desc(dataCorrectionPropagations.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(dataCorrectionPropagations)
          .where(eq(dataCorrectionPropagations.orgProfileId, orgProfileId))
          .orderBy(desc(dataCorrectionPropagations.createdAt));
      }
      logger.debug('[Security] getCorrectionPropagations() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(dataCorrectionPropagations).orderBy(desc(dataCorrectionPropagations.createdAt));
    });
}

export async function getCorrectionPropagation(id: string, orgProfileId?: string): Promise<DataCorrectionPropagation | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [correction] = await tx.select().from(dataCorrectionPropagations)
          .where(and(eq(dataCorrectionPropagations.id, id), eq(dataCorrectionPropagations.orgProfileId, orgProfileId)));
        return await correction;
      }
      const [correction] = await tx.select().from(dataCorrectionPropagations).where(eq(dataCorrectionPropagations.id, id));
      return await correction;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [correction] = await tx.select().from(dataCorrectionPropagations)
          .where(and(eq(dataCorrectionPropagations.id, id), eq(dataCorrectionPropagations.orgProfileId, orgProfileId)));
        return await correction;
      }
      const [correction] = await tx.select().from(dataCorrectionPropagations).where(eq(dataCorrectionPropagations.id, id));
      return await correction;
    });
}

export async function createCorrectionPropagation(data: InsertDataCorrectionPropagation & { ticketNumber: string }): Promise<DataCorrectionPropagation> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dataCorrectionPropagations).values(data).returning();
      return await created;
    });
}

export async function updateCorrectionPropagation(id: string, data: Partial<DataCorrectionPropagation>): Promise<DataCorrectionPropagation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(dataCorrectionPropagations)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dataCorrectionPropagations.id, id))
        .returning();
      return await updated;
    });
}
