import * as crypto from "crypto";
import { db } from "../db";
import { stablecoinReserveSessions } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";

export interface ReserveAsset {
  id: string;
  assetType:
    | "cash"
    | "treasury_bills"
    | "commercial_paper"
    | "money_market"
    | "bonds"
    | "reverse_repo"
    | "other";
  name: string;
  amount: number;
  currency: string;
  custodian: string;
  maturityDate?: string;
  creditRating?: string;
  liquidityTier: 1 | 2 | 3;
}

export interface ReserveSnapshot {
  timestamp: string;
  totalReserves: number;
  totalLiabilities: number;
  backingRatio: number;
  assets: ReserveAsset[];
  currency: string;
  snapshotHash: string;
}

export interface MerkleNode {
  hash: string;
  left?: MerkleNode;
  right?: MerkleNode;
  data?: string;
  isLeaf: boolean;
}

export interface MerkleTree {
  root: string;
  leaves: { data: string; hash: string; index: number }[];
  levels: string[][];
  totalNodes: number;
}

export interface MerkleProof {
  leaf: string;
  leafHash: string;
  proof: { hash: string; position: "left" | "right" }[];
  root: string;
  verified: boolean;
}

export interface OnChainPublication {
  txHash: string;
  blockNumber: number;
  blockHash: string;
  timestamp: string;
  gasUsed: number;
  confirmations: number;
  network: string;
  contractAddress: string;
  status: "confirmed" | "pending" | "failed";
  explorerUrl: string;
}

export interface AuditorSignature {
  auditorId: string;
  auditorName: string;
  firmName: string;
  signature: string;
  publicKey: string;
  signedHash: string;
  signedAt: string;
  validUntil: string;
  certificateId: string;
  verificationStatus: "valid" | "expired" | "revoked";
}

export interface AttestationReport {
  sessionId: string;
  stablecoinName: string;
  stablecoinSymbol: string;
  tokenType: "EMT" | "ART";
  issuer: string;
  attestationId: string;
  createdAt: string;
  validUntil: string;
  reserveSnapshot: ReserveSnapshot;
  merkleTree: MerkleTree;
  onChainPublication?: OnChainPublication;
  auditorSignature?: AuditorSignature;
  attestationHash: string;
  status: "draft" | "signed" | "published" | "verified";
  regulatoryFramework: string;
  disclosures: string[];
}

export interface StablecoinSession {
  sessionId: string;
  stablecoinName: string;
  stablecoinSymbol: string;
  tokenType: "EMT" | "ART";
  totalSupply: number;
  issuer: string;
  contractAddress: string;
  chain: string;
  createdAt: string;
  status: "active" | "completed" | "expired";
  reserveSnapshot?: ReserveSnapshot;
  merkleTree?: MerkleTree;
  onChainPublication?: OnChainPublication;
  auditorSignature?: AuditorSignature;
  attestationReport?: AttestationReport;
}

