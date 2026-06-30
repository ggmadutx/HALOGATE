import { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { AIAgentService } from "../../src/modules/ai-agent";
import { ReportingService } from "../../src/modules/reporting";
import * as meshService from "../../src/modules/jurisdiction-mesh";
import { asyncHandler } from "../asyncHandler";
import { storage } from '../../../../server/storage';
import { logger } from "../logger";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { createGriotPredictiveAlert, getGriotPredictiveAlerts } from "../storage/regulatoryIngestionStorage";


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

  /**
   * POST /api/ai-agent/horizon-scan
   * 
   * Carver.io-style Horizon Scanning Integration.
   * Ingests a raw regulatory signal, structures it into decision-grade risk intelligence,
   * stores the actionables, and pushes them directly to external workflows (Slack/PagerDuty)
   * to fulfill the "No dashboards to babysit" philosophy.
   */
  app.post(
    "/api/ai-agent/horizon-scan",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { title, content, regions, sourceUrl } = req.body;
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "Organization context required" });
      }

      logger.info(`[HorizonScan] Triggered regulatory signal processing for: ${title}`);

      try {
        // 1. Transform raw signal into structured, decision-grade intelligence
        const intelligence = await aiAgentService.analyzeRegulatoryUpdate({
          title,
          content,
          regions
        });

        // 2. Persist the Actionables to griotPredictiveAlerts (enhancing our existing schema)
        // In a full implementation, we'd iterate over intelligence.actionables and insert them.
        // For now, we simulate inserting the primary alert.
        const [alert] = await storage.createGriotPredictiveAlert({
          orgProfileId,
          headline: intelligence.headline,
          griotAdvice: intelligence.actionables.map((a: any) => `[${a.businessFunction.toUpperCase()}] ${a.advice}`).join("\\n"),
          urgency: intelligence.urgency,
          impactLevel: intelligence.impactLevel,
          businessFunction: intelligence.actionables[0]?.businessFunction || "policy"
        } as any);

        // 3. Workflow Integration: Push to Slack/PagerDuty
        // Dynamic import to avoid strict dependency if not used elsewhere in this file
        const { sendSlackNotification } = await import("../utils/notifications");
        
        await sendSlackNotification({
          channel: "#regulatory-alerts",
          severity: intelligence.urgency === "critical" ? "critical" : "warning",
          text: `*🚨 New Regulatory Signal Detected: ${intelligence.headline}*`,
          attachments: [
            {
              color: intelligence.urgency === "critical" ? "#ff0000" : "#ffcc00",
              fields: [
                { title: "Impact Level", value: intelligence.impactLevel, short: true },
                { title: "Urgency", value: intelligence.urgency, short: true },
                { title: "Affected Regions", value: (intelligence.affectedJurisdictions || []).join(", "), short: false },
                { title: "Actionables", value: intelligence.actionables.map((a: any) => `• *${a.businessFunction}*: ${a.advice}`).join("\\n"), short: false },
                { title: "Source", value: sourceUrl || "Direct Ingestion", short: false }
              ]
            }
          ]
        }).catch(err => logger.warn(`Slack webhook failed (expected if URL not set): ${err.message}`));

        res.json({
          success: true,
          alertId: alert?.id,
          intelligence,
          message: "Signal processed and pushed to workflows."
        });

      } catch (error: any) {
        logger.error(`[HorizonScan] Failed: ${error.message}`);
        res.status(500).json({
          error: "Horizon Scan Failed",
          message: error.message
        });
      }
    })
  );

  /**
   * GET /api/ai-agent/horizon-scan
   * Returns persisted horizon-scan actionables for the current org, newest-first.
   */
  app.get(
    "/api/ai-agent/horizon-scan",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "Organization context required" });
      }

      const limit = Math.min(Number(req.query.limit) || 50, 200);
      const alerts = await getGriotPredictiveAlerts(orgProfileId, limit);

      res.json({ alerts, total: alerts.length });
    })
  );

  /**
   * POST /api/ai-agent/assessment-summary
   * Generates an assessment narrative, remediation recommendations, and follow-up questions from walkthrough notes.
   */
  app.post(
    "/api/ai-agent/assessment-summary",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "Organization context required" });
      }

      const { controlId, walkthroughNotes, status } = req.body;
      if (!controlId || !walkthroughNotes || !status) {
        return res.status(400).json({ error: "Missing required fields: controlId, walkthroughNotes, status" });
      }

      try {
        let control = await storage.getPrivacyControl(controlId);
        if (!control) {
          control = await storage.getPrivacyControlByControlId(controlId);
        }
        if (!control) {
          return res.status(404).json({ error: "Control not found" });
        }

        const summary = await aiAgentService.generateAssessmentSessionSummary({
          control: {
            domain: control.domain,
            title: control.title,
            description: control.description,
            frameworkMapping: control.frameworkMapping
          },
          walkthroughNotes,
          status
        });

        res.json({
          success: true,
          summary: summary.summary,
          remediationRequired: summary.remediationRequired,
          remediationAction: summary.remediationAction,
          followUpQuestions: summary.followUpQuestions
        });
      } catch (error: any) {
        logger.error(`[AIAgent] Failed to generate assessment session summary: ${error.message}`);
        res.status(500).json({
          error: "Summary Generation Failed",
          message: error.message
        });
      }
    })
  );
}
