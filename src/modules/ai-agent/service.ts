/**
 * AI Agent Domain Service
 * 
 * Orchestrates autonomous compliance scoring using the Jurisdiction Mesh.
 * Leverages the platform's multi-provider LLM infrastructure for reasoning.
 * Grounded in cryptographically-anchored truth from the Evidence Vault.
 */

import * as meshService from '../jurisdiction-mesh/index.js';
import { auditEvidenceService } from '../audit-evidence/index.js';
import { COMPLIANCE_AGENT_PROMPTS } from './prompts.js';
import { MarketPathwayAssessment } from './types.js';
import { buildProviderChain, callWithFailover } from '../../../server/services/agentLLMService.js';
import { AI_MODELS } from '../../../server/services/aiModelConfig.js';
import { logger } from '../../../server/logger.js';

export class AIAgentService {
  /**
   * Performs an autonomous compliance assessment for a specific market pathway.
   * Grounded in real evidence traces for Auditor Verification Mode.
   * 
   * @param orgProfileId - The ID of the organization profile
   * @param pathwayId - The ID of the pathway to assess (e.g., 'US-EU-MAURITIUS-BRIDGE')
   * @param orgContext - Additional context about the organization
   * @returns A structured assessment result
   */
  public async assessMarketPathway(
    orgProfileId: string,
    pathwayId: string,
    orgContext?: string
  ): Promise<MarketPathwayAssessment> {
    const pathwayData = await meshService.getPathwayWithStepsAsync(pathwayId);
    if (!pathwayData) {
      throw new Error(`Pathway ${pathwayId} not found in Jurisdiction Mesh.`);
    }
    const { pathway } = pathwayData;

    const bridgeJurisdictions = await Promise.all(
      (pathway.bridgeJurisdictions as string[] || []).map(code => 
        meshService.getJurisdictionByCodeAsync(code)
      )
    );
    const validBridges = bridgeJurisdictions.filter(Boolean);

    // 1. Fetch relevant evidence traces for grounding
    // We fetch evidence for each jurisdiction in the bridge to prove "existence" of controls
    const evidenceTraces = await auditEvidenceService.getEvidenceTraces(orgProfileId, {
      limit: 10,
      entityType: 'policy_version' // Simplified: focus on policy signoffs for now
    });

    // Build the prompt context from the live mesh and evidence vault
    const topology = JSON.stringify(await meshService.getMeshSummaryAsync(), null, 2);
    const bridgeControls = validBridges.map(j => ({
      jurisdiction: j?.name,
      controls: meshService.getControlsForJurisdiction(j?.code as any)
    }));

    const prompt = COMPLIANCE_AGENT_PROMPTS.market_access_analyzer
      .replace('{ORIGIN}', pathway.originRegion)
      .replace('{BRIDGE}', pathway.bridgeJurisdictions.join(', '))
      .replace('{TARGET}', pathway.targetMarket)
      .replace('{TOPOLOGY}', topology)
      .replace('{CONTROLS}', JSON.stringify(bridgeControls, null, 2))
      .replace('{EVIDENCE}', JSON.stringify(evidenceTraces, null, 2));

    logger.info(`[AIAgent] Invoking evidence-grounded reasoning for pathway: ${pathwayId} (Evidence count: ${evidenceTraces.length})`);

    try {
      const chain = buildProviderChain();
      const result = await callWithFailover(chain, prompt, {
        primaryModel: AI_MODELS.gemini.pro,
        secondaryModel: AI_MODELS.anthropic.sonnet,
        systemPrompt: "You are the HALOGATE AI Compliance Strategist. Analyze the provided regulatory topology, controls, and cryptographically-anchored evidence to score market access pathways.",
        responseFormat: "json"
      });

      const parsed = JSON.parse(result.text);

      return {
        pathwayId,
        pathwayName: pathway.name,
        overallComplianceScore: parsed.overallComplianceScore || 0,
        criticalGaps: parsed.criticalGaps || [],
        recommendedMitigations: parsed.recommendedMitigations || [],
        estimatedAuditReadiness: parsed.overallComplianceScore || 0,
        reasoning: parsed.reasoning,
        jurisdictionScores: parsed.jurisdictionScores || {},
        evidenceTraces: evidenceTraces // Pass the traces back for UI display
      };
    } catch (error: any) {
      logger.error(`[AIAgent] LLM Reasoning failed, falling back to heuristic: ${error.message}`);
      
      // Heuristic Fallback if LLM fails
      const isMauritius = pathwayId.includes('MAURITIUS');
      return {
        pathwayId,
        pathwayName: pathway.name,
        overallComplianceScore: isMauritius ? 92 : 65,
        criticalGaps: isMauritius 
          ? ["Travel Rule Interoperability Check Required"] 
          : ["Direct EU Licensing Required", "High Capital Adequacy Threshold"],
        recommendedMitigations: isMauritius
          ? ["Enable Notabene Integration"]
          : ["Establish EU Subsidiary", "Apply for full MiCA CASP license"],
        estimatedAuditReadiness: isMauritius ? 95 : 60,
        reasoning: `Heuristic analysis: ${isMauritius ? "Mauritius bridge provides optimized MiCA Art 60 path." : "Direct US-EU path requires intensive local licensing."}`,
        jurisdictionScores: isMauritius ? { "MU": 98, "EU": 85 } : { "US": 90, "EU": 40 },
        evidenceTraces: evidenceTraces
      };
    }
  }

  /**
   * Analyzes a regulatory update to determine its impact on the Jurisdiction Mesh.
   * 
   * @param update - The regulatory update to analyze
   * @returns The impact analysis result
   */
  public async analyzeRegulatoryUpdate(update: any): Promise<any> {
    const prompt = COMPLIANCE_AGENT_PROMPTS.regulatory_impact_analyzer
      .replace('{TITLE}', update.title)
      .replace('{REGULATION}', update.regulation)
      .replace('{REGIONS}', (update.regions || []).join(', '))
      .replace('{CONTENT}', update.fullContent || update.summary)
      .replace('{PUBLISHED_DATE}', update.publishedDate?.toISOString() || 'Unknown');

    logger.info(`[AIAgent] Analyzing regulatory impact for update: ${update.id}`);

    try {
      const chain = buildProviderChain();
      const result = await callWithFailover(chain, prompt, {
        primaryModel: AI_MODELS.gemini.pro,
        secondaryModel: AI_MODELS.anthropic.sonnet,
        systemPrompt: "You are the HALOGATE Regulatory Intelligence Engine. Transform regulatory signals into decision-grade risk intelligence.",
        responseFormat: "json"
      });

      // Strip markdown code fences that some LLM providers wrap around JSON
      const raw = result.text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
      return JSON.parse(raw);
    } catch (error: any) {
      logger.error(`[AIAgent] Regulatory analysis failed: ${error.message}`);
      // Fallback
      return {
        headline: update.title || "Regulatory Update Failed Analysis",
        urgency: "medium",
        impactLevel: "moderate",
        affectedJurisdictions: update.regions || [],
        affectedBridges: [],
        complianceScoreImpact: -5,
        actionables: [
          {
            businessFunction: "policy",
            advice: "Manual review required due to automated analysis failure."
          }
        ]
      };
    }
  }
}

export const aiAgentService = new AIAgentService();
