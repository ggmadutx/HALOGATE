import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  privacyComplaints,
  type PrivacyComplaint,
  type InsertPrivacyComplaint,
} from "@shared/schema";

export async function getComplaints(orgProfileId?: string): Promise<PrivacyComplaint[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(privacyComplaints)
          .where(eq(privacyComplaints.orgProfileId, orgProfileId))
          .orderBy(desc(privacyComplaints.createdAt));
      }
      logger.debug('[Security] getComplaints() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyComplaints).orderBy(desc(privacyComplaints.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(privacyComplaints)
          .where(eq(privacyComplaints.orgProfileId, orgProfileId))
          .orderBy(desc(privacyComplaints.createdAt));
      }
      logger.debug('[Security] getComplaints() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(privacyComplaints).orderBy(desc(privacyComplaints.createdAt));
    });
}

export async function getComplaint(id: string, orgProfileId?: string): Promise<PrivacyComplaint | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [complaint] = await tx.select().from(privacyComplaints)
          .where(and(eq(privacyComplaints.id, id), eq(privacyComplaints.orgProfileId, orgProfileId)));
        return await complaint;
      }
      const [complaint] = await tx.select().from(privacyComplaints).where(eq(privacyComplaints.id, id));
      return await complaint;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [complaint] = await tx.select().from(privacyComplaints)
          .where(and(eq(privacyComplaints.id, id), eq(privacyComplaints.orgProfileId, orgProfileId)));
        return await complaint;
      }
      const [complaint] = await tx.select().from(privacyComplaints).where(eq(privacyComplaints.id, id));
      return await complaint;
    });
}

export async function createComplaint(data: InsertPrivacyComplaint & { ticketNumber: string }): Promise<PrivacyComplaint> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(privacyComplaints).values(data).returning();
      return await created;
    });
}

export async function updateComplaint(id: string, data: Partial<PrivacyComplaint>): Promise<PrivacyComplaint | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(privacyComplaints)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(privacyComplaints.id, id))
        .returning();
      return await updated;
    });
}
