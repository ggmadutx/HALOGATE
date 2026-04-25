import crypto from "crypto";
import { db } from "../db";
import { evidenceItems, chainEvidence as chainEvidenceTable } from "@shared/schema";
import { eq, and, desc, isNull, sql } from "drizzle-orm";
import { testnetAnchorService } from "./testnetAnchor";
import { logger } from "../logger";

interface AttestationResult {
  success: boolean;
  txHash?: string;
  explorerUrl?: string;
  network?: string;
  contentHash: string;
  blockNumber?: number;
  error?: string;
}

interface VerificationResult {
  verified: boolean;
  currentHash: string;
  storedHash: string | null;
  match: boolean;
  attestationStatus: string;
  explorerUrl?: string | null;
  attestedAt?: string | null;
  network?: string | null;
  txHash?: string | null;
}

interface BatchResult {
  success: boolean;
  txHash?: string;
  merkleRoot: string;
  count: number;
  network?: string;
  explorerUrl?: string;
  error?: string;
}

interface AttestationStats {
  total: number;
  unattested: number;
  pending: number;
  anchored: number;
  failed: number;
  lastAttestationAt: Date | null;
}

interface IntegrityManifest {
  generatedAt: string;
  orgProfileId: string;
  evidenceCount: number;
  items: Array<{
    id: string;
    title: string;
    documentType: string;
    contentHash: string | null;
    attestationStatus: string | null;
    attestedAt: Date | null;
    txHash: string | null;
    network: string | null;
    explorerUrl: string | null;
    merkleRoot: string | null;
    previousHash: string | null;
  }>;
  merkleRoot?: string;
  merkleProofs?: Record<string, string[]>;
  chainReferences: Array<{
    evidenceId: string;
    chainEvidenceId: string | null;
    dataHash: string;
  }>;
}

class EvidenceIntegrityService {
  computeContentHash(evidenceData: {
    title?: string | null;
    description?: string | null;
    documentType?: string | null;
    fileName?: string | null;
    fileUrl?: string | null;
    tags?: string[] | null;
    status?: string | null;
  }): string {
    const canonical = JSON.stringify({
      description: evidenceData.description || "",
      documentType: evidenceData.documentType || "",
      fileName: evidenceData.fileName || "",
      fileUrl: evidenceData.fileUrl || "",
      status: evidenceData.status || "",
      tags: (evidenceData.tags || []).slice().sort(),
      title: evidenceData.title || "",
    });
    return crypto.createHash("sha256").update(canonical).digest("hex");
  }

