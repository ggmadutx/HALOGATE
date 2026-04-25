/**
 * Enterprise Privacy Features Routes
 *
 * Handles enterprise-level privacy features including:
 * - Regulatory hierarchy
 * - Legal basis justifications
 * - Legitimate interest assessments
 * - Cross-references
 * - Enterprise controls
 * - Breach incidents
 * - Consent preferences
 * - Transfer impact assessments
 */

import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import {
  createValidateBody as validateBody,
  paginateArray,
  createPaginatedResponse,
} from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import { db } from "../db";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import {
  insertRegulatoryHierarchySchema,
  insertLegalBasisJustificationSchema,
  insertLegitimateInterestAssessmentSchema,
  insertRegulatoryCrossReferenceSchema,
  insertEnterpriseControlSchema,
  insertBreachIncidentSchema,
  insertConsentPreferenceSchema,
  insertTransferImpactAssessmentSchema,
} from "@shared/schema";
import {
  euAdequacyDecisionsReferenceData,
  countryRiskProfilesReferenceData,
  sccModulesReferenceData,
  supplementaryMeasuresTemplatesReferenceData,
  tiaAssessmentQuestionsReferenceData,
} from "../seeds/enterpriseSeedData";
import { AuditLogService } from "../services/auditLogService";
import {
  AssessmentWorkflowService,
  type AssessmentType,
} from "../services/assessmentWorkflowService";
import { eq, and } from "drizzle-orm";
import {
  aiImpactAssessments,
  dpias,
  privacyImpactAssessments,
  transferImpactAssessments,
} from "@shared/schema";
import { legitimateInterestAssessments } from "@shared/schema/enterprise-modules";

/**
 * Real audit-log emitter.  Replaces the previous no-op stub so that every
 * mutating enterprise route now emits a hash-chained audit event
 * (SOC 2 CC7.2, ISO 27001 A.8.15, NDPR Sec 2.6).
 */
async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    const user = req.user as any;
    const sub = user?.claims?.sub;
    let dbUser: any = null;
    if (sub) {
      try {
        dbUser = await storage.getUser(sub);
      } catch {
        // ignore – audit log will record what we have
      }
    }
    await AuditLogService.log({
      orgProfileId: dbUser?.orgProfileId,
      userId: sub,
      userName: dbUser?.email || user?.claims?.email,
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      details: details as any,
      ipAddress: (req.headers["x-forwarded-for"] as string) || req.ip,
      userAgent: req.headers["user-agent"],
      severity: action.toLowerCase().includes("delete")
        ? "warning"
        : action.toLowerCase().includes("approve") || action.toLowerCase().includes("reject")
          ? "warning"
          : "info",
    });
  } catch (err: any) {
    logger.error(`[enterprise.logAuditEvent] failed: ${err.message}`);
  }
}

/**
 * Resolve the authenticated user for workflow-service calls.  Pulls the
 * org-scoped role from the user record so segregation-of-duties gates
 * can compare against the live database role rather than a session claim
 * (which may be stale).
 */
async function resolveActor(req: Request): Promise<{
  id: string;
  role?: string;
  email?: string;
  name?: string;
} | null> {
  const claims = (req.user as any)?.claims;
  const sub = claims?.sub;
  if (!sub) return null;
  let dbUser: any = null;
  try {
    dbUser = await storage.getUser(sub);
  } catch {
    // fall back to claims
  }
  return {
    id: sub,
    role: dbUser?.role || claims.role,
    email: dbUser?.email || claims.email,
    name: dbUser?.fullName || dbUser?.email || claims.email,
  };
}

/**
 * Tenant isolation helper — resolves the authenticated user's orgProfileId.
 * Returns null if the request has no resolvable org context.
 */
async function getRequestOrgId(req: Request): Promise<string | null> {
  const user = req.user as any;
  const sub = user?.claims?.sub;
  if (!sub) return null;
  const dbUser = await storage.getUser(sub);
  return dbUser?.orgProfileId || null;
}

/**
 * Tenant isolation guard for `:id`-style enterprise routes.
 *
 * Loads a record via `fetcher`, verifies it belongs to the caller's org,
 * and writes a 404 response (NOT 403 — avoids existence leak via id enumeration)
 * if either: no org context, record absent, or cross-tenant access attempted.
 *
 * Usage:
 *   const owned = await loadOwnedRecord(req, res, () => storage.getXById(id), "X");
 *   if (!owned) return;          // response already sent
 *   // owned.record  -> the record (typed)
 *   // owned.orgProfileId -> caller's org id
 *
 * SOC 2 controls: CC6.1, CC6.6, CC6.8 | GDPR Art. 5(1)(f), 32 | NDPR Sec 2.6
 */
async function loadOwnedRecord<T extends { orgProfileId?: string | null }>(
  req: Request,
  res: Response,
  fetcher: () => Promise<T | undefined | null>,
  notFoundLabel: string,
): Promise<{ record: T; orgProfileId: string } | null> {
  const orgProfileId = await getRequestOrgId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "Organization context required" });
    return null;
  }
  const record = await fetcher();
  if (!record || record.orgProfileId !== orgProfileId) {
    res.status(404).json({ error: `${notFoundLabel} not found` });
    return null;
  }
  return { record, orgProfileId };
}

