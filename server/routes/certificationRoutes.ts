import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { insertCertificationSchema, insertCertificationEvidenceSchema } from "@shared/schema";
import { certificationService } from "../services/certificationService";
import { asyncHandler } from "../asyncHandler";
import { db } from "../db";
import { soc2ReadinessTimeline, hipaaSecurityAssessment } from "@shared/schema/soc2-readiness";
import { eq } from "drizzle-orm";

export function registerCertificationRoutes(app: Express) {
  /**
   * GET /api/certifications/readiness/mappings
   * Returns control mappings (NIST -> Target)
   */
  app.get(
    "/api/certifications/readiness/mappings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const framework = (req.query.target as any) || "SOC2";
      const mappings = await certificationService.getControlMappings(framework);
      res.json(mappings);
    }),
  );

  /**
   * GET /api/certifications/readiness/soc2-timeline
   */
  app.get(
    "/api/certifications/readiness/soc2-timeline",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      const timeline = await db
        .select()
        .from(soc2ReadinessTimeline)
        .where(eq(soc2ReadinessTimeline.orgProfileId, orgProfileId));
      res.json(timeline);
    }),
  );

  /**
   * PATCH /api/certifications/readiness/soc2-timeline
   */
  app.patch(
    "/api/certifications/readiness/soc2-timeline",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      const { phase, status, progress } = req.body;

      await certificationService.updateSoc2Timeline(orgProfileId, phase, status, progress);
      res.json({ success: true });
    }),
  );

  /**
   * POST /api/certifications/readiness/hipaa-assess
   */
  app.post(
    "/api/certifications/readiness/hipaa-assess",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;

      await certificationService.performHipaaAssessment(orgProfileId);
      res.json({ success: true });
    }),
  );

  /**
   * POST /api/certifications/readiness/sync
   * Triggers automated progress calculation based on latest telemetry
   */
  app.post(
    "/api/certifications/readiness/sync",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      const result = await certificationService.calculateAutomatedProgress(orgProfileId);
      res.json(result);
    }),
  );

  /**
   * GET /api/certifications/readiness/audit-integrity
   * Returns the cryptographic integrity report for the org's audit logs
   */
  app.get(
    "/api/certifications/readiness/audit-integrity",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      const report = await AuditLogService.getChainVerificationReport(orgProfileId);
      res.json(report);
    }),
  );

  /**
   * GET /api/certifications/readiness/hipaa-assessment
   */
  app.get(
    "/api/certifications/readiness/hipaa-assessment",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) return res.status(400).json({ error: "No organization profile found" });

      const assessment = await db
        .select()
        .from(hipaaSecurityAssessment)
        .where(eq(hipaaSecurityAssessment.orgProfileId, orgProfileId));
      res.json(assessment);
    }),
  );

  // GET /api/certifications/expiring - Get expiring certifications (must be before :id route)
  app.get("/api/certifications/expiring", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const days = parseInt(req.query.days as string) || 90;
      const certifications = await storage.getUpcomingCertificationExpiries(orgProfileId, days);
      res.json(certifications);
    } catch (error) {
      logger.error("Error fetching expiring certifications:", error);
      res.status(500).json({ error: "Failed to fetch expiring certifications" });
    }
  });

  // GET /api/certifications - List certifications
  app.get("/api/certifications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const certifications = await storage.getCertifications(orgProfileId);
      res.json(certifications);
    } catch (error) {
      logger.error("Error fetching certifications:", error);
      res.status(500).json({ error: "Failed to fetch certifications" });
    }
  });

  // GET /api/certifications/:id - Get certification
  app.get("/api/certifications/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const certification = await storage.getCertification(req.params.id);
      if (!certification) {
        return res.status(404).json({ error: "Certification not found" });
      }
      res.json(certification);
    } catch (error) {
      logger.error("Error fetching certification:", error);
      res.status(500).json({ error: "Failed to fetch certification" });
    }
  });

  // POST /api/certifications - Create certification
  app.post(
    "/api/certifications",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertCertificationSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const certification = await storage.createCertification({ ...req.body, orgProfileId });
        await logAuditEvent(
          req,
          "CREATE",
          "certification",
          certification.id,
          `Created: ${certification.name}`,
        );
        res.status(201).json(certification);
      } catch (error) {
        logger.error("Error creating certification:", error);
        res.status(500).json({ error: "Failed to create certification" });
      }
    }),
  );

  // PATCH /api/certifications/:id - Update certification
  app.patch(
    "/api/certifications/:id",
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
        const existing = await storage.getCertification(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Certification not found" });
        }
        const certification = await storage.updateCertification(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "certification",
          req.params.id,
          `Updated: ${certification?.name || existing.name}`,
        );
        res.json(certification);
      } catch (error) {
        logger.error("Error updating certification:", error);
        res.status(500).json({ error: "Failed to update certification" });
      }
    }),
  );

  // DELETE /api/certifications/:id - Delete certification
  app.delete(
    "/api/certifications/:id",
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
        const existing = await storage.getCertification(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Certification not found" });
        }
        await storage.deleteCertification(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "certification",
          req.params.id,
          `Deleted: ${existing.name}`,
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting certification:", error);
        res.status(500).json({ error: "Failed to delete certification" });
      }
    }),
  );

  // GET /api/certifications/:id/evidence - Get evidence
  app.get(
    "/api/certifications/:id/evidence",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const certification = await storage.getCertification(req.params.id);
        if (!certification) {
          return res.status(404).json({ error: "Certification not found" });
        }
        const evidence = await storage.getCertificationEvidence(req.params.id);
        res.json(evidence);
      } catch (error) {
        logger.error("Error fetching certification evidence:", error);
        res.status(500).json({ error: "Failed to fetch evidence" });
      }
    },
  );

  // POST /api/certifications/:id/evidence - Add evidence
  app.post(
    "/api/certifications/:id/evidence",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertCertificationEvidenceSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const certification = await storage.getCertification(req.params.id);
        if (!certification) {
          return res.status(404).json({ error: "Certification not found" });
        }
        const user = req.user as any;
        const evidence = await storage.createCertificationEvidence({
          ...req.body,
          certificationId: req.params.id,
          uploadedBy: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "certification_evidence",
          evidence.id,
          `Added evidence to: ${certification.name}`,
        );
        res.status(201).json(evidence);
      } catch (error) {
        logger.error("Error creating certification evidence:", error);
        res.status(500).json({ error: "Failed to create evidence" });
      }
    }),
  );

  // DELETE /api/certifications/evidence/:id - Delete evidence
  app.delete(
    "/api/certifications/evidence/:id",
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
        await storage.deleteCertificationEvidence(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "certification_evidence",
          req.params.id,
          "Deleted evidence",
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting certification evidence:", error);
        res.status(500).json({ error: "Failed to delete evidence" });
      }
    }),
  );
}
