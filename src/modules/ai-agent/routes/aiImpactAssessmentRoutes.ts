import { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { AiImpactAssessmentService } from "../services/aiImpactAssessmentService";
import { logger } from "../logger";
import { aiImpactAssessmentsInsertSchema } from "@shared/schema";
import { getSecureOrgProfileIdFromDb } from "../lib/secureOrgProfile";
import { asyncHandler } from "../asyncHandler";
import { storage } from '../../../../server/storage';
import { AssessmentWorkflowService } from "../services/assessmentWorkflowService";

async function resolveAiActor(req: Request) {
  const claims = (req.user as any)?.claims;
  const sub = claims?.sub;
  if (!sub) return null;
  let dbUser: any = null;
  try {
    dbUser = await (storage as any).getUser?.(sub);
  } catch {
    /* ignore */
  }
  return {
    id: sub,
    role: dbUser?.role || claims.role,
    email: dbUser?.email || claims.email,
    name: dbUser?.fullName || dbUser?.email || claims.email,
  };
}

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
    }),
  );

  /**
   * POST /api/privacy/ai-impact-assessments
   * Create a new AI impact assessment
   */
  app.post(
    "/api/privacy/ai-impact-assessments",
    isAuthenticated,
    requireRole(
      "admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "ai_governance_officer",
      "privacy_officer",
    ),
    validateBody(aiImpactAssessmentsInsertSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const actor = await resolveAiActor(req);
      if (!orgProfileId || !actor)
        return res.status(403).json({ error: "Organization context required" });

      const assessment = await AiImpactAssessmentService.createAssessment({
        ...req.body,
        orgProfileId,
        assessedBy: actor.id,
        createdBy: actor.id,
        status: "draft",
      });

      await AssessmentWorkflowService.recordTransition({
        orgProfileId,
        assessmentType: "aiia",
        assessmentId: assessment.id,
        fromStatus: null,
        toStatus: "draft",
        user: actor,
        reason: "Created",
        req,
      });

      res.status(201).json(assessment);
    }),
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
        orgProfileId,
      );
      if (!assessment) return res.status(404).json({ error: "Assessment not found" });

      res.json(assessment);
    }),
  );

  /**
   * PATCH /api/privacy/ai-impact-assessments/:id
   */
  app.patch(
    "/api/privacy/ai-impact-assessments/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "ai_governance_officer",
      "privacy_officer",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const actor = await resolveAiActor(req);
      if (!orgProfileId || !actor)
        return res.status(403).json({ error: "Organization context required" });

      const existing = await AiImpactAssessmentService.getAssessmentById(
        req.params.id,
        orgProfileId,
      );
      if (!existing) return res.status(404).json({ error: "Assessment not found" });

      const updateData: any = { ...req.body };
      const fromStatus = (existing as any).status;
      const targetStatus = updateData.status;
      const isApprovalTransition =
        targetStatus === "approved" || targetStatus === "approved_with_conditions";
      const isRejectionTransition = targetStatus === "rejected";
      const isStatusChange = !!targetStatus && targetStatus !== fromStatus;

      if ((existing as any).lockedAt && targetStatus !== "archived") {
        return res.status(409).json({
          error: "AIIA is locked after approval. Material-change re-open required.",
          code: "RECORD_LOCKED",
        });
      }

      if (isApprovalTransition) {
        try {
          const { integrityHash } = AssessmentWorkflowService.enforceApprovalGate({
            assessmentType: "aiia",
            record: existing,
            user: actor,
            toStatus: targetStatus,
          });
          const patch = AssessmentWorkflowService.buildApprovalPatch(
            actor,
            integrityHash!,
            targetStatus,
          );
          Object.assign(updateData, patch);
        } catch (gateErr: any) {
          return res
            .status(gateErr.statusCode || 403)
            .json({ error: gateErr.message, code: gateErr.code });
        }
      } else if (isRejectionTransition) {
        if ((existing as any).createdBy === actor.id || (existing as any).assessedBy === actor.id) {
          return res
            .status(403)
            .json({
              error: "Creator/assessor cannot reject own assessment",
              code: "SEGREGATION_OF_DUTIES",
            });
        }
        const reason = updateData.rejectionReason || updateData.reason;
        if (!reason || String(reason).trim().length < 5) {
          return res.status(422).json({ error: "Rejection reason (min 5 chars) is required" });
        }
      }

      const updated = await AiImpactAssessmentService.updateAssessment(
        req.params.id,
        orgProfileId,
        updateData,
      );
      if (!updated) return res.status(404).json({ error: "Assessment not found" });

      if (isStatusChange) {
        await AssessmentWorkflowService.recordTransition({
          orgProfileId,
          assessmentType: "aiia",
          assessmentId: updated.id,
          fromStatus,
          toStatus: targetStatus,
          user: actor,
          reason: updateData.reason || updateData.rejectionReason,
          req,
        });
      }

      res.json(updated);
    }),
  );

  /**
   * DELETE /api/privacy/ai-impact-assessments/:id
   */
  app.delete(
    "/api/privacy/ai-impact-assessments/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "ai_governance_officer",
      "privacy_officer",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const existing = await AiImpactAssessmentService.getAssessmentById(
        req.params.id,
        orgProfileId,
      );
      if (!existing) return res.status(404).json({ error: "Assessment not found" });
      if ((existing as any).lockedAt) {
        return res.status(409).json({
          error: "Approved AIIA is immutable. Archive instead of delete.",
          code: "RECORD_LOCKED",
        });
      }

      const deleted = await AiImpactAssessmentService.deleteAssessment(req.params.id, orgProfileId);
      if (!deleted) return res.status(404).json({ error: "Assessment not found" });

      await logAuditEvent(
        req,
        "DELETE",
        "ai_impact_assessment",
        req.params.id,
        `Deleted AI impact assessment: ${req.params.id}`,
      );

      res.json({ success: true });
    }),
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
        orgProfileId,
      );

      await logAuditEvent(
        req,
        "ANALYZE",
        "ai_impact_assessment",
        assessment.id,
        `Performed Griot Analysis on AI assessment: ${assessment.name}`,
      );

      res.json(assessment);
    }),
  );
}
