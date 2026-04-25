import { Request, Response, Express } from "express";
import { db } from "../db";
import { incidentRecords, insertIncidentRecordSchema, auditLogs } from "@shared/schema";
import { eq, desc, and, sql, count, inArray } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import {
  sendSuccess,
  sendError,
  sendCreated,
  sendNotFound,
  sendBadRequest,
} from "../services/responseHelpers";
import { logger } from "../logger";
import { z } from "zod";
import { phase2AutomationService } from "../services/phase2AutomationService";
import { asyncHandler } from "../asyncHandler";
import { onIncidentClosed } from "../services/operationalEvidenceCaptureService";
import { crossPortalEventService } from "../services/crossPortalEventService";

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

function getUserId(req: Request): string | null {
  return (req as any).user?.claims?.sub || null;
}

function getUserName(req: Request): string | null {
  const user = (req as any).user;
  if (!user) return null;
  const first = user.claims?.first_name || "";
  const last = user.claims?.last_name || "";
  return `${first} ${last}`.trim() || user.claims?.email || null;
}

/** Attach computed metrics to an incident record */
function withMetrics(incident: any) {
  const now = new Date();
  const detected = incident.detectedAt ? new Date(incident.detectedAt) : null;
  const contained = incident.containedAt ? new Date(incident.containedAt) : null;
  const recovered = incident.recoveredAt ? new Date(incident.recoveredAt) : null;
  const closed = incident.closedAt ? new Date(incident.closedAt) : null;
  const slaDue = incident.slaDueAt ? new Date(incident.slaDueAt) : null;

  const daysOpen = detected
    ? Math.ceil(((closed ?? now).getTime() - detected.getTime()) / 86_400_000)
    : null;
  const hoursToContain =
    detected && contained
      ? Math.round((contained.getTime() - detected.getTime()) / 3_600_000)
      : null;
  const hoursToResolve =
    detected && recovered
      ? Math.round((recovered.getTime() - detected.getTime()) / 3_600_000)
      : null;

  let slaStatus: string | null = null;
  if (slaDue) {
    if (incident.status === "closed") {
      slaStatus = closed && closed <= slaDue ? "met" : "breached";
    } else if (slaDue < now) {
      slaStatus = "breached";
    } else if (slaDue.getTime() - now.getTime() < 24 * 3_600_000) {
      slaStatus = "at_risk";
    } else {
      slaStatus = "ok";
    }
  }

  return { ...incident, daysOpen, hoursToContain, hoursToResolve, slaStatus };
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
    logger.error("[IncidentResponse] Audit log failed:", err);
  }
}

const assignIncidentSchema = z.object({
  assigneeId: z.string().min(1),
  assigneeName: z.string().min(1),
  notes: z.string().optional(),
});

const escalateIncidentSchema = z.object({
  newSeverity: z.enum(["low", "medium", "high", "critical"]),
  reason: z.string().min(1),
  escalatedTo: z.string().optional(),
});

