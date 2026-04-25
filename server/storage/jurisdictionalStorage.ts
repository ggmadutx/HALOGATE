import { db } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  euFriaAssessments,
  texasTraigaReports,
  texasTcdpaAssessments,
  ndpaComplianceAuditReturns,
  ndpaDtiaAssessments,
  saudiPdplAssessments,
  chinaCacAssessments,
  indiaDpdpaAssessments,
  type EuFriaAssessment,
  type InsertEuFriaAssessment,
  type TexasTraigaReport,
  type InsertTexasTraigaReport,
  type TexasTcdpaAssessment,
  type InsertTexasTcdpaAssessment,
  type NdpaComplianceAuditReturn,
  type InsertNdpaComplianceAuditReturn,
  type NdpaDtiaAssessment,
  type InsertNdpaDtiaAssessment,
  type SaudiPdplAssessment,
  type InsertSaudiPdplAssessment,
  type ChinaCacAssessment,
  type InsertChinaCacAssessment,
  type IndiaDpdpaAssessment,
  type InsertIndiaDpdpaAssessment,
} from "@shared/schema";

// Helper to get resolved org ID
function getResolvedOrgId(orgProfileId?: string): string {
  const resolved = orgProfileId || getTenantContext()?.organizationId;
  if (!resolved) throw new Error("orgProfileId is required for Rule 6 compliance");
  return resolved;
}

// ============================================================================
// 1. EU FRIA
// ============================================================================
export async function getEuFriaAssessments(orgProfileId?: string): Promise<EuFriaAssessment[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(euFriaAssessments)
    .where(eq(euFriaAssessments.orgProfileId, orgId))
    .orderBy(desc(euFriaAssessments.createdAt));
}

export async function getEuFriaAssessment(
  id: string,
  orgProfileId?: string,
): Promise<EuFriaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(euFriaAssessments)
    .where(and(eq(euFriaAssessments.id, id), eq(euFriaAssessments.orgProfileId, orgId)));
  return record;
}

export async function createEuFriaAssessment(
  data: InsertEuFriaAssessment,
): Promise<EuFriaAssessment> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const assessmentNumber = `EU-FRIA-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const [created] = await db
    .insert(euFriaAssessments)
    .values({ ...data, orgProfileId: orgId, assessmentNumber })
    .returning();
  return created;
}

export async function updateEuFriaAssessment(
  id: string,
  data: Partial<EuFriaAssessment>,
  orgProfileId?: string,
): Promise<EuFriaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(euFriaAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(euFriaAssessments.id, id), eq(euFriaAssessments.orgProfileId, orgId)))
    .returning();
  return updated;
}

// ============================================================================
// 2. Texas TRAIGA
// ============================================================================
export async function getTexasTraigaReports(orgProfileId?: string): Promise<TexasTraigaReport[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(texasTraigaReports)
    .where(eq(texasTraigaReports.orgProfileId, orgId))
    .orderBy(desc(texasTraigaReports.createdAt));
}

export async function getTexasTraigaReport(
  id: string,
  orgProfileId?: string,
): Promise<TexasTraigaReport | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(texasTraigaReports)
    .where(and(eq(texasTraigaReports.id, id), eq(texasTraigaReports.orgProfileId, orgId)));
  return record;
}

export async function createTexasTraigaReport(
  data: InsertTexasTraigaReport,
): Promise<TexasTraigaReport> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const reportNumber = `TX-TRAIGA-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const [created] = await db
    .insert(texasTraigaReports)
    .values({ ...data, orgProfileId: orgId, reportNumber })
    .returning();
  return created;
}

export async function updateTexasTraigaReport(
  id: string,
  data: Partial<TexasTraigaReport>,
  orgProfileId?: string,
): Promise<TexasTraigaReport | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(texasTraigaReports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(texasTraigaReports.id, id), eq(texasTraigaReports.orgProfileId, orgId)))
    .returning();
  return updated;
}

// ============================================================================
// 3. Texas TCDPA
// ============================================================================
export async function getTexasTcdpaAssessments(
  orgProfileId?: string,
): Promise<TexasTcdpaAssessment[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(texasTcdpaAssessments)
    .where(eq(texasTcdpaAssessments.orgProfileId, orgId))
    .orderBy(desc(texasTcdpaAssessments.createdAt));
}

