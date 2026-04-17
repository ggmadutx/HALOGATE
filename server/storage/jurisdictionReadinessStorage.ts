import { db } from "../db";
import { and, eq } from "drizzle-orm";
import { 
  jurisdictionMeshReadiness, 
  type JurisdictionMeshReadiness, 
  type InsertJurisdictionMeshReadiness 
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
  async getReadiness(orgProfileId: string): Promise<JurisdictionMeshReadiness[]> {
    if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
    return db.select()
      .from(jurisdictionMeshReadiness)
      .where(eq(jurisdictionMeshReadiness.orgProfileId, orgProfileId));
  },

  /**
   * Get readiness for a specific entity code
   */
  async getEntityReadiness(orgProfileId: string, entityCode: string): Promise<JurisdictionMeshReadiness | undefined> {
    if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
    const [result] = await db.select()
      .from(jurisdictionMeshReadiness)
      .where(
        and(
          eq(jurisdictionMeshReadiness.orgProfileId, orgProfileId),
          eq(jurisdictionMeshReadiness.entityCode, entityCode)
        )
      );
    return result;
  },

  /**
   * Upsert readiness for an entity
   */
  async upsertReadiness(orgProfileId: string, data: InsertJurisdictionMeshReadiness): Promise<JurisdictionMeshReadiness> {
    if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
    const existing = await this.getEntityReadiness(orgProfileId, data.entityCode);
    
    if (existing) {
      const [updated] = await db.update(jurisdictionMeshReadiness)
        .set({
          ...data,
          updatedAt: new Date()
        })
        .where(
          and(
            eq(jurisdictionMeshReadiness.orgProfileId, orgProfileId),
            eq(jurisdictionMeshReadiness.entityCode, data.entityCode)
          )
        )
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(jurisdictionMeshReadiness)
        .values({
          ...data,
          orgProfileId // Enforce orgProfileId
        })
        .returning();
      return created;
    }
  },

  /**
   * Bulk upsert readiness items (e.g. during a self-assessment)
   */
  async bulkUpdateReadiness(orgProfileId: string, items: InsertJurisdictionMeshReadiness[]): Promise<JurisdictionMeshReadiness[]> {
    if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
    // For bulk, we'll iterate to ensure idempotency and correct isolation per item
    const results: JurisdictionMeshReadiness[] = [];
    for (const item of items) {
      results.push(await this.upsertReadiness(orgProfileId, item));
    }
    return results;
  }
};
