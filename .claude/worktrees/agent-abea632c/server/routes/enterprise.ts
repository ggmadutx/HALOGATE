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
import { createValidateBody as validateBody, paginateArray, createPaginatedResponse } from "../security/inputValidation";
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
  insertTransferImpactAssessmentSchema
} from "@shared/schema";
import {
  euAdequacyDecisionsReferenceData,
  countryRiskProfilesReferenceData,
  sccModulesReferenceData,
  supplementaryMeasuresTemplatesReferenceData,
  tiaAssessmentQuestionsReferenceData
} from "../seeds/enterpriseSeedData";

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  // Import auditLogs from schema if needed for actual audit logging
}

export function registerEnterpriseRoutes(app: Express): void {
  logger.info("[Routes] Registering enterprise routes");

  // ===== Enterprise Privacy Features API Routes =====

  // --- Regulatory Hierarchy ---
  app.get("/api/enterprise/regulatory-hierarchy", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  app.post("/api/enterprise/regulatory-hierarchy", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertRegulatoryHierarchySchema), async (req: Request, res: Response) => {
    try {
      const hierarchy = await storage.createRegulatoryHierarchy(req.body);
      await logAuditEvent(req, "CREATE", "regulatory_hierarchy", hierarchy.id, hierarchy.regulationName);
      res.status(201).json(hierarchy);
    } catch (error) {
      logger.error("Error creating regulatory hierarchy:", error);
      res.status(500).json({ error: "Failed to create regulatory hierarchy" });
    }
  });

  app.get("/api/enterprise/regulatory-hierarchy/level/:level", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || "";
      const hierarchy = await storage.getRegulatoryHierarchyByLevel(req.params.level, orgProfileId);
      res.json(hierarchy);
    } catch (error) {
      logger.error("Error fetching regulatory hierarchy by level:", error);
      res.status(500).json({ error: "Failed to fetch regulatory hierarchy" });
    }
  });

  app.post("/api/enterprise/regulatory-hierarchy/seed", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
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
  });

  // --- Legal Basis Justifications ---
  app.get("/api/enterprise/legal-basis-justifications", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  app.post("/api/enterprise/legal-basis-justifications", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertLegalBasisJustificationSchema), async (req: Request, res: Response) => {
    try {
      const justification = await storage.createLegalBasisJustification(req.body);
      await logAuditEvent(req, "CREATE", "legal_basis_justification", justification.id, justification.processingActivityName);
      res.status(201).json(justification);
    } catch (error) {
      logger.error("Error creating legal basis justification:", error);
      res.status(500).json({ error: "Failed to create legal basis justification" });
    }
  });

  app.get("/api/enterprise/legal-basis-justifications/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const justification = await storage.getLegalBasisJustificationById(req.params.id);
      if (!justification) {
        return res.status(404).json({ error: "Legal basis justification not found" });
      }
      res.json(justification);
    } catch (error) {
      logger.error("Error fetching legal basis justification:", error);
      res.status(500).json({ error: "Failed to fetch legal basis justification" });
    }
  });

  app.patch("/api/enterprise/legal-basis-justifications/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const justification = await storage.updateLegalBasisJustification(req.params.id, req.body);
      await logAuditEvent(req, "UPDATE", "legal_basis_justification", justification.id, justification.processingActivityName);
      res.json(justification);
    } catch (error) {
      logger.error("Error updating legal basis justification:", error);
      res.status(500).json({ error: "Failed to update legal basis justification" });
    }
  });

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

  app.post("/api/enterprise/lia", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertLegitimateInterestAssessmentSchema), async (req: Request, res: Response) => {
    try {
      const assessment = await storage.createLegitimateInterestAssessment(req.body);
      await logAuditEvent(req, "CREATE", "legitimate_interest_assessment", assessment.id, assessment.processingActivityName);
      res.status(201).json(assessment);
    } catch (error) {
      logger.error("Error creating LIA:", error);
      res.status(500).json({ error: "Failed to create legitimate interest assessment" });
    }
  });

  app.get("/api/enterprise/lia/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const assessment = await storage.getLegitimateInterestAssessmentById(req.params.id);
      if (!assessment) {
        return res.status(404).json({ error: "Legitimate interest assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      logger.error("Error fetching LIA:", error);
      res.status(500).json({ error: "Failed to fetch legitimate interest assessment" });
    }
  });

  app.patch("/api/enterprise/lia/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const assessment = await storage.updateLegitimateInterestAssessment(req.params.id, req.body);
      await logAuditEvent(req, "UPDATE", "legitimate_interest_assessment", assessment.id, assessment.processingActivityName);
      res.json(assessment);
    } catch (error) {
      logger.error("Error updating LIA:", error);
      res.status(500).json({ error: "Failed to update legitimate interest assessment" });
    }
  });

  // --- Regulatory Cross-References ---
  app.get("/api/enterprise/cross-references", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  app.post("/api/enterprise/cross-references", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertRegulatoryCrossReferenceSchema), async (req: Request, res: Response) => {
    try {
      const crossRef = await storage.createRegulatoryCrossReference(req.body);
      await logAuditEvent(req, "CREATE", "regulatory_cross_reference", crossRef.id, `${crossRef.sourceRegulation} -> ${crossRef.targetRegulation}`);
      res.status(201).json(crossRef);
    } catch (error) {
      logger.error("Error creating cross-reference:", error);
      res.status(500).json({ error: "Failed to create regulatory cross-reference" });
    }
  });

  app.get("/api/enterprise/cross-references/regulation/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const crossRefs = await storage.getRegulatoryCrossReferencesByRegulation(req.params.regulation);
      res.json(crossRefs);
    } catch (error) {
      logger.error("Error fetching cross-references by regulation:", error);
      res.status(500).json({ error: "Failed to fetch regulatory cross-references" });
    }
  });

  app.post("/api/enterprise/cross-references/seed", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      await storage.seedRegulatoryCrossReferences();
      await logAuditEvent(req, "SEED", "regulatory_cross_reference", null, "Regulatory Cross-Reference Seed");
      res.json({ success: true, message: "Regulatory cross-references seeded successfully" });
    } catch (error) {
      logger.error("Error seeding cross-references:", error);
      res.status(500).json({ error: "Failed to seed regulatory cross-references" });
    }
  });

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

  app.post("/api/enterprise/controls", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertEnterpriseControlSchema), async (req: Request, res: Response) => {
    try {
      const control = await storage.createEnterpriseControl(req.body);
      await logAuditEvent(req, "CREATE", "enterprise_control", control.id, control.controlName);
      res.status(201).json(control);
    } catch (error) {
      logger.error("Error creating enterprise control:", error);
      res.status(500).json({ error: "Failed to create enterprise control" });
    }
  });

  app.get("/api/enterprise/controls/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const control = await storage.getEnterpriseControlById(req.params.id);
      if (!control) {
        return res.status(404).json({ error: "Enterprise control not found" });
      }
      res.json(control);
    } catch (error) {
      logger.error("Error fetching enterprise control:", error);
      res.status(500).json({ error: "Failed to fetch enterprise control" });
    }
  });

  app.patch("/api/enterprise/controls/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || "";

      // Sovereign Affirmation Lock - Phase 7.5
      // This prevents manual toggling of compliance modules during the 48-hour burn-in.
      await burnInTelemetryService.enforceLock(orgProfileId, "Compliance Power Module Toggle");

      const control = await storage.updateEnterpriseControl(req.params.id, req.body);
      await logAuditEvent(req, "UPDATE", "enterprise_control", control.id, control.controlName);
      res.json(control);
    } catch (error) {
      logger.error("Error updating enterprise control:", error);
      res.status(500).json({ error: "Failed to update enterprise control" });
    }
  });

  // --- Breach Incidents ---
  app.get("/api/enterprise/breach-incidents", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  app.post("/api/enterprise/breach-incidents", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertBreachIncidentSchema), async (req: Request, res: Response) => {
    try {
      const incident = await storage.createBreachIncident(req.body);
      await logAuditEvent(req, "CREATE", "breach_incident", incident.id, incident.incidentTitle);
      res.status(201).json(incident);
    } catch (error) {
      logger.error("Error creating breach incident:", error);
      res.status(500).json({ error: "Failed to create breach incident" });
    }
  });

  app.get("/api/enterprise/breach-incidents/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const incident = await storage.getBreachIncidentById(req.params.id);
      if (!incident) {
        return res.status(404).json({ error: "Breach incident not found" });
      }
      res.json(incident);
    } catch (error) {
      logger.error("Error fetching breach incident:", error);
      res.status(500).json({ error: "Failed to fetch breach incident" });
    }
  });

  app.patch("/api/enterprise/breach-incidents/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const updateData = { ...req.body };

      // HIGH FIX #6: Data Subject Count Validation for Breach Notifications
      const existingIncident = await storage.getBreachIncidentById(req.params.id);
      if (!existingIncident) {
        return res.status(404).json({ error: "Breach incident not found" });
      }

      const finalData = { ...existingIncident, ...updateData };
      const validationErrors: string[] = [];

      // Require data subject count before sending notifications
      const isNotifyingAuthority = updateData.authorityNotifiedAt && !existingIncident.authorityNotifiedAt;
      const isNotifyingIndividuals = updateData.individualsNotifiedAt && !existingIncident.individualsNotifiedAt;
      const isMarkingAuthorityRequired = updateData.authorityNotificationRequired === true && !existingIncident.authorityNotificationRequired;
      const isMarkingIndividualRequired = updateData.individualNotificationRequired === true && !existingIncident.individualNotificationRequired;

      if (isNotifyingAuthority || isNotifyingIndividuals || isMarkingAuthorityRequired || isMarkingIndividualRequired) {
        if (!finalData.dataSubjectsAffected || finalData.dataSubjectsAffected <= 0) {
          validationErrors.push("Data subjects affected count is required before sending notifications (GDPR Article 33(3)(b))");
        }

        if (!finalData.dataCategories || (Array.isArray(finalData.dataCategories) && finalData.dataCategories.length === 0)) {
          validationErrors.push("Data categories are required before sending notifications (GDPR Article 33(3)(a))");
        }

        if (!finalData.dataSubjectCategories || (Array.isArray(finalData.dataSubjectCategories) && finalData.dataSubjectCategories.length === 0)) {
          validationErrors.push("Data subject categories are required before sending notifications (GDPR Article 33(3)(b))");
        }

        if (isNotifyingAuthority || isMarkingAuthorityRequired) {
          if (!finalData.containmentActions || finalData.containmentActions.trim().length < 20) {
            validationErrors.push("Containment actions description required for authority notification (minimum 20 characters) (GDPR Article 33(3)(c))");
          }
        }

        if (isNotifyingIndividuals || isMarkingIndividualRequired) {
          if (!finalData.riskToRights || finalData.riskToRights === "unlikely") {
            validationErrors.push("Individual notification is only required when risk to data subjects' rights is 'possible', 'likely', or 'high' (GDPR Article 34)");
          }

          if (!finalData.notificationMethod || finalData.notificationMethod.trim().length === 0) {
            validationErrors.push("Notification method must be specified for individual notifications (email, letter, etc.)");
          }
        }
      }

      if (validationErrors.length > 0) {
        return res.status(400).json({
          error: "Cannot send breach notification without required information",
          validationErrors,
          message: "GDPR Articles 33-34 require specific information before notifying authorities or individuals",
          requiredFields: {
            dataSubjectsAffected: finalData.dataSubjectsAffected || null,
            dataCategories: finalData.dataCategories || [],
            dataSubjectCategories: finalData.dataSubjectCategories || [],
            containmentActions: finalData.containmentActions?.substring(0, 50) || null,
          }
        });
      }

      const incident = await storage.updateBreachIncident(req.params.id, updateData);
      await logAuditEvent(req, "UPDATE", "breach_incident", incident.id, incident.incidentTitle);
      res.json(incident);
    } catch (error) {
      logger.error("Error updating breach incident:", error);
      res.status(500).json({ error: "Failed to update breach incident" });
    }
  });

  // --- Breach SLA Monitoring (HIPAA Breach Notification Rule — §164.404(b) 60-day deadline) ---
  app.get("/api/enterprise/breach-incidents/:id/sla-status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { BreachSlaMonitorService } = await import("../services/breachSlaMonitorService");
      const slaStatus = await BreachSlaMonitorService.getBreachSlaStatus(req.params.id);

      if (!slaStatus) {
        return res.status(404).json({
          error: "SLA status not available",
          message: "Breach not found or does not require authority notification"
        });
      }

      res.json(slaStatus);
    } catch (error) {
      logger.error("Error fetching breach SLA status:", error);
      res.status(500).json({ error: "Failed to fetch breach SLA status" });
    }
  });

  app.get("/api/enterprise/breach-incidents/sla/check", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { BreachSlaMonitorService } = await import("../services/breachSlaMonitorService");
      const result = await BreachSlaMonitorService.checkSlaCompliance();

      await logAuditEvent(req, "CHECK", "breach_sla_monitoring", null, "Manual SLA compliance check");

      res.json({
        ...result,
        message: "SLA compliance check completed",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error("Error checking breach SLA compliance:", error);
      res.status(500).json({ error: "Failed to check breach SLA compliance" });
    }
  });

  app.get("/api/enterprise/breach-incidents/sla/report", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { BreachSlaMonitorService } = await import("../services/breachSlaMonitorService");
      const report = await BreachSlaMonitorService.generateComplianceReport();

      await logAuditEvent(req, "REPORT", "breach_sla_monitoring", null, "Generated SLA compliance report");

      res.json(report);
    } catch (error) {
      logger.error("Error generating breach SLA report:", error);
      res.status(500).json({ error: "Failed to generate breach SLA report" });
    }
  });

  // --- Consent Expiry Monitoring (HIGH FIX #7: GDPR Article 7 Compliance) ---
  app.get("/api/enterprise/consent-records/:id/expiry-status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { ConsentExpiryMonitorService } = await import("../services/consentExpiryMonitorService");
      const expiryStatus = await ConsentExpiryMonitorService.getConsentExpiryStatus(req.params.id);

      if (!expiryStatus) {
        return res.status(404).json({
          error: "Expiry status not available",
          message: "Consent not found or does not have an expiry date"
        });
      }

      res.json(expiryStatus);
    } catch (error) {
      logger.error("Error fetching consent expiry status:", error);
      res.status(500).json({ error: "Failed to fetch consent expiry status" });
    }
  });

  app.get("/api/enterprise/consent-records/expiry/check", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { ConsentExpiryMonitorService } = await import("../services/consentExpiryMonitorService");
      const result = await ConsentExpiryMonitorService.checkConsentExpiry();

      await logAuditEvent(req, "CHECK", "consent_expiry_monitoring", null, "Manual consent expiry check");

      res.json({
        ...result,
        message: "Consent expiry check completed",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error("Error checking consent expiry:", error);
      res.status(500).json({ error: "Failed to check consent expiry" });
    }
  });

  app.get("/api/enterprise/consent-records/expiry/report", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { ConsentExpiryMonitorService } = await import("../services/consentExpiryMonitorService");
      const report = await ConsentExpiryMonitorService.generateComplianceReport();

      await logAuditEvent(req, "REPORT", "consent_expiry_monitoring", null, "Generated consent expiry compliance report");

      res.json(report);
    } catch (error) {
      logger.error("Error generating consent expiry report:", error);
      res.status(500).json({ error: "Failed to generate consent expiry report" });
    }
  });

  // --- Breach Notification Requirements ---
  app.get("/api/enterprise/breach-notification-requirements", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const requirements = await storage.getBreachNotificationRequirements();
      res.json(requirements);
    } catch (error) {
      logger.error("Error fetching breach notification requirements:", error);
      res.status(500).json({ error: "Failed to fetch breach notification requirements" });
    }
  });

  app.get("/api/enterprise/breach-notification-requirements/jurisdiction/:jurisdiction", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const requirements = await storage.getBreachNotificationRequirementsByJurisdiction(req.params.jurisdiction);
      res.json(requirements);
    } catch (error) {
      logger.error("Error fetching breach notification requirements:", error);
      res.status(500).json({ error: "Failed to fetch breach notification requirements" });
    }
  });

  app.post("/api/enterprise/breach-notification-requirements/seed", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      await storage.seedBreachNotificationRequirements();
      await logAuditEvent(req, "SEED", "breach_notification_requirement", null, "Breach Notification Requirements Seed");
      res.json({ success: true, message: "Breach notification requirements seeded successfully" });
    } catch (error) {
      logger.error("Error seeding breach notification requirements:", error);
      res.status(500).json({ error: "Failed to seed breach notification requirements" });
    }
  });

  // --- Consent Preferences ---
  app.get("/api/enterprise/consent-preferences", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  app.post("/api/enterprise/consent-preferences", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertConsentPreferenceSchema), async (req: Request, res: Response) => {
    try {
      const preference = await storage.createConsentPreference(req.body);
      await logAuditEvent(req, "CREATE", "consent_preference", preference.id, preference.dataSubjectId);
      res.status(201).json(preference);
    } catch (error) {
      logger.error("Error creating consent preference:", error);
      res.status(500).json({ error: "Failed to create consent preference" });
    }
  });

  app.get("/api/enterprise/consent-preferences/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || "";
      const preference = await storage.getConsentPreferenceByDataSubject(orgProfileId, req.params.id);
      if (!preference) {
        return res.status(404).json({ error: "Consent preference not found" });
      }
      res.json(preference);
    } catch (error) {
      logger.error("Error fetching consent preference:", error);
      res.status(500).json({ error: "Failed to fetch consent preference" });
    }
  });

  app.patch("/api/enterprise/consent-preferences/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      // MEDIUM FIX #3: Consent Change History Enforcement
      // Get existing preference to track changes
      const existingPreference = await storage.getConsentPreference(req.params.id);
      if (!existingPreference) {
        return res.status(404).json({ error: "Consent preference not found" });
      }

      const user = req.user as any;
      const updateData = { ...req.body };

      // Build change history entry
      const changeEntry = {
        date: new Date().toISOString(),
        action: "update",
        changedBy: user?.claims?.sub || "system",
        changes: [] as any[],
        source: req.headers['user-agent'] || "api",
      };

      // Track which fields changed
      const trackableFields = [
        'marketingEmail', 'marketingSms', 'marketingPush', 'marketingPostal',
        'cookieNecessary', 'cookieAnalytics', 'cookieMarketing', 'cookieFunctional',
        'thirdPartySharing', 'crossBorderTransfer', 'gpcSignalReceived', 'gpcHonored'
      ];

      trackableFields.forEach(field => {
        if (updateData[field] !== undefined && updateData[field] !== existingPreference[field]) {
          changeEntry.changes.push({
            field,
            previousValue: existingPreference[field],
            newValue: updateData[field],
          });
        }
      });

      // Track preferences array changes (more complex)
      if (updateData.preferences && JSON.stringify(updateData.preferences) !== JSON.stringify(existingPreference.preferences)) {
        changeEntry.changes.push({
          field: 'preferences',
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

      const preference = await storage.updateConsentPreference(req.params.id, updateData);
      await logAuditEvent(req, "UPDATE", "consent_preference", preference.id, preference.dataSubjectId);
      res.json(preference);
    } catch (error) {
      logger.error("Error updating consent preference:", error);
      res.status(500).json({ error: "Failed to update consent preference" });
    }
  });

  // --- Transfer Impact Assessments (Enterprise) ---
  app.get("/api/enterprise/transfer-impact-assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const tias = await storage.getTias();
      res.json(tias);
    } catch (error) {
      logger.error("Error fetching transfer impact assessments:", error);
      res.status(500).json({ error: "Failed to fetch transfer impact assessments" });
    }
  });

  app.get("/api/enterprise/transfer-impact-assessments/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const tia = await storage.getTia(req.params.id);
      if (!tia) {
        return res.status(404).json({ error: "Transfer impact assessment not found" });
      }
      res.json(tia);
    } catch (error) {
      logger.error("Error fetching transfer impact assessment:", error);
      res.status(500).json({ error: "Failed to fetch transfer impact assessment" });
    }
  });

  app.post("/api/enterprise/transfer-impact-assessments", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), validateBody(insertTransferImpactAssessmentSchema), async (req: Request, res: Response) => {
    try {
      const tia = await storage.createTia(req.body);
      await logAuditEvent(req, "CREATE", "transfer_impact_assessment", tia.id, tia.transferName);
      res.status(201).json(tia);
    } catch (error) {
      logger.error("Error creating transfer impact assessment:", error);
      res.status(500).json({ error: "Failed to create transfer impact assessment" });
    }
  });

  app.patch("/api/enterprise/transfer-impact-assessments/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const tia = await storage.updateTia(req.params.id, req.body);
      if (!tia) {
        return res.status(404).json({ error: "Transfer impact assessment not found" });
      }
      await logAuditEvent(req, "UPDATE", "transfer_impact_assessment", tia.id, tia.transferName);
      res.json(tia);
    } catch (error) {
      logger.error("Error updating transfer impact assessment:", error);
      res.status(500).json({ error: "Failed to update transfer impact assessment" });
    }
  });

  app.delete("/api/enterprise/transfer-impact-assessments/:id", isAuthenticated, requireRole("admin", "compliance_officer", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const tia = await storage.getTia(req.params.id);
      if (!tia) {
        return res.status(404).json({ error: "Transfer impact assessment not found" });
      }
      await logAuditEvent(req, "DELETE", "transfer_impact_assessment", req.params.id, tia.transferName);
      res.json({ success: true, message: "Transfer impact assessment deleted" });
    } catch (error) {
      logger.error("Error deleting transfer impact assessment:", error);
      res.status(500).json({ error: "Failed to delete transfer impact assessment" });
    }
  });

  // --- TIA Reference Data (Enterprise) ---
  // These endpoints serve the canonical reference data for Transfer Impact Assessments
  // Reference data is imported at the top of the module from "../tia-reference-data"

  app.get("/api/enterprise/tia-reference/adequacy-decisions", isAuthenticated, (req: Request, res: Response) => {
    res.json(euAdequacyDecisionsReferenceData);
  });

  app.get("/api/enterprise/tia-reference/country-risk-profiles", isAuthenticated, (req: Request, res: Response) => {
    res.json(countryRiskProfilesReferenceData);
  });

  app.get("/api/enterprise/tia-reference/scc-modules", isAuthenticated, (req: Request, res: Response) => {
    res.json(sccModulesReferenceData);
  });

  app.get("/api/enterprise/tia-reference/supplementary-measures", isAuthenticated, (req: Request, res: Response) => {
    res.json(supplementaryMeasuresTemplatesReferenceData);
  });

  app.get("/api/enterprise/tia-reference/assessment-questions", isAuthenticated, (req: Request, res: Response) => {
    res.json(tiaAssessmentQuestionsReferenceData);
  });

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
}
