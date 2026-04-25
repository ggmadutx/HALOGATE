/**
 * Auto-Anchoring Service
 *
 * Listens for compliance events and automatically anchors evidence on blockchain testnets.
 * Provides immutable, verifiable proof of compliance actions.
 */

import crypto from "crypto";
import { testnetAnchorService } from "./testnetAnchor";
import {
  platformEvents,
  PLATFORM_EVENTS,
  PlatformEventData,
  DSAREventData,
  ConsentEventData,
  IncidentEventData,
  ReadinessPathEventData,
  PlaybookEventData,
  CryptoShredEventData,
  TravelRuleEventData,
  ReserveProofEventData,
  AuditReadinessEventData,
  ControlEventData,
} from "../events/events";
import { db } from "../db";
import { chainEvidence as chainEvidenceTable } from "@shared/schema";
import { evidenceChainEntries } from "@shared/schema-audit-phase4";
import { desc, eq, and, isNotNull } from "drizzle-orm";
import type { ChainNetwork } from "./chainConnector/types";
import { logger } from "../logger";

interface AnchoringConfig {
  enabled: boolean;
  defaultNetwork: ChainNetwork;
  anchorDSAR: boolean;
  anchorConsent: boolean;
  anchorCryptoShred: boolean;
  anchorControlVerification: boolean;
  anchorIncidents: boolean;
  anchorAuditEvents: boolean;
}

interface AnchoredRecord {
  eventType: string;
  orgId: string;
  evidenceId: string;
  txHash: string;
  blockNumber: number;
  network: ChainNetwork;
  explorerUrl: string;
  timestamp: Date;
  status: "pending" | "confirmed" | "failed";
  metadata: Record<string, unknown>;
}

class AutoAnchoringService {
  private config: AnchoringConfig;
  private anchoredRecords: Map<string, AnchoredRecord> = new Map();
  private isListening: boolean = false;
  private anchoringQueue: Array<{ event: PlatformEventData; retries: number }> = [];
  private processingQueue: boolean = false;

  constructor() {
    this.config = {
      enabled: true,
      defaultNetwork: "ethereum-sepolia",
      anchorDSAR: true,
      anchorConsent: true,
      anchorCryptoShred: true,
      anchorControlVerification: true,
      anchorIncidents: true,
      anchorAuditEvents: true,
    };
  }

  initialize(): void {
    if (this.isListening) {
      logger.info("[AutoAnchoring] Already initialized");
      return;
    }

    const walletAvailable = testnetAnchorService.isReady();
    if (!walletAvailable) {
      logger.info(
        "[AutoAnchoring] Testnet wallet not configured - operating in Simulation/Bridge-only mode",
      );
    }

    logger.info("[AutoAnchoring] Initializing event listeners...");
    this.registerEventListeners();
    this.isListening = true;
    logger.info("[AutoAnchoring] Event listeners registered - auto-anchoring active");
  }

  private registerEventListeners(): void {
    platformEvents.on(PLATFORM_EVENTS.DSAR_COMPLETED, (event) => this.handleDSARCompleted(event));
    platformEvents.on(PLATFORM_EVENTS.CONSENT_RECORDED, (event) =>
      this.handleConsentRecorded(event),
    );
    platformEvents.on(PLATFORM_EVENTS.CONSENT_WITHDRAWN, (event) =>
      this.handleConsentWithdrawn(event),
    );
    platformEvents.on(PLATFORM_EVENTS.INCIDENT_RESOLVED, (event) =>
      this.handleIncidentResolved(event),
    );
    platformEvents.on(PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED, (event) =>
      this.handleControlVerified(event),
    );
    platformEvents.on(PLATFORM_EVENTS.READINESS_PATH_COMPLETED, (event) =>
      this.handleReadinessCompleted(event),
    );
    platformEvents.on(PLATFORM_EVENTS.PLAYBOOK_COMPLETED, (event) =>
      this.handlePlaybookCompleted(event),
    );
    platformEvents.on(PLATFORM_EVENTS.CRYPTO_SHRED_COMPLETED, (event) =>
      this.handleCryptoShredCompleted(event),
    );
    platformEvents.on(PLATFORM_EVENTS.CRYPTO_SHRED_KEY_DESTROYED, (event) =>
      this.handleCryptoShredCompleted(event),
    );
    platformEvents.on(PLATFORM_EVENTS.CONTROL_VERIFIED, (event) =>
      this.handleControlVerified(event),
    );
    platformEvents.on(PLATFORM_EVENTS.CONTROL_IMPLEMENTED, (event) =>
      this.handleControlVerified(event),
    );
    platformEvents.on(PLATFORM_EVENTS.TRAVEL_RULE_VERIFIED, (event) =>
      this.handleTravelRuleVerified(event),
    );
    platformEvents.on(PLATFORM_EVENTS.RESERVE_PROOF_ATTESTED, (event) =>
      this.handleReserveProofAttested(event),
    );
    platformEvents.on(PLATFORM_EVENTS.LOGIC_TRACE_RECORDED, (event) =>
      this.handleLogicTraceRecorded(event),
    );
    platformEvents.on("governance.critical_decision", (event) =>
      this.handleCriticalGovernanceDecision(event),
    );
  }

