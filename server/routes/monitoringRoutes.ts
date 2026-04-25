import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { cache } from "../lib/cache";
import { z } from "zod";
import { eq, and, or, desc, ne, count } from "drizzle-orm";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import {
  insertAuditFindingSchema,
  insertDsarSlaConfigSchema,
  insertKpiMetricSchema,
  insertMaturityAssessmentSchema,
  insertMaturityQuestionSchema,
  insertMaturityResponseSchema,
  insertPiaTemplateSchema,
  insertPrivacyRiskRegisterSchema,
  insertRopaRecordSchema,
  insertTransferImpactAssessmentSchema,
} from "@shared/schema";
import { phase2AutomationService } from "../services/phase2AutomationService";
import { asyncHandler } from "../asyncHandler";
import { onFindingRemediated } from "../services/operationalEvidenceCaptureService";
import { getTenantContext } from "../lib/asyncTenantContext";

export function registerDpaDatasetMonitoringRoutes(app: Express) {
  // --- DPA Expiry Monitoring (HIGH FIX #5: GDPR Article 28 Compliance) ---
  app.get("/api/dpas/:id/expiry-status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DpaExpiryMonitorService } = await import("../services/dpaExpiryMonitorService");
      const expiryStatus = await DpaExpiryMonitorService.getDpaExpiryStatus(req.params.id);

      if (!expiryStatus) {
        return res.status(404).json({
          error: "Expiry status not available",
          message: "DPA not found or has no expiry date set",
        });
      }

      res.json(expiryStatus);
    } catch (error) {
      logger.error("Error fetching DPA expiry status:", error);
      res.status(500).json({ error: "Failed to fetch DPA expiry status" });
    }
  });

  app.get(
    "/api/dpas/expiry/check",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { DpaExpiryMonitorService } = await import("../services/dpaExpiryMonitorService");
        const result = await DpaExpiryMonitorService.checkDpaExpiry();

        await logAuditEvent(req, "CHECK", "dpa_expiry_monitoring", null, "Manual DPA expiry check");

        res.json({
          ...result,
          message: "DPA expiry check completed",
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error checking DPA expiry:", error);
        res.status(500).json({ error: "Failed to check DPA expiry" });
      }
    }),
  );

  app.get(
    "/api/dpas/expiry/report",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { DpaExpiryMonitorService } = await import("../services/dpaExpiryMonitorService");
        const report = await DpaExpiryMonitorService.generateComplianceReport();

        await logAuditEvent(
          req,
          "REPORT",
          "dpa_expiry_monitoring",
          null,
          "Generated DPA expiry compliance report",
        );

        res.json(report);
      } catch (error) {
        logger.error("Error generating DPA expiry report:", error);
        res.status(500).json({ error: "Failed to generate DPA expiry report" });
      }
    }),
  );

  // --- Dataset Expiry Monitoring (30-day advance notifications) ---
  app.get(
    "/api/datasets/:datasetId/expiry-status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { DatasetExpiryMonitorService } =
          await import("../services/datasetExpiryMonitorService");
        const expiryStatus = await DatasetExpiryMonitorService.getDatasetExpiryStatus(
          req.params.datasetId,
        );

        if (!expiryStatus) {
          return res.status(404).json({
            error: "Expiry status not available",
            message: "Dataset not found",
          });
        }

        res.json(expiryStatus);
      } catch (error) {
        logger.error("Error fetching dataset expiry status:", error);
        res.status(500).json({ error: "Failed to fetch dataset expiry status" });
      }
    },
  );

  app.get(
    "/api/datasets/expiry/check",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { DatasetExpiryMonitorService } =
          await import("../services/datasetExpiryMonitorService");
        const result = await DatasetExpiryMonitorService.checkDatasetExpiry();

        await logAuditEvent(
          req,
          "CHECK",
          "dataset_expiry_monitoring",
          null,
          "Manual dataset expiry check",
        );

        res.json({
          ...result,
          message: "Dataset expiry check completed",
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error checking dataset expiry:", error);
        res.status(500).json({ error: "Failed to check dataset expiry" });
      }
    }),
  );

  app.get(
    "/api/datasets/expiry/report",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { DatasetExpiryMonitorService } =
          await import("../services/datasetExpiryMonitorService");
        const report = await DatasetExpiryMonitorService.generateComplianceReport();

        await logAuditEvent(
          req,
          "REPORT",
          "dataset_expiry_monitoring",
          null,
          "Generated dataset expiry compliance report",
        );

        res.json(report);
      } catch (error) {
        logger.error("Error generating dataset expiry report:", error);
        res.status(500).json({ error: "Failed to generate dataset expiry report" });
      }
    }),
  );

  // Controls & Frameworks routes moved to server/routes/controlsFrameworks.ts

  // RoPA Records
  app.get("/api/ropa", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const records = await storage.getRopaRecords();
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(records, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(records);
    } catch (error) {
      logger.error("Error fetching RoPA records:", error);
      res.status(500).json({ error: "Failed to fetch RoPA records" });
    }
  });

  app.get("/api/ropa/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const record = await storage.getRopaRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ error: "RoPA record not found" });
      }
      res.json(record);
    } catch (error) {
      logger.error("Error fetching RoPA record:", error);
      res.status(500).json({ error: "Failed to fetch RoPA record" });
    }
  });

  app.post(
    "/api/ropa",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertRopaRecordSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // HIGH FIX #9: ROPA GDPR Article 30 mandatory field validation
        const data = req.body;
        const validationErrors: string[] = [];

        // Core GDPR Article 30 requirements
        if (!data.processingActivityName || data.processingActivityName.trim().length === 0) {
          validationErrors.push("Processing activity name is required (GDPR Article 30.1(a))");
        }

        if (!data.description || data.description.trim().length < 20) {
          validationErrors.push(
            "Detailed description is required, minimum 20 characters (GDPR Article 30.1(b))",
          );
        }

        if (!data.categoriesOfDataSubjects || data.categoriesOfDataSubjects.length === 0) {
          validationErrors.push(
            "Categories of data subjects must be specified (GDPR Article 30.1(c))",
          );
        }

        if (!data.categoriesOfPersonalData || data.categoriesOfPersonalData.length === 0) {
          validationErrors.push(
            "Categories of personal data must be specified (GDPR Article 30.1(c))",
          );
        }

        if (!data.legalBasis || data.legalBasis.trim().length === 0) {
          validationErrors.push("Legal basis for processing is required (GDPR Article 6)");
        }

        // Legitimate interests require assessment
        if (
          data.legalBasis === "legitimate_interests" &&
          (!data.legitimateInterestAssessment ||
            data.legitimateInterestAssessment.trim().length < 50)
        ) {
          validationErrors.push(
            "Legitimate interest assessment is required when using legitimate interests as legal basis (minimum 50 characters)",
          );
        }

        if (!data.processingPurposes || data.processingPurposes.length === 0) {
          validationErrors.push("Processing purposes must be specified (GDPR Article 30.1(b))");
        }

        if (!data.retentionPeriod || data.retentionPeriod.trim().length === 0) {
          validationErrors.push("Retention period must be specified (GDPR Article 30.1(f))");
        }

        // Third country transfers require additional info
        if (data.thirdCountryTransfers === true) {
          if (!data.transferCountries || data.transferCountries.length === 0) {
            validationErrors.push(
              "Transfer countries must be specified when third country transfers are enabled",
            );
          }
          if (!data.transferSafeguards || data.transferSafeguards.trim().length === 0) {
            validationErrors.push("Transfer safeguards must be specified (GDPR Article 30.1(e))");
          }
        }

        // Special category data requires technical/organizational measures
        if (data.specialCategoryData === true) {
          if (!data.specialCategoryTypes || data.specialCategoryTypes.length === 0) {
            validationErrors.push(
              "Special category types must be specified when processing special category data (GDPR Article 9)",
            );
          }
          if (!data.technicalMeasures || data.technicalMeasures.length === 0) {
            validationErrors.push(
              "Technical security measures are required for special category data (GDPR Article 32)",
            );
          }
        }

        // MEDIUM FIX #4: ROPA-DPIA Linking - Require DPIA reference when DPIA is required
        if (data.dpiaRequired === true && (!data.dpiaId || data.dpiaId.trim().length === 0)) {
          validationErrors.push(
            "DPIA reference (dpiaId) is required when DPIA is marked as required (GDPR Article 35)",
          );
        }

        if (validationErrors.length > 0) {
          return res.status(400).json({
            error: "GDPR Article 30 validation failed",
            validationErrors,
            message:
              "Records of Processing Activities must comply with GDPR Article 30 requirements",
          });
        }

        const record = await storage.createRopaRecord(req.body);
        res.status(201).json(record);
      } catch (error) {
        logger.error("Error creating RoPA record:", error);
        res.status(500).json({ error: "Failed to create RoPA record" });
      }
    }),
  );

  app.patch(
    "/api/ropa/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const updateData = req.body;

        // MEDIUM FIX #4: ROPA-DPIA Linking - Validate DPIA reference when required
        if (updateData.dpiaRequired === true) {
          const existingRecord = await storage.getRopaRecord(req.params.id);
          if (!existingRecord) {
            return res.status(404).json({ error: "RoPA record not found" });
          }

          const finalData = { ...existingRecord, ...updateData };
          if (!finalData.dpiaId || finalData.dpiaId.trim().length === 0) {
            return res.status(400).json({
              error: "DPIA reference required",
              message:
                "DPIA reference (dpiaId) is required when DPIA is marked as required (GDPR Article 35)",
              validationErrors: [
                "DPIA reference (dpiaId) is required when DPIA is marked as required (GDPR Article 35)",
              ],
            });
          }
        }

        const record = await storage.updateRopaRecord(req.params.id, updateData);
        if (!record) {
          return res.status(404).json({ error: "RoPA record not found" });
        }
        res.json(record);
      } catch (error) {
        logger.error("Error updating RoPA record:", error);
        res.status(500).json({ error: "Failed to update RoPA record" });
      }
    }),
  );

  // Transfer Impact Assessments
  async function getTiaCallerOrgId(req: Request): Promise<string | null> {
    const user = req.user as any;
    const sub = user?.claims?.sub;
    if (!sub) return getTenantContext()?.organizationId ?? null;
    const dbUser = await storage.getUser(sub);
    return dbUser?.orgProfileId || getTenantContext()?.organizationId || null;
  }

  app.get(
    "/api/transfer-impact-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = await getTiaCallerOrgId(req);
        if (!orgId) return res.status(403).json({ error: "Organization context required" });
        const tias = await storage.getTias(orgId);
        res.json(tias);
      } catch (error) {
        logger.error("Error fetching TIAs:", error);
        res.status(500).json({ error: "Failed to fetch TIAs" });
      }
    },
  );

  app.get(
    "/api/transfer-impact-assessments/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = await getTiaCallerOrgId(req);
        if (!orgId) return res.status(403).json({ error: "Organization context required" });
        const tia = await storage.getTia(req.params.id, orgId);
        if (!tia) {
          return res.status(404).json({ error: "TIA not found" });
        }
        res.json(tia);
      } catch (error) {
        logger.error("Error fetching TIA:", error);
        res.status(500).json({ error: "Failed to fetch TIA" });
      }
    },
  );

  app.post(
    "/api/transfer-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertTransferImpactAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgId = await getTiaCallerOrgId(req);
        if (!orgId) return res.status(403).json({ error: "Organization context required" });
        const { orgProfileId: _ignored, ...safeBody } = req.body || {};
        const tia = await storage.createTia(orgId, safeBody);
        res.status(201).json(tia);
      } catch (error) {
        logger.error("Error creating TIA:", error);
        res.status(500).json({ error: "Failed to create TIA" });
      }
    }),
  );

  app.patch(
    "/api/transfer-impact-assessments/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const updateData = req.body;

        // CRITICAL FIX: Block approval of unacceptable risk transfers (GDPR Chapter V, Schrems II)
        const orgId = await getTiaCallerOrgId(req);
        if (!orgId) return res.status(403).json({ error: "Organization context required" });
        // Strip client-supplied orgProfileId to prevent re-tenanting attacks
        delete (updateData as any).orgProfileId;

        if (updateData.transferApproved === true || updateData.status === "approved") {
          // Get existing TIA to check risk level
          const existingTia = await storage.getTia(req.params.id, orgId);

          if (!existingTia) {
            return res.status(404).json({ error: "TIA not found" });
          }

          // CRITICAL: Cannot approve unacceptable risk transfers
          if (existingTia.overallRisk === "unacceptable") {
            return res.status(400).json({
              error: "Cannot approve transfer: overall risk is unacceptable",
              recommendation: "Transfer must be redesigned with additional safeguards or cancelled",
              regulation: "GDPR Chapter V, Schrems II decision",
              currentRisk: "unacceptable",
            });
          }

          // High-risk transfers require supplementary measures (Schrems II requirement)
          if (existingTia.overallRisk === "high") {
            if (
              !existingTia.supplementaryMeasures ||
              (existingTia.supplementaryMeasures as any[]).length === 0
            ) {
              return res.status(400).json({
                error: "Cannot approve high-risk transfer: supplementary measures are required",
                requirement: "Schrems II requires technical/organizational measures beyond SCCs",
                examples:
                  "End-to-end encryption, pseudonymization, multi-party computation, access controls",
                currentRisk: "high",
              });
            }
          }

          // Validate residual risk assessment completed
          if (!existingTia.residualRisk) {
            return res.status(400).json({
              error: "Cannot approve transfer: residual risk assessment is required",
              requirement: "Must assess remaining risk after applying safeguards",
            });
          }

          // Require elevated approval for high/medium risk transfers
          if (["high", "medium"].includes(existingTia.overallRisk || "")) {
            const approverRole = user?.claims?.role;
            if (
              !["dpo", "admin", "halogate_admin", "executive_sponsor", "general_counsel"].includes(
                approverRole,
              )
            ) {
              return res.status(403).json({
                error: `${(existingTia.overallRisk || "high").toUpperCase()} risk transfers require DPO, Legal, or Executive approval`,
                currentRole: approverRole,
                requiredRoles: ["dpo", "admin", "executive_sponsor", "general_counsel"],
              });
            }
          }

          // Set approval metadata
          updateData.approvedBy = user?.claims?.sub;
          updateData.approvedAt = new Date();

          logger.info(
            `[TIA] Approved ${existingTia.overallRisk || "unknown"} risk transfer to ${existingTia.targetCountry} by ${user?.claims?.email}`,
          );
        }

        const tia = await storage.updateTia(req.params.id, orgId, updateData);
        if (!tia) {
          return res.status(404).json({ error: "TIA not found" });
        }
        res.json(tia);
      } catch (error) {
        logger.error("Error updating TIA:", error);
        res.status(500).json({ error: "Failed to update TIA" });
      }
    }),
  );

  // Privacy Risk Register
  // Sprint 3.3: Added caching for privacy risks list
  app.get("/api/privacy-risks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
      if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
      const cacheKey = `privacy-risks:list:${orgProfileId}`;

      // Try to get from cache
      const cached = await cache.get(cacheKey);
      if (cached) {
        if (req.query.page !== undefined) {
          const page = Math.max(1, parseInt(req.query.page as string) || 1);
          const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
          const items = cached as any[];
          const { paginatedItems, totalCount } = paginateArray(items, page, limit);
          return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
        }
        return res.json(cached);
      }

      // Cache miss - fetch from database
      const risks = await storage.getPrivacyRisks();

      // Store in cache (10 minute TTL - risk register changes moderately)
      await cache.set(cacheKey, risks, { ttl: 600 });

      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(risks, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }

      res.json(risks);
    } catch (error) {
      logger.error("Error fetching privacy risks:", error);
      res.status(500).json({ error: "Failed to fetch privacy risks" });
    }
  });

  app.get("/api/privacy-risks/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const risk = await storage.getPrivacyRisk(req.params.id);
      if (!risk) {
        return res.status(404).json({ error: "Privacy risk not found" });
      }
      res.json(risk);
    } catch (error) {
      logger.error("Error fetching privacy risk:", error);
      res.status(500).json({ error: "Failed to fetch privacy risk" });
    }
  });

  app.post(
    "/api/privacy-risks",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyRiskRegisterSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const data = { ...req.body };

        // MEDIUM FIX #6: Risk Register Auto-Calculation
        // Auto-calculate inherent risk score (likelihood × impact)
        if (data.likelihoodScore && data.impactScore) {
          data.inherentRiskScore = data.likelihoodScore * data.impactScore;

          // Calculate inherent risk level based on score (1-25 scale)
          if (data.inherentRiskScore <= 6) {
            data.inherentRiskLevel = "low";
          } else if (data.inherentRiskScore <= 12) {
            data.inherentRiskLevel = "medium";
          } else if (data.inherentRiskScore <= 19) {
            data.inherentRiskLevel = "high";
          } else {
            data.inherentRiskLevel = "critical";
          }
        }

        // Auto-calculate residual risk score (after mitigations)
        if (data.residualLikelihood && data.residualImpact) {
          data.residualRiskScore = data.residualLikelihood * data.residualImpact;

          // Calculate residual risk level
          if (data.residualRiskScore <= 6) {
            data.residualRiskLevel = "low";
          } else if (data.residualRiskScore <= 12) {
            data.residualRiskLevel = "medium";
          } else if (data.residualRiskScore <= 19) {
            data.residualRiskLevel = "high";
          } else {
            data.residualRiskLevel = "critical";
          }
        }

        const risk = await storage.createPrivacyRisk(data);

        // Cache invalidation: Clear privacy risks cache
        const user = req.user as any;
        if (user?.orgProfileId) {
          const { invalidatePrivacyRiskCaches } = await import("./lib/cache-invalidation");
          await invalidatePrivacyRiskCaches(user.orgProfileId);
        }

        res.status(201).json(risk);
      } catch (error) {
        logger.error("Error creating privacy risk:", error);
        res.status(500).json({ error: "Failed to create privacy risk" });
      }
    }),
  );

  app.patch(
    "/api/privacy-risks/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const updateData = { ...req.body };

        // MEDIUM FIX #6: Risk Register Auto-Calculation
        // Get existing risk to merge with updates
        const existingRisk = await storage.getPrivacyRisk(req.params.id);
        if (!existingRisk) {
          return res.status(404).json({ error: "Privacy risk not found" });
        }

        const finalData = { ...existingRisk, ...updateData };

        // Auto-calculate inherent risk score if likelihood or impact changed
        if (finalData.likelihoodScore && finalData.impactScore) {
          updateData.inherentRiskScore = finalData.likelihoodScore * finalData.impactScore;

          // Calculate inherent risk level based on score (1-25 scale)
          if (updateData.inherentRiskScore <= 6) {
            updateData.inherentRiskLevel = "low";
          } else if (updateData.inherentRiskScore <= 12) {
            updateData.inherentRiskLevel = "medium";
          } else if (updateData.inherentRiskScore <= 19) {
            updateData.inherentRiskLevel = "high";
          } else {
            updateData.inherentRiskLevel = "critical";
          }
        }

        // Auto-calculate residual risk score if residual values changed
        if (finalData.residualLikelihood && finalData.residualImpact) {
          updateData.residualRiskScore = finalData.residualLikelihood * finalData.residualImpact;

          // Calculate residual risk level
          if (updateData.residualRiskScore <= 6) {
            updateData.residualRiskLevel = "low";
          } else if (updateData.residualRiskScore <= 12) {
            updateData.residualRiskLevel = "medium";
          } else if (updateData.residualRiskScore <= 19) {
            updateData.residualRiskLevel = "high";
          } else {
            updateData.residualRiskLevel = "critical";
          }
        }

        // MEDIUM FIX #9: Risk Acceptance Validation
        // When accepting a risk (status = "accepted" OR treatmentStrategy = "accept"), validate proper justification
        if (updateData.status === "accepted" || updateData.treatmentStrategy === "accept") {
          const validationErrors: string[] = [];

          // Require risk owner assignment
          if (!finalData.ownerId) {
            validationErrors.push("Risk owner is required before accepting risk (ISO 27005)");
          }

          // High/Critical risks require mitigation plan justification
          const riskLevel = finalData.inherentRiskLevel || finalData.residualRiskLevel;
          if (riskLevel === "high" || riskLevel === "critical") {
            if (!finalData.mitigationPlan || finalData.mitigationPlan.trim().length < 100) {
              validationErrors.push(
                `${riskLevel.toUpperCase()} risk acceptance requires detailed justification (minimum 100 characters). ` +
                  "Explain why risk is being accepted and what compensating controls are in place.",
              );
            }

            // Require reviewer approval for high/critical risk acceptance
            if (!finalData.reviewerId) {
              validationErrors.push(
                `${riskLevel.toUpperCase()} risk acceptance requires reviewer approval. ` +
                  "A senior stakeholder must review and approve risk acceptance.",
              );
            }
          }

          // Medium/High/Critical risks require mitigation plan even if accepted
          if (
            riskLevel !== "low" &&
            (!finalData.mitigationPlan || finalData.mitigationPlan.trim().length < 50)
          ) {
            validationErrors.push(
              "Mitigation plan is required for accepted risks above LOW level (minimum 50 characters)",
            );
          }

          // Set last reviewed timestamp when accepting risk
          if (!updateData.lastReviewedAt) {
            updateData.lastReviewedAt = new Date();
          }

          // Set next review date (high/critical: 3 months, medium: 6 months, low: 12 months)
          if (!updateData.nextReviewDate) {
            const reviewMonths =
              riskLevel === "critical" || riskLevel === "high"
                ? 3
                : riskLevel === "medium"
                  ? 6
                  : 12;
            const nextReview = new Date();
            nextReview.setMonth(nextReview.getMonth() + reviewMonths);
            updateData.nextReviewDate = nextReview;
          }

          if (validationErrors.length > 0) {
            return res.status(400).json({
              error: "Cannot accept risk without proper validation",
              validationErrors,
              riskLevel,
              message:
                "Risk acceptance requires proper justification and approval (ISO 27001 A.12.6.1, ISO 27005)",
            });
          }

          logger.info(
            `[Privacy Risk] Accepted ${riskLevel} risk ${finalData.riskId} by owner ${finalData.ownerId}`,
          );
        }

        const risk = await storage.updatePrivacyRisk(req.params.id, updateData);
        if (!risk) {
          return res.status(404).json({ error: "Privacy risk not found" });
        }

        // Cache invalidation: Clear privacy risks cache
        const user = req.user as any;
        if (user?.orgProfileId) {
          const { invalidatePrivacyRiskCaches } = await import("./lib/cache-invalidation");
          await invalidatePrivacyRiskCaches(user.orgProfileId);
        }

        res.json(risk);
      } catch (error) {
        logger.error("Error updating privacy risk:", error);
        res.status(500).json({ error: "Failed to update privacy risk" });
      }
    }),
  );

  // ============================================
  // GAP ANALYSIS ROUTES
  // ============================================

  // Maturity Assessments
  app.get("/api/maturity-assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const assessments = await storage.getMaturityAssessments();
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(assessments, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(assessments);
    } catch (error) {
      logger.error("Error fetching maturity assessments:", error);
      res.status(500).json({ error: "Failed to fetch maturity assessments" });
    }
  });

  app.get("/api/maturity-assessments/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const assessment = await storage.getMaturityAssessment(req.params.id);
      if (!assessment) {
        return res.status(404).json({ error: "Maturity assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      logger.error("Error fetching maturity assessment:", error);
      res.status(500).json({ error: "Failed to fetch maturity assessment" });
    }
  });

  app.post(
    "/api/maturity-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertMaturityAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const assessmentNumber = `MA-${Date.now().toString(36).toUpperCase()}`;
        const assessment = await storage.createMaturityAssessment({
          ...req.body,
          assessmentNumber,
        });
        res.status(201).json(assessment);
      } catch (error) {
        logger.error("Error creating maturity assessment:", error);
        res.status(500).json({ error: "Failed to create maturity assessment" });
      }
    }),
  );

  const maturityAssessmentUpdateSchema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.enum(["draft", "in_progress", "completed", "archived"]).optional(),
    overallScore: z.number().optional(),
    targetScore: z.number().optional(),
    assessorId: z.string().optional(),
    completedAt: z.string().optional(),
  });

  app.patch(
    "/api/maturity-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(maturityAssessmentUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const updateData = req.body;

        // MEDIUM FIX #8: Maturity Assessment Completion Validation
        if (updateData.status === "completed") {
          // Get existing assessment to validate completeness
          const existingAssessment = await storage.getMaturityAssessment(req.params.id);

          if (!existingAssessment) {
            return res.status(404).json({ error: "Maturity assessment not found" });
          }

          // Cannot skip from "draft" directly to "completed"
          if (existingAssessment.status === "draft") {
            return res.status(400).json({
              error:
                "Cannot complete assessment: must be in progress first. Please start the assessment.",
            });
          }

          // Validate that overallScore has been calculated
          const finalScore = updateData.overallScore ?? existingAssessment.overallScore;
          if (!finalScore || finalScore === 0) {
            return res.status(400).json({
              error:
                "Cannot complete assessment: overall score is required. Please complete all assessment questions.",
            });
          }

          // Validate that responses exist for the assessment
          const responses = await storage.getMaturityResponsesByAssessment(req.params.id);
          if (!responses || responses.length === 0) {
            return res.status(400).json({
              error:
                "Cannot complete assessment: no responses found. Please complete assessment questions first.",
            });
          }

          // Validate minimum response threshold (at least 5 questions answered)
          if (responses.length < 5) {
            return res.status(400).json({
              error: `Cannot complete assessment: minimum 5 questions required, only ${responses.length} answered.`,
            });
          }

          // Auto-set completedAt timestamp
          updateData.completedAt = new Date().toISOString();

          logger.info(
            `[Maturity Assessment] Completed assessment ${req.params.id} with score ${finalScore} (${responses.length} responses)`,
          );
        }

        const assessment = await storage.updateMaturityAssessment(req.params.id, updateData);
        if (!assessment) {
          return res.status(404).json({ error: "Maturity assessment not found" });
        }
        res.json(assessment);
      } catch (error) {
        logger.error("Error updating maturity assessment:", error);
        res.status(500).json({ error: "Failed to update maturity assessment" });
      }
    }),
  );

  // Maturity Questions
  app.get("/api/maturity-questions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const questions = await storage.getMaturityQuestions();
      res.json(questions);
    } catch (error) {
      logger.error("Error fetching maturity questions:", error);
      res.status(500).json({ error: "Failed to fetch maturity questions" });
    }
  });

  app.get(
    "/api/maturity-questions/domain/:domain",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const questions = await storage.getMaturityQuestionsByDomain(req.params.domain);
        res.json(questions);
      } catch (error) {
        logger.error("Error fetching maturity questions by domain:", error);
        res.status(500).json({ error: "Failed to fetch maturity questions" });
      }
    },
  );

  app.post(
    "/api/maturity-questions",
    isAuthenticated,
    requireRole("admin"),
    validateBody(insertMaturityQuestionSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const question = await storage.createMaturityQuestion(req.body);
        res.status(201).json(question);
      } catch (error) {
        logger.error("Error creating maturity question:", error);
        res.status(500).json({ error: "Failed to create maturity question" });
      }
    }),
  );

  // Maturity Responses
  app.get(
    "/api/maturity-responses/:assessmentId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const responses = await storage.getMaturityResponsesByAssessment(req.params.assessmentId);
        res.json(responses);
      } catch (error) {
        logger.error("Error fetching maturity responses:", error);
        res.status(500).json({ error: "Failed to fetch maturity responses" });
      }
    },
  );

  app.post(
    "/api/maturity-responses",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertMaturityResponseSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const response = await storage.createMaturityResponse(req.body);
        res.status(201).json(response);
      } catch (error) {
        logger.error("Error creating maturity response:", error);
        res.status(500).json({ error: "Failed to create maturity response" });
      }
    }),
  );

  const maturityResponseUpdateSchema = z.object({
    currentScore: z.number().optional(),
    targetScore: z.number().optional(),
    evidence: z.string().optional(),
    notes: z.string().optional(),
    actionItems: z.array(z.string()).optional(),
  });

  app.patch(
    "/api/maturity-responses/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(maturityResponseUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const response = await storage.updateMaturityResponse(req.params.id, req.body);
        if (!response) {
          return res.status(404).json({ error: "Maturity response not found" });
        }
        res.json(response);
      } catch (error) {
        logger.error("Error updating maturity response:", error);
        res.status(500).json({ error: "Failed to update maturity response" });
      }
    }),
  );

  // Audit Findings
  app.get("/api/audit-findings", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const findings = await storage.getAuditFindings();
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(findings, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(findings);
    } catch (error) {
      logger.error("Error fetching audit findings:", error);
      res.status(500).json({ error: "Failed to fetch audit findings" });
    }
  });

  app.get("/api/audit-findings/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const finding = await storage.getAuditFinding(req.params.id);
      if (!finding) {
        return res.status(404).json({ error: "Audit finding not found" });
      }
      res.json(finding);
    } catch (error) {
      logger.error("Error fetching audit finding:", error);
      res.status(500).json({ error: "Failed to fetch audit finding" });
    }
  });

  app.post(
    "/api/audit-findings",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertAuditFindingSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const count = await storage.getAuditFindingsCount();
        const findingNumber = `AF-${String(count + 1).padStart(3, "0")}`;
        const finding = await storage.createAuditFinding({
          ...req.body,
          findingNumber,
        });

        // Phase 2 Automation: Auto-create remediation task for critical/high findings
        try {
          const remediationTask =
            await phase2AutomationService.createRemediationTaskFromFinding(finding);
          if (remediationTask) {
            logger.info(
              `[AutomationSuccess] Created remediation task for finding ${findingNumber}`,
            );
          }
        } catch (automationError) {
          logger.error("[AutomationError] Failed to create remediation task:", automationError);
          // Don't fail the finding creation if automation fails
        }

        res.status(201).json(finding);
      } catch (error) {
        logger.error("Error creating audit finding:", error);
        res.status(500).json({ error: "Failed to create audit finding" });
      }
    }),
  );

  const auditFindingUpdateSchema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    severity: z.enum(["low", "medium", "high", "critical"]).optional(),
    status: z
      .enum(["open", "in_remediation", "pending_verification", "closed", "accepted"])
      .optional(),
    sourceType: z.string().optional(),
    sourceId: z.string().optional(),
    controlId: z.string().optional(),
    assignedTo: z.string().optional(),
    dueDate: z.string().optional(),
    remediationPlan: z.string().optional(),
    remediationNotes: z.string().optional(),
    closedAt: z.string().optional(),
    closedBy: z.string().optional(),
  });

  app.patch(
    "/api/audit-findings/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(auditFindingUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const updateData = { ...req.body };
        const user = req.user as any;

        // HIGH FIX #10: Audit Finding Verification Requirements
        if (updateData.status === "closed") {
          // Get existing finding to check severity
          const existingFinding = await storage.getAuditFinding(req.params.id);
          if (!existingFinding) {
            return res.status(404).json({ error: "Audit finding not found" });
          }

          const finalData = { ...existingFinding, ...updateData };
          const isHighSeverity = finalData.severity === "high" || finalData.severity === "critical";

          const validationErrors: string[] = [];

          // High and critical findings require comprehensive verification
          if (isHighSeverity) {
            // Require remediation plan documentation
            if (!finalData.remediationPlan || finalData.remediationPlan.trim().length < 50) {
              validationErrors.push(
                "Detailed remediation plan required for high/critical findings (minimum 50 characters)",
              );
            }

            // Require remediation notes/evidence
            if (!finalData.remediationNotes || finalData.remediationNotes.trim().length < 100) {
              validationErrors.push(
                "Comprehensive remediation notes required for high/critical findings (minimum 100 characters)",
              );
            }

            // Require due date to be met (not closing before due date unless waived)
            if (finalData.dueDate) {
              const dueDate = new Date(finalData.dueDate);
              const now = new Date();
              if (dueDate > now) {
                validationErrors.push(
                  "Cannot close finding before due date unless marked as 'accepted' risk",
                );
              }
            }
          }

          // All findings (regardless of severity) require basic closure documentation
          if (!finalData.remediationNotes || finalData.remediationNotes.trim().length < 20) {
            validationErrors.push(
              "Remediation notes required for all closed findings (minimum 20 characters)",
            );
          }

          if (validationErrors.length > 0) {
            return res.status(400).json({
              error: "Cannot close audit finding without proper verification",
              validationErrors,
              severity: finalData.severity,
              message:
                "High and critical findings require comprehensive verification evidence before closure",
            });
          }

          // Auto-set closure metadata
          updateData.closedAt = new Date();
          updateData.closedBy = user?.claims?.sub;
        }

        // Validate status transitions
        if (updateData.status) {
          const existingFinding = await storage.getAuditFinding(req.params.id);
          if (existingFinding) {
            // Cannot reopen a closed finding without proper authorization
            if (existingFinding.status === "closed" && updateData.status !== "closed") {
              const isAdmin =
                user?.claims?.role === "admin" || user?.claims?.role === "halogate_admin";
              if (!isAdmin) {
                return res.status(403).json({
                  error: "Only administrators can reopen closed audit findings",
                  message: "Contact your administrator to reopen this finding",
                });
              }
            }
          }
        }

        // Severity escalation automation: if escalating to high/critical, create remediation task
        if (updateData.severity === "high" || updateData.severity === "critical") {
          const existingForEscalation = await storage.getAuditFinding(req.params.id);
          if (
            existingForEscalation &&
            existingForEscalation.severity !== "high" &&
            existingForEscalation.severity !== "critical"
          ) {
            phase2AutomationService
              .createRemediationTaskFromFinding({
                ...existingForEscalation,
                severity: updateData.severity,
              })
              .catch((err) =>
                logger.warn(
                  "[AutomationError] Remediation task on severity escalation failed:",
                  err,
                ),
              );
          }
        }

        const finding = await storage.updateAuditFinding(req.params.id, updateData);
        if (!finding) {
          return res.status(404).json({ error: "Audit finding not found" });
        }

        // Evidence capture: finding closed/remediated → auto-create evidence record
        if (updateData.status === "closed" || updateData.status === "verified_closed") {
          const orgProfileId = finding.orgProfileId || user?.claims?.metadata?.orgProfileId;
          if (orgProfileId) {
            onFindingRemediated({
              type: "finding_remediated",
              orgProfileId,
              findingId: finding.id,
              findingTitle: finding.title,
              remediationSummary:
                updateData.remediationNotes || updateData.remediationPlan || "Finding closed",
              remediatedBy: user?.claims?.sub,
            }).catch((err) =>
              logger.warn("[EvidenceCapture] Finding remediation evidence capture failed:", err),
            );
          }
        }

        res.json(finding);
      } catch (error) {
        logger.error("Error updating audit finding:", error);
        res.status(500).json({ error: "Failed to update audit finding" });
      }
    }),
  );

  // KPI Metrics
  app.get("/api/kpi-metrics", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { periodType, startDate, endDate } = req.query;

      if (periodType && startDate && endDate) {
        const metrics = await storage.getKpiMetricsByPeriod(
          periodType as string,
          new Date(startDate as string),
          new Date(endDate as string),
        );
        res.json(metrics);
      } else {
        const metrics = await storage.getKpiMetrics();
        res.json(metrics);
      }
    } catch (error) {
      logger.error("Error fetching KPI metrics:", error);
      res.status(500).json({ error: "Failed to fetch KPI metrics" });
    }
  });

  app.post(
    "/api/kpi-metrics",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertKpiMetricSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const metric = await storage.createKpiMetric(req.body);
        res.status(201).json(metric);
      } catch (error) {
        logger.error("Error creating KPI metric:", error);
        res.status(500).json({ error: "Failed to create KPI metric" });
      }
    }),
  );

  // PIA Templates
  app.get("/api/pia-templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const templates = await storage.getPiaTemplates();
      res.json(templates);
    } catch (error) {
      logger.error("Error fetching PIA templates:", error);
      res.status(500).json({ error: "Failed to fetch PIA templates" });
    }
  });

  app.get("/api/pia-templates/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const template = await storage.getPiaTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ error: "PIA template not found" });
      }
      res.json(template);
    } catch (error) {
      logger.error("Error fetching PIA template:", error);
      res.status(500).json({ error: "Failed to fetch PIA template" });
    }
  });

  app.post(
    "/api/pia-templates",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPiaTemplateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const template = await storage.createPiaTemplate(req.body);
        res.status(201).json(template);
      } catch (error) {
        logger.error("Error creating PIA template:", error);
        res.status(500).json({ error: "Failed to create PIA template" });
      }
    }),
  );

  const piaTemplateUpdateSchema = z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    templateType: z.string().optional(),
    category: z.string().optional(),
    sections: z.any().optional(),
    thresholdQuestions: z.any().optional(),
    riskMatrix: z.any().optional(),
    regulations: z.array(z.string()).optional(),
    controlMappings: z.any().optional(),
    version: z.string().optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });

  app.patch(
    "/api/pia-templates/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(piaTemplateUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const template = await storage.updatePiaTemplate(req.params.id, req.body);
        if (!template) {
          return res.status(404).json({ error: "PIA template not found" });
        }
        res.json(template);
      } catch (error) {
        logger.error("Error updating PIA template:", error);
        res.status(500).json({ error: "Failed to update PIA template" });
      }
    }),
  );

  // DSAR SLA Config
  app.get("/api/dsar-sla-config", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const configs = await storage.getDsarSlaConfigs();
      res.json(configs);
    } catch (error) {
      logger.error("Error fetching DSAR SLA configs:", error);
      res.status(500).json({ error: "Failed to fetch DSAR SLA configs" });
    }
  });

  app.get(
    "/api/dsar-sla-config/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const configs = await storage.getDsarSlaConfigByRegulation(req.params.regulation);
        res.json(configs);
      } catch (error) {
        logger.error("Error fetching DSAR SLA config by regulation:", error);
        res.status(500).json({ error: "Failed to fetch DSAR SLA config" });
      }
    },
  );

  app.post(
    "/api/dsar-sla-config",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDsarSlaConfigSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const config = await storage.createDsarSlaConfig(req.body);
        res.status(201).json(config);
      } catch (error) {
        logger.error("Error creating DSAR SLA config:", error);
        res.status(500).json({ error: "Failed to create DSAR SLA config" });
      }
    }),
  );

  const dsarSlaConfigUpdateSchema = z.object({
    regulation: z.string().optional(),
    requestType: z.enum(["access", "erasure", "portability", "rectification"]).optional(),
    responseDays: z.number().optional(),
    extensionAllowed: z.boolean().optional(),
    maxExtensionDays: z.number().optional(),
    warningThresholdDays: z.number().optional(),
    escalationThresholdDays: z.number().optional(),
    notifyOnReceive: z.boolean().optional(),
    notifyOnWarning: z.boolean().optional(),
    notifyOnEscalation: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });

  app.patch(
    "/api/dsar-sla-config/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(dsarSlaConfigUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const config = await storage.updateDsarSlaConfig(req.params.id, req.body);
        if (!config) {
          return res.status(404).json({ error: "DSAR SLA config not found" });
        }
        res.json(config);
      } catch (error) {
        logger.error("Error updating DSAR SLA config:", error);
        res.status(500).json({ error: "Failed to update DSAR SLA config" });
      }
    }),
  );
}
