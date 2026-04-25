import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, desc, count, sql, and, inArray } from "drizzle-orm";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { merkleTrees, merkleProofs, anchoringCertificates } from "@shared/schema";
import { evidenceChainEntries } from "@shared/schema-audit-phase4";
import { merkleTreeService } from "../services/merkleTreeService";
import crypto from "crypto";
import { ethers } from "ethers";
import { asyncHandler } from "../asyncHandler";

// ── EVM Anchoring config ──────────────────────────────────────────────────────
// Set these env vars to enable real on-chain anchoring:
//   ETH_ANCHOR_PRIVATE_KEY  - hex private key (no 0x prefix)
//   ETH_ANCHOR_RPC_URL      - JSON-RPC endpoint (e.g. Alchemy/Infura Sepolia or Amoy URL)
//   ETH_ANCHOR_NETWORK      - 'mainnet' | 'sepolia' | 'polygon' | 'amoy' (default: sepolia)
//
// Note: for Polygon testnet use 'amoy' — Mumbai was deprecated in 2024.
function isEvmConfigured(): boolean {
  return !!(process.env.ETH_ANCHOR_PRIVATE_KEY && process.env.ETH_ANCHOR_RPC_URL);
}

function getEvmExplorerBase(): string {
  const net = process.env.ETH_ANCHOR_NETWORK || "sepolia";
  const bases: Record<string, string> = {
    mainnet: "https://etherscan.io/tx/",
    sepolia: "https://sepolia.etherscan.io/tx/",
    polygon: "https://polygonscan.com/tx/",
    amoy: "https://amoy.polygonscan.com/tx/",
  };
  return bases[net] || bases["sepolia"];
}

/**
 * Anchor a Merkle root on EVM by sending a transaction whose calldata encodes
 * the root. Returns tx hash, block number, and explorer URL.
 *
 * Falls back to a deterministic simulation when ETH_ANCHOR_PRIVATE_KEY /
 * ETH_ANCHOR_RPC_URL are not configured — the returned object has isSimulated=true.
 */
