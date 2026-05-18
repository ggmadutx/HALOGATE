/**
 * AI Agent Domain Types
 * 
 * Part of HALOGATE V1 — AI-Powered Compliance Intelligence
 */

import { ComplianceControl, MarketAccessPathway } from '../jurisdiction-mesh/types';

export interface ComplianceScore {
  score: number; // 0-100
  level: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  reasoning: string;
}

export interface MarketPathwayAssessment {
  pathwayId: string;
  pathwayName: string;
  overallComplianceScore: number;
  criticalGaps: string[];
  recommendedMitigations: string[];
  estimatedAuditReadiness: number; // 0-100
  jurisdictionScores: Record<string, number>;
  reasoning?: string;
  evidenceTraces?: any[]; // Links to cryptographically-anchored truth
}

export interface AgentComplianceTask {
  id: string;
  orgProfileId: string;
  targetPathwayId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: MarketPathwayAssessment;
  createdAt: Date;
  updatedAt: Date;
}

export type AIAgentCapability = 
  | 'market_access_analyzer'
  | 'bridge_compliance_scorer'
  | 'cross_border_risk_engine';
