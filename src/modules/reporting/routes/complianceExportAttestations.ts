import { Router } from "express";
import { storage } from '../../../../server/storage';
import { z } from "zod";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { auditLog } from '../../../../server/middleware/security";
import { logger } from "../logger";

const router = Router();

const exportAttestationSchema = z.object({
  assessmentType: z.string(),
  assessmentId: z.string(),
  tier: z.enum(["A", "A+", "B", "C"]),
  legalCounselName: z.string().min(1),
  legalCounselEmail: z.string().email(),
  legalCounselRole: z.string().min(1),
  disclaimerVersion: z.string(),
  fullDisclaimerText: z.string(),
  attestationStatement: z.string(),
});

router.post("/export-attestation", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Organization context required" });
    }

    const validatedData = exportAttestationSchema.parse(req.body);

    const attestation = await storage.createExportAttestation({
      ...validatedData,
      orgProfileId,
      userId: (req.user as any)?.claims?.sub || null,
      ipAddress: req.ip || req.headers["x-forwarded-for"]?.toString().split(",")[0] || null,
      documentHash: null, // To be filled if document generation happens in same flow or via update
      storagePath: null,
    });

    // Audit log the attestation
    await auditLog(
      req,
      "export_attestation",
      "compliance",
      attestation.id,
      validatedData.assessmentType,
      {
        assessmentId: validatedData.assessmentId,
        counselName: validatedData.legalCounselName,
        tier: validatedData.tier,
      },
    );

    res.status(201).json(attestation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    logger.error("Error creating export attestation:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/export-attestation/:type/:id", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Organization context required" });
    }

    const { type, id } = req.params;
    const attestations = await storage.getExportAttestations(orgProfileId, type, id);

    res.json(attestations);
  } catch (error) {
    logger.error("Error fetching export attestations:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