export async function getTexasTcdpaAssessment(
  id: string,
  orgProfileId?: string,
): Promise<TexasTcdpaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(texasTcdpaAssessments)
    .where(and(eq(texasTcdpaAssessments.id, id), eq(texasTcdpaAssessments.orgProfileId, orgId)));
  return record;
}

export async function createTexasTcdpaAssessment(
  data: InsertTexasTcdpaAssessment,
): Promise<TexasTcdpaAssessment> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const assessmentNumber = `TX-TCDPA-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const [created] = await db
    .insert(texasTcdpaAssessments)
    .values({ ...data, orgProfileId: orgId, assessmentNumber })
    .returning();
  return created;
}

export async function updateTexasTcdpaAssessment(
  id: string,
  data: Partial<TexasTcdpaAssessment>,
  orgProfileId?: string,
): Promise<TexasTcdpaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(texasTcdpaAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(texasTcdpaAssessments.id, id), eq(texasTcdpaAssessments.orgProfileId, orgId)))
    .returning();
  return updated;
}

// ============================================================================
// 4. Nigeria NDPA CAR
// ============================================================================
export async function getNdpaComplianceAuditReturns(
  orgProfileId?: string,
): Promise<NdpaComplianceAuditReturn[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(ndpaComplianceAuditReturns)
    .where(eq(ndpaComplianceAuditReturns.orgProfileId, orgId))
    .orderBy(desc(ndpaComplianceAuditReturns.createdAt));
}

export async function getNdpaComplianceAuditReturn(
  id: string,
  orgProfileId?: string,
): Promise<NdpaComplianceAuditReturn | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(ndpaComplianceAuditReturns)
    .where(
      and(
        eq(ndpaComplianceAuditReturns.id, id),
        eq(ndpaComplianceAuditReturns.orgProfileId, orgId),
      ),
    );
  return record;
}

export async function createNdpaComplianceAuditReturn(
  data: InsertNdpaComplianceAuditReturn,
): Promise<NdpaComplianceAuditReturn> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const auditReturnNumber = `NG-CAR-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const [created] = await db
    .insert(ndpaComplianceAuditReturns)
    .values({ ...data, orgProfileId: orgId, auditReturnNumber })
    .returning();
  return created;
}

export async function updateNdpaComplianceAuditReturn(
  id: string,
  data: Partial<NdpaComplianceAuditReturn>,
  orgProfileId?: string,
): Promise<NdpaComplianceAuditReturn | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(ndpaComplianceAuditReturns)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(ndpaComplianceAuditReturns.id, id),
        eq(ndpaComplianceAuditReturns.orgProfileId, orgId),
      ),
    )
    .returning();
  return updated;
}

// ============================================================================
// 5. Nigeria NDPA DTIA
// ============================================================================
export async function getNdpaDtiaAssessments(orgProfileId?: string): Promise<NdpaDtiaAssessment[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(ndpaDtiaAssessments)
    .where(eq(ndpaDtiaAssessments.orgProfileId, orgId))
    .orderBy(desc(ndpaDtiaAssessments.createdAt));
}

export async function getNdpaDtiaAssessment(
  id: string,
  orgProfileId?: string,
): Promise<NdpaDtiaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(ndpaDtiaAssessments)
    .where(and(eq(ndpaDtiaAssessments.id, id), eq(ndpaDtiaAssessments.orgProfileId, orgId)));
  return record;
}

