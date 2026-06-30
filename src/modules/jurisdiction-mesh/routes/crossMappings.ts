import { Router, Request, Response } from "express";
import { crossMappingStorage } from "../storage/crossMappingStorage";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";

const router = Router();

/**
 * Cross-Framework Mappings API
 * 
 * Provides global reference data for control equivalences between frameworks.
 */

// GET /api/cross-framework-mappings
// Query params: sourceFramework, targetFramework, strength, sourceControlId
router.get("/", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
  const { sourceFramework, targetFramework, strength, sourceControlId } = req.query as Record<string, string | undefined>;
  
  const mappings = await crossMappingStorage.getMappings({
    sourceFramework,
    targetFramework,
    strength: strength as any,
    sourceControlId
  });

  res.json(mappings);
}));

// GET /api/cross-framework-mappings/frameworks
// Returns the distinct framework names that have mappings
router.get("/frameworks", isAuthenticated, asyncHandler(async (_req: Request, res: Response) => {
  const frameworks = await crossMappingStorage.getAvailableFrameworks();
  res.json(frameworks);
}));

// GET /api/cross-framework-mappings/pair
// Returns all mappings between two specific frameworks (bidirectional)
router.get("/pair", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
  const { frameworkA, frameworkB } = req.query as Record<string, string | undefined>;
  
  if (!frameworkA || !frameworkB) {
    return res.status(400).json({ error: "frameworkA and frameworkB are required" });
  }

  const mappings = await crossMappingStorage.getMappingPair(frameworkA, frameworkB);
  res.json(mappings);
}));

// POST /api/cross-framework-mappings/seed
// Admin only: Trigger seeding of mappings
router.post("/seed", isAuthenticated, asyncHandler(async (_req: Request, res: Response) => {
  // TODO: Add admin role check
  await crossMappingStorage.seedMappings();
  res.json({ message: "Cross-Framework Mappings seeded successfully" });
}));

export default router;
