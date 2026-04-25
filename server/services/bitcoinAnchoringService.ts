/**
 * Bitcoin Anchoring Service
 *
 * Manages the two-tier Merkle anchoring pipeline:
 *   1. Per-tenant Merkle trees  →  tenant roots
 *   2. Meta Merkle tree over all tenant roots  →  meta root
 *   3. Meta root embedded in a Bitcoin OP_RETURN transaction
 *
 * Mode selection:
 *   - BTC_KMS_KEY_ID set   →  HSM signing via AWS KMS (key never leaves KMS)
 *   - BTC_WALLET_WIF set  →  local WIF signing (development / low-security)
 *   - Neither set         →  simulation mode (isSimulated=true on all records)
 *
 * Schedule: monthly (1st of each month at 00:00 UTC) via bitcoinAnchoringJobs.ts
 *
 * Compliance refs:
 *   - GDPR Art. 5(1)(f) integrity & confidentiality
 *   - eIDAS qualified electronic timestamps
 *   - ISO 27001 A.12.4 audit logging
 */

import crypto from "crypto";
import { db } from "../db";
import {
  bitcoinAnchors,
  evidenceVerificationPackages,
  merkleTrees,
  merkleProofs,
} from "@shared/schema";
import { evidenceChainEntries, evidenceIntegrityVerifications } from "@shared/schema-audit-phase4";
import { eq, desc, sql, and, inArray } from "drizzle-orm";
import { logger } from "../logger";
import { BitcoinTransactionBuilder } from "./bitcoinTransactionBuilder";
import { KmsAnchorSigner } from "./kmsAnchorSigner";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { crossPortalEventService } from "./crossPortalEventService";
import { merkleTreeService } from "./merkleTreeService";
import { getTenantContext } from "../lib/asyncTenantContext";

const MEMPOOL_EXPLORER_MAINNET = "https://mempool.space/tx/";
const MEMPOOL_EXPLORER_TESTNET = "https://mempool.space/testnet/tx/";
const MIN_CONFIRMATIONS = 6;

function explorerBase(): string {
  return process.env.BTC_NETWORK === "testnet"
    ? MEMPOOL_EXPLORER_TESTNET
    : MEMPOOL_EXPLORER_MAINNET;
}

interface ProofStep {
  hash: string;
  position: "left" | "right";
}

interface MetaTreeResult {
  root: string;
  tenantProofs: Map<string, ProofStep[]>;
  leafCount: number;
  depth: number;
}

interface VerificationPackageJson {
  version: string;
  platform: string;
  isSimulated: boolean;
  signingMode: "kms" | "local" | "simulation";
  documentHash: string;
  documentTitle: string | null;
  documentType: string | null;
  tenantProof: {
    merkleRoot: string;
    proofPath: ProofStep[];
  };
  metaProof: {
    metaMerkleRoot: string;
    proofPath: ProofStep[];
  } | null;
  bitcoinAnchor: {
    txId: string;
    blockHeight: number;
    blockHash: string;
    blockTimestamp: string;
    opReturnData: string;
    explorerUrl: string;
    confirmations: number;
  } | null;
  generatedAt: string;
  certificateId: string;
  verificationInstructions: string;
  verificationUrl: string;
  verifiableCredentialUrl: string;
  qrCodeUrl: string;
}

class BitcoinAnchoringService {
  private hashPair(left: string, right: string): string {
    return crypto
      .createHash("sha256")
      .update(left + right)
      .digest("hex");
  }

  // ─── Merkle tree construction ───────────────────────────────────────────────

  buildMetaMerkleTree(tenantRoots: string[]): MetaTreeResult {
    if (tenantRoots.length === 0) {
      const emptyRoot = crypto.createHash("sha256").update("empty-meta").digest("hex");
      return { root: emptyRoot, tenantProofs: new Map(), leafCount: 0, depth: 0 };
    }

    const sorted = [...tenantRoots].sort();
    let currentLevel = [...sorted];
    const levels: string[][] = [currentLevel];

    while (currentLevel.length > 1) {
      const nextLevel: string[] = [];
      for (let i = 0; i < currentLevel.length; i += 2) {
        const left = currentLevel[i];
        const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
        nextLevel.push(this.hashPair(left, right));
      }
      currentLevel = nextLevel;
      levels.push(currentLevel);
    }

    const tenantProofs = new Map<string, ProofStep[]>();
    for (let leafIdx = 0; leafIdx < sorted.length; leafIdx++) {
      const proof: ProofStep[] = [];
      let idx = leafIdx;
      for (let level = 0; level < levels.length - 1; level++) {
        const isLeft = idx % 2 === 0;
        const siblingIdx = isLeft ? idx + 1 : idx - 1;
        if (siblingIdx < levels[level].length) {
          proof.push({ hash: levels[level][siblingIdx], position: isLeft ? "right" : "left" });
        } else {
          proof.push({ hash: levels[level][idx], position: "right" });
        }
        idx = Math.floor(idx / 2);
      }
      tenantProofs.set(sorted[leafIdx], proof);
    }

    return {
      root: currentLevel[0],
      tenantProofs,
      leafCount: sorted.length,
      depth: levels.length - 1,
    };
  }

  // ─── Core anchoring ─────────────────────────────────────────────────────────

