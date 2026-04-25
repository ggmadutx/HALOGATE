import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  privacyComplaints,
  type PrivacyComplaint,
  type InsertPrivacyComplaint,
} from "@shared/schema";

export async function getComplaints(orgProfileId: string): Promise<PrivacyComplaint[]> {
  return db
    .select()
    .from(privacyComplaints)
    .where(eq(privacyComplaints.orgProfileId, orgProfileId))
    .orderBy(desc(privacyComplaints.createdAt));
}

export async function getComplaint(
  id: string,
  orgProfileId: string,
): Promise<PrivacyComplaint | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [complaint] = await db
    .select()
    .from(privacyComplaints)
    .where(and(eq(privacyComplaints.id, id), eq(privacyComplaints.orgProfileId, orgProfileId)));
  return complaint;
}

export async function createComplaint(
  data: InsertPrivacyComplaint & { ticketNumber: string },
): Promise<PrivacyComplaint> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(privacyComplaints).values(data).returning();
  return created;
}

export async function updateComplaint(
  id: string,
  orgProfileId: string,
  data: Partial<PrivacyComplaint>,
): Promise<PrivacyComplaint | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(privacyComplaints)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(privacyComplaints.id, id), eq(privacyComplaints.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}