export function registerEnterpriseRoutes(app: Express): void {
  logger.info("[Routes] Registering enterprise routes");

  // ===== Enterprise Privacy Features API Routes =====

  // --- Regulatory Hierarchy ---
  app.get(
    "/api/enterprise/regulatory-hierarchy",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        let hierarchy = await storage.getRegulatoryHierarchyByOrg(orgProfileId);

        // Auto-seed if no data exists and user has a valid org profile
        if (hierarchy.length === 0 && orgProfileId) {
          try {
            await storage.seedRegulatoryHierarchy(orgProfileId);
            hierarchy = await storage.getRegulatoryHierarchyByOrg(orgProfileId);
          } catch (seedError) {
            logger.info("Auto-seed skipped or failed:", seedError);
          }
        }

        res.json(hierarchy);
      } catch (error) {
        logger.error("Error fetching regulatory hierarchy:", error);
        res.status(500).json({ error: "Failed to fetch regulatory hierarchy" });
      }
    },
  );

  app.post(
    "/api/enterprise/regulatory-hierarchy",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertRegulatoryHierarchySchema),
    async (req: Request, res: Response) => {
      try {
        const hierarchy = await storage.createRegulatoryHierarchy(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_hierarchy",
          hierarchy.id,
          hierarchy.regulationName,
        );
        res.status(201).json(hierarchy);
      } catch (error) {
        logger.error("Error creating regulatory hierarchy:", error);
        res.status(500).json({ error: "Failed to create regulatory hierarchy" });
      }
    },
  );

  app.get(
    "/api/enterprise/regulatory-hierarchy/level/:level",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        const hierarchy = await storage.getRegulatoryHierarchyByLevel(
          req.params.level,
          orgProfileId,
        );
        res.json(hierarchy);
      } catch (error) {
        logger.error("Error fetching regulatory hierarchy by level:", error);
        res.status(500).json({ error: "Failed to fetch regulatory hierarchy" });
      }
    },
  );

  app.post(
    "/api/enterprise/regulatory-hierarchy/seed",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        await storage.seedRegulatoryHierarchy(orgProfileId);
        await logAuditEvent(req, "SEED", "regulatory_hierarchy", null, "Regulatory Hierarchy Seed");
        res.json({ success: true, message: "Regulatory hierarchy data seeded successfully" });
      } catch (error) {
        logger.error("Error seeding regulatory hierarchy:", error);
        res.status(500).json({ error: "Failed to seed regulatory hierarchy" });
      }
    },
  );

  // --- Legal Basis Justifications ---
  app.get(
    "/api/enterprise/legal-basis-justifications",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        const justifications = await storage.getLegalBasisJustifications(orgProfileId);
        res.json(justifications);
      } catch (error) {
        logger.error("Error fetching legal basis justifications:", error);
        res.status(500).json({ error: "Failed to fetch legal basis justifications" });
      }
    },
  );

  app.post(
    "/api/enterprise/legal-basis-justifications",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertLegalBasisJustificationSchema),
    async (req: Request, res: Response) => {
      try {
        const justification = await storage.createLegalBasisJustification(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "legal_basis_justification",
          justification.id,
          justification.processingActivityName,
        );
        res.status(201).json(justification);
      } catch (error) {
        logger.error("Error creating legal basis justification:", error);
        res.status(500).json({ error: "Failed to create legal basis justification" });
      }
    },
  );

  app.get(
    "/api/enterprise/legal-basis-justifications/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getLegalBasisJustificationById(req.params.id),
          "Legal basis justification",
        );
        if (!owned) return;
        res.json(owned.record);
      } catch (error) {
        logger.error("Error fetching legal basis justification:", error);
        res.status(500).json({ error: "Failed to fetch legal basis justification" });
      }
    },
  );

  app.patch(
    "/api/enterprise/legal-basis-justifications/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getLegalBasisJustificationById(req.params.id),
          "Legal basis justification",
        );
        if (!owned) return;
        // Strip orgProfileId from body to prevent re-assignment to another tenant
        const { orgProfileId: _ignored, ...safeBody } = req.body || {};
        const justification = await storage.updateLegalBasisJustification(req.params.id, safeBody);
        await logAuditEvent(
          req,
          "UPDATE",
          "legal_basis_justification",
          justification.id,
          justification.processingActivityName,
        );
        res.json(justification);
      } catch (error) {
        logger.error("Error updating legal basis justification:", error);
        res.status(500).json({ error: "Failed to update legal basis justification" });
      }
    },
  );

  // --- Legitimate Interest Assessments (LIA) ---
  app.get("/api/enterprise/lia", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || "";
      const assessments = await storage.getLegitimateInterestAssessments(orgProfileId);
      res.json(assessments);
    } catch (error) {
      logger.error("Error fetching LIAs:", error);
      res.status(500).json({ error: "Failed to fetch legitimate interest assessments" });
    }
  });

  app.post(
    "/api/enterprise/lia",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "dpo", "privacy_officer"),
    validateBody(insertLegitimateInterestAssessmentSchema),
    async (req: Request, res: Response) => {
      try {
        const actor = await resolveActor(req);
        const orgProfileId = await getRequestOrgId(req);
        if (!actor || !orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const assessment = await storage.createLegitimateInterestAssessment({
          ...req.body,
          orgProfileId,
          createdBy: actor.id,
          assessedBy: req.body.assessedBy || actor.id,
          status: "draft",
        });
        await AssessmentWorkflowService.recordTransition({
          orgProfileId,
          assessmentType: "lia",
          assessmentId: assessment.id,
          fromStatus: null,
          toStatus: "draft",
          user: actor,
          reason: "Created",
          req,
        });
        res.status(201).json(assessment);
      } catch (error: any) {
        logger.error("Error creating LIA:", error);
        res.status(500).json({ error: "Failed to create legitimate interest assessment" });
      }
    },
  );

  app.get("/api/enterprise/lia/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const owned = await loadOwnedRecord(
        req,
        res,
        () => storage.getLegitimateInterestAssessmentById(req.params.id),
        "Legitimate interest assessment",
      );
      if (!owned) return;
      res.json(owned.record);
    } catch (error) {
      logger.error("Error fetching LIA:", error);
      res.status(500).json({ error: "Failed to fetch legitimate interest assessment" });
    }
  });

  app.patch(
    "/api/enterprise/lia/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "dpo", "privacy_officer"),
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getLegitimateInterestAssessmentById(req.params.id),
          "Legitimate interest assessment",
        );
        if (!owned) return;
        AssessmentWorkflowService.requireUnlocked(owned.record);
        // Strip protected workflow fields – they may only change via dedicated endpoints
        const {
          orgProfileId: _ignored,
          status: _statusIgnored,
          approvedBy: _ab,
          approvedAt: _aa,
          approverRoleSnapshot: _ars,
          lockedAt: _la,
          lockedBy: _lb,
          integrityHash: _ih,
          hashAnchorTxId: _ht,
          hashAnchorAt: _hta,
          previousVersionId: _pv,
          ...safeBody
        } = req.body || {};
        const assessment = await storage.updateLegitimateInterestAssessment(
          req.params.id,
          safeBody,
        );
        await logAuditEvent(
          req,
          "UPDATE",
          "legitimate_interest_assessment",
          assessment.id,
          assessment.processingActivityName,
        );
        res.json(assessment);
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error updating LIA:", error);
        res.status(500).json({ error: "Failed to update legitimate interest assessment" });
      }
    },
  );

  // Submit-for-approval moves status from draft → pending_approval (no role gate beyond auth)
  app.post(
    "/api/enterprise/lia/:id/submit",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getLegitimateInterestAssessmentById(req.params.id),
          "Legitimate interest assessment",
        );
        if (!owned) return;
        const actor = await resolveActor(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        AssessmentWorkflowService.requireUnlocked(owned.record);
        const updated = await storage.updateLegitimateInterestAssessment(req.params.id, {
          status: "pending_approval",
        } as any);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: owned.orgProfileId,
          assessmentType: "lia",
          assessmentId: req.params.id,
          fromStatus: owned.record.status,
          toStatus: "pending_approval",
          user: actor,
          reason: req.body?.reason,
          req,
        });
        res.json(updated);
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error submitting LIA:", error);
        res.status(500).json({ error: "Failed to submit LIA for approval" });
      }
    },
  );

  app.post(
    "/api/enterprise/lia/:id/approve",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_officer"),
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getLegitimateInterestAssessmentById(req.params.id),
          "Legitimate interest assessment",
        );
        if (!owned) return;
        const actor = await resolveActor(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        const targetStatus = req.body?.withConditions ? "approved_with_conditions" : "approved";
        const { integrityHash } = AssessmentWorkflowService.enforceApprovalGate({
          assessmentType: "lia",
          record: owned.record,
          user: actor,
          toStatus: targetStatus as any,
        });
        const patch = AssessmentWorkflowService.buildApprovalPatch(
          actor,
          integrityHash!,
          targetStatus as any,
        );
        // LIA uses approvalDate (not approvedAt) – map it
        const liaPatch: any = {
          ...patch,
          approvalDate: patch.approvedAt,
          assessmentOutcome: targetStatus,
          conditions: req.body?.conditions ?? owned.record.conditions,
        };
        delete liaPatch.approvedAt;
        const updated = await storage.updateLegitimateInterestAssessment(req.params.id, liaPatch);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: owned.orgProfileId,
          assessmentType: "lia",
          assessmentId: req.params.id,
          fromStatus: owned.record.status,
          toStatus: targetStatus,
          user: actor,
          reason: req.body?.reason || "Approved",
          metadata: { integrityHash },
          req,
        });
        res.json(updated);
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error approving LIA:", error);
        res.status(500).json({ error: "Failed to approve LIA" });
      }
    },
  );

  app.post(
    "/api/enterprise/lia/:id/reject",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_officer"),
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getLegitimateInterestAssessmentById(req.params.id),
          "Legitimate interest assessment",
        );
        if (!owned) return;
        const actor = await resolveActor(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        if (
          (owned.record as any).createdBy === actor.id ||
          (owned.record as any).assessedBy === actor.id
        ) {
          return res
            .status(403)
            .json({
              error: "Creator/assessor cannot reject own assessment",
              code: "SEGREGATION_OF_DUTIES",
            });
        }
        const reason = req.body?.reason;
        if (!reason || String(reason).trim().length < 5) {
          return res.status(422).json({ error: "Rejection reason (min 5 chars) is required" });
        }
        const updated = await storage.updateLegitimateInterestAssessment(req.params.id, {
          status: "rejected",
          assessmentOutcome: "rejected",
        } as any);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: owned.orgProfileId,
          assessmentType: "lia",
          assessmentId: req.params.id,
          fromStatus: owned.record.status,
          toStatus: "rejected",
          user: actor,
          reason,
          req,
        });
        res.json(updated);
      } catch (error: any) {
        logger.error("Error rejecting LIA:", error);
        res.status(500).json({ error: "Failed to reject LIA" });
      }
    },
  );

  // --- Regulatory Cross-References ---
  app.get(
    "/api/enterprise/cross-references",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        let crossRefs = await storage.getRegulatoryCrossReferences();

        // Auto-seed if no data exists
        if (crossRefs.length === 0) {
          try {
            await storage.seedRegulatoryCrossReferences();
            crossRefs = await storage.getRegulatoryCrossReferences();
          } catch (seedError) {
            logger.info("Auto-seed cross-references skipped or failed:", seedError);
          }
        }

        res.json(crossRefs);
      } catch (error) {
        logger.error("Error fetching cross-references:", error);
        res.status(500).json({ error: "Failed to fetch regulatory cross-references" });
      }
    },
  );

  app.post(
    "/api/enterprise/cross-references",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertRegulatoryCrossReferenceSchema),
    async (req: Request, res: Response) => {
      try {
        const crossRef = await storage.createRegulatoryCrossReference(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "regulatory_cross_reference",
          crossRef.id,
          `${crossRef.sourceRegulation} -> ${crossRef.targetRegulation}`,
        );
        res.status(201).json(crossRef);
      } catch (error) {
        logger.error("Error creating cross-reference:", error);
        res.status(500).json({ error: "Failed to create regulatory cross-reference" });
      }
    },
  );

  app.get(
    "/api/enterprise/cross-references/regulation/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const crossRefs = await storage.getRegulatoryCrossReferencesByRegulation(
          req.params.regulation,
        );
        res.json(crossRefs);
      } catch (error) {
        logger.error("Error fetching cross-references by regulation:", error);
        res.status(500).json({ error: "Failed to fetch regulatory cross-references" });
      }
    },
  );

  app.post(
    "/api/enterprise/cross-references/seed",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        await storage.seedRegulatoryCrossReferences();
        await logAuditEvent(
          req,
          "SEED",
          "regulatory_cross_reference",
          null,
          "Regulatory Cross-Reference Seed",
        );
        res.json({ success: true, message: "Regulatory cross-references seeded successfully" });
      } catch (error) {
        logger.error("Error seeding cross-references:", error);
        res.status(500).json({ error: "Failed to seed regulatory cross-references" });
      }
    },
  );

  // --- Enterprise Controls ---
  app.get("/api/enterprise/controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || "";

      // Auto-seed if no data exists and user has a valid org profile
      if (orgProfileId) {
        try {
          await storage.seedEnterpriseControls(orgProfileId);
        } catch (seedError) {
          logger.info("Auto-seed enterprise controls skipped or failed:", seedError);
        }
      }

      const controls = await storage.getEnterpriseControls(orgProfileId);
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(controls, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(controls);
    } catch (error) {
      logger.error("Error fetching enterprise controls:", error);
      res.status(500).json({ error: "Failed to fetch enterprise controls" });
    }
  });

  app.post(
    "/api/enterprise/controls",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertEnterpriseControlSchema),
    async (req: Request, res: Response) => {
      try {
        const control = await storage.createEnterpriseControl(req.body);
        await logAuditEvent(req, "CREATE", "enterprise_control", control.id, control.controlName);
        res.status(201).json(control);
      } catch (error) {
        logger.error("Error creating enterprise control:", error);
        res.status(500).json({ error: "Failed to create enterprise control" });
      }
    },
  );

  app.get("/api/enterprise/controls/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const owned = await loadOwnedRecord(
        req,
        res,
        () => storage.getEnterpriseControlById(req.params.id),
        "Enterprise control",
      );
      if (!owned) return;
      res.json(owned.record);
    } catch (error) {
      logger.error("Error fetching enterprise control:", error);
      res.status(500).json({ error: "Failed to fetch enterprise control" });
    }
  });

  app.patch(
    "/api/enterprise/controls/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getEnterpriseControlById(req.params.id),
          "Enterprise control",
        );
        if (!owned) return;

        // Sovereign Affirmation Lock - Phase 7.5
        // This prevents manual toggling of compliance modules during the 48-hour burn-in.
        await burnInTelemetryService.enforceLock(
          owned.orgProfileId,
          "Compliance Power Module Toggle",
        );

        const { orgProfileId: _ignored, ...safeBody } = req.body || {};
        const control = await storage.updateEnterpriseControl(req.params.id, safeBody);
        await logAuditEvent(req, "UPDATE", "enterprise_control", control.id, control.controlName);
        res.json(control);
      } catch (error) {
        logger.error("Error updating enterprise control:", error);
        res.status(500).json({ error: "Failed to update enterprise control" });
      }
    },
  );

  // --- Breach Incidents ---
  app.get(
    "/api/enterprise/breach-incidents",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        const incidents = await storage.getBreachIncidents(orgProfileId);
        if (req.query.page !== undefined) {
          const page = Math.max(1, parseInt(req.query.page as string) || 1);
          const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
          const { paginatedItems, totalCount } = paginateArray(incidents, page, limit);
          return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
        }
        res.json(incidents);
      } catch (error) {
        logger.error("Error fetching breach incidents:", error);
        res.status(500).json({ error: "Failed to fetch breach incidents" });
      }
    },
  );

  app.post(
    "/api/enterprise/breach-incidents",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertBreachIncidentSchema),
    async (req: Request, res: Response) => {
      try {
        const incident = await storage.createBreachIncident(req.body);
        await logAuditEvent(req, "CREATE", "breach_incident", incident.id, incident.incidentTitle);
        res.status(201).json(incident);
      } catch (error) {
        logger.error("Error creating breach incident:", error);
        res.status(500).json({ error: "Failed to create breach incident" });
      }
    },
  );

  app.get(
    "/api/enterprise/breach-incidents/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getBreachIncidentById(req.params.id),
          "Breach incident",
        );
        if (!owned) return;
        res.json(owned.record);
      } catch (error) {
        logger.error("Error fetching breach incident:", error);
        res.status(500).json({ error: "Failed to fetch breach incident" });
      }
    },
  );

  app.patch(
    "/api/enterprise/breach-incidents/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        // Tenant ownership check FIRST (before any state mutation logic).
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getBreachIncidentById(req.params.id),
          "Breach incident",
        );
        if (!owned) return;
        const existingIncident = owned.record;

        // Strip orgProfileId from body to prevent re-tenanting.
        const { orgProfileId: _ignored, ...updateData } = req.body || {};

        // HIGH FIX #6: Data Subject Count Validation for Breach Notifications
        const finalData = { ...existingIncident, ...updateData };
        const validationErrors: string[] = [];

        // Require data subject count before sending notifications
        const isNotifyingAuthority =
          updateData.authorityNotifiedAt && !existingIncident.authorityNotifiedAt;
        const isNotifyingIndividuals =
          updateData.individualsNotifiedAt && !existingIncident.individualsNotifiedAt;
        const isMarkingAuthorityRequired =
          updateData.authorityNotificationRequired === true &&
          !existingIncident.authorityNotificationRequired;
        const isMarkingIndividualRequired =
          updateData.individualNotificationRequired === true &&
          !existingIncident.individualNotificationRequired;

        if (
          isNotifyingAuthority ||
          isNotifyingIndividuals ||
          isMarkingAuthorityRequired ||
          isMarkingIndividualRequired
        ) {
          if (!finalData.dataSubjectsAffected || finalData.dataSubjectsAffected <= 0) {
            validationErrors.push(
              "Data subjects affected count is required before sending notifications (GDPR Article 33(3)(b))",
            );
          }

          if (
            !finalData.dataCategories ||
            (Array.isArray(finalData.dataCategories) && finalData.dataCategories.length === 0)
          ) {
            validationErrors.push(
              "Data categories are required before sending notifications (GDPR Article 33(3)(a))",
            );
          }

          if (
            !finalData.dataSubjectCategories ||
            (Array.isArray(finalData.dataSubjectCategories) &&
              finalData.dataSubjectCategories.length === 0)
          ) {
            validationErrors.push(
              "Data subject categories are required before sending notifications (GDPR Article 33(3)(b))",
            );
          }

          if (isNotifyingAuthority || isMarkingAuthorityRequired) {
            if (!finalData.containmentActions || finalData.containmentActions.trim().length < 20) {
              validationErrors.push(
                "Containment actions description required for authority notification (minimum 20 characters) (GDPR Article 33(3)(c))",
              );
            }
          }

          if (isNotifyingIndividuals || isMarkingIndividualRequired) {
            if (!finalData.riskToRights || finalData.riskToRights === "unlikely") {
              validationErrors.push(
                "Individual notification is only required when risk to data subjects' rights is 'possible', 'likely', or 'high' (GDPR Article 34)",
              );
            }

            if (!finalData.notificationMethod || finalData.notificationMethod.trim().length === 0) {
              validationErrors.push(
                "Notification method must be specified for individual notifications (email, letter, etc.)",
              );
            }
          }
        }

        if (validationErrors.length > 0) {
          return res.status(400).json({
            error: "Cannot send breach notification without required information",
            validationErrors,
            message:
              "GDPR Articles 33-34 require specific information before notifying authorities or individuals",
            requiredFields: {
              dataSubjectsAffected: finalData.dataSubjectsAffected || null,
              dataCategories: finalData.dataCategories || [],
              dataSubjectCategories: finalData.dataSubjectCategories || [],
              containmentActions: finalData.containmentActions?.substring(0, 50) || null,
            },
          });
        }

        const incident = await storage.updateBreachIncident(req.params.id, updateData);
        await logAuditEvent(req, "UPDATE", "breach_incident", incident.id, incident.incidentTitle);
        res.json(incident);
      } catch (error) {
        logger.error("Error updating breach incident:", error);
        res.status(500).json({ error: "Failed to update breach incident" });
      }
    },
  );

  // --- Breach SLA Monitoring (HIPAA Breach Notification Rule — §164.404(b) 60-day deadline) ---
  app.get(
    "/api/enterprise/breach-incidents/:id/sla-status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        // Tenant ownership gate via parent breach record before delegating to monitor service.
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getBreachIncidentById(req.params.id),
          "Breach incident",
        );
        if (!owned) return;

        const { BreachSlaMonitorService } = await import("../services/breachSlaMonitorService");
        const slaStatus = await BreachSlaMonitorService.getBreachSlaStatus(req.params.id);

        if (!slaStatus) {
          return res.status(404).json({
            error: "SLA status not available",
            message: "Breach not found or does not require authority notification",
          });
        }

        res.json(slaStatus);
      } catch (error) {
        logger.error("Error fetching breach SLA status:", error);
        res.status(500).json({ error: "Failed to fetch breach SLA status" });
      }
    },
  );

  app.get(
    "/api/enterprise/breach-incidents/sla/check",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { BreachSlaMonitorService } = await import("../services/breachSlaMonitorService");
        const result = await BreachSlaMonitorService.checkSlaCompliance();

        await logAuditEvent(
          req,
          "CHECK",
          "breach_sla_monitoring",
          null,
          "Manual SLA compliance check",
        );

        res.json({
          ...result,
          message: "SLA compliance check completed",
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error checking breach SLA compliance:", error);
        res.status(500).json({ error: "Failed to check breach SLA compliance" });
      }
    },
  );

  app.get(
    "/api/enterprise/breach-incidents/sla/report",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { BreachSlaMonitorService } = await import("../services/breachSlaMonitorService");
        const report = await BreachSlaMonitorService.generateComplianceReport();

        await logAuditEvent(
          req,
          "REPORT",
          "breach_sla_monitoring",
          null,
          "Generated SLA compliance report",
        );

        res.json(report);
      } catch (error) {
        logger.error("Error generating breach SLA report:", error);
        res.status(500).json({ error: "Failed to generate breach SLA report" });
      }
    },
  );

  // --- Consent Expiry Monitoring (HIGH FIX #7: GDPR Article 7 Compliance) ---
  app.get(
    "/api/enterprise/consent-records/:id/expiry-status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        // Tenant ownership gate via parent consent record before delegating to monitor service.
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getConsentRecord(req.params.id),
          "Consent record",
        );
        if (!owned) return;

        const { ConsentExpiryMonitorService } =
          await import("../services/consentExpiryMonitorService");
        const expiryStatus = await ConsentExpiryMonitorService.getConsentExpiryStatus(
          req.params.id,
        );

        if (!expiryStatus) {
          return res.status(404).json({
            error: "Expiry status not available",
            message: "Consent not found or does not have an expiry date",
          });
        }

        res.json(expiryStatus);
      } catch (error) {
        logger.error("Error fetching consent expiry status:", error);
        res.status(500).json({ error: "Failed to fetch consent expiry status" });
      }
    },
  );

  app.get(
    "/api/enterprise/consent-records/expiry/check",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { ConsentExpiryMonitorService } =
          await import("../services/consentExpiryMonitorService");
        const result = await ConsentExpiryMonitorService.checkConsentExpiry();

        await logAuditEvent(
          req,
          "CHECK",
          "consent_expiry_monitoring",
          null,
          "Manual consent expiry check",
        );

        res.json({
          ...result,
          message: "Consent expiry check completed",
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error checking consent expiry:", error);
        res.status(500).json({ error: "Failed to check consent expiry" });
      }
    },
  );

  app.get(
    "/api/enterprise/consent-records/expiry/report",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { ConsentExpiryMonitorService } =
          await import("../services/consentExpiryMonitorService");
        const report = await ConsentExpiryMonitorService.generateComplianceReport();

        await logAuditEvent(
          req,
          "REPORT",
          "consent_expiry_monitoring",
          null,
          "Generated consent expiry compliance report",
        );

        res.json(report);
      } catch (error) {
        logger.error("Error generating consent expiry report:", error);
        res.status(500).json({ error: "Failed to generate consent expiry report" });
      }
    },
  );

  // --- Breach Notification Requirements ---
  app.get(
    "/api/enterprise/breach-notification-requirements",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const requirements = await storage.getBreachNotificationRequirements();
        res.json(requirements);
      } catch (error) {
        logger.error("Error fetching breach notification requirements:", error);
        res.status(500).json({ error: "Failed to fetch breach notification requirements" });
      }
    },
  );

  app.get(
    "/api/enterprise/breach-notification-requirements/jurisdiction/:jurisdiction",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const requirements = await storage.getBreachNotificationRequirementsByJurisdiction(
          req.params.jurisdiction,
        );
        res.json(requirements);
      } catch (error) {
        logger.error("Error fetching breach notification requirements:", error);
        res.status(500).json({ error: "Failed to fetch breach notification requirements" });
      }
    },
  );

  app.post(
    "/api/enterprise/breach-notification-requirements/seed",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        await storage.seedBreachNotificationRequirements();
        await logAuditEvent(
          req,
          "SEED",
          "breach_notification_requirement",
          null,
          "Breach Notification Requirements Seed",
        );
        res.json({
          success: true,
          message: "Breach notification requirements seeded successfully",
        });
      } catch (error) {
        logger.error("Error seeding breach notification requirements:", error);
        res.status(500).json({ error: "Failed to seed breach notification requirements" });
      }
    },
  );

  // --- Consent Preferences ---
  app.get(
    "/api/enterprise/consent-preferences",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        const preferences = await storage.getConsentPreferences(orgProfileId);
        res.json(preferences);
      } catch (error) {
        logger.error("Error fetching consent preferences:", error);
        res.status(500).json({ error: "Failed to fetch consent preferences" });
      }
    },
  );

  app.post(
    "/api/enterprise/consent-preferences",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    validateBody(insertConsentPreferenceSchema),
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const { orgProfileId: _ignored, ...safeBody } = req.body || {};
        const preference = await storage.createConsentPreference(callerOrgId, safeBody);
        await logAuditEvent(
          req,
          "CREATE",
          "consent_preference",
          preference.id,
          preference.dataSubjectId,
        );
        res.status(201).json(preference);
      } catch (error) {
        logger.error("Error creating consent preference:", error);
        res.status(500).json({ error: "Failed to create consent preference" });
      }
    },
  );

  app.get(
    "/api/enterprise/consent-preferences/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        const preference = await storage.getConsentPreferenceByDataSubject(
          orgProfileId,
          req.params.id,
        );
        if (!preference) {
          return res.status(404).json({ error: "Consent preference not found" });
        }
        res.json(preference);
      } catch (error) {
        logger.error("Error fetching consent preference:", error);
        res.status(500).json({ error: "Failed to fetch consent preference" });
      }
    },
  );

  app.patch(
    "/api/enterprise/consent-preferences/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        // MEDIUM FIX #3: Consent Change History Enforcement
        // Get existing preference to track changes — with tenant ownership check.
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) {
          res.status(403).json({ error: "Organization context required" });
          return;
        }
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getConsentPreferenceById(req.params.id, callerOrgId),
          "Consent preference",
        );
        if (!owned) return;
        const existingPreference: any = owned.record;

        const user = req.user as any;
        const { orgProfileId: _ignored, ...updateData } = req.body || {};

        // Build change history entry
        const changeEntry = {
          date: new Date().toISOString(),
          action: "update",
          changedBy: user?.claims?.sub || "system",
          changes: [] as any[],
          source: req.headers["user-agent"] || "api",
        };

        // Track which fields changed
        const trackableFields = [
          "marketingEmail",
          "marketingSms",
          "marketingPush",
          "marketingPostal",
          "cookieNecessary",
          "cookieAnalytics",
          "cookieMarketing",
          "cookieFunctional",
          "thirdPartySharing",
          "crossBorderTransfer",
          "gpcSignalReceived",
          "gpcHonored",
        ];

        trackableFields.forEach((field) => {
          if (updateData[field] !== undefined && updateData[field] !== existingPreference[field]) {
            changeEntry.changes.push({
              field,
              previousValue: existingPreference[field],
              newValue: updateData[field],
            });
          }
        });

        // Track preferences array changes (more complex)
        if (
          updateData.preferences &&
          JSON.stringify(updateData.preferences) !== JSON.stringify(existingPreference.preferences)
        ) {
          changeEntry.changes.push({
            field: "preferences",
            previousValue: existingPreference.preferences,
            newValue: updateData.preferences,
          });
        }

        // Only append to change history if there are actual changes
        if (changeEntry.changes.length > 0) {
          const existingHistory = existingPreference.changeHistory || [];
          updateData.changeHistory = [...existingHistory, changeEntry];
        }

        // Update lastUpdatedAt
        updateData.lastUpdatedAt = new Date();

        const preference = await storage.updateConsentPreference(
          req.params.id,
          callerOrgId,
          updateData,
        );
        await logAuditEvent(
          req,
          "UPDATE",
          "consent_preference",
          preference.id,
          preference.dataSubjectId,
        );
        res.json(preference);
      } catch (error) {
        logger.error("Error updating consent preference:", error);
        res.status(500).json({ error: "Failed to update consent preference" });
      }
    },
  );

  // --- Transfer Impact Assessments (Enterprise) ---
  app.get(
    "/api/enterprise/transfer-impact-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const tias = await storage.getTias(callerOrgId);
        res.json(tias);
      } catch (error) {
        logger.error("Error fetching transfer impact assessments:", error);
        res.status(500).json({ error: "Failed to fetch transfer impact assessments" });
      }
    },
  );

  app.get(
    "/api/enterprise/transfer-impact-assessments/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getTia(req.params.id, callerOrgId),
          "Transfer impact assessment",
        );
        if (!owned) return;
        res.json(owned.record);
      } catch (error) {
        logger.error("Error fetching transfer impact assessment:", error);
        res.status(500).json({ error: "Failed to fetch transfer impact assessment" });
      }
    },
  );

  app.post(
    "/api/enterprise/transfer-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "dpo", "privacy_officer"),
    validateBody(insertTransferImpactAssessmentSchema),
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        const actor = await resolveActor(req);
        if (!callerOrgId || !actor)
          return res.status(403).json({ error: "Organization context required" });
        const { orgProfileId: _ignored, status: _s, ...safeBody } = req.body || {};
        const tia = await storage.createTia(callerOrgId, {
          ...safeBody,
          createdBy: actor.id,
          status: "draft",
        } as any);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: callerOrgId,
          assessmentType: "tia",
          assessmentId: tia.id,
          fromStatus: null,
          toStatus: "draft",
          user: actor,
          reason: "Created",
          req,
        });
        res.status(201).json(tia);
      } catch (error: any) {
        logger.error("Error creating transfer impact assessment:", error);
        res.status(500).json({ error: "Failed to create transfer impact assessment" });
      }
    },
  );

  app.patch(
    "/api/enterprise/transfer-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "dpo", "privacy_officer"),
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getTia(req.params.id, callerOrgId),
          "Transfer impact assessment",
        );
        if (!owned) return;
        AssessmentWorkflowService.requireUnlocked(owned.record);
        const {
          orgProfileId: _ignored,
          status: _statusIgnored,
          approvedBy: _ab,
          approvedAt: _aa,
          approverRoleSnapshot: _ars,
          lockedAt: _la,
          lockedBy: _lb,
          integrityHash: _ih,
          hashAnchorTxId: _ht,
          hashAnchorAt: _hta,
          previousVersionId: _pv,
          ...safeBody
        } = req.body || {};
        const tia = await storage.updateTia(req.params.id, callerOrgId, safeBody);
        if (!tia) {
          return res.status(404).json({ error: "Transfer impact assessment not found" });
        }
        await logAuditEvent(req, "UPDATE", "transfer_impact_assessment", tia.id, tia.transferName);
        res.json(tia);
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error updating transfer impact assessment:", error);
        res.status(500).json({ error: "Failed to update transfer impact assessment" });
      }
    },
  );

  app.post(
    "/api/enterprise/transfer-impact-assessments/:id/submit",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getTia(req.params.id, callerOrgId),
          "Transfer impact assessment",
        );
        if (!owned) return;
        const actor = await resolveActor(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        AssessmentWorkflowService.requireUnlocked(owned.record);
        const tia = await storage.updateTia(req.params.id, callerOrgId, {
          status: "pending_approval",
        } as any);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: callerOrgId,
          assessmentType: "tia",
          assessmentId: req.params.id,
          fromStatus: (owned.record as any).status,
          toStatus: "pending_approval",
          user: actor,
          reason: req.body?.reason,
          req,
        });
        res.json(tia);
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error submitting TIA:", error);
        res.status(500).json({ error: "Failed to submit TIA" });
      }
    },
  );

  app.post(
    "/api/enterprise/transfer-impact-assessments/:id/approve",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_officer"),
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getTia(req.params.id, callerOrgId),
          "Transfer impact assessment",
        );
        if (!owned) return;
        const actor = await resolveActor(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        const targetStatus = req.body?.withConditions ? "approved_with_conditions" : "approved";
        const { integrityHash } = AssessmentWorkflowService.enforceApprovalGate({
          assessmentType: "tia",
          record: owned.record,
          user: actor,
          toStatus: targetStatus as any,
        });
        const patch = AssessmentWorkflowService.buildApprovalPatch(
          actor,
          integrityHash!,
          targetStatus as any,
        );
        const tiaPatch: any = {
          ...patch,
          transferApproved: true,
          conditions: req.body?.conditions ?? (owned.record as any).conditions,
        };
        const tia = await storage.updateTia(req.params.id, callerOrgId, tiaPatch);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: callerOrgId,
          assessmentType: "tia",
          assessmentId: req.params.id,
          fromStatus: (owned.record as any).status,
          toStatus: targetStatus,
          user: actor,
          reason: req.body?.reason || "Approved",
          metadata: { integrityHash },
          req,
        });
        res.json(tia);
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error approving TIA:", error);
        res.status(500).json({ error: "Failed to approve TIA" });
      }
    },
  );

  app.post(
    "/api/enterprise/transfer-impact-assessments/:id/reject",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_officer"),
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getTia(req.params.id, callerOrgId),
          "Transfer impact assessment",
        );
        if (!owned) return;
        const actor = await resolveActor(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        if ((owned.record as any).createdBy === actor.id) {
          return res
            .status(403)
            .json({ error: "Creator cannot reject own assessment", code: "SEGREGATION_OF_DUTIES" });
        }
        const reason = req.body?.reason;
        if (!reason || String(reason).trim().length < 5) {
          return res.status(422).json({ error: "Rejection reason (min 5 chars) is required" });
        }
        const tia = await storage.updateTia(req.params.id, callerOrgId, {
          status: "rejected",
          transferApproved: false,
        } as any);
        await AssessmentWorkflowService.recordTransition({
          orgProfileId: callerOrgId,
          assessmentType: "tia",
          assessmentId: req.params.id,
          fromStatus: (owned.record as any).status,
          toStatus: "rejected",
          user: actor,
          reason,
          req,
        });
        res.json(tia);
      } catch (error: any) {
        logger.error("Error rejecting TIA:", error);
        res.status(500).json({ error: "Failed to reject TIA" });
      }
    },
  );

  app.delete(
    "/api/enterprise/transfer-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const callerOrgId = await getRequestOrgId(req);
        if (!callerOrgId) return res.status(403).json({ error: "Organization context required" });
        const owned = await loadOwnedRecord(
          req,
          res,
          () => storage.getTia(req.params.id, callerOrgId),
          "Transfer impact assessment",
        );
        if (!owned) return;
        // Locked (approved) records cannot be deleted – only archived.
        AssessmentWorkflowService.requireUnlocked(owned.record);
        const tia = owned.record as any;
        const deleteFn = (storage as any).deleteTia;
        if (typeof deleteFn === "function") {
          await deleteFn.call(storage, req.params.id, callerOrgId);
        }
        await logAuditEvent(
          req,
          "DELETE",
          "transfer_impact_assessment",
          req.params.id,
          tia.transferName,
        );
        res.json({ success: true, message: "Transfer impact assessment deleted" });
      } catch (error: any) {
        if (error?.statusCode) {
          return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        logger.error("Error deleting transfer impact assessment:", error);
        res.status(500).json({ error: "Failed to delete transfer impact assessment" });
      }
    },
  );

  // --- TIA Reference Data (Enterprise) ---
  // These endpoints serve the canonical reference data for Transfer Impact Assessments
  // Reference data is imported at the top of the module from "../tia-reference-data"

  app.get(
    "/api/enterprise/tia-reference/adequacy-decisions",
    isAuthenticated,
    (req: Request, res: Response) => {
      res.json(euAdequacyDecisionsReferenceData);
    },
  );

  app.get(
    "/api/enterprise/tia-reference/country-risk-profiles",
    isAuthenticated,
    (req: Request, res: Response) => {
      res.json(countryRiskProfilesReferenceData);
    },
  );

  app.get(
    "/api/enterprise/tia-reference/scc-modules",
    isAuthenticated,
    (req: Request, res: Response) => {
      res.json(sccModulesReferenceData);
    },
  );

  app.get(
    "/api/enterprise/tia-reference/supplementary-measures",
    isAuthenticated,
    (req: Request, res: Response) => {
      res.json(supplementaryMeasuresTemplatesReferenceData);
    },
  );

  app.get(
    "/api/enterprise/tia-reference/assessment-questions",
    isAuthenticated,
    (req: Request, res: Response) => {
      res.json(tiaAssessmentQuestionsReferenceData);
    },
  );

  // Combined endpoint for all TIA reference data
  app.get("/api/enterprise/tia-reference", isAuthenticated, (req: Request, res: Response) => {
    res.json({
      adequacyDecisions: euAdequacyDecisionsReferenceData,
      countryRiskProfiles: countryRiskProfilesReferenceData,
      sccModules: sccModulesReferenceData,
      supplementaryMeasures: supplementaryMeasuresTemplatesReferenceData,
      assessmentQuestions: tiaAssessmentQuestionsReferenceData,
    });
  });

  /**
   * Approver Inbox – returns all assessments awaiting approval (status =
   * 'pending_approval') across PIA, DPIA, LIA, TIA and AIIA, scoped to the
   * caller's organisation.  Powers the customer-portal "My Approvals" widget
   * and satisfies SOC 2 CC1.4 / ISO 27001 A.5.4 (segregation of approval
   * responsibilities) by giving approvers a single queue.
   */
  app.get(
    "/api/assessments/inbox",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_officer", "ai_governance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.json({ items: [], totalPending: 0 });
      }

      const PENDING = "pending_approval";

      const [piaRows, dpiaRows, liaRows, tiaRows, aiiaRows] = await Promise.all([
        db
          .select()
          .from(privacyImpactAssessments)
          .where(
            and(
              eq(privacyImpactAssessments.orgProfileId, orgProfileId),
              eq(privacyImpactAssessments.status, PENDING as any),
            ),
          ),
        db
          .select()
          .from(dpias)
          .where(and(eq(dpias.orgProfileId, orgProfileId), eq(dpias.status, PENDING as any))),
        db
          .select()
          .from(legitimateInterestAssessments)
          .where(
            and(
              eq(legitimateInterestAssessments.orgProfileId, orgProfileId),
              eq(legitimateInterestAssessments.status, PENDING as any),
            ),
          ),
        db
          .select()
          .from(transferImpactAssessments)
          .where(
            and(
              eq(transferImpactAssessments.orgProfileId, orgProfileId),
              eq(transferImpactAssessments.status, PENDING as any),
            ),
          ),
        db
          .select()
          .from(aiImpactAssessments)
          .where(
            and(
              eq(aiImpactAssessments.orgProfileId, orgProfileId),
              eq(aiImpactAssessments.status, PENDING as any),
            ),
          ),
      ]);

      const items = [
        ...piaRows.map((r: any) => ({
          assessmentType: "pia" as const,
          id: r.id,
          title: r.activityName || r.assessmentNumber || `PIA ${r.id.slice(0, 8)}`,
          submittedAt: r.updatedAt || r.createdAt,
          version: r.version ?? 1,
          requiredApprover: ["dpo", "compliance_officer", "privacy_officer", "admin"],
          route: `/privacy/pia/${r.id}`,
        })),
        ...dpiaRows.map((r: any) => ({
          assessmentType: "dpia" as const,
          id: r.id,
          title: r.processingActivityName || r.assessmentNumber || `DPIA ${r.id.slice(0, 8)}`,
          submittedAt: r.updatedAt || r.createdAt,
          version: r.version ?? 1,
          requiredApprover: ["dpo", "compliance_officer", "privacy_officer", "admin"],
          route: `/privacy/dpia/${r.id}`,
        })),
        ...liaRows.map((r: any) => ({
          assessmentType: "lia" as const,
          id: r.id,
          title: r.processingActivityName || r.assessmentNumber || `LIA ${r.id.slice(0, 8)}`,
          submittedAt: r.updatedAt || r.createdAt,
          version: r.version ?? 1,
          requiredApprover: ["dpo", "compliance_officer", "privacy_officer", "admin"],
          route: `/privacy/lia/${r.id}`,
        })),
        ...tiaRows.map((r: any) => ({
          assessmentType: "tia" as const,
          id: r.id,
          title: r.transferName || `TIA ${r.id.slice(0, 8)}`,
          submittedAt: r.updatedAt || r.createdAt,
          version: r.version ?? 1,
          requiredApprover: ["dpo", "compliance_officer", "privacy_officer", "admin"],
          route: `/privacy/tia/${r.id}`,
        })),
        ...aiiaRows.map((r: any) => ({
          assessmentType: "aiia" as const,
          id: r.id,
          title: r.systemName || r.assessmentNumber || `AIIA ${r.id.slice(0, 8)}`,
          submittedAt: r.updatedAt || r.createdAt,
          version: r.version ?? 1,
          requiredApprover: [
            "ai_governance_officer",
            "dpo",
            "compliance_officer",
            "privacy_officer",
            "admin",
          ],
          route: `/ai-governance/assessments/${r.id}`,
        })),
      ];

      // Newest first
      items.sort((a, b) => {
        const ta = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
        const tb = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
        return tb - ta;
      });

      res.json({
        items,
        totalPending: items.length,
        breakdown: {
          pia: piaRows.length,
          dpia: dpiaRows.length,
          lia: liaRows.length,
          tia: tiaRows.length,
          aiia: aiiaRows.length,
        },
      });
    }),
  );
}