  /**
   * Anchor a meta Merkle root to Bitcoin.
   * Uses real broadcasting when BTC_KMS_KEY_ID or BTC_WALLET_WIF is configured, otherwise falls
   * back to a deterministic simulation (isSimulated=true).
   */
  async anchorToBitcoin(
    metaRoot: string,
    tenantRoots: string[],
    cadence: string = "monthly",
  ): Promise<number> {
    const isSimulated = !BitcoinTransactionBuilder.isConfigured();
    const opReturnData = `HG:${metaRoot.slice(0, 64)}`;

    let txId: string;
    let blockHeight: number;
    let blockHash: string;
    let feeSpent: number;
    let status: string;
    let confirmations: number;
    let signingMode: "kms" | "local" | "simulation";

    if (!isSimulated) {
      // ── Real path ──────────────────────────────────────────────────────────
      try {
        const builder = BitcoinTransactionBuilder.fromEnv();
        const result = await builder.broadcastOpReturn(metaRoot);
        txId = result.txId;
        feeSpent = result.feeSpentSats;
        signingMode = result.signingMode;
        blockHeight = 0; // not yet confirmed — poller will fill this in
        blockHash = "";
        status = "pending"; // transitions to 'confirmed' once MIN_CONFIRMATIONS reached
        logger.info(`[BitcoinAnchoring] Broadcast real tx: ${txId} (signingMode=${signingMode})`);
      } catch (primaryErr: any) {
        // If KMS failed and WIF is also available, attempt WIF fallback
        if (KmsAnchorSigner.isConfigured() && process.env.BTC_WALLET_WIF) {
          logger.warn(
            `[BitcoinAnchoring] KMS signing failed (${primaryErr.message}), ` +
              `attempting WIF fallback`,
          );
          try {
            const fallback = BitcoinTransactionBuilder.fromWif(process.env.BTC_WALLET_WIF);
            const result = await fallback.broadcastOpReturn(metaRoot);
            txId = result.txId;
            feeSpent = result.feeSpentSats;
            signingMode = result.signingMode;
            blockHeight = 0;
            blockHash = "";
            status = "pending";
            logger.info(`[BitcoinAnchoring] WIF fallback succeeded: ${txId}`);
          } catch (fallbackErr: any) {
            logger.error(`[BitcoinAnchoring] WIF fallback also failed: ${fallbackErr.message}`);
            throw primaryErr; // throw original KMS error
          }
        } else {
          logger.error(`[BitcoinAnchoring] Broadcast failed: ${primaryErr.message}`);
          throw primaryErr;
        }
      }
    } else {
      // ── Simulation path ────────────────────────────────────────────────────
      txId = crypto.createHash("sha256").update(`sim:${metaRoot}:${Date.now()}`).digest("hex");
      blockHeight = 890000 + crypto.randomInt(0, 10000);
      blockHash = crypto
        .createHash("sha256")
        .update(`block:${blockHeight}:${metaRoot}`)
        .digest("hex");
      feeSpent = 1500 + crypto.randomInt(0, 3000);
      status = "pending"; // Changed for operational fidelity: requires one poller pass
      confirmations = 0;
      signingMode = "simulation";
      logger.info(
        `[BitcoinAnchoring] Simulation mode — no real tx broadcast. Status set to PENDING for poller verification.`,
      );
    }

    const [inserted] = await db
      .insert(bitcoinAnchors)
      .values({
        anchorType: "meta_root",
        merkleRoot: metaRoot,
        metaMerkleRoot: metaRoot,
        bitcoinTxId: txId,
        bitcoinBlockHeight: isSimulated ? 890000 + crypto.randomInt(0, 10000) : blockHeight || null,
        bitcoinBlockHash: isSimulated
          ? crypto.createHash("sha256").update(`block:${Date.now()}`).digest("hex")
          : blockHash || null,
        bitcoinBlockTimestamp: isSimulated ? new Date() : null,
        opReturnData,
        anchorCadence: cadence,
        leafCount: tenantRoots.length,
        status,
        confirmations: 0,
        feeSpentSats: feeSpent,
        isSimulated,
        signingMode,
        confirmedAt: null,
      })
      .returning({ id: bitcoinAnchors.id });

    logger.info(
      `[BitcoinAnchoring] meta-root anchored: ${metaRoot.slice(0, 16)}... ` +
        `txId=${txId.slice(0, 16)}... isSimulated=${isSimulated} signingMode=${signingMode}`,
    );
    return inserted.id;
  }

  // ─── Compliance event tree compilation ───────────────────────────────────────

