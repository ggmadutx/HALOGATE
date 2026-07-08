import { type Express, type Request, type Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { usComplianceService } from "../services/usComplianceService";
import { storage } from '../../../../server/storage';
import { db } from "../db";
import {
  usStateLicenses,
  usAmlProgramStatus,
  ofacSanctionsAudit,
} from "@shared/schema/us-compliance";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerUsComplianceRoutes(app: Express) {
  /**
   * GET /api/us-compliance/mtl
   * Returns state licenses for the current org.
   */
  app.get(
    "/api/us-compliance/mtl",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      const licenses = await db
        .select()
        .from(usStateLicenses)
        .where(eq(usStateLicenses.orgProfileId, orgProfileId));
      res.json(licenses);
    }),
  );

  /**
   * GET /api/us-compliance/aml
   * Returns current BSA/AML 5-pillar program status.
   */
  app.get(
    "/api/us-compliance/aml",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      const amlStatus = await db
        .select()
        .from(usAmlProgramStatus)
        .where(eq(usAmlProgramStatus.orgProfileId, orgProfileId));
      res.json(amlStatus);
    }),
  );

  /**
   * POST /api/us-compliance/mtl/seed
   * Seeds the initial 50-state MTL gaps and 5-pillar AML program.
   */
  app.post(
    "/api/us-compliance/mtl/seed",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      await usComplianceService.seedInitialMtlProfile(orgProfileId);
      await logAuditEvent(
        req,
        "SEED",
        "us_state_licenses",
        null,
        "Seeded initial 50-state MTL gaps and AML program",
      );

      const licenses = await db
        .select()
        .from(usStateLicenses)
        .where(eq(usStateLicenses.orgProfileId, orgProfileId));
      res.json(licenses);
    }),
  );

  /**
   * POST /api/us-compliance/self-assessment
   * Griot-powered Asset Self-Assessment (FIT21).
   */
  app.post(
    "/api/us-compliance/self-assessment",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      const { assetName, assetDescription } = req.body;

      const report = await usComplianceService.generateAssetSelfAssessment(
        orgProfileId,
        assetName,
        assetDescription,
      );
      await logAuditEvent(
        req,
        "GENERATE",
        "us_compliance_assessment",
        null,
        `Generated assessment for ${assetName}`,
      );

      res.json(report);
    }),
  );

  /**
   * POST /api/us-compliance/ofac/screen
   * Manual OFAC screening with audit logs.
   */
  app.post(
    "/api/us-compliance/ofac/screen",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      const { wallets } = req.body;

      const results = await usComplianceService.performManualOfacScreen(
        orgProfileId,
        wallets,
        dbUser.email,
      );
      await logAuditEvent(
        req,
        "SCREEN",
        "ofac_sanctions",
        null,
        `Screened ${wallets.length} wallets`,
      );

      res.json(results);
    }),
  );
}
