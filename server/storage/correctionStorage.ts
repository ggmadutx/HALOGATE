import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  dataCorrectionPropagations,
  type DataCorrectionPropagation,
  type InsertDataCorrectionPropagation,
} from "@shared/schema";

export async function getCorrectionPropagations(
  orgProfileId: string,
): Promise<DataCorrectionPropagation[]> {
  return db
    .select()
    .from(dataCorrectionPropagations)
    .where(eq(dataCorrectionPropagations.orgProfileId, orgProfileId))
    .orderBy(desc(dataCorrectionPropagations.createdAt));
}

export async function getCorrectionPropagation(
  id: string,
  orgProfileId: string,
): Promise<DataCorrectionPropagation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [correction] = await db
    .select()
    .from(dataCorrectionPropagations)
    .where(
      and(
        eq(dataCorrectionPropagations.id, id),
        eq(dataCorrectionPropagations.orgProfileId, orgProfileId),
      ),
    );
  return correction;
}

export async function createCorrectionPropagation(
  data: InsertDataCorrectionPropagation & { ticketNumber: string },
): Promise<DataCorrectionPropagation> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(dataCorrectionPropagations).values(data).returning();
  return created;
}

export async function updateCorrectionPropagation(
  id: string,
  orgProfileId: string,
  data: Partial<DataCorrectionPropagation>,
): Promise<DataCorrectionPropagation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(dataCorrectionPropagations)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(dataCorrectionPropagations.id, id),
        eq(dataCorrectionPropagations.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return updated;
}
