import { db, withTenantRLS, withPlatformContext } from "../db";
import { and, desc, eq } from "drizzle-orm";
import {
  evidencePackages,
  auditControlMappings,
  auditExportRequests,
  type EvidencePackage,
  type InsertEvidencePackage,
  type AuditControlMapping,
  type InsertAuditControlMapping,
  type AuditExportRequest,
  type InsertAuditExportRequest,
} from "@shared/schema";

type AuditFramework = "soc2_type1" | "soc2_type2" | "iso27001" | "iso27701" | "pci_dss" | "hipaa" | "gdpr" | "ccpa" | "custom";
const VALID_FRAMEWORKS: ReadonlySet<string> = new Set<string>(["soc2_type1", "soc2_type2", "iso27001", "iso27701", "pci_dss", "hipaa", "gdpr", "ccpa", "custom"]);

export async function getEvidencePackages(orgProfileId: string): Promise<EvidencePackage[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(evidencePackages)
        .where(eq(evidencePackages.orgProfileId, orgProfileId))
        .orderBy(desc(evidencePackages.createdAt));
    });
}

export async function getEvidencePackage(id: string): Promise<EvidencePackage | undefined> {
    return await withPlatformContext(async (tx) => {
      const [pkg] = await tx.select().from(evidencePackages)
        .where(eq(evidencePackages.id, id));
      return await pkg;
    });
}

export async function createEvidencePackage(data: InsertEvidencePackage): Promise<EvidencePackage> {
    return await withPlatformContext(async (tx) => {
      const [pkg] = await tx.insert(evidencePackages).values(data).returning();
      return await pkg;
    });
}

export async function updateEvidencePackage(id: string, data: Partial<EvidencePackage>, orgProfileId?: string): Promise<EvidencePackage | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        const { id: _id, orgProfileId: _org, createdAt: _ca, ...safeData } = data;
      const conditions = orgProfileId
        ? and(eq(evidencePackages.id, id), eq(evidencePackages.orgProfileId, orgProfileId))
        : eq(evidencePackages.id, id);
      const [pkg] = await tx.update(evidencePackages)
        .set({ ...safeData, updatedAt: new Date() })
        .where(conditions)
        .returning();
      return await pkg;
      });
    }
    return await withPlatformContext(async (tx) => {
      const { id: _id, orgProfileId: _org, createdAt: _ca, ...safeData } = data;
      const conditions = orgProfileId
        ? and(eq(evidencePackages.id, id), eq(evidencePackages.orgProfileId, orgProfileId))
        : eq(evidencePackages.id, id);
      const [pkg] = await tx.update(evidencePackages)
        .set({ ...safeData, updatedAt: new Date() })
        .where(conditions)
        .returning();
      return await pkg;
    });
}

export async function deleteEvidencePackage(id: string, orgProfileId?: string): Promise<void> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        const conditions = orgProfileId
        ? and(eq(evidencePackages.id, id), eq(evidencePackages.orgProfileId, orgProfileId))
        : eq(evidencePackages.id, id);
      await tx.delete(evidencePackages).where(conditions);
      });
    }
    return await withPlatformContext(async (tx) => {
      const conditions = orgProfileId
        ? and(eq(evidencePackages.id, id), eq(evidencePackages.orgProfileId, orgProfileId))
        : eq(evidencePackages.id, id);
      await tx.delete(evidencePackages).where(conditions);
    });
}

export async function getAuditExportRequests(orgProfileId: string): Promise<AuditExportRequest[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(auditExportRequests)
        .where(eq(auditExportRequests.orgProfileId, orgProfileId))
        .orderBy(desc(auditExportRequests.createdAt));
    });
}

export async function getAuditExportRequest(id: string): Promise<AuditExportRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [exp] = await tx.select().from(auditExportRequests)
        .where(eq(auditExportRequests.id, id));
      return await exp;
    });
}

export async function createAuditExportRequest(data: InsertAuditExportRequest): Promise<AuditExportRequest> {
    return await withPlatformContext(async (tx) => {
      const [exp] = await tx.insert(auditExportRequests).values(data).returning();
      return await exp;
    });
}

export async function updateAuditExportRequest(id: string, data: Partial<AuditExportRequest>): Promise<AuditExportRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [exp] = await tx.update(auditExportRequests)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(auditExportRequests.id, id))
        .returning();
      return await exp;
    });
}

export async function getAuditControlMappingsDb(framework?: string): Promise<AuditControlMapping[]> {
    return await withPlatformContext(async (tx) => {
      if (framework && VALID_FRAMEWORKS.has(framework)) {
        const validFramework = framework as AuditFramework;
        return await tx.select().from(auditControlMappings)
          .where(eq(auditControlMappings.framework, validFramework));
      }
      return await tx.select().from(auditControlMappings);
    });
}

export async function getAuditControlMappingDb(id: string): Promise<AuditControlMapping | undefined> {
    return await withPlatformContext(async (tx) => {
      const [mapping] = await tx.select().from(auditControlMappings)
        .where(eq(auditControlMappings.id, id));
      return await mapping;
    });
}

export async function createAuditControlMappingDb(data: InsertAuditControlMapping): Promise<AuditControlMapping> {
    return await withPlatformContext(async (tx) => {
      const [mapping] = await tx.insert(auditControlMappings).values(data).returning();
      return await mapping;
    });
}

export async function seedAuditControlMappingsDb(mappings: InsertAuditControlMapping[]): Promise<AuditControlMapping[]> {
    return await withPlatformContext(async (tx) => {
      if (mappings.length === 0) return await [];
      const result = await tx.insert(auditControlMappings).values(mappings).returning();
      return await result;
    });
}
