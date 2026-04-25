import { describe, it, expect, beforeEach, vi } from "vitest";
import { reserveMonitoringService } from "../services/reserveMonitoringService";
import { zkAttestationService } from "../services/zkAttestationService";
import { merkleTreeService } from "../services/merkleTreeService";
import { db } from "../db";
import {
  reserveMonitors,
  reserveMerkleTrees as merkleTrees,
  zkProofs,
  reserveAttestations,
  orgProfiles,
  reserveMerkleProofs as merkleProofs,
} from "@shared/schema";
import { eq, and, sql, inArray } from "drizzle-orm";

describe("Sovereign Solvency Verification Loop", () => {
  const testOrgId = "test-org-sovereign-123";

  beforeEach(async () => {
    // 0. Ensure test organization exists
    const existingOrg = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, testOrgId))
      .limit(1);
    if (existingOrg.length === 0) {
      await db.insert(orgProfiles).values({
        id: testOrgId,
        name: "Sovereign Test Org",
        industry: "blockchain",
        size: "enterprise",
        onboardingCompleted: true,
      });
    }

    // Cleanup previous test data - delete in specific order to satisfy FK constraints
    await db.delete(reserveAttestations).where(eq(reserveAttestations.orgProfileId, testOrgId));
    await db.delete(reserveMonitors).where(eq(reserveMonitors.orgProfileId, testOrgId));

    // Find all tree IDs for this org and delete their proofs first (handles legacy proofs without orgProfileId)
    const orgTrees = await db
      .select({ id: merkleTrees.id })
      .from(merkleTrees)
      .where(eq(merkleTrees.orgProfileId, testOrgId));
    if (orgTrees.length > 0) {
      const treeIds = orgTrees.map((t) => t.id);
      await db.delete(merkleProofs).where(inArray(merkleProofs.treeId, treeIds));
    }

    await db.delete(merkleProofs).where(eq(merkleProofs.orgProfileId, testOrgId));
    await db.delete(merkleTrees).where(eq(merkleTrees.orgProfileId, testOrgId));
  });

  it("should complete the full verification loop: Sync -> Merkle -> ZK", async () => {
    // 1. Create a monitor first
    const [monitor] = await db
      .insert(reserveMonitors)
      .values({
        orgProfileId: testOrgId,
        entityName: "Test Exchange",
        entityType: "exchange",
        assetType: "USDT",
        chain: "Ethereum",
        currentReserves: "200000000",
        currentLiabilities: "900000",
        monitoringEnabled: true,
      })
      .returning();

    // 2. Initial Sync & Attestation
    // This triggers Merkle tree generation and ZK proof in the background
    const updatedMonitor = await reserveMonitoringService.syncAndAttest(testOrgId, monitor.id);

    expect(updatedMonitor).toBeDefined();
    expect(updatedMonitor.assetType).toBe("USDT");
    expect(Number(updatedMonitor.currentReserves)).toBeGreaterThanOrEqual(
      Number(updatedMonitor.currentLiabilities),
    );

    // 3. Verify Merkle Tree existence
    const [tree] = await db
      .select()
      .from(merkleTrees)
      .where(eq(merkleTrees.orgProfileId, testOrgId))
      .limit(1);

    expect(tree).toBeDefined();
    expect(tree.treeType).toBe("liability");

    // 4. Verify ZK Solvency Proof existence
    const proof = await zkAttestationService.getLatestSolvencyProof(testOrgId);
    expect(proof).not.toBeNull();
    expect(proof?.proofType).toBe("solvency_proof");
    expect(proof?.verificationStatus).toBe("verified");

    // 5. Verify cryptographic integrity
    const verification = await zkAttestationService.verifySolvencyProof(proof!.id);
    expect(verification.isValid).toBe(true);
  });

  it("should detect a insolvency state during stress testing", async () => {
    // Create a manual monitor with insolvency
    const [monitor] = await db
      .insert(reserveMonitors)
      .values({
        orgProfileId: testOrgId,
        entityName: "Test Exchange",
        entityType: "exchange",
        assetType: "USDC",
        chain: "Ethereum",
        currentReserves: "900", // 900 USDC
        currentLiabilities: "1000", // 1000 USDC
        monitoringEnabled: true,
      })
      .returning();

    // Trigger ZK proof for this insolvent state
    const result = await zkAttestationService.generateSolvencyProof(monitor.id);

    // In our simulated ZK proof, isSolvent is computed from inputs
    const [proof] = await db
      .select()
      .from(zkProofs)
      .where(eq(zkProofs.id, result.proofId!))
      .limit(1);

    expect(proof).toBeDefined();
    expect(proof.publicInputs).toBeDefined();
    expect((proof.publicInputs as any).isSolvent).toBe(false);
    expect((proof.publicInputs as any).solvencyRatio).toBeLessThan(100);
  });
});
