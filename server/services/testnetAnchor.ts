/**
 * Testnet Evidence Anchor Service
 *
 * Anchors compliance evidence on blockchain testnets using real transactions.
 * Falls back to simulation mode when wallet is unavailable or transactions fail.
 * Persists all evidence to the database with Merkle trees and certificates.
 */

import { ethers } from "ethers";
import crypto from "crypto";
import { getNetworkConfig, getActiveNetworks } from "./chainConnector/chainConfigs";
import type { ChainNetwork } from "./chainConnector/types";
import { logger } from "../logger";
import { db } from "../db";
import { merkleTrees, merkleProofs, anchoringCertificates } from "@shared/schema";
import { desc, sql, eq } from "drizzle-orm";

interface AnchoredEvidence {
  id: string;
  network: ChainNetwork;
  txHash: string;
  blockNumber: number;
  blockHash: string;
  timestamp: Date;
  evidenceType:
    | "travel_rule"
    | "reserve_proof"
    | "crypto_shred"
    | "audit_trail"
    | "consent"
    | "dsar";
  dataHash: string;
  explorerUrl: string;
  gasUsed: string;
  status: "pending" | "confirmed" | "failed";
  certificateId?: string;
  simulationMode?: boolean;
}

interface EvidencePayload {
  type: string;
  dataHash: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

const BLOCKCHAIN_NETWORK = process.env.BLOCKCHAIN_NETWORK || "testnet";

const TESTNET_RPC_ENDPOINTS: Record<string, string> = {
  "ethereum-sepolia": "https://ethereum-sepolia-rpc.publicnode.com",
  "polygon-amoy": "https://polygon-amoy-bor-rpc.publicnode.com",
  "base-sepolia": "https://base-sepolia-rpc.publicnode.com",
  "arbitrum-sepolia": "https://arbitrum-sepolia-rpc.publicnode.com",
};

const MAINNET_RPC_ENDPOINTS: Record<string, string> = {
  "ethereum-mainnet": "https://ethereum-rpc.publicnode.com",
  "polygon-mainnet": "https://polygon-bor-rpc.publicnode.com",
  "base-mainnet": "https://base-rpc.publicnode.com",
};

const EXPLORER_TX_URLS: Record<string, string> = {
  "ethereum-sepolia": "https://sepolia.etherscan.io/tx/",
  "polygon-amoy": "https://amoy.polygonscan.com/tx/",
  "base-sepolia": "https://sepolia.basescan.org/tx/",
  "arbitrum-sepolia": "https://sepolia.arbiscan.io/tx/",
};

const MAINNET_EXPLORER_TX_URLS: Record<string, string> = {
  "ethereum-mainnet": "https://etherscan.io/tx/",
  "polygon-mainnet": "https://polygonscan.com/tx/",
  "base-mainnet": "https://basescan.org/tx/",
};

function signCertificate(certificateData: Record<string, any>): {
  signature: string;
  signingKeyId: string;
} {
  const signingKey = process.env.FILE_ENCRYPTION_KEY;
  if (!signingKey) {
    return { signature: "", signingKeyId: "none" };
  }
  const canonicalPayload = JSON.stringify({
    certificateId: certificateData.certificateId,
    documentHash: certificateData.documentHash,
    merkleRoot: certificateData.merkleRoot,
    chain: certificateData.chain,
    transactionHash: certificateData.transactionHash,
    blockNumber: certificateData.blockNumber,
    anchoredAt:
      certificateData.anchoredAt instanceof Date
        ? certificateData.anchoredAt.toISOString()
        : certificateData.anchoredAt,
  });
  const hmac = crypto.createHmac("sha256", signingKey);
  hmac.update(canonicalPayload);
  return {
    signature: hmac.digest("hex"),
    signingKeyId: "halogate-primary-v1",
  };
}

export { signCertificate };

class TestnetAnchorService {
  private wallet: ethers.Wallet | null = null;
  private providers: Map<string, ethers.JsonRpcProvider> = new Map();
  private anchoredEvidence: Map<string, AnchoredEvidence> = new Map();
  private initialized: boolean = false;
  private dbLoaded: boolean = false;

