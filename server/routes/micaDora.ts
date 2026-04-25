/**
 * MiCA/DORA Compliance Routes
 *
 * Handles MiCA and DORA regulatory compliance endpoints including:
 * - MiCA obligations
 * - Compliance artifacts
 * - ICT controls
 * - Travel rule transmissions
 * - Incident management
 * - Mock drills
 * - SLA dashboard
 */

import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { eq, and, desc, sql as drizzleSql } from "drizzle-orm";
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
import {
  insertMicaObligationSchema,
  insertComplianceArtifactSchema,
  insertIctControlSchema,
  insertTravelRuleTransmissionSchema,
  incidentTemplates,
  micaDoraIncidents,
  incidentJurisdictions,
  incidentWorkflowLinks,
  incidentExecutiveImpacts,
  incidentLiaisonEngagements,
  ncaNotifications,
  mockDrillRuns,
} from "@shared/schema";

export function registerMicaDoraRoutes(app: Express): void {
  logger.info("[Routes] Registering MiCA/DORA routes");

  // MODULE 1: MiCA/DORA COMPLIANCE ROUTES
  // ============================================

  // GET /api/mica-dora/obligations - List all obligations
  app.get("/api/mica-dora/obligations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const obligations = await storage.getMicaObligations(
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
      );
      res.json(obligations);
    } catch (error) {
      logger.error("Error fetching MiCA obligations:", error);
      res.status(500).json({ error: "Failed to fetch MiCA obligations" });
    }
  });

  // GET /api/mica-dora/obligations/:id - Get single obligation
  app.get(
    "/api/mica-dora/obligations/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const userOrgId = dbUser?.orgProfileId;

        const obligation = await storage.getMicaObligation(id);
        if (!obligation) {
          return res.status(404).json({ error: "Obligation not found" });
        }

        // Validate ownership
        if (
          String(obligation.orgProfileId) !== String(userOrgId) &&
          !req.tenantContext?.isPlatformAdmin
        ) {
          logger.warn("Cross-tenant access attempt detected", {
            userOrgId,
            obligationId: id,
            targetOrgId: obligation.orgProfileId,
          });
          return res.status(403).json({ error: "Access denied" });
        }

        res.json(obligation);
      } catch (error) {
        logger.error("Error fetching MiCA obligation:", error);
        res.status(500).json({ error: "Failed to fetch MiCA obligation" });
      }
    },
  );

  // POST /api/mica-dora/obligations - Create obligation
  app.post(
    "/api/mica-dora/obligations",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertMicaObligationSchema),
    async (req: Request, res: Response) => {
      try {
        const obligation = await storage.createMicaObligation(req.body);
        res.status(201).json(obligation);
      } catch (error) {
        logger.error("Error creating MiCA obligation:", error);
        res.status(500).json({ error: "Failed to create MiCA obligation" });
      }
    },
  );

  // PATCH /api/mica-dora/obligations/:id - Update obligation
  app.patch(
    "/api/mica-dora/obligations/:id",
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
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const userOrgId = dbUser?.orgProfileId;

        if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const updated = await storage.updateMicaObligation(
          id,
          req.body,
          req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
        );
        if (!updated) {
          return res.status(404).json({ error: "Obligation not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating MiCA obligation:", error);
        res.status(500).json({ error: "Failed to update MiCA obligation" });
      }
    },
  );

  // DELETE /api/mica-dora/obligations/:id - Delete obligation
  app.delete(
    "/api/mica-dora/obligations/:id",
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
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const userOrgId = dbUser?.orgProfileId;

        if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const success = await storage.deleteMicaObligation(
          id,
          req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
        );
        if (!success) {
          return res.status(404).json({ error: "Obligation not found or access denied" });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting MiCA obligation:", error);
        res.status(500).json({ error: "Failed to delete MiCA obligation" });
      }
    },
  );

  // GET /api/mica-dora/artifacts - List artifacts
  app.get("/api/mica-dora/artifacts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Get orgProfileId from authenticated user, not query parameter
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const artifacts = await storage.getComplianceArtifacts(
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
      );
      res.json(artifacts);
    } catch (error) {
      logger.error("Error fetching compliance artifacts:", error);
      res.status(500).json({ error: "Failed to fetch compliance artifacts" });
    }
  });

  // POST /api/mica-dora/artifacts - Create artifact
  app.post(
    "/api/mica-dora/artifacts",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertComplianceArtifactSchema),
    async (req: Request, res: Response) => {
      try {
        const artifact = await storage.createComplianceArtifact(req.body);
        res.status(201).json(artifact);
      } catch (error) {
        logger.error("Error creating compliance artifact:", error);
        res.status(500).json({ error: "Failed to create compliance artifact" });
      }
    },
  );

  // GET /api/mica-dora/ict-controls - List ICT controls
  app.get("/api/mica-dora/ict-controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Get orgProfileId from authenticated user, not query parameter
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const controls = await storage.getIctControls(
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
      );
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(controls, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(controls);
    } catch (error) {
      logger.error("Error fetching ICT controls:", error);
      res.status(500).json({ error: "Failed to fetch ICT controls" });
    }
  });

  // POST /api/mica-dora/ict-controls - Create ICT control
  app.post(
    "/api/mica-dora/ict-controls",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertIctControlSchema),
    async (req: Request, res: Response) => {
      try {
        const control = await storage.createIctControl(req.body);
        res.status(201).json(control);
      } catch (error) {
        logger.error("Error creating ICT control:", error);
        res.status(500).json({ error: "Failed to create ICT control" });
      }
    },
  );

  // PATCH /api/mica-dora/ict-controls/:id - Update ICT control
  app.patch(
    "/api/mica-dora/ict-controls/:id",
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
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const userOrgId = dbUser?.orgProfileId;

        if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization associated" });
        }

        const updated = await storage.updateIctControl(
          id,
          req.body,
          req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
        );
        if (!updated) {
          return res.status(404).json({ error: "ICT control not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating ICT control:", error);
        res.status(500).json({ error: "Failed to update ICT control" });
      }
    },
  );

  // GET /api/mica-dora/travel-rule - List travel rule transmissions
  app.get("/api/mica-dora/travel-rule", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      // If user is platform admin, they can optionally pass an orgProfileId in query
      const targetOrgId = req.tenantContext?.isPlatformAdmin
        ? (req.query.orgProfileId as string) || undefined
        : orgProfileId;

      if (!targetOrgId) {
        return res.status(400).json({ error: "orgProfileId is required for platform admins" });
      }

      const transmissions = await storage.getTravelRuleTransmissions(targetOrgId);
      res.json(transmissions);
    } catch (error) {
      logger.error("Error fetching travel rule transmissions:", error);
      res.status(500).json({ error: "Failed to fetch travel rule transmissions" });
    }
  });

  // POST /api/mica-dora/travel-rule - Create transmission
  app.post(
    "/api/mica-dora/travel-rule",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertTravelRuleTransmissionSchema),
    async (req: Request, res: Response) => {
      try {
        const transmission = await storage.createTravelRuleTransmission(req.body);
        res.status(201).json(transmission);
      } catch (error) {
        logger.error("Error creating travel rule transmission:", error);
        res.status(500).json({ error: "Failed to create travel rule transmission" });
      }
    },
  );

  // === MiCA/DORA Incident Management Routes (Block 2) ===
  // GET /api/mica-dora/dashboard - Dashboard stats
  app.get(
    "/api/mica-dora/dashboard",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const targetOrgId = req.tenantContext?.isPlatformAdmin
        ? (req.query.orgProfileId as string) || undefined
        : orgProfileId;

      const stats = await storage.getMicaDoraDashboardStats(targetOrgId);
      res.json(stats);
    }),
  );

  // GET /api/mica-dora/incidents/stats - Incident stats for MiCA/DORA hub KPI cards
  // IMPORTANT: Must be registered before /incidents/:id to avoid param matching
  app.get(
    "/api/mica-dora/incidents/stats",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const targetOrgId = req.tenantContext?.isPlatformAdmin
        ? (req.query.orgProfileId as string) || undefined
        : orgProfileId;

      const dashStats = await storage.getMicaDoraDashboardStats(targetOrgId);
      const activeCount = dashStats.incidentsByPhase
        .filter((p) => !["closed", "post_incident_review"].includes(p.phase))
        .reduce((sum, p) => sum + p.count, 0);

      const byPhase: Record<string, number> = {};
      for (const p of dashStats.incidentsByPhase) {
        byPhase[p.phase] = p.count;
      }

      res.json({
        totalIncidents: dashStats.totalIncidents,
        activeIncidents: activeCount,
        byPhase,
        pendingNcaNotifications: dashStats.pendingNcaNotifications,
        slaBreaches: dashStats.slaBreaches,
      });
    }),
  );

  // GET /api/mica-dora/incidents/sla-dashboard - SLA dashboard for incidents
  // IMPORTANT: Must be registered before /incidents/:id to avoid param matching
  app.get(
    "/api/mica-dora/incidents/sla-dashboard",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const targetOrgId = req.tenantContext?.isPlatformAdmin
        ? (req.query.orgProfileId as string) || undefined
        : orgProfileId;

      const phaseFilter = drizzleSql`${micaDoraIncidents.currentPhase} NOT IN ('closed', 'post_incident_review')`;
      const whereClause = targetOrgId
        ? and(phaseFilter, eq(micaDoraIncidents.orgProfileId, targetOrgId))
        : phaseFilter;

      const incidents = await db
        .select()
        .from(micaDoraIncidents)
        .where(whereClause)
        .orderBy(desc(micaDoraIncidents.detectedAt));

      const now = new Date();
      let compliant = 0,
        at_risk = 0,
        breached = 0;
      const items = incidents.map((incident) => {
        const detected = new Date(incident.detectedAt);
        const deadline = new Date(detected.getTime() + 24 * 60 * 60 * 1000);
        const hoursRemaining = Math.max(0, (deadline.getTime() - now.getTime()) / (1000 * 60 * 60));
        const minutesRemaining = Math.max(0, (deadline.getTime() - now.getTime()) / (1000 * 60));
        let slaStatus: "compliant" | "at_risk" | "breached" = "compliant";
        if (hoursRemaining <= 0) {
          slaStatus = "breached";
          breached++;
        } else if (hoursRemaining <= 4) {
          slaStatus = "at_risk";
          at_risk++;
        } else {
          compliant++;
        }
        return {
          id: incident.id,
          incidentNumber: incident.incidentNumber,
          title: incident.title,
          slaStatus,
          ncaDeadline: deadline.toISOString(),
          hoursRemaining: Math.round(hoursRemaining * 10) / 10,
          minutesRemaining: Math.round(minutesRemaining),
        };
      });

      res.json({ compliant, at_risk, breached, incidents: items });
    }),
  );

  // GET /api/mica-dora/incidents - List all incidents with filters
  app.get(
    "/api/mica-dora/incidents",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const { phase, classification, priority, orgProfileId } = req.query;

      // Enforcement: Override requested orgProfileId if not platform admin
      const targetOrgId = req.tenantContext?.isPlatformAdmin
        ? (orgProfileId as string) || undefined
        : userOrgId;

      const filters: {
        orgProfileId?: string;
        phase?: string;
        classification?: string;
        priority?: string;
      } = {};
      if (targetOrgId) filters.orgProfileId = targetOrgId;
      if (phase) filters.phase = phase as string;
      if (classification) filters.classification = classification as string;
      if (priority) filters.priority = priority as string;

      const incidents = await storage.getMicaDoraIncidents(
        Object.keys(filters).length ? filters : undefined,
      );
      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(incidents, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }
      res.json(incidents);
    }),
  );

  // GET /api/mica-dora/incidents/:id - Get single incident with all related data
  app.get(
    "/api/mica-dora/incidents/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const [timeline, evidence, notifications] = await Promise.all([
        storage.getIncidentTimeline(id, req.tenantContext?.isPlatformAdmin ? undefined : userOrgId),
        storage.getIncidentEvidence(id, req.tenantContext?.isPlatformAdmin ? undefined : userOrgId),
        storage.getNcaNotifications({
          incidentId: id,
          orgProfileId: req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
        }),
      ]);

      res.json({ ...incident, timeline, evidence, ncaNotifications: notifications });
    }),
  );

  // POST /api/mica-dora/incidents - Create new incident
  app.post(
    "/api/mica-dora/incidents",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const incidentNumber = generateIncidentNumber();

      // Calculate NCA notification due date for major incidents (24 hours from detection)
      let ncaNotificationDue: Date | null = null;
      const classification = req.body.classification;
      if (MAJOR_CLASSIFICATIONS.includes(classification)) {
        const detectedAt = req.body.detectedAt ? new Date(req.body.detectedAt) : new Date();
        ncaNotificationDue = new Date(detectedAt.getTime() + 24 * 60 * 60 * 1000); // +24 hours
      }

      const incidentData = {
        ...req.body,
        orgProfileId: req.tenantContext?.isPlatformAdmin
          ? req.body.orgProfileId || userOrgId
          : userOrgId,
        incidentNumber,
        ncaNotificationDue,
        responsePhase: req.body.responsePhase || "detection",
        createdBy: user?.claims?.sub || user?.id,
      };

      const incident = await storage.createMicaDoraIncident(incidentData);

      // Create initial timeline entry
      await storage.createIncidentTimelineEntry({
        incidentId: incident.id,
        eventType: "phase_change",
        eventDescription: "Incident created and detection phase initiated",
        performedBy: user?.claims?.sub || user?.id,
        previousPhase: null,
        newPhase: "detection",
        metadata: { source: "api", action: "create" },
      });

      res.status(201).json(incident);
    }),
  );

  // PATCH /api/mica-dora/incidents/:id - Update incident
  app.patch(
    "/api/mica-dora/incidents/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const existingIncident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!existingIncident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      // Recalculate NCA notification due if classification changed to major
      const updateData = { ...req.body };
      if (
        req.body.classification &&
        MAJOR_CLASSIFICATIONS.includes(req.body.classification) &&
        !existingIncident.ncaNotificationDue
      ) {
        const detectedAt = existingIncident.detectedAt || new Date();
        updateData.ncaNotificationDue = new Date(
          new Date(detectedAt).getTime() + 24 * 60 * 60 * 1000,
        );
      }

      const updated = await storage.updateMicaDoraIncident(
        id,
        updateData,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      res.json(updated);
    }),
  );

  // POST /api/mica-dora/incidents/:id/advance-phase - Advance incident to next phase
  app.post(
    "/api/mica-dora/incidents/:id/advance-phase",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { notes } = req.body;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const currentPhase = incident.responsePhase || "detection";
      const nextPhase = getNextPhase(currentPhase);

      if (!nextPhase) {
        res
          .status(400)
          .json({ error: "Incident is already in final phase or invalid current phase" });
        return;
      }

      // Update incident phase
      const updated = await storage.updateMicaDoraIncident(
        id,
        { responsePhase: nextPhase as any },
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );

      // Create timeline entry for phase change
      await storage.createIncidentTimelineEntry({
        incidentId: id,
        eventType: "phase_change",
        eventDescription: notes || `Phase advanced from ${currentPhase} to ${nextPhase}`,
        performedBy: user?.claims?.sub || user?.id,
        previousPhase: currentPhase,
        newPhase: nextPhase,
        metadata: { action: "advance_phase" },
      });

      res.json(updated);
    }),
  );

  // GET /api/mica-dora/incidents/:id/timeline - Get incident timeline
  app.get(
    "/api/mica-dora/incidents/:id/timeline",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const timeline = await storage.getIncidentTimeline(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      res.json(timeline);
    }),
  );

  // POST /api/mica-dora/incidents/:id/timeline - Add timeline entry
  app.post(
    "/api/mica-dora/incidents/:id/timeline",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const entry = await storage.createIncidentTimelineEntry({
        ...req.body,
        incidentId: id,
        performedBy: req.body.performedBy || user?.claims?.sub || user?.id,
      });

      res.status(201).json(entry);
    }),
  );

  // GET /api/mica-dora/incidents/:id/evidence - Get incident evidence
  app.get(
    "/api/mica-dora/incidents/:id/evidence",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const evidence = await storage.getIncidentEvidence(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      res.json(evidence);
    }),
  );

  // POST /api/mica-dora/incidents/:id/evidence - Add evidence to incident
  app.post(
    "/api/mica-dora/incidents/:id/evidence",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const evidence = await storage.createIncidentEvidence({
        ...req.body,
        incidentId: id,
        uploadedBy: req.body.uploadedBy || user?.claims?.sub || user?.id,
      });

      // Add timeline entry for evidence upload
      await storage.createIncidentTimelineEntry({
        incidentId: id,
        eventType: "evidence_added",
        eventDescription: `Evidence added: ${req.body.title || "Untitled evidence"}`,
        performedBy: user?.claims?.sub || user?.id,
        metadata: { evidenceId: evidence.id, evidenceType: req.body.evidenceType },
      });

      res.status(201).json(evidence);
    }),
  );

  // GET /api/mica-dora/nca-notifications - List all NCA notifications
  app.get(
    "/api/mica-dora/nca-notifications",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const { orgProfileId, status, incidentId } = req.query;

      // Enforcement: Override requested orgProfileId if not platform admin
      const targetOrgId = req.tenantContext?.isPlatformAdmin
        ? (orgProfileId as string) || undefined
        : userOrgId;

      const filters: { orgProfileId?: string; status?: string; incidentId?: string } = {};
      if (targetOrgId) filters.orgProfileId = targetOrgId;
      if (status) filters.status = status as string;
      if (incidentId) filters.incidentId = incidentId as string;

      const notifications = await storage.getNcaNotifications(
        Object.keys(filters).length ? filters : undefined,
      );
      res.json(notifications);
    }),
  );

  // POST /api/mica-dora/incidents/:id/nca-notification - Create NCA notification for incident
  app.post(
    "/api/mica-dora/incidents/:id/nca-notification",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const notification = await storage.createNcaNotification({
        ...req.body,
        incidentId: id,
        orgProfileId: incident.orgProfileId,
        status: req.body.status || "draft",
        submittedBy: req.body.submittedBy || user?.claims?.sub || user?.id,
      });

      // Add timeline entry for NCA notification creation
      await storage.createIncidentTimelineEntry({
        incidentId: id,
        eventType: "nca_notification",
        eventDescription: `NCA notification created: ${req.body.notificationType || "initial"}`,
        performedBy: user?.claims?.sub || user?.id,
        metadata: { notificationId: notification.id, status: notification.status },
      });

      res.status(201).json(notification);
    }),
  );

  // PATCH /api/mica-dora/nca-notifications/:id - Update NCA notification status
  app.patch(
    "/api/mica-dora/nca-notifications/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      if (!userOrgId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const existingNotification = await storage.getNcaNotification(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!existingNotification) {
        res.status(404).json({ error: "NCA notification not found" });
        return;
      }

      // Track status changes for timeline
      const previousStatus = existingNotification.status;
      const newStatus = req.body.status;

      const updated = await storage.updateNcaNotification(
        id,
        req.body,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );

      // Add timeline entry if status changed
      if (newStatus && newStatus !== previousStatus) {
        await storage.createIncidentTimelineEntry({
          incidentId: existingNotification.incidentId,
          eventType: "nca_notification",
          eventDescription: `NCA notification status changed from ${previousStatus} to ${newStatus}`,
          performedBy: user?.claims?.sub || user?.id,
          metadata: { notificationId: id, previousStatus, newStatus },
        });
      }

      res.json(updated);
    }),
  );

  // ================================================
  // MiCA/DORA Incident Management Enhancement APIs
  // ================================================

  // 1. Incident Templates API
  // GET /api/mica-dora/incident-templates - List all active templates
  app.get(
    "/api/mica-dora/incident-templates",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const templates = await db
        .select()
        .from(incidentTemplates)
        .where(eq(incidentTemplates.isActive, true));
      res.json(templates);
    }),
  );

  // GET /api/mica-dora/incident-templates/:id - Get single template
  app.get(
    "/api/mica-dora/incident-templates/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const template = await db
        .select()
        .from(incidentTemplates)
        .where(eq(incidentTemplates.id, parseInt(id)))
        .limit(1);
      if (!template.length) {
        res.status(404).json({ error: "Template not found" });
        return;
      }
      res.json(template[0]);
    }),
  );

  // POST /api/mica-dora/incidents/from-template - Create incident from template
  app.post(
    "/api/mica-dora/incidents/from-template",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { templateId, ...overrides } = req.body;
      const user = req.user as any;

      if (!templateId) {
        res.status(400).json({ error: "templateId is required" });
        return;
      }

      const templates = await db
        .select()
        .from(incidentTemplates)
        .where(eq(incidentTemplates.id, templateId))
        .limit(1);
      if (!templates.length) {
        res.status(404).json({ error: "Template not found" });
        return;
      }

      const template = templates[0];
      const defaultFields = (template.defaultFields as Record<string, any>) || {};

      const incidentNumber = `INC-${Date.now().toString(36).toUpperCase()}`;
      const incidentData = {
        incidentNumber,
        title: overrides.title || template.name,
        description: overrides.description || template.description,
        doraClassification: overrides.doraClassification || template.classification || "minor",
        priority: overrides.priority || template.defaultSeverity || "medium",
        detectedAt: overrides.detectedAt || new Date(),
        currentPhase: "detection",
        templateId: templateId,
        createdBy: user?.claims?.sub || user?.id,
        ...defaultFields,
        ...overrides,
      };

      const inserted = await db.insert(micaDoraIncidents).values(incidentData).returning();
      res.status(201).json(inserted[0]);
    }),
  );

  // 2. Incident Jurisdictions API (Cross-Border)
  // GET /api/mica-dora/incidents/:id/jurisdictions - List jurisdictions for an incident
  app.get(
    "/api/mica-dora/incidents/:id/jurisdictions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      // Verify incident ownership
      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        return res.status(404).json({ error: "Incident not found" });
      }

      const jurisdictions = await db
        .select()
        .from(incidentJurisdictions)
        .where(eq(incidentJurisdictions.incidentId, id));
      res.json(jurisdictions);
    }),
  );

  // POST /api/mica-dora/incidents/:id/jurisdictions - Add jurisdiction to incident
  app.post(
    "/api/mica-dora/incidents/:id/jurisdictions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      // Verify incident ownership
      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        return res.status(404).json({ error: "Incident not found" });
      }

      const jurisdictionData = {
        incidentId: id,
        ...req.body,
      };
      const inserted = await db.insert(incidentJurisdictions).values(jurisdictionData).returning();
      res.status(201).json(inserted[0]);
    }),
  );

  // DELETE /api/mica-dora/incidents/:id/jurisdictions/:jurisdictionId - Remove jurisdiction
  app.delete(
    "/api/mica-dora/incidents/:id/jurisdictions/:jurisdictionId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id, jurisdictionId } = req.params;
      await db
        .delete(incidentJurisdictions)
        .where(
          and(
            eq(incidentJurisdictions.incidentId, id),
            eq(incidentJurisdictions.id, parseInt(jurisdictionId)),
          ),
        );
      res.status(204).send();
    }),
  );

  // GET /api/mica-dora/incidents/correlations - Get correlated incidents across jurisdictions
  app.get(
    "/api/mica-dora/incidents/correlations",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const incidents = await db
        .select()
        .from(micaDoraIncidents)
        .where(drizzleSql`${micaDoraIncidents.correlatedIncidentId} IS NOT NULL`);

      const correlationGroups: Record<string, any[]> = {};
      for (const incident of incidents) {
        const groupKey = incident.correlatedIncidentId || incident.id;
        if (!correlationGroups[groupKey]) {
          correlationGroups[groupKey] = [];
        }
        correlationGroups[groupKey].push(incident);
      }

      res.json({ correlationGroups, totalCorrelated: incidents.length });
    }),
  );

  // 3. Incident Workflow Links API
  // GET /api/mica-dora/incidents/:id/workflows - List linked workflows
  app.get(
    "/api/mica-dora/incidents/:id/workflows",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      // Verify incident ownership
      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        return res.status(404).json({ error: "Incident not found" });
      }

      const workflows = await db
        .select()
        .from(incidentWorkflowLinks)
        .where(eq(incidentWorkflowLinks.incidentId, id));
      res.json(workflows);
    }),
  );

  // POST /api/mica-dora/incidents/:id/workflows - Link/launch a workflow for incident
  app.post(
    "/api/mica-dora/incidents/:id/workflows",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const workflowData = {
        incidentId: id,
        workflowTemplateId: req.body.workflowTemplateId,
        workflowTemplateName: req.body.workflowTemplateName,
        status: "pending",
        launchedAt: new Date(),
      };
      const inserted = await db.insert(incidentWorkflowLinks).values(workflowData).returning();
      res.status(201).json(inserted[0]);
    }),
  );

  // PATCH /api/mica-dora/incidents/:id/workflows/:linkId - Update workflow link status
  app.patch(
    "/api/mica-dora/incidents/:id/workflows/:linkId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id, linkId } = req.params;
      const updateData = { ...req.body };
      if (req.body.status === "completed") {
        updateData.completedAt = new Date();
      }
      const updated = await db
        .update(incidentWorkflowLinks)
        .set(updateData)
        .where(
          and(
            eq(incidentWorkflowLinks.incidentId, id),
            eq(incidentWorkflowLinks.id, parseInt(linkId)),
          ),
        )
        .returning();
      if (!updated.length) {
        res.status(404).json({ error: "Workflow link not found" });
        return;
      }
      res.json(updated[0]);
    }),
  );

  // 4. Executive Impacts API
  // GET /api/mica-dora/incidents/:id/executives - List executives linked to incident
  app.get(
    "/api/mica-dora/incidents/:id/executives",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      // Verify incident ownership
      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        return res.status(404).json({ error: "Incident not found" });
      }

      const executives = await db
        .select()
        .from(incidentExecutiveImpacts)
        .where(eq(incidentExecutiveImpacts.incidentId, id));
      res.json(executives);
    }),
  );

  // POST /api/mica-dora/incidents/:id/executives - Link executive to incident
  app.post(
    "/api/mica-dora/incidents/:id/executives",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const impactData = {
        incidentId: id,
        ...req.body,
      };
      const inserted = await db.insert(incidentExecutiveImpacts).values(impactData).returning();
      res.status(201).json(inserted[0]);
    }),
  );

  // DELETE /api/mica-dora/incidents/:id/executives/:impactId - Remove executive link
  app.delete(
    "/api/mica-dora/incidents/:id/executives/:impactId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id, impactId } = req.params;
      await db
        .delete(incidentExecutiveImpacts)
        .where(
          and(
            eq(incidentExecutiveImpacts.incidentId, id),
            eq(incidentExecutiveImpacts.id, parseInt(impactId)),
          ),
        );
      res.status(204).send();
    }),
  );

  // 5. Liaison Engagements API
  // GET /api/mica-dora/incidents/:id/liaison - List liaison engagements
  app.get(
    "/api/mica-dora/incidents/:id/liaison",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const userOrgId = dbUser?.orgProfileId;

      // Verify incident ownership
      const incident = await storage.getMicaDoraIncident(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : userOrgId,
      );
      if (!incident) {
        return res.status(404).json({ error: "Incident not found" });
      }

      const engagements = await db
        .select()
        .from(incidentLiaisonEngagements)
        .where(eq(incidentLiaisonEngagements.incidentId, id));
      res.json(engagements);
    }),
  );

  // POST /api/mica-dora/incidents/:id/liaison - Create liaison engagement
  app.post(
    "/api/mica-dora/incidents/:id/liaison",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const engagementData = {
        incidentId: id,
        ...req.body,
      };
      const inserted = await db
        .insert(incidentLiaisonEngagements)
        .values(engagementData)
        .returning();
      res.status(201).json(inserted[0]);
    }),
  );

  // PATCH /api/mica-dora/incidents/:id/liaison/:engagementId - Update engagement
  app.patch(
    "/api/mica-dora/incidents/:id/liaison/:engagementId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id, engagementId } = req.params;
      const updateData = { ...req.body };
      if (req.body.status === "completed") {
        updateData.completedAt = new Date();
      }
      const updated = await db
        .update(incidentLiaisonEngagements)
        .set(updateData)
        .where(
          and(
            eq(incidentLiaisonEngagements.incidentId, id),
            eq(incidentLiaisonEngagements.id, parseInt(engagementId)),
          ),
        )
        .returning();
      if (!updated.length) {
        res.status(404).json({ error: "Liaison engagement not found" });
        return;
      }
      res.json(updated[0]);
    }),
  );

  // 6. NCA Submissions API (enhanced)
  // POST /api/mica-dora/incidents/:id/nca-submit - Submit to NCA
  app.post(
    "/api/mica-dora/incidents/:id/nca-submit",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { ncaName, ncaCountry, submissionChannel, submissionContent } = req.body;

      if (!ncaName || !ncaCountry) {
        res.status(400).json({ error: "ncaName and ncaCountry are required" });
        return;
      }

      const submissionReference = `NCA-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      const notificationData = {
        incidentId: id,
        ncaName,
        ncaCountry,
        notificationType: "initial",
        status: "submitted",
        submittedAt: new Date(),
        submittedBy: user?.claims?.sub || user?.id,
        submissionChannel: submissionChannel || "api",
        submissionReference,
        notificationContent: submissionContent ? JSON.stringify(submissionContent) : null,
      };

      const inserted = await db.insert(ncaNotifications).values(notificationData).returning();

      await db
        .update(micaDoraIncidents)
        .set({ ncaNotifiedAt: new Date(), currentPhase: "investigation" })
        .where(eq(micaDoraIncidents.id, id));

      res.status(201).json({
        notification: inserted[0],
        submissionReference,
        submittedAt: inserted[0].submittedAt,
      });
    }),
  );

  // GET /api/mica-dora/incidents/:id/nca-status - Get submission status
  app.get(
    "/api/mica-dora/incidents/:id/nca-status",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const notifications = await db
        .select()
        .from(ncaNotifications)
        .where(eq(ncaNotifications.incidentId, id));

      const incident = await db
        .select({
          ncaNotificationDue: micaDoraIncidents.ncaNotificationDue,
          ncaNotifiedAt: micaDoraIncidents.ncaNotifiedAt,
          currentPhase: micaDoraIncidents.currentPhase,
        })
        .from(micaDoraIncidents)
        .where(eq(micaDoraIncidents.id, id))
        .limit(1);

      if (!incident.length) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const now = new Date();
      const dueDate = incident[0].ncaNotificationDue
        ? new Date(incident[0].ncaNotificationDue)
        : null;
      const isOverdue = dueDate && !incident[0].ncaNotifiedAt && now > dueDate;
      const hoursRemaining =
        dueDate && !incident[0].ncaNotifiedAt
          ? Math.max(0, Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60)))
          : null;

      res.json({
        incidentId: id,
        notificationDue: incident[0].ncaNotificationDue,
        notifiedAt: incident[0].ncaNotifiedAt,
        isOverdue,
        hoursRemaining,
        notifications,
      });
    }),
  );

  // 7. Evidence Auto-Capture API
  // POST /api/mica-dora/incidents/:id/evidence/auto-capture - Trigger automated evidence collection
  app.post(
    "/api/mica-dora/incidents/:id/evidence/auto-capture",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { sources } = req.body;

      const incident = await db
        .select()
        .from(micaDoraIncidents)
        .where(eq(micaDoraIncidents.id, id))
        .limit(1);
      if (!incident.length) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }

      const capturedEvidence: any[] = [];
      const sourceList = sources || ["logs", "config", "audit_trail"];

      for (const source of sourceList) {
        const evidenceData = {
          incidentId: id,
          title: `Auto-captured evidence from ${source}`,
          description: `Automatically collected evidence from ${source} source`,
          evidenceType: source === "logs" ? "log" : source === "config" ? "config" : "report",
          collectedAt: new Date(),
          collectedBy: user?.claims?.sub || user?.id,
          sourceSystem: source,
          source: "auto-capture",
          captureMetadata: {
            triggeredBy: user?.claims?.sub || user?.id,
            triggeredAt: new Date().toISOString(),
            sources: sourceList,
          },
        };

        const inserted = await db.insert(incidentEvidence).values(evidenceData).returning();
        capturedEvidence.push(inserted[0]);
      }

      res.status(201).json({
        message: `Automated evidence collection triggered for ${sourceList.length} sources`,
        capturedEvidence,
      });
    }),
  );

  // 8. Mock Drill API
  // GET /api/mica-dora/mock-drills - List mock drill runs
  app.get(
    "/api/mica-dora/mock-drills",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const drills = await db.select().from(mockDrillRuns).orderBy(desc(mockDrillRuns.startedAt));
      res.json(drills);
    }),
  );

  // POST /api/mica-dora/mock-drills - Start a mock drill
  app.post(
    "/api/mica-dora/mock-drills",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { name, scenarioType, participantCount } = req.body;

      if (!name) {
        res.status(400).json({ error: "name is required" });
        return;
      }

      const drillData = {
        name,
        scenarioType: scenarioType || "tabletop",
        participantCount: participantCount || 0,
        status: "active",
        incidentsCreated: 0,
      };

      const inserted = await db.insert(mockDrillRuns).values(drillData).returning();
      res.status(201).json(inserted[0]);
    }),
  );

  // PATCH /api/mica-dora/mock-drills/:id - Update/complete drill
  app.patch(
    "/api/mica-dora/mock-drills/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const updateData = { ...req.body };
      if (req.body.status === "completed") {
        updateData.completedAt = new Date();
      }
      const updated = await db
        .update(mockDrillRuns)
        .set(updateData)
        .where(eq(mockDrillRuns.id, parseInt(id)))
        .returning();
      if (!updated.length) {
        res.status(404).json({ error: "Mock drill not found" });
        return;
      }
      res.json(updated[0]);
    }),
  );

  // GET /api/mica-dora/mock-drills/:id/incidents - Get incidents created by drill
  app.get(
    "/api/mica-dora/mock-drills/:id/incidents",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const incidents = await db
        .select()
        .from(micaDoraIncidents)
        .where(
          and(
            eq(micaDoraIncidents.isMockDrill, true),
            eq(micaDoraIncidents.templateId, parseInt(id)),
          ),
        );
      res.json(incidents);
    }),
  );

  // GET /api/mica-dora/liaison-engagements - Get all liaison engagements
  app.get(
    "/api/mica-dora/liaison-engagements",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const engagements = await db
        .select()
        .from(incidentLiaisonEngagements)
        .orderBy(desc(incidentLiaisonEngagements.scheduledAt));
      res.json(engagements);
    }),
  );

  // 9. SLA Dashboard API (legacy)
  // GET /api/mica-dora/sla-dashboard - Get all incidents with SLA status and countdown
  app.get(
    "/api/mica-dora/sla-dashboard",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const incidents = await db
        .select()
        .from(micaDoraIncidents)
        .where(
          drizzleSql`${micaDoraIncidents.currentPhase} NOT IN ('closed', 'post_incident_review')`,
        )
        .orderBy(desc(micaDoraIncidents.detectedAt));

      const now = new Date();
      res.json(
        incidents.map((incident) => ({
          ...incident,
          slaStatus: "active",
          timeRemaining: null,
        })),
      );
    }),
  );
}

// === MiCA/DORA Helper Utilities ===
// ============================================

const MAJOR_CLASSIFICATIONS = ["major", "critical", "significant"];

/**
 * Generates a unique incident tracking number
 */
function generateIncidentNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `INC-${timestamp}-${random}`;
}

/**
 * Returns the next logical phase in the incident response lifecycle
 */
function getNextPhase(currentPhase: string): string | null {
  const phases = [
    "detection",
    "triage",
    "classification",
    "containment",
    "nca_notification",
    "investigation",
    "remediation",
    "recovery",
    "post_incident_review",
    "closed",
  ];

  const currentIndex = phases.indexOf(currentPhase);
  if (currentIndex === -1 || currentIndex === phases.length - 1) {
    return null;
  }

  return phases[currentIndex + 1];
}
