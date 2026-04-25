import { db } from "../db";
import { and, desc, eq, sql } from "drizzle-orm";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  exportAttestations,
  type ExportAttestation,
  type InsertExportAttestation,
  privacyImpactAssessments,
  dataProtectionImpactAssessments,
  aiImpactAssessments,
  euFriaAssessments,
  texasTraigaReports,
  texasTcdpaAssessments,
  ndpaComplianceAuditReturns,
  ndpaDtiaAssessments,
  saudiPdplAssessments,
  chinaCacAssessments,
  indiaDpdpaAssessments,
} from "@shared/schema";
import { logger } from "../logger";

export async function getExportAttestations(
  orgProfileId: string,
  assessmentType: string,
  assessmentId: string,
): Promise<ExportAttestation[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  return db
    .select()
    .from(exportAttestations)
    .where(
      and(
        eq(exportAttestations.orgProfileId, orgProfileId),
        eq(exportAttestations.assessmentType, assessmentType),
        eq(exportAttestations.assessmentId, assessmentId),
      ),
    )
    .orderBy(desc(exportAttestations.createdAt));
}

export async function createExportAttestation(
  data: InsertExportAttestation,
): Promise<ExportAttestation> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  return await db.transaction(async (tx) => {
    // 1. Create the attestation record
    const [created] = await tx.insert(exportAttestations).values(data).returning();

    // 2. Update the target assessment table with the new attestation info
    const updateFields = {
      lastExportAttestationId: created.id,
      exportCount: (sql: any) => sql`export_count + 1`,
      updatedAt: new Date(),
    };

    let targetTable: any;
    switch (data.assessmentType) {
      case "privacy-impact-assessment":
        targetTable = privacyImpactAssessments;
        break;
      case "data-protection-impact-assessment":
        targetTable = dataProtectionImpactAssessments;
        break;
      case "ai-impact-assessment":
        targetTable = aiImpactAssessments;
        break;
      case "eu-ai-act-fria":
        targetTable = euFriaAssessments;
        break;
      case "texas-traiga":
        targetTable = texasTraigaReports;
        break;
      case "texas-tcdpa":
        targetTable = texasTcdpaAssessments;
        break;
      case "ndpa-car":
        targetTable = ndpaComplianceAuditReturns;
        break;
      case "ndpa-dtia":
        targetTable = ndpaDtiaAssessments;
        break;
      case "saudi-pdpl":
        targetTable = saudiPdplAssessments;
        break;
      case "china-cac":
        targetTable = chinaCacAssessments;
        break;
      case "india-dpdpa":
        targetTable = indiaDpdpaAssessments;
        break;
      default:
        logger.warn(`Unknown assessment type for export tracking: ${data.assessmentType}`);
    }

    if (targetTable) {
      await tx
        .update(targetTable)
        .set({
          lastExportAttestationId: created.id,
          exportCount: sql`${targetTable.exportCount} + 1`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(targetTable.id, data.assessmentId),
            eq(targetTable.orgProfileId, data.orgProfileId),
          ),
        );
    }

    return created;
  });
}
