/**
 * Interconnect Schema & Interface
 * 
 * Defines the PredictiveObserver protocol for the Neural Compliance Network.
 */

import { z } from "zod";

export interface PredictiveObserver {
  /**
   * Signal the Cross-Border Impact of a mutation.
   * @param event The event being emitted.
   * @param sourceControlId The original control ID that was updated.
   * @param orgProfileId The tenant context.
   */
  emitSignal(event: string, sourceControlId: string, orgProfileId: string): Promise<void>;
  
  /**
   * Evaluate the downstream regulatory impact.
   * @param sourceControlId The source control ID.
   * @param orgProfileId The tenant context.
   */
  evaluateImpact(sourceControlId: string, orgProfileId: string): Promise<void>;
}

export const CrossBorderSignalSchema = z.object({
  id: z.string().uuid().optional(),
  sourceFramework: z.string().optional(),
  sourceControlId: z.string(),
  sourceJurisdiction: z.string().optional(),
  impactedFrameworks: z.array(z.string()).optional(),
  orgProfileId: z.string(),
  severity: z.enum(["low", "medium", "high", "critical"]),
  payload: z.record(z.unknown()).optional(),
  timestamp: z.date().optional(),
});

export type CrossBorderSignal = z.infer<typeof CrossBorderSignalSchema>;
