import crypto from "crypto";
import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { 
  evidenceChainEntries, 
  type InsertEvidenceChainEntry 
} from "@shared/schema-audit-phase4";
import { crossPortalEventService } from "./crossPortalEventService";
import { evidenceHarvestingRegistry } from "./evidenceHarvestingRegistry";
import { logger } from "../logger";

/**
 * Evidence Harvester Agent ("The Gatherer")
 * 
 * Evolved from the HALOGATE Neural Compliance Network.
 * Autonomously harvests proofs for identified compliance gaps.
 */
export class HarvesterAgent {
  /**
   * Initialize the agent and subscribe to platform triggers
   */
  async initialize() {
    logger.info("[HarvesterAgent] Initializing Autonomous Gatherer...");
    
    // Listen for remediation activations (Phase 1 trigger)
    crossPortalEventService.subscribe("remediation.plan_activated", async (payload: any) => {
      await this.processHarvestingSignal(payload);
    });

    // Listen for high-severity predictive drifts (Direct trigger)
    crossPortalEventService.subscribe("compliance.cross_border_signal", async (signal: any) => {
      if (signal.severity === "critical") {
        await this.processHarvestingSignal(signal);
      }
    });
  }

  /**
   * Process a signal and attempt to harvest evidence for the affected control
   */
  private async processHarvestingSignal(payload: any) {
    const { orgProfileId, sourceControlId } = payload;
    
    if (!orgProfileId || !sourceControlId) return;

    logger.info(`[HarvesterAgent] Signal received for ${sourceControlId} (Org: ${orgProfileId}). Identifying proof sources...`);

    const logic = evidenceHarvestingRegistry[sourceControlId];
    
    if (!logic) {
      logger.warn(`[HarvesterAgent] No automated harvesting logic found for control ID: ${sourceControlId}`);
      return;
    }

    try {
      // 1. Harvest the Proof
      const proofResult = await logic(String(orgProfileId));
      
      // 2. Register in Evidence Chain
      const entryId = await this.registerEvidence(orgProfileId, proofResult);
      
      logger.info(`[HarvesterAgent] Successfully harvested ${proofResult.type} for ${sourceControlId}. Chain Entry: ${entryId}`);
      
      // 3. Emit success signal
      await crossPortalEventService.publishEvent("evidence.harvested", {
        orgProfileId,
        controlId: sourceControlId,
        entryId,
        evidenceType: proofResult.type
      }, { sourcePortal: "harvester-agent" });

    } catch (error) {
      logger.error(`[HarvesterAgent] Failed to harvest evidence for ${sourceControlId}:`, error);
    }
  }

  /**
   * Register harvested content into the 2026-standard Evidence Chain
   */
  private async registerEvidence(orgProfileId: string, proof: any): Promise<number> {
    const contentStr = JSON.stringify(proof.content);
    const contentHash = crypto.createHash("sha256").update(contentStr).digest("hex");
    
    // Find the last entry for the chain to link hashes
    const [lastEntry] = await db.select()
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.orgProfileId, orgProfileId))
      .orderBy(desc(evidenceChainEntries.sequenceNumber))
      .limit(1);

    const sequenceNumber = (lastEntry?.sequenceNumber || 0) + 1;
    const previousHash = lastEntry?.chainHash || null;
    const chainHash = crypto.createHash("sha256").update(`${previousHash || "genesis"}:${contentHash}`).digest("hex");

    const newEntry: InsertEvidenceChainEntry = {
      orgProfileId,
      chainId: `autonomous-harvest-${orgProfileId}`,
      sequenceNumber,
      evidenceType: proof.type,
      sourceId: `harvester-${crypto.randomUUID().slice(0, 8)}`,
      sourceTitle: proof.title,
      contentHash,
      previousHash,
      chainHash,
      signedBy: "system:harvester-agent",
      metadata: {
        harvestedAt: new Date().toISOString(),
        automated: true
      }
    };

    const [inserted] = await db.insert(evidenceChainEntries).values(newEntry).returning();
    return inserted.id;
  }
}

export const harvesterAgent = new HarvesterAgent();
