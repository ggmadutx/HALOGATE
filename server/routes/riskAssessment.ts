import { Request, Response, Express } from "express";
import { db } from "../db";
import { riskRegister, insertRiskRegisterSchema } from "@shared/schema";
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
import { onRiskAssessed } from "../services/operationalEvidenceCaptureService";
import { ingestAllOpenAssessments, ingestVendorAssessment } from "../services/inherentRiskIngestor";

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

export function registerRiskAssessmentRoutes(app: Express): void {
  logger.info("[Routes] Registering risk assessment routes");

  const authMiddleware = [isAuthenticated, requireRole(...ALLOWED_ROLES)];

  app.get(
    "/api/risk-assessment/risks",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const risks = await db
          .select()
          .from(riskRegister)
          .where(eq(riskRegister.orgProfileId, orgProfileId))
          .orderBy(desc(riskRegister.inherentRiskScore));

        return sendSuccess(res, risks);
      } catch (error: any) {
        logger.error("[RiskAssessment] Failed to list risks:", error);
        return sendError(res, "Failed to retrieve risks");
      }
    }),
  );

  app.get(
    "/api/risk-assessment/risks/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [risk] = await db
          .select()
          .from(riskRegister)
          .where(and(eq(riskRegister.id, id), eq(riskRegister.orgProfileId, orgProfileId)));

        if (!risk) return sendNotFound(res, "Risk");

        return sendSuccess(res, risk);
      } catch (error: any) {
        logger.error("[RiskAssessment] Failed to get risk:", error);
        return sendError(res, "Failed to retrieve risk");
      }
    }),
  );

  app.post(
    "/api/risk-assessment/risks",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertRiskRegisterSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(riskRegister).values(parsed.data).returning();

        return sendCreated(res, created, "Risk created successfully");
      } catch (error: any) {
        logger.error("[RiskAssessment] Failed to create risk:", error);
        return sendError(res, "Failed to create risk");
      }
    }),
  );

  app.patch(
    "/api/risk-assessment/risks/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(riskRegister)
          .where(and(eq(riskRegister.id, id), eq(riskRegister.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "Risk");

        const updateSchema = insertRiskRegisterSchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [updated] = await db
          .update(riskRegister)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(and(eq(riskRegister.id, id), eq(riskRegister.orgProfileId, orgProfileId)))
          .returning();

        // Evidence capture: risk treatment finalised → auto-create evidence record
        const terminalStatuses = ["mitigated", "accepted", "closed"];
        if (
          terminalStatuses.includes(updated.status ?? "") &&
          !terminalStatuses.includes(existing.status ?? "")
        ) {
          onRiskAssessed({
            type: "risk_assessed",
            orgProfileId,
            riskId: updated.id,
            riskTitle: updated.title,
            treatmentOption: updated.treatmentOption || "mitigate",
            residualRiskScore: updated.residualRiskScore ?? undefined,
            assessedBy: (req as any).user?.claims?.sub,
          }).catch((err) =>
            logger.warn("[EvidenceCapture] Risk assessment evidence capture failed:", err),
          );
        }

        return sendSuccess(res, updated, "Risk updated successfully");
      } catch (error: any) {
        logger.error("[RiskAssessment] Failed to update risk:", error);
        return sendError(res, "Failed to update risk");
      }
    }),
  );

  app.get(
    "/api/risk-assessment/summary",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const risks = await db
          .select()
          .from(riskRegister)
          .where(eq(riskRegister.orgProfileId, orgProfileId));

        const total = risks.length;
        const byTreatmentOption: Record<string, number> = {};
        const byRiskLevel: Record<string, number> = {
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          negligible: 0,
        };
        let totalInherentScore = 0;
        let totalResidualScore = 0;
        let residualCount = 0;
        let acceptedCount = 0;
        let openCount = 0;

        for (const risk of risks) {
          const treatment = risk.treatmentOption || "mitigate";
          byTreatmentOption[treatment] = (byTreatmentOption[treatment] || 0) + 1;

          const score = risk.inherentRiskScore;
          totalInherentScore += score;

          if (score >= 20) byRiskLevel.critical++;
          else if (score >= 15) byRiskLevel.high++;
          else if (score >= 8) byRiskLevel.medium++;
          else if (score >= 4) byRiskLevel.low++;
          else byRiskLevel.negligible++;

          if (risk.residualRiskScore != null) {
            totalResidualScore += risk.residualRiskScore;
            residualCount++;
          }

          if (risk.riskAccepted) acceptedCount++;
          if (risk.status === "open") openCount++;
        }

        return sendSuccess(res, {
          total,
          openCount,
          acceptedCount,
          byTreatmentOption,
          byRiskLevel,
          avgInherentScore: total > 0 ? Math.round((totalInherentScore / total) * 10) / 10 : 0,
          avgResidualScore:
            residualCount > 0 ? Math.round((totalResidualScore / residualCount) * 10) / 10 : 0,
        });
      } catch (error: any) {
        logger.error("[RiskAssessment] Failed to get risk summary:", error);
        return sendError(res, "Failed to retrieve risk summary");
      }
    }),
  );

  app.get(
    "/api/risk-assessment/matrix",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const risks = await db
          .select()
          .from(riskRegister)
          .where(eq(riskRegister.orgProfileId, orgProfileId));

        const matrix: Record<
          string,
          {
            likelihood: number;
            impact: number;
            count: number;
            risks: { id: string; title: string; score: number }[];
          }
        > = {};

        for (const risk of risks) {
          const key = `${risk.likelihood}-${risk.impact}`;
          if (!matrix[key]) {
            matrix[key] = {
              likelihood: risk.likelihood,
              impact: risk.impact,
              count: 0,
              risks: [],
            };
          }
          matrix[key].count++;
          matrix[key].risks.push({
            id: risk.id,
            title: risk.title,
            score: risk.inherentRiskScore,
          });
        }

        return sendSuccess(res, {
          cells: Object.values(matrix),
          totalRisks: risks.length,
          matrixSize: 5,
        });
      } catch (error: any) {
        logger.error("[RiskAssessment] Failed to get risk matrix:", error);
        return sendError(res, "Failed to retrieve risk matrix");
      }
    }),
  );

  // Inherent Risk Ingestor — bulk pull every completed/approved/submitted
  // vendor assessment for the tenant into the central risk register.
  // Idempotent: re-running never duplicates entries.
  app.post(
    "/api/risk-assessment/ingest-vendor-assessments",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const summary = await ingestAllOpenAssessments(orgProfileId);
        return sendSuccess(res, summary);
      } catch (error: any) {
        logger.error("[RiskAssessment] Bulk vendor ingestion failed:", error);
        return sendError(res, "Failed to ingest vendor assessments");
      }
    }),
  );

  // Inherent Risk Ingestor — single-assessment ingestion (for hooks invoked
  // immediately after an assessment is finalised).
  app.post(
    "/api/risk-assessment/ingest-vendor-assessments/:assessmentId",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const result = await ingestVendorAssessment(orgProfileId, req.params.assessmentId);
        return sendSuccess(res, { result });
      } catch (error: any) {
        logger.error("[RiskAssessment] Single vendor ingestion failed:", error);
        return sendError(res, error?.message || "Failed to ingest vendor assessment");
      }
    }),
  );
}
