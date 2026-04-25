/**
 * Protocol Security Routes
 *
 * Handles RCSA (Risk Control Self-Assessment) and Protocol Security API endpoints
 * including regulatory intelligence, chain integrations, network effects,
 * auditor tools, and framework updates.
 *
 * Sub-domain routes are delegated to:
 * - blockchainDominanceRoutes: MiCA, travel rule, CASP, market abuse, analytics, etc.
 * - complianceAutomationRoutes: Protocol phases, smart automation, audit ingestion, scoring
 * - policyWorkspaceRoutes: Policy templates, drafts, approvals, template library
 */

import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { cache } from "../lib/cache";
import {
  seedProtocolSecurityData,
  getRegulatoryEvents,
  getRegulatoryEventById,
  getJurisdictionCoverage,
  getRegulatoryAlerts,
  markAlertAsRead,
  getChainConnectors,
  addChainConnector,
  getWalletRiskScores,
  scanWalletAddress,
  getMonitoredTransactions,
  getVASPNetworkMembers,
  getVASPById,
  getComplianceBenchmarks,
  getThreatIntelligence,
  getFrameworkUpdates,
  getControlRecommendations,
  acceptRecommendation,
} from "../seeds/seedProtocolSecurity";
import { storage } from "../storage";
import { registerBlockchainDominanceRoutes } from "./blockchainDominanceRoutes";
import { registerComplianceAutomationRoutes } from "./complianceAutomationRoutes";
import { registerPolicyWorkspaceRoutes } from "./policyWorkspaceRoutes";
import { asyncHandler } from "../asyncHandler";

