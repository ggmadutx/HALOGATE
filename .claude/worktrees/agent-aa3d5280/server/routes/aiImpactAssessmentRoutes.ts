import { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { AiImpactAssessmentService } from "../services/aiImpactAssessmentService";
import { logger } from "../logger";
import { aiImpactAssessmentsInsertSchema } from "@shared/schema";
import { getSecureOrgProfileIdFromDb } from "../lib/secureOrgProfile";
import { asyncHandler } from "../asyncHandler";

export function registerAiImpactAssessmentRoutes(app: Express) {
  /**
   * GET /api/privacy/ai-impact-assessments
   * List all AI impact assessments for the organization
   */
  app.get(
    "/api/privacy/ai-impact-assessments",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const assessments = await AiImpactAssessmentService.getAssessments(orgProfileId);
      res.json(assessments);
    })
  );

  /**
   * POST /api/privacy/ai-impact-assessments
   * Create a new AI impact assessment
   */
  app.post(
    "/api/privacy/ai-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    validateBody(aiImpactAssessmentsInsertSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const assessment = await AiImpactAssessmentService.createAssessment({
        ...req.body,
        orgProfileId,
        assessedBy: (req as any).dbUser?.id,
      });

      await logAuditEvent(
        req,
        "CREATE",
        "ai_impact_assessment",
        assessment.id,
        `Created AI impact assessment: ${assessment.name}`
      );

      res.status(201).json(assessment);
    })
  );

  /**
   * GET /api/privacy/ai-impact-assessments/:id
   */
  app.get(
    "/api/privacy/ai-impact-assessments/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const assessment = await AiImpactAssessmentService.getAssessmentById(
        req.params.id,
        orgProfileId
      );
      if (!assessment) return res.status(404).json({ error: "Assessment not found" });

      res.json(assessment);
    })
  );

  /**
   * PATCH /api/privacy/ai-impact-assessments/:id
   */
  app.patch(
    "/api/privacy/ai-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const updated = await AiImpactAssessmentService.updateAssessment(
        req.params.id,
        orgProfileId,
        req.body
      );
      if (!updated) return res.status(404).json({ error: "Assessment not found" });

      await logAuditEvent(
        req,
        "UPDATE",
        "ai_impact_assessment",
        updated.id,
        `Updated AI impact assessment: ${updated.name}`
      );

      res.json(updated);
    })
  );

  /**
   * DELETE /api/privacy/ai-impact-assessments/:id
   */
  app.delete(
    "/api/privacy/ai-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const deleted = await AiImpactAssessmentService.deleteAssessment(
        req.params.id,
        orgProfileId
      );
      if (!deleted) return res.status(404).json({ error: "Assessment not found" });

      await logAuditEvent(
        req,
        "DELETE",
        "ai_impact_assessment",
        req.params.id,
        `Deleted AI impact assessment: ${req.params.id}`
      );

      res.json({ success: true });
    })
  );

  /**
   * POST /api/privacy/ai-impact-assessments/:id/analyze
   * Trigger Griot Reasoning for a specific AI assessment
   */
  app.post(
    "/api/privacy/ai-impact-assessments/:id/analyze",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const assessment = await AiImpactAssessmentService.performGriotAnalysis(
        req.params.id,
        orgProfileId
      );

      await logAuditEvent(
        req,
        "ANALYZE",
        "ai_impact_assessment",
        assessment.id,
        `Performed Griot Analysis on AI assessment: ${assessment.name}`
      );

      res.json(assessment);
    })
  );
}
