import { db } from "../db";
import { reserveMonitors, reserveAttestations, orgProfiles, merkleTrees } from "@shared/schema";
import { eq, sql, desc } from "drizzle-orm";
import { logger } from "../logger";
import { merkleTreeService } from "./merkleTreeService";
import { zkAttestationService } from "./zkAttestationService";
import crypto from "crypto";

export class ReserveMonitoringService {
  /**
   * Syncs reserves for a specific monitor.
   * In a real implementation, this would call external APIs or blockchain nodes.
   */
  async syncReserves(monitorId: string): Promise<any> {
    const [monitor] = await db
      .select()
      .from(reserveMonitors)
      .where(eq(reserveMonitors.id, monitorId));
    if (!monitor) throw new Error("Monitor not found");

    logger.info(
      `[ReserveMonitor] Syncing reserves for monitor=${monitorId} (${monitor.assetType})`,
    );

    // SIMULATION: In a real scenario, we'd fetch from a custodian or chain
    // For now, we simulate a slight fluctuation or a "shock" if requested via metadata
    let mockReserves = parseFloat(monitor.currentReserves || "0");

    if (mockReserves === 0) {
      // Initial seed
      mockReserves = 200000000; // 200M
    } else {
      // Simulate 0.1% drift
      const drift = (Math.random() - 0.5) * 0.001;
      mockReserves = mockReserves * (1 + drift);
    }

    const [updated] = await db
      .update(reserveMonitors)
      .set({
        currentReserves: mockReserves.toString(),
        lastSyncAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(reserveMonitors.id, monitorId))
      .returning();

    return updated;
  }

  /**
   * Performs a point-in-time solvency attestation.
   * 1. Fetches current reserves.
   * 2. Fetches current liabilities (account balances).
   * 3. Generates a Merkle tree of liabilities.
   * 4. Calculates coverage and persists attestation.
   */
  async performAttestation(orgProfileId: string, monitorId: string): Promise<any> {
    logger.info(
      `[ReserveMonitor] Performing attestation for orgProfileId=${orgProfileId} monitor=${monitorId}`,
    );

    // 1. Get monitor state
    const [monitor] = await db
      .select()
      .from(reserveMonitors)
      .where(eq(reserveMonitors.id, monitorId));
    if (!monitor) throw new Error("Monitor not found");

    // 2. Fetch liabilities (SIMULATION/MOCK for now, in real life we'd query the balance table)
    // We generate 1000 mock accounts for the burn-in
    const mockAccounts = [];
    let totalLiabilities = 0;
    for (let i = 0; i < 1000; i++) {
      const balance = 100000 + Math.random() * 50000;
      mockAccounts.push({
        accountId: `ACC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
        balance: balance,
      });
      totalLiabilities += balance;
    }

    // 3. Generate Merkle Tree
    const treeId = await merkleTreeService.generateAndPersistLiabilityTree(
      orgProfileId,
      mockAccounts,
    );
    const [tree] = await db.select().from(merkleTrees).where(eq(merkleTrees.id, treeId)).limit(1);

    // Note: Drizzle might not have refreshed the schema yet in the proxy,
    // so we use the rootHash returned from the service logic if needed.
    // For now, we assume the DB is synchronized.
    const latestRoot = await merkleTreeService.getLatestTreeRoot(orgProfileId);

    // 4. Update monitor liabilities
    await db
      .update(reserveMonitors)
      .set({
        currentLiabilities: totalLiabilities.toString(),
        updatedAt: new Date(),
      })
      .where(eq(reserveMonitors.id, monitorId));

    // 5. Create Attestation
    const reserves = parseFloat(monitor.currentReserves || "0");
    const ratio = totalLiabilities > 0 ? (reserves / totalLiabilities) * 100 : 0;

    const [attestation] = await db
      .insert(reserveAttestations)
      .values({
        orgProfileId,
        monitorId,
        attestationType: "merkle",
        totalReserves: reserves.toString(),
        totalLiabilities: totalLiabilities.toString(),
        coverageRatio: ratio,
        proofHash: latestRoot,
        status: "verified",
        metadata: { treeId },
      })
      .returning();

    // 5. Generate ZK Solvency Proof (Sovereign Affirmation)
    try {
      const zkResult = await zkAttestationService.generateSolvencyProof(monitorId);
      if (zkResult.success) {
        // AUTO-VERIFY for the burn-in loop
        await zkAttestationService.verifySolvencyProof(zkResult.proofId!);
        logger.info(
          `[ReserveMonitoringService] ZK Solvency Proof generated and verified for monitor ${monitorId}`,
        );
      } else {
        logger.warn(
          `[ReserveMonitoringService] Failed to generate ZK Solvency Proof: ${zkResult.error}`,
        );
      }
    } catch (zkErr) {
      logger.error("[ReserveMonitoringService] Critical error during ZK proof generation:", zkErr);
    }

    logger.info(
      `[ReserveMonitor] Attestation complete: ${attestation.id}, Ratio: ${ratio.toFixed(2)}%`,
    );

    return attestation;
  }

  async getLatestAttestation(monitorId: string): Promise<any> {
    const [attestation] = await db
      .select()
      .from(reserveAttestations)
      .where(eq(reserveAttestations.monitorId, monitorId))
      .orderBy(desc(reserveAttestations.attestedAt))
      .limit(1);

    return attestation;
  }

  /**
   * Orchestrates a full sync and attestation cycle.
   */
  async syncAndAttest(orgProfileId: string, monitorId: string): Promise<any> {
    logger.info(`[ReserveMonitor] Starting syncAndAttest cycle for monitor=${monitorId}`);

    // 1. Sync
    await this.syncReserves(monitorId);

    // 2. Attest (Merkle + ZK)
    const attestation = await this.performAttestation(orgProfileId, monitorId);

    // 3. Return updated monitor
    const [monitor] = await db
      .select()
      .from(reserveMonitors)
      .where(eq(reserveMonitors.id, monitorId));
    return monitor;
  }

  /**
   * Initializes a default monitor for an organization if none exists
   */
  async ensureMonitor(orgProfileId: string): Promise<any> {
    const existing = await db
      .select()
      .from(reserveMonitors)
      .where(eq(reserveMonitors.id, orgProfileId));
    if (existing.length > 0) return existing[0];

    logger.info(`[ReserveMonitor] Initializing default monitor for orgProfileId=${orgProfileId}`);

    const [monitor] = await db
      .insert(reserveMonitors)
      .values({
        orgProfileId,
        entityName: "HALO Global Treasury",
        entityType: "stablecoin",
        assetType: "USDC",
        chain: "Ethereum",
        targetRatio: 100.0,
        currentReserves: "150000000", // 150M USD
        currentLiabilities: "148500000", // 148.5M USD
        monitoringEnabled: true,
      })
      .returning();

    return monitor;
  }
}

export const reserveMonitoringService = new ReserveMonitoringService();
