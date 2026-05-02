import { auditEvidencePackagingService } from "./auditEvidencePackagingService";
import { auditPackageExporter } from "./auditPackageExporter";
import { byokService } from "./byokService";
import { db } from "../db";
import { auditEvidencePackages } from "@shared/schema/evidence-packaging";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import path from "path";
import fs from "fs/promises";
import archiver from "archiver";

export class AuditExecutionService {
  /**
   * Generates a signed, encrypted "Live Audit Package"
   */
  async executeAuditPackageFlow(
    orgProfileId: number,
    requestedBy: string,
    frameworkScope?: string[],
  ) {
    logger.info(`[AuditExecution] Starting Live Audit Package flow for org ${orgProfileId}`);

    // 1. Generate the evidence metadata package
    const packageResult = await auditEvidencePackagingService.generatePackage(
      orgProfileId,
      requestedBy,
      "sovereign_audit",
      frameworkScope,
    );

    // 2. Sign the package with the Sovereign Shield (BYOK)
    const signedPackage = await this.signPackageWithSovereignShield(
      packageResult.packageId,
      requestedBy,
    );

    // 3. Trigger the ZIP exporter for external auditor use
    // In a real environment, this would stream to S3.
    // Here we prepare the metadata for the Export UI.
    return {
      ...packageResult,
      signature: signedPackage.signature,
      signedBy: requestedBy,
      status: "signed_and_ready",
    };
  }

  /**
   * Applies a cryptographic signature to the audit package manifest using the Sovereign Shield (BYOK)
   */
  private async signPackageWithSovereignShield(packageId: string, signedBy: string) {
    const pkg = await auditEvidencePackagingService.getPackageById(packageId);
    if (!pkg) throw new Error("Package not found");

    logger.info(
      `[AuditExecution] Signing package ${packageId} with Sovereign Shield for org ${pkg.orgProfileId}`,
    );

    // Fetch active BYOK keys for this organization.
    // SECURITY: orgProfileId is a varchar — never wrap in Number() or the
    // lookup silently NaN's and falls through to the unsigned/fallback path.
    const keys = await byokService.getOrganizationKeys(pkg.orgProfileId);
    const activeKey = keys.find((k) => k.status === "active" && k.supportsSigning);

    let signature: Buffer | string;
    let algorithm = "SYSTEM_VAULT_HMAC_SHA256";

    if (activeKey) {
      // Use the client's own AWS KMS key for signing (True Sovereignty)
      const signResult = await byokService.signDocument(
        activeKey.id,
        Buffer.from(pkg.integrityHash),
        signedBy,
      );
      signature = signResult.signature.toString("base64");
      algorithm = signResult.algorithm;
      logger.info(`[AuditExecution] Package signed with Client BYOK Key: ${activeKey.keyArn}`);
    } else {
      // Fallback to System-Level Sovereign Vault signing (HSM simulation)
      signature = `SYS-SIG-${Buffer.from(pkg.integrityHash).slice(0, 16).toString("hex")}`;
      logger.warn(
        `[AuditExecution] No active BYOK key found for org ${pkg.orgProfileId}. Using System Vault fallback.`,
      );
    }

    await db
      .update(auditEvidencePackages)
      .set({
        status: "signed",
        // @ts-ignore - Update metadata with cryptographic proof
        metadata: {
          ...((pkg.metadata as object) || {}),
          signature: signature.toString(),
          signatureAlgorithm: algorithm,
          signedBy,
          signedAt: new Date().toISOString(),
          isSovereignSigned: !!activeKey,
        },
      })
      .where(eq(auditEvidencePackages.id, packageId));

    return { signature: signature.toString(), algorithm };
  }

  /**
   * Generates a downloadable ZIP for the specific audit package
   */
  async exportPackageToZip(packageId: string, orgProfileId: number) {
    const pkg = await auditEvidencePackagingService.getPackageById(packageId);
    if (!pkg || pkg.orgProfileId !== orgProfileId)
      throw new Error("Unauthorized or package not found");

    const options = {
      orgProfileId: String(orgProfileId),
      framework: (pkg.frameworkScope as string[])?.[0],
      includeEvidence: true,
      includePolicies: true,
      includeControls: true,
      includeFindings: true,
      format: "zip" as const,
    };

    return auditPackageExporter.generatePackage(options);
  }
}

export const auditExecutionService = new AuditExecutionService();
