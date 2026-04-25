import crypto from "crypto";
import { db } from "../db";
import { merkleTrees, merkleProofs, anchoringCertificates, bitcoinAnchors } from "@shared/schema";
import { eq, sql, and, desc } from "drizzle-orm";
import { logger } from "../logger";

interface ProofStep {
  hash: string;
  position: "left" | "right";
}

interface TreeResult {
  root: string;
  nodes: string[][];
  depth: number;
  height: number; // Alias for depth for backward compatibility
  leafCount: number;
}

class MerkleTreeService {
  private getSigningKey(): Buffer | null {
    return process.env.FILE_ENCRYPTION_KEY
      ? crypto
          .createHash("sha256")
          .update("certificate-signing:" + process.env.FILE_ENCRYPTION_KEY)
          .digest()
      : null;
  }

  private hashPair(left: string, right: string): string {
    return crypto
      .createHash("sha256")
      .update(left + right)
      .digest("hex");
  }

  /**
   * Generates a deterministic hash for a liability leaf
   */
  generateLiabilityLeafHash(accountId: string, balance: string | number): string {
    return crypto.createHash("sha256").update(`${accountId}:${balance.toString()}`).digest("hex");
  }

  buildTree(leaves: string[]): TreeResult {
    if (leaves.length === 0) {
      const emptyRoot = crypto.createHash("sha256").update("empty").digest("hex");
      return { root: emptyRoot, nodes: [[emptyRoot]], depth: 0, height: 0, leafCount: 0 };
    }

    let currentLevel = [...leaves];
    const nodes: string[][] = [currentLevel];

    while (currentLevel.length > 1) {
      const nextLevel: string[] = [];
      for (let i = 0; i < currentLevel.length; i += 2) {
        const left = currentLevel[i];
        const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
        nextLevel.push(this.hashPair(left, right));
      }
      currentLevel = nextLevel;
      nodes.push(currentLevel);
    }

    const depth = nodes.length - 1;

    return {
      root: currentLevel[0],
      nodes,
      depth,
      height: depth,
      leafCount: leaves.length,
    };
  }

  generateProof(leafIndex: number, leaves: string[]): ProofStep[] {
    if (leaves.length === 0 || leafIndex < 0 || leafIndex >= leaves.length) {
      return [];
    }

    const proof: ProofStep[] = [];
    let currentLevel = [...leaves];
    let index = leafIndex;

    while (currentLevel.length > 1) {
      const isLeft = index % 2 === 0;
      const siblingIndex = isLeft ? index + 1 : index - 1;

      if (siblingIndex < currentLevel.length) {
        proof.push({
          hash: currentLevel[siblingIndex],
          position: isLeft ? "right" : "left",
        });
      } else {
        // For unbalanced trees, duplicate the node
        proof.push({
          hash: currentLevel[index],
          position: "right",
        });
      }

      const nextLevel: string[] = [];
      for (let i = 0; i < currentLevel.length; i += 2) {
        const left = currentLevel[i];
        const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
        nextLevel.push(this.hashPair(left, right));
      }
      currentLevel = nextLevel;
      index = Math.floor(index / 2);
    }

    return proof;
  }

  verifyProof(leafHash: string, proofPath: ProofStep[], merkleRoot: string): boolean {
    let computedHash = leafHash;

    for (const step of proofPath) {
      if (step.position === "left") {
        computedHash = this.hashPair(step.hash, computedHash);
      } else {
        computedHash = this.hashPair(computedHash, step.hash);
      }
    }

    return computedHash === merkleRoot;
  }

  /**
   * Persists a Merkle tree record
   */
  async persistTree(params: {
    orgId: string;
    treeType: string;
    merkleRoot: string;
    leafCount: number;
    treeDepth: number;
  }): Promise<number> {
    if (typeof params.merkleRoot !== "string") {
      logger.error(
        `[MerkleTree] Invalid merkleRoot type: ${typeof params.merkleRoot}. Value:`,
        params.merkleRoot,
      );
      throw new Error(`Merkle root must be a string, received ${typeof params.merkleRoot}`);
    }

    const [inserted] = await db
      .insert(merkleTrees)
      .values({
        orgProfileId: params.orgId,
        treeType: params.treeType,
        merkleRoot: params.merkleRoot,
        leafCount: params.leafCount,
        treeDepth: params.treeDepth,
        hashAlgorithm: "sha256",
      })
      .returning({ id: merkleTrees.id });

    return inserted.id;
  }

  /**
   * Persists proofs for the leaves of a Merkle tree
   */
  async persistProofs(
    treeId: number,
    orgProfileId: string,
    leaves: any[],
    hashes: string[],
  ): Promise<void> {
    const proofEntries = leaves.map((leaf, index) => ({
      treeId,
      orgProfileId,
      leafIndex: index,
      documentHash: leaf.hash,
      documentTitle: leaf.title || null,
      documentType: leaf.type || null,
      proofPath: this.generateProof(index, hashes),
    }));

    // Insert in chunks of 50 to avoid parameter limits
    for (let i = 0; i < proofEntries.length; i += 50) {
      await db.insert(merkleProofs).values(proofEntries.slice(i, i + 50));
    }
  }