  private async queueAnchoringTask(event: PlatformEventData): Promise<void> {
    this.anchoringQueue.push({ event, retries: 0 });
    if (!this.processingQueue) {
      this.processQueue();
    }
  }

  private async processQueue(): Promise<void> {
    if (this.processingQueue || this.anchoringQueue.length === 0) return;

    this.processingQueue = true;

    while (this.anchoringQueue.length > 0) {
      const task = this.anchoringQueue.shift();
      if (!task) continue;

      try {
        await this.processAnchoringEvent(task.event);
      } catch (error: any) {
        logger.error(`[AutoAnchoring] Failed to anchor event: ${error.message}`);
        if (task.retries < 3) {
          task.retries++;
          this.anchoringQueue.push(task);
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    this.processingQueue = false;
  }

  private async processAnchoringEvent(event: PlatformEventData): Promise<void> {
    logger.info(`[AutoAnchoring] Processing event: ${event.type}`);
  }

  private async handleDSARCompleted(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorDSAR) return;

    const data = event.data as unknown as DSAREventData;
    logger.info(
      `[AutoAnchoring] DSAR completed - anchoring proof for request ${data.ticketNumber || data.id}`,
    );

    try {
      const result = await testnetAnchorService.anchorDSAREvidence(
        data.id || data.ticketNumber || `DSAR-${Date.now()}`,
        data.type || "access",
        new Date(),
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] DSAR evidence anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor DSAR: ${error.message}`);
    }
  }

  private async handleConsentRecorded(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorConsent) return;

    const data = event.data as unknown as ConsentEventData;
    logger.info(
      `[AutoAnchoring] Consent recorded - anchoring proof for ${data.id || "new consent"}`,
    );

    try {
      const result = await testnetAnchorService.anchorConsentEvidence(
        data.id || `CONSENT-${Date.now()}`,
        data.userId || "anonymous",
        data.purposes || ["general"],
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Consent evidence anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor consent: ${error.message}`);
    }
  }

  private async handleConsentWithdrawn(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorConsent) return;

    const data = event.data as unknown as ConsentEventData;
    logger.info(
      `[AutoAnchoring] Consent withdrawn - anchoring proof for ${data.id || "consent withdrawal"}`,
    );

    try {
      const result = await testnetAnchorService.anchorConsentEvidence(
        data.id || `CONSENT-WITHDRAW-${Date.now()}`,
        data.userId || "anonymous",
        ["withdrawal"],
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Consent withdrawal anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor consent withdrawal: ${error.message}`);
    }
  }

  private async handleIncidentResolved(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorIncidents) return;

    const data = event.data as unknown as IncidentEventData;
    logger.info(`[AutoAnchoring] Incident resolved - anchoring proof for ${data.id}`);

    try {
      const result = await testnetAnchorService.anchorEvidence(
        "audit_trail",
        {
          incidentId: data.id,
          title: data.title,
          severity: data.severity,
          resolvedAt: new Date().toISOString(),
          resolution: data.resolution || "resolved",
        },
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Incident resolution anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor incident: ${error.message}`);
    }
  }

  private async handleControlVerified(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorControlVerification) return;

