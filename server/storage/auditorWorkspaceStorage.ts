import { db } from "../db";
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
  return db.select().from(evidencePackages)
    .where(eq(evidencePackages.orgProfileId, orgProfileId))
    .orderBy(desc(evidencePackages.createdAt));
}

export async function getEvidencePackage(id: string): Promise<EvidencePackage | undefined> {
  const [pkg] = await db.select().from(evidencePackages)
    .where(eq(evidencePackages.id, id));
  return pkg;
}

export async function createEvidencePackage(data: InsertEvidencePackage): Promise<EvidencePackage> {
  const [pkg] = await db.insert(evidencePackages).values(data).returning();
  return pkg;
}

export async function updateEvidencePackage(id: string, data: Partial<EvidencePackage>, orgProfileId?: string): Promise<EvidencePackage | undefined> {
  const { id: _id, orgProfileId: _org, createdAt: _ca, ...safeData } = data;
  const conditions = orgProfileId
    ? and(eq(evidencePackages.id, id), eq(evidencePackages.orgProfileId, orgProfileId))
    : eq(evidencePackages.id, id);
  const [pkg] = await db.update(evidencePackages)
    .set({ ...safeData, updatedAt: new Date() })
    .where(conditions)
    .returning();
  return pkg;
}

export async function deleteEvidencePackage(id: string, orgProfileId?: string): Promise<void> {
  const conditions = orgProfileId
    ? and(eq(evidencePackages.id, id), eq(evidencePackages.orgProfileId, orgProfileId))
    : eq(evidencePackages.id, id);
  await db.delete(evidencePackages).where(conditions);
}

export async function getAuditExportRequests(orgProfileId: string): Promise<AuditExportRequest[]> {
  return db.select().from(auditExportRequests)
    .where(eq(auditExportRequests.orgProfileId, orgProfileId))
    .orderBy(desc(auditExportRequests.createdAt));
}

export async function getAuditExportRequest(id: string): Promise<AuditExportRequest | undefined> {
  const [exp] = await db.select().from(auditExportRequests)
    .where(eq(auditExportRequests.id, id));
  return exp;
}

export async function createAuditExportRequest(data: InsertAuditExportRequest): Promise<AuditExportRequest> {
  const [exp] = await db.insert(auditExportRequests).values(data).returning();
  return exp;
}

export async function updateAuditExportRequest(id: string, data: Partial<AuditExportRequest>): Promise<AuditExportRequest | undefined> {
  const [exp] = await db.update(auditExportRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(auditExportRequests.id, id))
    .returning();
  return exp;
}

export async function getAuditControlMappingsDb(framework?: string): Promise<AuditControlMapping[]> {
  if (framework && VALID_FRAMEWORKS.has(framework)) {
    const validFramework = framework as AuditFramework;
    return db.select().from(auditControlMappings)
      .where(eq(auditControlMappings.framework, validFramework));
  }
  return db.select().from(auditControlMappings);
}

export async function getAuditControlMappingDb(id: string): Promise<AuditControlMapping | undefined> {
  const [mapping] = await db.select().from(auditControlMappings)
    .where(eq(auditControlMappings.id, id));
  return mapping;
}

export async function createAuditControlMappingDb(data: InsertAuditControlMapping): Promise<AuditControlMapping> {
  const [mapping] = await db.insert(auditControlMappings).values(data).returning();
  return mapping;
}

export async function seedAuditControlMappingsDb(mappings: InsertAuditControlMapping[]): Promise<AuditControlMapping[]> {
  if (mappings.length === 0) return [];
  const result = await db.insert(auditControlMappings).values(mappings).returning();
  return result;
}
