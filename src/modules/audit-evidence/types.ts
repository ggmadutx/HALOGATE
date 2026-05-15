import { z } from "zod";

export interface EvidenceTrace {
  id: string;
  fingerprint: string;
  actionType: string;
  timestamp: Date;
  status: "verified" | "pending" | "disputed";
  merkleRoot?: string;
  blockchainTxHash?: string;
}

export interface AuditReadinessScore {
  score: number;
  criticalGaps: number;
  evidenceCount: number;
  lastAssessment: Date;
  isAuditReady: boolean;
}

export const evidenceSearchSchema = z.object({
  jurisdictionId: z.string().optional(),
  entityType: z.string().optional(),
  limit: z.number().default(10),
});

export type EvidenceSearch = z.infer<typeof evidenceSearchSchema>;
