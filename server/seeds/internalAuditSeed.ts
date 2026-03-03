import { db } from "../db";
import { internalAudits, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export async function seedInternalAuditData(orgProfileId: string): Promise<void> {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const fifteenDaysAgo = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const oneHundredTwentyDaysFromNow = new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000);

  const existing = await db.select({ id: internalAudits.id })
    .from(internalAudits)
    .where(eq(internalAudits.orgProfileId, orgProfileId));

  if (existing.length > 0) {
    logger.info(`[InternalAuditSeed] Data already exists for org ${orgProfileId} (${existing.length} audits). Skipping.`);
    return;
  }

  logger.info(`[InternalAuditSeed] Seeding internal audit data for org ${orgProfileId}...`);

  const auditData = [
    {
      orgProfileId,
      title: "ISMS Annual Audit 2025",
      auditType: "internal",
      scope: "Information Security Management System",
      criteria: "ISO 27001:2022 Clauses 4-10, Annex A controls",
      standard: "ISO 27001:2022",
      auditorName: "Dr. Sarah Chen",
      auditorRole: "Lead Internal Auditor",
      independenceVerified: true,
      independenceNotes: "Auditor is not involved in ISMS operations or management; independence confirmed by compliance committee.",
      plannedStartDate: ninetyDaysAgo,
      plannedEndDate: sixtyDaysAgo,
      actualStartDate: ninetyDaysAgo,
      actualEndDate: fifteenDaysAgo,
      status: "completed",
      totalFindings: 12,
      criticalFindings: 1,
      summary: "Annual ISMS audit completed. 12 findings identified including 1 critical finding related to access control review timeliness. 8 observations and 3 minor nonconformities noted. Corrective action plans submitted for all findings.",
    },
    {
      orgProfileId,
      title: "Privacy Management System Review",
      auditType: "internal",
      scope: "Privacy Management System",
      criteria: "ISO 27701:2019 Clauses 5-8, GDPR Articles 5, 6, 25, 30, 32-35",
      standard: "ISO 27701:2019",
      auditorName: "James Rodriguez",
      auditorRole: "Privacy Auditor",
      independenceVerified: true,
      independenceNotes: "External privacy consultant engaged; no prior involvement with privacy operations.",
      plannedStartDate: thirtyDaysAgo,
      plannedEndDate: thirtyDaysFromNow,
      actualStartDate: thirtyDaysAgo,
      actualEndDate: null,
      status: "in_progress",
      totalFindings: 5,
      criticalFindings: 0,
      summary: "In-progress review of privacy management controls. 5 preliminary findings documented to date, all rated as minor. DPIA process and consent management under active review.",
    },
    {
      orgProfileId,
      title: "Access Control & Identity Management Audit",
      auditType: "internal",
      scope: "Access Control & Identity Management",
      criteria: "ISO 27001:2022 A.5.15-5.18, A.8.2-8.5, SOC 2 CC6.1-CC6.3",
      standard: "SOC 2 Type II",
      auditorName: "Michael Okonkwo",
      auditorRole: "IT Audit Specialist",
      independenceVerified: true,
      independenceNotes: "Auditor operates independently from IAM team; confirmed by audit committee chair.",
      plannedStartDate: fifteenDaysAgo,
      plannedEndDate: sixtyDaysFromNow,
      actualStartDate: fifteenDaysAgo,
      actualEndDate: null,
      status: "in_progress",
      totalFindings: 3,
      criticalFindings: 1,
      summary: "Active audit of IAM controls. 3 findings so far including 1 critical related to privileged access review frequency. MFA enforcement and role-based access controls under evaluation.",
    },
    {
      orgProfileId,
      title: "Cryptographic Controls Assessment",
      auditType: "internal",
      scope: "Cryptographic Controls",
      criteria: "ISO 27001:2022 A.8.24, MiCA Article 60-64, NIST SP 800-57",
      standard: "MiCA Compliance",
      auditorName: "Dr. Anika Patel",
      auditorRole: "Cryptography Specialist",
      independenceVerified: true,
      independenceNotes: "Specialist from external firm; no involvement in key management operations.",
      plannedStartDate: sixtyDaysFromNow,
      plannedEndDate: ninetyDaysFromNow,
      actualStartDate: null,
      actualEndDate: null,
      status: "planned",
      totalFindings: 0,
      criticalFindings: 0,
      summary: null,
    },
    {
      orgProfileId,
      title: "Incident Response Process Audit",
      auditType: "internal",
      scope: "Incident Response Process",
      criteria: "ISO 27001:2022 A.5.24-5.28, GDPR Art 33-34, SOC 2 CC7.3-CC7.5",
      standard: "ISO 27001:2022",
      auditorName: "Rebecca Thornton",
      auditorRole: "Security Audit Manager",
      independenceVerified: false,
      independenceNotes: "Independence verification pending; auditor assignment under review by governance board.",
      plannedStartDate: ninetyDaysFromNow,
      plannedEndDate: oneHundredTwentyDaysFromNow,
      actualStartDate: null,
      actualEndDate: null,
      status: "planned",
      totalFindings: 0,
      criticalFindings: 0,
      summary: null,
    },
    {
      orgProfileId,
      title: "Third-Party Risk Management Review",
      auditType: "internal",
      scope: "Third-Party Risk Management",
      criteria: "ISO 27001:2022 A.5.19-5.23, SOC 2 CC9.2",
      standard: "SOC 2 Type II",
      auditorName: "David Nakamura",
      auditorRole: "Vendor Risk Auditor",
      independenceVerified: true,
      independenceNotes: "Auditor has no vendor management responsibilities; independence verified.",
      plannedStartDate: sixtyDaysAgo,
      plannedEndDate: thirtyDaysAgo,
      actualStartDate: sixtyDaysAgo,
      actualEndDate: thirtyDaysAgo,
      status: "cancelled",
      totalFindings: 0,
      criticalFindings: 0,
      summary: "Audit cancelled due to organizational restructuring of vendor management team. Rescheduled for Q3 2026.",
    },
  ];

  await db.insert(internalAudits).values(auditData);
  logger.info(`[InternalAuditSeed] Inserted ${auditData.length} internal audit entries.`);

  logger.info(`[InternalAuditSeed] Completed seeding internal audit data for org ${orgProfileId}.`);
}

export async function seedInternalAudit(): Promise<void> {
  try {
    const existing = await db.select({ id: internalAudits.id }).from(internalAudits).limit(1);
    if (existing.length > 0) {
      logger.info("[InternalAuditSeed] Data already exists, skipping.");
      return;
    }
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);
    if (orgs.length === 0) {
      logger.warn("[InternalAuditSeed] No org profiles found, skipping seed.");
      return;
    }
    for (const org of orgs) {
      await seedInternalAuditData(org.id);
    }
  } catch (error: any) {
    logger.error("[InternalAuditSeed] Seed failed:", error.message);
  }
}
