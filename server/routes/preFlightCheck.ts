import express, { Request, Response } from "express";
import { preFlightAuditChecker } from "../services/preFlightAuditChecker";
import { z } from "zod";
import { logger } from "../logger";

const router = express.Router();

const runCheckSchema = z.object({
  framework: z.string().optional(),
});

/**
 * POST /api/pre-flight-check/run
 * Run comprehensive pre-flight audit check
 */
router.post("/run", async (req: Request, res: Response) => {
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

    res.json(result);
  } catch (error) {
    logger.error("[PreFlight] Error running check:", error);
    res.status(500).json({ error: "Failed to run pre-flight check" });
  }
});

/**
 * GET /api/pre-flight-check/history
 * Get historical pre-flight check results
 */
router.get("/history", async (req: Request, res: Response) => {
  try {
    // In a full implementation, this would fetch historical results from database
    // For now, return empty array
    res.json([]);
  } catch (error) {
    logger.error("[PreFlight] Error fetching history:", error);
    res.status(500).json({ error: "Failed to fetch check history" });
  }
});

export default router;