async function anchorRootOnEvm(merkleRoot: string): Promise<{
  transactionHash: string;
  blockNumber: string;
  explorerUrl: string;
  isSimulated: boolean;
}> {
  if (!isEvmConfigured()) {
    // Simulation mode
    const simTxHash = `0x${crypto.createHash("sha256").update(`evm-sim:${merkleRoot}:${Date.now()}`).digest("hex")}`;
    const simBlock = 6000000 + (parseInt(simTxHash.slice(2, 8), 16) % 1000000);
    return {
      transactionHash: simTxHash,
      blockNumber: String(simBlock),
      explorerUrl: `${getEvmExplorerBase()}${simTxHash}`,
      isSimulated: true,
    };
  }

  const provider = new ethers.JsonRpcProvider(process.env.ETH_ANCHOR_RPC_URL);
  const signer = new ethers.Wallet(
    `0x${process.env.ETH_ANCHOR_PRIVATE_KEY!.replace(/^0x/, "")}`,
    provider,
  );

  // Encode root as calldata prefixed with "HG:" so it's human-readable on-chain
  const calldata = ethers.hexlify(ethers.toUtf8Bytes(`HG:${merkleRoot}`));

  // Send to a deterministic burn address so there is no unintended contract interaction
  const tx = await signer.sendTransaction({
    to: "0x000000000000000000000000000000000000dEaD",
    data: calldata,
    value: 0n,
  });

  const explorerBase = getEvmExplorerBase();

  // Wait up to 90s for confirmation. If it times out the tx is still broadcast —
  // we store blockNumber='pending' and the EVM confirmation poller fills it in.
  let blockNumber: string;
  try {
    const receipt = await tx.wait(1, 90_000);
    if (!receipt) throw new Error("EVM transaction receipt was null");
    blockNumber = String(receipt.blockNumber);
    logger.info(`[EVMAnchor] Confirmed on-chain: ${receipt.hash} block=${receipt.blockNumber}`);
  } catch (err: any) {
    if (
      err.code === "TIMEOUT" ||
      err.message?.includes("timeout") ||
      err.message?.includes("TIMEOUT")
    ) {
      blockNumber = "pending";
      logger.warn(
        `[EVMAnchor] TX broadcast but confirmation timed out — stored as pending: ${tx.hash}`,
      );
    } else {
      throw err;
    }
  }

  return {
    transactionHash: tx.hash,
    blockNumber,
    explorerUrl: `${explorerBase}${tx.hash}`,
    isSimulated: false,
  };
}

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerBlockchainAttestationRoutes(app: Express): void {
  logger.info("[Routes] Registering Blockchain Attestation routes");

  app.get(
    "/api/blockchain/attestation/status",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [treeCount] = await db
          .select({ value: count() })
          .from(merkleTrees)
          .where(eq(merkleTrees.orgId, orgProfileId));
        const [certCount] = await db
          .select({ value: count() })
          .from(anchoringCertificates)
          .where(eq(anchoringCertificates.orgId, orgProfileId));

        // For proofs: get count via related trees to maintain org isolation
        const trees = await db
          .select({ id: merkleTrees.id })
          .from(merkleTrees)
          .where(eq(merkleTrees.orgId, orgProfileId));
        const treeIds = trees.map((t) => t.id);
        let proofCount = 0;
        if (treeIds.length > 0) {
          const [result] = await db
            .select({ value: count() })
            .from(merkleProofs)
            .where(inArray(merkleProofs.treeId, treeIds));
          proofCount = result?.value || 0;
        }

        const latestTree = await db
          .select()
          .from(merkleTrees)
          .where(eq(merkleTrees.orgId, orgProfileId))
          .orderBy(desc(merkleTrees.createdAt))
          .limit(1);

        const latestCert = await db
          .select()
          .from(anchoringCertificates)
          .where(eq(anchoringCertificates.orgId, orgProfileId))
          .orderBy(desc(anchoringCertificates.issuedAt))
          .limit(1);

        apiSuccess(res, {
          pipeline: {
            status: treeCount.value > 0 ? "operational" : "not_initialized",
            merkleTreesCount: treeCount.value,
            merkleProofsCount: proofCount,
            anchoringCertificatesCount: certCount.value,
          },
          latestAttestation: latestTree[0]
            ? {
                treeId: latestTree[0].id,
                merkleRoot: latestTree[0].merkleRoot,
                treeType: latestTree[0].treeType,
                leafCount: latestTree[0].leafCount,
                chain: latestTree[0].chain,
                transactionHash: latestTree[0].transactionHash,
                anchoredAt: latestTree[0].anchoredAt,
              }
            : null,
          latestCertificate: latestCert[0]
            ? {
                certificateId: latestCert[0].certificateId,
                documentHash: latestCert[0].documentHash,
                chain: latestCert[0].chain,
                issuedAt: latestCert[0].issuedAt,
              }
            : null,
        });
      } catch (error) {
        logger.error("Failed to fetch attestation pipeline status", { error });
        apiError(res, 500, "Failed to fetch attestation pipeline status");
      }
    }),
  );

  app.post(
    "/api/blockchain/attestation/verify",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const { evidenceHash, merkleRoot } = req.body;
        if (!evidenceHash || !merkleRoot) {
          return apiError(res, 400, "Both evidenceHash and merkleRoot are required");
        }

        // Verify that the proof belongs to org's trees
        const orgTrees = await db
          .select({ id: merkleTrees.id })
          .from(merkleTrees)
          .where(eq(merkleTrees.orgId, orgProfileId));
        const orgTreeIds = orgTrees.map((t) => t.id);

        if (orgTreeIds.length === 0) {
          return apiSuccess(res, {
            verified: false,
            message: "No Merkle trees found for this organization",
            evidenceHash,
            merkleRoot,
          });
        }

        const proofs = await db
          .select()
          .from(merkleProofs)
          .where(
            and(
              eq(merkleProofs.documentHash, evidenceHash),
              inArray(merkleProofs.treeId, orgTreeIds),
            ),
          );

        if (proofs.length === 0) {
          return apiSuccess(res, {
            verified: false,
            message: "No Merkle proof found for the provided evidence hash in your organization",
            evidenceHash,
            merkleRoot,
          });
        }

        const matchingProof = proofs[0];
        const proofPath = matchingProof.proofPath as Array<{
          hash: string;
          position: "left" | "right";
        }>;
        const isValid = merkleTreeService.verifyProof(evidenceHash, proofPath, merkleRoot);

        const tree = await db
          .select()
          .from(merkleTrees)
          .where(eq(merkleTrees.id, matchingProof.treeId))
          .limit(1);

        apiSuccess(res, {
          verified: isValid,
          evidenceHash,
          merkleRoot,
          proof: {
            proofId: matchingProof.id,
            treeId: matchingProof.treeId,
            leafIndex: matchingProof.leafIndex,
            documentTitle: matchingProof.documentTitle,
            documentType: matchingProof.documentType,
            proofPath,
          },
          tree: tree[0]
            ? {
                treeType: tree[0].treeType,
                chain: tree[0].chain,
                transactionHash: tree[0].transactionHash,
                explorerUrl: tree[0].explorerUrl,
                anchoredAt: tree[0].anchoredAt,
              }
            : null,
        });
      } catch (error) {
        logger.error("Failed to verify attestation proof", { error });
        apiError(res, 500, "Failed to verify attestation proof");
      }
    }),
  );

  app.get(
    "/api/blockchain/attestation/trees",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const trees = await db
          .select()
          .from(merkleTrees)
          .where(eq(merkleTrees.orgId, orgProfileId))
          .orderBy(desc(merkleTrees.createdAt));

        apiSuccess(res, trees);
      } catch (error) {
        logger.error("Failed to fetch Merkle trees", { error });
        apiError(res, 500, "Failed to fetch Merkle trees");
      }
    }),
  );

  app.get(
    "/api/blockchain/attestation/certificates",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const certificates = await db
          .select()
          .from(anchoringCertificates)
          .where(eq(anchoringCertificates.orgId, orgProfileId))
          .orderBy(desc(anchoringCertificates.issuedAt));

        apiSuccess(res, certificates);
      } catch (error) {
        logger.error("Failed to fetch anchoring certificates", { error });
        apiError(res, 500, "Failed to fetch anchoring certificates");
      }
    }),
  );

  app.post(
    "/api/blockchain/attestation/create-tree",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const entries = await db
          .select()
          .from(evidenceChainEntries)
          .where(eq(evidenceChainEntries.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceChainEntries.createdAt))
          .limit(100);

        if (entries.length === 0) {
          return apiError(res, 404, "No evidence chain entries found for this organization");
        }

        const leaves = entries.map((entry) => ({
          hash:
            entry.contentHash ||
            crypto
              .createHash("sha256")
              .update(`${entry.chainId}:${entry.sequenceNumber}`)
              .digest("hex"),
          title: entry.sourceTitle || `Evidence #${entry.sequenceNumber}`,
          type: entry.evidenceType,
        }));

        const leafHashes = leaves.map((l) => l.hash);
        const treeResult = merkleTreeService.buildTree(leaves);

        const chainName = process.env.ETH_ANCHOR_NETWORK || "sepolia";
        const evmResult = await anchorRootOnEvm(treeResult.root);

        const treeId = await merkleTreeService.persistTree({
          orgId: orgProfileId,
          treeType: "evidence_chain",
          merkleRoot: treeResult.root,
          leafCount: leaves.length,
          treeDepth: treeResult.depth,
          hashAlgorithm: "sha256",
          chain: `ethereum-${chainName}`,
          transactionHash: evmResult.transactionHash,
          blockNumber: evmResult.blockNumber,
          explorerUrl: evmResult.explorerUrl,
          anchoredAt: new Date(),
        });

        const proofIds = await merkleTreeService.persistProofs(treeId, leaves, leafHashes);

        const firstCertId = await merkleTreeService.generateCertificate(proofIds[0]);

        apiSuccess(
          res,
          {
            treeId,
            merkleRoot: treeResult.root,
            leafCount: leaves.length,
            treeDepth: treeResult.depth,
            proofsGenerated: proofIds.length,
            certificateId: firstCertId,
            chain: `ethereum-${chainName}`,
            transactionHash: evmResult.transactionHash,
            explorerUrl: evmResult.explorerUrl,
            isSimulated: evmResult.isSimulated,
          },
          201,
        );
      } catch (error) {
        logger.error("Failed to create Merkle tree from evidence", { error });
        apiError(res, 500, "Failed to create Merkle tree from evidence");
      }
    }),
  );
}
