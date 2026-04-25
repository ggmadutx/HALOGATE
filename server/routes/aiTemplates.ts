/**
 * AI Template Management API Routes
 *
 * Endpoints for managing versioned AI prompts and A/B testing.
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { aiTemplateService } from "../services/aiTemplateService";
import { aiQualityMonitor } from "../services/aiQualityMonitor";
import type { User } from "@shared/schema";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerAiTemplateRoutes(app: Express) {
  /**
   * POST /api/ai-templates
   * Create a new prompt template
   */
  app.post(
    "/api/ai-templates",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;

        // Check if user is admin
        if (!["halogate_admin", "admin"].includes(user.role)) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const {
          templateName,
          version,
          systemPrompt,
          userPromptTemplate,
          temperature,
          maxTokens,
          modelName,
          description,
          changeNotes,
          previousVersion,
        } = req.body;

        // Validation
        if (!templateName || !version || !systemPrompt || !userPromptTemplate) {
          return res.status(400).json({
            error:
              "Missing required fields: templateName, version, systemPrompt, userPromptTemplate",
          });
        }

        const template = await aiTemplateService.createTemplate({
          templateName,
          version,
          systemPrompt,
          userPromptTemplate,
          temperature,
          maxTokens,
          modelName: modelName || "gpt-4o",
          description,
          author: user.id,
          changeNotes,
          previousVersion,
        });

        res.status(201).json({
          success: true,
          template,
          message: `Template ${templateName} v${version} created`,
        });
      } catch (error) {
        logger.error("Error creating template:", error);
        res.status(500).json({ error: "Failed to create template" });
      }
    }),
  );

  /**
   * GET /api/ai-templates/:templateName
   * Get all versions of a template
   */
  app.get(
    "/api/ai-templates/:templateName",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const { templateName } = req.params;

        // Check if user is admin
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role)) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const versions = await aiTemplateService.getTemplateVersions(templateName);

        res.json({
          templateName,
          versionCount: versions.length,
          versions,
        });
      } catch (error) {
        logger.error("Error fetching template versions:", error);
        res.status(500).json({ error: "Failed to fetch template versions" });
      }
    }),
  );

  /**
   * GET /api/ai-templates/:templateName/active
   * Get active template for production use
   */
  app.get(
    "/api/ai-templates/:templateName/active",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateName } = req.params;
        const { orgId } = req.query;

        const template = await aiTemplateService.getActiveTemplate(
          templateName,
          orgId as string | undefined,
        );

        if (!template) {
          return res.status(404).json({
            error: `No active template found for ${templateName}`,
          });
        }

        res.json({
          template,
          message: `Active template v${template.version}`,
        });
      } catch (error) {
        logger.error("Error fetching active template:", error);
        res.status(500).json({ error: "Failed to fetch active template" });
      }
    }),
  );

  /**
   * PATCH /api/ai-templates/:id/status
   * Update template status (draft → testing → active)
   */
  app.patch(
    "/api/ai-templates/:id/status",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const templateId = parseInt(req.params.id);

        // Check if user is admin
        if (!["halogate_admin", "admin"].includes(user.role)) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const { status, trafficPercentage } = req.body;

        if (!status || !["draft", "testing", "active", "archived", "deprecated"].includes(status)) {
          return res.status(400).json({
            error: "Invalid status. Must be: draft, testing, active, archived, or deprecated",
          });
        }

        // Validate traffic percentage for testing/active status
        if ((status === "testing" || status === "active") && trafficPercentage !== undefined) {
          if (trafficPercentage < 0 || trafficPercentage > 100) {
            return res.status(400).json({
              error: "Traffic percentage must be between 0 and 100",
            });
          }
        }

        const template = await aiTemplateService.updateTemplateStatus(
          templateId,
          status,
          trafficPercentage,
        );

        res.json({
          success: true,
          template,
          message: `Template status updated to ${status}`,
        });
      } catch (error) {
        logger.error("Error updating template status:", error);
        res.status(500).json({ error: "Failed to update template status" });
      }
    }),
  );

  /**
   * GET /api/ai-templates/:templateName/performance
   * Get template performance metrics for all versions
   */
  app.get(
    "/api/ai-templates/:templateName/performance",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const { templateName } = req.params;
        const daysBack = parseInt(req.query.daysBack as string) || 30;

        // Check if user is admin
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role)) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const performance = await aiTemplateService.getTemplatePerformance(templateName, daysBack);

        res.json({
          ...performance,
          period: `Last ${daysBack} days`,
        });
      } catch (error) {
        logger.error("Error fetching template performance:", error);
        res.status(500).json({ error: "Failed to fetch template performance" });
      }
    }),
  );

  /**
   * POST /api/ai-templates/:templateName/compare
   * Compare two template versions (A/B test results)
   */
  app.post(
    "/api/ai-templates/:templateName/compare",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const { templateName } = req.params;
        const { version1, version2, daysBack } = req.body;

        // Check if user is admin
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role)) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        if (!version1 || !version2) {
          return res.status(400).json({
            error: "Missing required fields: version1, version2",
          });
        }

        const comparison = await aiTemplateService.compareVersions(
          templateName,
          version1,
          version2,
          daysBack || 30,
        );

        res.json({
          templateName,
          comparison,
          period: `Last ${daysBack || 30} days`,
        });
      } catch (error) {
        logger.error("Error comparing template versions:", error);
        res.status(500).json({ error: "Failed to compare template versions" });
      }
    }),
  );

  /**
   * POST /api/ai-templates/generation-history
   * Record AI generation in history (called by AI services)
   */
  app.post(
    "/api/ai-templates/generation-history",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID not found" });
        }

        const {
          templateId,
          templateName,
          templateVersion,
          contentType,
          contentId,
          modelName,
          wasFromCache,
          promptTokens,
          completionTokens,
          totalTokens,
          latencyMs,
          inputVariables,
          outputSample,
        } = req.body;

        // Calculate cost
        const costUsd = aiTemplateService.calculateCost(
          modelName || "gpt-4o",
          promptTokens || 0,
          completionTokens || 0,
        );

        const generationId = await aiTemplateService.recordGeneration({
          templateId,
          templateName,
          templateVersion,
          contentType,
          contentId,
          userId: user.id,
          orgProfileId: orgId,
          modelName: modelName || "gpt-4o",
          wasFromCache: wasFromCache || false,
          promptTokens,
          completionTokens,
          totalTokens,
          costUsd,
          latencyMs,
          inputVariables,
          outputSample: outputSample ? outputSample.substring(0, 500) : undefined,
        });

        res.status(201).json({
          success: true,
          generationId,
          costUsd,
        });
      } catch (error) {
        logger.error("Error recording generation history:", error);
        res.status(500).json({ error: "Failed to record generation history" });
      }
    }),
  );

  /**
   * GET /api/ai-templates/:id/variables
   * Get template variable definitions
   */
  app.get(
    "/api/ai-templates/:id/variables",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const templateId = parseInt(req.params.id);
        const variables = await aiTemplateService.getTemplateVariables(templateId);

        res.json({
          templateId,
          variables,
        });
      } catch (error) {
        logger.error("Error fetching template variables:", error);
        res.status(500).json({ error: "Failed to fetch template variables" });
      }
    }),
  );

  /**
   * GET /api/ai/quality-dashboard
   * Return quality metrics and alerts for all active templates
   */
  app.get(
    "/api/ai/quality-dashboard",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        if (!["halogate_admin", "admin"].includes(user.role)) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const daysBack = Math.min(30, Math.max(1, parseInt(req.query.days as string) || 7));
        const [metrics, dailyReport] = await Promise.all([
          aiQualityMonitor.getQualityDashboard(daysBack),
          aiQualityMonitor.generateDailyQualityReport(),
        ]);

        res.json({ metrics, dailyReport, daysBack });
      } catch (error) {
        logger.error("Error fetching AI quality dashboard:", error);
        res.status(500).json({ error: "Failed to fetch AI quality dashboard" });
      }
    }),
  );
}
