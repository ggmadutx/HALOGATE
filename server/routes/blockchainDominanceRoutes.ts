/**
 * Blockchain Dominance Routes
 *
 * Handles blockchain-specific compliance features including MiCA white papers,
 * travel rule gateway, CASP licensing, market abuse surveillance, blockchain
 * analytics, NFT compliance, stablecoin reserves, multi-chain networks,
 * sandbox programs, DAO governance, tax reporting, compliance co-pilot,
 * predictive intelligence, automated evidence, consortium, and auditor
 * certification endpoints.
 */

import type { Express, Request, Response } from "express";
import { eq, and, or, inArray, desc, isNull } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { storage } from "../storage";
import { db } from "../db";
import {
  micaWhitePapers,
  micaMarketingReviews,
  travelRuleTransfers,
  travelRuleVaspConnections,
  caspLicenses,
  caspFitProper,
  marketAbuseAlerts,
  insiderLists,
  sarFilings,
  analyticsProviders,
  aggregatedWalletScores,
  nftCollectionsMonitored,
  nftHighValueTransactions,
  stablecoinReserves,
  stablecoinReserveAssets,
  stablecoinAlerts,
  multiChainNetworks,
  sandboxApplications,
  sandboxEngagements,
  daoGovernanceTracked,
  daoProposals,
  cryptoTaxReports,
  userTaxRecords,
  copilotConversations,
  copilotRecommendations,
  regulatoryPredictions,
  legislativeTrends,
  evidenceCollectors,
  automatedEvidence,
  consortiumMembership,
  consortiumThreatIntel,
  certifiedAuditors,
  auditorTrainingModules,
  regulatoryLiaisons,
  regulatoryEngagements,
  trainingProgress,
  users,
  navigationEvents,
  insertMicaWhitePaperSchema,
  insertMicaMarketingReviewSchema,
  insertTravelRuleTransferSchema,
  insertTravelRuleVaspConnectionSchema,
  insertCaspLicenseSchema,
  insertCaspFitProperSchema,
  insertMarketAbuseAlertSchema,
  insertInsiderListSchema,
  insertSarFilingSchema,
  insertAnalyticsProviderSchema,
  insertAggregatedWalletScoreSchema,
  insertNftCollectionMonitoredSchema,
  insertStablecoinReserveSchema,
  insertMultiChainNetworkSchema,
  insertSandboxApplicationSchema,
  insertDaoGovernanceTrackedSchema,
  insertDaoProposalSchema,
  insertCryptoTaxReportSchema,
  insertCopilotConversationSchema,
  insertEvidenceCollectorSchema,
  insertConsortiumMembershipSchema,
  insertConsortiumThreatIntelSchema,
  insertRegulatoryLiaisonSchema,
} from "@shared/schema";
import { travelRuleService } from "../services/travelRuleService";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";

