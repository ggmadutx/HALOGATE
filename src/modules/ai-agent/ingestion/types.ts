/**
 * Neural Ingestion Module Types
 */

import { RegulatoryUpdate } from "../../../../shared/schema";

export interface RegulatoryImpactAnalysis {
  updateId: string;
  affectedJurisdictions: string[];
  affectedBridges: string[];
  complianceScoreImpact: number;
  mitigationRequirement: string;
  evidenceFingerprint: string;
}

export interface IngestionResult {
  updateId: string;
  status: 'processed' | 'analyzed' | 'grounded' | 'failed';
  analysis?: RegulatoryImpactAnalysis;
  error?: string;
}
