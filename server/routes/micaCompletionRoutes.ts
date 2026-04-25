import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { seedMicaCompletionData } from "../seeds/micaCompletionSeed";
import {
  micaUtilityTokenRequirements,
  micaAssetReferencedTokenObligations,
  micaEmoneyTokenObligations,
  micaCaspOperatingConditions,
} from "@shared/schema-mica-completion";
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

export function registerMicaCompletionRoutes(app: Express): void {
  logger.info("[Routes] Registering MiCA Completion routes (Utility Token, ART, EMT, CASP)");

  app.get(
    "/api/mica/utility-token-requirements",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaUtilityTokenRequirements)
          .where(eq(micaUtilityTokenRequirements.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA utility token requirements", { error });
        apiError(res, 500, "Failed to fetch MiCA utility token requirements");
      }
    }),
  );

  app.post(
    "/api/mica/utility-token-requirements",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaUtilityTokenRequirements)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA utility token requirement created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA utility token requirement", { error });
        apiError(res, 500, "Failed to create MiCA utility token requirement");
      }
    }),
  );

  app.get(
    "/api/mica/art-obligations",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaAssetReferencedTokenObligations)
          .where(eq(micaAssetReferencedTokenObligations.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA ART obligations", { error });
        apiError(res, 500, "Failed to fetch MiCA ART obligations");
      }
    }),
  );

  app.post(
    "/api/mica/art-obligations",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaAssetReferencedTokenObligations)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA ART obligation created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA ART obligation", { error });
        apiError(res, 500, "Failed to create MiCA ART obligation");
      }
    }),
  );

  app.get(
    "/api/mica/emt-obligations",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaEmoneyTokenObligations)
          .where(eq(micaEmoneyTokenObligations.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA EMT obligations", { error });
        apiError(res, 500, "Failed to fetch MiCA EMT obligations");
      }
    }),
  );

  app.post(
    "/api/mica/emt-obligations",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaEmoneyTokenObligations)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA EMT obligation created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA EMT obligation", { error });
        apiError(res, 500, "Failed to create MiCA EMT obligation");
      }
    }),
  );

  app.get(
    "/api/mica/casp-operating-conditions",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(micaCaspOperatingConditions)
          .where(eq(micaCaspOperatingConditions.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch MiCA CASP operating conditions", { error });
        apiError(res, 500, "Failed to fetch MiCA CASP operating conditions");
      }
    }),
  );

  app.post(
    "/api/mica/casp-operating-conditions",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(micaCaspOperatingConditions)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("MiCA CASP operating condition created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create MiCA CASP operating condition", { error });
        apiError(res, 500, "Failed to create MiCA CASP operating condition");
      }
    }),
  );

  seedMicaCompletionData().catch((err) => {
    logger.error("[MiCA Completion] Seed failed:", err);
  });
}
