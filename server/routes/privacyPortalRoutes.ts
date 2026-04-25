import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import {
  requireRole,
  validateBody,
  logAuditEvent,
  checkRateLimit,
  createRegulatoryAlertNotifications,
} from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { db } from "../db";
import { eq, and, or, desc, ne } from "drizzle-orm";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { regulatoryIntelligenceService } from "../services/regulatoryIntelligenceService";
import {
  insertIntegrationSchema,
  insertThirdPartyVendorSchema,
  insertVendorAssessmentSchema,
  insertVendorQuestionnaireSchema,
} from "@shared/schema";
import { nanoid } from "nanoid";
import { asyncHandler } from "../asyncHandler";
import { onVendorAssessed } from "../services/operationalEvidenceCaptureService";
import { thirdPartyVendors } from "@shared/schema";
import { TenantEnforcement } from "../security/tenantEnforcement";

function getSecureContext(req: Request) {
  const user = req.user as any;
  const orgProfileId =
    user?.orgProfileId || user?.claims?.orgProfileId || user?.claims?.metadata?.orgProfileId;
  const role = user?.role || "auditor"; // Fallback to auditor if not specified

  if (!orgProfileId) {
    throw new Error("Missing organizational context in authenticated session");
  }

  return { orgProfileId: String(orgProfileId), role };
}

