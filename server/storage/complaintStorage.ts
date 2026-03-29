import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  privacyComplaints,
  type PrivacyComplaint,
  type InsertPrivacyComplaint,
} from "@shared/schema";

export async function getComplaints(orgProfileId?: string): Promise<PrivacyComplaint[]> {
  if (orgProfileId) {
    return db.select().from(privacyComplaints)
      .where(eq(privacyComplaints.orgProfileId, orgProfileId))
      .orderBy(desc(privacyComplaints.createdAt));
  }
  logger.debug('[Security] getComplaints() called without orgProfileId - should only be used by platform admins');
  return db.select().from(privacyComplaints).orderBy(desc(privacyComplaints.createdAt));
}

export async function getComplaint(id: string, orgProfileId?: string): Promise<PrivacyComplaint | undefined> {
  if (orgProfileId) {
    const [complaint] = await db.select().from(privacyComplaints)
      .where(and(eq(privacyComplaints.id, id), eq(privacyComplaints.orgProfileId, orgProfileId)));
    return complaint;
  }
  const [complaint] = await db.select().from(privacyComplaints).where(eq(privacyComplaints.id, id));
  return complaint;
}

export async function createComplaint(data: InsertPrivacyComplaint & { ticketNumber: string }): Promise<PrivacyComplaint> {
  const [created] = await db.insert(privacyComplaints).values(data).returning();
  return created;
}

export async function updateComplaint(id: string, data: Partial<PrivacyComplaint>): Promise<PrivacyComplaint | undefined> {
  const [updated] = await db.update(privacyComplaints)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(privacyComplaints.id, id))
    .returning();
  return updated;
}
