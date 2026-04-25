import express, { Request, Response } from "express";
import { zkProofService } from "../services/zkProofService";
import { z } from "zod";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

const proofRequestSchema = z.object({
  proofType: z.enum([
    "compliance_attestation",
    "balance_proof",
    "transaction_proof",
    "identity_proof",
    "kyc_proof",
    "data_residency",
    "control_implementation",
    "audit_trail",
  ]),
  requestData: z.record(z.unknown()),
});

const complianceProofSchema = z.object({
  controlId: z.string().min(1),
  evidenceHash: z.string().min(1),
});

const balanceProofSchema = z.object({
  walletAddress: z.string().min(1),
  threshold: z.string().min(1),
});

router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId ? String(user.orgId) : undefined;

      logger.info("[ZKProofRoutes] Fetching all proofs");
      const proofs = await zkProofService.getAllProofs(orgId);

      res.json({
        proofs: proofs.map((p) => ({
          id: p.id,
          proofType: p.proofType,
          circuitId: p.circuitId,
          publicInputs: p.publicInputs,
          verificationStatus: p.verificationStatus,
          createdAt: p.createdAt,
          verifiedAt: p.verifiedAt,
          expiresAt: p.expiresAt,
        })),
        count: proofs.length,
      });
    } catch (error) {
      logger.error("[ZKProofRoutes] Error fetching proofs:", error);
      res.status(500).json({ error: "Failed to fetch proofs" });
    }
  }),
);

router.get(
  "/circuits",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info("[ZKProofRoutes] Fetching available circuits");
      const circuits = await zkProofService.getAvailableCircuits();

      res.json({
        circuits,
        count: circuits.length,
      });
    } catch (error) {
      logger.error("[ZKProofRoutes] Error fetching circuits:", error);
      res.status(500).json({ error: "Failed to fetch circuits" });
    }
  }),
);

router.post(
  "/request",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.id || "anonymous";
      const orgId = user?.orgId ? String(user.orgId) : undefined;

      const validation = proofRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validation.error.errors,
        });
      }

      const { proofType, requestData } = validation.data;

      logger.info(`[ZKProofRoutes] Creating proof request: ${proofType} from user ${userId}`);

      const request = await zkProofService.createProofRequest(
        userId,
        proofType,
        requestData,
        orgId,
      );

      const result = await zkProofService.processProofRequest(request.id);

      if (result.success) {
        res.status(201).json({
          success: true,
          requestId: request.id,
          proofId: result.proofId,
          publicInputs: result.publicInputs,
          message: "Proof generated successfully",
        });
      } else {
        res.status(400).json({
          success: false,
          requestId: request.id,
          error: result.error,
        });
      }
    } catch (error) {
      logger.error("[ZKProofRoutes] Error creating proof request:", error);
      res.status(500).json({ error: "Failed to create proof request" });
    }
  }),
);

router.post(
  "/compliance",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId ? String(user.orgId) : undefined;

      const validation = complianceProofSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validation.error.errors,
        });
      }

      const { controlId, evidenceHash } = validation.data;

      logger.info(`[ZKProofRoutes] Generating compliance proof for control ${controlId}`);

      const result = await zkProofService.generateComplianceProof({
        controlId,
        evidenceHash,
        orgId,
      });

      if (result.success) {
        res.status(201).json({
          success: true,
          proofId: result.proofId,
          publicInputs: result.publicInputs,
          message: "Compliance proof generated successfully",
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      logger.error("[ZKProofRoutes] Error generating compliance proof:", error);
      res.status(500).json({ error: "Failed to generate compliance proof" });
    }
  }),
);

router.post(
  "/balance",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId ? String(user.orgId) : undefined;

      const validation = balanceProofSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validation.error.errors,
        });
      }

      const { walletAddress, threshold } = validation.data;

      logger.info(
        `[ZKProofRoutes] Generating balance proof for wallet ${walletAddress.slice(0, 10)}...`,
      );

      const result = await zkProofService.generateBalanceProof({
        walletAddress,
        threshold,
        orgId,
      });

      if (result.success) {
        res.status(201).json({
          success: true,
          proofId: result.proofId,
          publicInputs: result.publicInputs,
          message: "Balance proof generated successfully",
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      logger.error("[ZKProofRoutes] Error generating balance proof:", error);
      res.status(500).json({ error: "Failed to generate balance proof" });
    }
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      logger.info(`[ZKProofRoutes] Fetching proof ${id}`);

      const proof = await zkProofService.getProofStatus(id);

      if (!proof) {
        return res.status(404).json({ error: "Proof not found" });
      }

      res.json({
        proof: {
          id: proof.id,
          proofType: proof.proofType,
          circuitId: proof.circuitId,
          publicInputs: proof.publicInputs,
          verificationStatus: proof.verificationStatus,
          verificationResult: proof.verificationResult,
          expiresAt: proof.expiresAt,
          createdAt: proof.createdAt,
          verifiedAt: proof.verifiedAt,
        },
      });
    } catch (error) {
      logger.error("[ZKProofRoutes] Error fetching proof:", error);
      res.status(500).json({ error: "Failed to fetch proof" });
    }
  }),
);

router.post(
  "/:id/verify",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      logger.info(`[ZKProofRoutes] Verifying proof ${id}`);

      const result = await zkProofService.verifyProof(id);

      res.json({
        proofId: result.proofId,
        isValid: result.isValid,
        verifiedAt: result.verifiedAt,
        notes: result.notes,
      });
    } catch (error) {
      logger.error("[ZKProofRoutes] Error verifying proof:", error);
      res.status(500).json({ error: "Failed to verify proof" });
    }
  }),
);

router.get(
  "/request/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      logger.info(`[ZKProofRoutes] Fetching proof request ${id}`);

      const request = await zkProofService.getProofRequest(id);

      if (!request) {
        return res.status(404).json({ error: "Proof request not found" });
      }

      res.json({ request });
    } catch (error) {
      logger.error("[ZKProofRoutes] Error fetching proof request:", error);
      res.status(500).json({ error: "Failed to fetch proof request" });
    }
  }),
);

export default router;