export async function createNdpaDtiaAssessment(
  data: InsertNdpaDtiaAssessment,
): Promise<NdpaDtiaAssessment> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const assessmentNumber = `NG-DTIA-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const [created] = await db
    .insert(ndpaDtiaAssessments)
    .values({ ...data, orgProfileId: orgId, assessmentNumber })
    .returning();
  return created;
}

export async function updateNdpaDtiaAssessment(
  id: string,
  data: Partial<NdpaDtiaAssessment>,
  orgProfileId?: string,
): Promise<NdpaDtiaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(ndpaDtiaAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(ndpaDtiaAssessments.id, id), eq(ndpaDtiaAssessments.orgProfileId, orgId)))
    .returning();
  return updated;
}

// ============================================================================
// 6. Saudi Arabia PDPL
// ============================================================================
export async function getSaudiPdplAssessments(
  orgProfileId?: string,
): Promise<SaudiPdplAssessment[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(saudiPdplAssessments)
    .where(eq(saudiPdplAssessments.orgProfileId, orgId))
    .orderBy(desc(saudiPdplAssessments.createdAt));
}

export async function getSaudiPdplAssessment(
  id: string,
  orgProfileId?: string,
): Promise<SaudiPdplAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(saudiPdplAssessments)
    .where(and(eq(saudiPdplAssessments.id, id), eq(saudiPdplAssessments.orgProfileId, orgId)));
  return record;
}

export async function createSaudiPdplAssessment(
  data: InsertSaudiPdplAssessment,
): Promise<SaudiPdplAssessment> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const [created] = await db
    .insert(saudiPdplAssessments)
    .values({ ...data, orgProfileId: orgId })
    .returning();
  return created;
}

export async function updateSaudiPdplAssessment(
  id: string,
  data: Partial<SaudiPdplAssessment>,
  orgProfileId?: string,
): Promise<SaudiPdplAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(saudiPdplAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(saudiPdplAssessments.id, id), eq(saudiPdplAssessments.orgProfileId, orgId)))
    .returning();
  return updated;
}

// ============================================================================
// 7. China CAC
// ============================================================================
export async function getChinaCacAssessments(orgProfileId?: string): Promise<ChinaCacAssessment[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(chinaCacAssessments)
    .where(eq(chinaCacAssessments.orgProfileId, orgId))
    .orderBy(desc(chinaCacAssessments.createdAt));
}

export async function getChinaCacAssessment(
  id: string,
  orgProfileId?: string,
): Promise<ChinaCacAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(chinaCacAssessments)
    .where(and(eq(chinaCacAssessments.id, id), eq(chinaCacAssessments.orgProfileId, orgId)));
  return record;
}

export async function createChinaCacAssessment(
  data: InsertChinaCacAssessment,
): Promise<ChinaCacAssessment> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const [created] = await db
    .insert(chinaCacAssessments)
    .values({ ...data, orgProfileId: orgId })
    .returning();
  return created;
}

export async function updateChinaCacAssessment(
  id: string,
  data: Partial<ChinaCacAssessment>,
  orgProfileId?: string,
): Promise<ChinaCacAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(chinaCacAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(chinaCacAssessments.id, id), eq(chinaCacAssessments.orgProfileId, orgId)))
    .returning();
  return updated;
}

// ============================================================================
// 8. India DPDPA
// ============================================================================
export async function getIndiaDpdpaAssessments(
  orgProfileId?: string,
): Promise<IndiaDpdpaAssessment[]> {
  const orgId = getResolvedOrgId(orgProfileId);
  return db
    .select()
    .from(indiaDpdpaAssessments)
    .where(eq(indiaDpdpaAssessments.orgProfileId, orgId))
    .orderBy(desc(indiaDpdpaAssessments.createdAt));
}

export async function getIndiaDpdpaAssessment(
  id: string,
  orgProfileId?: string,
): Promise<IndiaDpdpaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [record] = await db
    .select()
    .from(indiaDpdpaAssessments)
    .where(and(eq(indiaDpdpaAssessments.id, id), eq(indiaDpdpaAssessments.orgProfileId, orgId)));
  return record;
}

export async function createIndiaDpdpaAssessment(
  data: InsertIndiaDpdpaAssessment,
): Promise<IndiaDpdpaAssessment> {
  const orgId = getResolvedOrgId(data.orgProfileId || undefined);
  const [created] = await db
    .insert(indiaDpdpaAssessments)
    .values({ ...data, orgProfileId: orgId })
    .returning();
  return created;
}

export async function updateIndiaDpdpaAssessment(
  id: string,
  data: Partial<IndiaDpdpaAssessment>,
  orgProfileId?: string,
): Promise<IndiaDpdpaAssessment | undefined> {
  const orgId = getResolvedOrgId(orgProfileId);
  const [updated] = await db
    .update(indiaDpdpaAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(indiaDpdpaAssessments.id, id), eq(indiaDpdpaAssessments.orgProfileId, orgId)))
    .returning();
  return updated;
}