export function registerPrivacyPortalRoutes(app: Express) {
  // ===== Regulatory Intelligence Monitoring Endpoints =====

  // GET /api/regulatory-intelligence/status - Get monitoring status
  app.get(
    "/api/regulatory-intelligence/status",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = regulatoryIntelligenceService.getMonitoringStatus();
        const lastFetch = regulatoryIntelligenceService.getLastFetchTime();
        const history = regulatoryIntelligenceService.getFetchHistory();
        res.json({
          ...status,
          lastFetchTime: lastFetch?.toISOString() || null,
          recentHistory: history.slice(0, 5),
        });
      } catch (error) {
        logger.error("Error getting regulatory intelligence status:", error);
        res.status(500).json({ error: "Failed to get regulatory intelligence status" });
      }
    }),
  );

  // POST /api/regulatory-intelligence/start - Start monitoring
  app.post(
    "/api/regulatory-intelligence/start",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId, role } = getSecureContext(req);
        regulatoryIntelligenceService.startMonitoring(orgProfileId, role);
        await logAuditEvent(
          req,
          "UPDATE",
          "regulatory_intelligence",
          "monitoring",
          "Started regulatory intelligence monitoring",
        );
        res.json({ success: true, message: "Regulatory intelligence monitoring started" });
      } catch (error) {
        logger.error("Error starting regulatory intelligence monitoring:", error);
        res.status(500).json({ error: "Failed to start monitoring" });
      }
    }),
  );

  // POST /api/regulatory-intelligence/stop - Stop monitoring
  app.post(
    "/api/regulatory-intelligence/stop",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId, role } = getSecureContext(req);
        regulatoryIntelligenceService.stopMonitoring(orgProfileId, role);
        await logAuditEvent(
          req,
          "UPDATE",
          "regulatory_intelligence",
          "monitoring",
          "Stopped regulatory intelligence monitoring",
        );
        res.json({ success: true, message: "Regulatory intelligence monitoring stopped" });
      } catch (error) {
        logger.error("Error stopping regulatory intelligence monitoring:", error);
        res.status(500).json({ error: "Failed to stop monitoring" });
      }
    }),
  );

  // POST /api/regulatory-intelligence/fetch - Trigger manual fetch
  app.post(
    "/api/regulatory-intelligence/fetch",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId, role } = getSecureContext(req);
        const result = await regulatoryIntelligenceService.triggerManualFetch(orgProfileId, role);
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_intelligence",
          "manual_fetch",
          `Manual fetch: ${result.itemsSaved} new alerts`,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error triggering manual regulatory fetch:", error);
        res.status(500).json({ error: "Failed to trigger manual fetch" });
      }
    }),
  );

  // GET /api/regulatory-intelligence/sources - Get configured sources
  app.get(
    "/api/regulatory-intelligence/sources",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const sources = regulatoryIntelligenceService.getSources();
        res.json(sources);
      } catch (error) {
        logger.error("Error getting regulatory intelligence sources:", error);
        res.status(500).json({ error: "Failed to get sources" });
      }
    }),
  );

  // GET /api/regulatory-intelligence/history - Get fetch history
  app.get(
    "/api/regulatory-intelligence/history",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const history = regulatoryIntelligenceService.getFetchHistory();
        res.json(history);
      } catch (error) {
        logger.error("Error getting regulatory intelligence history:", error);
        res.status(500).json({ error: "Failed to get fetch history" });
      }
    }),
  );

  // POST /api/regulatory-intelligence/seed - Seed sample regulatory alerts for demo/testing
  app.post(
    "/api/regulatory-intelligence/seed",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { seedRegulatoryAlerts } = await import("../seeds/regulatoryAlertsSeed");
        const result = await seedRegulatoryAlerts();
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_intelligence",
          "seed",
          `Seeded ${result.seeded} regulatory alerts`,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error seeding regulatory alerts:", error);
        res.status(500).json({ error: "Failed to seed regulatory alerts" });
      }
    }),
  );

  // POST /api/mica-dora/incidents/seed - Seed sample MiCA/DORA incidents for demo/testing
  app.post(
    "/api/mica-dora/incidents/seed",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { seedMicaDoraIncidents } = await import("../seeds/micaDoraIncidentsSeed");
        const result = await seedMicaDoraIncidents();
        await logAuditEvent(
          req,
          "CREATE",
          "mica_dora_incidents",
          "seed",
          `Seeded ${result.incidents} incidents, ${result.timeline} timeline entries, ${result.evidence} evidence items, ${result.notifications} NCA notifications`,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error seeding MiCA/DORA incidents:", error);
        res.status(500).json({ error: "Failed to seed MiCA/DORA incidents" });
      }
    }),
  );
  // ===== Integrations Endpoints =====

  // GET /api/integrations - List all integrations
  app.get("/api/integrations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const integrations = await storage.getIntegrations();
      res.json(integrations);
    } catch (error) {
      logger.error("Error fetching integrations:", error);
      res.status(500).json({ error: "Failed to fetch integrations" });
    }
  });

  // GET /api/integrations/:id - Get a single integration
  app.get("/api/integrations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const integration = await storage.getIntegration(req.params.id);
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }
      res.json(integration);
    } catch (error) {
      logger.error("Error fetching integration:", error);
      res.status(500).json({ error: "Failed to fetch integration" });
    }
  });

  // POST /api/integrations - Add integration
  app.post(
    "/api/integrations",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertIntegrationSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const integration = await storage.createIntegration(req.body);
        await logAuditEvent(req, "CREATE", "integration", integration.id, integration.name);
        res.status(201).json(integration);
      } catch (error) {
        logger.error("Error creating integration:", error);
        res.status(500).json({ error: "Failed to create integration" });
      }
    }),
  );

  // PATCH /api/integrations/:id - Update config
  app.patch(
    "/api/integrations/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const integration = await storage.updateIntegration(req.params.id, req.body);
        if (!integration) {
          return res.status(404).json({ error: "Integration not found" });
        }
        await logAuditEvent(req, "UPDATE", "integration", integration.id, integration.name);
        res.json(integration);
      } catch (error) {
        logger.error("Error updating integration:", error);
        res.status(500).json({ error: "Failed to update integration" });
      }
    }),
  );

  // DELETE /api/integrations/:id - Remove integration
  app.delete(
    "/api/integrations/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const integration = await storage.getIntegration(req.params.id);
        if (!integration) {
          return res.status(404).json({ error: "Integration not found" });
        }
        await storage.deleteIntegration(req.params.id);
        await logAuditEvent(req, "DELETE", "integration", req.params.id, integration.name);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting integration:", error);
        res.status(500).json({ error: "Failed to delete integration" });
      }
    }),
  );

  // POST /api/integrations/:id/test - Test connection
  app.post("/api/integrations/:id/test", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const integration = await storage.getIntegration(req.params.id);
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }

      // Simulate testing connection based on integration type
      const config = integration.config as Record<string, any>;
      let testResult = { success: false, message: "Unknown integration type" };

      switch (integration.type) {
        case "etherscan":
        case "polygonscan":
        case "arbiscan":
          // Blockchain explorers need an API key
          if (!config?.apiKey) {
            testResult = { success: false, message: "API key is required" };
          } else {
            // In production, you'd make an actual API call here
            testResult = { success: true, message: "Connection successful" };
            await storage.updateIntegration(integration.id, {
              status: "connected",
              lastSync: new Date(),
              errorMessage: null,
            });
          }
          break;
        case "jira":
        case "servicenow":
        case "github":
          // Ticketing systems need URL and credentials
          if (!config?.url || !config?.apiKey) {
            testResult = { success: false, message: "URL and API key are required" };
          } else {
            testResult = { success: true, message: "Connection successful" };
            await storage.updateIntegration(integration.id, {
              status: "connected",
              lastSync: new Date(),
              errorMessage: null,
            });
          }
          break;
      }

      if (!testResult.success) {
        await storage.updateIntegration(integration.id, {
          status: "error",
          errorMessage: testResult.message,
        });
      }

      res.json(testResult);
    } catch (error) {
      logger.error("Error testing integration:", error);
      res.status(500).json({ error: "Failed to test integration" });
    }
  });

  // ===== Third-Party Risk Management =====

  // GET /api/third-party/vendors - List all vendors
  app.get("/api/third-party/vendors", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = getSecureContext(req);
      const vendors = await storage.getThirdPartyVendors(orgProfileId);
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(vendors, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(vendors);
    } catch (error) {
      logger.error("Error fetching third-party vendors:", error);
      res.status(500).json({ error: "Failed to fetch vendors" });
    }
  });

  // POST /api/third-party/vendors - Create new vendor
  app.post(
    "/api/third-party/vendors",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertThirdPartyVendorSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId } = getSecureContext(req);
        const vendor = await storage.createThirdPartyVendor({
          ...req.body,
          orgProfileId,
        });
        await logAuditEvent(req, "CREATE", "third_party_vendor", vendor.id, vendor.vendorName);
        res.status(201).json(vendor);
      } catch (error) {
        logger.error("Error creating third-party vendor:", error);
        res.status(500).json({ error: "Failed to create vendor" });
      }
    }),
  );

  // GET /api/third-party/vendors/:id - Get vendor by ID
  app.get("/api/third-party/vendors/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const vendor = await storage.getThirdPartyVendor(req.params.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      logger.error("Error fetching third-party vendor:", error);
      res.status(500).json({ error: "Failed to fetch vendor" });
    }
  });

  // PATCH /api/third-party/vendors/:id - Update vendor
  app.patch(
    "/api/third-party/vendors/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const vendor = await storage.updateThirdPartyVendor(req.params.id, req.body);
        if (!vendor) {
          return res.status(404).json({ error: "Vendor not found" });
        }
        await logAuditEvent(req, "UPDATE", "third_party_vendor", vendor.id, vendor.vendorName);
        res.json(vendor);
      } catch (error) {
        logger.error("Error updating third-party vendor:", error);
        res.status(500).json({ error: "Failed to update vendor" });
      }
    }),
  );

  // DELETE /api/third-party/vendors/:id - Delete vendor
  app.delete(
    "/api/third-party/vendors/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const vendor = await storage.getThirdPartyVendor(req.params.id);
        if (!vendor) {
          return res.status(404).json({ error: "Vendor not found" });
        }
        await storage.deleteThirdPartyVendor(req.params.id);
        await logAuditEvent(req, "DELETE", "third_party_vendor", req.params.id, vendor.vendorName);
        res.json({ success: true, message: "Vendor deleted" });
      } catch (error) {
        logger.error("Error deleting third-party vendor:", error);
        res.status(500).json({ error: "Failed to delete vendor" });
      }
    }),
  );

  // GET /api/third-party/vendors/:id/assessments - List assessments for vendor
  app.get(
    "/api/third-party/vendors/:id/assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const assessments = await storage.getVendorAssessments(req.params.id);
        res.json(assessments);
      } catch (error) {
        logger.error("Error fetching vendor assessments:", error);
        res.status(500).json({ error: "Failed to fetch assessments" });
      }
    },
  );

  // POST /api/third-party/vendors/:id/assessments - Create assessment for vendor
  app.post(
    "/api/third-party/vendors/:id/assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertVendorAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const assessment = await storage.createVendorAssessment({
          ...req.body,
          vendorId: req.params.id,
          assessorId: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "vendor_assessment",
          assessment.id,
          `Assessment for vendor ${req.params.id}`,
        );

        // Evidence capture: vendor assessed → auto-create evidence record (fire-and-forget)
        const dbUser = await storage.getUser(user?.claims?.sub).catch(() => null);
        const orgProfileId = (dbUser as any)?.orgProfileId;
        if (orgProfileId) {
          const vendor = await db
            .select({
              vendorName: thirdPartyVendors.vendorName,
              riskLevel: thirdPartyVendors.riskLevel,
            })
            .from(thirdPartyVendors)
            .where(eq(thirdPartyVendors.id, req.params.id))
            .limit(1)
            .then((r) => r[0])
            .catch(() => null);
          onVendorAssessed({
            type: "vendor_assessed",
            orgProfileId,
            vendorName: vendor?.vendorName || `Vendor ${req.params.id}`,
            assessmentType: req.body.assessmentType || "privacy",
            riskLevel: vendor?.riskLevel || req.body.riskLevel,
            assessedBy: user?.claims?.sub,
          }).catch((err) =>
            logger.warn("[EvidenceCapture] Vendor assessment evidence capture failed:", err),
          );
        }

        res.status(201).json(assessment);
      } catch (error) {
        logger.error("Error creating vendor assessment:", error);
        res.status(500).json({ error: "Failed to create assessment" });
      }
    }),
  );

  // GET /api/third-party/vendors/:id/questionnaires - List questionnaires for vendor
  app.get(
    "/api/third-party/vendors/:id/questionnaires",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const questionnaires = await storage.getVendorQuestionnaires(req.params.id);
        res.json(questionnaires);
      } catch (error) {
        logger.error("Error fetching vendor questionnaires:", error);
        res.status(500).json({ error: "Failed to fetch questionnaires" });
      }
    },
  );

  // POST /api/third-party/vendors/:id/questionnaires - Create questionnaire for vendor
  app.post(
    "/api/third-party/vendors/:id/questionnaires",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertVendorQuestionnaireSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const questionnaire = await storage.createVendorQuestionnaire({
          ...req.body,
          vendorId: req.params.id,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "vendor_questionnaire",
          questionnaire.id,
          `Questionnaire for vendor ${req.params.id}`,
        );
        res.status(201).json(questionnaire);
      } catch (error) {
        logger.error("Error creating vendor questionnaire:", error);
        res.status(500).json({ error: "Failed to create questionnaire" });
      }
    }),
  );

  // ===== Enhanced Privacy Portal (Public DSAR Portal) =====

  // PUBLIC ENDPOINTS (no auth required)

  // GET /api/privacy-portal/:orgSlug/config - Get portal config for public display
  app.get(
    "/api/privacy-portal/:orgSlug/config",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const config = await storage.getPrivacyPortalConfigByOrgSlug(req.params.orgSlug);
        if (!config || !config.portalEnabled) {
          return res.status(404).json({ error: "Privacy portal not found or disabled" });
        }
        res.json({
          brandingName: config.brandingName,
          brandingLogo: config.brandingLogo,
          primaryColor: config.primaryColor,
          welcomeMessage: config.welcomeMessage,
          privacyPolicyUrl: config.privacyPolicyUrl,
          contactEmail: config.contactEmail,
          enabledRequestTypes: config.enabledRequestTypes,
          customFields: config.customFields,
        });
      } catch (error) {
        logger.error("Error fetching privacy portal config:", error);
        res.status(500).json({ error: "Failed to fetch portal configuration" });
      }
    }),
  );

  // POST /api/privacy-portal/:orgSlug/submit - Submit DSAR request (returns tracking code)
  // Rate limited: 5 requests per IP per hour to prevent abuse
  app.post(
    "/api/privacy-portal/:orgSlug/submit",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // Rate limiting check
        const clientIp = req.ip || req.socket.remoteAddress || "unknown";
        const rateLimit = checkRateLimit(clientIp);

        res.setHeader("X-RateLimit-Limit", RATE_LIMIT_MAX_REQUESTS.toString());
        res.setHeader("X-RateLimit-Remaining", rateLimit.remaining.toString());
        res.setHeader("X-RateLimit-Reset", Math.ceil(rateLimit.resetIn / 1000).toString());

        if (!rateLimit.allowed) {
          return res.status(429).json({
            error: "Too many requests. Please try again later.",
            retryAfter: Math.ceil(rateLimit.resetIn / 1000),
          });
        }

        const config = await storage.getPrivacyPortalConfigByOrgSlug(req.params.orgSlug);
        if (!config || !config.portalEnabled) {
          return res.status(404).json({ error: "Privacy portal not found or disabled" });
        }

        const {
          requestType,
          requesterName,
          requesterEmail,
          requesterPhone,
          description,
          additionalInfo,
        } = req.body;

        if (!requestType || !requesterName || !requesterEmail) {
          return res
            .status(400)
            .json({ error: "Missing required fields: requestType, requesterName, requesterEmail" });
        }

        const enabledTypes = config.enabledRequestTypes || [];
        if (!enabledTypes.includes(requestType)) {
          return res.status(400).json({ error: "Invalid request type" });
        }

        const trackingCode = nanoid(12).toUpperCase();

        const request = await storage.createPublicDsarRequest({
          orgProfileId: config.orgProfileId!,
          trackingCode,
          requestType,
          requesterName,
          requesterEmail,
          requesterPhone: requesterPhone || null,
          description: description || null,
          additionalInfo: additionalInfo || {},
          status: "submitted",
          identityVerified: false,
        });

        res.status(201).json({
          success: true,
          trackingCode: request.trackingCode,
          message:
            "Your request has been submitted successfully. Please save your tracking code to check the status.",
        });
      } catch (error) {
        logger.error("Error submitting DSAR request:", error);
        res.status(500).json({ error: "Failed to submit request" });
      }
    }),
  );

  // GET /api/privacy-portal/status/:trackingCode - Check request status by tracking code
  app.get(
    "/api/privacy-portal/status/:trackingCode",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const request = await storage.getPublicDsarRequestByTrackingCode(req.params.trackingCode);
        if (!request) {
          return res
            .status(404)
            .json({ error: "Request not found. Please check your tracking code." });
        }
        res.json({
          trackingCode: request.trackingCode,
          requestType: request.requestType,
          status: request.status,
          submittedAt: request.submittedAt,
          estimatedCompletionDate: request.estimatedCompletionDate,
        });
      } catch (error) {
        logger.error("Error fetching request status:", error);
        res.status(500).json({ error: "Failed to fetch request status" });
      }
    }),
  ); // AUTHENTICATED ADMIN ENDPOINTS
  // GET /api/privacy-portal/config - Get current org's portal config
  app.get("/api/privacy-portal/config", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = getSecureContext(req);
      let config = await storage.getPrivacyPortalConfig(orgProfileId);
      if (!config) {
        config = await storage.createPrivacyPortalConfig({
          orgProfileId,
          portalEnabled: false,
        });
      }
      res.json(config);
    } catch (error) {
      logger.error("Error fetching portal config:", error);
      res.status(500).json({ error: "Failed to fetch portal configuration" });
    }
  });

  // PUT /api/privacy-portal/config - Update portal config
  app.put(
    "/api/privacy-portal/config",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId } = getSecureContext(req);

        let config = await storage.getPrivacyPortalConfig(orgProfileId);
        if (!config) {
          config = await storage.createPrivacyPortalConfig({
            orgProfileId,
            ...req.body,
          });
        } else {
          config = await storage.updatePrivacyPortalConfig(config.id, req.body);
        }

        await logAuditEvent(
          req,
          "UPDATE",
          "privacy_portal_config",
          config!.id,
          "Portal configuration updated",
        );
        res.json(config);
      } catch (error) {
        logger.error("Error updating portal config:", error);
        res.status(500).json({ error: "Failed to update portal configuration" });
      }
    }),
  );

  // GET /api/privacy-portal/requests - List all public submissions for org
  app.get("/api/privacy-portal/requests", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = getSecureContext(req);
      const requests = await storage.getPublicDsarRequests(orgProfileId);
      res.json(requests);
    } catch (error) {
      logger.error("Error fetching public DSAR requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  // PATCH /api/privacy-portal/requests/:id - Update request status
  app.patch(
    "/api/privacy-portal/requests/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const request = await storage.getPublicDsarRequest(req.params.id);
        if (!request) {
          return res.status(404).json({ error: "Request not found" });
        }

        const { orgProfileId } = getSecureContext(req);
        if (request.orgProfileId !== orgProfileId) {
          return res.status(403).json({ error: "Not authorized to update this request" });
        }

        const updatedRequest = await storage.updatePublicDsarRequest(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "public_dsar_request",
          request.id,
          `Status: ${req.body.status || "updated"}`,
        );
        res.json(updatedRequest);
      } catch (error) {
        logger.error("Error updating public DSAR request:", error);
        res.status(500).json({ error: "Failed to update request" });
      }
    }),
  );

  // ===== Regulatory Intelligence Updates =====

  // GET /api/regulatory-intelligence/updates - List all regulatory updates
  app.get(
    "/api/regulatory-intelligence/updates",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const updates = await storage.getRegulatoryUpdates();
        res.json(updates);
      } catch (error) {
        logger.error("Error fetching regulatory updates:", error);
        res.status(500).json({ error: "Failed to fetch regulatory updates" });
      }
    },
  );

  // POST /api/regulatory-intelligence/updates - Create a regulatory update
  app.post(
    "/api/regulatory-intelligence/updates",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const update = await storage.createRegulatoryUpdate(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_update",
          update.id,
          `Created: ${update.title}`,
        );

        await createRegulatoryAlertNotifications({
          ...update,
          affectedIndustries: req.body.affectedIndustries,
        });

        res.status(201).json(update);
      } catch (error) {
        logger.error("Error creating regulatory update:", error);
        res.status(500).json({ error: "Failed to create regulatory update" });
      }
    }),
  );

  // GET /api/regulatory-intelligence/updates/:id - Get a specific regulatory update
  app.get(
    "/api/regulatory-intelligence/updates/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const update = await storage.getRegulatoryUpdate(req.params.id);
        if (!update) {
          return res.status(404).json({ error: "Regulatory update not found" });
        }
        res.json(update);
      } catch (error) {
        logger.error("Error fetching regulatory update:", error);
        res.status(500).json({ error: "Failed to fetch regulatory update" });
      }
    },
  );

  // PATCH /api/regulatory-intelligence/updates/:id - Update a regulatory update
  app.patch(
    "/api/regulatory-intelligence/updates/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getRegulatoryUpdate(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Regulatory update not found" });
        }
        const update = await storage.updateRegulatoryUpdate(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "regulatory_update",
          req.params.id,
          `Updated: ${req.body.status || "modified"}`,
        );
        res.json(update);
      } catch (error) {
        logger.error("Error updating regulatory update:", error);
        res.status(500).json({ error: "Failed to update regulatory update" });
      }
    },
  );

  // GET /api/regulatory-intelligence/subscriptions - Get current org's subscription
  app.get(
    "/api/regulatory-intelligence/subscriptions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { orgProfileId } = getSecureContext(req);
        const subscription = await storage.getRegulatorySubscription(orgProfileId);
        res.json(
          subscription || {
            regulations: [],
            regions: [],
            impactLevelThreshold: "low",
            emailNotifications: true,
            inAppNotifications: true,
          },
        );
      } catch (error) {
        logger.error("Error fetching regulatory subscription:", error);
        res.status(500).json({ error: "Failed to fetch subscription" });
      }
    },
  );

  // PUT /api/regulatory-intelligence/subscriptions - Update or create subscription
  app.put(
    "/api/regulatory-intelligence/subscriptions",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId } = getSecureContext(req);
        const subscription = await storage.upsertRegulatorySubscription(orgProfileId, {
          ...req.body,
          orgProfileId: orgProfileId,
        });
        await logAuditEvent(
          req,
          "UPDATE",
          "regulatory_subscription",
          subscription.id,
          "Subscription settings updated",
        );
        res.json(subscription);
      } catch (error) {
        logger.error("Error updating regulatory subscription:", error);
        res.status(500).json({ error: "Failed to update subscription" });
      }
    }),
  );

  // GET /api/regulatory-intelligence/updates/:id/impact-analysis - Get impact analyses for an update
  app.get(
    "/api/regulatory-intelligence/updates/:id/impact-analysis",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const analyses = await storage.getRegulatoryImpactAnalysesByUpdate(req.params.id);
        res.json(analyses);
      } catch (error) {
        logger.error("Error fetching impact analyses:", error);
        res.status(500).json({ error: "Failed to fetch impact analyses" });
      }
    },
  );

  // POST /api/regulatory-intelligence/updates/:id/impact-analysis - Create impact analysis
  app.post(
    "/api/regulatory-intelligence/updates/:id/impact-analysis",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const update = await storage.getRegulatoryUpdate(req.params.id);
        if (!update) {
          return res.status(404).json({ error: "Regulatory update not found" });
        }
        const { orgProfileId } = getSecureContext(req);

        const analysis = await storage.createRegulatoryImpactAnalysis({
          ...req.body,
          updateId: req.params.id,
          orgProfileId,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_impact_analysis",
          analysis.id,
          `Analysis for: ${update.title}`,
        );
        res.status(201).json(analysis);
      } catch (error) {
        logger.error("Error creating impact analysis:", error);
        res.status(500).json({ error: "Failed to create impact analysis" });
      }
    }),
  );

  // PATCH /api/regulatory-intelligence/impact-analysis/:id - Update impact analysis
  app.patch(
    "/api/regulatory-intelligence/impact-analysis/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existing = await storage.getRegulatoryImpactAnalysis(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Impact analysis not found" });
        }
        const analysis = await storage.updateRegulatoryImpactAnalysis(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "regulatory_impact_analysis",
          req.params.id,
          `Status: ${req.body.status || "updated"}`,
        );
        res.json(analysis);
      } catch (error) {
        logger.error("Error updating impact analysis:", error);
        res.status(500).json({ error: "Failed to update impact analysis" });
      }
    }),
  );

  // GET /api/regulatory-intelligence/impact-analyses - Get all impact analyses for org
  app.get(
    "/api/regulatory-intelligence/impact-analyses",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const analyses = await storage.getAllRegulatoryImpactAnalyses();
        res.json(analyses);
      } catch (error) {
        logger.error("Error fetching all impact analyses:", error);
        res.status(500).json({ error: "Failed to fetch impact analyses" });
      }
    },
  );
}
