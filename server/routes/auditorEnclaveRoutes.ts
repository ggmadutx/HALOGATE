import { Router } from "express";
import { auditEnclaveService } from "../services/auditEnclaveService";
import { logger } from "../logger";
import { z } from "zod";
import { validateBody } from "./shared/middleware";

const router = Router();

// Schema for passport verification
const verifyPassportSchema = z.object({
  token: z.string().min(1, "Passport token is required"),
});

/**
 * POST /api/audit-enclaves/verify
 * Validates a Sovereign Passport token and returns session metadata.
 * This is the entry point for third-party auditors.
 */
router.post("/verify", validateBody(verifyPassportSchema), async (req, res) => {
  try {
    const { token } = req.body;
    const result = await auditEnclaveService.verifyAndRecordAccess(token);

    if (!result.valid) {
      return res.status(401).json({ 
        message: "Invalid or expired Sovereign Passport token",
        reason: result.reason 
      });
    }

    // Set a session cookie or return a JWT for the enclave session
    // For now, we'll return the metadata which the client can use to scope requests
    res.json({
      success: true,
      orgProfileId: result.orgProfileId,
      auditorName: result.auditorName,
      sessionToken: token, // Using the passport token as the session identifier
    });
  } catch (error) {
    logger.error("[Auditor Enclave] Verification failed:", error);
    res.status(500).json({ message: "Internal server error during verification" });
  }
});

/**
 * GET /api/audit-enclaves/status
 * Returns the current auditor status based on the session token.
 */
router.get("/status", async (req, res) => {
  const token = req.headers["x-sovereign-passport"] as string;

  if (!token) {
    return res.status(401).json({ message: "Sovereign Passport token missing" });
  }

  try {
    const result = await auditEnclaveService.verifyAndRecordAccess(token);
    if (!result.valid) {
      return res.status(401).json({ message: "Invalid session" });
    }

    res.json({
      valid: true,
      auditorName: result.auditorName,
      orgProfileId: result.orgProfileId,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * GET /api/audit-enclaves/certificate
 * Generates and downloads the Affirmation Certificate for the current session.
 */
router.get("/certificate", async (req, res) => {
  const token = req.headers["x-sovereign-passport"] as string;

  if (!token) {
    return res.status(401).json({ message: "Sovereign Passport token missing" });
  }

  try {
    const pdfBuffer = await auditEnclaveService.generateAffirmationCertificate(token);
    
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Sovereign_Affirmation_${Date.now()}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    logger.error("[Auditor Enclave] Certificate generation failed:", error);
    res.status(500).json({ message: "Failed to generate certificate" });
  }
});

export default router;