  constructor() {
    this.initializeProviders();
    if (BLOCKCHAIN_NETWORK === "mainnet") {
      logger.warn(
        "[TestnetAnchor] MAINNET MODE ACTIVE - Real blockchain transactions will incur gas costs",
      );
    }
  }

  private initializeProviders(): void {
    const rpcEndpoints =
      BLOCKCHAIN_NETWORK === "mainnet" ? MAINNET_RPC_ENDPOINTS : TESTNET_RPC_ENDPOINTS;
    for (const [network, rpcUrl] of Object.entries(rpcEndpoints)) {
      try {
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        this.providers.set(network, provider);
      } catch (error: any) {
        logger.warn(`[TestnetAnchor] Failed to initialize provider for ${network}:`, error.message);
      }
    }
  }

  private initializeWallet(): boolean {
    if (this.wallet) return true;

    const privateKey = process.env.TESTNET_WALLET_PRIVATE_KEY;
    if (!privateKey) {
      logger.warn("[TestnetAnchor] TESTNET_WALLET_PRIVATE_KEY not set - simulation mode active");
      return false;
    }

    try {
      this.wallet = new ethers.Wallet(privateKey);
      this.initialized = true;
      logger.info("[TestnetAnchor] Wallet initialized:", this.wallet.address);
      return true;
    } catch (error: any) {
      logger.error("[TestnetAnchor] Failed to initialize wallet:", error.message);
      return false;
    }
  }

  isReady(): boolean {
    return this.initializeWallet();
  }

  isSimulationMode(): boolean {
    return !this.initializeWallet();
  }

  getWalletAddress(): string | null {
    if (!this.initializeWallet())
      return (
        "0xSimulation_" +
        crypto.createHash("sha256").update("halogate-demo").digest("hex").slice(0, 34)
      );
    return this.wallet!.address;
  }

  getActiveNetwork(): string {
    return BLOCKCHAIN_NETWORK;
  }

  getSupportedTestnets(): string[] {
    return Object.keys(TESTNET_RPC_ENDPOINTS);
  }

  getSupportedNetworks(): string[] {
    return BLOCKCHAIN_NETWORK === "mainnet"
      ? Object.keys(MAINNET_RPC_ENDPOINTS)
      : Object.keys(TESTNET_RPC_ENDPOINTS);
  }

  async getWalletBalances(): Promise<Record<string, string>> {
    const activeEndpoints =
      BLOCKCHAIN_NETWORK === "mainnet" ? MAINNET_RPC_ENDPOINTS : TESTNET_RPC_ENDPOINTS;
    if (!this.initializeWallet()) {
      const simBalances: Record<string, string> = {};
      for (const network of Object.keys(activeEndpoints)) {
        simBalances[network] = "simulation";
      }
      return simBalances;
    }

    const balances: Record<string, string> = {};

    for (const [network, provider] of Array.from(this.providers.entries())) {
      try {
        const connectedWallet = this.wallet!.connect(provider);
        const balance = await provider.getBalance(connectedWallet.address);
        balances[network] = ethers.formatEther(balance);
      } catch (error: any) {
        balances[network] = "error";
      }
    }

    return balances;
  }

  private generateEvidenceId(): string {
    return `ev_${Date.now()}_${crypto.randomBytes(8).toString("hex")}`;
  }

  private hashEvidence(payload: EvidencePayload): string {
    const json = JSON.stringify(payload, Object.keys(payload).sort());
    return "0x" + crypto.createHash("sha256").update(json).digest("hex");
  }

  private generateSimulatedTxHash(): string {
    return "0x" + crypto.randomBytes(32).toString("hex");
  }

  private generateSimulatedBlockHash(): string {
    return "0x" + crypto.randomBytes(32).toString("hex");
  }