  async attestEvidence(
    evidenceId: string,
    orgProfileId: string,
    network: string = "ethereum-sepolia",
  ): Promise<AttestationResult> {
    try {
      const [evidence] = await db
        .select()
        .from(evidenceItems)
        .where(and(eq(evidenceItems.id, evidenceId), eq(evidenceItems.orgProfileId, orgProfileId)));

      if (!evidence) {
        return { success: false, contentHash: "", error: "Evidence item not found" };
      }

      const contentHash = this.computeContentHash({
        title: evidence.title,
        description: evidence.description,
        documentType: evidence.documentType,
        fileName: evidence.fileName,
        fileUrl: evidence.fileUrl,
        tags: evidence.tags,
        status: evidence.status,
      });

      const [previousEvidence] = await db
        .select({ contentHash: evidenceItems.contentHash })
        .from(evidenceItems)
        .where(
          and(
            eq(evidenceItems.orgProfileId, orgProfileId),
            eq(evidenceItems.attestationStatus, "anchored"),
          ),
        )
        .orderBy(desc(evidenceItems.attestedAt))
        .limit(1);

      const previousHash = previousEvidence?.contentHash || null;

      await db
        .update(evidenceItems)
        .set({
          contentHash,
          previousHash,
          attestationStatus: "pending",
          updatedAt: new Date(),
        })
        .where(and(eq(evidenceItems.id, evidenceId), eq(evidenceItems.orgProfileId, orgProfileId)));

      const anchorResult = await testnetAnchorService.anchorEvidence(
        "audit_trail",
        {
          type: "evidence_attestation",
          dataHash: contentHash,
          timestamp: Date.now(),
          evidenceId,
          orgProfileId,
          previousHash,
        },
        network as any,
      );

      if (!anchorResult) {
        await db
          .update(evidenceItems)
          .set({ attestationStatus: "failed", updatedAt: new Date() })
          .where(
            and(eq(evidenceItems.id, evidenceId), eq(evidenceItems.orgProfileId, orgProfileId)),
          );

        logger.warn("[EvidenceIntegrity] Anchoring failed, contentHash preserved", { evidenceId });
        return { success: false, contentHash, error: "Anchoring transaction failed" };
      }

      await db
        .update(evidenceItems)
        .set({
          contentHash,
          attestationStatus: "anchored",
          attestedAt: new Date(),
          attestationTxHash: anchorResult.txHash,
          attestationNetwork: anchorResult.network,
          attestationExplorerUrl: anchorResult.explorerUrl,
          updatedAt: new Date(),
        })
        .where(and(eq(evidenceItems.id, evidenceId), eq(evidenceItems.orgProfileId, orgProfileId)));

      try {
        await db.insert(chainEvidenceTable).values({
          orgProfileId,
          network: anchorResult.network as any,
          evidenceType: "transaction",
          dataHash: contentHash,
          blockNumber: anchorResult.blockNumber,
          blockHash: anchorResult.blockHash,
          txHash: anchorResult.txHash,
          complianceUse: ["evidence_attestation"],
          rawPayload: {
            evidenceId,
            explorerUrl: anchorResult.explorerUrl,
            previousHash,
            gasUsed: anchorResult.gasUsed,
          },
          isVerified: anchorResult.status === "confirmed",
        });
      } catch (dbErr: any) {
        logger.warn("[EvidenceIntegrity] Failed to store chain evidence record", {
          error: dbErr.message,
        });
      }

      logger.info("[EvidenceIntegrity] Evidence attested successfully", {
        evidenceId,
        txHash: anchorResult.txHash,
        network: anchorResult.network,
      });

      return {
        success: true,
        txHash: anchorResult.txHash,
        explorerUrl: anchorResult.explorerUrl,
        network: anchorResult.network,
        contentHash,
        blockNumber: anchorResult.blockNumber,
      };
    } catch (error: any) {
      logger.error("[EvidenceIntegrity] attestEvidence failed", {
        evidenceId,
        error: error.message,
      });
      return { success: false, contentHash: "", error: error.message };
    }
  }

  async verifyEvidence(evidenceId: string, orgProfileId: string): Promise<VerificationResult> {
    try {
      const [evidence] = await db
        .select()
        .from(evidenceItems)
        .where(and(eq(evidenceItems.id, evidenceId), eq(evidenceItems.orgProfileId, orgProfileId)));

      if (!evidence) {
        return {
          verified: false,
          currentHash: "",
          storedHash: null,
          match: false,
          attestationStatus: "unknown",
        };
      }

      const currentHash = this.computeContentHash({
        title: evidence.title,
        description: evidence.description,
        documentType: evidence.documentType,
        fileName: evidence.fileName,
        fileUrl: evidence.fileUrl,
        tags: evidence.tags,
        status: evidence.status,
      });

      const storedHash = evidence.contentHash || null;
      const match = storedHash !== null && currentHash === storedHash;

      let chainRecordExists = false;
      if (evidence.attestationStatus === "anchored" && evidence.attestationTxHash) {
        const chainRecords = await db
          .select({ id: chainEvidenceTable.id })
          .from(chainEvidenceTable)
          .where(
            and(
              eq(chainEvidenceTable.orgProfileId, orgProfileId),
              eq(chainEvidenceTable.dataHash, storedHash!),
            ),
          )
          .limit(1);
        chainRecordExists = chainRecords.length > 0;
      }

      const verified = match && (evidence.attestationStatus !== "anchored" || chainRecordExists);

      return {
        verified,
        currentHash,
        storedHash,
        match,
        attestationStatus: evidence.attestationStatus || "unattested",
        explorerUrl: evidence.attestationExplorerUrl,
        attestedAt: evidence.attestedAt ? evidence.attestedAt.toISOString() : null,
        network: evidence.attestationNetwork || null,
        txHash: evidence.attestationTxHash || null,
      };
    } catch (error: any) {
      logger.error("[EvidenceIntegrity] verifyEvidence failed", {
        evidenceId,
        error: error.message,
      });
      return {
        verified: false,
        currentHash: "",
        storedHash: null,
        match: false,
        attestationStatus: "error",
      };
    }
  }

