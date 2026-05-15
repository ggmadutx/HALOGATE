import { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { AIAgentService } from "../../src/modules/ai-agent";
import { ReportingService } from "../../src/modules/reporting";
import * as meshService from "../../src/modules/jurisdiction-mesh";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import { logger } from "../logger";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";

export function registerAIAgentRoutes(app: Express): void {
  const aiAgentService = new AIAgentService();
  const reportingService = new ReportingService();

  /**
   * POST /api/ai-agent/assess-pathway/:pathwayId
   * 
   * Triggers an autonomous compliance assessment for a specific market access pathway.
   * Accessible to authenticated users, including auditors (allowed mutating method).
   */
  app.post(
    "/api/ai-agent/assess-pathway/:pathwayId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { pathwayId } = req.params;
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "Organization context required" });
      }

      logger.info(`[AIAgent] Starting autonomous assessment for pathway ${pathwayId} (Org: ${orgProfileId})`);

      try {
        const assessment = await aiAgentService.assessMarketPathway(orgProfileId, pathwayId);
        
        res.json({
          success: true,
          assessment,
          timestamp: new Date().toISOString()
        });
      } catch (error: any) {
        logger.error(`[AIAgent] Assessment failed for ${pathwayId}: ${error.message}`);
        res.status(400).json({
          error: "Assessment Failed",
          message: error.message
        });
      }
    })
  );

  /**
   * GET /api/ai-agent/export-report/:pathwayId
   * 
   * Generates a Sovereign Compliance Report for a specific pathway.
   */
  app.get(
    "/api/ai-agent/export-report/:pathwayId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { pathwayId } = req.params;
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "Organization context required" });
      }
      const user = req.user as any;

      logger.info(`[Reporting] Generating sovereign report for pathway ${pathwayId} (Org: ${orgProfileId})`);

      try {
        // 1. Re-run assessment to ensure latest evidence grounding
        const assessment = await aiAgentService.assessMarketPathway(orgProfileId, pathwayId);
        
        // 2. Fetch organization info
        const orgProfile = await storage.getOrgProfile(orgProfileId);
        if (!orgProfile) throw new Error("Organization profile not found");

        // 3. Fetch pathway info for the name
        const pathway = await meshService.getPathwayWithStepsAsync(pathwayId);
        const pathwayName = pathway ? `${pathway.fromJurisdiction} to ${pathway.toJurisdiction} (${pathway.targetEntity})` : pathwayId;

        // 4. Generate the PDF report
        const report = await reportingService.generateComplianceReport({
          orgProfileId,
          orgName: orgProfile.name,
          pathwayId,
          pathwayName,
          assessment: {
            score: assessment.overallComplianceScore,
            reasoning: assessment.reasoning,
            criticalGaps: assessment.criticalGaps || [],
            evidenceTraces: assessment.evidenceTraces.map(t => ({
              fingerprint: t.fingerprint,
              timestamp: t.timestamp,
              source: t.source,
              status: t.status as any
            }))
          },
          generatedBy: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email
        });

        // 5. Stream the response
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${report.filename}"`);
        res.setHeader('X-Document-Hash', report.hash);
        res.send(report.buffer);
        
      } catch (error: any) {
        logger.error(`[Reporting] Report generation failed: ${error.message}`);
        res.status(500).json({
          error: "Report Generation Failed",
          message: error.message
        });
      }
    })
  );

  /**
   * GET /api/ai-agent/topology
   * 
   * Returns the regulatory topology for the Jurisdiction Mesh.
   * This is used by auditors to verify the 'ground truth' the AI is using.
   */
  app.get(
    "/api/ai-agent/topology",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const topology = await meshService.getMeshSummaryAsync();
      res.json(topology);
    })
  );
}