export function registerProtocolSecurityRoutes(app: Express): void {
  logger.info("[Routes] Registering protocol security routes");

  // ============================================================================
  // RCSA (Risk Control Self-Assessment) ENHANCED CONTROL LIBRARY ROUTES
  // ============================================================================

  // GET /api/rcsa/controls - List all RCSA controls with filtering
  app.get(
    "/api/rcsa/controls",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ALL_RCSA_CONTROLS, getRCSAControlsByFramework, getRCSAControlsByRegulation } =
          await import("../rcsa-templates");

        const {
          framework,
          category,
          controlType,
          priority,
          regulation,
          search,
          page = "1",
          limit = "50",
        } = req.query;

        let controls = [...ALL_RCSA_CONTROLS];

        // Apply filters
        if (framework && typeof framework === "string") {
          controls = getRCSAControlsByFramework(framework);
        }
        if (regulation && typeof regulation === "string") {
          controls = getRCSAControlsByRegulation(regulation);
        }
        if (category && typeof category === "string") {
          controls = controls.filter((c) =>
            c.category.toLowerCase().includes(category.toLowerCase()),
          );
        }
        if (controlType && typeof controlType === "string") {
          controls = controls.filter((c) => c.controlType === controlType);
        }
        if (priority && typeof priority === "string") {
          controls = controls.filter((c) => c.priority === priority);
        }
        if (search && typeof search === "string") {
          const searchLower = search.toLowerCase();
          controls = controls.filter(
            (c) =>
              c.title.toLowerCase().includes(searchLower) ||
              c.description.toLowerCase().includes(searchLower) ||
              c.controlId.toLowerCase().includes(searchLower),
          );
        }

        // Pagination
        const pageNum = parseInt(page as string, 10);
        const limitNum = parseInt(limit as string, 10);
        const startIndex = (pageNum - 1) * limitNum;
        const paginatedControls = controls.slice(startIndex, startIndex + limitNum);

        res.json({
          controls: paginatedControls,
          total: controls.length,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(controls.length / limitNum),
        });
      } catch (error) {
        logger.error("Error fetching RCSA controls:", error);
        res.status(500).json({ error: "Failed to fetch RCSA controls" });
      }
    }),
  );

  // GET /api/rcsa/controls/:controlId - Get single control by ID
  app.get(
    "/api/rcsa/controls/:controlId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getRCSAControlById } = await import("../rcsa-templates");
        const control = getRCSAControlById(req.params.controlId);

        if (!control) {
          return res.status(404).json({ error: "Control not found" });
        }

        res.json(control);
      } catch (error) {
        logger.error("Error fetching RCSA control:", error);
        res.status(500).json({ error: "Failed to fetch RCSA control" });
      }
    }),
  );

  // GET /api/rcsa/stats - Get RCSA control statistics
  app.get(
    "/api/rcsa/stats",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getRCSAStats, ALL_RCSA_CONTROLS } = await import("../rcsa-templates");
        const stats = getRCSAStats();

        res.json({
          total: ALL_RCSA_CONTROLS.length,
          ...stats,
        });
      } catch (error) {
        logger.error("Error fetching RCSA stats:", error);
        res.status(500).json({ error: "Failed to fetch RCSA stats" });
      }
    }),
  );

  // GET /api/rcsa/frameworks - List available frameworks
  app.get(
    "/api/rcsa/frameworks",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const cacheKey = "rcsa:frameworks";
        const cached = await cache.get<any>(cacheKey);

        if (cached) {
          return res.json(cached);
        }

        const { getRCSAFrameworks } = await import("../rcsa-templates");
        const frameworks = getRCSAFrameworks();

        await cache.set(cacheKey, frameworks, { ttl: 3600 });

        res.json(frameworks);
      } catch (error) {
        logger.error("Error fetching RCSA frameworks:", error);
        res.status(500).json({ error: "Failed to fetch RCSA frameworks" });
      }
    }),
  );

  // GET /api/rcsa/high-risk - Get controls with high residual risk
  app.get(
    "/api/rcsa/high-risk",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getHighRiskRCSAControls } = await import("../rcsa-templates");
        const highRiskControls = getHighRiskRCSAControls();

        res.json({
          controls: highRiskControls,
          total: highRiskControls.length,
        });
      } catch (error) {
        logger.error("Error fetching high-risk RCSA controls:", error);
        res.status(500).json({ error: "Failed to fetch high-risk RCSA controls" });
      }
    }),
  );

  // GET /api/rcsa/by-regulation/:regulation - Get controls mapped to a regulation
  app.get(
    "/api/rcsa/by-regulation/:regulation",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getRCSAControlsByRegulation } = await import("../rcsa-templates");
        const controls = getRCSAControlsByRegulation(req.params.regulation);

        res.json({
          regulation: req.params.regulation,
          controls,
          total: controls.length,
        });
      } catch (error) {
        logger.error("Error fetching RCSA controls by regulation:", error);
        res.status(500).json({ error: "Failed to fetch RCSA controls by regulation" });
      }
    }),
  );

  // ============================================================================
  // PROTOCOL SECURITY APIs - 5 Capability Areas
  // ============================================================================

  // ---------------------------------------------------------------------------
  // 1. REGULATORY INTELLIGENCE APIs
  // ---------------------------------------------------------------------------

  // GET /api/regulatory/events - List all regulatory events
  app.get(
    "/api/regulatory/events",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { framework, jurisdiction, severity } = req.query;
        const events = getRegulatoryEvents({
          framework: framework as string,
          jurisdiction: jurisdiction as string,
          severity: severity as string,
        });
        res.json({ events, total: events.length });
      } catch (error) {
        logger.error("Error fetching regulatory events:", error);
        res.status(500).json({ error: "Failed to fetch regulatory events" });
      }
    }),
  );

  // GET /api/regulatory/events/:id - Get single event
  app.get(
    "/api/regulatory/events/:id",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const event = getRegulatoryEventById(req.params.id);
        if (!event) {
          return res.status(404).json({ error: "Regulatory event not found" });
        }
        res.json(event);
      } catch (error) {
        logger.error("Error fetching regulatory event:", error);
        res.status(500).json({ error: "Failed to fetch regulatory event" });
      }
    }),
  );

  // GET /api/regulatory/jurisdictions - Get jurisdiction coverage
  app.get(
    "/api/regulatory/jurisdictions",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const jurisdictions = getJurisdictionCoverage();
        res.json({ jurisdictions, total: jurisdictions.length });
      } catch (error) {
        logger.error("Error fetching jurisdictions:", error);
        res.status(500).json({ error: "Failed to fetch jurisdictions" });
      }
    }),
  );

  // GET /api/regulatory/alerts - Get org alerts
  app.get(
    "/api/regulatory/alerts",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const alerts = getRegulatoryAlerts(orgId);
        res.json({ alerts, total: alerts.length, unread: alerts.filter((a) => !a.read).length });
      } catch (error) {
        logger.error("Error fetching regulatory alerts:", error);
        res.status(500).json({ error: "Failed to fetch regulatory alerts" });
      }
    }),
  );

  // POST /api/regulatory/alerts/:id/read - Mark alert as read
  app.post(
    "/api/regulatory/alerts/:id/read",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const success = markAlertAsRead(req.params.id);
        if (!success) {
          return res.status(404).json({ error: "Alert not found" });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error marking alert as read:", error);
        res.status(500).json({ error: "Failed to mark alert as read" });
      }
    }),
  );

  // ---------------------------------------------------------------------------
  // 2. CHAIN INTEGRATIONS APIs
  // ---------------------------------------------------------------------------

  // GET /api/chain/connectors - List org's chain connectors
  app.get(
    "/api/chain/connectors",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const connectors = getChainConnectors(orgId);
        res.json({ connectors, total: connectors.length });
      } catch (error) {
        logger.error("Error fetching chain connectors:", error);
        res.status(500).json({ error: "Failed to fetch chain connectors" });
      }
    }),
  );

  // POST /api/chain/connectors - Add new connector
  app.post(
    "/api/chain/connectors",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const { chainName, chainType, network, rpcEndpoint, status } = req.body;

        if (!chainName || !chainType || !network || !rpcEndpoint) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const connector = addChainConnector({
          orgId,
          chainName,
          chainType,
          network,
          rpcEndpoint,
          status: status || "active",
        });
        res.status(201).json(connector);
      } catch (error) {
        logger.error("Error adding chain connector:", error);
        res.status(500).json({ error: "Failed to add chain connector" });
      }
    }),
  );

  // GET /api/chain/wallet-risk - List wallet risk scores
  app.get(
    "/api/chain/wallet-risk",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const scores = getWalletRiskScores(orgId);
        res.json({ scores, total: scores.length });
      } catch (error) {
        logger.error("Error fetching wallet risk scores:", error);
        res.status(500).json({ error: "Failed to fetch wallet risk scores" });
      }
    }),
  );

  // POST /api/chain/wallet-risk/scan - Scan a wallet address
  app.post(
    "/api/chain/wallet-risk/scan",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const { address, chain } = req.body;

        if (!address || !chain) {
          return res.status(400).json({ error: "Missing address or chain" });
        }

        const score = scanWalletAddress(orgId, address, chain);
        res.json(score);
      } catch (error) {
        logger.error("Error scanning wallet:", error);
        res.status(500).json({ error: "Failed to scan wallet" });
      }
    }),
  );

  // GET /api/chain/transactions - List monitored transactions
  app.get(
    "/api/chain/transactions",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const transactions = getMonitoredTransactions(orgId);
        res.json({ transactions, total: transactions.length });
      } catch (error) {
        logger.error("Error fetching transactions:", error);
        res.status(500).json({ error: "Failed to fetch transactions" });
      }
    }),
  );

  // ---------------------------------------------------------------------------
  // 3. NETWORK EFFECTS APIs
  // ---------------------------------------------------------------------------

  // GET /api/network/vasp - List VASP network members
  app.get(
    "/api/network/vasp",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { type, jurisdiction } = req.query;
        const members = getVASPNetworkMembers({
          type: type as string,
          jurisdiction: jurisdiction as string,
        });
        res.json({ members, total: members.length });
      } catch (error) {
        logger.error("Error fetching VASP network:", error);
        res.status(500).json({ error: "Failed to fetch VASP network" });
      }
    }),
  );

  // GET /api/network/vasp/:vaspId - Get VASP details
  app.get(
    "/api/network/vasp/:vaspId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const vasp = getVASPById(req.params.vaspId);
        if (!vasp) {
          return res.status(404).json({ error: "VASP not found" });
        }
        res.json(vasp);
      } catch (error) {
        logger.error("Error fetching VASP:", error);
        res.status(500).json({ error: "Failed to fetch VASP" });
      }
    }),
  );

  // GET /api/network/benchmarks - Get compliance benchmarks
  app.get(
    "/api/network/benchmarks",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { category } = req.query;
        const benchmarks = getComplianceBenchmarks(category as string);
        res.json({ benchmarks, total: benchmarks.length });
      } catch (error) {
        logger.error("Error fetching benchmarks:", error);
        res.status(500).json({ error: "Failed to fetch benchmarks" });
      }
    }),
  );

  // GET /api/network/threats - Get threat intelligence
  app.get(
    "/api/network/threats",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { severity } = req.query;
        const threats = getThreatIntelligence(severity as string);
        res.json({ threats, total: threats.length });
      } catch (error) {
        logger.error("Error fetching threats:", error);
        res.status(500).json({ error: "Failed to fetch threats" });
      }
    }),
  );

  // ---------------------------------------------------------------------------
  // 4. AUDITOR TOOLS APIs
  // ---------------------------------------------------------------------------

  // GET /api/auditor/packages - List evidence packages
  app.get(
    "/api/auditor/packages",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const packages = await storage.getEvidencePackages(orgProfileId);
        res.json({ packages, total: packages.length });
      } catch (error) {
        logger.error("Error fetching evidence packages:", error);
        res.status(500).json({ error: "Failed to fetch evidence packages" });
      }
    }),
  );

  // POST /api/auditor/packages - Create new package
  app.post(
    "/api/auditor/packages",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const { name, framework, controlsIncluded, auditPeriodStart, auditPeriodEnd, auditorFirm } =
          req.body;

        if (!name || !framework) {
          return res.status(400).json({ error: "Missing name or framework" });
        }

        const pkg = await storage.createEvidencePackage({
          orgProfileId,
          name,
          framework,
          status: "draft",
          controlsIncluded: controlsIncluded || [],
          auditPeriodStart: auditPeriodStart ? new Date(auditPeriodStart) : new Date(),
          auditPeriodEnd: auditPeriodEnd
            ? new Date(auditPeriodEnd)
            : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          auditorFirm: auditorFirm || null,
          evidenceCount: 0,
          completionPercentage: 0,
        });
        res.status(201).json(pkg);
      } catch (error) {
        logger.error("Error creating evidence package:", error);
        res.status(500).json({ error: "Failed to create evidence package" });
      }
    }),
  );

  // GET /api/auditor/packages/:id - Get package details
  app.get(
    "/api/auditor/packages/:id",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const pkg = await storage.getEvidencePackage(req.params.id);
        if (!pkg || pkg.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Evidence package not found" });
        }
        res.json(pkg);
      } catch (error) {
        logger.error("Error fetching evidence package:", error);
        res.status(500).json({ error: "Failed to fetch evidence package" });
      }
    }),
  );

  // PATCH /api/auditor/packages/:id - Update package
  app.patch(
    "/api/auditor/packages/:id",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const existing = await storage.getEvidencePackage(req.params.id);
        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Evidence package not found" });
        }
        const { id: _id, orgProfileId: _org, createdAt: _ca, ...safeUpdates } = req.body;
        const pkg = await storage.updateEvidencePackage(req.params.id, safeUpdates, orgProfileId);
        if (!pkg) {
          return res.status(404).json({ error: "Evidence package not found" });
        }
        res.json(pkg);
      } catch (error) {
        logger.error("Error updating evidence package:", error);
        res.status(500).json({ error: "Failed to update evidence package" });
      }
    }),
  );

  // DELETE /api/auditor/packages/:id - Delete package
  app.delete(
    "/api/auditor/packages/:id",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const existing = await storage.getEvidencePackage(req.params.id);
        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Evidence package not found" });
        }
        await storage.deleteEvidencePackage(req.params.id, orgProfileId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting evidence package:", error);
        res.status(500).json({ error: "Failed to delete evidence package" });
      }
    }),
  );

  // GET /api/auditor/mappings - Get audit control mappings
  app.get(
    "/api/auditor/mappings",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { framework } = req.query;
        const mappings = await storage.getAuditControlMappings(framework as string);
        res.json({ mappings, total: mappings.length });
      } catch (error) {
        logger.error("Error fetching audit mappings:", error);
        res.status(500).json({ error: "Failed to fetch audit mappings" });
      }
    }),
  );

  // POST /api/auditor/exports - Request export
  app.post(
    "/api/auditor/exports",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const { packageId, format, template } = req.body;

        if (!packageId) {
          return res.status(400).json({ error: "Missing packageId" });
        }

        const pkg = await storage.getEvidencePackage(packageId);
        if (!pkg || pkg.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Evidence package not found" });
        }

        const exportRecord = await storage.createAuditExportRequest({
          orgProfileId,
          packageId,
          format: format || "pdf",
          template: template || null,
          status: "processing",
          estimatedCompletionTime: "2 minutes",
        });

        res.json({
          exportId: exportRecord.id,
          packageId,
          format: format || "pdf",
          status: "processing",
          estimatedCompletionTime: "2 minutes",
        });
      } catch (error) {
        logger.error("Error requesting export:", error);
        res.status(500).json({ error: "Failed to request export" });
      }
    }),
  );

  // GET /api/auditor/exports - List exports
  app.get(
    "/api/auditor/exports",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req as any).user?.orgProfileId || (req as any).user?.orgId || "demo-org";
        const exports = await storage.getAuditExportRequests(orgProfileId);
        res.json({ exports, total: exports.length });
      } catch (error) {
        logger.error("Error fetching audit exports:", error);
        res.status(500).json({ error: "Failed to fetch audit exports" });
      }
    }),
  );

  // ---------------------------------------------------------------------------
  // 5. FRAMEWORK UPDATES APIs
  // ---------------------------------------------------------------------------

  // GET /api/frameworks/updates - List framework updates
  app.get(
    "/api/frameworks/updates",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { status } = req.query;
        const updates = getFrameworkUpdates(status as string);
        res.json({ updates, total: updates.length });
      } catch (error) {
        logger.error("Error fetching framework updates:", error);
        res.status(500).json({ error: "Failed to fetch framework updates" });
      }
    }),
  );

  // GET /api/frameworks/recommendations - Get control recommendations
  app.get(
    "/api/frameworks/recommendations",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.orgId || "demo-org";
        const { status } = req.query;
        const recommendations = getControlRecommendations(orgId, status as string);
        res.json({ recommendations, total: recommendations.length });
      } catch (error) {
        logger.error("Error fetching recommendations:", error);
        res.status(500).json({ error: "Failed to fetch recommendations" });
      }
    }),
  );

  // POST /api/frameworks/recommendations/:id/accept - Accept recommendation
  app.post(
    "/api/frameworks/recommendations/:id/accept",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const success = acceptRecommendation(req.params.id);
        if (!success) {
          return res.status(404).json({ error: "Recommendation not found" });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error accepting recommendation:", error);
        res.status(500).json({ error: "Failed to accept recommendation" });
      }
    }),
  );

  // Register sub-domain route modules
  registerBlockchainDominanceRoutes(app);
  registerComplianceAutomationRoutes(app);
  registerPolicyWorkspaceRoutes(app);
}
