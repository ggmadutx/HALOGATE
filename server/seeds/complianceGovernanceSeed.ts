import { db } from "../db";
import { dependencyInventory, businessContinuityTargets, orgProfiles } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";

export async function seedComplianceGovernanceData(orgProfileId: string): Promise<void> {
  const now = new Date();
  const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

  const existingDeps = await db
    .select({ id: dependencyInventory.id })
    .from(dependencyInventory)
    .where(eq(dependencyInventory.orgProfileId, orgProfileId));

  const existingBct = await db
    .select({ id: businessContinuityTargets.id })
    .from(businessContinuityTargets)
    .where(eq(businessContinuityTargets.orgProfileId, orgProfileId));

  if (existingDeps.length > 0 || existingBct.length > 0) {
    logger.info(
      `[ComplianceGovernanceSeed] Data already exists for org ${orgProfileId} (${existingDeps.length} deps, ${existingBct.length} BCT). Skipping.`,
    );
    return;
  }

  logger.info(
    `[ComplianceGovernanceSeed] Seeding compliance governance data for org ${orgProfileId}...`,
  );

  const dependencyData = [
    {
      orgProfileId,
      name: "PostgreSQL",
      type: "cloud_service",
      category: "database",
      riskLevel: "low",
      dataAccessLevel: "restricted",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "ISO27001"],
      fallbackPlan: "Failover to Neon-managed replica; RTO < 1 hour",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "AWS S3",
      type: "cloud_service",
      category: "storage",
      riskLevel: "low",
      dataAccessLevel: "confidential",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "ISO27001", "FedRAMP"],
      fallbackPlan: "Migrate to Google Cloud Storage; encrypted backup sync available",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "AWS KMS",
      type: "cloud_service",
      category: "encryption",
      riskLevel: "low",
      dataAccessLevel: "restricted",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "ISO27001", "FIPS140-2"],
      fallbackPlan: "Rotate to local HSM-backed key management; envelope encryption keys cached",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "OpenAI API",
      type: "api_service",
      category: "ai",
      riskLevel: "medium",
      dataAccessLevel: "confidential",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Anthropic API",
      type: "api_service",
      category: "ai",
      riskLevel: "medium",
      dataAccessLevel: "confidential",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "signNow",
      type: "saas_tool",
      category: "esignature",
      riskLevel: "medium",
      dataAccessLevel: "confidential",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "HIPAA"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Resend (Email)",
      type: "api_service",
      category: "communications",
      riskLevel: "low",
      dataAccessLevel: "internal",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Express.js",
      type: "npm_package",
      category: "framework",
      riskLevel: "low",
      dataAccessLevel: "none",
      hasDataProcessingAgreement: false,
      vendorSecurityAssessment: "approved",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Drizzle ORM",
      type: "npm_package",
      category: "database",
      riskLevel: "low",
      dataAccessLevel: "none",
      hasDataProcessingAgreement: false,
      vendorSecurityAssessment: "approved",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "React",
      type: "npm_package",
      category: "frontend",
      riskLevel: "low",
      dataAccessLevel: "none",
      hasDataProcessingAgreement: false,
      vendorSecurityAssessment: "approved",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "AWS SES",
      type: "cloud_service",
      category: "communications",
      riskLevel: "low",
      dataAccessLevel: "confidential",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "ISO27001"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Redis",
      type: "cloud_service",
      category: "caching",
      riskLevel: "low",
      dataAccessLevel: "internal",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Sentry",
      type: "saas_tool",
      category: "monitoring",
      riskLevel: "medium",
      dataAccessLevel: "internal",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "GDPR"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "AWS Textract",
      type: "api_service",
      category: "ai",
      riskLevel: "medium",
      dataAccessLevel: "confidential",
      hasDataProcessingAgreement: true,
      vendorSecurityAssessment: "approved",
      complianceCertifications: ["SOC2", "ISO27001"],
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
    {
      orgProfileId,
      name: "Ethereum Sepolia Testnet",
      type: "api_service",
      category: "blockchain",
      riskLevel: "low",
      dataAccessLevel: "public",
      hasDataProcessingAgreement: false,
      vendorSecurityAssessment: "approved",
      lastSecurityReview: thirtyDaysAgo,
      nextReviewDue: oneYearFromNow,
      isActive: true,
    },
  ];

  await db.insert(dependencyInventory).values(dependencyData);
  logger.info(
    `[ComplianceGovernanceSeed] Inserted ${dependencyData.length} dependency inventory entries.`,
  );

  const bctData = [
    {
      orgProfileId,
      systemName: "PostgreSQL Database",
      systemCategory: "database",
      criticality: "critical",
      rtoHours: 1,
      rpoHours: 0,
      backupFrequency: "continuous",
      backupMethod: "pg_dump + replication",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: true,
      status: "active",
      notes: "RPO target: 15 minutes via WAL streaming replication",
    },
    {
      orgProfileId,
      systemName: "Application Server",
      systemCategory: "application",
      criticality: "critical",
      rtoHours: 0,
      rpoHours: 0,
      backupFrequency: "continuous",
      backupMethod: "container_restart",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: true,
      status: "active",
      notes: "RTO target: 30 minutes via container orchestration",
    },
    {
      orgProfileId,
      systemName: "File Storage (S3)",
      systemCategory: "storage",
      criticality: "high",
      rtoHours: 2,
      rpoHours: 1,
      backupFrequency: "hourly",
      backupMethod: "s3_sync",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: false,
      status: "active",
    },
    {
      orgProfileId,
      systemName: "Authentication Service",
      systemCategory: "authentication",
      criticality: "critical",
      rtoHours: 0,
      rpoHours: 0,
      backupFrequency: "continuous",
      backupMethod: "session_persistence",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: true,
      status: "active",
      notes: "RTO target: 15 minutes via distributed session store",
    },
    {
      orgProfileId,
      systemName: "Encryption Keys (KMS)",
      systemCategory: "encryption",
      criticality: "critical",
      rtoHours: 0,
      rpoHours: 0,
      backupFrequency: "continuous",
      backupMethod: "key_replication",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: true,
      status: "active",
      notes: "RTO target: 30 minutes via multi-region key replication",
    },
    {
      orgProfileId,
      systemName: "Redis Cache",
      systemCategory: "caching",
      criticality: "medium",
      rtoHours: 4,
      rpoHours: 0,
      backupFrequency: "N/A",
      backupMethod: "cold_restart",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: false,
      status: "active",
      notes: "Cache is ephemeral; cold restart rebuilds from primary data sources",
    },
    {
      orgProfileId,
      systemName: "Audit Log System",
      systemCategory: "compliance",
      criticality: "critical",
      rtoHours: 1,
      rpoHours: 0,
      backupFrequency: "continuous",
      backupMethod: "append_only_replication",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: true,
      status: "active",
      notes: "RPO target: 5 minutes via append-only log replication",
    },
    {
      orgProfileId,
      systemName: "Blockchain Anchoring",
      systemCategory: "compliance",
      criticality: "high",
      rtoHours: 4,
      rpoHours: 1,
      backupFrequency: "daily",
      backupMethod: "transaction_replay",
      lastBackupAt: now,
      lastRestorationTest: sixtyDaysAgo,
      nextDrillDate: sixMonthsFromNow,
      geographicRedundancy: false,
      status: "active",
    },
  ];

  await db.insert(businessContinuityTargets).values(bctData);
  logger.info(
    `[ComplianceGovernanceSeed] Inserted ${bctData.length} business continuity target entries.`,
  );

  logger.info(
    `[ComplianceGovernanceSeed] Completed seeding compliance governance data for org ${orgProfileId}.`,
  );
}

export async function seedComplianceGovernance(): Promise<void> {
  try {
    const existingDeps = await db
      .select({ id: dependencyInventory.id })
      .from(dependencyInventory)
      .limit(1);
    if (existingDeps.length > 0) {
      logger.info("[ComplianceGovernanceSeed] Data already exists, skipping.");
      return;
    }
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);
    if (orgs.length === 0) {
      logger.warn("[ComplianceGovernanceSeed] No org profiles found, skipping seed.");
      return;
    }
    for (const org of orgs) {
      await seedComplianceGovernanceData(org.id);
    }
  } catch (error: any) {
    logger.error("[ComplianceGovernanceSeed] Seed failed:", error.message);
  }
}