  private generateSimulatedBlockNumber(network: string): number {
    const baselines: Record<string, number> = {
      "ethereum-sepolia": 7200000,
      "polygon-amoy": 14500000,
      "base-sepolia": 19800000,
      "arbitrum-sepolia": 95000000,
      "ethereum-mainnet": 21000000,
      "polygon-mainnet": 65000000,
      "base-mainnet": 25000000,
    };
    const networkOffset = network.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 50000;
    return (baselines[network] || 7000000) + networkOffset;
  }

  private async persistToMerkleTree(
    evidence: AnchoredEvidence,
    title?: string,
    blockTimestamp?: Date | null,
    timestampSource?: string,
  ): Promise<string | null> {
    try {
      const isSimulated = evidence.simulationMode === true;
      const leafHash = evidence.dataHash.startsWith("0x")
        ? evidence.dataHash.slice(2)
        : evidence.dataHash;
      const leaves = [
        {
          hash: leafHash,
          title: title || `${evidence.evidenceType.replace(/_/g, " ")} evidence`,
          type: evidence.evidenceType,
        },
      ];

      const treeRoot = crypto.createHash("sha256").update(leafHash).digest("hex");
      const treeDepth = 0;

      const treeType = isSimulated ? `${evidence.evidenceType}:simulated` : evidence.evidenceType;

      const [insertedTree] = await db
        .insert(merkleTrees)
        .values({
          orgId: null,
          anchorId: null,
          treeType,
          merkleRoot: treeRoot,
          leafCount: 1,
          treeDepth,
          hashAlgorithm: "sha256",
          chain: evidence.network,
          transactionHash: evidence.txHash,
          blockNumber: String(evidence.blockNumber),
          explorerUrl: isSimulated ? `SIMULATED:${evidence.explorerUrl}` : evidence.explorerUrl,
          anchoredAt: evidence.timestamp,
        })
        .returning({ id: merkleTrees.id });

      const treeId = insertedTree.id;

      const proofPath: Array<{ hash: string; position: "left" | "right" }> = [];

      const [insertedProof] = await db
        .insert(merkleProofs)
        .values({
          treeId,
          leafIndex: 0,
          documentHash: leafHash,
          documentTitle: title || `${evidence.evidenceType.replace(/_/g, " ")} evidence`,
          documentType: evidence.evidenceType,
          proofPath,
          verified: !isSimulated,
        })
        .returning({ id: merkleProofs.id });

      const proofId = insertedProof.id;
      const certTimestamp = Date.now();
      const certificateId = isSimulated
        ? `HG-SIM-${treeId}-${proofId}-${certTimestamp}`
        : `HG-CERT-${treeId}-${proofId}-${certTimestamp}`;

      const certData = {
        certificateId,
        documentHash: leafHash,
        merkleRoot: treeRoot,
        chain: evidence.network,
        transactionHash: evidence.txHash,
        blockNumber: String(evidence.blockNumber),
        anchoredAt: evidence.timestamp,
      };
      const { signature, signingKeyId } = signCertificate(certData);

      await db.insert(anchoringCertificates).values({
        certificateId,
        treeId,
        proofId,
        orgId: null,
        documentHash: leafHash,
        documentTitle: isSimulated
          ? `[SIMULATED] ${title || `${evidence.evidenceType.replace(/_/g, " ")} evidence`}`
          : title || `${evidence.evidenceType.replace(/_/g, " ")} evidence`,
        merkleRoot: treeRoot,
        proofPath,
        chain: evidence.network,
        transactionHash: evidence.txHash,
        blockNumber: String(evidence.blockNumber),
        explorerUrl: isSimulated ? `SIMULATED:${evidence.explorerUrl}` : evidence.explorerUrl,
        hashAlgorithm: "sha256",
        anchoredAt: evidence.timestamp,
        verificationUrl: isSimulated ? "SIMULATION_MODE:not_anchored_on_chain" : null,
        signature,
        signatureAlgorithm: "hmac-sha256",
        signingKeyId,
        blockTimestamp: blockTimestamp || null,
        timestampSource: timestampSource || (isSimulated ? "server" : "blockchain"),
      });

      logger.info(
        `[TestnetAnchor] Persisted to DB: tree=${treeId}, proof=${proofId}, cert=${certificateId}, simulated=${isSimulated}`,
      );
      return certificateId;
    } catch (error: any) {
      logger.error(`[TestnetAnchor] Failed to persist to Merkle tree:`, error.message);
      return null;
    }
  }