function sha256(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function generateHexString(length: number): string {
  return crypto.randomBytes(length / 2).toString("hex");
}

function generateSessionId(): string {
  return `scr-${Date.now()}-${generateHexString(8)}`;
}

function generateAttestationId(): string {
  return `ATT-${Date.now().toString(36).toUpperCase()}-${generateHexString(4).toUpperCase()}`;
}

function generateSampleReserveAssets(
  totalSupply: number,
  tokenType: "EMT" | "ART",
): ReserveAsset[] {
  const reserveMultiplier = tokenType === "ART" ? 1.02 : 1.0;
  const totalReserves = totalSupply * reserveMultiplier;

  const assets: ReserveAsset[] = [
    {
      id: `asset-${generateHexString(8)}`,
      assetType: "cash",
      name: "EUR Cash Deposits",
      amount: totalReserves * 0.35,
      currency: "EUR",
      custodian: "Deutsche Bank AG",
      liquidityTier: 1,
    },
    {
      id: `asset-${generateHexString(8)}`,
      assetType: "treasury_bills",
      name: "German Bunds (0-3 months)",
      amount: totalReserves * 0.25,
      currency: "EUR",
      custodian: "Clearstream",
      maturityDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      creditRating: "AAA",
      liquidityTier: 1,
    },
    {
      id: `asset-${generateHexString(8)}`,
      assetType: "commercial_paper",
      name: "EU Commercial Paper",
      amount: totalReserves * 0.15,
      currency: "EUR",
      custodian: "BNP Paribas",
      maturityDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      creditRating: "A1",
      liquidityTier: 2,
    },
    {
      id: `asset-${generateHexString(8)}`,
      assetType: "money_market",
      name: "EU Money Market Funds",
      amount: totalReserves * 0.15,
      currency: "EUR",
      custodian: "BlackRock",
      creditRating: "AAA",
      liquidityTier: 1,
    },
    {
      id: `asset-${generateHexString(8)}`,
      assetType: "reverse_repo",
      name: "ECB Reverse Repo",
      amount: totalReserves * 0.1,
      currency: "EUR",
      custodian: "ECB",
      maturityDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      liquidityTier: 1,
    },
  ];

  return assets;
}

function buildMerkleTree(dataItems: string[]): MerkleTree {
  if (dataItems.length === 0) {
    return {
      root: sha256(""),
      leaves: [],
      levels: [],
      totalNodes: 0,
    };
  }

  const leaves = dataItems.map((data, index) => ({
    data,
    hash: sha256(data),
    index,
  }));

  const levels: string[][] = [];
  let currentLevel = leaves.map((l) => l.hash);
  levels.push([...currentLevel]);

  while (currentLevel.length > 1) {
    const nextLevel: string[] = [];
    for (let i = 0; i < currentLevel.length; i += 2) {
      const left = currentLevel[i];
      const right = currentLevel[i + 1] || left;
      const combined = sha256(left + right);
      nextLevel.push(combined);
    }
    levels.push([...nextLevel]);
    currentLevel = nextLevel;
  }

  const totalNodes = levels.reduce((sum, level) => sum + level.length, 0);

  return {
    root: currentLevel[0],
    leaves,
    levels,
    totalNodes,
  };
}

function generateMerkleProof(tree: MerkleTree, leafIndex: number): MerkleProof {
  if (leafIndex >= tree.leaves.length) {
    throw new Error("Leaf index out of range");
  }

  const leaf = tree.leaves[leafIndex];
  const proof: { hash: string; position: "left" | "right" }[] = [];
  let currentIndex = leafIndex;

  for (let level = 0; level < tree.levels.length - 1; level++) {
    const currentLevelHashes = tree.levels[level];
    const isRightNode = currentIndex % 2 === 1;
    const siblingIndex = isRightNode ? currentIndex - 1 : currentIndex + 1;

    if (siblingIndex < currentLevelHashes.length) {
      proof.push({
        hash: currentLevelHashes[siblingIndex],
        position: isRightNode ? "left" : "right",
      });
    }

    currentIndex = Math.floor(currentIndex / 2);
  }

  let computedHash = leaf.hash;
  for (const proofElement of proof) {
    if (proofElement.position === "left") {
      computedHash = sha256(proofElement.hash + computedHash);
    } else {
      computedHash = sha256(computedHash + proofElement.hash);
    }
  }

  return {
    leaf: leaf.data,
    leafHash: leaf.hash,
    proof,
    root: tree.root,
    verified: computedHash === tree.root,
  };
}

function simulateOnChainPublication(attestationHash: string): OnChainPublication {
  const baseBlockNumber = 19234567;
  const hashOffset = parseInt(attestationHash.slice(0, 8), 16) % 100000;
  const blockNumber = baseBlockNumber + hashOffset;
  const txHash = `0x${generateHexString(64)}`;
  const blockHash = `0x${generateHexString(64)}`;

  return {
    txHash,
    blockNumber,
    blockHash,
    timestamp: new Date().toISOString(),
    gasUsed: 51432,
    confirmations: 35,
    network: "Ethereum Mainnet",
    contractAddress: `0x${generateHexString(40)}`,
    status: "confirmed",
    explorerUrl: `https://etherscan.io/tx/${txHash}`,
  };
}

function generateAuditorSignature(attestationHash: string, auditorName: string): AuditorSignature {
  const signedAt = new Date();
  const validUntil = new Date(signedAt.getTime() + 365 * 24 * 60 * 60 * 1000);

  const publicKey = `0x04${generateHexString(128)}`;
  const signature = `0x${generateHexString(130)}`;

  return {
    auditorId: `AUD-${generateHexString(8).toUpperCase()}`,
    auditorName,
    firmName: getAuditorFirm(auditorName),
    signature,
    publicKey,
    signedHash: attestationHash,
    signedAt: signedAt.toISOString(),
    validUntil: validUntil.toISOString(),
    certificateId: `CERT-${Date.now().toString(36).toUpperCase()}`,
    verificationStatus: "valid",
  };
}

function getAuditorFirm(auditorName: string): string {
  const firms = [
    "PricewaterhouseCoopers LLP",
    "Deloitte & Touche LLP",
    "Ernst & Young LLP",
    "KPMG LLP",
    "Armanino LLP",
    "Grant Thornton LLP",
  ];
  const hash = sha256(auditorName);
  const index = parseInt(hash.slice(0, 8), 16) % firms.length;
  return firms[index];
}

function dbSessionToSession(dbSession: any): StablecoinSession {
  return {
    sessionId: dbSession.id,
    stablecoinName: dbSession.stablecoinName,
    stablecoinSymbol: dbSession.stablecoinSymbol,
    tokenType: dbSession.tokenType as "EMT" | "ART",
    totalSupply: parseFloat(dbSession.totalSupply),
    issuer: dbSession.issuer || "Demo Stablecoin Issuer",
    contractAddress: dbSession.contractAddress || "",
    chain: dbSession.chain || "Ethereum",
    createdAt: dbSession.createdAt?.toISOString() || new Date().toISOString(),
    status: dbSession.status as "active" | "completed" | "expired",
    reserveSnapshot: dbSession.reserveAssets
      ? {
          timestamp: dbSession.snapshotTimestamp?.toISOString() || new Date().toISOString(),
          totalReserves: parseFloat(dbSession.totalReserves || "0"),
          totalLiabilities: parseFloat(dbSession.totalSupply),
          backingRatio: parseFloat(dbSession.backingRatio || "100"),
          assets: dbSession.reserveAssets as ReserveAsset[],
          currency: "EUR",
          snapshotHash: dbSession.snapshotHash || "",
        }
      : undefined,
    merkleTree: dbSession.merkleRoot
      ? {
          root: dbSession.merkleRoot,
          leaves: dbSession.merkleLeaves || [],
          levels: dbSession.merkleLevels || [],
          totalNodes: (dbSession.merkleLeaves || []).length,
        }
      : undefined,
    onChainPublication: dbSession.onChainTxHash
      ? {
          txHash: dbSession.onChainTxHash,
          blockNumber: dbSession.blockNumber || 0,
          blockHash: dbSession.blockHash || "",
          timestamp: dbSession.publishedTimestamp?.toISOString() || new Date().toISOString(),
          gasUsed: dbSession.gasUsed || 0,
          confirmations: dbSession.confirmations || 0,
          network: dbSession.network || "Ethereum Mainnet",
          contractAddress: dbSession.contractAddress || "",
          status: "confirmed",
          explorerUrl: `https://etherscan.io/tx/${dbSession.onChainTxHash}`,
        }
      : undefined,
    auditorSignature: dbSession.auditorSignature
      ? (dbSession.auditorSignature as AuditorSignature)
      : undefined,
  };
}

function generateAttestationReport(session: StablecoinSession): AttestationReport {
  if (!session.reserveSnapshot || !session.merkleTree) {
    throw new Error("Session missing required data for attestation");
  }

  const attestationId = generateAttestationId();
  const createdAt = new Date();
  const validUntil = new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000);

  const attestationData = JSON.stringify({
    sessionId: session.sessionId,
    stablecoin: session.stablecoinName,
    symbol: session.stablecoinSymbol,
    totalSupply: session.totalSupply,
    reserveSnapshot: session.reserveSnapshot,
    merkleRoot: session.merkleTree.root,
    createdAt: createdAt.toISOString(),
  });

  const attestationHash = sha256(attestationData);

  return {
    sessionId: session.sessionId,
    stablecoinName: session.stablecoinName,
    stablecoinSymbol: session.stablecoinSymbol,
    tokenType: session.tokenType,
    issuer: session.issuer,
    attestationId,
    createdAt: createdAt.toISOString(),
    validUntil: validUntil.toISOString(),
    reserveSnapshot: session.reserveSnapshot,
    merkleTree: session.merkleTree,
    onChainPublication: session.onChainPublication,
    auditorSignature: session.auditorSignature,
    attestationHash,
    status:
      session.auditorSignature && session.onChainPublication
        ? "verified"
        : session.auditorSignature
          ? "signed"
          : session.onChainPublication
            ? "published"
            : "draft",
    regulatoryFramework: session.tokenType === "ART" ? "MiCA Article 16" : "MiCA Article 48",
    disclosures: [
      "Reserve assets are held in segregated custody accounts",
      "This attestation is valid for 30 days from issuance",
      "Reserve composition may change; updates published monthly",
      "Auditor verification covers asset existence and valuation",
      "On-chain publication provides immutable proof of attestation",
    ],
  };
}

