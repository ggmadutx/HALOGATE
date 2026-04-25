import { Router, type Request, type Response } from "express";
import { generateDataQualityReport } from "../services/dataQualityValidator";
import {
  getComplianceScore,
  getAllComplianceScores,
  getIndustryBenchmarks,
  getScoreHistory,
} from "../services/complianceScoringService";
import {
  getScoreWithCorridorCredit,
  getAllScoresWithCorridorCredit,
} from "../services/complianceScoringBidirectional";
import {
  validateParams,
  validateQuery,
  orgIdParamSchema,
  scoringQuerySchema,
  trendQuerySchema,
} from "../middleware/validation";
import { logger } from "../logger";

const router = Router();

function enforceOrgScope(req: Request, res: Response): string | null {
  const { orgId } = req.params;
  const user = req.user as any;
  const userOrgId = user?.claims?.org_id || user?.orgProfileId;

  if (userOrgId && orgId !== userOrgId) {
    res.status(403).json({ error: "Access denied: cannot access another organization's data" });
    return null;
  }
  return orgId;
}

router.get(
  "/data-quality/:orgId",
  validateParams(orgIdParamSchema),
  async (req: Request, res: Response) => {
    try {
      const orgId = enforceOrgScope(req, res);
      if (!orgId) return;

      const report = await generateDataQualityReport(orgId);
      const categoriesArray = Object.values(report.categories);
      res.json({ ...report, categories: categoriesArray });
    } catch (error) {
      logger.error("[ValidationRoutes] Data quality report failed:", error);
      res.status(500).json({ error: "Failed to generate data quality report" });
    }
  },
);

router.get(
  "/scoring/:orgId",
  validateParams(orgIdParamSchema),
  validateQuery(scoringQuerySchema),
  async (req: Request, res: Response) => {
    try {
      const orgId = enforceOrgScope(req, res);
      if (!orgId) return;
      const { framework } = req.query;

      if (framework && typeof framework === "string") {
        const score = await getComplianceScore(orgId, framework);
        return res.json(score);
      }

      const scores = await getAllComplianceScores(orgId);
      res.json(scores);
    } catch (error) {
      logger.error("[ValidationRoutes] Scoring failed:", error);
      res.status(500).json({ error: "Failed to calculate compliance scores" });
    }
  },
);

router.get(
  "/scoring/:orgId/trend",
  validateParams(orgIdParamSchema),
  validateQuery(trendQuerySchema),
  async (req: Request, res: Response) => {
    try {
      const orgId = enforceOrgScope(req, res);
      if (!orgId) return;
      const { framework, days } = req.query;

      const history = await getScoreHistory({
        orgId,
        frameworkId: typeof framework === "string" ? framework : undefined,
        days: typeof days === "string" ? parseInt(days, 10) : 90,
      });

      res.json({ orgId, history });
    } catch (error) {
      logger.error("[ValidationRoutes] Score trend failed:", error);
      res.status(500).json({ error: "Failed to retrieve score history" });
    }
  },
);

router.get("/benchmarks", async (_req: Request, res: Response) => {
  try {
    const benchmarks = await getIndustryBenchmarks();
    res.json(benchmarks);
  } catch (error) {
    logger.error("[ValidationRoutes] Benchmarks failed:", error);
    res.status(500).json({ error: "Failed to compute industry benchmarks" });
  }
});

router.get(
  "/health/:orgId",
  validateParams(orgIdParamSchema),
  async (req: Request, res: Response) => {
    try {
      const orgId = enforceOrgScope(req, res);
      if (!orgId) return;

      const [qualityReport, scores] = await Promise.all([
        generateDataQualityReport(orgId),
        getAllComplianceScores(orgId),
      ]);

      const overallHealth = Math.round(
        qualityReport.overallScore * 0.4 + scores.overallScore * 0.6,
      );

      const maturityLevel =
        overallHealth >= 90
          ? "Optimizing"
          : overallHealth >= 75
            ? "Managed"
            : overallHealth >= 60
              ? "Defined"
              : overallHealth >= 40
                ? "Developing"
                : "Initial";

      const complianceMaturity =
        scores.overallScore >= 90
          ? "Optimizing"
          : scores.overallScore >= 75
            ? "Managed"
            : scores.overallScore >= 60
              ? "Defined"
              : scores.overallScore >= 40
                ? "Developing"
                : "Initial";

      let trendDelta = 0;
      try {
        const history = await getScoreHistory({ orgId, days: 30 });
        if (history.length > 0) {
          trendDelta = scores.overallScore - history[0].score;
        }
      } catch {
        // trend unavailable
      }

      const categoriesArray = Object.values(qualityReport.categories);

      const maturityFactors = {
        dataQuality: qualityReport.overallGrade,
        complianceScore: scores.overallScore,
        frameworkCoverage: scores.frameworks.length,
        criticalIssues: qualityReport.topIssues.filter((i) => i.severity === "critical").length,
      };

      res.json({
        orgId,
        overallHealth,
        healthGrade:
          overallHealth >= 90
            ? "A"
            : overallHealth >= 75
              ? "B"
              : overallHealth >= 60
                ? "C"
                : overallHealth >= 40
                  ? "D"
                  : "F",
        maturityLevel,
        dataQuality: {
          score: qualityReport.overallScore,
          grade: qualityReport.overallGrade,
          categories: categoriesArray,
        },
        compliance: {
          score: scores.overallScore,
          frameworks: scores.frameworks.length,
          maturityLevel: complianceMaturity,
          trendDelta,
        },
        maturityFactors,
        topIssues: qualityReport.topIssues.slice(0, 5),
        recommendations: qualityReport.recommendations,
        generatedAt: new Date(),
      });
    } catch (error) {
      logger.error("[ValidationRoutes] Health check failed:", error);
      res.status(500).json({ error: "Failed to generate health report" });
    }
  },
);

/**
 * POST /scoring/:orgId/cross-border
 * Returns compliance scores adjusted for an existing compliance posture.
 * Body: { existingFrameworks: string[], frameworkId?: string }
 *
 * Example: Nigerian org with NDPA targeting GDPR
 *   { existingFrameworks: ["NG-NDPA"], frameworkId: "GDPR" }
 * Returns: adjustedScore = 70% instead of raw 40%, creditedFrom: ["NG-NDPA"]
 */
router.post(
  "/scoring/:orgId/cross-border",
  validateParams(orgIdParamSchema),
  async (req: Request, res: Response) => {
    try {
      const orgId = enforceOrgScope(req, res);
      if (!orgId) return;
      const { existingFrameworks, frameworkId, sourceRegion, targetRegion } = req.body ?? {};

      if (!Array.isArray(existingFrameworks)) {
        return res
          .status(400)
          .json({ error: "existingFrameworks must be an array of framework IDs" });
      }

      if (frameworkId && typeof frameworkId === "string") {
        const score = await getScoreWithCorridorCredit(
          orgId,
          frameworkId,
          existingFrameworks,
          sourceRegion,
          targetRegion,
        );
        return res.json(score);
      }

      const scores = await getAllScoresWithCorridorCredit(
        orgId,
        existingFrameworks,
        sourceRegion,
        targetRegion,
      );
      res.json(scores);
    } catch (error) {
      logger.error("[ValidationRoutes] Cross-border scoring failed:", error);
      res.status(500).json({ error: "Failed to calculate cross-border compliance scores" });
    }
  },
);

export default router;
