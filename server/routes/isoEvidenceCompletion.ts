import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { seedIsoEvidenceData } from "../seeds/isoEvidenceSeed";
import {
  isoInternalAuditEvidence,
  isoRiskTreatmentEvidence,
  isoPerformanceEvaluation,
} from "@shared/schema-iso-evidence";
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

export function registerIsoEvidenceCompletionRoutes(app: Express): void {
  logger.info("[Routes] Registering ISO Evidence Completion routes");

  // ============================================================================
  // Internal Audit Evidence (ISO 27001 Clause 9.2)
  // ============================================================================

  app.get(
    "/api/iso/audit-evidence",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(isoInternalAuditEvidence)
          .where(eq(isoInternalAuditEvidence.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ISO audit evidence", { error });
        res.status(500).json({ error: "Failed to fetch ISO audit evidence" });
      }
    }),
  );

  app.get(
    "/api/iso/audit-evidence/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(isoInternalAuditEvidence)
          .where(eq(isoInternalAuditEvidence.orgProfileId, orgProfileId));

        const total = all.length;
        const planned = all.filter((a) => a.status === "planned").length;
        const inProgress = all.filter((a) => a.status === "in_progress").length;
        const completed = all.filter((a) => a.status === "completed").length;
        const findingsReported = all.filter((a) => a.status === "findings_reported").length;
        const closed = all.filter((a) => a.status === "closed").length;
        const totalFindings = all.reduce((sum, a) => sum + (a.findingsCount || 0), 0);
        const totalNonconformities = all.reduce((sum, a) => sum + (a.nonconformitiesCount || 0), 0);
        const totalObservations = all.reduce((sum, a) => sum + (a.observationsCount || 0), 0);
        const followUpRequired = all.filter((a) => a.followUpRequired).length;

        res.json({
          total,
          planned,
          inProgress,
          completed,
          findingsReported,
          closed,
          totalFindings,
          totalNonconformities,
          totalObservations,
          followUpRequired,
        });
      } catch (error) {
        logger.error("Failed to fetch ISO audit evidence stats", { error });
        res.status(500).json({ error: "Failed to fetch ISO audit evidence stats" });
      }
    }),
  );

  app.post(
    "/api/iso/audit-evidence",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(isoInternalAuditEvidence)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ISO audit evidence created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ISO audit evidence", { error });
        res.status(500).json({ error: "Failed to create ISO audit evidence" });
      }
    }),
  );

  // ============================================================================
  // Risk Treatment Evidence (ISO 27001 Clause 6.1.3)
  // ============================================================================

  app.get(
    "/api/iso/risk-treatment-evidence",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(isoRiskTreatmentEvidence)
          .where(eq(isoRiskTreatmentEvidence.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ISO risk treatment evidence", { error });
        res.status(500).json({ error: "Failed to fetch ISO risk treatment evidence" });
      }
    }),
  );

  app.get(
    "/api/iso/risk-treatment-evidence/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(isoRiskTreatmentEvidence)
          .where(eq(isoRiskTreatmentEvidence.orgProfileId, orgProfileId));

        const total = all.length;
        const planned = all.filter((r) => r.implementationStatus === "planned").length;
        const inProgress = all.filter((r) => r.implementationStatus === "in_progress").length;
        const implemented = all.filter((r) => r.implementationStatus === "implemented").length;
        const verified = all.filter((r) => r.implementationStatus === "verified").length;
        const effective = all.filter((r) => r.implementationStatus === "effective").length;
        const fullyEffective = all.filter(
          (r) => r.effectivenessRating === "fully_effective",
        ).length;
        const partiallyEffective = all.filter(
          (r) => r.effectivenessRating === "partially_effective",
        ).length;
        const ineffective = all.filter((r) => r.effectivenessRating === "ineffective").length;

        const byTreatmentType: Record<string, number> = {};
        for (const risk of all) {
          if (risk.treatmentType) {
            byTreatmentType[risk.treatmentType] = (byTreatmentType[risk.treatmentType] || 0) + 1;
          }
        }

        const byResidualRisk: Record<string, number> = {};
        for (const risk of all) {
          if (risk.residualRiskLevel) {
            byResidualRisk[risk.residualRiskLevel] =
              (byResidualRisk[risk.residualRiskLevel] || 0) + 1;
          }
        }

        res.json({
          total,
          planned,
          inProgress,
          implemented,
          verified,
          effective,
          fullyEffective,
          partiallyEffective,
          ineffective,
          byTreatmentType,
          byResidualRisk,
        });
      } catch (error) {
        logger.error("Failed to fetch ISO risk treatment stats", { error });
        res.status(500).json({ error: "Failed to fetch ISO risk treatment stats" });
      }
    }),
  );

  app.post(
    "/api/iso/risk-treatment-evidence",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(isoRiskTreatmentEvidence)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ISO risk treatment evidence created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ISO risk treatment evidence", { error });
        res.status(500).json({ error: "Failed to create ISO risk treatment evidence" });
      }
    }),
  );

  // ============================================================================
  // Performance Evaluation (ISO 27001 Clause 9.1)
  // ============================================================================

  app.get(
    "/api/iso/performance-evaluation",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(isoPerformanceEvaluation)
          .where(eq(isoPerformanceEvaluation.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch ISO performance evaluation", { error });
        res.status(500).json({ error: "Failed to fetch ISO performance evaluation" });
      }
    }),
  );

  app.get(
    "/api/iso/performance-evaluation/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(isoPerformanceEvaluation)
          .where(eq(isoPerformanceEvaluation.orgProfileId, orgProfileId));

        const total = all.length;
        const onTarget = all.filter((m) => m.status === "on_target").length;
        const belowTarget = all.filter((m) => m.status === "below_target").length;
        const critical = all.filter((m) => m.status === "critical").length;
        const notMeasured = all.filter((m) => m.status === "not_measured").length;
        const improving = all.filter((m) => m.trend === "improving").length;
        const stable = all.filter((m) => m.trend === "stable").length;
        const declining = all.filter((m) => m.trend === "declining").length;

        const byCategory: Record<string, number> = {};
        for (const metric of all) {
          if (metric.metricCategory) {
            byCategory[metric.metricCategory] = (byCategory[metric.metricCategory] || 0) + 1;
          }
        }

        res.json({
          total,
          onTarget,
          belowTarget,
          critical,
          notMeasured,
          improving,
          stable,
          declining,
          byCategory,
        });
      } catch (error) {
        logger.error("Failed to fetch ISO performance evaluation stats", { error });
        res.status(500).json({ error: "Failed to fetch ISO performance evaluation stats" });
      }
    }),
  );

  app.post(
    "/api/iso/performance-evaluation",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(isoPerformanceEvaluation)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("ISO performance evaluation created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create ISO performance evaluation", { error });
        res.status(500).json({ error: "Failed to create ISO performance evaluation" });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint
  // ============================================================================

  app.post(
    "/api/iso/evidence/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedIsoEvidenceData(orgProfileId);
        res.json({ message: "ISO evidence data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed ISO evidence data", { error });
        res.status(500).json({ error: "Failed to seed ISO evidence data" });
      }
    }),
  );

  // ============================================================================
  // Overall ISO Evidence Readiness
  // ============================================================================

  app.get(
    "/api/iso/evidence/readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [audits, risks, metrics] = await Promise.all([
          db
            .select()
            .from(isoInternalAuditEvidence)
            .where(eq(isoInternalAuditEvidence.orgProfileId, orgProfileId)),
          db
            .select()
            .from(isoRiskTreatmentEvidence)
            .where(eq(isoRiskTreatmentEvidence.orgProfileId, orgProfileId)),
          db
            .select()
            .from(isoPerformanceEvaluation)
            .where(eq(isoPerformanceEvaluation.orgProfileId, orgProfileId)),
        ]);

        const auditScore =
          audits.length > 0
            ? Math.round(
                (audits.filter((a) => ["completed", "closed"].includes(a.status || "")).length /
                  audits.length) *
                  100,
              )
            : 0;

        const riskScore =
          risks.length > 0
            ? Math.round(
                (risks.filter((r) =>
                  ["verified", "effective"].includes(r.implementationStatus || ""),
                ).length /
                  risks.length) *
                  100,
              )
            : 0;

        const metricScore =
          metrics.length > 0
            ? Math.round(
                (metrics.filter((m) => m.status === "on_target").length / metrics.length) * 100,
              )
            : 0;

        const overallScore = Math.round((auditScore + riskScore + metricScore) / 3);

        res.json({
          overall: overallScore,
          modules: {
            internalAuditEvidence: {
              score: auditScore,
              total: audits.length,
              completed: audits.filter((a) => ["completed", "closed"].includes(a.status || ""))
                .length,
            },
            riskTreatmentEvidence: {
              score: riskScore,
              total: risks.length,
              verifiedOrEffective: risks.filter((r) =>
                ["verified", "effective"].includes(r.implementationStatus || ""),
              ).length,
            },
            performanceEvaluation: {
              score: metricScore,
              total: metrics.length,
              onTarget: metrics.filter((m) => m.status === "on_target").length,
            },
          },
        });
      } catch (error) {
        logger.error("Failed to fetch ISO evidence readiness", { error });
        res.status(500).json({ error: "Failed to fetch ISO evidence readiness" });
      }
    }),
  );

  seedIsoEvidenceData("1").catch((err) => {
    logger.error("[ISO Evidence] Seed failed:", err);
  });
}