  async batchAttest(
    orgProfileId: string,
    evidenceIds: string[],
    network: string = "ethereum-sepolia",
  ): Promise<BatchResult> {
    try {
      const items = await db
        .select()
        .from(evidenceItems)
        .where(
          and(
            eq(evidenceItems.orgProfileId, orgProfileId),
            sql`${evidenceItems.id} = ANY(${evidenceIds})`,
          ),
        );

      if (items.length === 0) {
        return { success: false, merkleRoot: "", count: 0, error: "No evidence items found" };
      }

      const hashes: string[] = items.map((item) =>
        this.computeContentHash({
          title: item.title,
          description: item.description,
          documentType: item.documentType,
          fileName: item.fileName,
          fileUrl: item.fileUrl,
          tags: item.tags,
          status: item.status,
        }),
      );

      const { root, proofs } = this.buildMerkleTree(hashes);

      const anchorResult = await testnetAnchorService.anchorEvidence(
        "audit_trail",
        {
          type: "batch_evidence_attestation",
          dataHash: root,
          timestamp: Date.now(),
          evidenceCount: items.length,
          orgProfileId,
        },
        network as any,
      );

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const contentHash = hashes[i];

        const updateData: Record<string, any> = {
          contentHash,
          merkleRoot: root,
          updatedAt: new Date(),
        };

        if (anchorResult) {
          updateData.attestationStatus = "anchored";
          updateData.attestedAt = new Date();
          updateData.attestationTxHash = anchorResult.txHash;
          updateData.attestationNetwork = anchorResult.network;
          updateData.attestationExplorerUrl = anchorResult.explorerUrl;
        }

        await db
          .update(evidenceItems)
          .set(updateData)
          .where(and(eq(evidenceItems.id, item.id), eq(evidenceItems.orgProfileId, orgProfileId)));
      }

      if (anchorResult) {
        try {
          await db.insert(chainEvidenceTable).values({
            orgProfileId,
            network: anchorResult.network as any,
            evidenceType: "transaction",
            dataHash: root,
            blockNumber: anchorResult.blockNumber,
            blockHash: anchorResult.blockHash,
            txHash: anchorResult.txHash,
            merkleRoot: root,
            complianceUse: ["batch_evidence_attestation"],
            rawPayload: {
              evidenceIds: items.map((i) => i.id),
              explorerUrl: anchorResult.explorerUrl,
              evidenceCount: items.length,
              gasUsed: anchorResult.gasUsed,
            },
            isVerified: anchorResult.status === "confirmed",
          });
        } catch (dbErr: any) {
          logger.warn("[EvidenceIntegrity] Failed to store batch chain evidence", {
            error: dbErr.message,
          });
        }
      }

      logger.info("[EvidenceIntegrity] Batch attestation completed", {
        count: items.length,
        merkleRoot: root,
        txHash: anchorResult?.txHash,
      });

      return {
        success: !!anchorResult,
        txHash: anchorResult?.txHash,
        merkleRoot: root,
        count: items.length,
        network: anchorResult?.network,
        explorerUrl: anchorResult?.explorerUrl,
        error: anchorResult ? undefined : "Anchoring unavailable - hashes computed and stored",
      };
    } catch (error: any) {
      logger.error("[EvidenceIntegrity] batchAttest failed", { error: error.message });
      return { success: false, merkleRoot: "", count: 0, error: error.message };
    }
  }

  async getAttestationStats(orgProfileId: string): Promise<AttestationStats> {
    try {
      const items = await db
        .select({
          attestationStatus: evidenceItems.attestationStatus,
          attestedAt: evidenceItems.attestedAt,
        })
        .from(evidenceItems)
        .where(eq(evidenceItems.orgProfileId, orgProfileId));

      let unattested = 0;
      let pending = 0;
      let anchored = 0;
      let failed = 0;
      let lastAttestationAt: Date | null = null;

      for (const item of items) {
        switch (item.attestationStatus) {
          case "anchored":
            anchored++;
            break;
          case "pending":
            pending++;
            break;
          case "failed":
            failed++;
            break;
          default:
            unattested++;
        }

        if (item.attestedAt) {
          if (!lastAttestationAt || item.attestedAt > lastAttestationAt) {
            lastAttestationAt = item.attestedAt;
          }
        }
      }

      return {
        total: items.length,
        unattested,
        pending,
        anchored,
        failed,
        lastAttestationAt,
      };
    } catch (error: any) {
      logger.error("[EvidenceIntegrity] getAttestationStats failed", { error: error.message });
      return {
        total: 0,
        unattested: 0,
        pending: 0,
        anchored: 0,
        failed: 0,
        lastAttestationAt: null,
      };
    }
  }

  async generateIntegrityManifest(
    orgProfileId: string,
    evidenceIds?: string[],
  ): Promise<IntegrityManifest> {
    try {
      let query = db
        .select()
        .from(evidenceItems)
        .where(eq(evidenceItems.orgProfileId, orgProfileId));

      if (evidenceIds && evidenceIds.length > 0) {
        query = db
          .select()
          .from(evidenceItems)
          .where(
            and(
              eq(evidenceItems.orgProfileId, orgProfileId),
              sql`${evidenceItems.id} = ANY(${evidenceIds})`,
            ),
          ) as any;
      }

      const items = await query.orderBy(desc(evidenceItems.attestedAt));

      const manifestItems = items.map((item) => ({
        id: item.id,
        title: item.title,
        documentType: item.documentType,
        contentHash: item.contentHash,
        attestationStatus: item.attestationStatus,
        attestedAt: item.attestedAt,
        txHash: item.attestationTxHash,
        network: item.attestationNetwork,
        explorerUrl: item.attestationExplorerUrl,
        merkleRoot: item.merkleRoot,
        previousHash: item.previousHash,
      }));

      const attestedHashes = items
        .filter((i) => i.contentHash && i.attestationStatus === "anchored")
        .map((i) => i.contentHash!);

      let merkleRoot: string | undefined;
      let merkleProofs: Record<string, string[]> | undefined;

      if (attestedHashes.length > 0) {
        const tree = this.buildMerkleTree(attestedHashes);
        merkleRoot = tree.root;
        merkleProofs = {};
        for (const [hash, proof] of tree.proofs.entries()) {
          merkleProofs[hash] = proof;
        }
      }

      const chainReferences: IntegrityManifest["chainReferences"] = [];
      for (const item of items) {
        if (item.contentHash) {
          chainReferences.push({
            evidenceId: item.id,
            chainEvidenceId: item.chainEvidenceId,
            dataHash: item.contentHash,
          });
        }
      }

      return {
        generatedAt: new Date().toISOString(),
        orgProfileId,
        evidenceCount: items.length,
        items: manifestItems,
        merkleRoot,
        merkleProofs,
        chainReferences,
      };
    } catch (error: any) {
      logger.error("[EvidenceIntegrity] generateIntegrityManifest failed", {
        error: error.message,
      });
      return {
        generatedAt: new Date().toISOString(),
        orgProfileId,
        evidenceCount: 0,
        items: [],
        chainReferences: [],
      };
    }
  }

  buildMerkleTree(hashes: string[]): { root: string; proofs: Map<string, string[]> } {
    const proofs = new Map<string, string[]>();

    if (hashes.length === 0) {
      return { root: "", proofs };
    }

    const sorted = [...hashes].sort();

    if (sorted.length === 1) {
      proofs.set(sorted[0], []);
      return { root: sorted[0], proofs };
    }

    const proofPaths = new Map<string, string[]>();
    for (const h of sorted) {
      proofPaths.set(h, []);
    }

    let currentLevel = sorted;

    while (currentLevel.length > 1) {
      const nextLevel: string[] = [];

      for (let i = 0; i < currentLevel.length; i += 2) {
        const left = currentLevel[i];
        const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;

        const parentHash = crypto
          .createHash("sha256")
          .update(left + right)
          .digest("hex");

        nextLevel.push(parentHash);

        for (const [leaf, path] of proofPaths.entries()) {
          if (this.isDescendant(leaf, left, currentLevel, i) || left === leaf) {
            if (right !== left) {
              path.push(right);
            }
          } else if (this.isDescendant(leaf, right, currentLevel, i + 1) || right === leaf) {
            path.push(left);
          }
        }
      }

      currentLevel = nextLevel;
    }

    for (const [leaf, path] of proofPaths.entries()) {
      proofs.set(leaf, path);
    }

    return { root: currentLevel[0], proofs };
  }

  private isDescendant(leaf: string, node: string, _level: string[], _index: number): boolean {
    return leaf === node;
  }
}

export const evidenceIntegrityService = new EvidenceIntegrityService();
