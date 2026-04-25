import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { validateBody } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { z } from "zod";
import { perUserRateLimiter } from "../middleware/userRateLimiter";
import { strictRateLimiter } from "../middleware/security";
import type { SubscriptionTier } from "@shared/schema";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { asyncHandler } from "../asyncHandler";

const connectorApiKeySchema = z.object({
  orgProfileId: z.string().max(255).optional(),
});

const securityAssessmentSubmitSchema = z
  .object({
    responses: z.array(
      z.object({
        questionId: z.string().optional(),
        question: z.string().optional(),
        answer: z.union([z.string(), z.number(), z.boolean()]).optional(),
        score: z.number().optional(),
      }),
    ),
    isOnboarding: z.boolean().optional(),
  })
  .passthrough();

const securityAssessmentDefaultsSchema = z
  .object({
    isOnboarding: z.boolean().optional(),
  })
  .passthrough();

export function registerRegulatoryEndpoints(app: Express) {
  // ============================================
  // INTEGRATION HUB ROUTES
  // ============================================

  // Integration Hub - Available Connector Templates
  app.get(
    "/api/integrations/connector-templates",
    isAuthenticated,
    async (_req: Request, res: Response) => {
      try {
        const { getAvailableConnectors, getSupportedEvents } =
          await import("../connectors/integrationHub");
        res.json({
          connectors: getAvailableConnectors(),
          supportedEvents: getSupportedEvents(),
        });
      } catch (error) {
        logger.error("Error fetching connectors:", error);
        res.status(500).json({ error: "Failed to fetch connectors" });
      }
    },
  );

  // Integration Access Matrix - Tier-gated connector access
  app.get(
    "/api/integrations/access-matrix",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const orgProfile = await storage.getOrgProfile(orgId);
        if (!orgProfile) {
          return res.status(404).json({ error: "Organization not found" });
        }

        const currentTier = (orgProfile.subscriptionTier || "essentials") as SubscriptionTier;

        const {
          CONNECTOR_TIER_CONFIG,
          isConnectorAvailableForTier,
          getAvailableConnectorsForTier,
          getMinimumTierForConnector,
        } = await import("@shared/schema");

        const { getAvailableConnectors } = await import("../connectors/integrationHub");
        const allConnectors = getAvailableConnectors();

        const availableConnectors = [];
        const lockedConnectors = [];

        for (const connector of allConnectors) {
          if (isConnectorAvailableForTier(connector.id, currentTier)) {
            availableConnectors.push({
              id: connector.id,
              name: connector.name,
              category: connector.category,
            });
          } else {
            lockedConnectors.push({
              id: connector.id,
              name: connector.name,
              category: connector.category,
              requiredTier: getMinimumTierForConnector(connector.id),
            });
          }
        }

        res.json({
          currentTier,
          availableConnectors,
          lockedConnectors,
          totalAvailable: availableConnectors.length,
          totalLocked: lockedConnectors.length,
        });
      } catch (error) {
        logger.error("Error fetching integration access matrix:", error);
        res.status(500).json({ error: "Failed to fetch integration access matrix" });
      }
    },
  );

  // Integration Hub - Inbound Webhook
  app.post(
    "/api/integrations/webhook/:orgId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { processWebhookWithResilience } = await import("../connectors/integrationHub");
        const crypto = require("crypto");

        const apiKey = req.headers["x-api-key"] as string;
        const signature = req.headers["x-webhook-signature"] as string;
        const timestamp = req.headers["x-webhook-timestamp"] as string;

        if (!signature) {
          return res.status(401).json({ error: "Missing webhook signature" });
        }

        if (!timestamp) {
          return res.status(401).json({ error: "Missing webhook timestamp" });
        }
        const webhookTime = parseInt(timestamp, 10);
        const now = Date.now();
        if (isNaN(webhookTime) || Math.abs(now - webhookTime) > 5 * 60 * 1000) {
          return res.status(401).json({ error: "Webhook timestamp expired" });
        }

        if (!apiKey) {
          return res.status(401).json({ error: "Missing API key" });
        }

        const payload = (req as any).rawBody ? (req as any).rawBody : JSON.stringify(req.body);
        const expectedSig = crypto.createHmac("sha256", apiKey).update(payload).digest("hex");

        try {
          const sigBuffer = Buffer.from(signature);
          const expectedBuffer = Buffer.from(expectedSig);
          if (
            sigBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
          ) {
            return res.status(401).json({ error: "Invalid webhook signature" });
          }
        } catch {
          return res.status(401).json({ error: "Invalid webhook signature" });
        }

        const result = await processWebhookWithResilience(
          {
            event: req.body.event,
            timestamp: req.body.timestamp || new Date().toISOString(),
            source: req.body.source || "external",
            data: req.body.data || {},
            signature,
          },
          req.params.orgId,
        );

        res.json(result);
      } catch (error) {
        logger.error("Error processing webhook:", error);
        res.status(500).json({ error: "Failed to process webhook" });
      }
    }),
  );

  // Integration Hub - Connector Status
  app.get(
    "/api/integrations/status/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { syncConnectorStatus } = await import("../connectors/integrationHub");
        const connectors = await syncConnectorStatus(req.params.orgId);
        res.json({ connectors });
      } catch (error) {
        logger.error("Error fetching connector status:", error);
        res.status(500).json({ error: "Failed to fetch connector status" });
      }
    },
  );

  // Integration Hub - Generate API Key for Connector
  app.post(
    "/api/integrations/connectors/:connectorId/api-key",
    isAuthenticated,
    validateBody(connectorApiKeySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { generateIntegrationApiKey } = await import("../connectors/integrationHub");
        const orgProfileId = (req as any).user?.orgProfileId || null;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        const { apiKey, keyId } = await generateIntegrationApiKey(
          orgProfileId,
          req.params.connectorId,
        );
        res.json({
          apiKey,
          keyId,
          message: "Store this API key securely - it will not be shown again",
        });
      } catch (error) {
        logger.error("Error generating API key:", error);
        res.status(500).json({ error: "Failed to generate API key" });
      }
    }),
  );

  // ============================================
  // AI POLICY GAP ANALYSIS ROUTES
  // ============================================

  // AI Policy Gap - Detect gaps
  app.get(
    "/api/ai/policy-gaps/:orgId",
    isAuthenticated,
    perUserRateLimiter({ max: 30, windowMs: 60000 }),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { detectPolicyGaps } = await import("../ai/aiPolicyGap");
        const regulations = req.query.regulations
          ? (req.query.regulations as string).split(",")
          : undefined;
        const gaps = await detectPolicyGaps(req.params.orgId, regulations);
        res.json({ gaps, totalGaps: gaps.length });
      } catch (error) {
        logger.error("Error detecting policy gaps:", error);
        res.status(500).json({ error: "Failed to detect policy gaps" });
      }
    }),
  );

  // AI Policy Gap - One-click remediation
  app.post(
    "/api/ai/remediate/:orgId/:gapId",
    isAuthenticated,
    strictRateLimiter,
    async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { oneClickRemediation } = await import("../ai/aiPolicyGap");
        const result = await oneClickRemediation(req.params.orgId, req.params.gapId);
        res.json(result);
      } catch (error) {
        logger.error("Error in one-click remediation:", error);
        res.status(500).json({ error: "Failed to remediate policy gap" });
      }
    },
  );

  // AI Policy Gap - Generate compliance roadmap
  app.get("/api/ai/roadmap/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userOrgId = getSecureOrgProfileId(req);
      if (userOrgId && req.params.orgId !== userOrgId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const { generateComplianceRoadmap } = await import("../ai/aiPolicyGap");
      const regulations = req.query.regulations
        ? (req.query.regulations as string).split(",")
        : ["GDPR", "CCPA"];
      const roadmap = await generateComplianceRoadmap(req.params.orgId, regulations);
      res.json(roadmap);
    } catch (error) {
      logger.error("Error generating roadmap:", error);
      res.status(500).json({ error: "Failed to generate compliance roadmap" });
    }
  });

  // ============================================
  // ADAPTIVE PLAYBOOKS ROUTES
  // ============================================

  // Adaptive Playbooks - Assess org maturity
  app.get(
    "/api/playbooks/maturity/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { assessOrgMaturity } = await import("../operations/adaptivePlaybooks");
        const maturity = await assessOrgMaturity(req.params.orgId);
        res.json(maturity);
      } catch (error) {
        logger.error("Error assessing maturity:", error);
        res.status(500).json({ error: "Failed to assess organization maturity" });
      }
    },
  );

  // Adaptive Playbooks - Get adapted playbook for org
  app.get(
    "/api/playbooks/:playbookId/adapt/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { adaptPlaybookForOrg } = await import("../operations/adaptivePlaybooks");
        const adaptation = await adaptPlaybookForOrg(req.params.playbookId, req.params.orgId);
        res.json(adaptation);
      } catch (error) {
        logger.error("Error adapting playbook:", error);
        res.status(500).json({ error: "Failed to adapt playbook" });
      }
    },
  );

  // Adaptive Playbooks - Get playbook progress
  app.get(
    "/api/playbooks/:playbookId/progress/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { getPlaybookProgress } = await import("../operations/adaptivePlaybooks");
        const progress = await getPlaybookProgress(req.params.playbookId, req.params.orgId);
        res.json(progress);
      } catch (error) {
        logger.error("Error getting progress:", error);
        res.status(500).json({ error: "Failed to get playbook progress" });
      }
    },
  );

  // Adaptive Playbooks - Get next recommended actions
  app.get(
    "/api/playbooks/recommendations/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const { getNextRecommendedActions } = await import("../operations/adaptivePlaybooks");
        const recommendations = await getNextRecommendedActions(req.params.orgId);
        res.json(recommendations);
      } catch (error) {
        logger.error("Error getting recommendations:", error);
        res.status(500).json({ error: "Failed to get recommendations" });
      }
    },
  );

  // ============================================
  // SECURITY BASELINE ASSESSMENT
  // ============================================

  // Get assessment domains with questions
  app.get(
    "/api/security-assessment/domains",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const domains = securityAssessmentService.getDomains();
        res.json(domains);
      } catch (error) {
        logger.error("Error fetching security assessment domains:", error);
        res.status(500).json({ error: "Failed to fetch assessment domains" });
      }
    },
  );

  // Get all questions (flattened)
  app.get(
    "/api/security-assessment/questions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const questions = securityAssessmentService.getAllQuestions();
        res.json({
          questions,
          totalCount: questions.length,
        });
      } catch (error) {
        logger.error("Error fetching security assessment questions:", error);
        res.status(500).json({ error: "Failed to fetch assessment questions" });
      }
    },
  );

  // Check if assessment is needed for an org
  // SECURITY: orgProfileId param is ignored — always derived from authenticated session.
  // Path param retained only for URL stability; cross-tenant access blocked at the service boundary.
  app.get(
    "/api/security-assessment/check/:orgProfileId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        if (req.params.orgProfileId && req.params.orgProfileId !== orgProfileId) {
          logger.warn("[SECURITY] Cross-tenant security-assessment/check attempt blocked", {
            requested: req.params.orgProfileId,
            authenticated: orgProfileId,
          });
          return res.status(403).json({ error: "Access denied" });
        }
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const result = await securityAssessmentService.needsAssessment(orgProfileId);
        const latest = await securityAssessmentService.getLatestAssessment(orgProfileId);
        res.json({
          ...result,
          latestAssessment: latest
            ? {
                id: latest.id,
                overallScore: latest.overallScore,
                posture: latest.posture,
                completedAt: latest.completedAt,
                expiresAt: latest.expiresAt,
              }
            : null,
        });
      } catch (error) {
        logger.error("Error checking security assessment status:", error);
        res.status(500).json({ error: "Failed to check assessment status" });
      }
    },
  );

  // Get latest assessment for an org
  app.get(
    "/api/security-assessment/latest/:orgProfileId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        if (req.params.orgProfileId && req.params.orgProfileId !== orgProfileId) {
          logger.warn("[SECURITY] Cross-tenant security-assessment/latest attempt blocked", {
            requested: req.params.orgProfileId,
            authenticated: orgProfileId,
          });
          return res.status(403).json({ error: "Access denied" });
        }
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const assessment = await securityAssessmentService.getLatestAssessment(orgProfileId);
        if (!assessment) {
          return res.status(404).json({ error: "No assessment found for this organization" });
        }
        res.json(assessment);
      } catch (error) {
        logger.error("Error fetching latest security assessment:", error);
        res.status(500).json({ error: "Failed to fetch assessment" });
      }
    },
  );

  // Get all assessments for an org
  app.get(
    "/api/security-assessment/history/:orgProfileId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        if (req.params.orgProfileId && req.params.orgProfileId !== orgProfileId) {
          logger.warn("[SECURITY] Cross-tenant security-assessment/history attempt blocked", {
            requested: req.params.orgProfileId,
            authenticated: orgProfileId,
          });
          return res.status(403).json({ error: "Access denied" });
        }
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const assessments = await securityAssessmentService.getOrgAssessments(orgProfileId);
        res.json(assessments);
      } catch (error) {
        logger.error("Error fetching security assessment history:", error);
        res.status(500).json({ error: "Failed to fetch assessment history" });
      }
    },
  );

  // Get a specific assessment by ID
  app.get("/api/security-assessment/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const { securityAssessmentService } = await import("../security/securityAssessment");
      const assessment = await securityAssessmentService.getAssessment(req.params.id);
      if (!assessment) {
        return res.status(404).json({ error: "Assessment not found" });
      }
      // SECURITY: ownership check — never expose other tenants' assessments via id guess (IDOR)
      if ((assessment as any).orgProfileId && (assessment as any).orgProfileId !== orgProfileId) {
        logger.warn("[SECURITY] Cross-tenant security-assessment/:id attempt blocked", {
          assessmentId: req.params.id,
          authenticated: orgProfileId,
        });
        return res.status(404).json({ error: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      logger.error("Error fetching security assessment:", error);
      res.status(500).json({ error: "Failed to fetch assessment" });
    }
  });

  // Submit a security assessment
  app.post(
    "/api/security-assessment/submit",
    isAuthenticated,
    validateBody(securityAssessmentSubmitSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const { responses, isOnboarding } = req.body;

        const result = await securityAssessmentService.submitAssessment(
          orgProfileId,
          responses,
          isOnboarding || false,
        );

        res.status(201).json({
          message: "Security assessment completed successfully",
          assessment: result,
        });
      } catch (error) {
        logger.error("Error submitting security assessment:", error);
        res.status(500).json({ error: "Failed to submit assessment" });
      }
    }),
  );

  // Submit with default responses (for "Complete Later")
  app.post(
    "/api/security-assessment/submit-defaults",
    isAuthenticated,
    validateBody(securityAssessmentDefaultsSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        const { securityAssessmentService } = await import("../security/securityAssessment");
        const { isOnboarding } = req.body;

        const defaultResponses = securityAssessmentService.generateDefaultResponses();

        const result = await securityAssessmentService.submitAssessment(
          orgProfileId,
          defaultResponses,
          isOnboarding || false,
        );

        res.status(201).json({
          message: "Security assessment completed with default values",
          assessment: result,
        });
      } catch (error) {
        logger.error("Error submitting default security assessment:", error);
        res.status(500).json({ error: "Failed to submit assessment" });
      }
    }),
  );
}