  /**
   * Before each anchoring cycle: compile any unanchored `evidenceChainEntries`
   * (written by autoAnchoringService) into `merkleTrees` + `merkleProofs` rows so
   * that compliance events flow into the Bitcoin Merkle pipeline.
   *
   * Entries are grouped per org. Each org's unanchored entries become leaves in a
   * new `compliance_events` tree. Once persisted the entries are marked
   * `anchoredToBlockchain=true` to avoid re-inclusion next month.
   */
  private async compileEvidenceChainTrees(): Promise<void> {
    const unanchored = await db
      .select()
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.anchoredToBlockchain, false))
      .orderBy(evidenceChainEntries.orgProfileId, evidenceChainEntries.sequenceNumber);

    if (unanchored.length === 0) return;

    const byOrg = new Map<string, typeof unanchored>();
    for (const entry of unanchored) {
      if (!entry.orgProfileId) continue;
      if (!byOrg.has(entry.orgProfileId)) byOrg.set(entry.orgProfileId, []);
      byOrg.get(entry.orgProfileId)!.push(entry);
    }

    for (const [orgProfileId, entries] of byOrg.entries()) {
      if (entries.length === 0) continue;

      const leaves = entries.map((e) => ({
        hash: e.contentHash,
        title: e.sourceTitle || e.evidenceType,
        type: e.evidenceType,
      }));
      const treeResult = merkleTreeService.buildTree(leaves.map((l) => l.hash));

      const treeId = await merkleTreeService.persistTree({
        orgId: orgProfileId,
        treeType: "compliance_events",
        merkleRoot: treeResult.root,
        leafCount: leaves.length,
        treeDepth: treeResult.depth,
      });

      await merkleTreeService.persistProofs(
        treeId,
        orgProfileId,
        leaves,
        leaves.map((l) => l.hash),
      );

      // Mark entries as committed into this Merkle tree
      await db
        .update(evidenceChainEntries)
        .set({ anchoredToBlockchain: true, anchoredAt: new Date() })
        .where(
          inArray(
            evidenceChainEntries.id,
            entries.map((e) => e.id),
          ),
        );

      logger.info(
        `[BitcoinAnchoring] Compiled ${leaves.length} evidenceChainEntries → ` +
          `merkleTree ${treeId} (root=${treeResult.root.slice(0, 16)}...) for org ${orgProfileId}`,
      );
    }
  }

  // ─── Monthly anchoring cycle ─────────────────────────────────────────────────

  async runAnchoringCycle(): Promise<{
    anchorId: number;
    tenantCount: number;
    metaRoot: string;
  } | null> {
    // Step 1: compile any pending evidenceChainEntries into merkleTrees first
    await this.compileEvidenceChainTrees();

    const trees = await db.select().from(merkleTrees).orderBy(desc(merkleTrees.createdAt));
    if (trees.length === 0) {
      logger.info("[BitcoinAnchoring] No Merkle trees found, skipping cycle");
      return null;
    }

    // Step 2: collect the most recent root per org
    const orgRoots = new Map<string, string>();
    const orgTreeIds = new Map<string, number>();
    for (const tree of trees) {
      const orgProfileId = tree.orgProfileId || "platform";
      if (!orgRoots.has(orgProfileId)) {
        orgRoots.set(orgProfileId, tree.merkleRoot);
        orgTreeIds.set(orgProfileId, tree.id);
      }
    }

    // Step 3: skip roots already in a Bitcoin anchor (idempotency — avoids re-broadcasting same meta-root)
    const existingAnchors = await db
      .select({ merkleRoot: bitcoinAnchors.merkleRoot })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.anchorType, "tenant_root"));
    const alreadyAnchored = new Set(existingAnchors.map((a) => a.merkleRoot));
    for (const [orgId, root] of [...orgRoots.entries()]) {
      if (alreadyAnchored.has(root)) {
        orgRoots.delete(orgId);
        orgTreeIds.delete(orgId);
      }
    }

    const tenantRoots = Array.from(orgRoots.values());
    if (tenantRoots.length === 0) {
      logger.info("[BitcoinAnchoring] All current tree roots already anchored, skipping cycle");
      return null;
    }

    const metaTree = this.buildMetaMerkleTree(tenantRoots);
    const anchorId = await this.anchorToBitcoin(metaTree.root, tenantRoots);

    // Fetch the inserted meta anchor to copy its txId/block data into per-tenant records
    const [metaAnchor] = await db
      .select()
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.id, anchorId));

    for (const [orgProfileId, root] of orgRoots.entries()) {
      const metaProof = metaTree.tenantProofs.get(root);
      if (metaProof) {
        await db.insert(bitcoinAnchors).values({
          orgProfileId: orgProfileId === "platform" ? null : orgProfileId,
          anchorType: "tenant_root",
          merkleRoot: root,
          metaMerkleRoot: metaTree.root,
          metaProofPath: metaProof,
          bitcoinTxId: metaAnchor?.bitcoinTxId ?? "",
          bitcoinBlockHeight: metaAnchor?.bitcoinBlockHeight ?? null,
          bitcoinBlockHash: metaAnchor?.bitcoinBlockHash ?? null,
          bitcoinBlockTimestamp: metaAnchor?.bitcoinBlockTimestamp ?? null,
          anchorCadence: "monthly",
          leafCount: 1,
          status: metaAnchor?.status ?? "pending",
          confirmations: metaAnchor?.confirmations ?? 0,
          isSimulated: metaAnchor?.isSimulated ?? false,
          signingMode: metaAnchor?.signingMode ?? "simulation",
          confirmedAt: metaAnchor?.confirmedAt ?? null,
        });
      }
    }

    logger.info(
      `[BitcoinAnchoring] Monthly cycle complete: ${tenantRoots.length} tenants, ` +
        `meta-root=${metaTree.root.slice(0, 16)}...`,
    );
    return { anchorId, tenantCount: tenantRoots.length, metaRoot: metaTree.root };
  }

  /** Backwards-compatible alias */
  async runDailyAnchoringCycle() {
    return this.runAnchoringCycle();
  }

  // ─── Confirmation polling ────────────────────────────────────────────────────

  /**
   * Poll all pending (non-simulated) Bitcoin anchors and update their
   * confirmation counts. Marks anchors as 'confirmed' once MIN_CONFIRMATIONS
   * is reached, and propagates the block data to linked tenant anchors.
   *
   * Called every 15 minutes by bitcoinAnchoringJobs.ts.
   */
  async pollPendingAnchors(): Promise<void> {
    const pending = await db
      .select()
      .from(bitcoinAnchors)
      .where(and(eq(bitcoinAnchors.status, "pending"), eq(bitcoinAnchors.anchorType, "meta_root")));

    if (pending.length === 0) return;

    if (!builder) {
      logger.debug(
        "[BitcoinAnchoring] pollPendingAnchors: processing simulated anchors only (neither BTC_KMS_KEY_ID nor BTC_WALLET_WIF configured)",
      );
    }

    for (const anchor of pending) {
      try {
        let status: {
          confirmations: number;
          blockHeight?: number;
          blockHash?: string;
          blockTimestamp?: Date;
        };

        if (anchor.isSimulated) {
          // Simulation: instantly reach MIN_CONFIRMATIONS on the first poller pass
          status = {
            confirmations: MIN_CONFIRMATIONS,
            blockHeight: anchor.bitcoinBlockHeight || 895000,
            blockHash: anchor.bitcoinBlockHash || "sim-hash",
            blockTimestamp: anchor.bitcoinBlockTimestamp || new Date(),
          };
          logger.info(`[BitcoinAnchoring] Simulation Poller: Confirming anchor ${anchor.id}`);
        } else {
          if (!anchor.bitcoinTxId || !builder) continue;
          status = await builder.getConfirmationStatus(anchor.bitcoinTxId);
        }

        if (status.confirmations >= MIN_CONFIRMATIONS) {
          await db
            .update(bitcoinAnchors)
            .set({
              status: "confirmed",
              confirmations: status.confirmations,
              bitcoinBlockHeight: status.blockHeight ?? anchor.bitcoinBlockHeight,
              bitcoinBlockHash: status.blockHash ?? anchor.bitcoinBlockHash,
              bitcoinBlockTimestamp: status.blockTimestamp ?? anchor.bitcoinBlockTimestamp,
              confirmedAt: new Date(),
            })
            .where(eq(bitcoinAnchors.id, anchor.id));

          // Propagate confirmation to tenant_root anchors linked to the same txId
          await db
            .update(bitcoinAnchors)
            .set({
              status: "confirmed",
              confirmations: status.confirmations,
              bitcoinBlockHeight: status.blockHeight ?? undefined,
              bitcoinBlockHash: status.blockHash ?? undefined,
              bitcoinBlockTimestamp: status.blockTimestamp ?? undefined,
              confirmedAt: new Date(),
            })
            .where(
              and(
                eq(bitcoinAnchors.bitcoinTxId, anchor.bitcoinTxId),
                eq(bitcoinAnchors.anchorType, "tenant_root"),
              ),
            );

          logger.info(
            `[BitcoinAnchoring] Anchor ${anchor.id} confirmed at block ` +
              `${status.blockHeight} (${status.confirmations} confirmations)`,
          );

          // Notify the platform — emit a per-tenant event for every tenant_root
          // linked to this txId. meta_root anchors have no orgId so we look up
          // the child tenant_root records to find which orgs are affected.
          const eventPayload = {
            anchorId: anchor.id,
            bitcoinTxId: anchor.bitcoinTxId,
            blockHeight: status.blockHeight,
            confirmations: status.confirmations,
            metaMerkleRoot: anchor.metaMerkleRoot,
            explorerUrl: `${explorerBase()}${anchor.bitcoinTxId}`,
            signingMode: anchor.signingMode,
          };

          // Platform-level event (admin dashboards, audit logs)
          emitPlatformEvent(PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED, "platform", eventPayload);

          // Per-tenant events: look up tenant_root anchors sharing this txId
          try {
            const tenantRoots = await db
              .select({ orgProfileId: bitcoinAnchors.orgProfileId })
              .from(bitcoinAnchors)
              .where(
                and(
                  eq(bitcoinAnchors.bitcoinTxId, anchor.bitcoinTxId!),
                  eq(bitcoinAnchors.anchorType, "tenant_root"),
                ),
              );
            for (const t of tenantRoots) {
              if (t.orgProfileId) {
                emitPlatformEvent(
                  PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED,
                  t.orgProfileId,
                  eventPayload,
                );

                // [Neural Bridge] Immutability confirmation trigger
                crossPortalEventService
                  .emitCrossBorderSignal({
                    orgProfileId: t.orgProfileId,
                    sourceControlId: "ISO-27001-A.12.4", // Immutability Bridge
                    sourceJurisdiction: "Global",
                    payload: {
                      type: "BITCOIN_ANCHOR_CONFIRMED",
                      anchorId: anchor.id,
                      bitcoinTxId: anchor.bitcoinTxId,
                      confirmations: status.confirmations,
                    },
                    severity: "low",
                  })
                  .catch((err) =>
                    logger.error("[NeuralBridge] Failed to emit Anchor signal for tenant:", err),
                  );
              }
            }
          } catch (err: any) {
            logger.warn(
              `[BitcoinAnchoring] Failed to emit per-tenant events for anchor ${anchor.id}: ${err.message}`,
            );
          }
        } else {
          await db
            .update(bitcoinAnchors)
            .set({ confirmations: status.confirmations })
            .where(eq(bitcoinAnchors.id, anchor.id));

          logger.info(
            `[BitcoinAnchoring] Anchor ${anchor.id} pending: ${status.confirmations}/${MIN_CONFIRMATIONS} confirmations`,
          );
        }
      } catch (err: any) {
        logger.warn(`[BitcoinAnchoring] Failed to poll anchor ${anchor.id}: ${err.message}`);
      }
    }
  }

  // ─── Verification Heartbeat ──────────────────────────────────────────────────

  /**
   * Periodically validates the integrity of the evidenceChainEntries per org.
   * Recalculates chain hashes and compares them to detected values to identify tampering.
   */
  async verifyEvidenceChainIntegrity(): Promise<void> {
    const orgs = await db.execute(sql`SELECT DISTINCT org_profile_id FROM evidence_chain_entries`);
    const orgRows = Array.isArray(orgs) ? orgs : (orgs as any).rows || [];

    for (const org of orgRows) {
      const orgId = org.org_profile_id;
      if (!orgId) continue;

      const entries = await db
        .select()
        .from(evidenceChainEntries)
        .where(eq(evidenceChainEntries.orgProfileId, orgId))
        .orderBy(evidenceChainEntries.sequenceNumber);

      if (entries.length === 0) continue;

      let chainIntact = true;
      let brokenAtSequence: number | null = null;
      let previousHash: string | null = null;

      for (const entry of entries) {
        // Content hash walk
        const computedChainHash = previousHash
          ? crypto
              .createHash("sha256")
              .update(previousHash + entry.contentHash)
              .digest("hex")
          : entry.contentHash;

        if (computedChainHash !== entry.chainHash || entry.previousHash !== previousHash) {
          chainIntact = false;
          brokenAtSequence = entry.sequenceNumber;
          logger.error(
            `[IntegrityHeartbeat] Chain broken for org ${orgId} at sequence ${entry.sequenceNumber}`,
          );

          emitPlatformEvent(PLATFORM_EVENTS.BITCOIN_ANCHOR_STALLED, orgId, {
            type: "INTEGRITY_VIOLATION",
            sequenceNumber: entry.sequenceNumber,
            detail: "Chain hash mismatch detected",
          });
          break;
        }
        previousHash = entry.chainHash;
      }

      const verificationId = `HEARTBEAT-${orgId}-${Date.now()}`;
      await db.insert(evidenceIntegrityVerifications).values({
        orgProfileId: orgId,
        chainId: "compliance-events",
        verificationId,
        entriesVerified: entries.length,
        chainIntact,
        brokenAtSequence,
        verifiedBy: "system-heartbeat",
        verificationMethod: "sequential-hash-walk",
      });

      logger.info(
        `[IntegrityHeartbeat] Verification complete for org ${orgId}: ${chainIntact ? "INTACT" : "BROKEN"}`,
      );
    }
  }

  // ─── Verification packages ───────────────────────────────────────────────────

  async generateVerificationPackage(
    orgProfileId?: string,
    documentHash: string,
  ): Promise<VerificationPackageJson | null> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

    const proofs = await db
      .select()
      .from(merkleProofs)
      .where(eq(merkleProofs.documentHash, documentHash));
    if (proofs.length === 0) {
      logger.warn(`[BitcoinAnchoring] No proof for doc hash ${documentHash.slice(0, 16)}...`);
      return null;
    }

    const proof = proofs[0];
    const [tree] = await db.select().from(merkleTrees).where(eq(merkleTrees.id, proof.treeId));
    if (!tree) return null;

    if (tree.orgProfileId && tree.orgProfileId !== resolvedOrgId) {
      logger.warn(
        `[BitcoinAnchoring] Cross-tenant access denied: orgProfileId=${resolvedOrgId} vs tree.orgProfileId=${tree.orgProfileId}`,
      );
      return null;
    }

    const [anchor] = await db
      .select()
      .from(bitcoinAnchors)
      .where(
        and(
          eq(bitcoinAnchors.anchorType, "tenant_root"),
          eq(bitcoinAnchors.merkleRoot, tree.merkleRoot),
          eq(bitcoinAnchors.status, "confirmed"),
        ),
      )
      .orderBy(desc(bitcoinAnchors.createdAt))
      .limit(1);

    let metaAnchor = null;
    if (anchor?.metaMerkleRoot) {
      const [meta] = await db
        .select()
        .from(bitcoinAnchors)
        .where(
          and(
            eq(bitcoinAnchors.anchorType, "meta_root"),
            eq(bitcoinAnchors.merkleRoot, anchor.metaMerkleRoot),
            eq(bitcoinAnchors.status, "confirmed"),
          ),
        )
        .orderBy(desc(bitcoinAnchors.createdAt))
        .limit(1);
      metaAnchor = meta;
    }

    const effectiveAnchor = metaAnchor || anchor;
    const isSimulated = effectiveAnchor?.isSimulated ?? true;
    const certId = `HG-BTC-${Date.now()}-${documentHash.slice(0, 8)}`;

    const anchorSigningMode = (effectiveAnchor?.signingMode ?? "simulation") as
      | "kms"
      | "local"
      | "simulation";

    const packageJson: VerificationPackageJson = {
      version: "2.0",
      platform: "Halogate",
      isSimulated,
      signingMode: anchorSigningMode,
      documentHash,
      documentTitle: proof.documentTitle,
      documentType: proof.documentType,
      tenantProof: {
        merkleRoot: tree.merkleRoot,
        proofPath: proof.proofPath,
      },
      metaProof: anchor?.metaProofPath
        ? {
            metaMerkleRoot: anchor.metaMerkleRoot!,
            proofPath: anchor.metaProofPath,
          }
        : null,
      bitcoinAnchor: effectiveAnchor?.bitcoinTxId
        ? {
            txId: effectiveAnchor.bitcoinTxId,
            blockHeight: effectiveAnchor.bitcoinBlockHeight!,
            blockHash: effectiveAnchor.bitcoinBlockHash!,
            blockTimestamp:
              effectiveAnchor.bitcoinBlockTimestamp?.toISOString() ?? new Date().toISOString(),
            opReturnData: effectiveAnchor.opReturnData || "",
            explorerUrl: `${explorerBase()}${effectiveAnchor.bitcoinTxId}`,
            confirmations: effectiveAnchor.confirmations,
          }
        : null,
      generatedAt: new Date().toISOString(),
      certificateId: certId,
      verificationUrl: `${process.env.APP_URL || "https://halogate.io"}/verify/${certId}`,
      verifiableCredentialUrl: `${process.env.APP_URL || "https://halogate.io"}/api/public/verification/vc/${certId}`,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${process.env.APP_URL || "https://halogate.io"}/verify/${certId}`)}`,
      verificationInstructions: isSimulated
        ? "NOTICE: This anchor is simulated and does not correspond to a real Bitcoin transaction. " +
          "Independent verification against the Bitcoin blockchain is not possible."
        : "To verify independently: 1) SHA-256 hash the original document. " +
          "2) Walk the tenant proof path to reconstruct the tenant Merkle root. " +
          "3) Walk the meta-proof path to reconstruct the meta-root. " +
          "4) Confirm the meta-root matches the OP_RETURN data in the referenced Bitcoin transaction at mempool.space.",
    };

    await db.insert(evidenceVerificationPackages).values({
      orgProfileId: resolvedOrgId,
      certificateId: certId,
      documentHash,
      documentTitle: proof.documentTitle,
      documentType: proof.documentType,
      tenantMerkleRoot: tree.merkleRoot,
      tenantProofPath: proof.proofPath,
      metaMerkleRoot: anchor?.metaMerkleRoot || null,
      metaProofPath: anchor?.metaProofPath || null,
      bitcoinAnchorId: effectiveAnchor?.id || null,
      bitcoinTxId: effectiveAnchor?.bitcoinTxId || null,
      bitcoinBlockHeight: effectiveAnchor?.bitcoinBlockHeight || null,
      verificationStatus: effectiveAnchor?.bitcoinTxId
        ? isSimulated
          ? "simulated"
          : "anchored"
        : "unanchored",
      isSimulated,
      packageJson: packageJson as unknown as Record<string, unknown>,
    });

    logger.info(
      `[BitcoinAnchoring] Generated verification package ${certId} (isSimulated=${isSimulated})`,
    );
    return packageJson;
  }

  verifyPackageIndependently(pkg: VerificationPackageJson): {
    valid: boolean;
    steps: Array<{ step: string; passed: boolean; detail: string }>;
  } {
    const steps: Array<{ step: string; passed: boolean; detail: string }> = [];

    if (pkg.isSimulated) {
      steps.push({
        step: "Simulation Warning",
        passed: false,
        detail:
          "This package was generated in simulation mode. The Bitcoin anchor is not real and cannot be independently verified on-chain.",
      });
    }

    let computedHash = pkg.documentHash;
    for (const step of pkg.tenantProof.proofPath) {
      computedHash =
        step.position === "left"
          ? this.hashPair(step.hash, computedHash)
          : this.hashPair(computedHash, step.hash);
    }

    const tenantRootValid = computedHash === pkg.tenantProof.merkleRoot;
    steps.push({
      step: "Tenant Merkle Proof",
      passed: tenantRootValid,
      detail: tenantRootValid
        ? `Document hash walks to tenant root ${pkg.tenantProof.merkleRoot.slice(0, 16)}...`
        : `Expected ${pkg.tenantProof.merkleRoot.slice(0, 16)}... but computed ${computedHash.slice(0, 16)}...`,
    });

    if (pkg.metaProof) {
      let metaComputed = pkg.tenantProof.merkleRoot;
      for (const step of pkg.metaProof.proofPath) {
        metaComputed =
          step.position === "left"
            ? this.hashPair(step.hash, metaComputed)
            : this.hashPair(metaComputed, step.hash);
      }
      const metaRootValid = metaComputed === pkg.metaProof.metaMerkleRoot;
      steps.push({
        step: "Meta Merkle Proof",
        passed: metaRootValid,
        detail: metaRootValid
          ? `Tenant root walks to meta-root ${pkg.metaProof.metaMerkleRoot.slice(0, 16)}...`
          : `Expected ${pkg.metaProof.metaMerkleRoot.slice(0, 16)}... but computed ${metaComputed.slice(0, 16)}...`,
      });
    }

    if (pkg.bitcoinAnchor) {
      const expectedOpReturn = `HG:${(pkg.metaProof?.metaMerkleRoot || pkg.tenantProof.merkleRoot).slice(0, 64)}`;
      const opReturnValid = pkg.bitcoinAnchor.opReturnData === expectedOpReturn;
      steps.push({
        step: "Bitcoin OP_RETURN Verification",
        passed: opReturnValid && !pkg.isSimulated,
        detail: pkg.isSimulated
          ? "Simulated anchor — OP_RETURN data not verifiable on-chain"
          : opReturnValid
            ? `OP_RETURN matches anchored root in tx ${pkg.bitcoinAnchor.txId.slice(0, 16)}...`
            : `OP_RETURN mismatch: expected ${expectedOpReturn.slice(0, 20)}... got ${pkg.bitcoinAnchor.opReturnData.slice(0, 20)}...`,
      });

      if (!pkg.isSimulated) {
        steps.push({
          step: "Bitcoin Transaction Reference",
          passed: true,
          detail: `Block #${pkg.bitcoinAnchor.blockHeight}, ${pkg.bitcoinAnchor.confirmations} confirmations. Verify at: ${pkg.bitcoinAnchor.explorerUrl}`,
        });
      }
    } else {
      steps.push({
        step: "Bitcoin Anchor",
        passed: false,
        detail: "No Bitcoin anchor found — evidence is pending anchoring",
      });
    }

    const valid = steps.every((s) => s.passed);
    return { valid, steps };
  }

  // ─── Status & history queries ────────────────────────────────────────────────

  async getAnchorStatus(): Promise<{
    lastAnchor: {
      txId: string;
      blockHeight: number;
      timestamp: string;
      leafCount: number;
      isSimulated: boolean;
      signingMode: string;
    } | null;
    pendingCount: number;
    totalAnchored: number;
    nextScheduled: string;
  }> {
    const [latest] = await db
      .select()
      .from(bitcoinAnchors)
      .where(
        and(eq(bitcoinAnchors.anchorType, "meta_root"), eq(bitcoinAnchors.status, "confirmed")),
      )
      .orderBy(desc(bitcoinAnchors.createdAt))
      .limit(1);

    const [pendingResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "pending"));

    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "confirmed"));

    // Next anchor = 1st of next month at 00:00 UTC
    const now = new Date();
    const nextScheduled = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0),
    );

    return {
      lastAnchor: latest
        ? {
            txId: latest.bitcoinTxId || "",
            blockHeight: latest.bitcoinBlockHeight || 0,
            timestamp: latest.confirmedAt?.toISOString() || latest.createdAt?.toISOString() || "",
            leafCount: latest.leafCount,
            isSimulated: latest.isSimulated,
            signingMode: latest.signingMode,
          }
        : null,
      pendingCount: Number(pendingResult?.count || 0),
      totalAnchored: Number(totalResult?.count || 0),
      nextScheduled: nextScheduled.toISOString(),
    };
  }

  /** @deprecated Use getAnchorStatus() */
  getDailyAnchorStatus = this.getAnchorStatus.bind(this);

  async getAnchorHistory(orgProfileId?: string, limit: number = 50): Promise<any[]> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;

    // We allow platform-level history if explicitly requested and no org context exists,
    // but default to tenant scoping for safety.
    const query = resolvedOrgId
      ? db
          .select()
          .from(bitcoinAnchors)
          .where(eq(bitcoinAnchors.orgProfileId, resolvedOrgId))
          .orderBy(desc(bitcoinAnchors.createdAt))
          .limit(limit)
      : db
          .select()
          .from(bitcoinAnchors)
          .where(eq(bitcoinAnchors.anchorType, "meta_root"))
          .orderBy(desc(bitcoinAnchors.createdAt))
          .limit(limit);

    const anchors = await query;
    return anchors.map((a) => ({
      ...a,
      explorerUrl: a.bitcoinTxId ? `${explorerBase()}${a.bitcoinTxId}` : null,
    }));
  }

  /**
   * Returns pending non-simulated meta_root anchors whose createdAt is older
   * than stallHours with fewer than MIN_CONFIRMATIONS. Used by the confirmation
   * poller to fire stall alerts.
   */
  async getStalledAnchors(
    stallHours = 4,
  ): Promise<Array<{ id: number; bitcoinTxId: string; createdAt: Date; confirmations: number }>> {
    const cutoff = new Date(Date.now() - stallHours * 60 * 60 * 1000);
    const stalled = await db
      .select({
        id: bitcoinAnchors.id,
        bitcoinTxId: bitcoinAnchors.bitcoinTxId,
        createdAt: bitcoinAnchors.createdAt,
        confirmations: bitcoinAnchors.confirmations,
      })
      .from(bitcoinAnchors)
      .where(
        and(
          eq(bitcoinAnchors.status, "pending"),
          eq(bitcoinAnchors.isSimulated, false),
          eq(bitcoinAnchors.anchorType, "meta_root"),
          sql`${bitcoinAnchors.createdAt} < ${cutoff}`,
        ),
      );
    return stalled.filter((a) => !!a.bitcoinTxId) as Array<{
      id: number;
      bitcoinTxId: string;
      createdAt: Date;
      confirmations: number;
    }>;
  }

  async getPackagesForOrg(orgProfileId: string): Promise<any[]> {
    return db
      .select()
      .from(evidenceVerificationPackages)
      .where(eq(evidenceVerificationPackages.orgProfileId, orgProfileId))
      .orderBy(desc(evidenceVerificationPackages.createdAt));
  }

  async getPackageByCertificateId(certificateId: string): Promise<any | null> {
    const [pkg] = await db
      .select()
      .from(evidenceVerificationPackages)
      .where(eq(evidenceVerificationPackages.certificateId, certificateId));
    return pkg || null;
  }

  async getPlatformAnchorOverview(): Promise<{
    totalAnchors: number;
    totalEvidenceItems: number;
    totalOrgsAnchored: number;
    confirmedAnchors: number;
    pendingAnchors: number;
    failedAnchors: number;
    simulatedAnchors: number;
    kmsAnchors: number;
    totalFeesSats: number;
    avgConfirmations: number;
    lastAnchorTime: string | null;
    anchorsByDay: Array<{ date: string; count: number }>;
  }> {
    const [totalResult] = await db.select({ count: sql<number>`count(*)` }).from(bitcoinAnchors);
    const [evidenceResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(evidenceVerificationPackages);
    const [confirmedResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "confirmed"));
    const [pendingResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "pending"));
    const [failedResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "failed"));
    const [simulatedResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.isSimulated, true));
    const [kmsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.signingMode, "kms"));
    const [feeResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(fee_spent_sats), 0)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "confirmed"));
    const [avgConfResult] = await db
      .select({ avg: sql<number>`COALESCE(AVG(confirmations), 0)` })
      .from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.status, "confirmed"));

    const orgResult = await db.execute(
      sql`SELECT COUNT(DISTINCT org_profile_id) as count FROM bitcoin_anchors WHERE org_profile_id IS NOT NULL`,
    );
    const orgRows = (orgResult.rows || orgResult) as any[];

    const [latestAnchor] = await db
      .select()
      .from(bitcoinAnchors)
      .orderBy(desc(bitcoinAnchors.createdAt))
      .limit(1);

    return {
      totalAnchors: Number(totalResult?.count || 0),
      totalEvidenceItems: Number(evidenceResult?.count || 0),
      totalOrgsAnchored: Number(orgRows[0]?.count || 0),
      confirmedAnchors: Number(confirmedResult?.count || 0),
      pendingAnchors: Number(pendingResult?.count || 0),
      failedAnchors: Number(failedResult?.count || 0),
      simulatedAnchors: Number(simulatedResult?.count || 0),
      kmsAnchors: Number(kmsResult?.count || 0),
      totalFeesSats: Number(feeResult?.total || 0),
      avgConfirmations: Math.round(Number(avgConfResult?.avg || 0)),
      lastAnchorTime: latestAnchor?.createdAt?.toISOString() || null,
      anchorsByDay: await (async () => {
        const rows = await db.execute(sql`
          SELECT DATE(created_at)::text AS date, COUNT(*)::int AS count
          FROM bitcoin_anchors
          WHERE anchor_type = 'meta_root'
            AND created_at >= NOW() - INTERVAL '30 days'
          GROUP BY DATE(created_at)
          ORDER BY date ASC
        `);
        return ((rows.rows || rows) as any[]).map((r: any) => ({
          date: r.date,
          count: Number(r.count),
        }));
      })(),
    };
  }

  /**
   * Partner summary — batched to avoid N+1 query per client org.
   */
  async getPartnerAnchorSummary(clientOrgIds: string[]): Promise<{
    totalClients: number;
    clientsWithAnchoring: number;
    totalEvidenceAnchored: number;
    clientBreakdown: Array<{ orgId: string; anchored: number; lastAnchor: string | null }>;
  }> {
    if (clientOrgIds.length === 0) {
      return {
        totalClients: 0,
        clientsWithAnchoring: 0,
        totalEvidenceAnchored: 0,
        clientBreakdown: [],
      };
    }

    // Batched evidence count per org
    const evidenceCounts = await db.execute(sql`
      SELECT org_profile_id, COUNT(*)::int AS cnt
      FROM evidence_verification_packages
      WHERE org_profile_id = ANY(${clientOrgIds})
      GROUP BY org_profile_id
    `);
    const countMap = new Map<string, number>(
      ((evidenceCounts.rows || evidenceCounts) as any[]).map((r: any) => [
        r.org_profile_id,
        Number(r.cnt),
      ]),
    );

    // Batched latest anchor per org
    const latestAnchors = await db.execute(sql`
      SELECT DISTINCT ON (org_profile_id) org_profile_id, created_at
      FROM bitcoin_anchors
      WHERE org_profile_id = ANY(${clientOrgIds})
      ORDER BY org_profile_id, created_at DESC
    `);
    const latestMap = new Map<string, string>(
      ((latestAnchors.rows || latestAnchors) as any[]).map((r: any) => [
        r.org_profile_id,
        r.created_at?.toISOString() ?? null,
      ]),
    );

    const breakdown = clientOrgIds.map((orgId) => ({
      orgId,
      anchored: countMap.get(orgId) ?? 0,
      lastAnchor: latestMap.get(orgId) ?? null,
    }));

    return {
      totalClients: clientOrgIds.length,
      clientsWithAnchoring: breakdown.filter((b) => b.anchored > 0).length,
      totalEvidenceAnchored: breakdown.reduce((sum, b) => sum + b.anchored, 0),
      clientBreakdown: breakdown,
    };
  }
}

export const bitcoinAnchoringService = new BitcoinAnchoringService();
