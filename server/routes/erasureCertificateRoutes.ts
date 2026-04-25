import type { Express, Request, Response, RequestHandler } from "express";
import {
  generateErasureCertificatePDF,
  type ErasureCertificateData,
  generateDPIATemplatePDF,
  type DPIATemplateData,
} from "../lib/pdfGenerator";
import type { DestructionProofBundle } from "../services/cryptoShreddingService";
import { nanoid } from "nanoid";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";

export function registerErasureCertificateRoutes(app: Express) {
  app.post(
    "/api/erasure-certificates/generate",
    isAuthenticated as RequestHandler,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = req.headers["x-replit-user-id"] as string;
        const sessionOrgId = (req as any).user?.orgProfileId;
        const isDemoMode = process.env.DEMO_MODE === "true";

        if (!userId && !isDemoMode) {
          return res.status(401).json({ error: "Authentication required" });
        }

        const body = req.body as ErasureCertificateData;

        if (!body.certificateId || !body.tenantName || !body.dataAsset || !body.proofHash) {
          return res.status(400).json({
            error: "Missing required fields: certificateId, tenantName, dataAsset, proofHash",
          });
        }

        const resolvedOrgProfileId = sessionOrgId;
        if (!resolvedOrgProfileId && !isDemoMode) {
          return res
            .status(403)
            .json({ error: "Tenant isolation: could not resolve organization context" });
        }
        body.orgProfileId = resolvedOrgProfileId || (isDemoMode ? "demo" : undefined);
        body.classificationLevel = body.classificationLevel ?? "restricted";

        const validTypes = ["ledger_address", "db_record", "file_record"];
        if (body.dataAssetType && !validTypes.includes(body.dataAssetType)) {
          return res.status(400).json({ error: "Invalid dataAssetType" });
        }

        const validStatuses = ["VERIFIED IRRECOVERABLE", "PENDING VERIFICATION"];
        if (body.verificationStatus && !validStatuses.includes(body.verificationStatus)) {
          return res.status(400).json({ error: "Invalid verificationStatus" });
        }

        logger.info(
          `[ErasureCertificate] Generating certificate HG-REMEDIATE-${body.certificateId} for tenant ${body.orgProfileId} by ${isDemoMode ? "demo-user" : userId}`,
        );

        const pdfBuffer = await generateErasureCertificatePDF(body);

        res.set({
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="HG-REMEDIATE-${body.certificateId}.pdf"`,
          "Content-Length": pdfBuffer.length.toString(),
        });

        res.send(pdfBuffer);
      } catch (error: any) {
        logger.error("[ErasureCertificate] Generate error:", error.message);
        res.status(500).json({ error: "Failed to generate erasure certificate" });
      }
    }),
  );

  app.post(
    "/api/erasure-certificates/generate-from-shredding",
    isAuthenticated as RequestHandler,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = req.headers["x-replit-user-id"] as string;
        const sessionOrgId = (req as any).user?.orgProfileId;
        const isDemoMode = process.env.DEMO_MODE === "true";

        if (!userId && !isDemoMode) {
          return res.status(401).json({ error: "Authentication required" });
        }

        const {
          proofBundle,
          tenantName,
          departmentId,
          orgProfileId: clientOrgId,
        } = req.body as {
          proofBundle: DestructionProofBundle;
          tenantName: string;
          departmentId: string;
          orgProfileId: string;
        };

        if (!proofBundle || !tenantName) {
          return res.status(400).json({
            error: "Missing required fields: proofBundle, tenantName",
          });
        }

        const orgProfileId = sessionOrgId || clientOrgId;
        if (!orgProfileId && !isDemoMode) {
          return res
            .status(403)
            .json({ error: "Tenant isolation: could not resolve organization context" });
        }

        const certificateId = nanoid(12);

        const certificateData: ErasureCertificateData = {
          certificateId,
          tenantName,
          departmentId: departmentId || "DEFAULT",
          dataAsset: proofBundle.hsmDeletionReceipt.keyId,
          dataAssetType: "ledger_address",
          encryptionStandard: `${proofBundle.preDestructionSnapshot.dekFingerprint} (AES-256-GCM)`,
          isolationLevel: proofBundle.hsmDeletionReceipt.hsmLevel,
          action: `CRYPTO_SHRED via ${proofBundle.hsmDeletionReceipt.deletionMethod}`,
          timestamp:
            proofBundle.timestamp instanceof Date
              ? proofBundle.timestamp.toISOString()
              : String(proofBundle.timestamp),
          triggeringAgent: `HSM/${proofBundle.hsmDeletionReceipt.kmsProvider}`,
          orchestration: `Merkle Root: ${proofBundle.merkleProof.root.slice(0, 16)}...`,
          verificationStatus:
            proofBundle.postDestructionTest.decryptionAttemptResult === "failure"
              ? "VERIFIED IRRECOVERABLE"
              : "PENDING VERIFICATION",
          verificationMethod: `Post-destruction decryption test (${proofBundle.postDestructionTest.errorCode})`,
          proofHash: proofBundle.certificateHash,
          orgProfileId: orgProfileId || (isDemoMode ? "demo" : undefined),
          classificationLevel: "restricted",
        };

        logger.info(
          `[ErasureCertificate] Generating from shredding proof HG-REMEDIATE-${certificateId} for tenant ${orgProfileId}`,
        );

        const pdfBuffer = await generateErasureCertificatePDF(certificateData);

        res.set({
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="HG-REMEDIATE-${certificateId}.pdf"`,
          "Content-Length": pdfBuffer.length.toString(),
        });

        res.send(pdfBuffer);
      } catch (error: any) {
        logger.error("[ErasureCertificate] Generate from shredding error:", error.message);
        res
          .status(500)
          .json({ error: "Failed to generate erasure certificate from shredding proof" });
      }
    }),
  );

  app.post(
    "/api/dpia/generate-template",
    isAuthenticated as RequestHandler,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = req.headers["x-replit-user-id"] as string;
        const sessionOrgId = (req as any).user?.orgProfileId;
        const isDemoMode = process.env.DEMO_MODE === "true";

        if (!userId && !isDemoMode) {
          return res.status(401).json({ error: "Authentication required" });
        }

        const {
          orgName,
          projectName,
          preparedBy,
          dpiaDate,
          orgProfileId: clientOrgId,
        } = req.body as {
          orgName: string;
          projectName: string;
          preparedBy?: string;
          dpiaDate?: string;
          orgProfileId?: string;
        };

        if (!orgName || !projectName) {
          return res.status(400).json({
            error: "Missing required fields: orgName, projectName",
          });
        }

        const resolvedOrgProfileId = sessionOrgId || clientOrgId;
        if (!resolvedOrgProfileId && !isDemoMode) {
          return res
            .status(403)
            .json({ error: "Tenant isolation: could not resolve organization context" });
        }

        const dpiaData: DPIATemplateData = {
          orgName,
          projectName,
          preparedBy: preparedBy || "DPO",
          dpiaDate: dpiaDate || new Date().toISOString().split("T")[0],
          orgProfileId: resolvedOrgProfileId || (isDemoMode ? "demo" : undefined),
          classificationLevel: "confidential",
        };

        logger.info(
          `[DPIA] Generating DPIA template for org "${orgName}" project "${projectName}" by ${isDemoMode ? "demo-user" : userId}`,
        );

        const pdfBuffer = await generateDPIATemplatePDF(dpiaData);

        const safeOrgName = orgName.replace(/[^a-zA-Z0-9_-]/g, "_");
        res.set({
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="DPIA-${safeOrgName}-${dpiaData.dpiaDate}.pdf"`,
          "Content-Length": pdfBuffer.length.toString(),
        });

        res.send(pdfBuffer);
      } catch (error: any) {
        logger.error("[DPIA] Generate template error:", error.message);
        res.status(500).json({ error: "Failed to generate DPIA template" });
      }
    }),
  );

  app.get(
    "/api/erasure-certificates/preview/:certificateId",
    isAuthenticated as RequestHandler,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { certificateId } = req.params;
        const sessionOrgId = (req as any).user?.orgProfileId;
        const isDemoMode = process.env.DEMO_MODE === "true";
        const orgProfileId =
          sessionOrgId || (isDemoMode ? (req.query.orgProfileId as string) || "demo" : undefined);

        if (!orgProfileId) {
          return res
            .status(403)
            .json({ error: "Tenant isolation: could not resolve organization context" });
        }

        if (!certificateId) {
          return res.status(400).json({ error: "certificateId is required" });
        }

        logger.info(
          `[ErasureCertificate] Preview requested for HG-REMEDIATE-${certificateId} by tenant ${orgProfileId}`,
        );

        const preview = {
          certificateId: `HG-REMEDIATE-${certificateId}`,
          title: "CERTIFICATE OF FUNCTIONAL ERASURE",
          subtitle: "Issued in accordance with NIST 800-88r2 and GDPR Article 17",
          sections: {
            subject: {
              title: "SECTION A: THE SUBJECT",
              fields: [
                "Tenant ID",
                "Data Asset",
                "Original Encryption Standard",
                "Isolation Level",
              ],
            },
            execution: {
              title: "SECTION B: THE EXECUTION",
              fields: ["Action", "Timestamp (UTC)", "Triggering Agent", "Orchestration"],
            },
            proof: {
              title: "SECTION C: THE PROOF",
              fields: ["Verification Status", "Method", "Mathematical Proof (SHA-256)"],
            },
          },
          legalDisclaimer:
            "This document certifies that the cryptographic keys required to decrypt the associated record have been permanently destroyed. The data remains on the ledger in a state of mathematical entropy, rendering it 'Beyond Use' as per EDPB guidelines.",
          stamp: {
            text: "NON-HUMAN VERIFIED",
            subtext: "CRYPTOGRAPHIC TRUTH",
            issuer: "HALOGATE",
          },
          generatedAt: new Date().toISOString(),
          orgProfileId,
        };

        res.json(preview);
      } catch (error: any) {
        logger.error("[ErasureCertificate] Preview error:", error.message);
        res.status(500).json({ error: "Failed to generate certificate preview" });
      }
    }),
  );
}