    const data = event.data as unknown as ControlEventData;
    const controlId = data.controlId || (data as any).gapId || data.id;
    const controlName = data.controlName || (data as any).title || (data as any).name;
    const status = data.status || "verified";

    logger.info(`[AutoAnchoring] Control verified - anchoring proof for ${controlId || "control"}`);

    try {
      const result = await testnetAnchorService.anchorEvidence(
        "audit_trail",
        {
          controlId: controlId,
          controlName: controlName,
          framework: data.framework,
          status: status,
          verifiedAt: new Date().toISOString(),
          verificationStatus: "verified",
        },
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Control verification anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor control verification: ${error.message}`);
    }
  }

  private async handleReadinessCompleted(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorAuditEvents) return;

    const data = event.data as unknown as ReadinessPathEventData;
    logger.info(`[AutoAnchoring] Readiness path completed - anchoring proof for ${data.pathName}`);

    try {
      const result = await testnetAnchorService.anchorEvidence(
        "audit_trail",
        {
          pathId: data.pathId,
          pathName: data.pathName,
          framework: data.framework,
          completedAt: new Date().toISOString(),
          progressPercent: 100,
        },
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Readiness completion anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor readiness completion: ${error.message}`);
    }
  }

  private async handlePlaybookCompleted(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorAuditEvents) return;

    const data = event.data as unknown as PlaybookEventData;
    logger.info(`[AutoAnchoring] Playbook completed - anchoring proof for ${data.playbookName}`);

    try {
      const result = await testnetAnchorService.anchorEvidence(
        "audit_trail",
        {
          playbookId: data.playbookId,
          playbookName: data.playbookName,
          totalSteps: data.totalSteps,
          completedSteps: data.completedSteps,
          completedAt: new Date().toISOString(),
        },
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Playbook completion anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor playbook completion: ${error.message}`);
    }
  }

  private async handleCryptoShredCompleted(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled || !this.config.anchorCryptoShred) return;

    const data = event.data as unknown as CryptoShredEventData;
    logger.info(`[AutoAnchoring] Crypto-shred completed - anchoring proof for key ${data.keyId}`);

    try {
      const result = await testnetAnchorService.anchorCryptoShredEvidence(
        data.keyId || `KEY-${Date.now()}`,
        data.encryptedDataHash || "deletion-proof",
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Crypto-shred anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor crypto-shred: ${error.message}`);
    }
  }

  private async handleTravelRuleVerified(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled) return;

    const data = event.data as unknown as TravelRuleEventData;
    logger.info(
      `[AutoAnchoring] Travel Rule verified - anchoring proof for transfer ${data.transferId}`,
    );

    try {
      const result = await testnetAnchorService.anchorTravelRuleEvidence(
        data.originatorWallet || "0x0000000000000000000000000000000000000001",
        data.beneficiaryWallet || "0x0000000000000000000000000000000000000002",
        data.amount || "0",
        data.asset || "ETH",
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Travel Rule anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor travel rule: ${error.message}`);
    }
  }

  private async handleReserveProofAttested(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled) return;

    const data = event.data as unknown as ReserveProofEventData;
    logger.info(
      `[AutoAnchoring] Reserve proof attested - anchoring proof for ${data.attestationId}`,
    );

    try {
      const result = await testnetAnchorService.anchorReserveProofEvidence(
        data.stablecoinAddress || "0x0000000000000000000000000000000000000001",
        data.reserveAddresses || [],
        data.totalReserves || "0",
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Reserve proof anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor reserve proof: ${error.message}`);
    }
  }

  private async handleCriticalGovernanceDecision(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled) return;

    const data = event.data as any;
    logger.info(
      `[AutoAnchoring] CRITICAL GOVERNANCE DECISION - Anchoring immediately: ${data.action}`,
    );

    try {
      const result = await testnetAnchorService.anchorEvidence(
        "governance_proof",
        {
          agentId: data.agentId,
          action: data.action,
          decisionHash: data.integrityHash,
          timestamp: new Date().toISOString(),
        },
        this.config.defaultNetwork,
      );

      if (result) {
        await this.storeAnchoredRecord(event, result);
        logger.info(`[AutoAnchoring] Critical governance decision anchored: ${result.explorerUrl}`);
      }
    } catch (error: any) {
      logger.error(
        `[AutoAnchoring] Failed to anchor critical governance decision: ${error.message}`,
      );
    }
  }

  private async handleLogicTraceRecorded(event: PlatformEventData): Promise<void> {
    if (!this.config.enabled) return;

    const data = event.data as any;
    logger.info(
      `[AutoAnchoring] Logic trace recorded - bridging to evidence chain for Bitcoin anchoring`,
    );

    try {
      // Bridge logic traces directly to the monthly Bitcoin anchoring pipeline
      // We use a dedicated entry that doesn't necessarily need a testnet anchor first
      const record: AnchoredRecord = {
        eventType: "logic_trace",
        orgId: event.orgId,
        evidenceId: data.telemetryId || `TR-${Date.now()}`,
        txHash: "", // Pending Bitcoin anchoring
        blockNumber: 0,
        network: this.config.defaultNetwork,
        explorerUrl: "",
        timestamp: event.timestamp,
        status: "pending",
        metadata: data.metadata || {},
      };

      await this.bridgeToEvidenceChain(record);
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to bridge logic trace: ${error.message}`);
    }
  }

  async anchorCryptoShredEvent(
    keyId: string,
    encryptedDataHash: string,
    orgId: string,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredRecord | null> {
    if (!this.config.enabled || !this.config.anchorCryptoShred) return null;

    logger.info(`[AutoAnchoring] Crypto-shred event - anchoring proof for key ${keyId}`);

    try {
      const result = await testnetAnchorService.anchorCryptoShredEvidence(
        keyId,
        encryptedDataHash,
        network,
      );

      if (result) {
        const record: AnchoredRecord = {
          eventType: "crypto_shred",
          orgId,
          evidenceId: result.id,
          txHash: result.txHash,
          blockNumber: result.blockNumber,
          network: result.network,
          explorerUrl: result.explorerUrl,
          timestamp: result.timestamp,
          status: result.status,
          metadata: { keyId, encryptedDataHash },
        };

        this.anchoredRecords.set(result.id, record);
        await this.persistToDatabase(record);

        logger.info(`[AutoAnchoring] Crypto-shred evidence anchored: ${result.explorerUrl}`);
        return record;
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor crypto-shred: ${error.message}`);
    }

    return null;
  }

  async anchorTravelRuleEvent(
    originatorWallet: string,
    beneficiaryWallet: string,
    amount: string,
    asset: string,
    orgId: string,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredRecord | null> {
    logger.info(`[AutoAnchoring] Travel Rule event - anchoring proof`);

    try {
      const result = await testnetAnchorService.anchorTravelRuleEvidence(
        originatorWallet,
        beneficiaryWallet,
        amount,
        asset,
        network,
      );

      if (result) {
        const record: AnchoredRecord = {
          eventType: "travel_rule",
          orgId,
          evidenceId: result.id,
          txHash: result.txHash,
          blockNumber: result.blockNumber,
          network: result.network,
          explorerUrl: result.explorerUrl,
          timestamp: result.timestamp,
          status: result.status,
          metadata: { amount, asset },
        };

        this.anchoredRecords.set(result.id, record);
        await this.persistToDatabase(record);

        logger.info(`[AutoAnchoring] Travel Rule evidence anchored: ${result.explorerUrl}`);
        return record;
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor travel rule: ${error.message}`);
    }

    return null;
  }

  async anchorReserveProofEvent(
    stablecoinAddress: string,
    reserveAddresses: string[],
    totalReserve: string,
    orgId: string,
    network: ChainNetwork = "ethereum-sepolia",
  ): Promise<AnchoredRecord | null> {
    logger.info(`[AutoAnchoring] Reserve Proof event - anchoring proof`);

    try {
      const result = await testnetAnchorService.anchorReserveProofEvidence(
        stablecoinAddress,
        reserveAddresses,
        totalReserve,
        network,
      );

      if (result) {
        const record: AnchoredRecord = {
          eventType: "reserve_proof",
          orgId,
          evidenceId: result.id,
          txHash: result.txHash,
          blockNumber: result.blockNumber,
          network: result.network,
          explorerUrl: result.explorerUrl,
          timestamp: result.timestamp,
          status: result.status,
          metadata: { stablecoinAddress, totalReserve, reserveCount: reserveAddresses.length },
        };

        this.anchoredRecords.set(result.id, record);
        await this.persistToDatabase(record);

        logger.info(`[AutoAnchoring] Reserve Proof evidence anchored: ${result.explorerUrl}`);
        return record;
      }
    } catch (error: any) {
      logger.error(`[AutoAnchoring] Failed to anchor reserve proof: ${error.message}`);
    }

    return null;
  }

  private async storeAnchoredRecord(event: PlatformEventData, result: any): Promise<void> {
    const record: AnchoredRecord = {
      eventType: event.type,
      orgId: event.orgId,
      evidenceId: result.id,
      txHash: result.txHash,
      blockNumber: result.blockNumber,
      network: result.network,
      explorerUrl: result.explorerUrl,
      timestamp: result.timestamp,
      status: result.status,
      metadata: event.data,
    };

    this.anchoredRecords.set(result.id, record);
    await this.persistToDatabase(record);
  }

  private async lookupPreviousHash(orgId: string): Promise<string | null> {
    try {
      if (!orgId) return null;
      const [mostRecent] = await db
        .select({ dataHash: chainEvidenceTable.dataHash })
        .from(chainEvidenceTable)
        .where(eq(chainEvidenceTable.orgProfileId, orgId))
        .orderBy(desc(chainEvidenceTable.createdAt))
        .limit(1);
      return mostRecent?.dataHash || null;
    } catch (error: any) {
      logger.warn(
        `[AutoAnchoring] Failed to lookup previous hash for org ${orgId}: ${error.message}`,
      );
      return null;
    }
  }

  private async persistToDatabase(record: AnchoredRecord): Promise<void> {
    try {
      const complianceUseMap: Record<string, string> = {
        "dsar.completed": "dsar_completion",
        "consent.recorded": "consent_recording",
        "consent.withdrawn": "consent_withdrawal",
        "incident.resolved": "incident_resolution",
        "audit_readiness.gap_resolved": "control_verification",
        "readiness.path_completed": "readiness_completion",
        "playbook.completed": "playbook_completion",
        crypto_shred: "crypto_shred",
        travel_rule: "travel_rule",
        reserve_proof: "reserve_proof",
      };

      const previousHash = await this.lookupPreviousHash(record.orgId);

      await db.insert(chainEvidenceTable).values({
        network: record.network as any,
        evidenceType: "transaction",
        dataHash: record.txHash,
        blockNumber: record.blockNumber,
        blockHash: record.txHash,
        complianceUse: [complianceUseMap[record.eventType] || "audit_trail"],
        previousHash: previousHash,
        rawPayload: {
          evidenceId: record.evidenceId,
          explorerUrl: record.explorerUrl,
          eventType: record.eventType,
          metadata: record.metadata,
          autoAnchored: true,
          previousHash: previousHash,
        },
        isVerified: record.status === "confirmed",
        orgProfileId: record.orgId,
      });

      if (previousHash) {
        logger.info(`[AutoAnchoring] Linked to previous hash: ${previousHash.substring(0, 16)}...`);
      } else {
        logger.info(`[AutoAnchoring] Genesis record for org ${record.orgId} (no previous hash)`);
      }
    } catch (error: any) {
      logger.warn(`[AutoAnchoring] Failed to persist to chain_evidence table: ${error.message}`);
    }

    // ── Bridge to Bitcoin anchoring pipeline ────────────────────────────
    // Write an evidenceChainEntry so this compliance event is included in
    // the next monthly Bitcoin meta-Merkle tree cycle.
    // This is decoupled from chain_evidence persistence for resilience (Audit Integrity).
    if (record.orgId) {
      try {
        await this.bridgeToEvidenceChain(record);
      } catch (bridgeError: any) {
        logger.error(
          `[AutoAnchoring] Bridge to evidenceChainEntries failed: ${bridgeError.message}`,
        );
      }
    }
  }

  private async bridgeToEvidenceChain(record: AnchoredRecord): Promise<void> {
    try {
      const CHAIN_ID = "compliance-events";

      // Get next sequence number and previous chain hash for this org
      const [latest] = await db
        .select({
          seq: evidenceChainEntries.sequenceNumber,
          chainHash: evidenceChainEntries.chainHash,
        })
        .from(evidenceChainEntries)
        .where(
          and(
            eq(evidenceChainEntries.orgProfileId, record.orgId),
            eq(evidenceChainEntries.chainId, CHAIN_ID),
          ),
        )
        .orderBy(desc(evidenceChainEntries.sequenceNumber))
        .limit(1);

      const sequenceNumber = (latest?.seq ?? 0) + 1;
      const previousChainHash = latest?.chainHash ?? null;

      // Content hash: SHA-256 of the canonical event representation
      const canonical = JSON.stringify({
        eventType: record.eventType,
        orgId: record.orgId,
        evidenceId: record.evidenceId,
        txHash: record.txHash,
        network: record.network,
        timestamp: record.timestamp.toISOString(),
      });
      const contentHash = crypto.createHash("sha256").update(canonical).digest("hex");

      // Chain hash: links this entry to the previous one
      const chainHash = previousChainHash
        ? crypto
            .createHash("sha256")
            .update(previousChainHash + contentHash)
            .digest("hex")
        : contentHash;

      await db.insert(evidenceChainEntries).values({
        orgProfileId: record.orgId,
        chainId: CHAIN_ID,
        sequenceNumber,
        evidenceType: record.eventType,
        sourceId: record.evidenceId,
        sourceTitle: `${record.eventType} — auto-anchored`,
        contentHash,
        previousHash: previousChainHash,
        chainHash,
        anchoredToBlockchain: false, // Must be false to be picked up by the monthly Bitcoin anchoring cycle
        blockchainTxHash: record.txHash || null, // Stores the EVM/Testnet tx hash for reference
        anchoredAt: record.timestamp,
      });

      logger.info(
        `[AutoAnchoring] Bridge: evidenceChainEntry written for org ${record.orgId} ` +
          `seq=${sequenceNumber} chainId=${CHAIN_ID} (will be included in next Bitcoin cycle)`,
      );
    } catch (err: any) {
      // Non-fatal: bridge failure should not block the primary testnet anchor record
      logger.warn(`[AutoAnchoring] Bridge to evidenceChainEntries failed: ${err.message}`);
    }
  }

  getConfig(): AnchoringConfig {
    return { ...this.config };
  }

  updateConfig(updates: Partial<AnchoringConfig>): void {
    this.config = { ...this.config, ...updates };
    logger.info("[AutoAnchoring] Config updated:", this.config);
  }

  setDefaultNetwork(network: ChainNetwork): void {
    this.config.defaultNetwork = network;
    logger.info(`[AutoAnchoring] Default network set to: ${network}`);
  }

  getAnchoredRecords(): AnchoredRecord[] {
    return Array.from(this.anchoredRecords.values()).sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
    );
  }

  getAnchoredRecordsByOrg(orgId: string): AnchoredRecord[] {
    return this.getAnchoredRecords().filter((r) => r.orgId === orgId);
  }

  getAnchoredRecordsByType(eventType: string): AnchoredRecord[] {
    return this.getAnchoredRecords().filter((r) => r.eventType === eventType);
  }

  getStats(): {
    total: number;
    confirmed: number;
    pending: number;
    failed: number;
    byEventType: Record<string, number>;
    byNetwork: Record<string, number>;
  } {
    const records = this.getAnchoredRecords();
    const byEventType: Record<string, number> = {};
    const byNetwork: Record<string, number> = {};

    for (const r of records) {
      byEventType[r.eventType] = (byEventType[r.eventType] || 0) + 1;
      byNetwork[r.network] = (byNetwork[r.network] || 0) + 1;
    }

    return {
      total: records.length,
      confirmed: records.filter((r) => r.status === "confirmed").length,
      pending: records.filter((r) => r.status === "pending").length,
      failed: records.filter((r) => r.status === "failed").length,
      byEventType,
      byNetwork,
    };
  }

  isEnabled(): boolean {
    return this.config.enabled && this.isListening;
  }
}

export const autoAnchoringService = new AutoAnchoringService();
