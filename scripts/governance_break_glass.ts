import { db } from "../server/db";
import { governanceState } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { logger } from "../server/logger";
import { forensicLedgerService } from "../server/services/forensicLedgerService";

/**
 * Governance Break-Glass Protocol
 *
 * EMERGENCY USE ONLY: Unseals the platform for structural compliance modifications.
 * This script is required before Phase 30 schema changes can be applied.
 */
async function breakGlass() {
  logger.warn("[BREAK-GLASS] INITIATING EMERGENCY UNSEAL PROTOCOL...");

  try {
    // 1. Log the break-glass event to the Forensic Ledger
    await forensicLedgerService.logAgentDecision(
      "sentinel",
      "GOVERNANCE_BREAK_GLASS",
      {
        reason: "Phase 30: Mila AI Governance Operationalization",
        action: "UNSEAL",
        timestamp: new Date().toISOString(),
      },
      "global",
      { confidence: 1.0, logicBranch: "emergency-maintenance" },
    );

    // 2. Update the governance state to unsealed
    const [currentState] = await db
      .select()
      .from(governanceState)
      .orderBy(desc(governanceState.updatedAt))
      .limit(1);

    if (!currentState) {
      logger.error("[BREAK-GLASS] FAILED: No governance state found to unseal.");
      process.exit(1);
    }

    await db
      .update(governanceState)
      .set({
        isSealed: false,
        updatedAt: new Date(),
      })
      .where(eq(governanceState.id, currentState.id));

    logger.info(`[BREAK-GLASS] SUCCESS: Platform UNSEALED. State ID: ${currentState.id}`);
    process.exit(0);
  } catch (error) {
    logger.error("[BREAK-GLASS] CRITICAL FAILURE:", error);
    process.exit(1);
  }
}

breakGlass();
