import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { paginateArray, createPaginatedResponse } from "../inputValidation";
import { db } from "../db";
import { eq, and, desc, sql as drizzleSql } from "drizzle-orm";
import {
  incidentTemplates,
  incidentJurisdictions,
  incidentWorkflowLinks,
  incidentExecutiveImpacts,
  incidentLiaisonEngagements,
  mockDrillRuns,
  micaDoraIncidents,
  ncaNotifications,
  incidentEvidence,
} from "@shared/schema";

const MICA_DORA_PHASES = ['detection', 'triage', 'containment', 'investigation', 'remediation', 'recovery', 'post_incident', 'closed'] as const;
const MAJOR_CLASSIFICATIONS = ['major', 'critical'];

function generateIncidentNumber(): string {
  const prefix = "INC";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
  return `${prefix}-${timestamp}-${random}`;
}

function getNextPhase(currentPhase: string): string | null {
  const currentIndex = MICA_DORA_PHASES.indexOf(currentPhase as any);
  if (currentIndex === -1 || currentIndex === MICA_DORA_PHASES.length - 1) {
    return null;
  }
  return MICA_DORA_PHASES[currentIndex + 1];
}

export function registerMicaDoraIncidentRoutes(app: Express): void {

  app.get("/api/mica-dora/dashboard", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { orgProfileId } = req.query;
    const stats = await storage.getMicaDoraDashboardStats(orgProfileId as string | undefined);
    res.json(stats);
  }));

  app.get("/api/mica-dora/incidents", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { phase, classification, priority, orgProfileId } = req.query;
    const filters: { orgProfileId?: string; phase?: string; classification?: string; priority?: string } = {};
    if (orgProfileId) filters.orgProfileId = orgProfileId as string;
    if (phase) filters.phase = phase as string;
    if (classification) filters.classification = classification as string;
    if (priority) filters.priority = priority as string;
    
    const incidents = await storage.getMicaDoraIncidents(Object.keys(filters).length ? filters : undefined);
    if (req.query.page !== undefined) {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
      const { paginatedItems, totalCount } = paginateArray(incidents, page, limit);
      return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }
    res.json(incidents);
  }));

  app.get("/api/mica-dora/incidents/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const incident = await storage.getMicaDoraIncident(id);
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const [timeline, evidence, notifications] = await Promise.all([
      storage.getIncidentTimeline(id),
      storage.getIncidentEvidence(id),
      storage.getNcaNotifications({ incidentId: id })
    ]);
    
    res.json({ ...incident, timeline, evidence, ncaNotifications: notifications });
  }));

  app.post("/api/mica-dora/incidents", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const incidentNumber = generateIncidentNumber();
    
    let ncaNotificationDue: Date | null = null;
    const classification = req.body.classification;
    if (MAJOR_CLASSIFICATIONS.includes(classification)) {
      const detectedAt = req.body.detectedAt ? new Date(req.body.detectedAt) : new Date();
      ncaNotificationDue = new Date(detectedAt.getTime() + 24 * 60 * 60 * 1000);
    }
    
    const incidentData = {
      ...req.body,
      incidentNumber,
      ncaNotificationDue,
      responsePhase: req.body.responsePhase || 'detection',
      createdBy: user?.claims?.sub || user?.id,
    };
    
    const incident = await storage.createMicaDoraIncident(incidentData);
    
    await storage.createIncidentTimelineEntry({
      incidentId: incident.id,
      eventType: 'phase_change',
      eventDescription: 'Incident created and detection phase initiated',
      performedBy: user?.claims?.sub || user?.id,
      previousPhase: null,
      newPhase: 'detection',
      metadata: { source: 'api', action: 'create' },
    });
    
    res.status(201).json(incident);
  }));

  app.patch("/api/mica-dora/incidents/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const existingIncident = await storage.getMicaDoraIncident(id);
    if (!existingIncident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    let updateData = { ...req.body };
    if (req.body.classification && MAJOR_CLASSIFICATIONS.includes(req.body.classification) && !existingIncident.ncaNotificationDue) {
      const detectedAt = existingIncident.detectedAt || new Date();
      updateData.ncaNotificationDue = new Date(new Date(detectedAt).getTime() + 24 * 60 * 60 * 1000);
    }
    
    const updated = await storage.updateMicaDoraIncident(id, updateData);
    res.json(updated);
  }));

  app.post("/api/mica-dora/incidents/:id/advance-phase", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    const { notes } = req.body;
    
    const incident = await storage.getMicaDoraIncident(id);
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const currentPhase = incident.responsePhase || 'detection';
    const nextPhase = getNextPhase(currentPhase);
    
    if (!nextPhase) {
      res.status(400).json({ error: "Incident is already in final phase or invalid current phase" });
      return;
    }
    
    const updated = await storage.updateMicaDoraIncident(id, { responsePhase: nextPhase as any });
    
    await storage.createIncidentTimelineEntry({
      incidentId: id,
      eventType: 'phase_change',
      eventDescription: notes || `Phase advanced from ${currentPhase} to ${nextPhase}`,
      performedBy: user?.claims?.sub || user?.id,
      previousPhase: currentPhase,
      newPhase: nextPhase,
      metadata: { action: 'advance_phase' },
    });
    
    res.json(updated);
  }));

  app.get("/api/mica-dora/incidents/:id/timeline", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const incident = await storage.getMicaDoraIncident(id);
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const timeline = await storage.getIncidentTimeline(id);
    res.json(timeline);
  }));

  app.post("/api/mica-dora/incidents/:id/timeline", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    
    const incident = await storage.getMicaDoraIncident(id);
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
  }));

  app.get("/api/mica-dora/incidents/:id/evidence", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const incident = await storage.getMicaDoraIncident(id);
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const evidence = await storage.getIncidentEvidence(id);
    res.json(evidence);
  }));

  app.post("/api/mica-dora/incidents/:id/evidence", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    
    const incident = await storage.getMicaDoraIncident(id);
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const evidenceItem = await storage.createIncidentEvidence({
      ...req.body,
      incidentId: id,
      uploadedBy: req.body.uploadedBy || user?.claims?.sub || user?.id,
    });
    
    await storage.createIncidentTimelineEntry({
      incidentId: id,
      eventType: 'evidence_added',
      eventDescription: `Evidence added: ${req.body.title || 'Untitled evidence'}`,
      performedBy: user?.claims?.sub || user?.id,
      metadata: { evidenceId: evidenceItem.id, evidenceType: req.body.evidenceType },
    });
    
    res.status(201).json(evidenceItem);
  }));

  app.get("/api/mica-dora/nca-notifications", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { orgProfileId, status, incidentId } = req.query;
    const filters: { orgProfileId?: string; status?: string; incidentId?: string } = {};
    if (orgProfileId) filters.orgProfileId = orgProfileId as string;
    if (status) filters.status = status as string;
    if (incidentId) filters.incidentId = incidentId as string;
    
    const notifications = await storage.getNcaNotifications(Object.keys(filters).length ? filters : undefined);
    res.json(notifications);
  }));

  app.post("/api/mica-dora/incidents/:id/nca-notification", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    
    const incident = await storage.getMicaDoraIncident(id);
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const notification = await storage.createNcaNotification({
      ...req.body,
      incidentId: id,
      orgProfileId: incident.orgProfileId,
      status: req.body.status || 'draft',
      submittedBy: req.body.submittedBy || user?.claims?.sub || user?.id,
    });
    
    await storage.createIncidentTimelineEntry({
      incidentId: id,
      eventType: 'nca_notification',
      eventDescription: `NCA notification created: ${req.body.notificationType || 'initial'}`,
      performedBy: user?.claims?.sub || user?.id,
      metadata: { notificationId: notification.id, status: notification.status },
    });
    
    res.status(201).json(notification);
  }));

  app.patch("/api/mica-dora/nca-notifications/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    
    const existingNotification = await storage.getNcaNotification(id);
    if (!existingNotification) {
      res.status(404).json({ error: "NCA notification not found" });
      return;
    }
    
    const previousStatus = existingNotification.status;
    const newStatus = req.body.status;
    
    const updated = await storage.updateNcaNotification(id, req.body);
    
    if (newStatus && newStatus !== previousStatus) {
      await storage.createIncidentTimelineEntry({
        incidentId: existingNotification.incidentId,
        eventType: 'nca_notification',
        eventDescription: `NCA notification status changed from ${previousStatus} to ${newStatus}`,
        performedBy: user?.claims?.sub || user?.id,
        metadata: { notificationId: id, previousStatus, newStatus },
      });
    }
    
    res.json(updated);
  }));

  // MiCA/DORA Incident Management Enhancement APIs

  app.get("/api/mica-dora/incident-templates", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const templates = await db.select().from(incidentTemplates).where(eq(incidentTemplates.isActive, true));
    res.json(templates);
  }));

  app.get("/api/mica-dora/incident-templates/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const template = await db.select().from(incidentTemplates).where(eq(incidentTemplates.id, parseInt(id))).limit(1);
    if (!template.length) {
      res.status(404).json({ error: "Template not found" });
      return;
    }
    res.json(template[0]);
  }));

  app.post("/api/mica-dora/incidents/from-template", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { templateId, ...overrides } = req.body;
    const user = req.user as any;
    
    if (!templateId) {
      res.status(400).json({ error: "templateId is required" });
      return;
    }
    
    const templates = await db.select().from(incidentTemplates).where(eq(incidentTemplates.id, templateId)).limit(1);
    if (!templates.length) {
      res.status(404).json({ error: "Template not found" });
      return;
    }
    
    const template = templates[0];
    const defaultFields = template.defaultFields as Record<string, any> || {};
    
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
  }));

  app.get("/api/mica-dora/incidents/:id/jurisdictions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const jurisdictions = await db.select().from(incidentJurisdictions).where(eq(incidentJurisdictions.incidentId, id));
    res.json(jurisdictions);
  }));

  app.post("/api/mica-dora/incidents/:id/jurisdictions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const jurisdictionData = {
      incidentId: id,
      ...req.body,
    };
    const inserted = await db.insert(incidentJurisdictions).values(jurisdictionData).returning();
    res.status(201).json(inserted[0]);
  }));

  app.delete("/api/mica-dora/incidents/:id/jurisdictions/:jurisdictionId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id, jurisdictionId } = req.params;
    await db.delete(incidentJurisdictions).where(
      and(
        eq(incidentJurisdictions.incidentId, id),
        eq(incidentJurisdictions.id, parseInt(jurisdictionId))
      )
    );
    res.status(204).send();
  }));

  app.get("/api/mica-dora/incidents/correlations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const incidents = await db.select().from(micaDoraIncidents).where(
      drizzleSql`${micaDoraIncidents.correlatedIncidentId} IS NOT NULL`
    );
    
    const correlationGroups: Record<string, any[]> = {};
    for (const incident of incidents) {
      const groupKey = incident.correlatedIncidentId || incident.id;
      if (!correlationGroups[groupKey]) {
        correlationGroups[groupKey] = [];
      }
      correlationGroups[groupKey].push(incident);
    }
    
    res.json({ correlationGroups, totalCorrelated: incidents.length });
  }));

  app.get("/api/mica-dora/incidents/:id/workflows", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const workflows = await db.select().from(incidentWorkflowLinks).where(eq(incidentWorkflowLinks.incidentId, id));
    res.json(workflows);
  }));

  app.post("/api/mica-dora/incidents/:id/workflows", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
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
  }));

  app.patch("/api/mica-dora/incidents/:id/workflows/:linkId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id, linkId } = req.params;
    const updateData = { ...req.body };
    if (req.body.status === "completed") {
      updateData.completedAt = new Date();
    }
    const updated = await db.update(incidentWorkflowLinks)
      .set(updateData)
      .where(and(
        eq(incidentWorkflowLinks.incidentId, id),
        eq(incidentWorkflowLinks.id, parseInt(linkId))
      ))
      .returning();
    if (!updated.length) {
      res.status(404).json({ error: "Workflow link not found" });
      return;
    }
    res.json(updated[0]);
  }));

  app.get("/api/mica-dora/incidents/:id/executives", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const executives = await db.select().from(incidentExecutiveImpacts).where(eq(incidentExecutiveImpacts.incidentId, id));
    res.json(executives);
  }));

  app.post("/api/mica-dora/incidents/:id/executives", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const impactData = {
      incidentId: id,
      ...req.body,
    };
    const inserted = await db.insert(incidentExecutiveImpacts).values(impactData).returning();
    res.status(201).json(inserted[0]);
  }));

  app.delete("/api/mica-dora/incidents/:id/executives/:impactId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id, impactId } = req.params;
    await db.delete(incidentExecutiveImpacts).where(
      and(
        eq(incidentExecutiveImpacts.incidentId, id),
        eq(incidentExecutiveImpacts.id, parseInt(impactId))
      )
    );
    res.status(204).send();
  }));

  app.get("/api/mica-dora/incidents/:id/liaison", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const engagements = await db.select().from(incidentLiaisonEngagements).where(eq(incidentLiaisonEngagements.incidentId, id));
    res.json(engagements);
  }));

  app.post("/api/mica-dora/incidents/:id/liaison", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const engagementData = {
      incidentId: id,
      ...req.body,
    };
    const inserted = await db.insert(incidentLiaisonEngagements).values(engagementData).returning();
    res.status(201).json(inserted[0]);
  }));

  app.patch("/api/mica-dora/incidents/:id/liaison/:engagementId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id, engagementId } = req.params;
    const updateData = { ...req.body };
    if (req.body.status === "completed") {
      updateData.completedAt = new Date();
    }
    const updated = await db.update(incidentLiaisonEngagements)
      .set(updateData)
      .where(and(
        eq(incidentLiaisonEngagements.incidentId, id),
        eq(incidentLiaisonEngagements.id, parseInt(engagementId))
      ))
      .returning();
    if (!updated.length) {
      res.status(404).json({ error: "Liaison engagement not found" });
      return;
    }
    res.json(updated[0]);
  }));

  app.post("/api/mica-dora/incidents/:id/nca-submit", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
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
    
    await db.update(micaDoraIncidents)
      .set({ ncaNotifiedAt: new Date(), currentPhase: "investigation" })
      .where(eq(micaDoraIncidents.id, id));
    
    res.status(201).json({
      notification: inserted[0],
      submissionReference,
      submittedAt: inserted[0].submittedAt,
    });
  }));

  app.get("/api/mica-dora/incidents/:id/nca-status", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const notifications = await db.select().from(ncaNotifications).where(eq(ncaNotifications.incidentId, id));
    
    const incident = await db.select({
      ncaNotificationDue: micaDoraIncidents.ncaNotificationDue,
      ncaNotifiedAt: micaDoraIncidents.ncaNotifiedAt,
      currentPhase: micaDoraIncidents.currentPhase,
    }).from(micaDoraIncidents).where(eq(micaDoraIncidents.id, id)).limit(1);
    
    if (!incident.length) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    
    const now = new Date();
    const dueDate = incident[0].ncaNotificationDue ? new Date(incident[0].ncaNotificationDue) : null;
    const isOverdue = dueDate && !incident[0].ncaNotifiedAt && now > dueDate;
    const hoursRemaining = dueDate && !incident[0].ncaNotifiedAt 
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
  }));

  app.post("/api/mica-dora/incidents/:id/evidence/auto-capture", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    const { sources } = req.body;
    
    const incident = await db.select().from(micaDoraIncidents).where(eq(micaDoraIncidents.id, id)).limit(1);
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
  }));

  app.get("/api/mica-dora/mock-drills", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const drills = await db.select().from(mockDrillRuns).orderBy(desc(mockDrillRuns.startedAt));
    res.json(drills);
  }));

  app.post("/api/mica-dora/mock-drills", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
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
  }));

  app.patch("/api/mica-dora/mock-drills/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const updateData = { ...req.body };
    if (req.body.status === "completed") {
      updateData.completedAt = new Date();
    }
    const updated = await db.update(mockDrillRuns)
      .set(updateData)
      .where(eq(mockDrillRuns.id, parseInt(id)))
      .returning();
    if (!updated.length) {
      res.status(404).json({ error: "Mock drill not found" });
      return;
    }
    res.json(updated[0]);
  }));

  app.get("/api/mica-dora/mock-drills/:id/incidents", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const incidents = await db.select().from(micaDoraIncidents).where(
      and(
        eq(micaDoraIncidents.isMockDrill, true),
        eq(micaDoraIncidents.templateId, parseInt(id))
      )
    );
    res.json(incidents);
  }));

  app.get("/api/mica-dora/liaison-engagements", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const engagements = await db.select().from(incidentLiaisonEngagements).orderBy(desc(incidentLiaisonEngagements.scheduledAt));
    res.json(engagements);
  }));

  app.get("/api/mica-dora/sla-dashboard", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const incidents = await db.select().from(micaDoraIncidents).where(
      drizzleSql`${micaDoraIncidents.currentPhase} NOT IN ('closed', 'post_incident_review')`
    ).orderBy(desc(micaDoraIncidents.detectedAt));
    
    const now = new Date();
    const slaStatuses = incidents.map(incident => {
      const ncaDue = incident.ncaNotificationDue ? new Date(incident.ncaNotificationDue) : null;
      const ncaNotified = incident.ncaNotifiedAt;
      
      let ncaSlaStatus: "compliant" | "at_risk" | "breached" | "not_applicable" = "not_applicable";
      let ncaCountdownHours: number | null = null;
      
      if (ncaDue) {
        if (ncaNotified) {
          ncaSlaStatus = new Date(ncaNotified) <= ncaDue ? "compliant" : "breached";
        } else {
          ncaCountdownHours = Math.floor((ncaDue.getTime() - now.getTime()) / (1000 * 60 * 60));
          if (ncaCountdownHours < 0) {
            ncaSlaStatus = "breached";
          } else if (ncaCountdownHours < 4) {
            ncaSlaStatus = "at_risk";
          } else {
            ncaSlaStatus = "compliant";
          }
        }
      }
      
      return {
        incidentId: incident.id,
        incidentNumber: incident.incidentNumber,
        title: incident.title,
        currentPhase: incident.currentPhase,
        doraClassification: incident.doraClassification,
        priority: incident.priority,
        detectedAt: incident.detectedAt,
        ncaNotificationDue: incident.ncaNotificationDue,
        ncaNotifiedAt: incident.ncaNotifiedAt,
        ncaSlaStatus,
        ncaCountdownHours,
        overallRisk: ncaSlaStatus === "breached" ? "critical" : ncaSlaStatus === "at_risk" ? "high" : "normal",
      };
    });
    
    const summary = {
      total: slaStatuses.length,
      compliant: slaStatuses.filter(s => s.ncaSlaStatus === "compliant").length,
      atRisk: slaStatuses.filter(s => s.ncaSlaStatus === "at_risk").length,
      breached: slaStatuses.filter(s => s.ncaSlaStatus === "breached").length,
      notApplicable: slaStatuses.filter(s => s.ncaSlaStatus === "not_applicable").length,
    };
    
    res.json({ summary, incidents: slaStatuses });
  }));
}
