import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { seedDoraCompletionData } from "../seeds/doraCompletionSeed";
import {
  doraIctRiskManagement,
  doraIncidentManagement,
  doraOversightRequirements,
  doraInformationSharing,
} from "@shared/schema-dora-completion";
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

export function registerDoraCompletionRoutes(app: Express): void {
  logger.info(
    "[Routes] Registering DORA Completion routes (ICT Risk, Incident, Oversight, Info Sharing)",
  );

  app.get(
    "/api/dora/ict-risk-management",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraIctRiskManagement)
          .where(eq(doraIctRiskManagement.orgProfileId, orgProfileId));
        apiSuccess(res, results);
      } catch (error) {
        logger.error("Failed to fetch DORA ICT risk management records", { error });
        apiError(res, 500, "Failed to fetch DORA ICT risk management records");
      }
    }),
  );

  app.post(
    "/api/dora/ict-risk-management",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraIctRiskManagement)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA ICT risk management record created", { id: created.id, orgProfileId });
        apiSuccess(res, created, 201);
      } catch (error) {
        logger.error("Failed to create DORA ICT risk management record", { error });
        apiError(res, 500, "Failed to create DORA ICT risk management record");
      }
    }),
  );

  app.get(
    "/api/dora/incident-management",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraIncidentManagement)
          .where(eq(doraIncidentManagement.orgProfileId, orgProfileId));
        apiSuccess(res, results);
      } catch (error) {
        logger.error("Failed to fetch DORA incident management records", { error });
        apiError(res, 500, "Failed to fetch DORA incident management records");
      }
    }),
  );

  app.post(
    "/api/dora/incident-management",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraIncidentManagement)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA incident management record created", { id: created.id, orgProfileId });
        apiSuccess(res, created, 201);
      } catch (error) {
        logger.error("Failed to create DORA incident management record", { error });
        apiError(res, 500, "Failed to create DORA incident management record");
      }
    }),
  );

  app.get(
    "/api/dora/oversight-requirements",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraOversightRequirements)
          .where(eq(doraOversightRequirements.orgProfileId, orgProfileId));
        apiSuccess(res, results);
      } catch (error) {
        logger.error("Failed to fetch DORA oversight requirements", { error });
        apiError(res, 500, "Failed to fetch DORA oversight requirements");
      }
    }),
  );

  app.post(
    "/api/dora/oversight-requirements",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraOversightRequirements)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA oversight requirement created", { id: created.id, orgProfileId });
        apiSuccess(res, created, 201);
      } catch (error) {
        logger.error("Failed to create DORA oversight requirement", { error });
        apiError(res, 500, "Failed to create DORA oversight requirement");
      }
    }),
  );

  app.get(
    "/api/dora/information-sharing",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraInformationSharing)
          .where(eq(doraInformationSharing.orgProfileId, orgProfileId));
        apiSuccess(res, results);
      } catch (error) {
        logger.error("Failed to fetch DORA information sharing arrangements", { error });
        apiError(res, 500, "Failed to fetch DORA information sharing arrangements");
      }
    }),
  );

  app.post(
    "/api/dora/information-sharing",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraInformationSharing)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA information sharing arrangement created", {
          id: created.id,
          orgProfileId,
        });
        apiSuccess(res, created, 201);
      } catch (error) {
        logger.error("Failed to create DORA information sharing arrangement", { error });
        apiError(res, 500, "Failed to create DORA information sharing arrangement");
      }
    }),
  );

  app.post(
    "/api/dora/completion/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedDoraCompletionData(orgProfileId);
        apiSuccess(res, { message: "DORA completion data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed DORA completion data", { error });
        apiError(res, 500, "Failed to seed DORA completion data");
      }
    }),
  );
}
