import { db } from "../db";
import { auditLogs, auditEvidencePackages } from "@shared/schema";
import { desc, sql, eq, and, gte, lte } from "drizzle-orm";
import { logger } from "../logger";

export interface TimelineEvent {
  id: string;
  type: "REASONING_BLOCK" | "EVIDENCE_ANCHOR" | "DRIFT_DETECTED";
  timestamp: Date;
  action: string;
  summary: string;
  details: any;
  integrityHash: string | null;
  previousHash?: string | null;
  metadata?: any;
}

/**
 * Forensic Timeline Service
 * 
 * Orchestrates the "Time-Travel" audit experience by interleaving 
 * agentic reasoning traces with cryptographically anchored evidence.
 */
class ForensicTimelineService {
  
  /**
   * Retrieves a unified timeline for a specific org profile
   */
  public async getTimeline(
    orgProfileId: string, 
    options: { limit?: number; start?: Date; end?: Date } = {}
  ): Promise<TimelineEvent[]> {
    const { limit = 50, start, end } = options;
    
    logger.info(`[ForensicTimeline] Fetching history for Org [${orgProfileId}]`);

    // 1. Fetch Agent Decisions (Forensic Blocks)
    const reasoningLogs = await db.select()
      .from(auditLogs)
      .where(
        and(
          eq(auditLogs.orgProfileId, orgProfileId),
          eq(auditLogs.resourceType, "AGENTIC_AUTONOMY"),
          start ? gte(auditLogs.createdAt, start) : undefined,
          end ? lte(auditLogs.createdAt, end) : undefined
        )
      )
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);

    // 2. Fetch Evidence Milestones (Anchored Packs)
    // Note: auditEvidencePackages.orgProfileId is an integer in some schemas, 
    // but varchar context is used in others. Handling cautiously.
    const evidencePacks = await db.select()
      .from(auditEvidencePackages)
      .where(
        and(
          eq(sql`${auditEvidencePackages.orgProfileId}::text`, orgProfileId),
          start ? gte(auditEvidencePackages.generatedAt, start) : undefined,
          end ? lte(auditEvidencePackages.generatedAt, end) : undefined
        )
      )
      .orderBy(desc(auditEvidencePackages.generatedAt))
      .limit(limit);

    // 3. Map and Interleave
    const timeline: TimelineEvent[] = [
      ...reasoningLogs.map(log => ({
        id: log.id,
        type: "REASONING_BLOCK" as const,
        timestamp: log.createdAt!,
        action: log.action.replace("AGENT_DECISION:", ""),
        summary: log.resourceType,
        details: log.details,
        integrityHash: log.integrityHash,
        previousHash: log.previousHash,
        metadata: {
          agentId: log.resourceId,
          userName: log.userName
        }
      })),
      ...evidencePacks.map(pack => ({
        id: pack.id,
        type: "EVIDENCE_ANCHOR" as const,
        timestamp: pack.generatedAt!,
        action: "EVIDENCE_SNAPSHOT",
        summary: pack.packageType,
        details: {
          totalItems: pack.totalEvidenceItems,
          merkleRoot: pack.merkleRoot,
          txHash: pack.blockchainTxHash
        },
        integrityHash: pack.integrityHash,
        metadata: {
          frameworks: pack.frameworkScope,
          status: pack.status
        }
      }))
    ];

    // Final Sort and return
    return timeline.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Retrieves a specific "Point in Time" summary
   */
  public async getSnapshotAt(orgProfileId: string, timestamp: Date) {
    // In a real implementation, this would reconstruct the DB state 
    // using the audit log's before/after states.
    // For the Sovereign Scrubber, we return the closest reasoning trace.
    const [log] = await db.select()
      .from(auditLogs)
      .where(
        and(
          eq(auditLogs.orgProfileId, orgProfileId),
          lte(auditLogs.createdAt, timestamp)
        )
      )
      .orderBy(desc(auditLogs.createdAt))
      .limit(1);

    return log;
  }
}

export const forensicTimelineService = new ForensicTimelineService();