  async anchorEvidence(
    evidenceType: AnchoredEvidence["evidenceType"],
    data: Record<string, unknown>,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredEvidence | null> {
    const evidenceId = this.generateEvidenceId();
    const timestamp = Date.now();

    const payload: EvidencePayload = {
      type: evidenceType,
      dataHash: this.hashEvidence({
        type: evidenceType,
        dataHash: JSON.stringify(data),
        timestamp,
      }),
      timestamp,
      metadata: {
        platform: "halogate",
        version: "1.0",
        ...data,
      },
    };

    const dataHash = this.hashEvidence(payload);

    const walletReady = this.initializeWallet();
    const provider = this.providers.get(network);

    if (walletReady && provider) {
      try {
        const connectedWallet = this.wallet!.connect(provider);

        const feeData = await provider.getFeeData();
        const nonce = await provider.getTransactionCount(connectedWallet.address);

        const txData = ethers.hexlify(
          ethers.toUtf8Bytes(
            JSON.stringify({
              halogate: true,
              evidenceId,
              type: evidenceType,
              dataHash,
              timestamp,
            }),
          ),
        );

        const tx = await connectedWallet.sendTransaction({
          to: connectedWallet.address,
          value: BigInt(0),
          data: txData,
          gasLimit: BigInt(50000),
          maxFeePerGas: feeData.maxFeePerGas || ethers.parseUnits("20", "gwei"),
          maxPriorityFeePerGas: feeData.maxPriorityFeePerGas || ethers.parseUnits("1", "gwei"),
          nonce,
        });

        logger.info(`[TestnetAnchor] Transaction sent: ${tx.hash}`);

        const pendingEvidence: AnchoredEvidence = {
          id: evidenceId,
          network,
          txHash: tx.hash,
          blockNumber: 0,
          blockHash: "",
          timestamp: new Date(),
          evidenceType,
          dataHash,
          explorerUrl:
            (BLOCKCHAIN_NETWORK === "mainnet"
              ? MAINNET_EXPLORER_TX_URLS[network] || ""
              : EXPLORER_TX_URLS[network] || "") + tx.hash,
          gasUsed: "0",
          status: "pending",
          simulationMode: false,
        };

        this.anchoredEvidence.set(evidenceId, pendingEvidence);

        const receipt = await tx.wait();

        if (receipt && receipt.status === 1) {
          const block = await provider.getBlock(receipt.blockNumber);
          const blockTimestamp = block ? new Date(block.timestamp * 1000) : null;

          const confirmedEvidence: AnchoredEvidence = {
            ...pendingEvidence,
            blockNumber: receipt.blockNumber,
            blockHash: receipt.blockHash,
            gasUsed: receipt.gasUsed.toString(),
            status: "confirmed",
          };

          const certId = await this.persistToMerkleTree(
            confirmedEvidence,
            data.title as string,
            blockTimestamp,
            "blockchain",
          );
          confirmedEvidence.certificateId = certId || undefined;

          this.anchoredEvidence.set(evidenceId, confirmedEvidence);
          logger.info(
            `[TestnetAnchor] Evidence anchored on-chain: ${evidenceId} in block ${receipt.blockNumber}`,
          );

          return confirmedEvidence;
        } else {
          const failedEvidence: AnchoredEvidence = {
            ...pendingEvidence,
            status: "failed",
          };
          this.anchoredEvidence.set(evidenceId, failedEvidence);
          return failedEvidence;
        }
      } catch (error: any) {
        logger.warn(
          `[TestnetAnchor] Live anchor failed, falling back to simulation:`,
          error.message,
        );
      }
    }

    return this.simulateAnchor(evidenceId, evidenceType, dataHash, network, data.title as string);
  }

  private async simulateAnchor(
    evidenceId: string,
    evidenceType: AnchoredEvidence["evidenceType"],
    dataHash: string,
    network: ChainNetwork,
    title?: string,
  ): Promise<AnchoredEvidence> {
    const txHash = this.generateSimulatedTxHash();
    const blockNumber = this.generateSimulatedBlockNumber(network);
    const blockHash = this.generateSimulatedBlockHash();
    const activeExplorerUrls =
      BLOCKCHAIN_NETWORK === "mainnet" ? MAINNET_EXPLORER_TX_URLS : EXPLORER_TX_URLS;
    const defaultExplorer =
      BLOCKCHAIN_NETWORK === "mainnet"
        ? MAINNET_EXPLORER_TX_URLS["ethereum-mainnet"]
        : EXPLORER_TX_URLS["ethereum-sepolia"];
    const explorerUrl = (activeExplorerUrls[network] || defaultExplorer) + txHash;

    const evidence: AnchoredEvidence = {
      id: evidenceId,
      network,
      txHash,
      blockNumber,
      blockHash,
      timestamp: new Date(),
      evidenceType,
      dataHash,
      explorerUrl,
      gasUsed: "21000",
      status: "confirmed",
      simulationMode: true,
    };

    const certId = await this.persistToMerkleTree(evidence, title, null, "server");
    evidence.certificateId = certId || undefined;

    this.anchoredEvidence.set(evidenceId, evidence);
    logger.info(`[TestnetAnchor] Evidence anchored (simulation): ${evidenceId}, cert=${certId}`);

    return evidence;
  }

  async anchorTravelRuleEvidence(
    originatorWallet: string,
    beneficiaryWallet: string,
    amount: string,
    asset: string,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredEvidence | null> {
    return this.anchorEvidence(
      "travel_rule",
      {
        title: `Travel Rule: ${amount} ${asset}`,
        originatorHash: crypto
          .createHash("sha256")
          .update(originatorWallet)
          .digest("hex")
          .slice(0, 16),
        beneficiaryHash: crypto
          .createHash("sha256")
          .update(beneficiaryWallet)
          .digest("hex")
          .slice(0, 16),
        amount,
        asset,
        complianceCheck: "passed",
      },
      network,
    );
  }

  async anchorReserveProofEvidence(
    stablecoinAddress: string,
    reserveAddresses: string[],
    totalReserve: string,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredEvidence | null> {
    return this.anchorEvidence(
      "reserve_proof",
      {
        title: `Reserve Proof: ${totalReserve}`,
        stablecoinHash: crypto
          .createHash("sha256")
          .update(stablecoinAddress)
          .digest("hex")
          .slice(0, 16),
        reserveCount: reserveAddresses.length,
        totalReserve,
        attestedAt: new Date().toISOString(),
      },
      network,
    );
  }

  async anchorCryptoShredEvidence(
    keyId: string,
    encryptedDataHash: string,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredEvidence | null> {
    return this.anchorEvidence(
      "crypto_shred",
      {
        title: `Crypto Shred: ${keyId}`,
        keyIdHash: crypto.createHash("sha256").update(keyId).digest("hex").slice(0, 16),
        encryptedDataHash: encryptedDataHash.slice(0, 32),
        shreddedAt: new Date().toISOString(),
        verifiable: true,
      },
      network,
    );
  }

  async anchorDSAREvidence(
    requestId: string,
    requestType: string,
    completedAt: Date,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredEvidence | null> {
    return this.anchorEvidence(
      "dsar",
      {
        title: `DSAR: ${requestType} - ${requestId}`,
        requestIdHash: crypto.createHash("sha256").update(requestId).digest("hex").slice(0, 16),
        requestType,
        completedAt: completedAt.toISOString(),
      },
      network,
    );
  }

  async anchorConsentEvidence(
    consentId: string,
    dataSubjectHash: string,
    purposes: string[],
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredEvidence | null> {
    return this.anchorEvidence(
      "consent",
      {
        title: `Consent: ${purposes.join(", ")}`,
        consentIdHash: crypto.createHash("sha256").update(consentId).digest("hex").slice(0, 16),
        dataSubjectHash: dataSubjectHash.slice(0, 16),
        purposes,
        recordedAt: new Date().toISOString(),
      },
      network,
    );
  }

  private async loadFromDb(): Promise<void> {
    if (this.dbLoaded) return;
    try {
      const certs = await db
        .select()
        .from(anchoringCertificates)
        .orderBy(desc(anchoringCertificates.issuedAt))
        .limit(100);
      for (const cert of certs) {
        const evidenceId = `ev_db_${cert.id}`;
        if (!this.anchoredEvidence.has(evidenceId)) {
          this.anchoredEvidence.set(evidenceId, {
            id: evidenceId,
            network: (cert.chain || "ethereum-sepolia") as ChainNetwork,
            txHash: cert.transactionHash || "",
            blockNumber: parseInt(cert.blockNumber || "0", 10),
            blockHash: "",
            timestamp: cert.anchoredAt || cert.issuedAt || new Date(),
            evidenceType: "audit_trail",
            dataHash: cert.documentHash || "",
            explorerUrl: cert.explorerUrl || "",
            gasUsed: "21000",
            status: "confirmed",
            certificateId: cert.certificateId,
          });
        }
      }
      this.dbLoaded = true;
      logger.info(`[TestnetAnchor] Loaded ${certs.length} records from DB`);
    } catch (error: any) {
      logger.warn(`[TestnetAnchor] Failed to load from DB:`, error.message);
    }
  }

  getAnchoredEvidence(id: string): AnchoredEvidence | undefined {
    return this.anchoredEvidence.get(id);
  }

  async getAllAnchoredEvidenceFromDb(): Promise<AnchoredEvidence[]> {
    await this.loadFromDb();
    return Array.from(this.anchoredEvidence.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }

  getAllAnchoredEvidence(): AnchoredEvidence[] {
    return Array.from(this.anchoredEvidence.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }

  getRecentEvidence(limit: number = 10): AnchoredEvidence[] {
    return this.getAllAnchoredEvidence().slice(0, limit);
  }

  getEvidenceByType(type: AnchoredEvidence["evidenceType"]): AnchoredEvidence[] {
    return this.getAllAnchoredEvidence().filter((e) => e.evidenceType === type);
  }

  async getDbStats(): Promise<{
    total: number;
    confirmed: number;
    pending: number;
    failed: number;
    byNetwork: Record<string, number>;
    byType: Record<string, number>;
  }> {
    try {
      const [treeCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleTrees);
      const [certCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(anchoringCertificates);

      const trees = await db
        .select({
          chain: merkleTrees.chain,
          treeType: merkleTrees.treeType,
        })
        .from(merkleTrees);

      const byNetwork: Record<string, number> = {};
      const byType: Record<string, number> = {};
      for (const t of trees) {
        const chain = t.chain || "ethereum-sepolia";
        byNetwork[chain] = (byNetwork[chain] || 0) + 1;
        const tp = t.treeType || "audit_trail";
        byType[tp] = (byType[tp] || 0) + 1;
      }

      const total = Number(treeCount?.count || 0);
      return {
        total,
        confirmed: total,
        pending: 0,
        failed: 0,
        byNetwork,
        byType,
      };
    } catch (error: any) {
      logger.warn(`[TestnetAnchor] Failed to get DB stats:`, error.message);
      return this.getStats();
    }
  }

  getStats(): {
    total: number;
    confirmed: number;
    pending: number;
    failed: number;
    byNetwork: Record<string, number>;
    byType: Record<string, number>;
  } {
    const all = this.getAllAnchoredEvidence();
    const byNetwork: Record<string, number> = {};
    const byType: Record<string, number> = {};

    for (const e of all) {
      byNetwork[e.network] = (byNetwork[e.network] || 0) + 1;
      byType[e.evidenceType] = (byType[e.evidenceType] || 0) + 1;
    }

    return {
      total: all.length,
      confirmed: all.filter((e) => e.status === "confirmed").length,
      pending: all.filter((e) => e.status === "pending").length,
      failed: all.filter((e) => e.status === "failed").length,
      byNetwork,
      byType,
    };
  }
}

export const testnetAnchorService = new TestnetAnchorService();
