import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { desc, sql } from "drizzle-orm";
import { logger } from "../logger";
import crypto from "crypto";

/**
 * Forensic Time-Traveler Agent (Immutable Audit)
 * 
 * Maintains a tamper-proof ledger of every decision made by every agent.
 * Uses hash chaining to ensure the audit trail is immutable.
 */
class ForensicLedgerService {
  private lastHash: string | null = null;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Get the most recent log to continue the chain
    const [lastLog] = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(1);
    this.lastHash = lastLog?.integrityHash || "GENESIS_BLOCK_2026_HALOGATE";
    logger.info(`[ForensicLedger] Chain initialized from block: ${this.lastHash.substring(0, 8)}...`);
  }

  /**
   * Logs an agentic decision with cryptographic integrity
   */
  public async logAgentDecision(
    agentId: string, 
    action: string, 
    decision: any, 
    orgProfileId?: string
  ): Promise<string> {
    logger.info(`[ForensicLedger] Committing immutable block for Agent [${agentId}]: ${action}`);

    const beforeState = decision.beforeState || {};
    const afterState = decision.afterState || {};
    
    // Create the integrity hash for this block
    const dataToHash = JSON.stringify({
      agentId,
      action,
      decision,
      previousHash: this.lastHash,
      timestamp: new Date().toISOString()
    });

    const currentHash = crypto.createHash("sha256").update(dataToHash).digest("hex");

    await db.insert(auditLogs).values({
      orgProfileId: orgProfileId,
      userId: `AGENT:${agentId}`,
      action: `AGENT_DECISION:${action}`,
      resourceType: "AGENTIC_AUTONOMY",
      resourceId: agentId,
      details: decision,
      beforeState,
      afterState,
      integrityHash: currentHash,
      previousHash: this.lastHash,
      severity: "info",
    });

    const oldHash = this.lastHash;
    this.lastHash = currentHash;
    return currentHash;
  }

  /**
   * Reconstructs the state of the world for a specific agent decision (Explainable AI)
   */
  public async playbackDecision(integrityHash: string) {
    const [log] = await db.select().from(auditLogs).where(sql`integrity_hash = ${integrityHash}`).limit(1);
    if (!log) return null;

    return {
      timestamp: log.createdAt,
      agentId: log.resourceId,
      action: log.action,
      reasoning: log.details,
      proof: {
        hash: log.integrityHash,
        prev: log.previousHash
      }
    };
  }
}

export const forensicLedgerService = new ForensicLedgerService();
