import { Router } from "express";
import * as storage from '../../../../server/storage';
import { logger } from "../logger";

const router = Router();

// Publicly available topology data for verification purposes
router.get("/nodes", async (_req, res) => {
  try {
    const nodes = await storage.getAllJurisdictionNodes();
    res.json(nodes);
  } catch (error) {
    logger.error("Error fetching jurisdiction nodes:", error);
    res.status(500).json({ error: "Failed to fetch jurisdiction nodes" });
  }
});

router.get("/edges", async (_req, res) => {
  try {
    const edges = await storage.getAllLicensingEdges();
    res.json(edges);
  } catch (error) {
    logger.error("Error fetching licensing edges:", error);
    res.status(500).json({ error: "Failed to fetch licensing edges" });
  }
});

router.get("/pathways", async (_req, res) => {
  try {
    const pathways = await storage.getAllMarketAccessPathways();
    res.json(pathways);
  } catch (error) {
    logger.error("Error fetching market access pathways:", error);
    res.status(500).json({ error: "Failed to fetch market access pathways" });
  }
});

router.get("/pathways/:code", async (req, res) => {
  try {
    const data = await storage.getPathWithSteps(req.params.code);
    if (!data) {
      return res.status(404).json({ error: "Pathway not found" });
    }
    res.json(data);
  } catch (error) {
    logger.error(`Error fetching pathway ${req.params.code}:`, error);
    res.status(500).json({ error: "Failed to fetch pathway details" });
  }
});

// Admin-only trigger to re-seed (guarded by middleware in routes.ts)
router.post("/seed", async (_req, res) => {
  try {
    await storage.seedJurisdictionMesh();
    res.json({ message: "Jurisdiction Mesh seeded successfully" });
  } catch (error) {
    logger.error("Error seeding jurisdiction mesh:", error);
    res.status(500).json({ error: "Failed to seed jurisdiction mesh" });
  }
});

export default router;
