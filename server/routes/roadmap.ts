import { Router } from "express";
import { complianceRoadmapService } from "../services/complianceRoadmapService";
import { db } from "../db";
import { roadmapTasks } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const router = Router();

/**
 * GET /api/org/:orgId/roadmap
 * Retrieves the compliance roadmap for an organization.
 */
router.get("/:orgId", async (req, res) => {
  try {
    const { orgId } = req.params;
    const tasks = await db
      .select()
      .from(roadmapTasks)
      .where(eq(roadmapTasks.orgProfileId, orgId))
      .orderBy(roadmapTasks.order);

    res.json(tasks);
  } catch (err) {
    logger.error(`[RoadmapRoute] Failed to fetch roadmap`, err);
    res.status(500).json({ error: "Failed to fetch roadmap" });
  }
});

/**
 * POST /api/org/:orgId/roadmap/generate
 * Triggers the automated generation of a compliance roadmap.
 */
router.post("/:orgId/generate", async (req, res) => {
  try {
    const { orgId } = req.params;

    // In a real environment, we'd verify the user has access to this org
    // For this implementation, we assume the middleware handles org scoping

    await complianceRoadmapService.generateRoadmapForOrg(orgId);

    const tasks = await db
      .select()
      .from(roadmapTasks)
      .where(eq(roadmapTasks.orgProfileId, orgId))
      .orderBy(roadmapTasks.order);

    res.json({
      success: true,
      message: "Roadmap generated successfully",
      tasks,
    });
  } catch (err) {
    logger.error(`[RoadmapRoute] Failed to generate roadmap`, err);
    res.status(500).json({ error: "Failed to generate roadmap" });
  }
});

export default router;
