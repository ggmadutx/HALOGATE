import { Request, Response, Express } from "express";
import { db } from "../db";
import { internalAudits, insertInternalAuditSchema, auditFindings } from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import {
  sendSuccess,
  sendError,
  sendCreated,
  sendNotFound,
  sendBadRequest,
} from "../services/responseHelpers";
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

export function registerInternalAuditRoutes(app: Express): void {
  logger.info("[Routes] Registering internal audit routes");

  const authMiddleware = [isAuthenticated, requireRole(...ALLOWED_ROLES)];

  app.get(
    "/api/internal-audit/summary",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const audits = await db
          .select()
          .from(internalAudits)
          .where(eq(internalAudits.orgProfileId, orgProfileId));

        let planned = 0;
        let inProgress = 0;
        let completed = 0;
        let cancelled = 0;
        let totalFindings = 0;
        let criticalFindings = 0;

        for (const audit of audits) {
          const status = audit.status || "planned";
          if (status === "planned") planned++;
          else if (status === "in_progress") inProgress++;
          else if (status === "completed") completed++;
          else if (status === "cancelled") cancelled++;
          totalFindings += audit.totalFindings || 0;
          criticalFindings += audit.criticalFindings || 0;
        }

        return sendSuccess(res, {
          totalAudits: audits.length,
          planned,
          inProgress,
          completed,
          cancelled,
          totalFindings,
          criticalFindings,
          completionRate: audits.length > 0 ? Math.round((completed / audits.length) * 100) : 0,
        });
      } catch (error: any) {
        logger.error("[InternalAudit] Failed to get audit summary:", error);
        return sendError(res, "Failed to retrieve audit summary");
      }
    }),
  );

  app.get(
    "/api/internal-audit/schedule",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const audits = await db
          .select()
          .from(internalAudits)
          .where(eq(internalAudits.orgProfileId, orgProfileId))
          .orderBy(internalAudits.plannedStartDate);

        const schedule = audits.map((audit) => ({
          id: audit.id,
          title: audit.title,
          standard: audit.standard,
          scope: audit.scope,
          auditorName: audit.auditorName,
          status: audit.status,
          plannedStartDate: audit.plannedStartDate,
          plannedEndDate: audit.plannedEndDate,
          actualStartDate: audit.actualStartDate,
          actualEndDate: audit.actualEndDate,
        }));

        return sendSuccess(res, schedule);
      } catch (error: any) {
        logger.error("[InternalAudit] Failed to get audit schedule:", error);
        return sendError(res, "Failed to retrieve audit schedule");
      }
    }),
  );

  app.get(
    "/api/internal-audit/audits",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const audits = await db
          .select()
          .from(internalAudits)
          .where(eq(internalAudits.orgProfileId, orgProfileId))
          .orderBy(desc(internalAudits.createdAt));

        return sendSuccess(res, audits);
      } catch (error: any) {
        logger.error("[InternalAudit] Failed to list audits:", error);
        return sendError(res, "Failed to retrieve audits");
      }
    }),
  );

  app.get(
    "/api/internal-audit/audits/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [audit] = await db
          .select()
          .from(internalAudits)
          .where(and(eq(internalAudits.id, id), eq(internalAudits.orgProfileId, orgProfileId)));

        if (!audit) return sendNotFound(res, "Audit");

        return sendSuccess(res, audit);
      } catch (error: any) {
        logger.error("[InternalAudit] Failed to get audit:", error);
        return sendError(res, "Failed to retrieve audit");
      }
    }),
  );

  app.post(
    "/api/internal-audit/audits",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertInternalAuditSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(internalAudits).values(parsed.data).returning();

        return sendCreated(res, created, "Audit created successfully");
      } catch (error: any) {
        logger.error("[InternalAudit] Failed to create audit:", error);
        return sendError(res, "Failed to create audit");
      }
    }),
  );

  app.patch(
    "/api/internal-audit/audits/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(internalAudits)
          .where(and(eq(internalAudits.id, id), eq(internalAudits.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Audit");

        const updateSchema = insertInternalAuditSchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [updated] = await db
          .update(internalAudits)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(and(eq(internalAudits.id, id), eq(internalAudits.orgProfileId, orgProfileId)))
          .returning();

        return sendSuccess(res, updated, "Audit updated successfully");
      } catch (error: any) {
        logger.error("[InternalAudit] Failed to update audit:", error);
        return sendError(res, "Failed to update audit");
      }
    }),
  );
}
