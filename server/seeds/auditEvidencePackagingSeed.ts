import { db } from "../db";
import { logger } from "../logger";
import { auditEvidencePackages } from "@shared/schema-evidence-packaging";
import { eq } from "drizzle-orm";

export async function seedAuditEvidencePackageData(orgProfileId?: string): Promise<void> {
  const effectiveOrgId = orgProfileId || "1";
  const numericOrgId = parseInt(effectiveOrgId, 10) || 1;

  try {
    const existing = await db
      .select()
      .from(auditEvidencePackages)
      .where(eq(auditEvidencePackages.orgProfileId, numericOrgId));

    if (existing.length > 0) {
      logger.info(
        `[Seed] Audit evidence packages already seeded for org ${effectiveOrgId} (${existing.length} records)`,
      );
      return;
    }

    const packageId = `AEP-${numericOrgId}-seed-001`;
    const now = new Date();

    await db.insert(auditEvidencePackages).values({
      id: packageId,
      orgProfileId: numericOrgId,
      packageType: "full_audit",
      frameworkScope: ["ISO 27001", "DORA", "MiCA", "CASP/ESMA", "OCC"],
      status: "complete",
      totalEvidenceItems: 247,
      coverageSummary: [
        {
          frameworkName: "ISO 27001",
          coveragePercentage: 87,
          totalControls: 114,
          controlsAssessed: 99,
          evidenceItemsCount: 72,
          status: "audit_ready",
        },
        {
          frameworkName: "DORA",
          coveragePercentage: 78,
          totalControls: 64,
          controlsAssessed: 50,
          evidenceItemsCount: 48,
          status: "needs_work",
        },
        {
          frameworkName: "MiCA",
          coveragePercentage: 82,
          totalControls: 58,
          controlsAssessed: 48,
          evidenceItemsCount: 45,
          status: "audit_ready",
        },
        {
          frameworkName: "CASP/ESMA",
          coveragePercentage: 71,
          totalControls: 42,
          controlsAssessed: 30,
          evidenceItemsCount: 38,
          status: "needs_work",
        },
        {
          frameworkName: "OCC",
          coveragePercentage: 91,
          totalControls: 48,
          controlsAssessed: 44,
          evidenceItemsCount: 44,
          status: "audit_ready",
        },
      ],
      integrityHash: "a3f2c8e19b4d67f0e2c1a9b3d5f7e8c4a6b0d2e4f6a8c0b2d4e6f8a0c2d4e6f8",
      merkleRoot: "b5d7e9f1a3c5d7e9f1a3c5d7e9f1a3c5d7e9f1a3c5d7e9f1a3c5d7e9f1a3c5d7",
      blockchainTxHash: null,
      generatedBy: "system",
      generatedAt: now,
      expiresAt: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
      fileSizeBytes: 524288,
    });

    logger.info(`[Seed] Audit evidence package seeded: ${packageId} for org ${effectiveOrgId}`);
  } catch (error: any) {
    logger.error(`[Seed] Failed to seed audit evidence packages: ${error.message}`);
  }
}
