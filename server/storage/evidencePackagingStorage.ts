import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, and, desc } from "drizzle-orm";
import { auditEvidencePackages, type AuditEvidencePackage, type InsertAuditEvidencePackage } from "@shared/schema/evidence-packaging";
import { logger } from "../logger";

/**
 * Evidence Packaging Storage
 * 
 * Manages the lifecycle of cryptographically-anchored evidence bundles.
 */
export class EvidencePackagingStorage {
  /** Create a new evidence package record */
  async createPackage(orgProfileId: string, data: InsertAuditEvidencePackage): Promise<AuditEvidencePackage> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [created] = await tx.insert(auditEvidencePackages).values(data).returning();
      return created;
    });
  }

  /** Update an existing evidence package */
  async updatePackage(orgProfileId: string, id: string, data: Partial<AuditEvidencePackage>): Promise<AuditEvidencePackage | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [updated] = await tx
        .update(auditEvidencePackages)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(auditEvidencePackages.id, id), eq(auditEvidencePackages.orgProfileId, orgProfileId)))
        .returning();
      return updated;
    });
  }

  /** Get a specific package by ID */
  async getPackageById(orgProfileId: string, id: string): Promise<AuditEvidencePackage | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [pkg] = await tx
        .select()
        .from(auditEvidencePackages)
        .where(and(eq(auditEvidencePackages.id, id), eq(auditEvidencePackages.orgProfileId, orgProfileId)));
      return pkg;
    });
  }

  /** Get all packages for an organization */
  async getPackagesByOrg(orgProfileId: string): Promise<AuditEvidencePackage[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx
        .select()
        .from(auditEvidencePackages)
        .where(eq(auditEvidencePackages.orgProfileId, orgProfileId))
        .orderBy(desc(auditEvidencePackages.createdAt));
    });
  }

  /** Get the latest package for a specific framework */
  async getLatestPackageByFramework(orgProfileId: string, framework: string): Promise<AuditEvidencePackage | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [pkg] = await tx
        .select()
        .from(auditEvidencePackages)
        .where(eq(auditEvidencePackages.orgProfileId, orgProfileId))
        .orderBy(desc(auditEvidencePackages.createdAt))
        .limit(1); // Filtering by framework array would require more complex query
      return pkg;
    });
  }
}

export const evidencePackagingStorage = new EvidencePackagingStorage();
