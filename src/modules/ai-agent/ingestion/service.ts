import { storage } from "../../../../server/storage";
import { aiAgentService } from "../service";
import { IngestionResult, RegulatoryImpactAnalysis } from "./types";
import { logger } from "../../../../server/logger";
import crypto from 'crypto';

/**
 * Neural Ingestion Service
 * 
 * Automates the extraction, analysis, and grounding of global regulatory updates
 * into the HALOGATE Jurisdiction Mesh.
 */
export class NeuralIngestionService {

  /**
   * Processes all pending regulatory updates.
   */
  public async processPendingUpdates(): Promise<IngestionResult[]> {
    logger.info("[NeuralIngestion] Starting batch processing of pending regulatory updates.");
    
    try {
      const updates = await storage.getRegulatoryUpdates();
      // In a real scenario, we'd filter for status='new'
      const pendingUpdates = updates.filter(u => u.status === 'new');
      
      const results: IngestionResult[] = [];
      for (const update of pendingUpdates) {
        const result = await this.ingestUpdate(update.id);
        results.push(result);
      }
      
      return results;
    } catch (error: any) {
      logger.error(`[NeuralIngestion] Batch processing failed: ${error.message}`);
      return [];
    }
  }

  /**
   * Ingests a single regulatory update and grounds it in the mesh.
   */
  public async ingestUpdate(updateId: string): Promise<IngestionResult> {
    try {
      const update = await storage.getRegulatoryUpdate(updateId);
      if (!update) throw new Error(`Update ${updateId} not found`);

      logger.info(`[NeuralIngestion] Processing update: ${update.title} (${update.regulation})`);

      // 1. Analyze impact using AI Agent logic
      const aiAnalysis = await aiAgentService.analyzeRegulatoryUpdate(update);
      
      const analysis: RegulatoryImpactAnalysis = {
        updateId: update.id,
        affectedJurisdictions: aiAnalysis.affectedJurisdictions || update.regions || [],
        affectedBridges: aiAnalysis.affectedBridges || this.mapRegionsToBridges(update.regions || []),
        complianceScoreImpact: aiAnalysis.complianceScoreImpact || (update.impactLevel === 'critical' ? -15 : -5),
        mitigationRequirement: aiAnalysis.mitigationRequirement || `Review ${update.regulation} requirements for ${update.title}.`,
        evidenceFingerprint: this.generateEvidenceFingerprint(update)
      };

      // 2. Ground the update in the storage (Mark as acknowledged/actioned)
      await storage.updateRegulatoryUpdate(updateId, { status: 'acknowledged' });

      // 3. Create impact analysis record
      await storage.createRegulatoryImpactAnalysis({
        updateId: update.id,
        impactLevel: update.impactLevel as any,
        description: analysis.mitigationRequirement,
        recommendations: [analysis.mitigationRequirement],
        status: 'pending'
      });

      return {
        updateId: update.id,
        status: 'grounded',
        analysis
      };
    } catch (error: any) {
      logger.error(`[NeuralIngestion] Ingestion failed for ${updateId}: ${error.message}`);
      return {
        updateId,
        status: 'failed',
        error: error.message
      };
    }
  }

  private mapRegionsToBridges(regions: string[]): string[] {
    const bridges: string[] = [];
    if (regions.includes('EU') && regions.includes('US')) bridges.push('US-EU-BRIDGE');
    if (regions.includes('MU') && regions.includes('EU')) bridges.push('MU-EU-BRIDGE');
    return bridges;
  }

  private generateEvidenceFingerprint(update: any): string {
    return crypto.createHash('sha256').update(JSON.stringify(update)).digest('hex');
  }
}

export const neuralIngestionService = new NeuralIngestionService();
