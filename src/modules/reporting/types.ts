/**
 * Reporting Module Types
 * 
 * Defines the structure for sovereign compliance reports and audit evidence packages.
 */

export interface ReportEvidenceTrace {
  fingerprint: string;
  timestamp: string;
  source: string;
  status: 'verified' | 'pending' | 'failed';
}

export interface ComplianceReportParams {
  orgProfileId: string;
  orgName: string;
  pathwayId: string;
  pathwayName: string;
  assessment: {
    score: number;
    reasoning: string;
    criticalGaps: string[];
    evidenceTraces: ReportEvidenceTrace[];
  };
  generatedBy: string;
}

export interface ReportGenerationResult {
  buffer: Buffer;
  hash: string;
  filename: string;
}
