import { Router } from "express";
import { logger } from "../logger";
import { 
  INTEGRATION_CONNECTORS, 
  CONNECTOR_CATEGORIES, 
  getConnectorsByCategory, 
  getConnectorById, 
  getCategoryStats, 
  searchConnectors,
  getConnectorCount
} from "../seeds/integrationConnectorsSeed";

const router = Router();

router.get("/connectors", (req, res) => {
  try {
    const { category, status, tier, search, subcategory, page = "1", limit = "50" } = req.query;
    
    let connectors = [...INTEGRATION_CONNECTORS];
    
    if (search && typeof search === "string") {
      connectors = searchConnectors(search);
    }
    
    if (category && typeof category === "string") {
      connectors = connectors.filter(c => c.category === category);
    }
    
    if (subcategory && typeof subcategory === "string") {
      connectors = connectors.filter(c => c.subcategory === subcategory);
    }
    
    if (status && typeof status === "string") {
      connectors = connectors.filter(c => c.status === status);
    }
    
    if (tier && typeof tier === "string") {
      connectors = connectors.filter(c => c.tier === tier);
    }
    
    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    
    const paginatedConnectors = connectors.slice(startIndex, endIndex);
    
    res.json({
      connectors: paginatedConnectors,
      pagination: {
        total: connectors.length,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(connectors.length / limitNum)
      }
    });
  } catch (error) {
    logger.error("Error fetching connectors:", error);
    res.status(500).json({ error: "Failed to fetch connectors" });
  }
});

router.get("/connectors/:id", (req, res) => {
  try {
    const { id } = req.params;
    const connector = getConnectorById(id);
    
    if (!connector) {
      return res.status(404).json({ error: "Connector not found" });
    }
    
    res.json(connector);
  } catch (error) {
    logger.error("Error fetching connector:", error);
    res.status(500).json({ error: "Failed to fetch connector" });
  }
});

router.get("/categories", (req, res) => {
  try {
    const stats = getCategoryStats();
    const categoriesWithStats = CONNECTOR_CATEGORIES.map(cat => {
      const stat = stats.find(s => s.category === cat.id);
      return {
        ...cat,
        count: stat?.count || 0
      };
    });
    
    res.json({
      categories: categoriesWithStats,
      totalConnectors: getConnectorCount()
    });
  } catch (error) {
    logger.error("Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

router.get("/stats", (req, res) => {
  try {
    const total = getConnectorCount();
    const byStatus = {
      available: INTEGRATION_CONNECTORS.filter(c => c.status === "available").length,
      beta: INTEGRATION_CONNECTORS.filter(c => c.status === "beta").length,
      planned: INTEGRATION_CONNECTORS.filter(c => c.status === "planned").length
    };
    const byTier = {
      essentials: INTEGRATION_CONNECTORS.filter(c => c.tier === "essentials").length,
      starter: INTEGRATION_CONNECTORS.filter(c => c.tier === "starter").length,
      professional: INTEGRATION_CONNECTORS.filter(c => c.tier === "professional").length,
      enterprise: INTEGRATION_CONNECTORS.filter(c => c.tier === "enterprise").length,
      enterprise_plus: INTEGRATION_CONNECTORS.filter(c => c.tier === "enterprise_plus").length
    };
    const categoryStats = getCategoryStats();
    
    res.json({
      total,
      byStatus,
      byTier,
      byCategory: categoryStats
    });
  } catch (error) {
    logger.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;
