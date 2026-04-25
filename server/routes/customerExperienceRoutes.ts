import { Request, Response, Express } from "express";
import { db } from "../db";
import {
  platformStatusServices,
  platformIncidents,
  platformMaintenance,
  customerFeedback,
  releaseNotes,
  releaseNoteReads,
  insertPlatformStatusServiceSchema,
  insertPlatformIncidentSchema,
  insertPlatformMaintenanceSchema,
  insertCustomerFeedbackSchema,
  insertReleaseNoteSchema,
  insertReleaseNoteReadSchema,
  auditLogs,
} from "@shared/schema";
import { eq, desc, and, sql, gte, isNull } from "drizzle-orm";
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

const ADMIN_ROLES = ["admin", "halogate_admin"] as const;
const ALL_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
  "auditor",
  "viewer",
] as const;

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

function getUserId(req: Request): string | null {
  return (req as any).user?.claims?.sub || null;
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: getUserId(req) || undefined,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("[CustomerExperience] Audit log failed:", err);
  }
}

export function registerCustomerExperienceRoutes(app: Express): void {
  logger.info("[Routes] Registering Customer Experience routes");

  const authMiddleware = [isAuthenticated, requireRole(...ALL_ROLES)];
  const adminMiddleware = [isAuthenticated, requireRole(...ADMIN_ROLES)];

  // ==========================================
  // Platform Status - Public-facing status page
  // ==========================================

  app.get(
    "/api/platform-status/services",
    ...authMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const services = await db
          .select()
          .from(platformStatusServices)
          .where(eq(platformStatusServices.isPublic, true))
          .orderBy(platformStatusServices.displayOrder);
        return sendSuccess(res, services);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to list services:", error);
        return sendError(res, "Failed to retrieve platform status");
      }
    }),
  );

  app.get(
    "/api/platform-status/incidents",
    ...authMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const incidents = await db
          .select()
          .from(platformIncidents)
          .where(gte(platformIncidents.startedAt, thirtyDaysAgo))
          .orderBy(desc(platformIncidents.startedAt));
        return sendSuccess(res, incidents);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to list incidents:", error);
        return sendError(res, "Failed to retrieve incidents");
      }
    }),
  );

  app.get(
    "/api/platform-status/maintenance",
    ...authMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const upcoming = await db
          .select()
          .from(platformMaintenance)
          .where(isNull(platformMaintenance.completedAt))
          .orderBy(platformMaintenance.scheduledStart);
        return sendSuccess(res, upcoming);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to list maintenance:", error);
        return sendError(res, "Failed to retrieve maintenance schedule");
      }
    }),
  );

  app.get(
    "/api/platform-status/summary",
    ...authMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const services = await db
          .select()
          .from(platformStatusServices)
          .where(eq(platformStatusServices.isPublic, true));

        const activeIncidents = await db
          .select()
          .from(platformIncidents)
          .where(isNull(platformIncidents.resolvedAt));

        const totalServices = services.length;
        const operationalCount = services.filter((s) => s.status === "operational").length;
        const degradedCount = services.filter((s) => s.status === "degraded").length;
        const outageCount = services.filter(
          (s) => s.status === "outage" || s.status === "major_outage",
        ).length;

        let overallStatus = "operational";
        if (outageCount > 0) overallStatus = "major_outage";
        else if (degradedCount > 0) overallStatus = "degraded";
        else if (activeIncidents.length > 0) overallStatus = "investigating";

        return sendSuccess(res, {
          overallStatus,
          totalServices,
          operationalCount,
          degradedCount,
          outageCount,
          activeIncidents: activeIncidents.length,
        });
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to get summary:", error);
        return sendError(res, "Failed to retrieve status summary");
      }
    }),
  );

  // Admin: manage services
  app.post(
    "/api/platform-status/services",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const parsed = insertPlatformStatusServiceSchema.safeParse(req.body);
        if (!parsed.success)
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        const [created] = await db.insert(platformStatusServices).values(parsed.data).returning();
        await logAuditEvent(
          req,
          "create",
          "platform_status_service",
          String(created.id),
          created.serviceName,
        );
        return sendCreated(res, created);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to create service:", error);
        return sendError(res, "Failed to create service");
      }
    }),
  );

  app.patch(
    "/api/platform-status/services/:id",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return sendBadRequest(res, "Invalid service ID");
        const [updated] = await db
          .update(platformStatusServices)
          .set({ ...req.body, updatedAt: new Date(), lastCheckedAt: new Date() })
          .where(eq(platformStatusServices.id, id))
          .returning();
        if (!updated) return sendNotFound(res, "Service");
        await logAuditEvent(
          req,
          "update",
          "platform_status_service",
          String(updated.id),
          updated.serviceName,
          req.body,
        );
        return sendSuccess(res, updated);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to update service:", error);
        return sendError(res, "Failed to update service");
      }
    }),
  );

  // Admin: manage incidents
  app.post(
    "/api/platform-status/incidents",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const parsed = insertPlatformIncidentSchema.safeParse(req.body);
        if (!parsed.success)
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        const [created] = await db.insert(platformIncidents).values(parsed.data).returning();
        await logAuditEvent(req, "create", "platform_incident", String(created.id), created.title);
        return sendCreated(res, created);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to create incident:", error);
        return sendError(res, "Failed to create incident");
      }
    }),
  );

  app.patch(
    "/api/platform-status/incidents/:id",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return sendBadRequest(res, "Invalid incident ID");
        const [updated] = await db
          .update(platformIncidents)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(platformIncidents.id, id))
          .returning();
        if (!updated) return sendNotFound(res, "Incident");
        await logAuditEvent(
          req,
          "update",
          "platform_incident",
          String(updated.id),
          updated.title,
          req.body,
        );
        return sendSuccess(res, updated);
      } catch (error: any) {
        logger.error("[PlatformStatus] Failed to update incident:", error);
        return sendError(res, "Failed to update incident");
      }
    }),
  );

  // ==========================================
  // Customer Feedback - CSAT / Feature Requests
  // ==========================================

  app.get(
    "/api/feedback",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const feedback = await db
          .select()
          .from(customerFeedback)
          .where(eq(customerFeedback.orgProfileId, orgProfileId))
          .orderBy(desc(customerFeedback.createdAt));

        return sendSuccess(res, feedback);
      } catch (error: any) {
        logger.error("[Feedback] Failed to list feedback:", error);
        return sendError(res, "Failed to retrieve feedback");
      }
    }),
  );

  app.post(
    "/api/feedback",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const userId = getUserId(req);
        if (!orgProfileId || !userId)
          return sendBadRequest(res, "Organization and user context required");

        const parsed = insertCustomerFeedbackSchema.safeParse({
          ...req.body,
          orgProfileId,
          userId,
        });
        if (!parsed.success)
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );

        const [created] = await db.insert(customerFeedback).values(parsed.data).returning();
        await logAuditEvent(req, "create", "customer_feedback", String(created.id), created.type, {
          rating: created.rating,
          category: created.category,
        });
        return sendCreated(res, created);
      } catch (error: any) {
        logger.error("[Feedback] Failed to create feedback:", error);
        return sendError(res, "Failed to submit feedback");
      }
    }),
  );

  // Admin: view all feedback
  app.get(
    "/api/admin/feedback",
    ...adminMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const allFeedback = await db
          .select()
          .from(customerFeedback)
          .orderBy(desc(customerFeedback.createdAt))
          .limit(200);
        return sendSuccess(res, allFeedback);
      } catch (error: any) {
        logger.error("[Feedback] Failed to list all feedback:", error);
        return sendError(res, "Failed to retrieve feedback");
      }
    }),
  );

  // Admin: respond to feedback
  app.patch(
    "/api/admin/feedback/:id",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return sendBadRequest(res, "Invalid feedback ID");
        const [updated] = await db
          .update(customerFeedback)
          .set({
            adminResponse: req.body.adminResponse,
            status: req.body.status || "responded",
            respondedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(customerFeedback.id, id))
          .returning();
        if (!updated) return sendNotFound(res, "Feedback");
        await logAuditEvent(req, "respond", "customer_feedback", String(updated.id), updated.type);
        return sendSuccess(res, updated);
      } catch (error: any) {
        logger.error("[Feedback] Failed to respond to feedback:", error);
        return sendError(res, "Failed to respond to feedback");
      }
    }),
  );

  // ==========================================
  // Release Notes - What's New / Changelog
  // ==========================================

  app.get(
    "/api/release-notes",
    ...authMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const notes = await db
          .select()
          .from(releaseNotes)
          .where(eq(releaseNotes.isPublished, true))
          .orderBy(desc(releaseNotes.releasedAt));
        return sendSuccess(res, notes);
      } catch (error: any) {
        logger.error("[ReleaseNotes] Failed to list notes:", error);
        return sendError(res, "Failed to retrieve release notes");
      }
    }),
  );

  app.get(
    "/api/release-notes/unread-count",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = getUserId(req);
        if (!userId) return sendBadRequest(res, "User ID required");

        const allNotes = await db
          .select({ id: releaseNotes.id })
          .from(releaseNotes)
          .where(eq(releaseNotes.isPublished, true));

        const readNotes = await db
          .select({ noteId: releaseNoteReads.noteId })
          .from(releaseNoteReads)
          .where(eq(releaseNoteReads.userId, userId));

        const readNoteIds = new Set(readNotes.map((r) => r.noteId));
        const unreadCount = allNotes.filter((n) => !readNoteIds.has(n.id)).length;

        return sendSuccess(res, { unreadCount });
      } catch (error: any) {
        logger.error("[ReleaseNotes] Failed to get unread count:", error);
        return sendError(res, "Failed to get unread count");
      }
    }),
  );

  app.post(
    "/api/release-notes/:id/read",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const noteId = parseInt(req.params.id);
        if (isNaN(noteId)) return sendBadRequest(res, "Invalid note ID");

        const orgProfileId = getOrgProfileId(req);
        const userId = getUserId(req);
        if (!orgProfileId || !userId) return sendBadRequest(res, "User context required");

        const existing = await db
          .select()
          .from(releaseNoteReads)
          .where(and(eq(releaseNoteReads.noteId, noteId), eq(releaseNoteReads.userId, userId)))
          .limit(1);

        if (existing.length === 0) {
          await db.insert(releaseNoteReads).values({ noteId, orgProfileId, userId });
        }

        return sendSuccess(res, { marked: true });
      } catch (error: any) {
        logger.error("[ReleaseNotes] Failed to mark as read:", error);
        return sendError(res, "Failed to mark as read");
      }
    }),
  );

  app.post(
    "/api/release-notes/mark-all-read",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const userId = getUserId(req);
        if (!orgProfileId || !userId) return sendBadRequest(res, "User context required");

        const allNotes = await db
          .select({ id: releaseNotes.id })
          .from(releaseNotes)
          .where(eq(releaseNotes.isPublished, true));

        const readNotes = await db
          .select({ noteId: releaseNoteReads.noteId })
          .from(releaseNoteReads)
          .where(eq(releaseNoteReads.userId, userId));

        const readNoteIds = new Set(readNotes.map((r) => r.noteId));
        const unreadNotes = allNotes.filter((n) => !readNoteIds.has(n.id));

        if (unreadNotes.length > 0) {
          await db
            .insert(releaseNoteReads)
            .values(unreadNotes.map((n) => ({ noteId: n.id, orgProfileId, userId })));
        }

        return sendSuccess(res, { markedCount: unreadNotes.length });
      } catch (error: any) {
        logger.error("[ReleaseNotes] Failed to mark all as read:", error);
        return sendError(res, "Failed to mark all as read");
      }
    }),
  );

  // Admin: create release notes
  app.post(
    "/api/release-notes",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const parsed = insertReleaseNoteSchema.safeParse(req.body);
        if (!parsed.success)
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        const [created] = await db.insert(releaseNotes).values(parsed.data).returning();
        await logAuditEvent(req, "create", "release_note", String(created.id), created.title);
        return sendCreated(res, created);
      } catch (error: any) {
        logger.error("[ReleaseNotes] Failed to create note:", error);
        return sendError(res, "Failed to create release note");
      }
    }),
  );

  app.patch(
    "/api/release-notes/:id",
    ...adminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return sendBadRequest(res, "Invalid note ID");
        const [updated] = await db
          .update(releaseNotes)
          .set({ ...req.body, updatedAt: new Date() })
          .where(eq(releaseNotes.id, id))
          .returning();
        if (!updated) return sendNotFound(res, "Release Note");
        await logAuditEvent(
          req,
          "update",
          "release_note",
          String(updated.id),
          updated.title,
          req.body,
        );
        return sendSuccess(res, updated);
      } catch (error: any) {
        logger.error("[ReleaseNotes] Failed to update note:", error);
        return sendError(res, "Failed to update release note");
      }
    }),
  );
}
