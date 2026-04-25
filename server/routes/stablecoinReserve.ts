import type { Express, Request, Response } from "express";
import { stablecoinReserveService } from "../services/stablecoinReserveService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerStablecoinReserveRoutes(app: Express): void {
  // POST /api/demos/stablecoin/session - Create reserve attestation session
  app.post(
    "/api/demos/stablecoin/session",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { stablecoinName, stablecoinSymbol, tokenType, totalSupply, issuer } = req.body;

        if (!stablecoinName || !stablecoinSymbol || !totalSupply) {
          return res
            .status(400)
            .json({
              error: "Missing required fields: stablecoinName, stablecoinSymbol, totalSupply",
            });
        }

        const session = await stablecoinReserveService.createSession({
          stablecoinName,
          stablecoinSymbol,
          tokenType: tokenType || "EMT",
          totalSupply: parseFloat(totalSupply),
          issuer,
        });

        res.json({
          success: true,
          session,
          message: `Session created for ${stablecoinSymbol}`,
        });
      } catch (error) {
        logger.error("Error creating stablecoin session:", error);
        res.status(500).json({ error: "Failed to create session" });
      }
    }),
  );

  // POST /api/demos/stablecoin/reserve-snapshot - Capture current reserves
  app.post(
    "/api/demos/stablecoin/reserve-snapshot",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "Missing sessionId" });
        }

        const snapshot = await stablecoinReserveService.captureReserveSnapshot(sessionId);

        res.json({
          success: true,
          snapshot,
          message: `Reserve snapshot captured with ${snapshot.assets.length} assets`,
        });
      } catch (error: any) {
        logger.error("Error capturing reserve snapshot:", error);
        res.status(500).json({ error: error.message || "Failed to capture snapshot" });
      }
    }),
  );

  // POST /api/demos/stablecoin/generate-merkle-tree - Build Merkle tree from reserves
  app.post(
    "/api/demos/stablecoin/generate-merkle-tree",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "Missing sessionId" });
        }

        const merkleTree = await stablecoinReserveService.generateMerkleTree(sessionId);

        res.json({
          success: true,
          merkleTree,
          message: `Merkle tree generated with ${merkleTree.totalNodes} nodes`,
        });
      } catch (error: any) {
        logger.error("Error generating Merkle tree:", error);
        res.status(500).json({ error: error.message || "Failed to generate Merkle tree" });
      }
    }),
  );

  // POST /api/demos/stablecoin/publish-hash - Simulate on-chain hash publishing
  app.post(
    "/api/demos/stablecoin/publish-hash",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "Missing sessionId" });
        }

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1500));

        const publication = await stablecoinReserveService.publishOnChain(sessionId);

        res.json({
          success: true,
          publication,
          message: "Attestation hash published on-chain (simulated)",
        });
      } catch (error: any) {
        logger.error("Error publishing hash:", error);
        res.status(500).json({ error: error.message || "Failed to publish hash" });
      }
    }),
  );

  // POST /api/demos/stablecoin/auditor-sign - Simulate third-party auditor signature
  app.post(
    "/api/demos/stablecoin/auditor-sign",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, auditorName } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "Missing sessionId" });
        }

        const signature = await stablecoinReserveService.signWithAuditor(sessionId, auditorName);

        res.json({
          success: true,
          signature,
          message: `Attestation signed by ${signature.auditorName} from ${signature.firmName}`,
        });
      } catch (error: any) {
        logger.error("Error signing with auditor:", error);
        res.status(500).json({ error: error.message || "Failed to sign attestation" });
      }
    }),
  );

  // GET /api/demos/stablecoin/attestation/:sessionId - Get full attestation report
  app.get(
    "/api/demos/stablecoin/attestation/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;

        if (!sessionId) {
          return res.status(400).json({ error: "Missing sessionId" });
        }

        const report = await stablecoinReserveService.getAttestationReport(sessionId);

        res.json({
          success: true,
          report,
          message: "Full attestation report generated",
        });
      } catch (error: any) {
        logger.error("Error getting attestation report:", error);
        res.status(500).json({ error: error.message || "Failed to get attestation report" });
      }
    }),
  );

  // GET /api/demos/stablecoin/merkle-proof/:sessionId - Get user-specific Merkle proof
  app.get(
    "/api/demos/stablecoin/merkle-proof/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const assetIndex = parseInt(req.query.assetIndex as string) || 0;

        if (!sessionId) {
          return res.status(400).json({ error: "Missing sessionId" });
        }

        const proof = await stablecoinReserveService.getMerkleProof(sessionId, assetIndex);

        res.json({
          success: true,
          proof,
          message: `Merkle proof generated for asset at index ${assetIndex}`,
        });
      } catch (error: any) {
        logger.error("Error getting Merkle proof:", error);
        res.status(500).json({ error: error.message || "Failed to get Merkle proof" });
      }
    }),
  );

  // POST /api/demos/stablecoin/verify-proof - Verify a Merkle proof
  app.post(
    "/api/demos/stablecoin/verify-proof",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { proof } = req.body;

        if (!proof) {
          return res.status(400).json({ error: "Missing proof" });
        }

        const verified = stablecoinReserveService.verifyMerkleProof(proof);

        res.json({
          success: true,
          verified,
          message: verified ? "Proof verification successful" : "Proof verification failed",
        });
      } catch (error: any) {
        logger.error("Error verifying proof:", error);
        res.status(500).json({ error: error.message || "Failed to verify proof" });
      }
    }),
  );
}
