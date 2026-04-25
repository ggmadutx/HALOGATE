import { db } from "../db";
import { and, eq } from "drizzle-orm";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  jurisdictionMeshReadiness,
  type JurisdictionMeshReadiness,
  type InsertJurisdictionMeshReadiness,
} from "@shared/schema";

/**
 * Jurisdiction Mesh Readiness Storage
 *
 * Manages the dynamic organization state for the jurisdictional mesh.
 * Enforces multi-tenant isolation by requiring orgProfileId for all lookups.
 */
export const jurisdictionReadinessStorage = {
  /**
   * Get all readiness items for an organization
   */
  async getReadiness(orgProfileId?: string): Promise<JurisdictionMeshReadiness[]> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    return db
      .select()
      .from(jurisdictionMeshReadiness)
      .where(eq(jurisdictionMeshReadiness.orgProfileId, resolvedOrgId));
  },

  /**
   * Get readiness for a specific entity code
   */
  async getEntityReadiness(
    entityCode: string,
    orgProfileId?: string,
  ): Promise<JurisdictionMeshReadiness | undefined> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    const [result] = await db
      .select()
      .from(jurisdictionMeshReadiness)
      .where(
        and(
          eq(jurisdictionMeshReadiness.orgProfileId, resolvedOrgId),
          eq(jurisdictionMeshReadiness.entityCode, entityCode),
        ),
      );
    return result;
  },

  /**
   * Upsert readiness for an entity
   */
  async upsertReadiness(
    data: InsertJurisdictionMeshReadiness,
    orgProfileId?: string,
  ): Promise<JurisdictionMeshReadiness> {
    const resolvedOrgId = orgProfileId || data.orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    const existing = await this.getEntityReadiness(data.entityCode, resolvedOrgId);

    if (existing) {
      const [updated] = await db
        .update(jurisdictionMeshReadiness)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(jurisdictionMeshReadiness.orgProfileId, resolvedOrgId),
            eq(jurisdictionMeshReadiness.entityCode, data.entityCode),
          ),
        )
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(jurisdictionMeshReadiness)
        .values({
          ...data,
          orgProfileId: resolvedOrgId, // Enforce orgProfileId
        })
        .returning();
      return created;
    }
  },

  /**
   * Bulk upsert readiness items (e.g. during a self-assessment)
   */
  async bulkUpdateReadiness(
    items: InsertJurisdictionMeshReadiness[],
    orgProfileId?: string,
  ): Promise<JurisdictionMeshReadiness[]> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    // For bulk, we'll iterate to ensure idempotency and correct isolation per item
    const results: JurisdictionMeshReadiness[] = [];
    for (const item of items) {
      results.push(await this.upsertReadiness(item, resolvedOrgId));
    }
    return results;
  },
};
