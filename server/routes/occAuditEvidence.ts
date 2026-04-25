import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { seedOccAuditEvidenceData } from "../seeds/occAuditEvidenceSeed";
import {
  occExaminationEvidence,
  occSupervisoryActions,
  occInterpretiveLetterCompliance,
  insertOccExaminationEvidenceSchema,
  insertOccSupervisoryActionsSchema,
  insertOccInterpretiveLetterComplianceSchema,
} from "@shared/schema-occ-evidence";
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

export function registerOccAuditEvidenceRoutes(app: Express): void {
  logger.info("[Routes] Registering OCC Audit Evidence routes");

  // ============================================================================
  // Examination Evidence (OCC Examination Cycles)
  // ============================================================================

  app.get(
    "/api/occ/examination-evidence",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(occExaminationEvidence)
          .where(eq(occExaminationEvidence.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch OCC examination evidence", { error });
        res.status(500).json({ error: "Failed to fetch OCC examination evidence" });
      }
    }),
  );

  app.get(
    "/api/occ/examination-evidence/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(occExaminationEvidence)
          .where(eq(occExaminationEvidence.orgProfileId, orgProfileId));

        const total = all.length;
        const byStatus: Record<string, number> = {};
        for (const exam of all) {
          const s = exam.status || "unknown";
          byStatus[s] = (byStatus[s] || 0) + 1;
        }

        const byExamType: Record<string, number> = {};
        for (const exam of all) {
          if (exam.examType) {
            byExamType[exam.examType] = (byExamType[exam.examType] || 0) + 1;
          }
        }

        const totalMRAs = all.reduce((sum, e) => sum + (e.mraCount || 0), 0);
        const totalMRIAs = all.reduce((sum, e) => sum + (e.mriaCount || 0), 0);

        const ratedExams = all.filter((e) => e.overallRating);
        const ratingMap: Record<string, number> = {
          "1": 1,
          "2": 2,
          "3": 3,
          "4": 4,
          "5": 5,
          satisfactory: 1,
          fair: 2,
          needs_improvement: 3,
          deficient: 4,
          critically_deficient: 5,
        };
        let averageRating: number | null = null;
        if (ratedExams.length > 0) {
          const ratingSum = ratedExams.reduce((sum, e) => {
            const val = ratingMap[(e.overallRating || "").toLowerCase()] || 0;
            return sum + val;
          }, 0);
          averageRating = Math.round((ratingSum / ratedExams.length) * 100) / 100;
        }

        res.json({ total, byStatus, byExamType, totalMRAs, totalMRIAs, averageRating });
      } catch (error) {
        logger.error("Failed to fetch OCC examination evidence stats", { error });
        res.status(500).json({ error: "Failed to fetch OCC examination evidence stats" });
      }
    }),
  );

  app.post(
    "/api/occ/examination-evidence",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const parsed = insertOccExaminationEvidenceSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parsed.error.format() });
        }
        const [created] = await db.insert(occExaminationEvidence).values(parsed.data).returning();
        logger.info("OCC examination evidence created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create OCC examination evidence", { error });
        res.status(500).json({ error: "Failed to create OCC examination evidence" });
      }
    }),
  );

  // ============================================================================
  // Supervisory Actions (MRAs, MRIAs, Consent Orders, etc.)
  // ============================================================================

  app.get(
    "/api/occ/supervisory-actions",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(occSupervisoryActions)
          .where(eq(occSupervisoryActions.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch OCC supervisory actions", { error });
        res.status(500).json({ error: "Failed to fetch OCC supervisory actions" });
      }
    }),
  );

  app.get(
    "/api/occ/supervisory-actions/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(occSupervisoryActions)
          .where(eq(occSupervisoryActions.orgProfileId, orgProfileId));

        const total = all.length;
        const byStatus: Record<string, number> = {};
        for (const action of all) {
          const s = action.status || "unknown";
          byStatus[s] = (byStatus[s] || 0) + 1;
        }

        const byActionType: Record<string, number> = {};
        for (const action of all) {
          if (action.actionType) {
            byActionType[action.actionType] = (byActionType[action.actionType] || 0) + 1;
          }
        }

        const bySeverity: Record<string, number> = {};
        for (const action of all) {
          if (action.severity) {
            bySeverity[action.severity] = (bySeverity[action.severity] || 0) + 1;
          }
        }

        const now = new Date();
        const overdueCount = all.filter((a) => {
          if (!a.dueDate) return false;
          const due = new Date(a.dueDate);
          return due < now && (a.status === "open" || a.status === "in_progress");
        }).length;

        res.json({ total, byStatus, byActionType, bySeverity, overdueCount });
      } catch (error) {
        logger.error("Failed to fetch OCC supervisory actions stats", { error });
        res.status(500).json({ error: "Failed to fetch OCC supervisory actions stats" });
      }
    }),
  );

  app.post(
    "/api/occ/supervisory-actions",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const parsed = insertOccSupervisoryActionsSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parsed.error.format() });
        }
        const [created] = await db.insert(occSupervisoryActions).values(parsed.data).returning();
        logger.info("OCC supervisory action created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create OCC supervisory action", { error });
        res.status(500).json({ error: "Failed to create OCC supervisory action" });
      }
    }),
  );

  // ============================================================================
  // Interpretive Letter Compliance (OCC IL Activities)
  // ============================================================================

  app.get(
    "/api/occ/il-compliance",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(occInterpretiveLetterCompliance)
          .where(eq(occInterpretiveLetterCompliance.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch OCC IL compliance", { error });
        res.status(500).json({ error: "Failed to fetch OCC IL compliance" });
      }
    }),
  );

  app.get(
    "/api/occ/il-compliance/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(occInterpretiveLetterCompliance)
          .where(eq(occInterpretiveLetterCompliance.orgProfileId, orgProfileId));

        const total = all.length;
        const byStatus: Record<string, number> = {};
        for (const il of all) {
          const s = il.status || "unknown";
          byStatus[s] = (byStatus[s] || 0) + 1;
        }

        const byActivityType: Record<string, number> = {};
        for (const il of all) {
          if (il.activityType) {
            byActivityType[il.activityType] = (byActivityType[il.activityType] || 0) + 1;
          }
        }

        const bsaAmlCompliant = all.filter((il) => il.bsaAmlCompliance).length;
        const bsaAmlComplianceRate = total > 0 ? Math.round((bsaAmlCompliant / total) * 100) : 0;

        res.json({ total, byStatus, byActivityType, bsaAmlCompliant, bsaAmlComplianceRate });
      } catch (error) {
        logger.error("Failed to fetch OCC IL compliance stats", { error });
        res.status(500).json({ error: "Failed to fetch OCC IL compliance stats" });
      }
    }),
  );

  app.post(
    "/api/occ/il-compliance",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const parsed = insertOccInterpretiveLetterComplianceSchema.safeParse({
          ...req.body,
          orgProfileId,
        });
        if (!parsed.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parsed.error.format() });
        }
        const [created] = await db
          .insert(occInterpretiveLetterCompliance)
          .values(parsed.data)
          .returning();
        logger.info("OCC IL compliance record created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create OCC IL compliance record", { error });
        res.status(500).json({ error: "Failed to create OCC IL compliance record" });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint
  // ============================================================================

  app.post(
    "/api/occ/evidence/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedOccAuditEvidenceData(orgProfileId);
        res.json({ message: "OCC audit evidence data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed OCC audit evidence data", { error });
        res.status(500).json({ error: "Failed to seed OCC audit evidence data" });
      }
    }),
  );

  // ============================================================================
  // Overall OCC Readiness
  // ============================================================================

  app.get(
    "/api/occ/readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [exams, actions, ilCompliance] = await Promise.all([
          db
            .select()
            .from(occExaminationEvidence)
            .where(eq(occExaminationEvidence.orgProfileId, orgProfileId)),
          db
            .select()
            .from(occSupervisoryActions)
            .where(eq(occSupervisoryActions.orgProfileId, orgProfileId)),
          db
            .select()
            .from(occInterpretiveLetterCompliance)
            .where(eq(occInterpretiveLetterCompliance.orgProfileId, orgProfileId)),
        ]);

        const examCompleted = exams.filter((e) =>
          ["completed", "closed"].includes(e.status || ""),
        ).length;
        const examScore = exams.length > 0 ? Math.round((examCompleted / exams.length) * 100) : 0;

        const actionsClosed = actions.filter((a) =>
          ["closed", "verified"].includes(a.status || ""),
        ).length;
        const actionsScore =
          actions.length > 0 ? Math.round((actionsClosed / actions.length) * 100) : 0;

        const ilCompliant = ilCompliance.filter((il) =>
          ["active", "approved"].includes(il.status || ""),
        ).length;
        const ilScore =
          ilCompliance.length > 0 ? Math.round((ilCompliant / ilCompliance.length) * 100) : 0;

        const overallScore = Math.round((examScore + actionsScore + ilScore) / 3);

        res.json({
          overall: overallScore,
          modules: {
            examinationEvidence: {
              score: examScore,
              total: exams.length,
              completed: examCompleted,
            },
            supervisoryActions: {
              score: actionsScore,
              total: actions.length,
              closedOrVerified: actionsClosed,
            },
            interpretiveLetterCompliance: {
              score: ilScore,
              total: ilCompliance.length,
              activeOrApproved: ilCompliant,
            },
          },
        });
      } catch (error) {
        logger.error("Failed to fetch OCC readiness", { error });
        res.status(500).json({ error: "Failed to fetch OCC readiness" });
      }
    }),
  );
}
