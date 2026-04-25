import express, { Request, Response } from "express";
import { preFlightAuditChecker } from "../services/preFlightAuditChecker";
import { z } from "zod";
import { logger } from "../logger";
import { db } from "../db";
import { eq, desc } from "drizzle-orm";
import { preFlightCheckResults } from "@shared/schema";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

const runCheckSchema = z.object({
  framework: z.string().optional(),
});

/**
 * POST /api/pre-flight-check/run
 * Run comprehensive pre-flight audit check
 */
router.post(
  "/run",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      // Validate request body
      const validationResult = runCheckSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request parameters",
          details: validationResult.error.errors,
        });
      }

      const { framework } = validationResult.data;

      logger.info(`[PreFlight] Running check for org ${orgId}, framework: ${framework || "all"}`);

      // Run the check
      const result = await preFlightAuditChecker.runCheck(orgId, framework);

      // Persist result to history
      try {
        await db.insert(preFlightCheckResults).values({
          orgId: String(orgId),
          framework: framework || null,
          overallReadiness: result.overallReadiness,
          status: result.status,
          checksPassed: result.checksPassed,
          checksTotal: result.checksTotal,
          summary: {
            criticalBlockers: result.criticalBlockers.length,
            warnings: result.warnings.length,
            recommendations: result.recommendations.length,
            estimatedAuditDuration: result.estimatedAuditDuration,
            categories: result.categories,
          },
          runAt: result.runAt,
        });
      } catch (saveErr) {
        logger.warn("[PreFlight] Failed to save result to history:", saveErr);
      }

      res.json(result);
    } catch (error) {
      logger.error("[PreFlight] Error running check:", error);
      res.status(500).json({ error: "Failed to run pre-flight check" });
    }
  }),
);

/**
 * GET /api/pre-flight-check/history
 * Get historical pre-flight check results
 */
router.get(
  "/history",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const limit = parseInt(req.query.limit as string) || 20;
      const history = await db
        .select()
        .from(preFlightCheckResults)
        .where(eq(preFlightCheckResults.orgId, String(orgId)))
        .orderBy(desc(preFlightCheckResults.runAt))
        .limit(limit);
      res.json(history);
    } catch (error) {
      logger.error("[PreFlight] Error fetching history:", error);
      res.status(500).json({ error: "Failed to fetch check history" });
    }
  }),
);

export default router;