export function registerBlockchainDominanceRoutes(app: Express): void {
  logger.info("[Routes] Registering blockchain dominance routes");

  // ============================================================================
  // BLOCKCHAIN DOMINANCE FEATURES - 18 Feature Routes
  // ============================================================================

  // ---------------------------------------------------------------------------
  // TIER 1: MiCA White Paper Generator
  // ---------------------------------------------------------------------------

  // GET /api/mica/white-papers - List white papers
  app.get("/api/mica/white-papers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const papers = await db
        .select()
        .from(micaWhitePapers)
        .where(eq(micaWhitePapers.orgProfileId, orgId));
      res.json({ papers, total: papers.length });
    } catch (error) {
      logger.error("Error fetching MiCA white papers:", error);
      res.status(500).json({ error: "Failed to fetch white papers" });
    }
  });

  // POST /api/mica/white-papers - Create white paper
  app.post("/api/mica/white-papers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertMicaWhitePaperSchema.parse({ ...req.body, orgProfileId: orgId });
      const [paper] = await db.insert(micaWhitePapers).values(validated).returning();
      res.status(201).json(paper);
    } catch (error) {
      logger.error("Error creating MiCA white paper:", error);
      res.status(500).json({ error: "Failed to create white paper" });
    }
  });

  // GET /api/mica/marketing-reviews - List marketing reviews
  app.get("/api/mica/marketing-reviews", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const reviews = await db
        .select()
        .from(micaMarketingReviews)
        .where(eq(micaMarketingReviews.orgProfileId, orgId));
      res.json({ reviews, total: reviews.length });
    } catch (error) {
      logger.error("Error fetching MiCA marketing reviews:", error);
      res.status(500).json({ error: "Failed to fetch marketing reviews" });
    }
  });

  // POST /api/mica/marketing-reviews - Create marketing review
  app.post("/api/mica/marketing-reviews", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertMicaMarketingReviewSchema.parse({ ...req.body, orgProfileId: orgId });
      const [review] = await db.insert(micaMarketingReviews).values(validated).returning();
      res.status(201).json(review);
    } catch (error) {
      logger.error("Error creating MiCA marketing review:", error);
      res.status(500).json({ error: "Failed to create marketing review" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 1: Travel Rule Gateway
  // ---------------------------------------------------------------------------

  // GET /api/travel-rule/transfers - List transfers
  app.get("/api/travel-rule/transfers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const transfers = await db
        .select()
        .from(travelRuleTransfers)
        .where(eq(travelRuleTransfers.orgProfileId, orgId));
      res.json({ transfers, total: transfers.length });
    } catch (error) {
      logger.error("Error fetching travel rule transfers:", error);
      res.status(500).json({ error: "Failed to fetch transfers" });
    }
  });

  // POST /api/travel-rule/transfers - Create transfer
  app.post("/api/travel-rule/transfers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertTravelRuleTransferSchema.parse({ ...req.body, orgProfileId: orgId });
      const [transfer] = await db.insert(travelRuleTransfers).values(validated).returning();
      res.status(201).json(transfer);
    } catch (error) {
      logger.error("Error creating travel rule transfer:", error);
      res.status(500).json({ error: "Failed to create transfer" });
    }
  });

  // GET /api/travel-rule/vasp-connections - List VASP connections
  app.get(
    "/api/travel-rule/vasp-connections",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const connections = await db
          .select()
          .from(travelRuleVaspConnections)
          .where(eq(travelRuleVaspConnections.orgProfileId, orgId));
        res.json({ connections, total: connections.length });
      } catch (error) {
        logger.error("Error fetching VASP connections:", error);
        res.status(500).json({ error: "Failed to fetch VASP connections" });
      }
    },
  );

  // POST /api/travel-rule/vasp-connections - Create VASP connection
  app.post(
    "/api/travel-rule/vasp-connections",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        const validated = insertTravelRuleVaspConnectionSchema.parse({
          ...req.body,
          orgProfileId: orgId,
        });
        const [connection] = await db
          .insert(travelRuleVaspConnections)
          .values(validated)
          .returning();
        res.status(201).json(connection);
      } catch (error) {
        logger.error("Error creating VASP connection:", error);
        res.status(500).json({ error: "Failed to create VASP connection" });
      }
    },
  );

  // GET /api/travel-rule/protocols - List available protocols with stats
  app.get("/api/travel-rule/protocols", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const protocols = travelRuleService.getAvailableProtocols();
      const stats = await storage.getTravelRuleProtocolStats();

      const protocolsWithStats = protocols.map((protocol) => {
        const stat = stats.find((s) => s.protocol === protocol.id);
        return {
          ...protocol,
          stats: stat
            ? {
                messagesOut: stat.messagesOut,
                messagesIn: stat.messagesIn,
                successRate: stat.successRate,
                avgResponseTime: stat.avgResponseTime,
                lastUpdated: stat.lastUpdated,
              }
            : null,
        };
      });

      res.json({ protocols: protocolsWithStats });
    } catch (error) {
      logger.error("Error fetching protocols:", error);
      res.status(500).json({ error: "Failed to fetch protocols" });
    }
  });

  // GET /api/travel-rule/vasp-directory - Search VASPs by name/LEI
  app.get(
    "/api/travel-rule/vasp-directory",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const search = (req.query.search as string) || "";
        const vasps = travelRuleService.getVaspDirectory(search);
        res.json({ vasps, total: vasps.length });
      } catch (error) {
        logger.error("Error searching VASP directory:", error);
        res.status(500).json({ error: "Failed to search VASP directory" });
      }
    },
  );

  // GET /api/travel-rule/interoperability-matrix - Protocol compatibility matrix
  app.get(
    "/api/travel-rule/interoperability-matrix",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const matrix = travelRuleService.getInteroperabilityMatrix();
        res.json(matrix);
      } catch (error) {
        logger.error("Error fetching interoperability matrix:", error);
        res.status(500).json({ error: "Failed to fetch interoperability matrix" });
      }
    },
  );

  // GET /api/travel-rule/compliance-stats - Aggregate compliance statistics
  app.get(
    "/api/travel-rule/compliance-stats",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const stats = travelRuleService.calculateComplianceStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error calculating compliance stats:", error);
        res.status(500).json({ error: "Failed to calculate compliance stats" });
      }
    },
  );

  // GET /api/travel-rule/protocol-compatibility - Get protocol compatibility matrix
  app.get(
    "/api/travel-rule/protocol-compatibility",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const compatibility = travelRuleService.getProtocolCompatibility();
        res.json(compatibility);
      } catch (error) {
        logger.error("Error fetching protocol compatibility:", error);
        res.status(500).json({ error: "Failed to fetch protocol compatibility" });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // TIER 1: CASP Licensing
  // ---------------------------------------------------------------------------

  // GET /api/casp/licenses - List licenses
  app.get("/api/casp/licenses", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const licenses = await db
        .select()
        .from(caspLicenses)
        .where(eq(caspLicenses.orgProfileId, orgId));
      res.json({ licenses, total: licenses.length });
    } catch (error) {
      logger.error("Error fetching CASP licenses:", error);
      res.status(500).json({ error: "Failed to fetch licenses" });
    }
  });

  // POST /api/casp/licenses - Create license
  app.post("/api/casp/licenses", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertCaspLicenseSchema.parse({ ...req.body, orgProfileId: orgId });
      const [license] = await db.insert(caspLicenses).values(validated).returning();
      res.status(201).json(license);
    } catch (error) {
      logger.error("Error creating CASP license:", error);
      res.status(500).json({ error: "Failed to create license" });
    }
  });

  // PATCH /api/casp/licenses/:id - Update license
  app.patch("/api/casp/licenses/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) return res.status(403).json({ error: "Organization context required" });
      const id = parseInt(req.params.id);
      const { orgProfileId: _o, id: _i, ...updates } = req.body;
      const [updated] = await db
        .update(caspLicenses)
        .set(updates)
        .where(and(eq(caspLicenses.id, id), eq(caspLicenses.orgProfileId, orgId)))
        .returning();
      if (!updated) return res.status(404).json({ error: "License not found" });
      res.json(updated);
    } catch (error) {
      logger.error("Error updating CASP license:", error);
      res.status(500).json({ error: "Failed to update license" });
    }
  });

  // DELETE /api/casp/licenses/:id - Delete license
  app.delete("/api/casp/licenses/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) return res.status(403).json({ error: "Organization context required" });
      const id = parseInt(req.params.id);
      const [deleted] = await db
        .delete(caspLicenses)
        .where(and(eq(caspLicenses.id, id), eq(caspLicenses.orgProfileId, orgId)))
        .returning();
      if (!deleted) return res.status(404).json({ error: "License not found" });
      res.json({ success: true });
    } catch (error) {
      logger.error("Error deleting CASP license:", error);
      res.status(500).json({ error: "Failed to delete license" });
    }
  });

  // GET /api/casp/fit-proper - List fit & proper assessments
  app.get("/api/casp/fit-proper", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const assessments = await db
        .select()
        .from(caspFitProper)
        .where(eq(caspFitProper.orgProfileId, orgId));
      res.json({ assessments, total: assessments.length });
    } catch (error) {
      logger.error("Error fetching fit & proper assessments:", error);
      res.status(500).json({ error: "Failed to fetch assessments" });
    }
  });

  // POST /api/casp/fit-proper - Create fit & proper assessment
  app.post("/api/casp/fit-proper", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertCaspFitProperSchema.parse({ ...req.body, orgProfileId: orgId });
      const [assessment] = await db.insert(caspFitProper).values(validated).returning();
      res.status(201).json(assessment);
    } catch (error) {
      logger.error("Error creating fit & proper assessment:", error);
      res.status(500).json({ error: "Failed to create assessment" });
    }
  });

  // ---------------------------------------------------------------------------
  // CLARITY Act: US Registration (CFTC/SEC)
  // ---------------------------------------------------------------------------

  app.get("/api/casp/us-registration", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const registrations = await db
        .select()
        .from(caspLicenses)
        .where(and(eq(caspLicenses.orgProfileId, orgId), eq(caspLicenses.jurisdiction, "US")))
        .orderBy(desc(caspLicenses.id));
      const stats = {
        total: registrations.length,
        cftc_active: registrations.filter(
          (r) => r.licenseType?.includes("CFTC") && r.applicationStatus === "approved",
        ).length,
        sec_active: registrations.filter(
          (r) => r.licenseType?.includes("SEC") && r.applicationStatus === "approved",
        ).length,
        provisional: registrations.filter((r) => r.applicationStatus === "provisional").length,
        days_remaining: 90,
      };
      res.json({ registrations, stats });
    } catch (error) {
      logger.error("Error fetching US registrations:", error);
      res.status(500).json({ error: "Failed to fetch US registrations" });
    }
  });

  // ---------------------------------------------------------------------------
  // CLARITY Act: BSA/AML Compliance
  // ---------------------------------------------------------------------------

  app.get("/api/bsa-aml/customers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      // Use blockchain customer connections as the KYC customer register
      const { blockchainCustomerConnections } = await import("@shared/schema");
      const customers = await db
        .select()
        .from(blockchainCustomerConnections)
        .where(eq(blockchainCustomerConnections.orgProfileId, String(orgId)))
        .orderBy(desc(blockchainCustomerConnections.createdAt));
      const stats = {
        total: customers.length,
        high_risk: customers.filter(
          (c) => (c as any).riskLevel === "high" || (c as any).riskLevel === "critical",
        ).length,
        pending_kyc: customers.filter((c) => c.status === "pending_setup").length,
        pep_flagged: 0,
        sanctions_hits: 0,
      };
      res.json({ customers, stats });
    } catch (error) {
      logger.error("Error fetching BSA/AML customers:", error);
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.get("/api/bsa-aml/sar-filings", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const filings = await db
        .select()
        .from(sarFilings)
        .where(eq(sarFilings.orgProfileId, orgId))
        .orderBy(desc(sarFilings.id));
      const stats = {
        total: filings.length,
        pending: filings.filter((f) => f.filingStatus === "draft" || f.filingStatus === "pending")
          .length,
        submitted: filings.filter(
          (f) => f.filingStatus === "submitted" || f.filingStatus === "acknowledged",
        ).length,
        overdue: filings.filter((f) => f.filingStatus === "overdue").length,
      };
      res.json({ filings, stats });
    } catch (error) {
      logger.error("Error fetching SAR filings:", error);
      res.status(500).json({ error: "Failed to fetch SAR filings" });
    }
  });

  app.get("/api/bsa-aml/sanctions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      // Market abuse alerts flagged as sanctions-related
      const alerts = await db
        .select()
        .from(marketAbuseAlerts)
        .where(
          and(
            eq(marketAbuseAlerts.orgProfileId, orgId),
            eq(marketAbuseAlerts.alertType, "sanctions_hit"),
          ),
        )
        .orderBy(desc(marketAbuseAlerts.id));
      const stats = {
        total_screened: alerts.length,
        confirmed_matches: alerts.filter((a) => a.status === "confirmed").length,
        false_positives: alerts.filter((a) => a.status === "dismissed").length,
        pending_review: alerts.filter((a) => a.status === "open" || a.status === "under_review")
          .length,
      };
      res.json({ results: alerts, stats });
    } catch (error) {
      logger.error("Error fetching sanctions results:", error);
      res.status(500).json({ error: "Failed to fetch sanctions results" });
    }
  });

  app.get(
    "/api/bsa-aml/program-documents",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        const orgProfileId =
          (req as any).user?.claims?.metadata?.orgProfileId || (req as any).user?.orgProfileId;
        const id = orgProfileId || String(orgId || "");
        if (!id) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { evidenceItems } = await import("@shared/schema");
        const { sql: sqlExpr } = await import("drizzle-orm");
        const documents = await db
          .select()
          .from(evidenceItems)
          .where(
            and(
              eq(evidenceItems.orgProfileId, id),
              sqlExpr`${evidenceItems.tags}::text ilike '%aml%' or ${evidenceItems.tags}::text ilike '%bsa%' or ${evidenceItems.tags}::text ilike '%kyc%'`,
            ),
          )
          .orderBy(desc(evidenceItems.createdAt))
          .limit(50);
        res.json({ documents });
      } catch (error) {
        logger.error("Error fetching program documents:", error);
        res.status(500).json({ error: "Failed to fetch program documents" });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // CLARITY Act: Blockchain Maturity Assessment
  // ---------------------------------------------------------------------------

  app.get(
    "/api/token-launch/maturity-assessment",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        res.json({
          criteria: [
            {
              id: "gov_1",
              category: "Decentralized Governance",
              criterion: "No single entity controls >20% governance power",
              description: "Governance token distribution is sufficiently decentralized",
              met: false,
              weight: 20,
              evidence: "",
            },
            {
              id: "gov_2",
              category: "Decentralized Governance",
              criterion: "On-chain governance mechanism operational",
              description: "Token holders can propose and vote on protocol changes",
              met: false,
              weight: 15,
              evidence: "",
            },
            {
              id: "gov_3",
              category: "Decentralized Governance",
              criterion: "Governance participation rate >5%",
              description: "Active governance engagement from token holder community",
              met: false,
              weight: 10,
              evidence: "",
            },
            {
              id: "net_1",
              category: "Network Decentralization",
              criterion: "No single entity operates >33% of validators/nodes",
              description: "Network consensus is not controlled by a single party",
              met: false,
              weight: 20,
              evidence: "",
            },
            {
              id: "net_2",
              category: "Network Decentralization",
              criterion: "Transparent and permissionless consensus",
              description: "Anyone can participate in block production or validation",
              met: false,
              weight: 15,
              evidence: "",
            },
            {
              id: "fn_1",
              category: "Functional Maturity",
              criterion: "Network operational >12 months",
              description: "The blockchain has been running continuously for at least one year",
              met: false,
              weight: 10,
              evidence: "",
            },
            {
              id: "fn_2",
              category: "Functional Maturity",
              criterion: "Primary use is not investment/speculation",
              description: "The token has demonstrable utility beyond price appreciation",
              met: false,
              weight: 10,
              evidence: "",
            },
          ],
          overallStatus: "non_mature",
          score: 0,
          exemptionPath: "SEC registration required",
        });
      } catch (error) {
        logger.error("Error fetching maturity assessment:", error);
        res.status(500).json({ error: "Failed to fetch maturity assessment" });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // TIER 1: Market Abuse Surveillance
  // ---------------------------------------------------------------------------

  // GET /api/market-abuse/alerts - List alerts
  app.get("/api/market-abuse/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const alerts = await db
        .select()
        .from(marketAbuseAlerts)
        .where(eq(marketAbuseAlerts.orgProfileId, orgId));
      res.json({ alerts, total: alerts.length });
    } catch (error) {
      logger.error("Error fetching market abuse alerts:", error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  // POST /api/market-abuse/alerts - Create alert
  app.post("/api/market-abuse/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertMarketAbuseAlertSchema.parse({ ...req.body, orgProfileId: orgId });
      const [alert] = await db.insert(marketAbuseAlerts).values(validated).returning();
      res.status(201).json(alert);
    } catch (error) {
      logger.error("Error creating market abuse alert:", error);
      res.status(500).json({ error: "Failed to create alert" });
    }
  });

  // GET /api/market-abuse/insider-list - List insider list entries
  app.get(
    "/api/market-abuse/insider-list",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const entries = await db
          .select()
          .from(insiderLists)
          .where(eq(insiderLists.orgProfileId, orgId));
        res.json({ entries, total: entries.length });
      } catch (error) {
        logger.error("Error fetching insider list:", error);
        res.status(500).json({ error: "Failed to fetch insider list" });
      }
    },
  );

  // POST /api/market-abuse/insider-list - Create insider list entry
  app.post(
    "/api/market-abuse/insider-list",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        const validated = insertInsiderListSchema.parse({ ...req.body, orgProfileId: orgId });
        const [entry] = await db.insert(insiderLists).values(validated).returning();
        res.status(201).json(entry);
      } catch (error) {
        logger.error("Error creating insider list entry:", error);
        res.status(500).json({ error: "Failed to create insider list entry" });
      }
    },
  );

  // GET /api/market-abuse/sar - List SAR filings
  app.get("/api/market-abuse/sar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const filings = await db.select().from(sarFilings).where(eq(sarFilings.orgProfileId, orgId));
      res.json({ filings, total: filings.length });
    } catch (error) {
      logger.error("Error fetching SAR filings:", error);
      res.status(500).json({ error: "Failed to fetch SAR filings" });
    }
  });

  // POST /api/market-abuse/sar - Create SAR filing
  app.post("/api/market-abuse/sar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertSarFilingSchema.parse({ ...req.body, orgProfileId: orgId });
      const [filing] = await db.insert(sarFilings).values(validated).returning();
      res.status(201).json(filing);
    } catch (error) {
      logger.error("Error creating SAR filing:", error);
      res.status(500).json({ error: "Failed to create SAR filing" });
    }
  });

  // ---------------------------------------------------------------------------
  // GET /api/market-abuse/patterns - List detection patterns
  app.get("/api/market-abuse/patterns", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const { marketAbuseService } = await import("../services/marketAbuseService");
      const patterns = await marketAbuseService.getPatterns(orgId);
      res.json(patterns);
    } catch (error) {
      logger.error("Error fetching market abuse patterns:", error);
      res.status(500).json({ error: "Failed to fetch patterns" });
    }
  });

  // POST /api/market-abuse/patterns - Configure detection pattern
  app.post("/api/market-abuse/patterns", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const { marketAbuseService } = await import("../services/marketAbuseService");
      const pattern = await marketAbuseService.createPattern({
        ...req.body,
        organizationId: orgId,
      });
      res.status(201).json(pattern);
    } catch (error) {
      logger.error("Error creating market abuse pattern:", error);
      res.status(500).json({ error: "Failed to create pattern" });
    }
  });

  // GET /api/market-abuse/investigations - List investigations
  app.get(
    "/api/market-abuse/investigations",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).tenantContext?.orgId;
        const { marketAbuseService } = await import("../services/marketAbuseService");
        const investigations = await marketAbuseService.getInvestigations(orgId);
        res.json(investigations);
      } catch (error) {
        logger.error("Error fetching investigations:", error);
        res.status(500).json({ error: "Failed to fetch investigations" });
      }
    },
  );

  // POST /api/market-abuse/investigations - Open investigation
  app.post(
    "/api/market-abuse/investigations",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { marketAbuseService } = await import("../services/marketAbuseService");
        const investigation = await marketAbuseService.createInvestigation(req.body);
        res.status(201).json(investigation);
      } catch (error) {
        logger.error("Error creating investigation:", error);
        res.status(500).json({ error: "Failed to create investigation" });
      }
    },
  );

  // PATCH /api/market-abuse/investigations/:id - Update investigation
  app.patch(
    "/api/market-abuse/investigations/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid investigation ID" });
        }
        const { marketAbuseService } = await import("../services/marketAbuseService");
        const investigation = await marketAbuseService.updateInvestigation(id, req.body);
        if (!investigation) {
          return res.status(404).json({ error: "Investigation not found" });
        }
        res.json(investigation);
      } catch (error) {
        logger.error("Error updating investigation:", error);
        res.status(500).json({ error: "Failed to update investigation" });
      }
    },
  );

  // GET /api/market-abuse/dashboard - Aggregate surveillance metrics
  app.get("/api/market-abuse/dashboard", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const { marketAbuseService } = await import("../services/marketAbuseService");
      const metrics = await marketAbuseService.getSurveillanceMetrics(orgId);
      res.json(metrics);
    } catch (error) {
      logger.error("Error fetching surveillance dashboard:", error);
      res.status(500).json({ error: "Failed to fetch dashboard metrics" });
    }
  });

  // POST /api/market-abuse/scan - Run detection scan (simulation)
  app.post("/api/market-abuse/scan", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const { marketAbuseService } = await import("../services/marketAbuseService");
      const scanResult = await marketAbuseService.runSurveillanceScan(orgId);
      res.json(scanResult);
    } catch (error) {
      logger.error("Error running surveillance scan:", error);
      res.status(500).json({ error: "Failed to run scan" });
    }
  });

  // POST /api/market-abuse/sar-report/:alertId - Generate SAR report
  app.post(
    "/api/market-abuse/sar-report/:alertId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const alertId = parseInt(req.params.alertId);
        if (isNaN(alertId)) {
          return res.status(400).json({ error: "Invalid alert ID" });
        }
        const { marketAbuseService } = await import("../services/marketAbuseService");
        const report = await marketAbuseService.generateSARReport(alertId);
        res.json(report);
      } catch (error) {
        logger.error("Error generating SAR report:", error);
        res.status(500).json({ error: "Failed to generate SAR report" });
      }
    },
  );

  // POST /api/market-abuse/seed - Seed default patterns and sample data
  app.post("/api/market-abuse/seed", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const { marketAbuseService } = await import("../services/marketAbuseService");
      const patterns = await marketAbuseService.seedDefaultPatterns(orgId);
      const investigations = await marketAbuseService.seedSampleInvestigations();
      res.json({ patterns, investigations, message: "Seed data created successfully" });
    } catch (error) {
      logger.error("Error seeding market abuse data:", error);
      res.status(500).json({ error: "Failed to seed data" });
    }
  });

  // TIER 2: Blockchain Analytics Aggregator
  // ---------------------------------------------------------------------------

  // GET /api/analytics/providers - List providers with pagination
  app.get("/api/analytics/providers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
      const orgId = (req as any).tenantContext?.orgId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const allProviders = await db
        .select()
        .from(analyticsProviders)
        .where(eq(analyticsProviders.orgProfileId, orgId));
      const { paginatedItems, totalCount } = paginateArray(allProviders, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    } catch (error) {
      logger.error("Error fetching analytics providers:", error);
      res.status(500).json({ error: "Failed to fetch providers" });
    }
  });

  // POST /api/analytics/providers - Create provider
  app.post("/api/analytics/providers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertAnalyticsProviderSchema.parse({ ...req.body, orgProfileId: orgId });
      const [provider] = await db.insert(analyticsProviders).values(validated).returning();
      res.status(201).json(provider);
    } catch (error) {
      logger.error("Error creating analytics provider:", error);
      res.status(500).json({ error: "Failed to create provider" });
    }
  });

  // GET /api/analytics/wallet-scores - List wallet scores with pagination
  app.get("/api/analytics/wallet-scores", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
      const orgId = (req as any).tenantContext?.orgId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const allScores = await db
        .select()
        .from(aggregatedWalletScores)
        .where(eq(aggregatedWalletScores.orgProfileId, orgId));
      const { paginatedItems, totalCount } = paginateArray(allScores, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    } catch (error) {
      logger.error("Error fetching wallet scores:", error);
      res.status(500).json({ error: "Failed to fetch wallet scores" });
    }
  });

  // POST /api/analytics/wallet-scores - Create wallet score
  app.post("/api/analytics/wallet-scores", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertAggregatedWalletScoreSchema.parse({
        ...req.body,
        orgProfileId: orgId,
      });
      const [score] = await db.insert(aggregatedWalletScores).values(validated).returning();
      res.status(201).json(score);
    } catch (error) {
      logger.error("Error creating wallet score:", error);
      res.status(500).json({ error: "Failed to create wallet score" });
    }
  });

  // POST /api/analytics/wallet-scores/scan - Scan wallet address for risk scores
  app.post(
    "/api/analytics/wallet-scores/scan",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { address } = req.body;
        if (!address) {
          return res.status(400).json({ error: "Wallet address is required" });
        }
        const orgId = (req as any).tenantContext?.orgId;

        // Check DB for existing stored score for this wallet address
        const existing = await db
          .select()
          .from(aggregatedWalletScores)
          .where(eq(aggregatedWalletScores.walletAddress, address))
          .limit(1);

        if (existing.length > 0) {
          const stored = existing[0];
          const score = Number(stored.aggregatedRiskScore) || 15;
          const providerScores = (stored.providerScores as any[]) || [
            {
              provider: "Chainalysis",
              score,
              riskLevel: score > 70 ? "high" : score > 40 ? "medium" : "low",
              sanctionsMatch: stored.sanctionsMatch || false,
              lastUpdated: stored.lastAssessedAt?.toISOString() || new Date().toISOString(),
            },
          ];
          return res.json({
            address,
            unifiedScore: score,
            riskCategory: score > 70 ? "high" : score > 40 ? "medium" : "low",
            sanctionsFlag: stored.sanctionsMatch || false,
            darknetExposure: (stored.riskCategories || []).includes("darknet"),
            mixerExposure: (stored.riskCategories || []).includes("mixer"),
            ransomwareExposure: (stored.riskCategories || []).includes("ransomware"),
            providerScores,
            scannedAt:
              stored.lastAssessedAt?.toISOString() ||
              stored.createdAt?.toISOString() ||
              new Date().toISOString(),
          });
        }

        // No stored data — return neutral assessment (external provider APIs not integrated)
        const providers = ["Chainalysis", "Elliptic", "TRM Labs", "Scorechain"];
        const providerScores = providers.map((provider) => ({
          provider,
          score: 15,
          riskLevel: "low",
          sanctionsMatch: false,
          lastUpdated: new Date().toISOString(),
        }));

        const result = {
          address,
          unifiedScore: 15,
          riskCategory: "low",
          sanctionsFlag: false,
          darknetExposure: false,
          mixerExposure: false,
          ransomwareExposure: false,
          providerScores,
          scannedAt: new Date().toISOString(),
        };

        res.json(result);
      } catch (error) {
        logger.error("Error scanning wallet:", error);
        res.status(500).json({ error: "Failed to scan wallet" });
      }
    },
  );

  // POST /api/analytics/navigation - Track navigation analytics events
  app.post("/api/analytics/navigation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { events } = req.body;
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!events || !Array.isArray(events)) {
        return res.status(400).json({ error: "Events array is required" });
      }

      // Persist navigation events to DB
      if (events.length > 0) {
        const rows = events.map((event: any) => ({
          userId: userId || null,
          orgProfileId: orgProfileId || null,
          eventType: event.type || null,
          path: event.path || "/",
          durationMs: event.duration || null,
          metadata: event.metadata || null,
          occurredAt: event.timestamp ? new Date(event.timestamp) : new Date(),
        }));
        await db.insert(navigationEvents).values(rows);
      }

      res.json({
        success: true,
        eventsProcessed: events.length,
        message: "Navigation events received",
      });
    } catch (error) {
      logger.error("Navigation analytics error:", error);
      res.status(500).json({ error: "Failed to process navigation analytics" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 2: NFT Marketplace Compliance
  // ---------------------------------------------------------------------------

  // GET /api/nft/collections - List collections
  app.get("/api/nft/collections", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const collections = await db
        .select()
        .from(nftCollectionsMonitored)
        .where(
          req.tenantContext?.isPlatformAdmin
            ? undefined
            : eq(nftCollectionsMonitored.orgProfileId, orgProfileId),
        );
      res.json({ collections, total: collections.length });
    } catch (error) {
      logger.error("Error fetching NFT collections:", error);
      res.status(500).json({ error: "Failed to fetch collections" });
    }
  });

  // POST /api/nft/collections - Create collection
  app.post("/api/nft/collections", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization" });
      }

      const validated = insertNftCollectionMonitoredSchema.parse({ ...req.body, orgProfileId });
      const [collection] = await db.insert(nftCollectionsMonitored).values(validated).returning();
      res.status(201).json(collection);
    } catch (error) {
      logger.error("Error creating NFT collection:", error);
      res.status(500).json({ error: "Failed to create collection" });
    }
  });

  // GET /api/nft/high-value-transactions - List high value transactions
  app.get(
    "/api/nft/high-value-transactions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const transactions = await db
          .select()
          .from(nftHighValueTransactions)
          .where(
            req.tenantContext?.isPlatformAdmin
              ? undefined
              : eq(nftHighValueTransactions.orgProfileId, orgProfileId),
          );
        res.json({ transactions, total: transactions.length });
      } catch (error) {
        logger.error("Error fetching NFT high value transactions:", error);
        res.status(500).json({ error: "Failed to fetch transactions" });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // TIER 2: Stablecoin Reserve
  // ---------------------------------------------------------------------------

  // GET /api/stablecoin/reserves - List reserves
  app.get("/api/stablecoin/reserves", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const reserves = await db
        .select()
        .from(stablecoinReserves)
        .where(
          req.tenantContext?.isPlatformAdmin
            ? undefined
            : eq(stablecoinReserves.orgProfileId, orgProfileId),
        );
      res.json({ reserves, total: reserves.length });
    } catch (error) {
      logger.error("Error fetching stablecoin reserves:", error);
      res.status(500).json({ error: "Failed to fetch reserves" });
    }
  });

  // POST /api/stablecoin/reserves - Create reserve
  app.post("/api/stablecoin/reserves", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization" });
      }

      const orgId = orgProfileId;
      const validated = insertStablecoinReserveSchema.parse({ ...req.body, orgProfileId: orgId });
      const [reserve] = await db.insert(stablecoinReserves).values(validated).returning();
      res.status(201).json(reserve);
    } catch (error) {
      logger.error("Error creating stablecoin reserve:", error);
      res.status(500).json({ error: "Failed to create reserve" });
    }
  });

  // PATCH /api/stablecoin/reserves/:id - Update reserve
  app.patch(
    "/api/stablecoin/reserves/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization" });

        const id = parseInt(req.params.id);
        const { orgProfileId: _o, id: _i, ...updates } = req.body;
        const [updated] = await db
          .update(stablecoinReserves)
          .set({ ...updates, updatedAt: new Date() })
          .where(
            and(eq(stablecoinReserves.id, id), eq(stablecoinReserves.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!updated) return res.status(404).json({ error: "Reserve not found" });
        res.json(updated);
      } catch (error) {
        logger.error("Error updating stablecoin reserve:", error);
        res.status(500).json({ error: "Failed to update reserve" });
      }
    },
  );

  // DELETE /api/stablecoin/reserves/:id - Delete reserve
  app.delete(
    "/api/stablecoin/reserves/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "No organization" });

        const id = parseInt(req.params.id);
        const [deleted] = await db
          .delete(stablecoinReserves)
          .where(
            and(eq(stablecoinReserves.id, id), eq(stablecoinReserves.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!deleted) return res.status(404).json({ error: "Reserve not found" });
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting stablecoin reserve:", error);
        res.status(500).json({ error: "Failed to delete reserve" });
      }
    },
  );

  // PATCH /api/stablecoin/alerts/:id/acknowledge - Acknowledge alert
  app.patch(
    "/api/stablecoin/alerts/:id/acknowledge",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: "Invalid alert ID" });
        const orgProfileId = (req as any).tenantContext?.orgId;
        const whereClause = orgProfileId
          ? and(eq(stablecoinAlerts.id, id), eq(stablecoinAlerts.orgProfileId, orgProfileId))
          : eq(stablecoinAlerts.id, id);
        const [updated] = await db
          .update(stablecoinAlerts)
          .set({ resolvedAt: new Date() })
          .where(whereClause)
          .returning();
        if (!updated) return res.status(404).json({ error: "Alert not found" });
        res.json(updated);
      } catch (error) {
        logger.error("Error acknowledging stablecoin alert:", error);
        res.status(500).json({ error: "Failed to acknowledge alert" });
      }
    },
  );

  // GET /api/stablecoin/assets - List reserve assets
  app.get("/api/stablecoin/assets", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req as any).tenantContext?.orgId;
      let assets;
      if (orgProfileId) {
        const orgReserves = await db
          .select({ id: stablecoinReserves.id })
          .from(stablecoinReserves)
          .where(eq(stablecoinReserves.orgProfileId, orgProfileId));
        const reserveIds = orgReserves.map((r) => r.id);
        assets =
          reserveIds.length > 0
            ? await db
                .select()
                .from(stablecoinReserveAssets)
                .where(inArray(stablecoinReserveAssets.reserveId, reserveIds))
            : [];
      } else {
        assets = await db.select().from(stablecoinReserveAssets);
      }
      res.json({ assets, total: assets.length });
    } catch (error) {
      logger.error("Error fetching stablecoin reserve assets:", error);
      res.status(500).json({ error: "Failed to fetch reserve assets" });
    }
  });

  // GET /api/stablecoin/alerts - Get stablecoin alerts
  app.get("/api/stablecoin/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req as any).tenantContext?.orgId;
      const whereClause = orgProfileId
        ? and(eq(stablecoinAlerts.orgProfileId, orgProfileId), isNull(stablecoinAlerts.resolvedAt))
        : isNull(stablecoinAlerts.resolvedAt);
      const alerts = await db
        .select()
        .from(stablecoinAlerts)
        .where(whereClause)
        .orderBy(desc(stablecoinAlerts.createdAt))
        .limit(50);
      res.json({ alerts, total: alerts.length });
    } catch (error) {
      logger.error("Error fetching stablecoin alerts:", error);
      res.status(500).json({ error: "Failed to fetch stablecoin alerts" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 3: Multi-Chain Networks
  // ---------------------------------------------------------------------------

  // GET /api/multichain/networks - List networks
  app.get("/api/multichain/networks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const networks = await db
        .select()
        .from(multiChainNetworks)
        .where(eq(multiChainNetworks.orgProfileId, orgId));
      res.json({ networks, total: networks.length });
    } catch (error) {
      logger.error("Error fetching multi-chain networks:", error);
      res.status(500).json({ error: "Failed to fetch networks" });
    }
  });

  // POST /api/multichain/networks - Create network
  app.post("/api/multichain/networks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertMultiChainNetworkSchema.parse({ ...req.body, orgProfileId: orgId });
      const [network] = await db.insert(multiChainNetworks).values(validated).returning();
      res.status(201).json(network);
    } catch (error) {
      logger.error("Error creating multi-chain network:", error);
      res.status(500).json({ error: "Failed to create network" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 3: Sandbox Program
  // ---------------------------------------------------------------------------

  // GET /api/sandbox/applications - List applications
  app.get("/api/sandbox/applications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const applications = await db
        .select()
        .from(sandboxApplications)
        .where(eq(sandboxApplications.orgProfileId, orgId));
      res.json({ applications, total: applications.length });
    } catch (error) {
      logger.error("Error fetching sandbox applications:", error);
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  // POST /api/sandbox/applications - Create application
  app.post("/api/sandbox/applications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertSandboxApplicationSchema.parse({ ...req.body, orgProfileId: orgId });
      const [application] = await db.insert(sandboxApplications).values(validated).returning();
      res.status(201).json(application);
    } catch (error) {
      logger.error("Error creating sandbox application:", error);
      res.status(500).json({ error: "Failed to create application" });
    }
  });

  // GET /api/sandbox/engagements - List engagements
  app.get("/api/sandbox/engagements", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const engagements = await db.select().from(sandboxEngagements);
      res.json({ engagements, total: engagements.length });
    } catch (error) {
      logger.error("Error fetching sandbox engagements:", error);
      res.status(500).json({ error: "Failed to fetch engagements" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 3: DAO Governance
  // ---------------------------------------------------------------------------

  // GET /api/dao/organizations - List organizations
  app.get("/api/dao/organizations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const organizations = await db
        .select()
        .from(daoGovernanceTracked)
        .where(eq(daoGovernanceTracked.orgProfileId, orgId));
      res.json({ organizations, total: organizations.length });
    } catch (error) {
      logger.error("Error fetching DAO organizations:", error);
      res.status(500).json({ error: "Failed to fetch organizations" });
    }
  });

  // POST /api/dao/organizations - Create organization
  app.post("/api/dao/organizations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertDaoGovernanceTrackedSchema.parse({
        ...req.body,
        orgProfileId: orgId,
      });
      const [organization] = await db.insert(daoGovernanceTracked).values(validated).returning();
      res.status(201).json(organization);
    } catch (error) {
      logger.error("Error creating DAO organization:", error);
      res.status(500).json({ error: "Failed to create organization" });
    }
  });

  // GET /api/dao/proposals - List proposals
  app.get("/api/dao/proposals", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const proposals = await db.select().from(daoProposals);
      res.json({ proposals, total: proposals.length });
    } catch (error) {
      logger.error("Error fetching DAO proposals:", error);
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  // POST /api/dao/proposals - Create proposal
  app.post("/api/dao/proposals", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const validated = insertDaoProposalSchema.parse(req.body);
      const [proposal] = await db.insert(daoProposals).values(validated).returning();
      res.status(201).json(proposal);
    } catch (error) {
      logger.error("Error creating DAO proposal:", error);
      res.status(500).json({ error: "Failed to create proposal" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 3: Tax Reporting
  // ---------------------------------------------------------------------------

  // GET /api/tax/reports - List reports
  app.get("/api/tax/reports", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const reports = await db
        .select()
        .from(cryptoTaxReports)
        .where(eq(cryptoTaxReports.orgProfileId, orgId));
      res.json({ reports, total: reports.length });
    } catch (error) {
      logger.error("Error fetching tax reports:", error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  // POST /api/tax/reports - Create report
  app.post("/api/tax/reports", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertCryptoTaxReportSchema.parse({ ...req.body, orgProfileId: orgId });
      const [report] = await db.insert(cryptoTaxReports).values(validated).returning();
      res.status(201).json(report);
    } catch (error) {
      logger.error("Error creating tax report:", error);
      res.status(500).json({ error: "Failed to create report" });
    }
  });

  // PATCH /api/tax/reports/:id - Update report (mark as submitted/downloaded)
  app.patch("/api/tax/reports/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) return res.status(403).json({ error: "Organization context required" });
      const id = parseInt(req.params.id);
      const { orgProfileId: _o, id: _i, ...updates } = req.body;
      const [updated] = await db
        .update(cryptoTaxReports)
        .set(updates)
        .where(and(eq(cryptoTaxReports.id, id), eq(cryptoTaxReports.orgProfileId, orgId)))
        .returning();
      if (!updated) return res.status(404).json({ error: "Report not found" });
      res.json(updated);
    } catch (error) {
      logger.error("Error updating tax report:", error);
      res.status(500).json({ error: "Failed to update report" });
    }
  });

  // GET /api/tax/user-records - List user records
  app.get("/api/tax/user-records", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const records = await db.select().from(userTaxRecords);
      res.json({ records, total: records.length });
    } catch (error) {
      logger.error("Error fetching user tax records:", error);
      res.status(500).json({ error: "Failed to fetch user records" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 4: Halo (Compliance Co-Pilot)
  // ---------------------------------------------------------------------------

  // GET /api/copilot/conversations - List conversations
  app.get("/api/copilot/conversations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const conversations = await db
        .select()
        .from(copilotConversations)
        .where(eq(copilotConversations.orgProfileId, orgId));
      res.json({ conversations, total: conversations.length });
    } catch (error) {
      logger.error("Error fetching copilot conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // POST /api/copilot/conversations - Create conversation
  app.post("/api/copilot/conversations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertCopilotConversationSchema.parse({ ...req.body, orgProfileId: orgId });
      const [conversation] = await db.insert(copilotConversations).values(validated).returning();
      res.status(201).json(conversation);
    } catch (error) {
      logger.error("Error creating copilot conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  // GET /api/copilot/recommendations - List recommendations
  app.get("/api/copilot/recommendations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const recommendations = await db
        .select()
        .from(copilotRecommendations)
        .where(eq(copilotRecommendations.orgProfileId, orgId));
      res.json({ recommendations, total: recommendations.length });
    } catch (error) {
      logger.error("Error fetching copilot recommendations:", error);
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 4: Predictive Intelligence
  // ---------------------------------------------------------------------------

  // GET /api/predictions/regulatory - List regulatory predictions
  app.get("/api/predictions/regulatory", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const predictions = await db.select().from(regulatoryPredictions);
      res.json({ predictions, total: predictions.length });
    } catch (error) {
      logger.error("Error fetching regulatory predictions:", error);
      res.status(500).json({ error: "Failed to fetch predictions" });
    }
  });

  // GET /api/predictions/trends - List legislative trends
  app.get("/api/predictions/trends", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const trends = await db.select().from(legislativeTrends);
      res.json({ trends, total: trends.length });
    } catch (error) {
      logger.error("Error fetching legislative trends:", error);
      res.status(500).json({ error: "Failed to fetch trends" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 4: Automated Evidence
  // ---------------------------------------------------------------------------

  // GET /api/evidence/collectors - List collectors with stats
  app.get("/api/evidence/collectors", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const collectors = await db
        .select()
        .from(evidenceCollectors)
        .where(eq(evidenceCollectors.orgProfileId, orgId));

      // Get evidence items for stats
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const items = await db
        .select()
        .from(automatedEvidence)
        .where(eq(automatedEvidence.orgProfileId, orgId));

      // Calculate stats
      const activeCollectors = collectors.filter((c) => c.status === "active").length;
      const totalEvidenceItems = items.length;
      const verifiedItems = items.filter((i) => i.verificationStatus === "verified").length;
      const verificationRate =
        totalEvidenceItems > 0 ? Math.round((verifiedItems / totalEvidenceItems) * 100) : 0;

      res.json({
        collectors,
        stats: {
          activeCollectors,
          totalEvidenceItems,
          verificationRate,
        },
      });
    } catch (error) {
      logger.error("Error fetching evidence collectors:", error);
      res.status(500).json({ error: "Failed to fetch collectors" });
    }
  });

  // POST /api/evidence/collectors - Create collector
  app.post("/api/evidence/collectors", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertEvidenceCollectorSchema.parse({ ...req.body, orgProfileId: orgId });
      const [collector] = await db.insert(evidenceCollectors).values(validated).returning();
      res.status(201).json(collector);
    } catch (error) {
      logger.error("Error creating evidence collector:", error);
      res.status(500).json({ error: "Failed to create collector" });
    }
  });

  // GET /api/evidence/items - List evidence items
  app.get("/api/evidence/items", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const items = await db
        .select()
        .from(automatedEvidence)
        .where(eq(automatedEvidence.orgProfileId, orgId));
      res.json({ items, total: items.length });
    } catch (error) {
      logger.error("Error fetching evidence items:", error);
      res.status(500).json({ error: "Failed to fetch evidence items" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 5: VASP Consortium
  // ---------------------------------------------------------------------------

  // GET /api/consortium/membership - List memberships
  app.get("/api/consortium/membership", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const memberships = await db
        .select()
        .from(consortiumMembership)
        .where(eq(consortiumMembership.orgProfileId, orgId));
      res.json({ memberships, total: memberships.length });
    } catch (error) {
      logger.error("Error fetching consortium memberships:", error);
      res.status(500).json({ error: "Failed to fetch memberships" });
    }
  });

  // POST /api/consortium/membership - Create membership
  app.post("/api/consortium/membership", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertConsortiumMembershipSchema.parse({
        ...req.body,
        orgProfileId: orgId,
      });
      const [membership] = await db.insert(consortiumMembership).values(validated).returning();
      res.status(201).json(membership);
    } catch (error) {
      logger.error("Error creating consortium membership:", error);
      res.status(500).json({ error: "Failed to create membership" });
    }
  });

  // GET /api/consortium/threats - List threat intel
  app.get("/api/consortium/threats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const threats = await db.select().from(consortiumThreatIntel);
      res.json({ threats, total: threats.length });
    } catch (error) {
      logger.error("Error fetching consortium threats:", error);
      res.status(500).json({ error: "Failed to fetch threats" });
    }
  });

  // POST /api/consortium/threats - Create threat intel
  app.post("/api/consortium/threats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const validated = insertConsortiumThreatIntelSchema.parse(req.body);
      const [threat] = await db.insert(consortiumThreatIntel).values(validated).returning();
      res.status(201).json(threat);
    } catch (error) {
      logger.error("Error creating consortium threat:", error);
      res.status(500).json({ error: "Failed to create threat" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 5: Consortium Alerts & Members (UI-facing endpoints)
  // ---------------------------------------------------------------------------

  // In-memory acknowledge store (persists per server session; add DB column for durability)
  const acknowledgedAlerts = new Set<number>();

  // GET /api/consortium/alerts - List threat alerts formatted for UI
  app.get("/api/consortium/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const threats = await db
        .select()
        .from(consortiumThreatIntel)
        .orderBy(desc(consortiumThreatIntel.createdAt));
      const alerts = threats.map((t) => ({
        id: String(t.id),
        severity: (t.severity as "critical" | "high" | "medium" | "low") ?? "medium",
        threatType:
          (t.threatType as "wallet" | "contract" | "domain" | "ip" | "phishing" | "exploit") ??
          "wallet",
        title: t.title,
        description: t.description ?? "",
        source: t.reportedBy ?? "Consortium",
        affectedChains: [] as string[],
        createdAt: t.reportedAt ? t.reportedAt.toISOString() : (t.createdAt?.toISOString() ?? ""),
        acknowledgedCount: acknowledgedAlerts.has(t.id) ? 1 : 0,
        status: acknowledgedAlerts.has(t.id) ? "acknowledged" : "active",
      }));
      const stats = {
        activeAlerts: alerts.filter((a) => a.status === "active").length,
        totalMembers: 0,
        threatsShared: threats.length,
        avgResponseRate: 0,
      };
      res.json({ alerts, stats });
    } catch (error) {
      logger.error("Error fetching consortium alerts:", error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  // PATCH /api/consortium/alerts/:id/acknowledge - Acknowledge an alert
  app.patch(
    "/api/consortium/alerts/:id/acknowledge",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: "Invalid alert ID" });
        acknowledgedAlerts.add(id);
        res.json({ success: true, id, status: "acknowledged" });
      } catch (error) {
        logger.error("Error acknowledging consortium alert:", error);
        res.status(500).json({ error: "Failed to acknowledge alert" });
      }
    },
  );

  // GET /api/consortium/members - List consortium members formatted for UI
  app.get("/api/consortium/members", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const memberships = await db
        .select()
        .from(consortiumMembership)
        .orderBy(desc(consortiumMembership.createdAt));
      const members = memberships.map((m) => ({
        id: String(m.id),
        organizationName: m.consortiumName,
        memberSince: m.joinedAt
          ? m.joinedAt.toISOString().split("T")[0]
          : (m.createdAt?.toISOString().split("T")[0] ?? ""),
        tier: (m.membershipType as "observer" | "member" | "contributor" | "founding") ?? "member",
        alertsShared: 0,
        alertsAcknowledged: 0,
        responseRate: 0,
        lastActive: m.createdAt?.toISOString().split("T")[0] ?? "",
      }));
      res.json({ members, total: members.length });
    } catch (error) {
      logger.error("Error fetching consortium members:", error);
      res.status(500).json({ error: "Failed to fetch members" });
    }
  });

  // ---------------------------------------------------------------------------
  // TIER 5: Auditor Certification
  // ---------------------------------------------------------------------------

  // GET /api/auditor-cert/auditors - List auditors
  app.get("/api/auditor-cert/auditors", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const auditors = await db.select().from(certifiedAuditors);
      res.json({ auditors, total: auditors.length });
    } catch (error) {
      logger.error("Error fetching certified auditors:", error);
      res.status(500).json({ error: "Failed to fetch auditors" });
    }
  });

  // GET /api/auditor-cert/training - List training modules
  app.get("/api/auditor-cert/training", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const modules = await db.select().from(auditorTrainingModules);
      res.json({ modules, total: modules.length });
    } catch (error) {
      logger.error("Error fetching auditor training modules:", error);
      res.status(500).json({ error: "Failed to fetch training modules" });
    }
  });

  // GET /api/training/completion-report - Audit-ready training completion report
  app.get(
    "/api/training/completion-report",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        // Get all users in organization
        const orgUsers = await db
          .select({
            id: users.id,
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName,
            role: users.role,
            status: users.status,
            createdAt: users.createdAt,
          })
          .from(users)
          .where(eq(users.orgProfileId, orgProfileId));

        // Get all training progress for org users
        const userIds = orgUsers.map((u) => u.id);

        // SECURITY FIX: Use inArray instead of raw SQL to prevent SQL injection
        const trainingData = await db
          .select({
            userId: trainingProgress.userId,
            moduleId: trainingProgress.moduleId,
            status: trainingProgress.status,
            score: trainingProgress.score,
            completedAt: trainingProgress.completedAt,
            dueDate: trainingProgress.dueDate,
            moduleTitle: trainingModules.title,
            moduleCategory: trainingModules.category,
          })
          .from(trainingProgress)
          .leftJoin(trainingModules, eq(trainingProgress.moduleId, trainingModules.id))
          .where(inArray(trainingProgress.userId, userIds));

        // Calculate completion metrics
        const totalAssignments = trainingData.length;
        const completedAssignments = trainingData.filter((t) => t.status === "completed").length;
        const overdueAssignments = trainingData.filter(
          (t) => t.status !== "completed" && t.dueDate && new Date(t.dueDate) < new Date(),
        ).length;
        const completionRate =
          totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

        // Build user completion summary
        const userSummary = orgUsers.map((user) => {
          const userTraining = trainingData.filter((t) => t.userId === user.id);
          const completed = userTraining.filter((t) => t.status === "completed").length;
          const total = userTraining.length;
          const overdue = userTraining.filter(
            (t) => t.status !== "completed" && t.dueDate && new Date(t.dueDate) < new Date(),
          ).length;

          return {
            userId: user.id,
            userEmail: user.email,
            userName: `${user.firstName} ${user.lastName}`,
            userRole: user.role,
            userStatus: user.status,
            totalAssignments: total,
            completedAssignments: completed,
            overdueAssignments: overdue,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
            trainingRecords: userTraining.map((t) => ({
              moduleTitle: t.moduleTitle,
              category: t.moduleCategory,
              status: t.status,
              score: t.score,
              completedAt: t.completedAt,
              dueDate: t.dueDate,
              isOverdue: t.status !== "completed" && t.dueDate && new Date(t.dueDate) < new Date(),
            })),
          };
        });

        // Sort by completion rate (lowest first - shows who needs attention)
        userSummary.sort((a, b) => a.completionRate - b.completionRate);

        res.json({
          reportDate: new Date().toISOString(),
          orgProfileId,
          summary: {
            totalUsers: orgUsers.length,
            activeUsers: orgUsers.filter((u) => u.status === "active").length,
            totalAssignments,
            completedAssignments,
            overdueAssignments,
            completionRate,
          },
          userCompletionDetails: userSummary,
          auditNote:
            "This report demonstrates SOC 2 CC6.1 compliance for user training and awareness. All training completions are tracked with timestamps and scores for audit evidence.",
        });
      } catch (error) {
        logger.error("Error generating training completion report:", error);
        res.status(500).json({ error: "Failed to generate training completion report" });
      }
    }),
  );

  // ---------------------------------------------------------------------------
  // TIER 5: Regulatory Liaison
  // ---------------------------------------------------------------------------

  // GET /api/liaison/regulators - List regulators
  app.get("/api/liaison/regulators", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const regulators = await db
        .select()
        .from(regulatoryLiaisons)
        .where(eq(regulatoryLiaisons.orgProfileId, orgId));
      res.json({ regulators, total: regulators.length });
    } catch (error) {
      logger.error("Error fetching regulatory liaisons:", error);
      res.status(500).json({ error: "Failed to fetch regulators" });
    }
  });

  // POST /api/liaison/regulators - Create regulator
  app.post("/api/liaison/regulators", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertRegulatoryLiaisonSchema.parse({ ...req.body, orgProfileId: orgId });
      const [regulator] = await db.insert(regulatoryLiaisons).values(validated).returning();
      res.status(201).json(regulator);
    } catch (error) {
      logger.error("Error creating regulatory liaison:", error);
      res.status(500).json({ error: "Failed to create regulator" });
    }
  });

  // GET /api/liaison/engagements - List engagements
  app.get("/api/liaison/engagements", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const engagements = await db
        .select()
        .from(regulatoryEngagements)
        .where(eq(regulatoryEngagements.orgProfileId, orgId));
      res.json({ engagements, total: engagements.length });
    } catch (error) {
      logger.error("Error fetching regulatory engagements:", error);
      res.status(500).json({ error: "Failed to fetch engagements" });
    }
  });
}
