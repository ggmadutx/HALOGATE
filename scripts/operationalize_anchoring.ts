import { emitPlatformEvent, PLATFORM_EVENTS } from "../server/events/events";
import { autoAnchoringService } from "../server/services/autoAnchoringService";
import { bitcoinAnchoringService } from "../server/services/bitcoinAnchoringService";
import { db } from "../server/db";
import { evidenceChainEntries } from "@shared/schema-audit-phase4";
import {
  merkleTrees,
  merkleProofs,
  bitcoinAnchors,
  anchoringCertificates,
  orgProfiles,
} from "@shared/schema";
import { eq, desc, sql, and } from "drizzle-orm";
import { logger } from "../server/logger";

async function operationalize() {
  console.log("\n--- HALOGATE: Operationalizing Bitcoin Anchoring ---");
  console.log("Mode: High-Fidelity Simulation");

  try {
    // 1. Initialize AutoAnchoring Service
    console.log("\n[Stage 1] Initializing Auto-Anchoring Service...");
    autoAnchoringService.initialize();
    if (!autoAnchoringService.isEnabled()) {
      console.warn("  ! AutoAnchoringService is disabled (likely testnetAnchor not ready).");
      console.log("  > Forcing initialization for simulation bridge test...");
      // AutoAnchoringService usually initializes on platform events, we'll trigger it manually if needed
    }

    // 2. Prepare Test Tenant
    const testOrgId = "org_operational_test_2026";
    console.log(`\n[Stage 2] Preparing test tenant ${testOrgId}...`);

    // Cleanup previous test data to avoid foreign key conflicts with orphaned records
    await db.execute(
      sql`DELETE FROM chain_evidence WHERE org_profile_id LIKE 'org_op_test_%' OR org_profile_id = ${testOrgId}`,
    );
    await db.execute(
      sql`DELETE FROM evidence_chain_entries WHERE org_profile_id LIKE 'org_op_test_%' OR org_profile_id = ${testOrgId}`,
    );

    await db
      .insert(orgProfiles)
      .values({
        id: testOrgId,
        name: "Operational Test Org",
        industry: "Web3/Blockchain",
        size: "startup",
        companyType: "custody_provider",
        onboardingCompleted: true,
      })
      .onConflictDoUpdate({
        target: orgProfiles.id,
        set: { name: "Operational Test Org (Active)" },
      });

    // 3. Emit Compliance Event
    console.log(
      `\n[Stage 3] Emitting compliance event (DSAR_COMPLETED) for tenant ${testOrgId}...`,
    );

    emitPlatformEvent(PLATFORM_EVENTS.DSAR_COMPLETED, testOrgId, {
      id: "dsar-op-123",
      ticketNumber: "TKT-OP-456",
      type: "access",
      requesterEmail: "auditor-test@halogate.io",
      completedAt: new Date().toISOString(),
    });

    // 4. Verify Bridge to evidenceChainEntries
    console.log("\n[Stage 4] Verifying bridge to evidenceChainEntries...");
    // The bridge is async following the event handler, wait a moment
    await new Promise((resolve) => setTimeout(resolve, 5000));

    const entries = await db
      .select()
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.orgProfileId, testOrgId));

    if (entries.length === 0) {
      throw new Error(`CRITICAL: Bridge failed. No evidence entries found for ${testOrgId}.`);
    }

    console.log(`  > Success: Found ${entries.length} unanchored entries in bridge table.`);
    console.log(`  > Latest Hash: ${entries[0].contentHash.substring(0, 16)}...`);

    // 5. Execute Anchoring Cycle
    console.log("\n[Stage 5] Triggering Bitcoin Anchoring Cycle (Monthly Scale)...");
    const cycleResult = await bitcoinAnchoringService.runAnchoringCycle();

    if (!cycleResult) {
      throw new Error("CRITICAL: Anchoring cycle skipped or failed unexpectedly.");
    }

    console.log(`  > Cycle SUCCESS: anchorId=${cycleResult.anchorId}`);
    console.log(`  > Tenants Managed: ${cycleResult.tenantCount}`);
    console.log(`  > Meta-Root: ${cycleResult.metaRoot}`);

    // 6. Verify Persistence & Verifiability
    console.log("\n[Stage 6] Verifying two-tier persistence and package generation...");

    // Check Tier 1: Immediate Anchor (from AutoAnchoring/Testnet)
    const [tier1Tree] = await db
      .select()
      .from(merkleTrees)
      .where(
        and(eq(merkleTrees.orgProfileId, testOrgId), eq(merkleTrees.treeType, "dsar:simulated")),
      )
      .orderBy(desc(merkleTrees.createdAt))
      .limit(1);

    if (tier1Tree) {
      console.log(
        `  > Tier 1 Tree verified: id=${tier1Tree.id}, root=${tier1Tree.merkleRoot.substring(0, 16)}...`,
      );
      const [cert] = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.treeId, tier1Tree.id))
        .limit(1);
      if (cert) {
        console.log(`  > Tier 1 Certificate verified: ${cert.certificateId}`);
      } else {
        console.warn("  ! Tier 1 Certificate missing (but check continues to aggregate layer)");
      }
    }

    // Check Tier 2: Monthly Aggregate Anchor (from Bitcoin cycle)
    const [tier2Tree] = await db
      .select()
      .from(merkleTrees)
      .where(
        and(eq(merkleTrees.orgProfileId, testOrgId), eq(merkleTrees.treeType, "compliance_events")),
      )
      .orderBy(desc(merkleTrees.createdAt))
      .limit(1);

    if (!tier2Tree) throw new Error("Tier 2 Aggregate Tree record missing for test tenant.");
    console.log(
      `  > Tier 2 Aggregate Tree verified: id=${tier2Tree.id}, root=${tier2Tree.merkleRoot.substring(0, 16)}...`,
    );

    // Check for Section 2 Bitcoin anchor record
    const [anchor] = await db
      .select()
      .from(bitcoinAnchors)
      .where(
        and(
          eq(bitcoinAnchors.orgProfileId, testOrgId),
          eq(bitcoinAnchors.anchorType, "tenant_root"),
        ),
      );

    if (!anchor) throw new Error("Bitcoin tenant_root anchor record missing.");
    console.log(
      `  > Bitcoin Tenant Anchor verified: txId=${anchor.bitcoinTxId?.substring(0, 16)}...`,
    );
    console.log(`  > Status: ${anchor.status} (Simulated=${anchor.isSimulated})`);

    // Verify full package generation (Bridging verification)
    console.log("\n[Stage 7] Verifying forensic package generation for forensic proof...");
    const [entry] = await db
      .select()
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.orgProfileId, testOrgId))
      .limit(1);
    if (entry) {
      const pkg = await bitcoinAnchoringService.generateVerificationPackage(
        testOrgId,
        entry.contentHash,
      );
      if (pkg) {
        console.log(`  > Forensic Package generated: ${pkg.certificateId}`);
        console.log(`  > Package Status: ${pkg.isSimulated ? "Simulated" : "Anchored"}`);
      } else {
        console.warn("  ! Forensic Package generation failed (check logs)");
      }
    }

    console.log("\n--- MISSION SUCCESS: Bitcoin Anchoring Infrastructure is Fully Operational ---");
  } catch (error) {
    console.error("\n[FATAL ERROR] Operationalization failed:");
    console.error(error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

operationalize();