export const stablecoinReserveService = {
  async createSession(params: {
    stablecoinName: string;
    stablecoinSymbol: string;
    tokenType: "EMT" | "ART";
    totalSupply: number;
    issuer?: string;
    orgProfileId?: string | null;
  }): Promise<StablecoinSession> {
    const sessionId = generateSessionId();
    const contractAddress = `0x${generateHexString(40)}`;
    const now = new Date();

    const session: StablecoinSession = {
      sessionId,
      stablecoinName: params.stablecoinName,
      stablecoinSymbol: params.stablecoinSymbol.toUpperCase(),
      tokenType: params.tokenType,
      totalSupply: params.totalSupply,
      issuer: params.issuer || "Demo Stablecoin Issuer",
      contractAddress,
      chain: "Ethereum",
      createdAt: now.toISOString(),
      status: "active",
    };

    await db.insert(stablecoinReserveSessions).values({
      id: sessionId,
      orgProfileId: params.orgProfileId || null,
      stablecoinName: params.stablecoinName,
      stablecoinSymbol: params.stablecoinSymbol.toUpperCase(),
      tokenType: params.tokenType,
      totalSupply: params.totalSupply.toString(),
      issuer: params.issuer || "Demo Stablecoin Issuer",
      contractAddress,
      chain: "Ethereum",
      status: "active",
      createdAt: now,
      updatedAt: now,
    });

    return session;
  },

  async getSession(
    sessionId: string,
    orgProfileId?: string | null,
  ): Promise<StablecoinSession | undefined> {
    try {
      const [dbSession] = await db
        .select()
        .from(stablecoinReserveSessions)
        .where(eq(stablecoinReserveSessions.id, sessionId));
      if (!dbSession) return undefined;
      return dbSessionToSession(dbSession);
    } catch (err: any) {
      logger.error(`[StablecoinReserve] Failed to fetch session ${sessionId}: ${err.message}`);
      return undefined;
    }
  },

  async captureReserveSnapshot(sessionId: string): Promise<ReserveSnapshot> {
    // Check in-memory first
    const inMemorySession = inMemorySessions.get(sessionId);
    let totalSupply: number;
    let tokenType: "EMT" | "ART";

    if (inMemorySession) {
      totalSupply = inMemorySession.totalSupply;
      tokenType = inMemorySession.tokenType;
    } else {
      try {
        const [dbSession] = await db
          .select()
          .from(stablecoinReserveSessions)
          .where(eq(stablecoinReserveSessions.id, sessionId));
        if (!dbSession) {
          throw new Error("Session not found");
        }
        totalSupply = parseFloat(dbSession.totalSupply);
        tokenType = dbSession.tokenType as "EMT" | "ART";
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to fetch session ${sessionId} for snapshot: ${err.message}`,
        );
        throw new Error("Session not found");
      }
    }

    const assets = generateSampleReserveAssets(totalSupply, tokenType);
    const totalReserves = assets.reduce((sum, asset) => sum + asset.amount, 0);
    const totalLiabilities = totalSupply;
    const backingRatio = (totalReserves / totalLiabilities) * 100;

    const snapshotData = JSON.stringify({
      timestamp: new Date().toISOString(),
      assets,
      totalReserves,
      totalLiabilities,
    });

    const snapshotHash = sha256(snapshotData);
    const now = new Date();

    const snapshot: ReserveSnapshot = {
      timestamp: now.toISOString(),
      totalReserves,
      totalLiabilities,
      backingRatio,
      assets,
      currency: "EUR",
      snapshotHash,
    };

    // Update in-memory session if exists
    if (inMemorySession) {
      inMemorySession.reserveSnapshot = snapshot;
      inMemorySessions.set(sessionId, inMemorySession);
    } else {
      try {
        await db
          .update(stablecoinReserveSessions)
          .set({
            totalReserves: totalReserves.toString(),
            backingRatio: backingRatio.toString(),
            reserveAssets: assets,
            snapshotTimestamp: now,
            snapshotHash,
            updatedAt: now,
          })
          .where(eq(stablecoinReserveSessions.id, sessionId));
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to update reserve snapshot for session ${sessionId}: ${err.message}`,
        );
      }
    }

    return snapshot;
  },

  async generateMerkleTree(sessionId: string): Promise<MerkleTree> {
    // Check in-memory first
    const inMemorySession = inMemorySessions.get(sessionId);
    let assets: ReserveAsset[];
    let totalReserves: number;
    let totalSupply: number;
    let backingRatio: number;
    let timestamp: string;

    if (inMemorySession) {
      if (!inMemorySession.reserveSnapshot) {
        throw new Error("Reserve snapshot required before generating Merkle tree");
      }
      assets = inMemorySession.reserveSnapshot.assets;
      totalReserves = inMemorySession.reserveSnapshot.totalReserves;
      totalSupply = inMemorySession.totalSupply;
      backingRatio = inMemorySession.reserveSnapshot.backingRatio;
      timestamp = inMemorySession.reserveSnapshot.timestamp;
    } else {
      try {
        const [dbSession] = await db
          .select()
          .from(stablecoinReserveSessions)
          .where(eq(stablecoinReserveSessions.id, sessionId));
        if (!dbSession) {
          throw new Error("Session not found");
        }
        if (!dbSession.reserveAssets) {
          throw new Error("Reserve snapshot required before generating Merkle tree");
        }
        assets = dbSession.reserveAssets as ReserveAsset[];
        totalReserves = parseFloat(dbSession.totalReserves || "0");
        totalSupply = parseFloat(dbSession.totalSupply);
        backingRatio = parseFloat(dbSession.backingRatio || "100");
        timestamp = dbSession.snapshotTimestamp?.toISOString() || new Date().toISOString();
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to fetch session ${sessionId} for Merkle tree: ${err.message}`,
        );
        throw new Error("Session not found");
      }
    }

    const dataItems = assets.map((asset) =>
      JSON.stringify({
        id: asset.id,
        type: asset.assetType,
        amount: asset.amount,
        custodian: asset.custodian,
      }),
    );

    dataItems.push(
      JSON.stringify({
        type: "summary",
        totalReserves,
        totalLiabilities: totalSupply,
        backingRatio,
        timestamp,
      }),
    );

    const merkleTree = buildMerkleTree(dataItems);
    const now = new Date();

    // Update in-memory session if exists
    if (inMemorySession) {
      inMemorySession.merkleTree = merkleTree;
      inMemorySessions.set(sessionId, inMemorySession);
    } else {
      try {
        await db
          .update(stablecoinReserveSessions)
          .set({
            merkleRoot: merkleTree.root,
            merkleLeaves: merkleTree.leaves,
            merkleLevels: merkleTree.levels,
            updatedAt: now,
          })
          .where(eq(stablecoinReserveSessions.id, sessionId));
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to update Merkle root for session ${sessionId}: ${err.message}`,
        );
      }
    }

    return merkleTree;
  },

  async getMerkleProof(sessionId: string, assetIndex: number): Promise<MerkleProof> {
    // Check in-memory first
    const inMemorySession = inMemorySessions.get(sessionId);
    let tree: MerkleTree;

    if (inMemorySession) {
      if (!inMemorySession.merkleTree) {
        throw new Error("Merkle tree not generated");
      }
      tree = inMemorySession.merkleTree;
    } else {
      try {
        const [dbSession] = await db
          .select()
          .from(stablecoinReserveSessions)
          .where(eq(stablecoinReserveSessions.id, sessionId));
        if (!dbSession) {
          throw new Error("Session not found");
        }
        if (!dbSession.merkleRoot || !dbSession.merkleLeaves) {
          throw new Error("Merkle tree not generated");
        }
        tree = {
          root: dbSession.merkleRoot,
          leaves: dbSession.merkleLeaves as MerkleTree["leaves"],
          levels: (dbSession.merkleLevels || []) as string[][],
          totalNodes: (dbSession.merkleLeaves as MerkleTree["leaves"]).length,
        };
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to fetch session ${sessionId} for Merkle proof: ${err.message}`,
        );
        throw new Error("Session not found");
      }
    }

    return generateMerkleProof(tree, assetIndex);
  },

  async publishOnChain(sessionId: string): Promise<OnChainPublication> {
    // Check in-memory first
    const inMemorySession = inMemorySessions.get(sessionId);
    let merkleRoot: string;

    if (inMemorySession) {
      if (!inMemorySession.merkleTree) {
        throw new Error("Merkle tree required before publishing");
      }
      merkleRoot = inMemorySession.merkleTree.root;
    } else {
      try {
        const [dbSession] = await db
          .select()
          .from(stablecoinReserveSessions)
          .where(eq(stablecoinReserveSessions.id, sessionId));
        if (!dbSession) {
          throw new Error("Session not found");
        }
        if (!dbSession.merkleRoot) {
          throw new Error("Merkle tree required before publishing");
        }
        merkleRoot = dbSession.merkleRoot;
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to fetch session ${sessionId} for on-chain publication: ${err.message}`,
        );
        throw new Error("Session not found");
      }
    }

    const publication = simulateOnChainPublication(merkleRoot);
    const now = new Date();

    // Update in-memory session if exists
    if (inMemorySession) {
      inMemorySession.onChainPublication = publication;
      inMemorySessions.set(sessionId, inMemorySession);
    } else {
      try {
        await db
          .update(stablecoinReserveSessions)
          .set({
            onChainTxHash: publication.txHash,
            blockNumber: publication.blockNumber,
            blockHash: publication.blockHash,
            gasUsed: publication.gasUsed,
            confirmations: publication.confirmations,
            network: publication.network,
            publishedTimestamp: now,
            updatedAt: now,
          })
          .where(eq(stablecoinReserveSessions.id, sessionId));
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to update on-chain publication for session ${sessionId}: ${err.message}`,
        );
      }
    }

    return publication;
  },

  async signWithAuditor(
    sessionId: string,
    auditorName: string = "John Smith, CPA",
  ): Promise<AuditorSignature> {
    // Check in-memory first
    const inMemorySession = inMemorySessions.get(sessionId);
    let merkleRoot: string;
    let totalReserves: string;
    let backingRatio: string;

    if (inMemorySession) {
      if (!inMemorySession.merkleTree) {
        throw new Error("Merkle tree required before signing");
      }
      merkleRoot = inMemorySession.merkleTree.root;
      totalReserves = inMemorySession.reserveSnapshot?.totalReserves?.toString() || "0";
      backingRatio = inMemorySession.reserveSnapshot?.backingRatio?.toString() || "100";
    } else {
      try {
        const [dbSession] = await db
          .select()
          .from(stablecoinReserveSessions)
          .where(eq(stablecoinReserveSessions.id, sessionId));
        if (!dbSession) {
          throw new Error("Session not found");
        }
        if (!dbSession.merkleRoot) {
          throw new Error("Merkle tree required before signing");
        }
        merkleRoot = dbSession.merkleRoot;
        totalReserves = dbSession.totalReserves || "0";
        backingRatio = dbSession.backingRatio || "100";
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to fetch session ${sessionId} for auditor signature: ${err.message}`,
        );
        throw new Error("Session not found");
      }
    }

    const attestationData = JSON.stringify({
      sessionId,
      merkleRoot,
      totalReserves,
      backingRatio,
    });

    const attestationHash = sha256(attestationData);
    const signature = generateAuditorSignature(attestationHash, auditorName);
    const now = new Date();

    // Update in-memory session if exists
    if (inMemorySession) {
      inMemorySession.auditorSignature = signature;
      inMemorySessions.set(sessionId, inMemorySession);
    } else {
      try {
        await db
          .update(stablecoinReserveSessions)
          .set({
            auditorSignature: signature,
            attestationHash,
            updatedAt: now,
          })
          .where(eq(stablecoinReserveSessions.id, sessionId));
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to update auditor signature for session ${sessionId}: ${err.message}`,
        );
      }
    }

    return signature;
  },

  async getAttestationReport(sessionId: string): Promise<AttestationReport> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    const report = generateAttestationReport(session);
    const now = new Date();

    // Check in-memory first
    const inMemorySession = inMemorySessions.get(sessionId);
    if (inMemorySession) {
      inMemorySession.status = "completed";
      inMemorySession.attestationReport = report;
      inMemorySessions.set(sessionId, inMemorySession);
    } else {
      try {
        await db
          .update(stablecoinReserveSessions)
          .set({
            status: "completed",
            attestationHash: report.attestationHash,
            updatedAt: now,
          })
          .where(eq(stablecoinReserveSessions.id, sessionId));
      } catch (err: any) {
        logger.error(
          `[StablecoinReserve] Failed to update session status to completed for ${sessionId}: ${err.message}`,
        );
      }
    }

    return report;
  },

  verifyMerkleProof(proof: MerkleProof): boolean {
    let computedHash = proof.leafHash;
    for (const proofElement of proof.proof) {
      if (proofElement.position === "left") {
        computedHash = sha256(proofElement.hash + computedHash);
      } else {
        computedHash = sha256(computedHash + proofElement.hash);
      }
    }
    return computedHash === proof.root;
  },
};
