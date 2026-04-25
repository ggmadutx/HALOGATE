import { db } from "../db";
import { eq, and, sql, desc } from "drizzle-orm";
import {
  notificationPulseBatches,
  notificationPulseItems,
  type NotificationPulseItem,
  type NotificationPulseBatch,
} from "../../shared/schema/regulatory";
import { notifications } from "../../shared/schema/enterprise-modules";
import { griotReasoningService } from "./griotReasoningService";
import { narrativeGeneratorService } from "./narrativeGeneratorService";
import { logger } from "../logger";

export class NotificationPulseService {
  /**
   * Processes an incoming event (e.g., regulatory change) and routes it to
   * either an immediate notification or the organization's current pulse batch.
   */
  async processEvent(params: {
    orgProfileId: string;
    title: string;
    message: string;
    jurisdictionCode?: string;
    assetId?: string;
    metadata?: any;
  }) {
    const { orgProfileId, title, message, jurisdictionCode, assetId, metadata } = params;

    // 1. Calculate Utility Score (Us)
    const scoring = await griotReasoningService.calculateUtilityScore({
      impactLevel: metadata?.impactLevel || 0.5,
      assetExposure: assetId ? 1.0 : 0.2, // Higher if anchored to an asset
      deadlineVelocity: metadata?.deadlineVelocity || 0.1,
    });

    const utilityScore = scoring.score;

    // 2. Perform 2-hop traversal for deep reasoning trace if asset is provided
    let reasoningTrace = "";
    if (assetId) {
      const impacts = await griotReasoningService.mapJurisdictionalImpact(
        orgProfileId,
        jurisdictionCode || "GLOBAL",
      );
      // Filter for specific asset if possible, or provide general reasoning
      reasoningTrace =
        impacts.length > 0
          ? `Griot detected downstream impact via 2-hop traversal. ${impacts.length} dependency vectors identified.`
          : "Standard logic gap analysis performed.";
    }

    // 3. Routing decision based on Utility Score Us > 0.65 for immediate alerts
    if (utilityScore > 0.65) {
      logger.info(
        `[Griot Pulse] High Utility Event (${utilityScore.toFixed(2)}). Routing to immediate notification.`,
        { orgProfileId },
      );

      await db.insert(notifications).values({
        orgProfileId,
        type: "system",
        title: `CRITICAL: ${title}`,
        message: `${message}\n\nReasoning Trace: ${reasoningTrace}`,
        priority: "high",
        createdAt: new Date(),
      });

      return { routed: "immediate", utilityScore };
    }

    // 4. Batch items with Low-Mid Us into the current "Collecting" pulse
    logger.info(
      `[Griot Pulse] Low Utility Event (${utilityScore.toFixed(2)}). Batching for Sovereign Pulse.`,
      { orgProfileId },
    );

    let [activeBatch] = await db
      .select()
      .from(notificationPulseBatches)
      .where(
        and(
          eq(notificationPulseBatches.orgProfileId, orgProfileId),
          eq(notificationPulseBatches.status, "collecting"),
        ),
      )
      .limit(1);

    if (!activeBatch) {
      [activeBatch] = await db
        .insert(notificationPulseBatches)
        .values({
          orgProfileId,
          batchName: `Sovereign Pulse - ${new Date().toISOString().split("T")[0]}`,
          status: "collecting",
        })
        .returning();
    }

    await db.insert(notificationPulseItems).values({
      batchId: activeBatch.id,
      orgProfileId,
      title,
      message,
      utilityScore,
      jurisdictionCode,
      urgencyLevel: utilityScore > 0.4 ? "high" : "low",
      metadata: { ...metadata, reasoningTrace },
    });

    // Update batch stats
    const items = await db
      .select()
      .from(notificationPulseItems)
      .where(eq(notificationPulseItems.batchId, activeBatch.id));
    const avgScore = items.reduce((acc, curr) => acc + curr.utilityScore, 0) / items.length;

    await db
      .update(notificationPulseBatches)
      .set({
        itemCount: items.length,
        averageUtilityScore: avgScore,
      })
      .where(eq(notificationPulseBatches.id, activeBatch.id));

    return { routed: "batched", batchId: activeBatch.id, utilityScore };
  }

  /**
   * Flushes the current pulse batch for an organization, consolidating items
   * into a "Chain of Proof" summary notification.
   */
  async flushPulse(orgProfileId: string) {
    const [batch] = await db
      .select()
      .from(notificationPulseBatches)
      .where(
        and(
          eq(notificationPulseBatches.orgProfileId, orgProfileId),
          eq(notificationPulseBatches.status, "collecting"),
        ),
      )
      .limit(1);

    if (!batch || batch.itemCount === 0) {
      return { status: "no_items_to_flush" };
    }

    const items = await db
      .select()
      .from(notificationPulseItems)
      .where(eq(notificationPulseItems.batchId, batch.id));

    // Generate consolidated narrative using Claude
    const narrativeResult = await narrativeGeneratorService.generateChainOfProof({
      evidenceHashes: items.map((i) => i.id),
      frameworkRequirements: `Aggregate of ${items.length} jurisdictional pulses. Average Utility: ${batch.averageUtilityScore?.toFixed(2)}`,
      reasoningTrace: items.map((i) => i.title).join("; "),
    });

    // Create the "Sovereign Pulse" summary notification
    await db.insert(notifications).values({
      orgProfileId,
      type: "system",
      title: `Griot Sovereign Pulse: ${items.length} Events Consolidated`,
      message: narrativeResult.narrative,
      priority: "normal",
      createdAt: new Date(),
    });

    // Close the batch
    await db
      .update(notificationPulseBatches)
      .set({
        status: "flushed",
        flushedAt: new Date(),
      })
      .where(eq(notificationPulseBatches.id, batch.id));

    logger.info(`[Griot Pulse] Flushed ${items.length} items for Org ${orgProfileId}`, {
      batchId: batch.id,
    });

    return {
      status: "flushed",
      itemCount: items.length,
      narrative: narrativeResult.narrative,
    };
  }
}

export const notificationPulseService = new NotificationPulseService();
