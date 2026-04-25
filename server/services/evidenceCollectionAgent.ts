import crypto from "crypto";
import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { evidenceChainEntries, type InsertEvidenceChainEntry } from "@shared/schema-audit-phase4";
import { crossPortalEventService } from "./crossPortalEventService";
import { evidenceCollectionRegistry } from "./evidenceCollectionRegistry";
import { logger } from "../logger";

/**
 * Evidence Collection Agent ("The Gatherer")
 *
 * Evolved from the HALOGATE Neural Compliance Network.
 * Autonomously collects proofs for identified compliance gaps.
 */
export class EvidenceCollectionAgent {
  /**
   * Initialize the agent and subscribe to platform triggers
   */
  async initialize() {
    logger.info("[EvidenceCollectionAgent] Initializing Autonomous Gatherer...");

    // Listen for remediation activations (Phase 1 trigger)
    crossPortalEventService.subscribe("remediation.plan_activated", async (payload: any) => {
      await this.processCollectionSignal(payload);
    });

    // Listen for remediation task completion (Agent 2 primary trigger)
    crossPortalEventService.subscribe("remediation.task_completed", async (payload: any) => {
      await this.processTaskCompletion(payload);
    });

    // Listen for high-severity predictive drifts (Direct trigger)
    crossPortalEventService.subscribe("compliance.cross_border_signal", async (signal: any) => {
      if (signal.severity === "critical") {
        await this.processCollectionSignal(signal);
      }
    });
  }

  /**
   * Process a task completion signal
   */
  private async processTaskCompletion(payload: any) {
    const { taskId, orgProfileId, sourceControlId } = payload;
    logger.info(
      `[EvidenceCollectionAgent] Task ${taskId} completed for ${sourceControlId}. Initiating collection...`,
    );

    await this.processCollectionSignal({
      orgProfileId,
      sourceControlId,
      trigger: "task_completion",
      taskId,
    });
  }

  /**
   * Process a signal and attempt to collect evidence for the affected control
   */
  private async processCollectionSignal(payload: any) {
    const { orgProfileId, sourceControlId } = payload;

    if (!orgProfileId || !sourceControlId) return;

    logger.info(
      `[EvidenceCollectionAgent] Signal received for ${sourceControlId} (Org: ${orgProfileId}). Identifying proof sources...`,
    );

    const logic = evidenceCollectionRegistry[sourceControlId];

    if (!logic) {
      logger.warn(
        `[EvidenceCollectionAgent] No automated collection logic found for control ID: ${sourceControlId}`,
      );
      return;
    }

    try {
      // 1. Collect the Proof
      const proofResult = await logic(String(orgProfileId));

      // 2. Register in Evidence Chain
      const entryId = await this.registerEvidence(orgProfileId, proofResult);

      logger.info(
        `[EvidenceCollectionAgent] Successfully collected ${proofResult.type} for ${sourceControlId}. Chain Entry: ${entryId}`,
      );

      // 3. Emit success signal
      await crossPortalEventService.publishEvent(
        "evidence.collected",
        {
          orgProfileId,
          controlId: sourceControlId,
          entryId,
          evidenceType: proofResult.type,
        },
        { sourcePortal: "evidence-collection-agent" },
      );
    } catch (error) {
      logger.error(
        `[EvidenceCollectionAgent] Failed to collect evidence for ${sourceControlId}:`,
        error,
      );
    }
  }

  /**
   * Register collected content into the 2026-standard Evidence Chain
   */
  private async registerEvidence(orgProfileId: string, proof: any): Promise<number> {
    const contentStr = JSON.stringify(proof.content);
    const contentHash = crypto.createHash("sha256").update(contentStr).digest("hex");

    // Find the last entry for the chain to link hashes
    const [lastEntry] = await db
      .select()
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.orgProfileId, orgProfileId))
      .orderBy(desc(evidenceChainEntries.sequenceNumber))
      .limit(1);

    const sequenceNumber = (lastEntry?.sequenceNumber || 0) + 1;
    const previousHash = lastEntry?.chainHash || null;
    const chainHash = crypto
      .createHash("sha256")
      .update(`${previousHash || "genesis"}:${contentHash}`)
      .digest("hex");

    const newEntry: InsertEvidenceChainEntry = {
      orgProfileId,
      chainId: `autonomous-collection-${orgProfileId}`,
      sequenceNumber,
      evidenceType: proof.type,
      sourceId: `collector-${crypto.randomUUID().slice(0, 8)}`,
      sourceTitle: proof.title,
      contentHash,
      previousHash,
      chainHash,
      signedBy: "system:evidence-collection-agent",
      metadata: {
        collectedAt: new Date().toISOString(),
        automated: true,
      },
    };

    const [inserted] = await db.insert(evidenceChainEntries).values(newEntry).returning();
    return inserted.id;
  }
}

export const evidenceCollectionAgent = new EvidenceCollectionAgent();
