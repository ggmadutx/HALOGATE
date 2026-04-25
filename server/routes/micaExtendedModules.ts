import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { seedMicaExtendedModulesData } from "../seeds/micaExtendedModulesSeed";
import {
  micaConsumerProtection,
  micaFinancialPromotions,
  micaRegistrationRequirements,
} from "@shared/schema-mica-extended";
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

export function registerMicaExtendedModuleRoutes(app: Express): void {
  logger.info("[Routes] Registering MiCA Extended Module routes");

  // ============================================================================
  // Module 5: Consumer Protection Requirements (MiCA Articles 66-73)
  // ============================================================================

  app.get(
    "/api/mica/consumer-protection",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaConsumerProtection)
          .where(eq(micaConsumerProtection.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA consumer protection records", { error });
        res.status(500).json({ error: "Failed to fetch MiCA consumer protection records" });
      }
    }),
  );

  app.get(
    "/api/mica/consumer-protection/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaConsumerProtection)
          .where(eq(micaConsumerProtection.orgProfileId, orgProfileId));

        const total = all.length;
        const draft = all.filter((r) => r.status === "draft").length;
        const implemented = all.filter((r) => r.status === "implemented").length;
        const under_review = all.filter((r) => r.status === "under_review").length;
        const compliant = all.filter((r) => r.status === "compliant").length;
        const non_compliant = all.filter((r) => r.status === "non_compliant").length;

        const byProtectionType: Record<string, number> = {};
        for (const record of all) {
          const key = record.protectionType || "unknown";
          byProtectionType[key] = (byProtectionType[key] || 0) + 1;
        }

        res.json({
          total,
          draft,
          implemented,
          under_review,
          compliant,
          non_compliant,
          byProtectionType,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA consumer protection stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA consumer protection stats" });
      }
    }),
  );

  app.post(
    "/api/mica/consumer-protection",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaConsumerProtection)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA consumer protection record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA consumer protection record", { error });
        res.status(500).json({ error: "Failed to create MiCA consumer protection record" });
      }
    }),
  );

  // ============================================================================
  // Module 6: Financial Promotions & Marketing (MiCA Articles 53-58)
  // ============================================================================

  app.get(
    "/api/mica/financial-promotions",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaFinancialPromotions)
          .where(eq(micaFinancialPromotions.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA financial promotions", { error });
        res.status(500).json({ error: "Failed to fetch MiCA financial promotions" });
      }
    }),
  );

  app.get(
    "/api/mica/financial-promotions/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaFinancialPromotions)
          .where(eq(micaFinancialPromotions.orgProfileId, orgProfileId));

        const total = all.length;
        const pending_review = all.filter((p) => p.status === "pending_review").length;
        const approved = all.filter((p) => p.status === "approved").length;
        const rejected = all.filter((p) => p.status === "rejected").length;
        const published = all.filter((p) => p.status === "published").length;
        const withdrawn = all.filter((p) => p.status === "withdrawn").length;
        const withRiskWarnings = all.filter((p) => p.riskWarningsIncluded).length;
        const withDisclosures = all.filter((p) => p.regulatoryDisclosures).length;

        const byPromotionType: Record<string, number> = {};
        for (const promo of all) {
          const key = promo.promotionType || "unknown";
          byPromotionType[key] = (byPromotionType[key] || 0) + 1;
        }

        res.json({
          total,
          pending_review,
          approved,
          rejected,
          published,
          withdrawn,
          withRiskWarnings,
          withDisclosures,
          byPromotionType,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA financial promotions stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA financial promotions stats" });
      }
    }),
  );

  app.post(
    "/api/mica/financial-promotions",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaFinancialPromotions)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA financial promotion created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA financial promotion", { error });
        res.status(500).json({ error: "Failed to create MiCA financial promotion" });
      }
    }),
  );

  // ============================================================================
  // Module 7: CASP Registration Requirements (MiCA Articles 59-65)
  // ============================================================================

  app.get(
    "/api/mica/registration",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaRegistrationRequirements)
          .where(eq(micaRegistrationRequirements.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA registration requirements", { error });
        res.status(500).json({ error: "Failed to fetch MiCA registration requirements" });
      }
    }),
  );

  app.get(
    "/api/mica/registration/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaRegistrationRequirements)
          .where(eq(micaRegistrationRequirements.orgProfileId, orgProfileId));

        const total = all.length;
        const not_started = all.filter((r) => r.status === "not_started").length;
        const in_progress = all.filter((r) => r.status === "in_progress").length;
        const implemented = all.filter((r) => r.status === "implemented").length;
        const verified = all.filter((r) => r.status === "verified").length;
        const non_compliant = all.filter((r) => r.status === "non_compliant").length;

        const byRequirementType: Record<string, number> = {};
        for (const req of all) {
          const key = req.requirementType || "unknown";
          byRequirementType[key] = (byRequirementType[key] || 0) + 1;
        }

        res.json({
          total,
          not_started,
          in_progress,
          implemented,
          verified,
          non_compliant,
          byRequirementType,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA registration requirement stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA registration requirement stats" });
      }
    }),
  );

  app.post(
    "/api/mica/registration",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaRegistrationRequirements)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA registration requirement created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA registration requirement", { error });
        res.status(500).json({ error: "Failed to create MiCA registration requirement" });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint
  // ============================================================================

  app.post(
    "/api/mica/extended/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedMicaExtendedModulesData(orgProfileId);
        res.json({ success: true, message: "MiCA extended modules data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed MiCA extended modules data", { error });
        res.status(500).json({ error: "Failed to seed MiCA extended modules data" });
      }
    }),
  );

  // ============================================================================
  // Combined MiCA Extended Readiness Stats
  // ============================================================================

  app.get(
    "/api/mica/extended/readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [protection, promotions, registration] = await Promise.all([
          db
            .select()
            .from(micaConsumerProtection)
            .where(eq(micaConsumerProtection.orgProfileId, orgProfileId)),
          db
            .select()
            .from(micaFinancialPromotions)
            .where(eq(micaFinancialPromotions.orgProfileId, orgProfileId)),
          db
            .select()
            .from(micaRegistrationRequirements)
            .where(eq(micaRegistrationRequirements.orgProfileId, orgProfileId)),
        ]);

        const protectionScore =
          protection.length > 0
            ? Math.round(
                (protection.filter((r) => ["compliant", "implemented"].includes(r.status || ""))
                  .length /
                  protection.length) *
                  100,
              )
            : 0;

        const promotionsScore =
          promotions.length > 0
            ? Math.round(
                (promotions.filter((p) => ["approved", "published"].includes(p.status || ""))
                  .length /
                  promotions.length) *
                  100,
              )
            : 0;

        const registrationScore =
          registration.length > 0
            ? Math.round(
                (registration.filter((r) => ["implemented", "verified"].includes(r.status || ""))
                  .length /
                  registration.length) *
                  100,
              )
            : 0;

        const overallScore = Math.round(
          (protectionScore + promotionsScore + registrationScore) / 3,
        );

        res.json({
          overall: overallScore,
          modules: {
            consumerProtection: {
              score: protectionScore,
              total: protection.length,
              compliant: protection.filter((r) =>
                ["compliant", "implemented"].includes(r.status || ""),
              ).length,
            },
            financialPromotions: {
              score: promotionsScore,
              total: promotions.length,
              compliant: promotions.filter((p) =>
                ["approved", "published"].includes(p.status || ""),
              ).length,
            },
            registrationRequirements: {
              score: registrationScore,
              total: registration.length,
              compliant: registration.filter((r) =>
                ["implemented", "verified"].includes(r.status || ""),
              ).length,
            },
          },
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA extended readiness stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA extended readiness stats" });
      }
    }),
  );
}