  /**
   * Generates and persists a liability tree for Proof of Reserves
   */
  async generateAndPersistLiabilityTree(
    orgId: string,
    accounts: { accountId: string; balance: string | number }[],
  ): Promise<number> {
    logger.info(
      `[MerkleTree] Generating liability tree for orgId=${orgId} with ${accounts.length} accounts`,
    );

    const leafData = accounts.map((acc) => ({
      ...acc,
      hash: this.generateLiabilityLeafHash(acc.accountId, acc.balance),
      title: `Account Balance: ${acc.accountId}`,
      type: "liability_record",
    }));

    const treeResult = this.buildTree(leafData.map((l) => l.hash));

    const treeId = await this.persistTree({
      orgId,
      treeType: "liability",
      merkleRoot: treeResult.root,
      leafCount: treeResult.leafCount,
      treeDepth: treeResult.depth,
    });

    await this.persistProofs(
      treeId,
      orgId,
      leafData,
      leafData.map((l) => l.hash),
    );

    logger.info(
      `[MerkleTree] Successfully persisted liability tree id=${treeId} root=${treeResult.root.slice(0, 16)}...`,
    );
    return treeId;
  }

  /**
   * Generates a signed anchoring certificate for a verified proof
   */
  async generateCertificate(proofId: number): Promise<string | null> {
    const [proof] = await db.select().from(merkleProofs).where(eq(merkleProofs.id, proofId));
    if (!proof) return null;

    const [tree] = await db.select().from(merkleTrees).where(eq(merkleTrees.id, proof.treeId));
    if (!tree) return null;

    // Find the corresponding Bitcoin anchor if it exists
    const [anchor] = await db
      .select()
      .from(bitcoinAnchors)
      .where(
        and(eq(bitcoinAnchors.merkleRoot, tree.merkleRoot), eq(bitcoinAnchors.status, "confirmed")),
      )
      .orderBy(desc(bitcoinAnchors.createdAt))
      .limit(1);

    const certificateId = `HG-CERT-${Date.now()}-${proof.documentHash.slice(0, 8)}`;
    const anchoredAt = anchor?.confirmedAt || tree.anchoredAt || new Date();

    const payload = {
      certificateId,
      documentHash: proof.documentHash,
      merkleRoot: tree.merkleRoot,
      chain: anchor ? "bitcoin" : tree.chain || "unconfirmed",
      transactionHash: anchor?.bitcoinTxId || tree.transactionHash || "pending",
      blockNumber: anchor?.bitcoinBlockHeight?.toString() || tree.blockNumber || "pending",
      anchoredAt: anchoredAt.toISOString(),
    };

    let signature = null;
    const signingKey = this.getSigningKey();
    if (signingKey) {
      const hmac = crypto.createHmac("sha256", signingKey);
      hmac.update(JSON.stringify(payload));
      signature = hmac.digest("hex");
    }

    await db.insert(anchoringCertificates).values({
      certificateId,
      treeId: tree.id,
      proofId: proof.id,
      orgProfileId: tree.orgProfileId,
      documentHash: proof.documentHash,
      documentTitle: proof.documentTitle,
      merkleRoot: tree.merkleRoot,
      proofPath: proof.proofPath,
      chain: payload.chain,
      transactionHash: payload.transactionHash,
      blockNumber: payload.blockNumber,
      explorerUrl: anchor?.bitcoinTxId
        ? `https://mempool.space/tx/${anchor.bitcoinTxId}`
        : tree.explorerUrl || "",
      anchoredAt,
      signature,
      signatureAlgorithm: signature ? "sha256-hmac" : null,
      status: anchor ? "confirmed" : "pending",
    });

    return certificateId;
  }

  /**
   * Utility to migrate legacy anchored records into the Merkle tree system
   */
  async seedFromExistingAnchors(): Promise<void> {
    logger.info("[MerkleTree] Starting seed from existing anchors...");

    // Look for confirmed anchors that don't have a corresponding merkle_tree record
    const confirmedAnchors = await db
      .select()
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "confirmed"));

    for (const anchor of confirmedAnchors) {
      const [existingTree] = await db
        .select()
        .from(merkleTrees)
        .where(eq(merkleTrees.merkleRoot, anchor.merkleRoot));

      if (!existingTree) {
        // Create a synthetic tree record for this anchor
        const treeId = await this.persistTree({
          orgId: anchor.orgProfileId || "platform",
          treeType: "migrated_anchor",
          merkleRoot: anchor.merkleRoot,
          leafCount: anchor.leafCount || 1,
          treeDepth: Math.ceil(Math.log2(anchor.leafCount || 1)),
        });

        await db
          .update(merkleTrees)
          .set({
            chain: "bitcoin",
            transactionHash: anchor.bitcoinTxId,
            blockNumber: anchor.bitcoinBlockHeight?.toString(),
            anchoredAt: anchor.confirmedAt || anchor.createdAt,
          })
          .where(eq(merkleTrees.id, treeId));

        logger.info(
          `[MerkleTree] Migrated anchor ${anchor.bitcoinTxId?.slice(0, 16)}... to treeId=${treeId}`,
        );
      }
    }
  }

  async getProofForAccount(treeId: number, accountId: string): Promise<any> {
    const [proof] = await db
      .select()
      .from(merkleProofs)
      .where(and(eq(merkleProofs.treeId, treeId), sql`document_title LIKE ${`%${accountId}%`}`));

    return proof;
  }

  async getLatestTreeRoot(
    orgProfileId: string,
    treeType: string = "liability",
  ): Promise<string | null> {
    const [tree] = await db
      .select()
      .from(merkleTrees)
      .where(and(eq(merkleTrees.orgProfileId, orgProfileId), eq(merkleTrees.treeType, treeType)))
      .orderBy(desc(merkleTrees.createdAt))
      .limit(1);

    return tree ? tree.merkleRoot : null;
  }
}

export const merkleTreeService = new MerkleTreeService();
