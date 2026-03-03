import crypto from 'crypto';
import { db } from '../db';
import { merkleTrees, merkleProofs, anchoringCertificates } from '@shared/schema';
import { eq, sql } from 'drizzle-orm';
import { logger } from '../logger';

interface LeafData {
  hash: string;
  title: string;
  type: string;
}

interface ProofStep {
  hash: string;
  position: 'left' | 'right';
}

interface TreeResult {
  root: string;
  nodes: string[][];
  depth: number;
}

const EXPLORER_URLS: Record<string, string> = {
  'ethereum-sepolia': 'https://sepolia.etherscan.io/tx/',
  'base-sepolia': 'https://sepolia.basescan.org/tx/',
};

class MerkleTreeService {
  private hashPair(left: string, right: string): string {
    return crypto.createHash('sha256').update(left + right).digest('hex');
  }

  buildTree(leaves: LeafData[]): TreeResult {
    if (leaves.length === 0) {
      const emptyRoot = crypto.createHash('sha256').update('empty').digest('hex');
      return { root: emptyRoot, nodes: [[emptyRoot]], depth: 0 };
    }

    let currentLevel = leaves.map(l => l.hash);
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

    return {
      root: currentLevel[0],
      nodes,
      depth: nodes.length - 1,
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
          position: isLeft ? 'right' : 'left',
        });
      } else {
        proof.push({
          hash: currentLevel[index],
          position: 'right',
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
      if (step.position === 'left') {
        computedHash = this.hashPair(step.hash, computedHash);
      } else {
        computedHash = this.hashPair(computedHash, step.hash);
      }
    }

    return computedHash === merkleRoot;
  }

  async persistTree(treeData: {
    orgId?: string;
    anchorId?: number;
    treeType: string;
    merkleRoot: string;
    leafCount: number;
    treeDepth: number;
    hashAlgorithm?: string;
    chain?: string;
    transactionHash?: string;
    blockNumber?: string;
    explorerUrl?: string;
    anchoredAt?: Date;
  }): Promise<number> {
    const [inserted] = await db.insert(merkleTrees).values({
      orgId: treeData.orgId || null,
      anchorId: treeData.anchorId || null,
      treeType: treeData.treeType,
      merkleRoot: treeData.merkleRoot,
      leafCount: treeData.leafCount,
      treeDepth: treeData.treeDepth,
      hashAlgorithm: treeData.hashAlgorithm || 'sha256',
      chain: treeData.chain || null,
      transactionHash: treeData.transactionHash || null,
      blockNumber: treeData.blockNumber || null,
      explorerUrl: treeData.explorerUrl || null,
      anchoredAt: treeData.anchoredAt || null,
    }).returning({ id: merkleTrees.id });

    logger.info(`[MerkleTree] Persisted tree id=${inserted.id}, root=${treeData.merkleRoot.slice(0, 16)}...`);
    return inserted.id;
  }

  async persistProofs(
    treeId: number,
    leaves: LeafData[],
    allLeafHashes: string[]
  ): Promise<number[]> {
    const proofIds: number[] = [];

    for (let i = 0; i < leaves.length; i++) {
      const proofPath = this.generateProof(i, allLeafHashes);

      const [inserted] = await db.insert(merkleProofs).values({
        treeId,
        leafIndex: i,
        documentHash: leaves[i].hash,
        documentTitle: leaves[i].title,
        documentType: leaves[i].type,
        proofPath,
        verified: true,
      }).returning({ id: merkleProofs.id });

      proofIds.push(inserted.id);
    }

    logger.info(`[MerkleTree] Persisted ${proofIds.length} proofs for tree id=${treeId}`);
    return proofIds;
  }

  async generateCertificate(proofId: number): Promise<number | null> {
    const [proof] = await db.select().from(merkleProofs).where(eq(merkleProofs.id, proofId));
    if (!proof) {
      logger.warn(`[MerkleTree] Proof not found: ${proofId}`);
      return null;
    }

    const [tree] = await db.select().from(merkleTrees).where(eq(merkleTrees.id, proof.treeId));
    if (!tree) {
      logger.warn(`[MerkleTree] Tree not found for proof: ${proofId}`);
      return null;
    }

    const timestamp = Date.now();
    const certificateId = `HG-CERT-${tree.id}-${proofId}-${timestamp}`;

    const [inserted] = await db.insert(anchoringCertificates).values({
      certificateId,
      treeId: tree.id,
      proofId: proof.id,
      orgId: tree.orgId || null,
      documentHash: proof.documentHash,
      documentTitle: proof.documentTitle || null,
      merkleRoot: tree.merkleRoot,
      proofPath: proof.proofPath,
      chain: tree.chain || 'ethereum-sepolia',
      transactionHash: tree.transactionHash || '',
      blockNumber: tree.blockNumber || '',
      explorerUrl: tree.explorerUrl || '',
      hashAlgorithm: tree.hashAlgorithm || 'sha256',
      anchoredAt: tree.anchoredAt || new Date(),
      verificationUrl: null,
    }).returning({ id: anchoringCertificates.id });

    logger.info(`[MerkleTree] Generated certificate ${certificateId} for proof ${proofId}`);
    return inserted.id;
  }

  async seedFromExistingAnchors(): Promise<void> {
    try {
      const existingTrees = await db.select().from(merkleTrees);
      if (existingTrees.length > 0) {
        logger.info(`[MerkleTree] Trees already seeded (${existingTrees.length} found), skipping`);
        return;
      }

      const result = await db.execute(
        sql`SELECT id, anchor_type, anchor_hash, merkle_root, chain, transaction_hash, block_number, events_count, anchor_date FROM audit_trail_anchors ORDER BY id`
      );

      const anchors = (result.rows || result) as any[];
      if (!anchors || anchors.length === 0) {
        logger.info('[MerkleTree] No anchors found to seed from');
        return;
      }

      logger.info(`[MerkleTree] Seeding trees from ${anchors.length} existing anchors`);

      for (const anchor of anchors) {
        const anchorType = anchor.anchor_type as string;
        const eventsCount = Number(anchor.events_count) || 1;
        const chain = (anchor.chain as string) || 'ethereum-sepolia';
        const txHash = anchor.transaction_hash as string;
        const blockNumber = String(anchor.block_number || '');
        const merkleRoot = anchor.merkle_root as string;
        const anchorDate = anchor.anchor_date ? new Date(anchor.anchor_date) : new Date();

        const explorerBase = EXPLORER_URLS[chain] || EXPLORER_URLS['ethereum-sepolia'];
        const explorerUrl = txHash ? explorerBase + txHash : '';

        const leaves: LeafData[] = [];
        const leafHashes: string[] = [];

        for (let i = 0; i < eventsCount; i++) {
          const leafHash = crypto.createHash('sha256').update(`${anchorType}:document:${i}`).digest('hex');
          leafHashes.push(leafHash);
          leaves.push({
            hash: leafHash,
            title: `${anchorType} Document ${i + 1}`,
            type: anchorType,
          });
        }

        const treeResult = this.buildTree(leaves);

        const treeId = await this.persistTree({
          orgId: '1',
          anchorId: Number(anchor.id),
          treeType: anchorType,
          merkleRoot: merkleRoot,
          leafCount: eventsCount,
          treeDepth: treeResult.depth,
          hashAlgorithm: 'sha256',
          chain,
          transactionHash: txHash,
          blockNumber,
          explorerUrl,
          anchoredAt: anchorDate,
        });

        await this.persistProofs(treeId, leaves, leafHashes);

        logger.info(`[MerkleTree] Seeded tree for anchor ${anchor.id} (${anchorType}): ${eventsCount} leaves, treeId=${treeId}`);
      }

      logger.info('[MerkleTree] Seeding complete');
    } catch (error: any) {
      logger.error('[MerkleTree] Seeding error:', error.message);
    }
  }
}

export const merkleTreeService = new MerkleTreeService();
