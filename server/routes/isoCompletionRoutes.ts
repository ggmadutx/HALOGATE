import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { seedIsoCompletionData } from "../seeds/isoCompletionSeed";
import {
  isoSecurityObjectives,
  isoCommunicationRecords,
  isoContinualImprovement,
} from "@shared/schema-iso-completion";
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

export function registerIsoCompletionRoutes(app: Express): void {
  logger.info("[Routes] Registering ISO Completion routes");

  app.get(
    "/api/iso/security-objectives",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(isoSecurityObjectives)
          .where(eq(isoSecurityObjectives.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ISO security objectives", { error });
        res.status(500).json({ error: "Failed to fetch ISO security objectives" });
      }
    }),
  );

  app.get(
    "/api/iso/security-objectives/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(isoSecurityObjectives)
          .where(eq(isoSecurityObjectives.orgProfileId, orgProfileId));

        const total = all.length;
        const planned = all.filter((o) => o.status === "planned").length;
        const inProgress = all.filter((o) => o.status === "in_progress").length;
        const achieved = all.filter((o) => o.status === "achieved").length;
        const notMet = all.filter((o) => o.status === "not_met").length;
        const avgProgress =
          total > 0
            ? Math.round(all.reduce((sum, o) => sum + (o.currentProgress || 0), 0) / total)
            : 0;

        res.json({ total, planned, inProgress, achieved, notMet, avgProgress });
      } catch (error) {
        logger.error("Failed to fetch ISO security objectives stats", { error });
        res.status(500).json({ error: "Failed to fetch ISO security objectives stats" });
      }
    }),
  );

  app.get(
    "/api/iso/security-objectives/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [result] = await db
          .select()
          .from(isoSecurityObjectives)
          .where(eq(isoSecurityObjectives.id, id));
        if (!result || result.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Security objective not found" });
        }
        res.json(result);
      } catch (error) {
        logger.error("Failed to fetch ISO security objective", { error });
        res.status(500).json({ error: "Failed to fetch ISO security objective" });
      }
    }),
  );

  app.post(
    "/api/iso/security-objectives",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(isoSecurityObjectives)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ISO security objective created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ISO security objective", { error });
        res.status(500).json({ error: "Failed to create ISO security objective" });
      }
    }),
  );

  app.patch(
    "/api/iso/security-objectives/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [updated] = await db
          .update(isoSecurityObjectives)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(isoSecurityObjectives.id, id))
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "Security objective not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update ISO security objective", { error });
        res.status(500).json({ error: "Failed to update ISO security objective" });
      }
    }),
  );

  app.get(
    "/api/iso/communication-records",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(isoCommunicationRecords)
          .where(eq(isoCommunicationRecords.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ISO communication records", { error });
        res.status(500).json({ error: "Failed to fetch ISO communication records" });
      }
    }),
  );

  app.get(
    "/api/iso/communication-records/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(isoCommunicationRecords)
          .where(eq(isoCommunicationRecords.orgProfileId, orgProfileId));

        const total = all.length;
        const active = all.filter((c) => c.status === "active").length;
        const planned = all.filter((c) => c.status === "planned").length;
        const suspended = all.filter((c) => c.status === "suspended").length;

        const byType: Record<string, number> = {};
        for (const c of all) {
          if (c.communicationType) {
            byType[c.communicationType] = (byType[c.communicationType] || 0) + 1;
          }
        }

        const byChannel: Record<string, number> = {};
        for (const c of all) {
          if (c.channel) {
            byChannel[c.channel] = (byChannel[c.channel] || 0) + 1;
          }
        }

        res.json({ total, active, planned, suspended, byType, byChannel });
      } catch (error) {
        logger.error("Failed to fetch ISO communication records stats", { error });
        res.status(500).json({ error: "Failed to fetch ISO communication records stats" });
      }
    }),
  );

  app.get(
    "/api/iso/communication-records/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [result] = await db
          .select()
          .from(isoCommunicationRecords)
          .where(eq(isoCommunicationRecords.id, id));
        if (!result || result.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Communication record not found" });
        }
        res.json(result);
      } catch (error) {
        logger.error("Failed to fetch ISO communication record", { error });
        res.status(500).json({ error: "Failed to fetch ISO communication record" });
      }
    }),
  );

  app.post(
    "/api/iso/communication-records",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(isoCommunicationRecords)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ISO communication record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ISO communication record", { error });
        res.status(500).json({ error: "Failed to create ISO communication record" });
      }
    }),
  );

  app.patch(
    "/api/iso/communication-records/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [updated] = await db
          .update(isoCommunicationRecords)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(isoCommunicationRecords.id, id))
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "Communication record not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update ISO communication record", { error });
        res.status(500).json({ error: "Failed to update ISO communication record" });
      }
    }),
  );

  app.get(
    "/api/iso/continual-improvement",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(isoContinualImprovement)
          .where(eq(isoContinualImprovement.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ISO continual improvement records", { error });
        res.status(500).json({ error: "Failed to fetch ISO continual improvement records" });
      }
    }),
  );

  app.get(
    "/api/iso/continual-improvement/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(isoContinualImprovement)
          .where(eq(isoContinualImprovement.orgProfileId, orgProfileId));

        const total = all.length;
        const identified = all.filter((i) => i.status === "identified").length;
        const planned = all.filter((i) => i.status === "planned").length;
        const inProgress = all.filter((i) => i.status === "in_progress").length;
        const implemented = all.filter((i) => i.status === "implemented").length;
        const verified = all.filter((i) => i.status === "verified").length;
        const closed = all.filter((i) => i.status === "closed").length;
        const effectivenessVerifiedCount = all.filter((i) => i.effectivenessVerified).length;

        const bySource: Record<string, number> = {};
        for (const i of all) {
          if (i.sourceType) {
            bySource[i.sourceType] = (bySource[i.sourceType] || 0) + 1;
          }
        }

        const byPriority: Record<string, number> = {};
        for (const i of all) {
          if (i.priority) {
            byPriority[i.priority] = (byPriority[i.priority] || 0) + 1;
          }
        }

        res.json({
          total,
          identified,
          planned,
          inProgress,
          implemented,
          verified,
          closed,
          effectivenessVerifiedCount,
          bySource,
          byPriority,
        });
      } catch (error) {
        logger.error("Failed to fetch ISO continual improvement stats", { error });
        res.status(500).json({ error: "Failed to fetch ISO continual improvement stats" });
      }
    }),
  );

  app.get(
    "/api/iso/continual-improvement/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [result] = await db
          .select()
          .from(isoContinualImprovement)
          .where(eq(isoContinualImprovement.id, id));
        if (!result || result.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Continual improvement record not found" });
        }
        res.json(result);
      } catch (error) {
        logger.error("Failed to fetch ISO continual improvement record", { error });
        res.status(500).json({ error: "Failed to fetch ISO continual improvement record" });
      }
    }),
  );

  app.post(
    "/api/iso/continual-improvement",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(isoContinualImprovement)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ISO continual improvement record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ISO continual improvement record", { error });
        res.status(500).json({ error: "Failed to create ISO continual improvement record" });
      }
    }),
  );

  app.patch(
    "/api/iso/continual-improvement/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        const [updated] = await db
          .update(isoContinualImprovement)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(isoContinualImprovement.id, id))
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "Continual improvement record not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update ISO continual improvement record", { error });
        res.status(500).json({ error: "Failed to update ISO continual improvement record" });
      }
    }),
  );

  app.post(
    "/api/iso/completion/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedIsoCompletionData(orgProfileId);
        res.json({ message: "ISO completion data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed ISO completion data", { error });
        res.status(500).json({ error: "Failed to seed ISO completion data" });
      }
    }),
  );

  app.get(
    "/api/iso/completion/readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [objectives, communications, improvements] = await Promise.all([
          db
            .select()
            .from(isoSecurityObjectives)
            .where(eq(isoSecurityObjectives.orgProfileId, orgProfileId)),
          db
            .select()
            .from(isoCommunicationRecords)
            .where(eq(isoCommunicationRecords.orgProfileId, orgProfileId)),
          db
            .select()
            .from(isoContinualImprovement)
            .where(eq(isoContinualImprovement.orgProfileId, orgProfileId)),
        ]);

        const objectivesScore =
          objectives.length > 0
            ? Math.round(
                (objectives.filter((o) => o.status === "achieved").length / objectives.length) *
                  100,
              )
            : 0;

        const communicationsScore =
          communications.length > 0
            ? Math.round(
                (communications.filter((c) => c.status === "active").length /
                  communications.length) *
                  100,
              )
            : 0;

        const improvementsScore =
          improvements.length > 0
            ? Math.round(
                (improvements.filter((i) =>
                  ["implemented", "verified", "closed"].includes(i.status || ""),
                ).length /
                  improvements.length) *
                  100,
              )
            : 0;

        const overallScore = Math.round(
          (objectivesScore + communicationsScore + improvementsScore) / 3,
        );

        res.json({
          overall: overallScore,
          modules: {
            securityObjectives: {
              score: objectivesScore,
              total: objectives.length,
              achieved: objectives.filter((o) => o.status === "achieved").length,
            },
            communicationRecords: {
              score: communicationsScore,
              total: communications.length,
              active: communications.filter((c) => c.status === "active").length,
            },
            continualImprovement: {
              score: improvementsScore,
              total: improvements.length,
              completedOrVerified: improvements.filter((i) =>
                ["implemented", "verified", "closed"].includes(i.status || ""),
              ).length,
            },
          },
        });
      } catch (error) {
        logger.error("Failed to fetch ISO completion readiness", { error });
        res.status(500).json({ error: "Failed to fetch ISO completion readiness" });
      }
    }),
  );

  seedIsoCompletionData("1").catch((err) => {
    logger.error("[ISO Completion] Seed failed:", err);
  });
}
