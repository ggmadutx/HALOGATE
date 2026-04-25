import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, sql } from "drizzle-orm";
import { logger } from "../logger";
import { seedMicaModulesData } from "../seeds/micaModulesSeed";
import {
  micaWhitepaperRecords,
  micaReserveAssets,
  micaClientFunds,
  micaMarketAbuseMonitoring,
} from "@shared/schema-mica-modules";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerMicaComplianceModuleRoutes(app: Express): void {
  logger.info("[Routes] Registering MiCA Compliance Module routes");

  // ============================================================================
  // Module 1: Crypto-Asset Whitepaper Governance (MiCA Articles 6-12)
  // ============================================================================

  app.get(
    "/api/mica/whitepapers",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaWhitepaperRecords)
          .where(eq(micaWhitepaperRecords.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA whitepapers", { error });
        res.status(500).json({ error: "Failed to fetch MiCA whitepapers" });
      }
    }),
  );

  app.get(
    "/api/mica/whitepapers/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaWhitepaperRecords)
          .where(eq(micaWhitepaperRecords.orgProfileId, orgProfileId));

        const total = all.length;
        const draft = all.filter((w) => w.status === "draft").length;
        const under_review = all.filter((w) => w.status === "under_review").length;
        const approved = all.filter((w) => w.status === "approved").length;
        const published = all.filter((w) => w.status === "published").length;
        const withdrawn = all.filter((w) => w.status === "withdrawn").length;

        res.json({ total, draft, under_review, approved, published, withdrawn });
      } catch (error) {
        logger.error("Failed to fetch MiCA whitepaper stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA whitepaper stats" });
      }
    }),
  );

  app.post(
    "/api/mica/whitepapers",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaWhitepaperRecords)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA whitepaper record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA whitepaper", { error });
        res.status(500).json({ error: "Failed to create MiCA whitepaper" });
      }
    }),
  );

  app.patch(
    "/api/mica/whitepapers/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(micaWhitepaperRecords)
          .where(eq(micaWhitepaperRecords.id, id));

        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Whitepaper not found" });
        }

        const [updated] = await db
          .update(micaWhitepaperRecords)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(micaWhitepaperRecords.id, id))
          .returning();

        logger.info("MiCA whitepaper updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update MiCA whitepaper", { error });
        res.status(500).json({ error: "Failed to update MiCA whitepaper" });
      }
    }),
  );

  // ============================================================================
  // Module 2: Reserve Asset Management (MiCA Articles 36-37)
  // ============================================================================

  app.get(
    "/api/mica/reserve-assets",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaReserveAssets)
          .where(eq(micaReserveAssets.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA reserve assets", { error });
        res.status(500).json({ error: "Failed to fetch MiCA reserve assets" });
      }
    }),
  );

  app.get(
    "/api/mica/reserve-assets/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaReserveAssets)
          .where(eq(micaReserveAssets.orgProfileId, orgProfileId));

        const total = all.length;
        const compliant = all.filter((a) => a.complianceStatus === "compliant").length;
        const reviewRequired = all.filter((a) => a.complianceStatus === "review_required").length;
        const remediationRequired = all.filter(
          (a) => a.complianceStatus === "remediation_required",
        ).length;
        const segregated = all.filter((a) => a.segregationStatus === "segregated").length;
        const totalValuation = all.reduce(
          (sum, a) => sum + parseFloat(a.valuationAmount || "0"),
          0,
        );

        const byAssetClass: Record<string, number> = {};
        for (const asset of all) {
          byAssetClass[asset.assetClass] = (byAssetClass[asset.assetClass] || 0) + 1;
        }

        res.json({
          total,
          compliant,
          reviewRequired,
          remediationRequired,
          segregated,
          totalValuation,
          byAssetClass,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA reserve asset stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA reserve asset stats" });
      }
    }),
  );

  app.post(
    "/api/mica/reserve-assets",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaReserveAssets)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA reserve asset created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA reserve asset", { error });
        res.status(500).json({ error: "Failed to create MiCA reserve asset" });
      }
    }),
  );

  app.patch(
    "/api/mica/reserve-assets/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(micaReserveAssets)
          .where(eq(micaReserveAssets.id, id));

        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Reserve asset not found" });
        }

        const [updated] = await db
          .update(micaReserveAssets)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(micaReserveAssets.id, id))
          .returning();

        logger.info("MiCA reserve asset updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update MiCA reserve asset", { error });
        res.status(500).json({ error: "Failed to update MiCA reserve asset" });
      }
    }),
  );

  // ============================================================================
  // Module 3: Client Fund Segregation (MiCA Article 70)
  // ============================================================================

  app.get(
    "/api/mica/client-funds",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaClientFunds)
          .where(eq(micaClientFunds.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA client funds", { error });
        res.status(500).json({ error: "Failed to fetch MiCA client funds" });
      }
    }),
  );

  app.get(
    "/api/mica/client-funds/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaClientFunds)
          .where(eq(micaClientFunds.orgProfileId, orgProfileId));

        const total = all.length;
        const verified = all.filter((f) => f.segregationVerified).length;
        const pendingVerification = all.filter((f) => !f.segregationVerified).length;
        const compliant = all.filter((f) => f.complianceStatus === "compliant").length;
        const segregated = all.filter((f) => f.custodialArrangement === "segregated").length;
        const omnibus = all.filter((f) => f.custodialArrangement === "omnibus").length;
        const selfCustody = all.filter((f) => f.custodialArrangement === "self_custody").length;

        const byFundType: Record<string, number> = {};
        for (const fund of all) {
          byFundType[fund.fundType] = (byFundType[fund.fundType] || 0) + 1;
        }

        res.json({
          total,
          verified,
          pendingVerification,
          compliant,
          segregated,
          omnibus,
          selfCustody,
          byFundType,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA client fund stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA client fund stats" });
      }
    }),
  );

  app.post(
    "/api/mica/client-funds",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaClientFunds)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA client fund record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA client fund", { error });
        res.status(500).json({ error: "Failed to create MiCA client fund" });
      }
    }),
  );

  app.patch(
    "/api/mica/client-funds/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(micaClientFunds)
          .where(eq(micaClientFunds.id, id));

        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Client fund record not found" });
        }

        const [updated] = await db
          .update(micaClientFunds)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(micaClientFunds.id, id))
          .returning();

        logger.info("MiCA client fund updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update MiCA client fund", { error });
        res.status(500).json({ error: "Failed to update MiCA client fund" });
      }
    }),
  );

  // ============================================================================
  // Module 4: Market Abuse Monitoring (MiCA Articles 86-92)
  // ============================================================================

  app.get(
    "/api/mica/market-abuse",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaMarketAbuseMonitoring)
          .where(eq(micaMarketAbuseMonitoring.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA market abuse monitoring", { error });
        res.status(500).json({ error: "Failed to fetch MiCA market abuse monitoring" });
      }
    }),
  );

  app.get(
    "/api/mica/market-abuse/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaMarketAbuseMonitoring)
          .where(eq(micaMarketAbuseMonitoring.orgProfileId, orgProfileId));

        const total = all.length;
        const active = all.filter((m) => m.status === "active").length;
        const underReview = all.filter((m) => m.status === "under_review").length;
        const testing = all.filter((m) => m.status === "testing").length;
        const totalAlerts = all.reduce((sum, m) => sum + (m.alertsGenerated || 0), 0);
        const totalInvestigated = all.reduce((sum, m) => sum + (m.alertsInvestigated || 0), 0);
        const totalEscalated = all.reduce((sum, m) => sum + (m.alertsEscalated || 0), 0);
        const reportingToNca = all.filter((m) => m.reportingToNca).length;

        const byMonitoringType: Record<string, number> = {};
        for (const monitor of all) {
          byMonitoringType[monitor.monitoringType] =
            (byMonitoringType[monitor.monitoringType] || 0) + 1;
        }

        res.json({
          total,
          active,
          underReview,
          testing,
          totalAlerts,
          totalInvestigated,
          totalEscalated,
          reportingToNca,
          byMonitoringType,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA market abuse stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA market abuse stats" });
      }
    }),
  );

  app.post(
    "/api/mica/market-abuse",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaMarketAbuseMonitoring)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA market abuse monitor created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA market abuse monitor", { error });
        res.status(500).json({ error: "Failed to create MiCA market abuse monitor" });
      }
    }),
  );

  app.patch(
    "/api/mica/market-abuse/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(micaMarketAbuseMonitoring)
          .where(eq(micaMarketAbuseMonitoring.id, id));

        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Market abuse monitor not found" });
        }

        const [updated] = await db
          .update(micaMarketAbuseMonitoring)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(micaMarketAbuseMonitoring.id, id))
          .returning();

        logger.info("MiCA market abuse monitor updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update MiCA market abuse monitor", { error });
        res.status(500).json({ error: "Failed to update MiCA market abuse monitor" });
      }
    }),
  );

  // ============================================================================
  // Combined MiCA Readiness Stats
  // ============================================================================

  app.get(
    "/api/mica/readiness-stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [whitepapers, reserves, funds, abuse] = await Promise.all([
          db
            .select()
            .from(micaWhitepaperRecords)
            .where(eq(micaWhitepaperRecords.orgProfileId, orgProfileId)),
          db
            .select()
            .from(micaReserveAssets)
            .where(eq(micaReserveAssets.orgProfileId, orgProfileId)),
          db.select().from(micaClientFunds).where(eq(micaClientFunds.orgProfileId, orgProfileId)),
          db
            .select()
            .from(micaMarketAbuseMonitoring)
            .where(eq(micaMarketAbuseMonitoring.orgProfileId, orgProfileId)),
        ]);

        const whitepaperScore =
          whitepapers.length > 0
            ? Math.round(
                (whitepapers.filter((w) => ["approved", "published"].includes(w.status || ""))
                  .length /
                  whitepapers.length) *
                  100,
              )
            : 0;

        const reserveScore =
          reserves.length > 0
            ? Math.round(
                (reserves.filter((r) => r.complianceStatus === "compliant").length /
                  reserves.length) *
                  100,
              )
            : 0;

        const fundScore =
          funds.length > 0
            ? Math.round(
                (funds.filter((f) => f.segregationVerified && f.complianceStatus === "compliant")
                  .length /
                  funds.length) *
                  100,
              )
            : 0;

        const abuseScore =
          abuse.length > 0
            ? Math.round(
                (abuse.filter((a) => a.status === "active" && a.reportingToNca).length /
                  abuse.length) *
                  100,
              )
            : 0;

        const overallScore = Math.round(
          (whitepaperScore + reserveScore + fundScore + abuseScore) / 4,
        );

        res.json({
          overall: overallScore,
          modules: {
            whitepaperGovernance: {
              score: whitepaperScore,
              total: whitepapers.length,
              compliant: whitepapers.filter((w) =>
                ["approved", "published"].includes(w.status || ""),
              ).length,
            },
            reserveAssetManagement: {
              score: reserveScore,
              total: reserves.length,
              compliant: reserves.filter((r) => r.complianceStatus === "compliant").length,
            },
            clientFundSegregation: {
              score: fundScore,
              total: funds.length,
              compliant: funds.filter(
                (f) => f.segregationVerified && f.complianceStatus === "compliant",
              ).length,
            },
            marketAbuseMonitoring: {
              score: abuseScore,
              total: abuse.length,
              compliant: abuse.filter((a) => a.status === "active" && a.reportingToNca).length,
            },
          },
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA readiness stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA readiness stats" });
      }
    }),
  );

  seedMicaModulesData().catch((err) => {
    logger.error("[MiCA Modules] Seed failed:", err);
  });
}
