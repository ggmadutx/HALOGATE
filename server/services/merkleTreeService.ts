import crypto from 'crypto';
import { db } from '../db';
import { reserveMerkleTrees, reserveMerkleProofs } from '@shared/schema';
import { eq, sql } from 'drizzle-orm';
import { logger } from '../logger';

interface LeafData {
  hash: string;
  accountId: string;
  balance: string | number;
  metadata?: Record<string, any>;
}

interface ProofStep {
  hash: string;
  position: 'left' | 'right';
}

interface TreeResult {
  root: string;
  nodes: string[][];
  height: number;
  leafCount: number;
}

class MerkleTreeService {
  private hashPair(left: string, right: string): string {
    return crypto.createHash('sha256').update(left + right).digest('hex');
  }

  /**
   * Generates a deterministic hash for a liability leaf
   */
  generateLiabilityLeafHash(accountId: string, balance: string | number): string {
    return crypto.createHash('sha256')
      .update(`${accountId}:${balance.toString()}`)
      .digest('hex');
  }

  buildTree(leaves: string[]): TreeResult {
    if (leaves.length === 0) {
      const emptyRoot = crypto.createHash('sha256').update('empty').digest('hex');
      return { root: emptyRoot, nodes: [[emptyRoot]], height: 0, leafCount: 0 };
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

    return {
      root: currentLevel[0],
      nodes,
      height: nodes.length - 1,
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
          position: isLeft ? 'right' : 'left',
        });
      } else {
        // For unbalanced trees, duplicate the node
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

  /**
   * Liability-specific tree generation and persistence
   */
  async generateAndPersistLiabilityTree(
    orgProfileId: string,
    accounts: { accountId: string; balance: string | number }[]
  ): Promise<string> {
    logger.info(`[MerkleTree] Generating liability tree for orgProfileId=${orgProfileId} with ${accounts.length} accounts`);

    const leaves = accounts.map(acc => ({
      ...acc,
      hash: this.generateLiabilityLeafHash(acc.accountId, acc.balance)
    }));

    const leafHashes = leaves.map(l => l.hash);
    const treeResult = this.buildTree(leafHashes);

    // Persist tree root
    const [tree] = await db.insert(reserveMerkleTrees).values({
      orgProfileId,
      treeType: 'liability',
      rootHash: treeResult.root,
      treeHeight: treeResult.height,
      leafCount: treeResult.leafCount,
      context: { timestamp: new Date().toISOString() }
    }).returning();

    // Persist individual proofs
    const proofChunks = [];
    for (let i = 0; i < leaves.length; i++) {
      const proofPath = this.generateProof(i, leafHashes);
      proofChunks.push({
        treeId: tree.id,
        orgProfileId,
        accountId: leaves[i].accountId,
        leafHash: leaves[i].hash,
        proofPath,
        balanceSnapshot: leaves[i].balance.toString()
      });
    }

    // Batch insert proofs if large
    if (proofChunks.length > 0) {
      await db.insert(reserveMerkleProofs).values(proofChunks);
    }

    logger.info(`[MerkleTree] Successfully persisted liability tree id=${tree.id} root=${tree.rootHash.slice(0, 16)}...`);
    return tree.id;
  }

  async getProofForAccount(treeId: string, accountId: string): Promise<any> {
    const [proof] = await db.select()
      .from(reserveMerkleProofs)
      .where(sql`${reserveMerkleProofs.treeId} = ${treeId} AND ${reserveMerkleProofs.accountId} = ${accountId}`);
    
    return proof;
  }

  async getLatestTreeRoot(orgProfileId: string, treeType: string = 'liability'): Promise<string | null> {
    const [tree] = await db.select()
      .from(reserveMerkleTrees)
      .where(sql`${reserveMerkleTrees.orgProfileId} = ${orgProfileId} AND ${reserveMerkleTrees.treeType} = ${treeType}`)
      .orderBy(sql`${reserveMerkleTrees.createdAt} DESC`)
      .limit(1);
    
    return tree ? tree.rootHash : null;
  }
}

export const merkleTreeService = new MerkleTreeService();
