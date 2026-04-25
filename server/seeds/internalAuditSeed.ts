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

  const existing = await db
    .select({ id: internalAudits.id })
    .from(internalAudits)
    .where(eq(internalAudits.orgProfileId, orgProfileId));

  if (existing.length > 0) {
    logger.info(
      `[InternalAuditSeed] Data already exists for org ${orgProfileId} (${existing.length} audits). Skipping.`,
    );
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
      independenceNotes:
        "Auditor is not involved in ISMS operations or management; independence confirmed by compliance committee.",
      plannedStartDate: ninetyDaysAgo,
      plannedEndDate: sixtyDaysAgo,
      actualStartDate: ninetyDaysAgo,
      actualEndDate: fifteenDaysAgo,
      status: "completed",
      totalFindings: 12,
      criticalFindings: 1,
      summary:
        "Annual ISMS audit completed. 12 findings identified including 1 critical finding related to access control review timeliness. 8 observations and 3 minor nonconformities noted. Corrective action plans submitted for all findings.",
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
      independenceNotes:
        "External privacy consultant engaged; no prior involvement with privacy operations.",
      plannedStartDate: thirtyDaysAgo,
      plannedEndDate: thirtyDaysFromNow,
      actualStartDate: thirtyDaysAgo,
      actualEndDate: null,
      status: "in_progress",
      totalFindings: 5,
      criticalFindings: 0,
      summary:
        "In-progress review of privacy management controls. 5 preliminary findings documented to date, all rated as minor. DPIA process and consent management under active review.",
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
      independenceNotes:
        "Auditor operates independently from IAM team; confirmed by audit committee chair.",
      plannedStartDate: fifteenDaysAgo,
      plannedEndDate: sixtyDaysFromNow,
      actualStartDate: fifteenDaysAgo,
      actualEndDate: null,
      status: "in_progress",
      totalFindings: 3,
      criticalFindings: 1,
      summary:
        "Active audit of IAM controls. 3 findings so far including 1 critical related to privileged access review frequency. MFA enforcement and role-based access controls under evaluation.",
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
      independenceNotes:
        "Specialist from external firm; no involvement in key management operations.",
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
      independenceNotes:
        "Independence verification pending; auditor assignment under review by governance board.",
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
      independenceNotes:
        "Auditor has no vendor management responsibilities; independence verified.",
      plannedStartDate: sixtyDaysAgo,
      plannedEndDate: thirtyDaysAgo,
      actualStartDate: sixtyDaysAgo,
      actualEndDate: thirtyDaysAgo,
      status: "cancelled",
      totalFindings: 0,
      criticalFindings: 0,
      summary:
        "Audit cancelled due to organizational restructuring of vendor management team. Rescheduled for Q3 2026.",
    },
    {
      orgProfileId,
      title: "SOC 2 Type I — Security & Availability Controls",
      auditType: "external",
      scope: "SOC 2 Trust Services Criteria — Security (CC1-CC9) and Availability (A1)",
      criteria:
        "AICPA TSC 2017: CC1.1-CC1.5, CC2.1-CC2.3, CC3.1-CC3.4, CC4.1-CC4.2, CC5.1-CC5.3, CC6.1-CC6.8, CC7.1-CC7.5, CC8.1, CC9.1-CC9.2, A1.1-A1.3",
      standard: "SOC 2 Type I",
      auditorName: "Grant Thornton LLP — Katherine Wells, CPA, CISA",
      auditorRole: "External SOC 2 Lead Auditor",
      independenceVerified: true,
      independenceNotes:
        "External audit firm with no consulting engagement with the organization. Independence letter on file from Grant Thornton engagement partner.",
      plannedStartDate: ninetyDaysAgo,
      plannedEndDate: thirtyDaysAgo,
      actualStartDate: ninetyDaysAgo,
      actualEndDate: fifteenDaysAgo,
      status: "completed",
      totalFindings: 4,
      criticalFindings: 0,
      summary:
        "SOC 2 Type I audit completed. Management's description of the system and the suitability of design of controls is fairly stated. 4 findings identified: (1) Access review periodicity needs improvement from semi-annual to quarterly for privileged accounts, (2) Change management approval documentation incomplete for 2 of 15 sampled changes, (3) Vendor risk assessment not performed for 1 newly onboarded subprocessor, (4) Incident response plan last tested 14 months ago vs 12-month requirement. All findings rated as improvement opportunities, no exceptions noted. Unqualified opinion issued.",
    },
    {
      orgProfileId,
      title: "SOC 2 — Logical Access & Authentication Controls",
      auditType: "internal",
      scope: "Logical Access Controls",
      criteria:
        "SOC 2 CC6.1 (Logical and Physical Access), CC6.2 (Prior to Issuance), CC6.3 (Registration and Authorization), CC6.6 (System Boundaries), CC6.7 (Data Transmission), CC6.8 (Unauthorized Software)",
      standard: "SOC 2 Type I",
      auditorName: "Michael Okonkwo",
      auditorRole: "IT Audit Specialist",
      independenceVerified: true,
      independenceNotes:
        "Auditor operates independently from IAM team; confirmed by audit committee chair.",
      plannedStartDate: sixtyDaysAgo,
      plannedEndDate: thirtyDaysAgo,
      actualStartDate: sixtyDaysAgo,
      actualEndDate: thirtyDaysAgo,
      status: "completed",
      totalFindings: 5,
      criticalFindings: 0,
      summary:
        "Comprehensive review of logical access controls. MFA enforcement at 99.2% (target 100%) — 3 service accounts pending MFA onboarding. Role-based access control well-implemented with 47 defined roles. Quarterly access reviews conducted on schedule. Password policy meets NIST 800-63b guidelines. 2 shared accounts identified in staging environment — remediation plan in place.",
    },
    {
      orgProfileId,
      title: "SOC 2 — Change Management Process Audit",
      auditType: "internal",
      scope: "Change Management and System Operations",
      criteria:
        "SOC 2 CC8.1 (Changes to Infrastructure and Software), CC7.1 (Detection of Changes), CC3.4 (Risk Assessment)",
      standard: "SOC 2 Type I",
      auditorName: "Dr. Sarah Chen",
      auditorRole: "Lead Internal Auditor",
      independenceVerified: true,
      independenceNotes: "Auditor is not involved in development or deployment operations.",
      plannedStartDate: ninetyDaysAgo,
      plannedEndDate: sixtyDaysAgo,
      actualStartDate: ninetyDaysAgo,
      actualEndDate: sixtyDaysAgo,
      status: "completed",
      totalFindings: 3,
      criticalFindings: 0,
      summary:
        "Change management process review completed. 142 changes sampled over 6-month period. 97% had proper approval documentation. Code review required for all production changes — 100% compliance. 2 emergency changes followed expedited process correctly but post-implementation review was delayed. CI/CD pipeline includes automated security scanning (SAST/DAST). Deployment rollback procedures tested and documented.",
    },
    {
      orgProfileId,
      title: "DORA Digital Operational Resilience Audit",
      auditType: "internal",
      scope: "ICT Risk Management and Operational Resilience",
      criteria:
        "DORA Articles 5-16 (ICT Risk Management), Articles 17-23 (ICT Incident Reporting), Articles 24-27 (Resilience Testing)",
      standard: "DORA",
      auditorName: "Rebecca Thornton",
      auditorRole: "Security Audit Manager",
      independenceVerified: true,
      independenceNotes:
        "Auditor has no operational responsibility for ICT systems or resilience programs.",
      plannedStartDate: thirtyDaysAgo,
      plannedEndDate: thirtyDaysFromNow,
      actualStartDate: thirtyDaysAgo,
      actualEndDate: null,
      status: "in_progress",
      totalFindings: 4,
      criticalFindings: 0,
      summary:
        "In-progress DORA compliance audit. ICT risk management framework documented and approved. Third-party ICT provider register maintained with 34 providers classified by criticality. 4 preliminary findings: (1) TLPT not yet performed (scheduled Q3), (2) ICT incident classification taxonomy needs alignment with DORA RTS, (3) Exit strategies for 2 critical providers need strengthening, (4) Business impact analysis for ICT disruption scenarios needs updating.",
    },
    {
      orgProfileId,
      title: "MiCA CASP Authorization Readiness Audit",
      auditType: "internal",
      scope: "MiCA CASP Authorization Requirements",
      criteria:
        "MiCA Articles 59-72 (CASP Authorization), Articles 73-82 (Operational Requirements), ESMA RTS",
      standard: "MiCA",
      auditorName: "James Rodriguez",
      auditorRole: "Regulatory Compliance Auditor",
      independenceVerified: true,
      independenceNotes:
        "External regulatory consultant; no prior involvement with MiCA authorization application.",
      plannedStartDate: sixtyDaysAgo,
      plannedEndDate: thirtyDaysAgo,
      actualStartDate: sixtyDaysAgo,
      actualEndDate: thirtyDaysAgo,
      status: "completed",
      totalFindings: 7,
      criticalFindings: 1,
      summary:
        "MiCA CASP readiness audit completed. 1 critical finding: Complaint handling procedures do not meet Article 71 requirements for response timeframes. 6 additional findings: (1) White paper disclosures need environmental impact assessment, (2) Marketing materials need prominent risk warnings per Article 66, (3) Client asset segregation evidence needs strengthening, (4) Governance arrangements documentation incomplete for fitness and propriety, (5) Business continuity plan needs crypto-specific scenarios, (6) AML/CFT procedures need Travel Rule integration. Remediation plan approved with 60-day target.",
    },
    {
      orgProfileId,
      title: "NDPA/POPIA African Regulatory Compliance Review",
      auditType: "internal",
      scope: "African Data Protection Compliance",
      criteria: "NDPA 2023 (Nigeria), POPIA 2013 (South Africa), Kenya DPA 2019",
      standard: "NDPA/POPIA",
      auditorName: "Adewale Okafor",
      auditorRole: "African Regulatory Compliance Specialist",
      independenceVerified: true,
      independenceNotes:
        "External specialist engaged for African regulatory review; no operational involvement.",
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
      title: "SOC 2 — Monitoring & Logging Controls Review",
      auditType: "internal",
      scope: "Security Monitoring, Logging, and Incident Detection",
      criteria: "SOC 2 CC7.1-CC7.5 (System Operations), CC4.1-CC4.2 (Monitoring Activities)",
      standard: "SOC 2 Type I",
      auditorName: "Dr. Anika Patel",
      auditorRole: "Security Operations Auditor",
      independenceVerified: true,
      independenceNotes: "Auditor has no role in SOC operations or security monitoring.",
      plannedStartDate: fifteenDaysAgo,
      plannedEndDate: thirtyDaysFromNow,
      actualStartDate: fifteenDaysAgo,
      actualEndDate: null,
      status: "in_progress",
      totalFindings: 2,
      criticalFindings: 0,
      summary:
        "Active review of monitoring and logging controls. SIEM deployed with 94% coverage of critical systems. Log retention meets 90-day requirement. 2 preliminary findings: (1) Alert fatigue — 340 alerts/day with 12% true positive rate needs tuning, (2) 6 non-critical systems missing centralized log forwarding. Security incident detection capabilities demonstrate mean time to detect of 2.3 hours (target < 4 hours).",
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
