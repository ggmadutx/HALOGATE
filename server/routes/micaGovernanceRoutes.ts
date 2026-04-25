import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, sql } from "drizzle-orm";
import { logger } from "../logger";
import { seedMicaGovernanceData } from "../seeds/micaGovernanceSeed";
import { micaComplaintsHandling, micaGovernanceContinuity } from "@shared/schema-mica-governance";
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

export function registerMicaGovernanceRoutes(app: Express): void {
  logger.info("[Routes] Registering MiCA Governance & Complaints routes");

  app.get(
    "/api/mica/complaints-handling",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaComplaintsHandling)
          .where(eq(micaComplaintsHandling.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA complaints handling", { error });
        res.status(500).json({ error: "Failed to fetch MiCA complaints handling" });
      }
    }),
  );

  app.get(
    "/api/mica/complaints-handling/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaComplaintsHandling)
          .where(eq(micaComplaintsHandling.orgProfileId, orgProfileId));

        const total = all.length;
        const active = all.filter((c) => c.status === "active").length;
        const draft = all.filter((c) => c.status === "draft").length;
        const underReview = all.filter((c) => c.status === "under_review").length;
        const archived = all.filter((c) => c.status === "archived").length;
        const totalComplaints = all.reduce((sum, c) => sum + (c.totalComplaintsReceived || 0), 0);
        const totalResolved = all.reduce((sum, c) => sum + (c.resolvedWithinTimeline || 0), 0);
        const totalPending = all.reduce((sum, c) => sum + (c.pendingComplaints || 0), 0);
        const resolutionRate =
          totalComplaints > 0 ? Math.round((totalResolved / totalComplaints) * 100) : 0;

        res.json({
          total,
          active,
          draft,
          underReview,
          archived,
          totalComplaints,
          totalResolved,
          totalPending,
          resolutionRate,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA complaints handling stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA complaints handling stats" });
      }
    }),
  );

  app.get(
    "/api/mica/complaints-handling/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [result] = await db
          .select()
          .from(micaComplaintsHandling)
          .where(eq(micaComplaintsHandling.id, id));
        if (!result || result.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Complaints handling record not found" });
        }
        res.json(result);
      } catch (error) {
        logger.error("Failed to fetch MiCA complaints handling record", { error });
        res.status(500).json({ error: "Failed to fetch MiCA complaints handling record" });
      }
    }),
  );

  app.post(
    "/api/mica/complaints-handling",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaComplaintsHandling)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA complaints handling record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA complaints handling record", { error });
        res.status(500).json({ error: "Failed to create MiCA complaints handling record" });
      }
    }),
  );

  app.patch(
    "/api/mica/complaints-handling/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(micaComplaintsHandling)
          .where(eq(micaComplaintsHandling.id, id));
        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Complaints handling record not found" });
        }
        const [updated] = await db
          .update(micaComplaintsHandling)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(micaComplaintsHandling.id, id))
          .returning();
        logger.info("MiCA complaints handling updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update MiCA complaints handling record", { error });
        res.status(500).json({ error: "Failed to update MiCA complaints handling record" });
      }
    }),
  );

  app.get(
    "/api/mica/governance-continuity",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaGovernanceContinuity)
          .where(eq(micaGovernanceContinuity.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA governance continuity", { error });
        res.status(500).json({ error: "Failed to fetch MiCA governance continuity" });
      }
    }),
  );

  app.get(
    "/api/mica/governance-continuity/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(micaGovernanceContinuity)
          .where(eq(micaGovernanceContinuity.orgProfileId, orgProfileId));

        const total = all.length;
        const implemented = all.filter((g) => g.implementationStatus === "implemented").length;
        const verified = all.filter((g) => g.implementationStatus === "verified").length;
        const inProgress = all.filter((g) => g.implementationStatus === "in_progress").length;
        const notStarted = all.filter((g) => g.implementationStatus === "not_started").length;
        const nonCompliant = all.filter((g) => g.implementationStatus === "non_compliant").length;
        const avgScore =
          total > 0
            ? Math.round(all.reduce((sum, g) => sum + (g.complianceScore || 0), 0) / total)
            : 0;

        const byCategory: Record<string, number> = {};
        for (const item of all) {
          const cat = item.category || "uncategorized";
          byCategory[cat] = (byCategory[cat] || 0) + 1;
        }

        res.json({
          total,
          implemented,
          verified,
          inProgress,
          notStarted,
          nonCompliant,
          avgScore,
          byCategory,
        });
      } catch (error) {
        logger.error("Failed to fetch MiCA governance continuity stats", { error });
        res.status(500).json({ error: "Failed to fetch MiCA governance continuity stats" });
      }
    }),
  );

  app.get(
    "/api/mica/governance-continuity/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [result] = await db
          .select()
          .from(micaGovernanceContinuity)
          .where(eq(micaGovernanceContinuity.id, id));
        if (!result || result.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Governance continuity record not found" });
        }
        res.json(result);
      } catch (error) {
        logger.error("Failed to fetch MiCA governance continuity record", { error });
        res.status(500).json({ error: "Failed to fetch MiCA governance continuity record" });
      }
    }),
  );

  app.post(
    "/api/mica/governance-continuity",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaGovernanceContinuity)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA governance continuity record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA governance continuity record", { error });
        res.status(500).json({ error: "Failed to create MiCA governance continuity record" });
      }
    }),
  );

  app.patch(
    "/api/mica/governance-continuity/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [existing] = await db
          .select()
          .from(micaGovernanceContinuity)
          .where(eq(micaGovernanceContinuity.id, id));
        if (!existing || existing.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Governance continuity record not found" });
        }
        const [updated] = await db
          .update(micaGovernanceContinuity)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(micaGovernanceContinuity.id, id))
          .returning();
        logger.info("MiCA governance continuity updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update MiCA governance continuity record", { error });
        res.status(500).json({ error: "Failed to update MiCA governance continuity record" });
      }
    }),
  );

  seedMicaGovernanceData().catch((err) => {
    logger.error("[MiCA Governance] Seed failed:", err);
  });
}
