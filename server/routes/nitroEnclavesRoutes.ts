/**
 * AWS Nitro Enclaves API Routes
 *
 * Exposes Nitro Enclaves functionality for secure PII processing.
 * All endpoints require authentication and support multi-tenant isolation.
 */

import { Router, Request, Response } from "express";
import { awsNitroEnclavesService } from "../aws";
import { isAuthenticated } from "./shared/middleware";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";

const router = Router();

// Validation schemas
const createEnclaveSchema = z.object({
  cpuCount: z.number().min(2).max(16).optional(),
  memoryMiB: z.number().min(256).max(4096).optional(),
  attestationMode: z.enum(["PRODUCTION", "DEBUG"]).optional(),
});

const processSecurePIISchema = z.object({
  enclaveId: z.string(),
  encryptedData: z.string(),
  dataType: z.enum([
    "SSN",
    "PASSPORT",
    "CREDIT_CARD",
    "BANK_ACCOUNT",
    "HEALTH_RECORD",
    "BIOMETRIC",
    "WALLET_ADDRESS",
    "KYC_DATA",
  ]),
  operation: z.enum(["TOKENIZE", "HASH", "ENCRYPT", "DECRYPT", "VALIDATE", "REDACT"]),
  kmsKeyId: z.string().optional(),
});

const deriveKeySchema = z.object({
  enclaveId: z.string(),
  keyMaterial: z.string(),
  algorithm: z.enum(["AES-256-GCM", "AES-256-CBC", "ChaCha20-Poly1305"]).optional(),
});

/**
 * GET /api/nitro-enclaves/health
 * Check Nitro Enclaves service health
 */
router.get(
  "/health",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const health = await awsNitroEnclavesService.healthCheck();
      res.json({
        success: true,
        data: health,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Health check failed",
      });
    }
  }),
);

/**
 * POST /api/nitro-enclaves/enclaves
 * Create a new Nitro Enclave
 * SECURITY: Associates enclave with authenticated tenant
 */
router.post("/enclaves", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const validatedData = createEnclaveSchema.parse(req.body);
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const enclave = await awsNitroEnclavesService.createEnclave({
      ...validatedData,
      tenantId,
    });

    res.status(201).json({
      success: true,
      data: enclave,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: error.errors,
      });
    }
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to create enclave",
    });
  }
});

/**
 * GET /api/nitro-enclaves/enclaves
 * List all active enclaves for the authenticated tenant
 * SECURITY: Only returns enclaves owned by the tenant
 */
router.get("/enclaves", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const status = req.query.status as string | undefined;
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const enclaves = await awsNitroEnclavesService.listEnclaves({
      status: status as any,
      tenantId,
    });

    res.json({
      success: true,
      data: enclaves,
      count: enclaves.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to list enclaves",
    });
  }
});

/**
 * GET /api/nitro-enclaves/enclaves/:enclaveId
 * Get enclave details
 * SECURITY: Validates tenant ownership before returning enclave
 */
router.get("/enclaves/:enclaveId", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { enclaveId } = req.params;
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const enclave = await awsNitroEnclavesService.describeEnclave(tenantId, enclaveId);

    if (!enclave) {
      return res.status(404).json({
        success: false,
        error: "Enclave not found or access denied",
      });
    }

    res.json({
      success: true,
      data: enclave,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to get enclave",
    });
  }
});

/**
 * DELETE /api/nitro-enclaves/enclaves/:enclaveId
 * Terminate an enclave
 * SECURITY: Validates tenant ownership before terminating
 */
router.delete("/enclaves/:enclaveId", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { enclaveId } = req.params;
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const success = await awsNitroEnclavesService.terminateEnclave(tenantId, enclaveId);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: "Enclave not found or access denied",
      });
    }

    res.json({
      success: true,
      message: "Enclave terminated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to terminate enclave",
    });
  }
});

/**
 * POST /api/nitro-enclaves/process-pii
 * Process PII data within secure enclave
 * SECURITY: Validates tenant ownership of enclave before processing
 */
router.post("/process-pii", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const validatedData = processSecurePIISchema.parse(req.body);
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const result = await awsNitroEnclavesService.processSecurePII({
      ...validatedData,
      tenantId,
    });

    if (result.status === "FAILED") {
      return res.status(400).json({
        success: false,
        error: result.error,
        requestId: result.requestId,
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: error.errors,
      });
    }
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "PII processing failed",
    });
  }
});

/**
 * GET /api/nitro-enclaves/enclaves/:enclaveId/attestation
 * Get attestation document for an enclave
 * SECURITY: Validates tenant ownership before returning attestation
 */
router.get(
  "/enclaves/:enclaveId/attestation",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      const { enclaveId } = req.params;
      const tenantId = (req as any).user?.orgProfileId;

      // SECURITY: Deny by default - tenantId is mandatory
      if (!tenantId) {
        return res.status(403).json({
          success: false,
          error: "Access denied: tenant context required",
        });
      }

      const attestation = await awsNitroEnclavesService.getAttestationDocument(tenantId, enclaveId);

      if (!attestation) {
        return res.status(404).json({
          success: false,
          error: "Attestation not available or access denied",
        });
      }

      res.json({
        success: true,
        data: attestation,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to get attestation",
      });
    }
  },
);

/**
 * POST /api/nitro-enclaves/derive-key
 * Derive secure encryption key bound to enclave attestation
 * SECURITY: Validates tenant ownership before deriving key
 */
router.post("/derive-key", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const validatedData = deriveKeySchema.parse(req.body);
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const derivedKey = await awsNitroEnclavesService.deriveSecureKey(
      tenantId,
      validatedData.enclaveId,
      validatedData.keyMaterial,
      validatedData.algorithm,
    );

    if (!derivedKey) {
      return res.status(400).json({
        success: false,
        error: "Key derivation failed - enclave not available or access denied",
      });
    }

    res.json({
      success: true,
      data: derivedKey,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: error.errors,
      });
    }
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Key derivation failed",
    });
  }
});

/**
 * GET /api/nitro-enclaves/enclaves/:enclaveId/metrics
 * Get enclave performance metrics
 * SECURITY: Validates tenant ownership before returning metrics
 */
router.get("/enclaves/:enclaveId/metrics", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { enclaveId } = req.params;
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const metrics = await awsNitroEnclavesService.getEnclaveMetrics(tenantId, enclaveId);

    if (!metrics) {
      return res.status(404).json({
        success: false,
        error: "Metrics not available or access denied",
      });
    }

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to get metrics",
    });
  }
});

/**
 * GET /api/nitro-enclaves/audit-log
 * Get audit log for enclave operations
 * SECURITY: Filters audit log by tenant to ensure isolation
 */
router.get("/audit-log", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { enclaveId, operation, startDate, endDate, limit } = req.query;
    const tenantId = (req as any).user?.orgProfileId;

    // SECURITY: Deny by default - tenantId is mandatory
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: "Access denied: tenant context required",
      });
    }

    const auditLog = awsNitroEnclavesService.getAuditLog({
      enclaveId: enclaveId as string,
      operation: operation as string,
      tenantId,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      limit: limit ? parseInt(limit as string) : 100,
    });

    res.json({
      success: true,
      data: auditLog,
      count: auditLog.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to get audit log",
    });
  }
});

export default router;
