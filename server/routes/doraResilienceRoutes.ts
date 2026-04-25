import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";
import { seedDoraResilienceData } from "../seeds/doraResilienceSeed";
import {
  doraResilienceTestingProgram,
  doraThirdPartyExitStrategies,
} from "@shared/schema-dora-resilience";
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

export function registerDoraResilienceModuleRoutes(app: Express): void {
  logger.info("[Routes] Registering DORA Resilience & Exit Strategy routes");

  app.get(
    "/api/dora/resilience-program",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraResilienceTestingProgram)
          .where(eq(doraResilienceTestingProgram.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch DORA resilience testing programs", { error });
        res.status(500).json({ error: "Failed to fetch DORA resilience testing programs" });
      }
    }),
  );

  app.get(
    "/api/dora/resilience-program/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          res.status(400).json({ error: "Invalid ID" });
          return;
        }
        const results = await db
          .select()
          .from(doraResilienceTestingProgram)
          .where(
            and(
              eq(doraResilienceTestingProgram.id, id),
              eq(doraResilienceTestingProgram.orgProfileId, orgProfileId),
            ),
          );
        if (results.length === 0) {
          res.status(404).json({ error: "Not found" });
          return;
        }
        res.json(results[0]);
      } catch (error) {
        logger.error("Failed to fetch DORA resilience testing program", { error });
        res.status(500).json({ error: "Failed to fetch DORA resilience testing program" });
      }
    }),
  );

  app.post(
    "/api/dora/resilience-program",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraResilienceTestingProgram)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA resilience testing program created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create DORA resilience testing program", { error });
        res.status(500).json({ error: "Failed to create DORA resilience testing program" });
      }
    }),
  );

  app.patch(
    "/api/dora/resilience-program/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          res.status(400).json({ error: "Invalid ID" });
          return;
        }
        const [updated] = await db
          .update(doraResilienceTestingProgram)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(doraResilienceTestingProgram.id, id),
              eq(doraResilienceTestingProgram.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) {
          res.status(404).json({ error: "Not found" });
          return;
        }
        logger.info("DORA resilience testing program updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update DORA resilience testing program", { error });
        res.status(500).json({ error: "Failed to update DORA resilience testing program" });
      }
    }),
  );

  app.get(
    "/api/dora/exit-strategies",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraThirdPartyExitStrategies)
          .where(eq(doraThirdPartyExitStrategies.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch DORA exit strategies", { error });
        res.status(500).json({ error: "Failed to fetch DORA exit strategies" });
      }
    }),
  );

  app.get(
    "/api/dora/exit-strategies/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          res.status(400).json({ error: "Invalid ID" });
          return;
        }
        const results = await db
          .select()
          .from(doraThirdPartyExitStrategies)
          .where(
            and(
              eq(doraThirdPartyExitStrategies.id, id),
              eq(doraThirdPartyExitStrategies.orgProfileId, orgProfileId),
            ),
          );
        if (results.length === 0) {
          res.status(404).json({ error: "Not found" });
          return;
        }
        res.json(results[0]);
      } catch (error) {
        logger.error("Failed to fetch DORA exit strategy", { error });
        res.status(500).json({ error: "Failed to fetch DORA exit strategy" });
      }
    }),
  );

  app.post(
    "/api/dora/exit-strategies",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraThirdPartyExitStrategies)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA exit strategy created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create DORA exit strategy", { error });
        res.status(500).json({ error: "Failed to create DORA exit strategy" });
      }
    }),
  );

  app.patch(
    "/api/dora/exit-strategies/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          res.status(400).json({ error: "Invalid ID" });
          return;
        }
        const [updated] = await db
          .update(doraThirdPartyExitStrategies)
          .set({ ...req.body, updatedAt: new Date() })
          .where(
            and(
              eq(doraThirdPartyExitStrategies.id, id),
              eq(doraThirdPartyExitStrategies.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) {
          res.status(404).json({ error: "Not found" });
          return;
        }
        logger.info("DORA exit strategy updated", { id, orgProfileId });
        res.json(updated);
      } catch (error) {
        logger.error("Failed to update DORA exit strategy", { error });
        res.status(500).json({ error: "Failed to update DORA exit strategy" });
      }
    }),
  );

  app.post(
    "/api/dora/resilience/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedDoraResilienceData(orgProfileId);
        res.json({ success: true, message: "DORA resilience data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed DORA resilience data", { error });
        res.status(500).json({ error: "Failed to seed DORA resilience data" });
      }
    }),
  );
}
