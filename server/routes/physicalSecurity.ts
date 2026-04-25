import { Request, Response, Express } from "express";
import { db } from "../db";
import { physicalSecurityControls, insertPhysicalSecurityControlSchema } from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { sendSuccess, sendError, sendCreated, sendBadRequest } from "../services/responseHelpers";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const ALLOWED_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
] as const;

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

export function registerPhysicalSecurityRoutes(app: Express): void {
  logger.info("[Routes] Registering physical security routes");

  app.get(
    "/api/physical-security/controls",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const controls = await db
          .select()
          .from(physicalSecurityControls)
          .where(eq(physicalSecurityControls.orgProfileId, orgProfileId))
          .orderBy(desc(physicalSecurityControls.createdAt));

        return sendSuccess(res, controls);
      } catch (error: any) {
        logger.error("[PhysicalSecurity] Failed to list controls:", error);
        return sendError(res, "Failed to retrieve physical security controls");
      }
    }),
  );

  app.post(
    "/api/physical-security/controls",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertPhysicalSecurityControlSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(physicalSecurityControls).values(parsed.data).returning();
        return sendCreated(res, created, "Physical security control created successfully");
      } catch (error: any) {
        logger.error("[PhysicalSecurity] Failed to create control:", error);
        return sendError(res, "Failed to create physical security control");
      }
    }),
  );

  app.get(
    "/api/physical-security/summary",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const controls = await db
          .select()
          .from(physicalSecurityControls)
          .where(eq(physicalSecurityControls.orgProfileId, orgProfileId));

        const totalControls = controls.length;
        const byProvider: Record<string, number> = {};
        const byResponsibilityModel: Record<string, number> = {};

        for (const c of controls) {
          const provider = c.provider || "unknown";
          byProvider[provider] = (byProvider[provider] || 0) + 1;

          const model = c.responsibilityModel || "provider";
          byResponsibilityModel[model] = (byResponsibilityModel[model] || 0) + 1;
        }

        return sendSuccess(res, {
          totalControls,
          byProvider,
          byResponsibilityModel,
        });
      } catch (error: any) {
        logger.error("[PhysicalSecurity] Failed to get summary:", error);
        return sendError(res, "Failed to retrieve physical security summary");
      }
    }),
  );
}
