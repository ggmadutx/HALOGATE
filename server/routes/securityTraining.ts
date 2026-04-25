import { Request, Response, Express } from "express";
import { db } from "../db";
import {
  trainingPrograms,
  trainingCompletions,
  insertTrainingProgramSchema,
  insertTrainingCompletionSchema,
} from "@shared/schema";
import { eq, desc, and, sql, count } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { sendSuccess, sendError, sendCreated, sendBadRequest } from "../services/responseHelpers";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { onTrainingCompleted } from "../services/operationalEvidenceCaptureService";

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

export function registerSecurityTrainingRoutes(app: Express): void {
  logger.info("[Routes] Registering security training routes");

  app.get(
    "/api/security-training/programs",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const programs = await db
          .select()
          .from(trainingPrograms)
          .where(eq(trainingPrograms.orgProfileId, orgProfileId))
          .orderBy(desc(trainingPrograms.createdAt));

        return sendSuccess(res, programs);
      } catch (error: any) {
        logger.error("[SecurityTraining] Failed to list programs:", error);
        return sendError(res, "Failed to retrieve training programs");
      }
    }),
  );

  app.post(
    "/api/security-training/programs",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertTrainingProgramSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(trainingPrograms).values(parsed.data).returning();
        return sendCreated(res, created, "Training program created successfully");
      } catch (error: any) {
        logger.error("[SecurityTraining] Failed to create program:", error);
        return sendError(res, "Failed to create training program");
      }
    }),
  );

  app.get(
    "/api/security-training/completions",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const conditions = [eq(trainingCompletions.orgProfileId, orgProfileId)];
        if (req.query.programId) {
          conditions.push(eq(trainingCompletions.programId, req.query.programId as string));
        }

        const completions = await db
          .select()
          .from(trainingCompletions)
          .where(and(...conditions))
          .orderBy(desc(trainingCompletions.createdAt));

        return sendSuccess(res, completions);
      } catch (error: any) {
        logger.error("[SecurityTraining] Failed to list completions:", error);
        return sendError(res, "Failed to retrieve training completions");
      }
    }),
  );

  app.post(
    "/api/security-training/completions",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertTrainingCompletionSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(trainingCompletions).values(parsed.data).returning();

        // Evidence capture: training completed → auto-create evidence record (only when status = completed)
        if (parsed.data.status === "completed" || parsed.data.completedAt) {
          const program = parsed.data.programId
            ? await db
                .select({ title: trainingPrograms.title })
                .from(trainingPrograms)
                .where(eq(trainingPrograms.id, parsed.data.programId))
                .limit(1)
                .then((r) => r[0])
                .catch(() => null)
            : null;
          onTrainingCompleted({
            type: "training_completed",
            orgProfileId,
            userId: parsed.data.userEmail || parsed.data.userName,
            moduleTitle: program?.title || "Security Training Module",
            score: parsed.data.score ?? undefined,
            completedAt: parsed.data.completedAt ? new Date(parsed.data.completedAt) : new Date(),
          }).catch((err) =>
            logger.warn("[EvidenceCapture] Training evidence capture failed:", err),
          );
        }

        return sendCreated(res, created, "Training completion recorded successfully");
      } catch (error: any) {
        logger.error("[SecurityTraining] Failed to record completion:", error);
        return sendError(res, "Failed to record training completion");
      }
    }),
  );

  app.get(
    "/api/security-training/summary",
    isAuthenticated,
    requireRole(...ALLOWED_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const programs = await db
          .select()
          .from(trainingPrograms)
          .where(eq(trainingPrograms.orgProfileId, orgProfileId));

        const completions = await db
          .select()
          .from(trainingCompletions)
          .where(eq(trainingCompletions.orgProfileId, orgProfileId));

        const totalPrograms = programs.length;
        const totalCompletions = completions.length;
        const now = new Date();

        let completed = 0;
        let assigned = 0;
        let overdue = 0;

        for (const c of completions) {
          if (c.status === "completed") {
            completed++;
          } else if (c.status === "assigned") {
            if (c.dueDate && new Date(c.dueDate) < now) {
              overdue++;
            } else {
              assigned++;
            }
          } else if (c.status === "overdue") {
            overdue++;
          }
        }

        const completionRate =
          totalCompletions > 0 ? Math.round((completed / totalCompletions) * 100) : 0;

        return sendSuccess(res, {
          totalPrograms,
          totalAssigned: totalCompletions,
          totalCompleted: completed,
          overdueCount: overdue,
          completionRate,
        });
      } catch (error: any) {
        logger.error("[SecurityTraining] Failed to get summary:", error);
        return sendError(res, "Failed to retrieve training summary");
      }
    }),
  );
}