const addEvidenceSchema = z.object({
  evidenceType: z.string().min(1),
  description: z.string().min(1),
  fileReference: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

const addTimelineSchema = z.object({
  action: z.string().min(1),
  description: z.string().min(1),
  performedBy: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

const resolveIncidentSchema = z.object({
  resolution: z.string().min(1),
  rootCause: z.string().min(1),
  lessonsLearned: z.string().optional(),
  preventiveMeasures: z.string().optional(),
});

const closeIncidentSchema = z.object({
  closingNotes: z.string().optional(),
  closedBy: z.string().optional(),
});

export function registerIncidentResponseRoutes(app: Express): void {
  logger.info("[Routes] Registering incident response routes");

  const authMiddleware = [isAuthenticated, requireRole(...ALLOWED_ROLES)];

  app.get(
    "/api/incident-response/summary",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const allIncidents = await db
          .select()
          .from(incidentRecords)
          .where(eq(incidentRecords.orgProfileId, orgProfileId));

        const bySeverity: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
        const byStatus: Record<string, number> = {};
        let breachesPendingNotification = 0;
        let totalDataBreaches = 0;
        let openIncidents = 0;

        for (const inc of allIncidents) {
          const sev = inc.severity || "medium";
          bySeverity[sev] = (bySeverity[sev] || 0) + 1;

          const status = inc.status || "detected";
          byStatus[status] = (byStatus[status] || 0) + 1;

          if (status !== "closed") openIncidents++;

          if (inc.isDataBreach) {
            totalDataBreaches++;
            if (!inc.breachNotifiedAt && inc.breachNotificationDeadline) {
              breachesPendingNotification++;
            }
          }
        }

        return sendSuccess(res, {
          total: allIncidents.length,
          openIncidents,
          bySeverity,
          byStatus,
          totalDataBreaches,
          breachesPendingNotification,
        });
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to get summary:", error);
        return sendError(res, "Failed to retrieve incident summary");
      }
    }),
  );

  app.get(
    "/api/incident-response/sla-status",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const activeIncidents = await db
          .select()
          .from(incidentRecords)
          .where(
            and(
              eq(incidentRecords.orgProfileId, orgProfileId),
              sql`${incidentRecords.status} NOT IN ('closed', 'recovered')`,
            ),
          );

        const now = new Date();
        const slaStatuses = activeIncidents.map((inc) => {
          const slaDue = inc.slaDueAt ? new Date(inc.slaDueAt) : null;
          let slaStatus: "on_track" | "at_risk" | "breached" | "no_sla" = "no_sla";

          if (slaDue) {
            const hoursRemaining = (slaDue.getTime() - now.getTime()) / (1000 * 60 * 60);
            if (hoursRemaining < 0) slaStatus = "breached";
            else if (hoursRemaining < 4) slaStatus = "at_risk";
            else slaStatus = "on_track";
          }

          return {
            id: inc.id,
            title: inc.title,
            severity: inc.severity,
            status: inc.status,
            slaDueAt: inc.slaDueAt,
            slaStatus,
            assignedTo: inc.assignedTo,
            escalationLevel: inc.escalationLevel,
          };
        });

        const breached = slaStatuses.filter((s) => s.slaStatus === "breached").length;
        const atRisk = slaStatuses.filter((s) => s.slaStatus === "at_risk").length;
        const onTrack = slaStatuses.filter((s) => s.slaStatus === "on_track").length;

        return sendSuccess(res, {
          incidents: slaStatuses,
          summary: { breached, atRisk, onTrack, total: slaStatuses.length },
        });
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to get SLA status:", error);
        return sendError(res, "Failed to retrieve SLA status");
      }
    }),
  );

  app.get(
    "/api/incident-response/breach-notifications",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const breaches = await db
          .select()
          .from(incidentRecords)
          .where(
            and(
              eq(incidentRecords.orgProfileId, orgProfileId),
              eq(incidentRecords.isDataBreach, true),
            ),
          )
          .orderBy(desc(incidentRecords.detectedAt));

        const now = new Date();
        const breachNotifications = breaches.map((inc) => {
          const deadline = inc.breachNotificationDeadline
            ? new Date(inc.breachNotificationDeadline)
            : null;
          let notificationStatus: "notified" | "pending" | "overdue" | "no_deadline" =
            "no_deadline";

          if (inc.breachNotifiedAt) {
            notificationStatus = "notified";
          } else if (deadline) {
            notificationStatus = deadline.getTime() < now.getTime() ? "overdue" : "pending";
          }

          return {
            id: inc.id,
            title: inc.title,
            severity: inc.severity,
            status: inc.status,
            detectedAt: inc.detectedAt,
            dataSubjectsAffected: inc.dataSubjectsAffected,
            breachNotifiedAt: inc.breachNotifiedAt,
            breachNotificationDeadline: inc.breachNotificationDeadline,
            regulatoryBodyNotified: inc.regulatoryBodyNotified,
            notificationStatus,
          };
        });

        return sendSuccess(res, breachNotifications);
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to get breach notifications:", error);
        return sendError(res, "Failed to retrieve breach notifications");
      }
    }),
  );

  app.get(
    "/api/incident-response/incidents",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const severityParam = req.query.severity as string | undefined;
        const statusParam = req.query.status as string | undefined;

        // Build WHERE conditions
        const conditions: any[] = [eq(incidentRecords.orgProfileId, orgProfileId)];
        if (severityParam) {
          const severities = severityParam
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          if (severities.length === 1)
            conditions.push(eq(incidentRecords.severity, severities[0] as any));
          else if (severities.length > 1)
            conditions.push(inArray(incidentRecords.severity, severities as any[]));
        }
        if (statusParam) {
          const statuses = statusParam
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          if (statuses.length === 1) conditions.push(eq(incidentRecords.status, statuses[0]));
          else if (statuses.length > 1) conditions.push(inArray(incidentRecords.status, statuses));
        }
        const whereClause = and(...conditions);

        if (req.query.page) {
          const page = Math.max(1, parseInt(req.query.page as string) || 1);
          const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
          const offset = (page - 1) * limit;

          const [totalResult] = await db
            .select({ count: count() })
            .from(incidentRecords)
            .where(whereClause);
          const total = totalResult?.count || 0;

          const incidents = await db
            .select()
            .from(incidentRecords)
            .where(whereClause)
            .orderBy(desc(incidentRecords.createdAt))
            .limit(limit)
            .offset(offset);

          return sendSuccess(res, {
            data: incidents.map(withMetrics),
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
          });
        }

        const incidents = await db
          .select()
          .from(incidentRecords)
          .where(whereClause)
          .orderBy(desc(incidentRecords.createdAt));

        return sendSuccess(res, incidents.map(withMetrics));
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to list incidents:", error);
        return sendError(res, "Failed to retrieve incidents");
      }
    }),
  );

  app.get(
    "/api/incident-response/incidents/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [incident] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!incident) return sendNotFound(res, "Incident");

        return sendSuccess(res, withMetrics(incident));
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to get incident:", error);
        return sendError(res, "Failed to retrieve incident");
      }
    }),
  );

  app.post(
    "/api/incident-response/incidents",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertIncidentRecordSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(incidentRecords).values(parsed.data).returning();

        // Automation: critical incident → immediate escalation task (fire-and-forget)
        if (created.severity === "critical") {
          phase2AutomationService
            .createCriticalIncidentEscalationTask(created)
            .catch((err) =>
              logger.warn(
                "[AutomationWarn] Critical incident escalation task creation failed:",
                err,
              ),
            );
        }

        // Wire: Incidents → DSAR — data breach incidents trigger GDPR Art 33
        // 72-hour supervisory authority notification workflow.
        if (created.isDataBreach) {
          phase2AutomationService
            .createBreachNotificationTask({
              id: created.id,
              title: created.title,
              orgProfileId: created.orgProfileId,
              severity: created.severity,
              dataSubjectsAffected: created.dataSubjectsAffected,
              assignedTo: created.assignedTo,
            })
            .catch((err) =>
              logger.warn("[AutomationWarn] Breach notification task creation failed:", err),
            );
        }

        return sendCreated(res, created, "Incident created successfully");
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to create incident:", error);
        return sendError(res, "Failed to create incident");
      }
    }),
  );

  app.patch(
    "/api/incident-response/incidents/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        const updateSchema = insertIncidentRecordSchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const updateData: any = { ...parsed.data, updatedAt: new Date() };

        if (parsed.data.status) {
          const now = new Date();
          switch (parsed.data.status) {
            case "contained":
              if (!existing.containedAt) updateData.containedAt = now;
              break;
            case "eradicated":
              if (!existing.eradicatedAt) updateData.eradicatedAt = now;
              break;
            case "recovered":
              if (!existing.recoveredAt) updateData.recoveredAt = now;
              break;
            case "closed":
              if (!existing.closedAt) updateData.closedAt = now;
              break;
          }
        }

        const [updated] = await db
          .update(incidentRecords)
          .set(updateData)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)))
          .returning();

        // Automation: create post-incident review task on first transition to "recovered"
        if (parsed.data.status === "recovered" && existing.status !== "recovered") {
          phase2AutomationService
            .createPostIncidentReviewTask({
              id: updated.id,
              title: updated.title,
              severity: updated.severity ?? "medium",
              orgProfileId: updated.orgProfileId,
            })
            .catch((err) => logger.warn("[AutomationWarn] Post-incident review task failed:", err));
        }

        // Wire: Incidents → DSAR — if isDataBreach is first set to true via
        // a PATCH update, trigger the 72-hour GDPR breach notification workflow.
        if (parsed.data.isDataBreach === true && !existing.isDataBreach) {
          phase2AutomationService
            .createBreachNotificationTask({
              id: updated.id,
              title: updated.title,
              orgProfileId: updated.orgProfileId,
              severity: updated.severity ?? "medium",
              dataSubjectsAffected: updated.dataSubjectsAffected,
              assignedTo: updated.assignedTo,
            })
            .catch((err) =>
              logger.warn("[AutomationWarn] Breach notification task creation failed:", err),
            );
        }

        await crossPortalEventService
          .publishEvent(
            "incident.updated",
            {
              incidentId: updated.id,
              title: updated.title,
              severity: updated.severity,
              status: updated.status,
              previousStatus: existing.status,
              isDataBreach: updated.isDataBreach,
              changedFields: Object.keys(parsed.data),
            },
            {
              sourcePortal: "admin",
              sourceUserId: getUserId(req) || undefined,
              sourceOrgId: orgProfileId,
            },
          )
          .catch((err) => logger.warn("[CrossPortalEvent] incident.updated publish failed:", err));

        return sendSuccess(res, updated, "Incident updated successfully");
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to update incident:", error);
        return sendError(res, "Failed to update incident");
      }
    }),
  );

  app.post(
    "/api/incidents/:id/assign",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const parsed = assignIncidentSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        const { assigneeId, assigneeName, notes } = parsed.data;

        const [updated] = await db
          .update(incidentRecords)
          .set({
            assignedTo: assigneeName,
            updatedAt: new Date(),
          })
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)))
          .returning();

        await logAuditEvent(req, "assign", "incident", id, existing.title, {
          assigneeId,
          assigneeName,
          notes,
          previousAssignee: existing.assignedTo,
        });

        logger.info(`[IncidentResponse] Incident ${id} assigned to ${assigneeName}`);
        return sendSuccess(res, updated, `Incident assigned to ${assigneeName}`);
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to assign incident:", error);
        return sendError(res, "Failed to assign incident");
      }
    }),
  );

  app.post(
    "/api/incidents/:id/escalate",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const parsed = escalateIncidentSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        const { newSeverity, reason, escalatedTo } = parsed.data;
        const previousSeverity = existing.severity;
        const newEscalationLevel = (existing.escalationLevel || 0) + 1;

        const updateData: any = {
          severity: newSeverity,
          escalationLevel: newEscalationLevel,
          updatedAt: new Date(),
        };
        if (escalatedTo) {
          updateData.assignedTo = escalatedTo;
        }

        const [updated] = await db
          .update(incidentRecords)
          .set(updateData)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)))
          .returning();

        await logAuditEvent(req, "escalate", "incident", id, existing.title, {
          previousSeverity,
          newSeverity,
          reason,
          escalatedTo,
          escalationLevel: newEscalationLevel,
        });

        logger.info(
          `[IncidentResponse] Incident ${id} escalated from ${previousSeverity} to ${newSeverity}`,
        );
        return sendSuccess(res, updated, `Incident escalated to ${newSeverity}`);
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to escalate incident:", error);
        return sendError(res, "Failed to escalate incident");
      }
    }),
  );

  app.post(
    "/api/incidents/:id/evidence",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const parsed = addEvidenceSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        const { evidenceType, description, fileReference, metadata } = parsed.data;
        const evidenceEntry = {
          id: crypto.randomUUID(),
          incidentId: id,
          evidenceType,
          description,
          fileReference: fileReference || null,
          metadata: metadata || null,
          collectedBy: getUserId(req),
          collectedByName: getUserName(req),
          collectedAt: new Date().toISOString(),
        };

        await logAuditEvent(req, "add_evidence", "incident", id, existing.title, {
          evidenceId: evidenceEntry.id,
          evidenceType,
          description,
        });

        logger.info(`[IncidentResponse] Evidence added to incident ${id}: ${evidenceType}`);
        return sendCreated(res, evidenceEntry, "Evidence attached to incident");
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to add evidence:", error);
        return sendError(res, "Failed to add evidence to incident");
      }
    }),
  );

  app.post(
    "/api/incidents/:id/timeline",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const parsed = addTimelineSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        const { action, description, performedBy, metadata } = parsed.data;
        const timelineEntry = {
          id: crypto.randomUUID(),
          incidentId: id,
          action,
          description,
          performedBy: performedBy || getUserName(req) || getUserId(req),
          metadata: metadata || null,
          timestamp: new Date().toISOString(),
        };

        await logAuditEvent(req, "add_timeline", "incident", id, existing.title, {
          timelineId: timelineEntry.id,
          action,
          description,
        });

        logger.info(`[IncidentResponse] Timeline entry added to incident ${id}: ${action}`);
        return sendCreated(res, timelineEntry, "Timeline entry added to incident");
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to add timeline entry:", error);
        return sendError(res, "Failed to add timeline entry");
      }
    }),
  );

  app.post(
    "/api/incidents/:id/resolve",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const parsed = resolveIncidentSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        if (existing.status === "closed") {
          return sendBadRequest(res, "Cannot resolve a closed incident");
        }

        const { resolution, rootCause, lessonsLearned, preventiveMeasures } = parsed.data;
        const now = new Date();

        const [updated] = await db
          .update(incidentRecords)
          .set({
            status: "recovered",
            rootCause,
            lessonsLearned: lessonsLearned || null,
            preventiveMeasures: preventiveMeasures || null,
            recoveredAt: now,
            postMortemCompleted: true,
            updatedAt: now,
          })
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)))
          .returning();

        await logAuditEvent(req, "resolve", "incident", id, existing.title, {
          resolution,
          rootCause,
          lessonsLearned,
          preventiveMeasures,
          resolvedBy: getUserName(req) || getUserId(req),
        });

        logger.info(`[IncidentResponse] Incident ${id} resolved`);
        return sendSuccess(res, updated, "Incident resolved successfully");
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to resolve incident:", error);
        return sendError(res, "Failed to resolve incident");
      }
    }),
  );

  app.post(
    "/api/incidents/:id/close",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const parsed = closeIncidentSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [existing] = await db
          .select()
          .from(incidentRecords)
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Incident");

        if (existing.status !== "recovered") {
          return sendBadRequest(
            res,
            "Incident must be resolved before closing. Current status: " + existing.status,
          );
        }

        const { closingNotes, closedBy } = parsed.data;
        const now = new Date();

        const [updated] = await db
          .update(incidentRecords)
          .set({
            status: "closed",
            closedAt: now,
            updatedAt: now,
          })
          .where(and(eq(incidentRecords.id, id), eq(incidentRecords.orgProfileId, orgProfileId)))
          .returning();

        await logAuditEvent(req, "close", "incident", id, existing.title, {
          closingNotes,
          closedBy: closedBy || getUserName(req) || getUserId(req),
        });

        // Automation: incident closed → create audit evidence record (fire-and-forget)
        phase2AutomationService
          .createIncidentClosureEvidence(updated)
          .catch((err) =>
            logger.warn("[AutomationWarn] Incident closure evidence creation failed:", err),
          );

        onIncidentClosed({
          type: "incident_closed",
          orgProfileId,
          incidentId: updated.id,
          incidentTitle: updated.title,
          severity: updated.severity || "medium",
          isDataBreach: updated.isDataBreach ?? false,
          closedBy: closedBy || getUserName(req) || getUserId(req) || undefined,
        }).catch((err) => logger.warn("[EvidenceCapture] Incident evidence capture failed:", err));

        await crossPortalEventService
          .publishEvent(
            "incident.closed",
            {
              incidentId: updated.id,
              title: updated.title,
              severity: updated.severity,
              isDataBreach: updated.isDataBreach,
              closedBy: closedBy || getUserName(req) || getUserId(req),
              closingNotes,
            },
            {
              sourcePortal: "admin",
              sourceUserId: getUserId(req) || undefined,
              sourceOrgId: orgProfileId,
            },
          )
          .catch((err) => logger.warn("[CrossPortalEvent] incident.closed publish failed:", err));

        logger.info(`[IncidentResponse] Incident ${id} closed`);
        return sendSuccess(res, updated, "Incident closed successfully");
      } catch (error: any) {
        logger.error("[IncidentResponse] Failed to close incident:", error);
        return sendError(res, "Failed to close incident");
      }
    }),
  );
}
