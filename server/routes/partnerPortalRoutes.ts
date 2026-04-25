import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { getSecureOrgProfileIdFromDb } from "../lib/secureOrgProfile";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { cache } from "../lib/cache";
import { db } from "../db";
import { eq, and, or, ne, count, gte, sql } from "drizzle-orm";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";
import { crossPortalEventService } from "../services/crossPortalEventService";
import {
  insertMdfRequestSchema,
  insertPartnerCommissionSchema,
  insertPartnerSpecializationSchema,
  insertQbrSessionSchema,
  insertRegulatoryAlertSchema,
  insertResellerPartnerSchema,
  workflowModeUsage,
  customerHealthScores,
  partnerCoachSessions,
  resellerManagedClients,
  policies,
  dsarRequests,
  vendorRegistry,
  incidents,
  privacyControls,
} from "@shared/schema";
import { registerPartnerDealsRoutes } from "./partner/dealsRoutes";
import { registerPartnerCommissionsRoutes } from "./partner/commissionsRoutes";
import { registerPartnerMdfRoutes } from "./partner/mdfRoutes";
import { registerPartnerSubmissionsRoutes } from "./partner/submissionsRoutes";

export function registerPartnerPortalRoutes(app: Express) {
  registerPartnerDealsRoutes(app);
  registerPartnerCommissionsRoutes(app);
  registerPartnerMdfRoutes(app);
  registerPartnerSubmissionsRoutes(app);
  // ===== Partner Portal Routes (My Partner - Current User's Partner Data) =====

  // GET /api/my-partner/profile - Get current partner's profile (requires reseller role)
  app.get(
    "/api/my-partner/profile",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return res.status(401).json({ error: "User not found" });
        }

        const isAdmin = dbUser.role === "halogate_admin" || dbUser.role === "halogate_support";

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (isAdmin) {
            return res.json({
              id: 0,
              userId: dbUser.id,
              companyName: "Admin Preview Mode",
              partnerCode: "ADMIN-PREVIEW",
              tier: "platinum",
              status: "active",
              commissionRate: 15,
              totalRevenue: 0,
              lifetimeCommissions: 0,
              certifiedMembers: 0,
              contactEmail: dbUser.email || "support@halogate.io",
              contactName: dbUser.firstName
                ? `${dbUser.firstName} ${dbUser.lastName || ""}`.trim()
                : "Admin User",
              contactPhone: null,
              website: null,
              addressLine1: null,
              addressLine2: null,
              city: null,
              state: null,
              postalCode: null,
              country: null,
              discountPercentage: 0,
              payoutMethod: null,
              payoutDetails: null,
              notes: "Admin preview mode - no actual partner profile",
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }
          return res.status(404).json({ error: "Partner profile not found" });
        }

        res.json(partner);
      } catch (error) {
        logger.error("Error fetching partner profile:", error);
        res.status(500).json({ error: "Failed to fetch partner profile" });
      }
    },
  );

  // [MOVED to server/routes/partner/submissionsRoutes.ts via registerPartnerSubmissionsRoutes]

  // [MOVED to server/routes/partner/commissionsRoutes.ts via registerPartnerCommissionsRoutes]

  // GET /api/my-partner/stats - Get aggregate stats for current partner
  app.get(
    "/api/my-partner/stats",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return res.status(401).json({ error: "User not found" });
        }

        const isAdmin = dbUser.role === "halogate_admin";

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (isAdmin) {
            return res.json({
              totalRevenue: 0,
              activeClients: 0,
              certifiedMembers: 0,
              totalSubmissions: 0,
              pendingCommissions: 0,
              approvedCommissions: 0,
              paidCommissions: 0,
            });
          }
          return res.status(404).json({ error: "Partner profile not found" });
        }

        const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
        const commissions = await storage.getPartnerCommissions(partner.id);

        const activeClients = submissions.filter((s) => s.status === "active").length;
        const totalRevenue = partner.totalRevenue || 0;
        const certifiedMembers = partner.certifiedMembers || 0;

        res.json({
          totalRevenue,
          activeClients,
          certifiedMembers,
          totalSubmissions: submissions.length,
          pendingCommissions: commissions
            .filter((c) => c.status === "pending")
            .reduce((sum, c) => sum + c.commissionAmount, 0),
          approvedCommissions: commissions
            .filter((c) => c.status === "approved")
            .reduce((sum, c) => sum + c.commissionAmount, 0),
          paidCommissions: commissions
            .filter((c) => c.status === "paid")
            .reduce((sum, c) => sum + c.commissionAmount, 0),
        });
      } catch (error) {
        logger.error("Error fetching partner stats:", error);
        res.status(500).json({ error: "Failed to fetch partner stats" });
      }
    },
  );

  // GET /api/my-partner/info - Get current partner's basic info (tier and ID)
  app.get(
    "/api/my-partner/info",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return res.status(401).json({ error: "User not found" });
        }

        const isAdmin = dbUser.role === "halogate_admin";

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (isAdmin) {
            return res.json({
              id: null,
              partnerId: null,
              partnerCode: "ADMIN",
              tier: "silver",
              companyName: "Admin View",
              status: "active",
            });
          }
          return res.status(404).json({ error: "Partner profile not found" });
        }

        res.json({
          id: partner.id,
          partnerId: partner.id,
          partnerCode: partner.partnerCode,
          tier: partner.tier || "silver",
          companyName: partner.companyName,
          status: partner.status || "active",
        });
      } catch (error) {
        logger.error("Error fetching partner info:", error);
        res.status(500).json({ error: "Failed to fetch partner info" });
      }
    },
  );

  // GET /api/my-partner/clients - Get current partner's active clients with real infrastructure metrics
  app.get(
    "/api/my-partner/clients",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return res.status(401).json({ error: "User not found" });
        }

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (dbUser.role === "halogate_admin") return res.json([]);
          return res.status(404).json({ error: "Partner profile not found" });
        }

        // Fetch submissions
        const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
        const activeSubmissions = submissions.filter(
          (s) => s.status === "active" || s.status === "provisioning",
        );

        if (activeSubmissions.length === 0) {
          return res.json([]);
        }

        // Fetch associated org profiles for real metrics
        const orgIds = activeSubmissions.map((s) => s.provisionedOrgId).filter(Boolean) as string[];

        // Detailed mapping with infrastructure usage
        const tierPricing: Record<string, number> = {
          essentials: 64900,
          diy: 79900,
          starter: 149900,
          professional: 299900,
          business: 499900,
          enterprise: 699900,
          enterprise_plus: 1199900,
          custom: 1899900,
        };

        const tierMapping: Record<string, string> = {
          essentials: "starter",
          diy: "starter",
          starter: "starter",
          professional: "professional",
          business: "business",
          enterprise: "enterprise",
          enterprise_plus: "enterprise",
          custom: "enterprise",
        };

        const clients = await Promise.all(
          activeSubmissions.map(async (submission) => {
            const contractStart = submission.createdAt || new Date();
            const renewalDate = new Date(contractStart);
            renewalDate.setFullYear(renewalDate.getFullYear() + 1);

            let infrastructure = null;
            let healthScore = 85;

            if (submission.provisionedOrgId) {
              // Fetch real org profile data if available
              const [org] = await db
                .select()
                .from(orgProfiles)
                .where(eq(orgProfiles.id, submission.provisionedOrgId))
                .limit(1);

              if (org) {
                // Get current counts for infrastructure
                const [walletCount] = await db
                  .select({ count: count() })
                  .from(walletProfiles)
                  .where(eq(walletProfiles.orgProfileId, org.id));
                const [frameworkCount] = await db
                  .select({ count: count() })
                  .from(orgFrameworks)
                  .where(eq(orgFrameworks.orgProfileId, org.id));
                const [nodeCount] = await db
                  .select({ count: count() })
                  .from(dedicatedNodes)
                  .where(eq(dedicatedNodes.orgProfileId, org.id));

                infrastructure = {
                  wallets: { used: Number(walletCount?.count || 0), limit: org.walletLimit || 5 },
                  frameworks: {
                    used: Number(frameworkCount?.count || 0),
                    limit: org.frameworkLimit || 1,
                  },
                  nodes: { used: Number(nodeCount?.count || 0), limit: org.nodeLimit || 0 },
                  lastUpdated: org.updatedAt?.toISOString() || new Date().toISOString(),
                };

                healthScore = org.overallProgress || 85;
              }
            }

            return {
              id: submission.id,
              orgProfileId: submission.provisionedOrgId || null,
              companyName: submission.clientCompanyName,
              tier: tierMapping[submission.selectedTier] || "starter",
              mrr: tierPricing[submission.selectedTier] || 149900,
              status: submission.status === "provisioning" ? "onboarding" : "active",
              renewalDate: renewalDate.toISOString(),
              healthScore,
              contractStart: new Date(contractStart).toISOString(),
              primaryContact: submission.primaryContactName,
              primaryEmail: submission.primaryContactEmail,
              infrastructure,
            };
          }),
        );

        res.json(clients);
      } catch (error) {
        logger.error("Error fetching partner clients with infra metrics:", error);
        res.status(500).json({ error: "Failed to fetch partner clients" });
      }
    },
  );

  // [MOVED to server/routes/partner/dealsRoutes.ts via registerPartnerDealsRoutes]

  // [MOVED to server/routes/partner/dealsRoutes.ts via registerPartnerDealsRoutes]

  // ============================================
  // ADMIN: CACHE MANAGEMENT ENDPOINTS (Sprint 3.2)
  // ============================================

  // POST /api/admin/cache/warm - Trigger cache warming
  app.post(
    "/api/admin/cache/warm",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { warmCriticalCaches } = await import("./lib/cache-warming");

        const { orgIds, maxOrgs, includeGlobal = true } = req.body;

        logger.info("[Admin] Triggering manual cache warming...");
        const stats = await warmCriticalCaches({
          orgIds,
          maxOrgs,
          includeGlobal,
        });

        res.json({
          success: true,
          message: "Cache warming completed",
          stats: {
            orgsWarmed: stats.orgsWarmed,
            cachesWarmed: stats.cachesWarmed,
            duration: stats.duration,
            errors: stats.errors,
            cachesByType: stats.cachesByType,
          },
        });
      } catch (error) {
        logger.error("[Admin] Error during cache warming:", error);
        res.status(500).json({
          success: false,
          error: "Failed to warm caches",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    },
  );

  // POST /api/admin/cache/clear - Clear caches (admin only)
  app.post(
    "/api/admin/cache/clear",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { pattern } = req.body;

        if (pattern) {
          // Clear caches matching pattern
          await cache.deleteByPattern(pattern);
          logger.info(`[Admin] Cleared caches matching pattern: ${pattern}`);
          res.json({ success: true, message: `Cleared caches matching pattern: ${pattern}` });
        } else {
          // Clear all caches (use with caution!)
          await cache.clear();
          logger.info("[Admin] Cleared all caches");
          res.json({ success: true, message: "Cleared all caches" });
        }
      } catch (error) {
        logger.error("[Admin] Error clearing caches:", error);
        res.status(500).json({
          success: false,
          error: "Failed to clear caches",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    },
  );

  // GET /api/admin/cache/stats - Get cache statistics
  app.get(
    "/api/admin/cache/stats",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { getComprehensiveCacheStats } = await import("./lib/cache-metrics");
        const comprehensiveStats = await getComprehensiveCacheStats();

        res.json({
          success: true,
          ...comprehensiveStats,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("[Admin] Error fetching cache stats:", error);
        res.status(500).json({
          success: false,
          error: "Failed to fetch cache stats",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    },
  );

  // GET /api/admin/cache/metrics - Get detailed cache metrics by endpoint
  app.get(
    "/api/admin/cache/metrics",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { cacheMetrics } = await import("./lib/cache-metrics");
        const allMetrics = cacheMetrics.getAllMetrics();
        const summary = cacheMetrics.getSummary();

        res.json({
          success: true,
          summary,
          endpoints: allMetrics,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("[Admin] Error fetching cache metrics:", error);
        res.status(500).json({
          success: false,
          error: "Failed to fetch cache metrics",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    },
  );

  // GET /api/admin/cache/metrics/prometheus - Get metrics in Prometheus format (admin only)
  app.get(
    "/api/admin/cache/metrics/prometheus",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { getPrometheusMetrics } = await import("./lib/cache-metrics");
        const metricsText = getPrometheusMetrics();

        res.setHeader("Content-Type", "text/plain; version=0.0.4");
        res.send(metricsText);
      } catch (error) {
        logger.error("[Admin] Error generating Prometheus metrics:", error);
        res.status(500).send("# Error generating metrics\n");
      }
    },
  );

  // POST /api/admin/cache/metrics/reset - Reset cache metrics
  app.post(
    "/api/admin/cache/metrics/reset",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { cacheMetrics } = await import("./lib/cache-metrics");
        const { endpoint } = req.body;

        if (endpoint) {
          cacheMetrics.resetEndpoint(endpoint);
          res.json({ success: true, message: `Metrics reset for endpoint: ${endpoint}` });
        } else {
          cacheMetrics.reset();
          res.json({ success: true, message: "All cache metrics reset" });
        }
      } catch (error) {
        logger.error("[Admin] Error resetting cache metrics:", error);
        res.status(500).json({
          success: false,
          error: "Failed to reset cache metrics",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    },
  );

  // [MOVED to server/routes/partner/submissionsRoutes.ts via registerPartnerSubmissionsRoutes]
  // [MOVED to server/routes/partner/submissionsRoutes.ts via registerPartnerSubmissionsRoutes]

  // Admin: Create partner
  app.post(
    "/api/admin/reseller-partners",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    validateBody(insertResellerPartnerSchema),
    async (req: Request, res: Response) => {
      try {
        // Ensure partner code is uppercase
        const partnerCode = req.body.partnerCode.toUpperCase();

        // Check if code already exists
        const existing = await storage.getResellerPartnerByCode(partnerCode);
        if (existing) {
          return res.status(400).json({ error: "Partner code already exists" });
        }

        const partner = await storage.createResellerPartner({
          ...req.body,
          partnerCode,
        });

        await logAuditEvent(req, "CREATE", "reseller_partner", partner.id, partner.companyName);

        res.status(201).json(partner);
      } catch (error) {
        logger.error("Error creating reseller partner:", error);
        res.status(500).json({ error: "Failed to create partner" });
      }
    },
  );

  // Admin: List all partners with pagination
  app.get(
    "/api/admin/reseller-partners",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const partners = await storage.getResellerPartners();
      const { paginatedItems, totalCount } = paginateArray(partners, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );
  // GET /api/reseller-partners - List all reseller partners with pagination
  app.get(
    "/api/reseller-partners",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const partners = await storage.getResellerPartners();
      const activePartners = partners.filter((p) => p.isActive);
      const { paginatedItems, totalCount } = paginateArray(activePartners, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );

  // === ADMIN PARTNER ACCESS ROUTES ===
  // These routes give Halogate admins full access to view any partner's data

  // GET /api/admin/partners/:partnerId - Get specific partner profile
  app.get(
    "/api/admin/partners/:partnerId",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = req.params.partnerId;
      if (!partnerId) {
        return res.status(400).json({ error: "Invalid partner ID" });
      }

      const partners = await storage.getResellerPartners();
      const partner = partners.find((p) => p.id === partnerId);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }

      res.json(partner);
    }),
  );

  // [MOVED to server/routes/partner/submissionsRoutes.ts via registerPartnerSubmissionsRoutes]

  // [MOVED to server/routes/partner/commissionsRoutes.ts via registerPartnerCommissionsRoutes]

  // GET /api/admin/partners/:partnerId/stats - Get partner's stats
  app.get(
    "/api/admin/partners/:partnerId/stats",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = req.params.partnerId;
      if (!partnerId) {
        return res.status(400).json({ error: "Invalid partner ID" });
      }

      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
      const commissions = await storage.getPartnerCommissions(partnerId);

      const activeClients = submissions.filter((s) => s.status === "active").length;
      const totalRevenue = submissions
        .filter((s) => s.status === "active")
        .reduce((sum, s) => sum + (s.contractValueCents || 0), 0);

      const pendingCommissions = commissions
        .filter((c) => c.status === "pending")
        .reduce((sum, c) => sum + c.amountCents, 0);
      const approvedCommissions = commissions
        .filter((c) => c.status === "approved")
        .reduce((sum, c) => sum + c.amountCents, 0);
      const paidCommissions = commissions
        .filter((c) => c.status === "paid")
        .reduce((sum, c) => sum + c.amountCents, 0);

      res.json({
        totalRevenue,
        activeClients,
        certifiedMembers: 0,
        totalSubmissions: submissions.length,
        pendingCommissions,
        approvedCommissions,
        paidCommissions,
      });
    }),
  );

  // GET /api/admin/partners/:partnerId/pipeline - Get partner's pipeline
  app.get(
    "/api/admin/partners/:partnerId/pipeline",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = req.params.partnerId;
      if (!partnerId) {
        return res.status(400).json({ error: "Invalid partner ID" });
      }

      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);

      const tierPricing: Record<string, number> = {
        diy: 29900,
        professional: 99900,
        enterprise: 249900,
      };

      const pipeline = submissions.map((s) => ({
        id: s.id,
        companyName: s.clientCompanyName,
        contactName: s.clientContactName,
        contactEmail: s.clientContactEmail,
        tier: s.targetSubscriptionTier,
        status: s.status,
        estimatedValue: tierPricing[s.targetSubscriptionTier] || 99900,
        submittedAt: s.createdAt,
        conversionProbability:
          s.status === "active"
            ? 100
            : s.status === "approved"
              ? 80
              : s.status === "under_review"
                ? 50
                : 20,
      }));

      res.json(pipeline);
    }),
  );

  // [MOVED to server/routes/partner/dealsRoutes.ts via registerPartnerDealsRoutes]

  // GET /api/admin/partners/aggregate - Get aggregated stats across all partners
  app.get(
    "/api/admin/partners-aggregate",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partners = await storage.getResellerPartners();
      const activePartners = partners.filter((p) => p.isActive);

      const activePartnerIds = new Set(activePartners.map((p) => p.id));

      const [allSubmissions, allCommissions] = await Promise.all([
        storage.getResellerClientSubmissions(),
        storage.getPartnerCommissions(),
      ]);

      let totalSubmissions = 0;
      let totalActiveClients = 0;
      let totalRevenue = 0;
      let pendingCommissions = 0;
      let approvedCommissions = 0;
      let paidCommissions = 0;

      const submissionsByPartner = new Map<string, typeof allSubmissions>();
      const commissionsByPartner = new Map<string, typeof allCommissions>();

      for (const s of allSubmissions) {
        if (activePartnerIds.has(s.resellerId)) {
          const arr = submissionsByPartner.get(s.resellerId) || [];
          arr.push(s);
          submissionsByPartner.set(s.resellerId, arr);
        }
      }

      for (const c of allCommissions) {
        if (activePartnerIds.has(c.partnerId)) {
          const arr = commissionsByPartner.get(c.partnerId) || [];
          arr.push(c);
          commissionsByPartner.set(c.partnerId, arr);
        }
      }

      for (const partner of activePartners) {
        const submissions = submissionsByPartner.get(partner.id) || [];
        const commissions = commissionsByPartner.get(partner.id) || [];

        totalSubmissions += submissions.length;
        totalActiveClients += submissions.filter((s) => s.status === "active").length;
        totalRevenue += submissions
          .filter((s) => s.status === "active")
          .reduce((sum, s) => sum + (s.contractValueCents || 0), 0);

        pendingCommissions += commissions
          .filter((c) => c.status === "pending")
          .reduce((sum, c) => sum + c.amountCents, 0);
        approvedCommissions += commissions
          .filter((c) => c.status === "approved")
          .reduce((sum, c) => sum + c.amountCents, 0);
        paidCommissions += commissions
          .filter((c) => c.status === "paid")
          .reduce((sum, c) => sum + c.amountCents, 0);
      }

      res.json({
        totalPartners: activePartners.length,
        totalSubmissions,
        totalActiveClients,
        totalRevenue,
        pendingCommissions,
        approvedCommissions,
        paidCommissions,
        partnersByTier: {
          registered: activePartners.filter((p) => p.tier === "registered").length,
          silver: activePartners.filter((p) => p.tier === "silver").length,
          gold: activePartners.filter((p) => p.tier === "gold").length,
          platinum: activePartners.filter((p) => p.tier === "platinum").length,
        },
      });
    }),
  );

  // POST /api/reseller-partners - Create a new reseller partner (admin)
  app.post(
    "/api/reseller-partners",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { companyName, contactName, contactEmail, tier } = req.body;

        if (!companyName || !contactEmail) {
          return res.status(400).json({ error: "Company name and contact email are required" });
        }

        const timestamp = Date.now().toString(36).toUpperCase();
        const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
        const partnerCode = `HP-${timestamp}-${random}`;

        const tierDiscounts: Record<string, number> = {
          registered: 0,
          bronze: 15,
          silver: 25,
          gold: 35,
          platinum: 45,
        };

        const partner = await storage.createResellerPartner({
          companyName,
          partnerCode,
          contactName: contactName || "Partner Admin",
          contactEmail,
          tier: tier || "registered",
          discountPercentage: tierDiscounts[tier || "registered"] || 0,
          isActive: true,
        });

        res.status(201).json(partner);
      } catch (error) {
        logger.error("Error creating reseller partner:", error);
        res.status(500).json({ error: "Failed to create partner" });
      }
    },
  );

  // GET /api/reseller-submissions - List all client submissions with pagination

  // GET /api/admin/reseller-operations - Aggregated reseller operations data for dashboard
  app.get(
    "/api/admin/reseller-operations",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partners = await storage.getResellerPartners();
      const activePartners = partners.filter((p) => p.isActive);
      const submissions = await storage.getResellerClientSubmissions();

      const clientsByPhase: Record<string, number> = {
        pending: 0,
        in_review: 0,
        approved: 0,
        provisioning: 0,
        active: 0,
        rejected: 0,
      };

      let totalHealthScore = 0;
      let healthScoreCount = 0;
      let clientsNeedingAttention = 0;
      let completedWithinSLA = 0;
      let totalCompleted = 0;
      let totalOnboardingDays = 0;
      let overdueClients = 0;
      const now = new Date();
      const SLA_DAYS = 14;

      // Batch-load health scores for provisioned orgs
      const provisionedOrgIds = submissions
        .map((s) => s.provisionedOrgId)
        .filter(Boolean) as string[];
      const healthScoreRows =
        provisionedOrgIds.length > 0
          ? await db
              .select({
                orgProfileId: customerHealthScores.orgProfileId,
                overallScore: customerHealthScores.overallScore,
              })
              .from(customerHealthScores)
              .where(sql`org_profile_id = ANY(${provisionedOrgIds})`)
          : [];
      const healthScoreMap = new Map(
        healthScoreRows.map((r) => [r.orgProfileId, r.overallScore ?? 0]),
      );

      const clientDetails: Array<{
        id: string;
        clientName: string;
        resellerName: string;
        resellerId: string;
        phase: string;
        progress: number;
        healthScore: number;
        healthStatus: string;
        lastActivity: string;
      }> = [];

      for (const submission of submissions) {
        const phase = submission.status || "pending";
        if (clientsByPhase[phase] !== undefined) {
          clientsByPhase[phase]++;
        }

        const healthScore = submission.provisionedOrgId
          ? (healthScoreMap.get(submission.provisionedOrgId) ?? 0)
          : 0;
        if (healthScore > 0) {
          totalHealthScore += healthScore;
          healthScoreCount++;
        }

        if (healthScore < 70) {
          clientsNeedingAttention++;
        }

        const createdAt = new Date(submission.createdAt || now);
        const daysSinceCreation = Math.floor(
          (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (submission.status === "active" || submission.status === "approved") {
          totalCompleted++;
          if (daysSinceCreation <= SLA_DAYS) {
            completedWithinSLA++;
          }
          totalOnboardingDays += daysSinceCreation;
        } else if (daysSinceCreation > SLA_DAYS && submission.status !== "rejected") {
          overdueClients++;
        }

        const reseller = activePartners.find((p) => p.id === submission.resellerId);

        const progressMap: Record<string, number> = {
          pending: 10,
          in_review: 25,
          approved: 50,
          provisioning: 75,
          active: 100,
          rejected: 0,
        };

        clientDetails.push({
          id: submission.id,
          clientName: submission.clientCompanyName || "Unknown Client",
          resellerName: reseller?.companyName || "Unknown Reseller",
          resellerId: submission.resellerId || "",
          phase: phase,
          progress: progressMap[phase] || 0,
          healthScore,
          healthStatus: healthScore >= 80 ? "healthy" : healthScore >= 70 ? "warning" : "critical",
          lastActivity:
            submission.updatedAt?.toString() ||
            submission.createdAt?.toString() ||
            now.toISOString(),
        });
      }

      const avgHealthScore =
        healthScoreCount > 0 ? Math.round(totalHealthScore / healthScoreCount) : 0;
      const slaCompliance =
        totalCompleted > 0 ? Math.round((completedWithinSLA / totalCompleted) * 100) : 100;
      const avgOnboardingDays =
        totalCompleted > 0 ? Math.round(totalOnboardingDays / totalCompleted) : 0;

      res.json({
        summary: {
          totalManagedClients: submissions.length,
          activeResellers: activePartners.length,
          clientsByPhase,
          avgHealthScore,
          clientsNeedingAttention,
        },
        slaMetrics: {
          slaCompliance,
          avgOnboardingDays,
          overdueClients,
          targetDays: SLA_DAYS,
        },
        clients: clientDetails,
      });
    }),
  );

  app.get(
    "/api/reseller-submissions",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const submissions = await storage.getResellerClientSubmissions();
      const { paginatedItems, totalCount } = paginateArray(submissions, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );
  // PATCH /api/reseller-submissions/:id - Update submission status
  app.patch(
    "/api/reseller-submissions/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const submission = await storage.updateResellerClientSubmission(id, req.body);

        if (!submission) {
          return res.status(404).json({ error: "Submission not found" });
        }

        res.json(submission);
      } catch (error) {
        logger.error("Error updating reseller submission:", error);
        res.status(500).json({ error: "Failed to update submission" });
      }
    },
  );

  // GET /api/partner-applications - List all pending partner applications
  app.get(
    "/api/partner-applications",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const allPartners = await storage.getResellerPartners();
        const applications = allPartners.filter((p) => !p.isActive);
        res.json(applications);
      } catch (error) {
        logger.error("Error fetching partner applications:", error);
        res.status(500).json({ error: "Failed to fetch applications" });
      }
    },
  );

  // PATCH /api/partner-applications/:id - Update application status
  app.patch(
    "/api/partner-applications/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { status, reviewNotes } = req.body;

        const updateData: Record<string, string | number | boolean | null> = { notes: reviewNotes };

        if (status === "approved") {
          updateData.isActive = true;
        } else if (status === "rejected") {
          updateData.isActive = false;
          updateData.notes = `[REJECTED] ${reviewNotes || "Application rejected"}`;
        } else if (status === "under_review") {
          updateData.notes = `[UNDER REVIEW] ${reviewNotes || ""}`;
        }

        const partner = await storage.updateResellerPartner(id, updateData);

        if (!partner) {
          return res.status(404).json({ error: "Partner profile not found" });
        }

        res.json({
          ...partner,
          status: partner.isActive
            ? "approved"
            : partner.notes?.includes("[REJECTED]")
              ? "rejected"
              : partner.notes?.includes("[UNDER REVIEW]")
                ? "under_review"
                : "pending",
        });
      } catch (error) {
        logger.error("Error updating partner application:", error);
        res.status(500).json({ error: "Failed to update application" });
      }
    },
  );

  // ===== Partner Analytics, Commissions, and Tier Management =====

  // GET /api/partner-commissions - List all commissions (admin only)
  app.get(
    "/api/partner-commissions",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const commissions = await storage.getPartnerCommissions();
        res.json(commissions);
      } catch (error) {
        logger.error("Error fetching partner commissions:", error);
        res.status(500).json({ error: "Failed to fetch commissions" });
      }
    },
  );

  // GET /api/partner-commissions/:partnerId - List commissions for a specific partner
  app.get(
    "/api/partner-commissions/:partnerId",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const { partnerId } = req.params;
        const commissions = await storage.getPartnerCommissions(partnerId);
        res.json(commissions);
      } catch (error) {
        logger.error("Error fetching partner commissions:", error);
        res.status(500).json({ error: "Failed to fetch commissions" });
      }
    },
  );

  // POST /api/partner-commissions - Create a commission entry
  app.post(
    "/api/partner-commissions",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    validateBody(insertPartnerCommissionSchema),
    async (req: Request, res: Response) => {
      try {
        const commission = await storage.createPartnerCommission(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "partner_commission",
          commission.id,
          commission.clientName,
        );
        res.status(201).json(commission);
      } catch (error) {
        logger.error("Error creating partner commission:", error);
        res.status(500).json({ error: "Failed to create commission" });
      }
    },
  );

  // PATCH /api/partner-commissions/:id/status - Update commission status
  app.patch(
    "/api/partner-commissions/:id/status",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !["pending", "approved", "paid", "cancelled"].includes(status)) {
          return res
            .status(400)
            .json({ error: "Invalid status. Must be one of: pending, approved, paid, cancelled" });
        }

        const user = req.user as any;
        const approvedBy = user?.claims?.sub;

        const commission = await storage.updateCommissionStatus(id, status, approvedBy);
        if (!commission) {
          return res.status(404).json({ error: "Commission not found" });
        }

        await logAuditEvent(
          req,
          "UPDATE",
          "partner_commission",
          commission.id,
          commission.clientName,
          { status },
        );

        await crossPortalEventService
          .publishEvent(
            "commission.status_changed",
            {
              commissionId: commission.id,
              partnerId: commission.partnerId,
              clientName: commission.clientName,
              amount: commission.commissionAmount,
              status,
            },
            {
              sourcePortal: "admin",
              sourceUserId: approvedBy,
              sourceOrgId: commission.partnerId,
            },
          )
          .catch((err) =>
            logger.warn("[CrossPortalEvent] commission.status_changed publish failed:", err),
          );

        res.json(commission);
      } catch (error) {
        logger.error("Error updating commission status:", error);
        res.status(500).json({ error: "Failed to update commission status" });
      }
    },
  );

  // GET /api/partner-tier-history/:partnerId - Get tier history for a partner with pagination
  app.get(
    "/api/partner-tier-history/:partnerId",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { partnerId } = req.params;
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const history = await storage.getPartnerTierHistory(partnerId);
      const { paginatedItems, totalCount } = paginateArray(history, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );

  // GET /api/partner-analytics - Get aggregate analytics for all partners
  app.get(
    "/api/partner-analytics",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const partners = await storage.getResellerPartners();
        const commissions = await storage.getPartnerCommissions();

        // Calculate aggregate metrics
        const totalPartners = partners.length;
        const activePartners = partners.filter((p) => p.isActive).length;
        const tierDistribution = {
          registered: partners.filter((p) => p.tier === "registered").length,
          silver: partners.filter((p) => p.tier === "silver").length,
          gold: partners.filter((p) => p.tier === "gold").length,
          platinum: partners.filter((p) => p.tier === "platinum").length,
        };

        const totalArr = partners.reduce((sum, p) => sum + (p.totalRevenue || 0), 0);
        const totalActiveSeats = partners.reduce((sum, p) => sum + (p.activeSeats || 0), 0);

        const pendingCommissions = commissions.filter((c) => c.status === "pending");
        const totalPendingAmount = pendingCommissions.reduce(
          (sum, c) => sum + c.commissionAmount,
          0,
        );
        const totalPaidAmount = commissions
          .filter((c) => c.status === "paid")
          .reduce((sum, c) => sum + c.commissionAmount, 0);

        res.json({
          totalPartners,
          activePartners,
          tierDistribution,
          totalArr,
          totalActiveSeats,
          commissions: {
            pendingCount: pendingCommissions.length,
            pendingAmount: totalPendingAmount,
            paidAmount: totalPaidAmount,
            totalCommissions: commissions.length,
          },
          partners: partners.map((p) => ({
            id: p.id,
            companyName: p.companyName,
            partnerCode: p.partnerCode,
            tier: p.tier,
            activeSeats: p.activeSeats,
            totalRevenue: p.totalRevenue,
            isActive: p.isActive,
          })),
        });
      } catch (error) {
        logger.error("Error fetching partner analytics:", error);
        res.status(500).json({ error: "Failed to fetch analytics" });
      }
    },
  );

  // GET /api/partner-analytics/:partnerId - Get analytics for a specific partner
  app.get(
    "/api/partner-analytics/:partnerId",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const { partnerId } = req.params;

        const partner = await storage.getResellerPartner(partnerId);
        if (!partner) {
          return res.status(404).json({ error: "Partner profile not found" });
        }

        const commissions = await storage.getPartnerCommissions(partnerId);
        const tierHistory = await storage.getPartnerTierHistory(partnerId);
        const snapshots = await storage.getPartnerPerformanceSnapshots(partnerId);
        const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);

        const pendingCommissions = commissions.filter((c) => c.status === "pending");
        const approvedCommissions = commissions.filter((c) => c.status === "approved");
        const paidCommissions = commissions.filter((c) => c.status === "paid");

        res.json({
          partner: {
            id: partner.id,
            companyName: partner.companyName,
            partnerCode: partner.partnerCode,
            tier: partner.tier,
            activeSeats: partner.activeSeats,
            totalRevenue: partner.totalRevenue,
            discountPercentage: partner.discountPercentage,
            mdfPercentage: partner.mdfPercentage,
            isActive: partner.isActive,
            createdAt: partner.createdAt,
          },
          commissions: {
            pending: pendingCommissions.length,
            pendingAmount: pendingCommissions.reduce((sum, c) => sum + c.commissionAmount, 0),
            approved: approvedCommissions.length,
            approvedAmount: approvedCommissions.reduce((sum, c) => sum + c.commissionAmount, 0),
            paid: paidCommissions.length,
            paidAmount: paidCommissions.reduce((sum, c) => sum + c.commissionAmount, 0),
            total: commissions.length,
            history: commissions,
          },
          tierHistory,
          performanceSnapshots: snapshots,
          clients: {
            total: submissions.length,
            approved: submissions.filter((s) => s.status === "approved").length,
            pending: submissions.filter(
              (s) => s.status === "submitted" || s.status === "under_review",
            ).length,
          },
        });
      } catch (error) {
        logger.error("Error fetching partner analytics:", error);
        res.status(500).json({ error: "Failed to fetch partner analytics" });
      }
    },
  );

  // GET /api/partner-escalations/metrics - Get escalation performance metrics
  app.get(
    "/api/partner-escalations/metrics",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support", "partner_admin", "partner_support"),
    async (req: Request, res: Response) => {
      try {
        const { partnerId } = req.query;
        const metrics = await storage.getPartnerEscalationMetrics(partnerId as string | undefined);
        res.json(metrics);
      } catch (error) {
        logger.error("Error fetching partner escalation metrics:", error);
        res.status(500).json({ error: "Failed to fetch partner escalation metrics" });
      }
    },
  );

  // GET /api/partner-escalations - Get partner escalations list
  app.get(
    "/api/partner-escalations",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support", "partner_admin", "partner_support"),
    async (req: Request, res: Response) => {
      try {
        const { partnerId } = req.query;
        const escalations = await storage.getPartnerEscalations(partnerId as string | undefined);
        res.json(escalations);
      } catch (error) {
        logger.error("Error fetching partner escalations:", error);
        res.status(500).json({ error: "Failed to fetch partner escalations" });
      }
    },
  );

  // POST /api/partner-escalations/:id/resolve - Resolve an escalation
  app.post(
    "/api/partner-escalations/:id/resolve",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { resolvedBy, resolutionNotes } = req.body;

        if (!resolvedBy || !resolutionNotes) {
          return res.status(400).json({ error: "resolvedBy and resolutionNotes are required" });
        }

        const resolved = await storage.resolvePartnerEscalation(id, resolvedBy, resolutionNotes);
        if (!resolved) {
          return res.status(404).json({ error: "Escalation not found" });
        }
        res.json(resolved);
      } catch (error) {
        logger.error("Error resolving partner escalation:", error);
        res.status(500).json({ error: "Failed to resolve partner escalation" });
      }
    },
  );
  // POST /api/partner-tier-advancement - Evaluate and apply automatic tier advancements
  app.post(
    "/api/partner-tier-advancement",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    async (req: Request, res: Response) => {
      try {
        const partners = await storage.getResellerPartners();
        const advancements: {
          partnerId: string;
          partnerCode: string;
          previousTier: string;
          newTier: string;
        }[] = [];

        // Tier advancement thresholds (ARR in cents, matching the task requirements)
        // Note: Using "registered" as base tier since "bronze" doesn't exist in schema
        const tierThresholds = [
          { tier: "platinum", arrThreshold: 100000000, clientsThreshold: 15 }, // $1M+, 15+ clients
          { tier: "gold", arrThreshold: 40000000, clientsThreshold: 8 }, // $400K+, 8+ clients
          { tier: "silver", arrThreshold: 15000000, clientsThreshold: 3 }, // $150K+, 3+ clients
          { tier: "registered", arrThreshold: 0, clientsThreshold: 0 }, // Base tier
        ];

        const tierOrder = ["registered", "silver", "gold", "platinum"];

        for (const partner of partners) {
          if (!partner.isActive) continue;

          const currentArr = partner.totalRevenue || 0;
          const activeClients = partner.activeSeats || 0;
          const currentTierIndex = tierOrder.indexOf(partner.tier || "registered");

          // Find the highest tier the partner qualifies for
          let qualifiedTier = "registered";
          for (const threshold of tierThresholds) {
            if (
              currentArr >= threshold.arrThreshold &&
              activeClients >= threshold.clientsThreshold
            ) {
              qualifiedTier = threshold.tier;
              break;
            }
          }

          const qualifiedTierIndex = tierOrder.indexOf(qualifiedTier);

          // Only advance tiers (never demote automatically)
          if (qualifiedTierIndex > currentTierIndex) {
            const user = req.user as any;
            const updatedBy = user?.claims?.sub;

            await storage.updateResellerPartnerTier(partner.id, qualifiedTier, updatedBy);

            advancements.push({
              partnerId: partner.id,
              partnerCode: partner.partnerCode,
              previousTier: partner.tier || "registered",
              newTier: qualifiedTier,
            });
          }
        }

        if (advancements.length > 0) {
          await logAuditEvent(req, "BATCH_UPDATE", "partner_tier_advancement", null, null, {
            advancements,
          });
        }

        res.json({
          evaluated: partners.filter((p) => p.isActive).length,
          advanced: advancements.length,
          advancements,
        });
      } catch (error) {
        logger.error("Error processing tier advancements:", error);
        res.status(500).json({ error: "Failed to process tier advancements" });
      }
    },
  );

  // ===== Partner MDF, Specializations, and QBR Endpoints ===== (see above)

  // ===== Regulatory Alerts Endpoints =====

  // ===== Partner MDF, Specializations, and QBR Endpoints =====

  // GET /api/partner/mdf-requests/:partnerId - Get MDF requests for a partner
  app.get(
    "/api/partner/mdf-requests/:partnerId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { partnerId } = req.params;
      const requests = await storage.getMdfRequestsByPartner(partnerId);
      res.json(requests);
    }),
  );

  // POST /api/partner/mdf-requests - Create a new MDF request
  app.post(
    "/api/partner/mdf-requests",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const validated = insertMdfRequestSchema.parse(req.body);
      const request = await storage.createMdfRequest(validated);
      await logAuditEvent(req, "CREATE", "mdf_request", request.id, request.eventName);
      res.status(201).json(request);
    }),
  );

  // PATCH /api/partner/mdf-requests/:id - Update an MDF request
  app.patch(
    "/api/partner/mdf-requests/:id",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const request = await storage.updateMdfRequest(id, req.body);
      if (!request) {
        return res.status(404).json({ error: "MDF request not found" });
      }
      await logAuditEvent(req, "UPDATE", "mdf_request", request.id, request.eventName);

      if (req.body?.status && ["approved", "rejected", "denied"].includes(req.body.status)) {
        const actor = req.user as any;
        await crossPortalEventService
          .publishEvent(
            "mdf.decided",
            {
              mdfRequestId: request.id,
              partnerId: request.partnerId,
              eventName: request.eventName,
              status: req.body.status,
              requestedAmount: request.requestedAmount,
              approvedAmount: request.approvedAmount,
            },
            {
              sourcePortal: "admin",
              sourceUserId: actor?.claims?.sub,
              sourceOrgId: request.partnerId,
            },
          )
          .catch((err) => logger.warn("[CrossPortalEvent] mdf.decided publish failed:", err));
      }

      res.json(request);
    }),
  );

  // GET /api/partner/specializations/:partnerId - Get partner specializations
  app.get(
    "/api/partner/specializations/:partnerId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { partnerId } = req.params;
      const specializations = await storage.getPartnerSpecializations(partnerId);
      res.json(specializations);
    }),
  );

  // POST /api/partner/specializations - Create a new partner specialization
  app.post(
    "/api/partner/specializations",
    isAuthenticated,
    requireRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const validated = insertPartnerSpecializationSchema.parse(req.body);
      const specialization = await storage.createPartnerSpecialization(validated);
      await logAuditEvent(
        req,
        "CREATE",
        "partner_specialization",
        specialization.id,
        specialization.specializationType,
      );
      res.status(201).json(specialization);
    }),
  );

  // PATCH /api/partner/specializations/:id - Update a partner specialization
  app.patch(
    "/api/partner/specializations/:id",
    isAuthenticated,
    requireRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const specialization = await storage.updatePartnerSpecialization(id, req.body);
      if (!specialization) {
        return res.status(404).json({ error: "Partner specialization not found" });
      }
      await logAuditEvent(
        req,
        "UPDATE",
        "partner_specialization",
        specialization.id,
        specialization.specializationType,
      );
      res.json(specialization);
    }),
  );

  // GET /api/partner/qbr-sessions/:partnerId - Get QBR sessions for a partner
  app.get(
    "/api/partner/qbr-sessions/:partnerId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { partnerId } = req.params;
      const sessions = await storage.getQbrSessionsByPartner(partnerId);
      res.json(sessions);
    }),
  );

  // POST /api/partner/qbr-sessions - Create a new QBR session
  app.post(
    "/api/partner/qbr-sessions",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const validated = insertQbrSessionSchema.parse(req.body);
      const session = await storage.createQbrSession(validated);
      await logAuditEvent(
        req,
        "CREATE",
        "qbr_session",
        session.id,
        `Q${session.quarter} ${session.year}`,
      );
      res.status(201).json(session);
    }),
  );

  // PATCH /api/partner/qbr-sessions/:id - Update a QBR session
  app.patch(
    "/api/partner/qbr-sessions/:id",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support", "reseller"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const session = await storage.updateQbrSession(id, req.body);
      if (!session) {
        return res.status(404).json({ error: "QBR session not found" });
      }
      await logAuditEvent(
        req,
        "UPDATE",
        "qbr_session",
        session.id,
        `Q${session.quarter} ${session.year}`,
      );
      res.json(session);
    }),
  );

  // [MOVED to server/routes/partner/mdfRoutes.ts via registerPartnerMdfRoutes]

  // =============================================
  // Partner Analytics - Workflow Adoption Reports
  // =============================================

  // GET /api/partner/analytics/workflow-usage - Get aggregated workflow usage for partner's clients
  app.get(
    "/api/partner/analytics/workflow-usage",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { days = "30" } = req.query;
      const daysAgo = parseInt(days as string, 10);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo);

      // Get partner's client org IDs
      const user = req.user as any;
      let clientOrgIds: string[] = [];

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (partner) {
          const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
          clientOrgIds = submissions
            .filter((s) => (s as any).provisionedOrgId)
            .map((s) => (s as any).provisionedOrgId!);
        }
      } else {
        // Admin view - get all client org IDs
        const allSubmissions = await storage.getAllResellerClientSubmissions();
        clientOrgIds = allSubmissions
          .filter((s) => (s as any).provisionedOrgId)
          .map((s) => (s as any).provisionedOrgId!);
      }

      const modes = ["automated", "manual", "quick-start", "guided", "advanced"] as const;

      let usageRows: {
        orgId: string;
        mode: string;
        sessions: number;
        totalMinutes: number;
        uniqueUsers: number;
      }[] = [];
      if (clientOrgIds.length > 0) {
        const rows = await db
          .select({
            orgProfileId: workflowModeUsage.orgProfileId,
            mode: workflowModeUsage.mode,
            sessions: sql<number>`count(*)::int`,
            totalMinutes: sql<number>`coalesce(sum(duration_minutes), 0)::int`,
            uniqueUsers: sql<number>`count(distinct user_id)::int`,
          })
          .from(workflowModeUsage)
          .where(
            and(
              sql`org_profile_id = ANY(${clientOrgIds})`,
              gte(workflowModeUsage.activatedAt, cutoffDate),
            ),
          )
          .groupBy(workflowModeUsage.orgProfileId, workflowModeUsage.mode);
        usageRows = rows as typeof usageRows;
      }

      const clientUsage = clientOrgIds.map((orgProfileId) => {
        const usageByMode: Record<
          string,
          { count: number; totalMinutes: number; activeUsers: number }
        > = {};
        modes.forEach((mode) => {
          const row = usageRows.find(
            (r) => (r as any).orgProfileId === orgProfileId && r.mode === mode,
          );
          usageByMode[mode] = {
            count: row?.sessions ?? 0,
            totalMinutes: row?.totalMinutes ?? 0,
            activeUsers: row?.uniqueUsers ?? 0,
          };
        });
        return { orgProfileId, usageByMode };
      });

      const aggregatedByMode = modes.map((mode) => ({
        mode,
        totalSessions: usageRows
          .filter((r) => r.mode === mode)
          .reduce((sum, r) => sum + r.sessions, 0),
        totalMinutes: usageRows
          .filter((r) => r.mode === mode)
          .reduce((sum, r) => sum + r.totalMinutes, 0),
        clientsUsing: new Set(
          usageRows
            .filter((r) => r.mode === mode && r.sessions > 0)
            .map((r) => (r as any).orgProfileId),
        ).size,
        adoptionRate: Math.round(
          (new Set(
            usageRows
              .filter((r) => r.mode === mode && r.sessions > 0)
              .map((r) => (r as any).orgProfileId),
          ).size /
            Math.max(clientOrgIds.length, 1)) *
            100,
        ),
      }));

      res.json({
        period: { days: daysAgo, from: cutoffDate.toISOString(), to: new Date().toISOString() },
        totalClients: clientOrgIds.length,
        aggregatedByMode,
        clientUsage,
      });
    }),
  );

  // GET /api/partner/analytics/workflow-usage/:clientId - Get specific client's usage
  app.get(
    "/api/partner/analytics/workflow-usage/:clientId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { clientId } = req.params;
      const { days = "30" } = req.query;
      const daysAgo = parseInt(days as string, 10);

      const modes = ["automated", "manual", "quick-start", "guided", "advanced"] as const;
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo);

      const usageRows = await db
        .select({
          mode: workflowModeUsage.mode,
          date: sql<string>`date_trunc('day', activated_at)::date::text`,
          sessions: sql<number>`count(*)::int`,
          minutes: sql<number>`coalesce(sum(duration_minutes), 0)::int`,
        })
        .from(workflowModeUsage)
        .where(
          and(
            eq(workflowModeUsage.orgProfileId, clientId),
            gte(workflowModeUsage.activatedAt, cutoffDate),
          ),
        )
        .groupBy(workflowModeUsage.mode, sql`date_trunc('day', activated_at)::date`);

      const dailyUsage = usageRows.map((r) => ({
        date: r.date,
        mode: r.mode,
        sessions: r.sessions,
        minutes: r.minutes,
      }));

      const modeStats = modes.map((mode) => {
        const modeData = dailyUsage.filter((d) => d.mode === mode);
        const totalSessions = modeData.reduce((sum, d) => sum + d.sessions, 0);
        const totalMinutes = modeData.reduce((sum, d) => sum + d.minutes, 0);
        return {
          mode,
          totalSessions,
          totalMinutes,
          avgSessionLength: totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0,
          daysActive: new Set(modeData.map((d) => d.date)).size,
        };
      });

      const utilizationScore = Math.min(
        100,
        Math.round(
          (modeStats.filter((m) => m.totalSessions > 0).length / modes.length) * 40 +
            Math.min(modeStats.reduce((sum, m) => sum + m.totalMinutes, 0) / 1000, 1) * 30 +
            Math.min(
              modeStats.reduce((sum, m) => sum + m.daysActive, 0) / (daysAgo * modes.length),
              1,
            ) *
              30,
        ),
      );

      res.json({
        clientId,
        period: { days: daysAgo },
        modeStats,
        dailyUsage,
        utilizationScore,
        recommendations:
          utilizationScore < 50
            ? [
                "Consider scheduling a training session",
                "Share quick-start guides for underutilized features",
              ]
            : utilizationScore < 75
              ? ["Encourage exploration of advanced workflows"]
              : ["Client is well-engaged - consider case study opportunity"],
      });
    }),
  );

  // GET /api/partner/analytics/adoption-summary - Get adoption rates by mode
  app.get(
    "/api/partner/analytics/adoption-summary",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      let clientOrgIds: string[] = [];

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (partner) {
          const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
          clientOrgIds = submissions
            .filter((s) => (s as any).provisionedOrgId)
            .map((s) => (s as any).provisionedOrgId!);
        }
      } else {
        const allSubmissions = await storage.getAllResellerClientSubmissions();
        clientOrgIds = allSubmissions
          .filter((s) => (s as any).provisionedOrgId)
          .map((s) => (s as any).provisionedOrgId!);
      }

      const modes = ["automated", "manual", "quick-start", "guided", "advanced"] as const;

      const getTrendForPeriod = async (days: number) => {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        if (clientOrgIds.length === 0)
          return modes.map((mode) => ({
            mode,
            adoptionRate: 0,
            avgSessionsPerClient: 0,
            avgMinutesPerSession: 0,
          }));

        const rows = await db
          .select({
            mode: workflowModeUsage.mode,
            sessions: sql<number>`count(*)::int`,
            uniqueOrgs: sql<number>`count(distinct org_profile_id)::int`,
            totalMinutes: sql<number>`coalesce(sum(duration_minutes), 0)::int`,
          })
          .from(workflowModeUsage)
          .where(
            and(
              sql`org_profile_id = ANY(${clientOrgIds})`,
              gte(workflowModeUsage.activatedAt, cutoff),
            ),
          )
          .groupBy(workflowModeUsage.mode);

        return modes.map((mode) => {
          const row = rows.find((r) => r.mode === mode);
          const sessions = row?.sessions ?? 0;
          const uniqueOrgs = row?.uniqueOrgs ?? 0;
          const totalMinutes = row?.totalMinutes ?? 0;
          return {
            mode,
            adoptionRate: Math.round((uniqueOrgs / Math.max(clientOrgIds.length, 1)) * 100),
            avgSessionsPerClient: uniqueOrgs > 0 ? Math.round(sessions / uniqueOrgs) : 0,
            avgMinutesPerSession: sessions > 0 ? Math.round(totalMinutes / sessions) : 0,
          };
        });
      };

      const [trend30, trend60, trend90] = await Promise.all([
        getTrendForPeriod(30),
        getTrendForPeriod(60),
        getTrendForPeriod(90),
      ]);

      // Determine active clients (those with any usage in last 30 days)
      const cutoff30 = new Date();
      cutoff30.setDate(cutoff30.getDate() - 30);
      let activeClientCount = 0;
      if (clientOrgIds.length > 0) {
        const activeRows = await db
          .select({ orgProfileId: workflowModeUsage.orgProfileId })
          .from(workflowModeUsage)
          .where(
            and(
              sql`org_profile_id = ANY(${clientOrgIds})`,
              gte(workflowModeUsage.activatedAt, cutoff30),
            ),
          )
          .groupBy(workflowModeUsage.orgProfileId);
        activeClientCount = activeRows.length;
      }

      const topMode =
        trend30.sort((a, b) => b.adoptionRate - a.adoptionRate)[0]?.mode || "automated";
      const underutilizedMode =
        [...trend30].sort((a, b) => a.adoptionRate - b.adoptionRate)[0]?.mode || "advanced";

      const overallStats = {
        totalClients: clientOrgIds.length,
        activeClients: activeClientCount,
        avgUtilizationScore:
          clientOrgIds.length > 0 ? Math.round((activeClientCount / clientOrgIds.length) * 100) : 0,
        topMode,
        underutilizedMode,
      };

      const featureRecommendations = trend30
        .filter((t) => t.adoptionRate < 30)
        .slice(0, 3)
        .map((t) => ({
          mode: t.mode,
          message: `${t.mode} mode has ${t.adoptionRate}% adoption - consider targeted outreach`,
          priority: t.adoptionRate < 10 ? "high" : "medium",
        }));

      res.json({
        overallStats,
        trends: {
          last30Days: trend30,
          last60Days: trend60,
          last90Days: trend90,
        },
        featureRecommendations,
      });
    }),
  );

  // ============================================================================
  // PARTNER BRANDING API - Co-Branded Trust Center for Platinum Partners
  // ============================================================================

  // GET /api/partner/branding - Get partner's branding config
  app.get(
    "/api/partner/branding",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;

      let partnerId: string | undefined;

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        if (partner.tier !== "platinum") {
          return res
            .status(403)
            .json({ error: "Co-Branded Trust Center is only available for Platinum partners" });
        }
        partnerId = partner.id;
      } else {
        const { partnerId: reqPartnerId } = req.query;
        if (!reqPartnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        partnerId = reqPartnerId as string;
      }

      const brandingConfig = await storage.getPartnerBrandingConfig(partnerId);
      res.json(brandingConfig);
    }),
  );

  // PUT /api/partner/branding - Update partner's branding config
  app.put(
    "/api/partner/branding",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;

      let partner: Record<string, unknown> | null | undefined;

      if (user.role === "reseller") {
        partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        if (partner.tier !== "platinum") {
          return res
            .status(403)
            .json({ error: "Co-Branded Trust Center is only available for Platinum partners" });
        }
      } else {
        const { partnerId } = req.body;
        if (!partnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        partner = await storage.getResellerPartner(partnerId);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
      }

      const updateData = {
        partnerId: partner.id,
        partnerCode: partner.partnerCode,
        companyName: req.body.companyName || partner.companyName,
        logoUrl: req.body.logoUrl,
        primaryColor: req.body.primaryColor,
        secondaryColor: req.body.secondaryColor,
        contactEmail: req.body.contactEmail,
        customDomain: req.body.customDomain,
        trustCenterHeader: req.body.trustCenterHeader,
        trustCenterFooter: req.body.trustCenterFooter,
        poweredByText: req.body.poweredByText,
        showPoweredBy: req.body.showPoweredBy !== false,
        isActive: req.body.isActive !== false,
      };

      const brandingConfig = await storage.upsertPartnerBrandingConfig(updateData);
      res.json(brandingConfig);
    }),
  );

  // GET /api/trust-center/:orgSlug/branding - Get branding for a specific org's trust center
  app.get(
    "/api/trust-center/:orgSlug/branding",
    asyncHandler(async (req: Request, res: Response) => {
      const { orgSlug } = req.params;

      const orgProfile = await storage.getOrgProfileBySlug(orgSlug);
      if (!orgProfile) {
        return res.status(404).json({ error: "Organization not found" });
      }

      const submission = await storage.getResellerClientSubmissionByOrgId(orgProfile.id);
      if (!submission) {
        return res.json(null);
      }

      const partner = await storage.getResellerPartner(submission.resellerId);
      if (!partner || partner.tier !== "platinum") {
        return res.json(null);
      }

      const brandingConfig = await storage.getPartnerBrandingConfig(partner.id);
      if (!brandingConfig || !brandingConfig.isActive) {
        return res.json(null);
      }

      res.json({
        logoUrl: brandingConfig.logoUrl,
        primaryColor: brandingConfig.primaryColor,
        secondaryColor: brandingConfig.secondaryColor,
        companyName: brandingConfig.companyName,
        contactEmail: brandingConfig.contactEmail,
        trustCenterHeader: brandingConfig.trustCenterHeader,
        trustCenterFooter: brandingConfig.trustCenterFooter,
        poweredByText: brandingConfig.poweredByText,
        showPoweredBy: brandingConfig.showPoweredBy,
      });
    }),
  );

  // GET /api/partner/branding/clients - Get list of clients using partner's branding
  app.get(
    "/api/partner/branding/clients",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;

      let partnerId: string | undefined;

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        if (partner.tier !== "platinum") {
          return res
            .status(403)
            .json({ error: "Co-Branded Trust Center is only available for Platinum partners" });
        }
        partnerId = partner.id;
      } else {
        const { partnerId: reqPartnerId } = req.query;
        if (!reqPartnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        partnerId = reqPartnerId as string;
      }

      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
      const activeClients = submissions
        .filter((s) => s.status === "active" && s.provisionedOrgId)
        .map((s) => ({
          id: s.id,
          companyName: s.clientCompanyName,
          orgId: s.provisionedOrgId,
          submittedAt: s.createdAt,
        }));

      res.json(activeClients);
    }),
  );

  // GET /api/regulatory-alerts - Get all regulatory alerts with optional filtering
  app.get("/api/regulatory-alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const { regulation } = req.query;
      const alerts = await storage.getRegulatoryAlerts(
        orgProfileId,
        regulation as string | undefined,
      );
      const unreadCount = await storage.getUnreadRegulatoryAlertsCount(orgProfileId);
      res.json({ alerts, unreadCount });
    } catch (error) {
      logger.error("Error fetching regulatory alerts:", error);
      res.status(500).json({ error: "Failed to fetch regulatory alerts" });
    }
  });

  // POST /api/regulatory-alerts/:id/read - Mark alert as read
  app.post(
    "/api/regulatory-alerts/:id/read",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid alert ID" });
        }

        const alert = await storage.markRegulatoryAlertAsRead(id);
        if (!alert) {
          return res.status(404).json({ error: "Alert not found" });
        }

        res.json(alert);
      } catch (error) {
        logger.error("Error marking alert as read:", error);
        res.status(500).json({ error: "Failed to mark alert as read" });
      }
    },
  );

  // POST /api/regulatory-alerts - Create new alert (admin only)
  app.post(
    "/api/regulatory-alerts",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertRegulatoryAlertSchema),
    async (req: Request, res: Response) => {
      try {
        const alert = await storage.createRegulatoryAlert(req.body);
        await logAuditEvent(req, "CREATE", "regulatory_alert", String(alert.id), alert.title);
        res.status(201).json(alert);
      } catch (error) {
        logger.error("Error creating regulatory alert:", error);
        res.status(500).json({ error: "Failed to create regulatory alert" });
      }
    },
  );

  // POST /api/partner/battlecard/export-pdf - Generate Sales Battlecard PDF
  app.post(
    "/api/partner/battlecard/export-pdf",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const pdfUtils = await import("../lib/pdfUtils");

      const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
        title: "Halogate Sales Battlecard",
        subtitle: "Competitive Positioning Guide",
        classification: "confidential",
        size: "A4",
      });

      pdfUtils.drawCoverPage(ctx, {
        title: "Halogate Sales Battlecard",
        subtitle: "Competitive Positioning Guide",
      });

      pdfUtils.drawSectionHeading(ctx, "VALUE PROPOSITION", 1);
      pdfUtils.drawParagraph(
        ctx,
        "Halogate delivers enterprise-grade privacy compliance with per-tenant cryptographic isolation at significantly lower cost than legacy enterprise platforms. Our lean architecture means faster response times, not slower.",
      );
      ctx.y += 6;

      pdfUtils.drawSectionHeading(ctx, "FEATURE COMPARISON", 1);
      const cw = ctx.contentWidth;
      pdfUtils.drawTable(
        ctx,
        ["Feature", "Legacy Giants", "Halogate", "Why It Matters"],
        [
          [
            "Data Encryption",
            "Shared/Global Keys",
            "Dedicated Per-Tenant CMK",
            "Prevents cross-tenant data leaks",
          ],
          [
            "Data Deletion",
            '"Marked as deleted"',
            "Crypto-Shredding",
            "Deleting the key makes data vanish forever",
          ],
          [
            "Compliance Certs",
            'Generic "Cloud" certs',
            "Architecture-Specific Evidence",
            "Auditors see YOUR isolation, not theirs",
          ],
          [
            "Incident Response",
            "Generic email (if any)",
            "Status Webhook + Post-Incident Review",
            "Real-time transparency builds trust",
          ],
          [
            "Feature Updates",
            "Quarterly release cycles",
            "Continuous deployment",
            "Bugs fixed in days, not quarters",
          ],
          [
            "Tenant Monitoring",
            "System-wide averages",
            "Per-tenant health pulse",
            "See YOUR experience, not aggregate metrics",
          ],
          [
            "Support Model",
            "Ticket queue (3-5 day SLA)",
            "Direct team access",
            "Talk to people who know the product",
          ],
          [
            "Pricing",
            "$50K+ annual minimum",
            "Usage-based, starts at $649/mo",
            "Significant cost reduction potential",
          ],
        ],
        [cw * 0.2, cw * 0.25, cw * 0.27, cw * 0.28],
      );

      pdfUtils.drawSectionHeading(ctx, "KEY DIFFERENTIATORS", 1);
      const differentiators = [
        {
          title: "Cryptographic Isolation",
          pitch:
            "We provide every single customer with their own dedicated, HSM-backed encryption key. Even we cannot see your data without your specific tenant key being active.",
        },
        {
          title: "Continuous Resilience",
          pitch:
            "Our platform is built on a modern, automated architecture. We monitor health at the tenant level. We patch and evolve in days, not quarters.",
        },
        {
          title: "Radical Transparency",
          pitch:
            "Reseller partners have a direct Status Webhook into our core. You get real-time status updates and post-incident reviews for significant events.",
        },
        {
          title: "True Data Erasure",
          pitch:
            "When a customer requests data deletion, we destroy the encryption key. The data becomes mathematically unrecoverable. GDPR erasure is cryptographically enforced.",
        },
      ];
      for (const d of differentiators) {
        pdfUtils.drawSectionHeading(ctx, d.title, 3);
        pdfUtils.drawParagraph(ctx, d.pitch);
      }

      pdfUtils.newPage(ctx);
      pdfUtils.drawSectionHeading(ctx, "OBJECTION HANDLERS", 1);
      const objections = [
        {
          q: '"You\'re too small. What if you go out of business?"',
          a: "Our architecture is designed for portability. Every tenant's data is encrypted with their own key. If needed, we can export your entire dataset with a single command.",
        },
        {
          q: '"The big players have more features."',
          a: "They also have more legacy debt. We focus on the 20% of features that solve 80% of compliance needs, executed flawlessly without the technical debt.",
        },
        {
          q: '"My auditor has never heard of you."',
          a: "Show them our architecture diagram. Per-tenant KMS, cryptographic isolation, continuous monitoring. We provide audit-ready evidence packages.",
        },
        {
          q: '"What about 24/7 support?"',
          a: "Our reseller partners provide Tier 1 support. For platform issues, you get direct access to the team. Small team means no bureaucracy, faster decisions.",
        },
        {
          q: '"We need SOC 2 / ISO 27001 certification."',
          a: "Our platform is architected to meet SOC 2 Type II and ISO 27001 requirements. We provide auditors with detailed architecture documentation.",
        },
      ];
      for (let i = 0; i < objections.length; i++) {
        pdfUtils.checkPageBreak(ctx, 30);
        pdfUtils.drawSectionHeading(ctx, `${i + 1}. ${objections[i].q}`, 3);
        pdfUtils.drawParagraph(ctx, objections[i].a);
        ctx.y += 2;
      }

      pdfUtils.drawSectionHeading(ctx, "ROI SUMMARY", 1);
      pdfUtils.drawTable(
        ctx,
        ["Metric", "Legacy Giants", "Halogate"],
        [
          ["Annual Cost", "$60,000", "$29,988"],
          ["Annual Savings", "", "$30,012 (50%)"],
        ],
        [cw * 0.4, cw * 0.3, cw * 0.3],
      );
      ctx.y += 4;

      pdfUtils.drawSectionHeading(ctx, "Additional Value", 2);
      pdfUtils.drawBullet(ctx, "No hidden professional services fees");
      pdfUtils.drawBullet(ctx, "No per-seat licensing escalators");
      pdfUtils.drawBullet(ctx, "Free API access (others charge extra)");
      pdfUtils.drawBullet(ctx, "Included RCA reports ($5K value each)");

      pdfUtils.finalizePdf(ctx);
      const pdfBuffer = await pdfPromise;

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="halogate-sales-battlecard.pdf"');
      res.setHeader("Content-Length", pdfBuffer.length);
      res.send(pdfBuffer);
    }),
  );

  // ===== Partner Coach Mode Routes =====

  // GET /api/my-partner/record-label - Resolve a friendly label for a referenced
  // record (policy/dsar/vendor/incident/control), scoped to the partner's
  // managed clients to prevent cross-tenant leakage.
  app.get(
    "/api/my-partner/record-label",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const dbUser = (req as any).dbUser;
      const recordType = String(req.query.recordType || "");
      const recordId = String(req.query.recordId || "");
      const orgProfileId = String(req.query.orgProfileId || "");

      if (!recordType || !recordId || !orgProfileId) {
        return res.status(400).json({
          error: "recordType, recordId, and orgProfileId are required",
        });
      }

      const isAdmin = dbUser?.role === "halogate_admin";

      if (!isAdmin) {
        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner profile not found" });
        }
        const [managed] = await db
          .select({ id: resellerManagedClients.id })
          .from(resellerManagedClients)
          .where(
            and(
              eq(resellerManagedClients.resellerId, partner.id),
              eq(resellerManagedClients.orgProfileId, orgProfileId),
            ),
          )
          .limit(1);
        if (!managed) {
          return res.status(403).json({ error: "Client not managed by this partner" });
        }
      }

      let label: string | null = null;
      let subLabel: string | null = null;

      if (recordType === "policy") {
        const [row] = await db
          .select({ title: policies.title, type: policies.type })
          .from(policies)
          .where(and(eq(policies.id, recordId), eq(policies.orgProfileId, orgProfileId)))
          .limit(1);
        if (row) {
          label = row.title;
          subLabel = row.type;
        }
      } else if (recordType === "dsar") {
        const [row] = await db
          .select({
            ticketNumber: dsarRequests.ticketNumber,
            requesterName: dsarRequests.requesterName,
          })
          .from(dsarRequests)
          .where(and(eq(dsarRequests.id, recordId), eq(dsarRequests.orgProfileId, orgProfileId)))
          .limit(1);
        if (row) {
          label = `${row.ticketNumber} – ${row.requesterName}`;
          subLabel = row.requesterName;
        }
      } else if (recordType === "vendor") {
        const [row] = await db
          .select({ name: vendorRegistry.name, vendorType: vendorRegistry.vendorType })
          .from(vendorRegistry)
          .where(
            and(eq(vendorRegistry.id, recordId), eq(vendorRegistry.orgProfileId, orgProfileId)),
          )
          .limit(1);
        if (row) {
          label = row.name;
          subLabel = row.vendorType;
        }
      } else if (recordType === "incident") {
        const [row] = await db
          .select({ title: incidents.title, severity: incidents.severity })
          .from(incidents)
          .where(and(eq(incidents.id, recordId), eq(incidents.orgProfileId, orgProfileId)))
          .limit(1);
        if (row) {
          label = row.title;
          subLabel = row.severity;
        }
      } else if (recordType === "control") {
        const [row] = await db
          .select({
            controlId: privacyControls.controlId,
            title: privacyControls.title,
          })
          .from(privacyControls)
          .where(
            and(eq(privacyControls.id, recordId), eq(privacyControls.orgProfileId, orgProfileId)),
          )
          .limit(1);
        if (row) {
          label = `${row.controlId} – ${row.title}`;
          subLabel = row.title;
        }
      } else {
        return res.status(400).json({ error: "Unsupported recordType" });
      }

      if (!label) {
        return res.status(404).json({ error: "Record not found" });
      }

      res.json({ recordType, recordId, label, subLabel });
    }),
  );

  // GET /api/partner/coach/clients - Get clients managed by current partner
  app.get(
    "/api/partner/coach/clients",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const dbUser = (req as any).dbUser;
      const partner = await storage.getResellerPartnerByUserId(dbUser.id);

      if (!partner && dbUser.role !== "halogate_admin") {
        return res.status(404).json({ error: "Partner profile not found" });
      }

      const partnerId = partner?.id || "admin-preview";

      const clients = await db
        .select()
        .from(resellerManagedClients)
        .where(eq(resellerManagedClients.resellerId, partnerId));

      res.json(clients);
    }),
  );

  // GET /api/partner/coach/active-session - Get current active coaching session
  app.get(
    "/api/partner/coach/active-session",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const dbUser = (req as any).dbUser;
      const partner = await storage.getResellerPartnerByUserId(dbUser.id);

      if (!partner && dbUser.role !== "halogate_admin") {
        return res.status(404).json({ error: "Partner profile not found" });
      }

      const partnerId = partner?.id || "admin-preview";

      const [activeSession] = await db
        .select()
        .from(partnerCoachSessions)
        .where(
          and(eq(partnerCoachSessions.partnerId, partnerId), isNull(partnerCoachSessions.endedAt)),
        )
        .limit(1);

      res.json(activeSession || null);
    }),
  );

  // POST /api/partner/coach/start-session - Start a coaching/shadowing session
  app.post(
    "/api/partner/coach/start-session",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const dbUser = (req as any).dbUser;
      const partner = await storage.getResellerPartnerByUserId(dbUser.id);

      if (!partner && dbUser.role !== "halogate_admin") {
        return res.status(404).json({ error: "Partner profile not found" });
      }

      const { orgProfileId, sessionType } = req.body;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Client ID (orgProfileId) is required" });
      }

      const partnerId = partner?.id || "admin-preview";

      // Close any existing active sessions first
      await db
        .update(partnerCoachSessions)
        .set({ endedAt: new Date() })
        .where(
          and(eq(partnerCoachSessions.partnerId, partnerId), isNull(partnerCoachSessions.endedAt)),
        );

      const [session] = await db
        .insert(partnerCoachSessions)
        .values({
          partnerId,
          orgProfileId,
          sessionType: sessionType || "shadow",
          startedAt: new Date(),
        })
        .returning();

      logAuditEvent({
        userId: dbUser.id,
        orgProfileId: orgProfileId,
        action: "START_COACH_SESSION",
        resourceType: "coach_session",
        resourceId: session.id,
        status: "success",
        metadata: { sessionType },
      });

      res.json(session);
    }),
  );

  // POST /api/partner/coach/end-session - End a coaching/shadowing session
  app.post(
    "/api/partner/coach/end-session",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const dbUser = (req as any).dbUser;
      const partner = await storage.getResellerPartnerByUserId(dbUser.id);

      if (!partner && dbUser.role !== "halogate_admin") {
        return res.status(404).json({ error: "Partner profile not found" });
      }

      const { sessionId, notes } = req.body;
      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      const [session] = await db
        .update(partnerCoachSessions)
        .set({
          endedAt: new Date(),
          notes,
        })
        .where(eq(partnerCoachSessions.id, sessionId))
        .returning();

      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      logAuditEvent({
        userId: dbUser.id,
        orgProfileId: session.orgProfileId,
        action: "END_COACH_SESSION",
        resourceType: "coach_session",
        resourceId: session.id,
        status: "success",
        metadata: { notes },
      });

      res.json(session);
    }),
  );

  // GET /api/partner/coach/sessions - Get session history
  app.get(
    "/api/partner/coach/sessions",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const dbUser = (req as any).dbUser;
      const partner = await storage.getResellerPartnerByUserId(dbUser.id);

      if (!partner && dbUser.role !== "halogate_admin") {
        return res.status(404).json({ error: "Partner profile not found" });
      }

      const partnerId = partner?.id || "admin-preview";

      const sessions = await db
        .select()
        .from(partnerCoachSessions)
        .where(eq(partnerCoachSessions.partnerId, partnerId))
        .orderBy(desc(partnerCoachSessions.startedAt));

      res.json(sessions);
    }),
  );

  // GET /api/partner/coach/client/:orgProfileId/dashboard - Get read-only dashboard for coached client
  app.get(
    "/api/partner/coach/client/:orgProfileId/dashboard",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { orgProfileId } = req.params;

      // Verify this client is actually managed by the partner
      const dbUser = (req as any).dbUser;
      const partner = await storage.getResellerPartnerByUserId(dbUser.id);

      if (!partner && dbUser.role !== "halogate_admin") {
        return res.status(403).json({ error: "Not authorized" });
      }

      if (partner) {
        const [managedClient] = await db
          .select()
          .from(resellerManagedClients)
          .where(
            and(
              eq(resellerManagedClients.resellerId, partner.id),
              eq(resellerManagedClients.orgProfileId, orgProfileId),
            ),
          )
          .limit(1);

        if (!managedClient && dbUser.role !== "halogate_admin") {
          return res.status(403).json({ error: "Client not managed by this partner" });
        }
      }

      // Fetch a summary of dashboard metrics for the client
      // In a real implementation, this would aggregate implementation scores, policy status, etc.
      const [healthScore] = await db
        .select()
        .from(customerHealthScores)
        .where(eq(customerHealthScores.orgProfileId, orgProfileId))
        .orderBy(desc(customerHealthScores.createdAt))
        .limit(1);

      res.json({
        orgProfileId,
        healthScore: healthScore || { overallScore: 0, status: "stable" },
        coachingTier: "Premium Partner Support",
      });
    }),
  );
}
