/**
 * Partner Management Routes
 * 
 * Handles partner-related operations:
 * - Partner applications and onboarding
 * - Partner commissions and analytics
 * - Partner tier management and advancement
 * - Partner escalations
 * - MDF requests and specializations
 * - QBR templates and sessions
 * - Partner branding for co-branded trust centers
 * - Partner analytics (workflow usage, adoption)
 */

import crypto from 'crypto';
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { db } from "../db";
import {
  partnerQbrTemplates,
  insertPartnerCommissionSchema,
  insertMdfRequestSchema,
  insertPartnerSpecializationSchema,
  insertQbrSessionSchema,
  insertPartnerQbrTemplateSchema,
  auditLogs,
  workflowModeUsage
} from "@shared/schema";
import { desc, eq, and, gte, sql } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import {
  paginateArray,
  createPaginatedResponse,
  validateBody,
} from "../inputValidation";
import { logger } from "../logger";

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
    await db.insert(auditLogs).values({
      orgProfileId: orgProfileId ? parseInt(orgProfileId, 10) : undefined,
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: userId || undefined,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get('user-agent') || undefined,
    });
  } catch (err) {
    logger.error("Audit log error:", err);
  }
}

export function registerPartnerRoutes(app: Express): void {
  logger.info("[Routes] Registering partner routes");

  // ==================== PUBLIC PARTNER APPLICATION API ====================
  // Public: Submit partner application (no auth required)
  app.post("/api/partner-applications", async (req: Request, res: Response) => {
    try {
      const { companyName, website, contactName, contactEmail, contactPhone, companyType, whyPartner } = req.body;
      
      if (!companyName || !contactName || !contactEmail || !companyType) {
        return res.status(400).json({ error: "Missing required fields: companyName, contactName, contactEmail, companyType" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactEmail)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      const timestamp = Date.now().toString(36).toUpperCase();
      const random = crypto.randomBytes(4).toString('hex').toUpperCase().substring(0, 6);
      const partnerCode = `HP-${timestamp}-${random}`;

      const partner = await storage.createResellerPartner({
        companyName,
        partnerCode,
        contactName,
        contactEmail,
        contactPhone: contactPhone || null,
        website: website || null,
        companyType,
        tier: "registered",
        discountPercentage: 20,
        mdfPercentage: 0,
        certifiedMembers: 0,
        isActive: false,
        notes: whyPartner ? `Application reason: ${whyPartner}` : null,
      });

      res.status(201).json({ 
        success: true,
        message: "Partner application submitted successfully. Our team will review and contact you within 48 hours.",
        applicationId: partner.id,
        partnerCode: partner.partnerCode,
      });
    } catch (error) {
      logger.error("Error creating partner application:", error);
      res.status(500).json({ error: "Failed to submit partner application" });
    }
  });

  // ==================== PARTNER APPLICATIONS MANAGEMENT ====================
  
  // GET /api/partner-applications - List all pending partner applications
  app.get("/api/partner-applications", isAuthenticated, requireRole("admin", "halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const allPartners = await storage.getResellerPartners();
      const applications = allPartners.filter(p => !p.isActive);
      res.json(applications);
    } catch (error) {
      logger.error("Error fetching partner applications:", error);
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  // PATCH /api/partner-applications/:id - Update application status
  app.patch("/api/partner-applications/:id", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, reviewNotes } = req.body;
      
      const updateData: any = { notes: reviewNotes };
      
      if (status === "approved") {
        updateData.isActive = true;
      } else if (status === "rejected") {
        updateData.isActive = false;
        updateData.notes = `[REJECTED] ${reviewNotes || "Application rejected"}`;
      } else if (status === "under_review") {
        updateData.notes = `[UNDER REVIEW] ${reviewNotes || ""}`;
      }
      
      const partner = await storage.updateResellerPartner(id, updateData);
      
      if (!partner) {
        return res.status(404).json({ error: "Partner profile not found" });
      }
      
      res.json({ 
        ...partner, 
        status: partner.isActive ? "approved" : (partner.notes?.includes("[REJECTED]") ? "rejected" : partner.notes?.includes("[UNDER REVIEW]") ? "under_review" : "pending")
      });
    } catch (error) {
      logger.error("Error updating partner application:", error);
      res.status(500).json({ error: "Failed to update application" });
    }
  });

  // ==================== PARTNER COMMISSIONS ====================

  // GET /api/partner-commissions - List all commissions (admin only)
  app.get("/api/partner-commissions", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const commissions = await storage.getPartnerCommissions();
      res.json(commissions);
    } catch (error) {
      logger.error("Error fetching partner commissions:", error);
      res.status(500).json({ error: "Failed to fetch commissions" });
    }
  });

  // GET /api/partner-commissions/:partnerId - List commissions for a specific partner
  app.get("/api/partner-commissions/:partnerId", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const { partnerId } = req.params;
      const commissions = await storage.getPartnerCommissions(partnerId);
      res.json(commissions);
    } catch (error) {
      logger.error("Error fetching partner commissions:", error);
      res.status(500).json({ error: "Failed to fetch commissions" });
    }
  });

  // POST /api/partner-commissions - Create a commission entry
  app.post("/api/partner-commissions", isAuthenticated, requireRole("halogate_admin", "halogate_support"), validateBody(insertPartnerCommissionSchema), async (req: Request, res: Response) => {
    try {
      const commission = await storage.createPartnerCommission(req.body);
      await logAuditEvent(req, "CREATE", "partner_commission", commission.id, commission.clientName);
      res.status(201).json(commission);
    } catch (error) {
      logger.error("Error creating partner commission:", error);
      res.status(500).json({ error: "Failed to create commission" });
    }
  });

  // PATCH /api/partner-commissions/:id/status - Update commission status
  app.patch("/api/partner-commissions/:id/status", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const commission = await storage.updatePartnerCommissionStatus(id, status);
      if (!commission) {
        return res.status(404).json({ error: "Commission not found" });
      }
      
      await logAuditEvent(req, "UPDATE", "partner_commission", commission.id, commission.clientName, { status });
      res.json(commission);
    } catch (error) {
      logger.error("Error updating commission status:", error);
      res.status(500).json({ error: "Failed to update commission status" });
    }
  });

  // ==================== PARTNER TIER MANAGEMENT ====================

  // GET /api/partner-tier-history/:partnerId - Get tier history for a partner with pagination
  app.get("/api/partner-tier-history/:partnerId", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { partnerId } = req.params;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const history = await storage.getPartnerTierHistory(partnerId);
    const { paginatedItems, totalCount } = paginateArray(history, page, limit);
    res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
  }));

  // POST /api/partner-tier-advancement - Evaluate and apply automatic tier advancements
  app.post("/api/partner-tier-advancement", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const partners = await storage.getResellerPartners();
      const advancements: { partnerId: string; partnerCode: string; previousTier: string; newTier: string }[] = [];
      
      const tierThresholds = [
        { tier: "platinum", arrThreshold: 100000000, clientsThreshold: 15 },
        { tier: "gold", arrThreshold: 40000000, clientsThreshold: 8 },
        { tier: "silver", arrThreshold: 15000000, clientsThreshold: 3 },
        { tier: "registered", arrThreshold: 0, clientsThreshold: 0 },
      ];
      
      const tierOrder = ["registered", "silver", "gold", "platinum"];
      
      for (const partner of partners) {
        if (!partner.isActive) continue;
        
        const currentArr = partner.totalRevenue || 0;
        const activeClients = partner.activeSeats || 0;
        const currentTierIndex = tierOrder.indexOf(partner.tier || "registered");
        
        let qualifiedTier = "registered";
        for (const threshold of tierThresholds) {
          if (currentArr >= threshold.arrThreshold && activeClients >= threshold.clientsThreshold) {
            qualifiedTier = threshold.tier;
            break;
          }
        }
        
        const qualifiedTierIndex = tierOrder.indexOf(qualifiedTier);
        
        if (qualifiedTierIndex > currentTierIndex) {
          const user = req.user as any;
          const updatedBy = user?.claims?.sub;
          
          await storage.updateResellerPartnerTier(partner.id, qualifiedTier, updatedBy);
          
          advancements.push({
            partnerId: partner.id,
            partnerCode: partner.partnerCode,
            previousTier: partner.tier || "registered",
            newTier: qualifiedTier,
          });
        }
      }
      
      if (advancements.length > 0) {
        await logAuditEvent(req, "BATCH_UPDATE", "partner_tier_advancement", null, null, { advancements });
      }
      
      res.json({
        evaluated: partners.filter(p => p.isActive).length,
        advanced: advancements.length,
        advancements,
      });
    } catch (error) {
      logger.error("Error processing tier advancements:", error);
      res.status(500).json({ error: "Failed to process tier advancements" });
    }
  });

  // ==================== PARTNER ANALYTICS ====================

  // GET /api/partner-analytics - Get aggregate analytics for all partners
  app.get("/api/partner-analytics", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const partners = await storage.getResellerPartners();
      const commissions = await storage.getPartnerCommissions();
      
      const totalPartners = partners.length;
      const activePartners = partners.filter(p => p.isActive).length;
      const tierDistribution = {
        registered: partners.filter(p => p.tier === "registered").length,
        silver: partners.filter(p => p.tier === "silver").length,
        gold: partners.filter(p => p.tier === "gold").length,
        platinum: partners.filter(p => p.tier === "platinum").length,
      };
      
      const totalArr = partners.reduce((sum, p) => sum + (p.totalRevenue || 0), 0);
      const totalActiveSeats = partners.reduce((sum, p) => sum + (p.activeSeats || 0), 0);
      
      const pendingCommissions = commissions.filter(c => c.status === "pending");
      const totalPendingAmount = pendingCommissions.reduce((sum, c) => sum + c.commissionAmount, 0);
      const totalPaidAmount = commissions.filter(c => c.status === "paid").reduce((sum, c) => sum + c.commissionAmount, 0);
      
      res.json({
        totalPartners,
        activePartners,
        tierDistribution,
        totalArr,
        totalActiveSeats,
        commissions: {
          pendingCount: pendingCommissions.length,
          pendingAmount: totalPendingAmount,
          paidAmount: totalPaidAmount,
          totalCommissions: commissions.length,
        },
        partners: partners.map(p => ({
          id: p.id,
          companyName: p.companyName,
          partnerCode: p.partnerCode,
          tier: p.tier,
          activeSeats: p.activeSeats,
          totalRevenue: p.totalRevenue,
          isActive: p.isActive,
        })),
      });
    } catch (error) {
      logger.error("Error fetching partner analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // GET /api/partner-analytics/:partnerId - Get analytics for a specific partner
  app.get("/api/partner-analytics/:partnerId", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const { partnerId } = req.params;
      
      const partner = await storage.getResellerPartner(partnerId);
      if (!partner) {
        return res.status(404).json({ error: "Partner profile not found" });
      }
      
      const commissions = await storage.getPartnerCommissions(partnerId);
      const tierHistory = await storage.getPartnerTierHistory(partnerId);
      const snapshots = await storage.getPartnerPerformanceSnapshots(partnerId);
      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
      
      const pendingCommissions = commissions.filter(c => c.status === "pending");
      const approvedCommissions = commissions.filter(c => c.status === "approved");
      const paidCommissions = commissions.filter(c => c.status === "paid");
      
      res.json({
        partner: {
          id: partner.id,
          companyName: partner.companyName,
          partnerCode: partner.partnerCode,
          tier: partner.tier,
          activeSeats: partner.activeSeats,
          totalRevenue: partner.totalRevenue,
          discountPercentage: partner.discountPercentage,
          mdfPercentage: partner.mdfPercentage,
          isActive: partner.isActive,
          createdAt: partner.createdAt,
        },
        commissions: {
          pending: pendingCommissions.length,
          pendingAmount: pendingCommissions.reduce((sum, c) => sum + c.commissionAmount, 0),
          approved: approvedCommissions.length,
          approvedAmount: approvedCommissions.reduce((sum, c) => sum + c.commissionAmount, 0),
          paid: paidCommissions.length,
          paidAmount: paidCommissions.reduce((sum, c) => sum + c.commissionAmount, 0),
          total: commissions.length,
          history: commissions,
        },
        tierHistory,
        performanceSnapshots: snapshots,
        clients: {
          total: submissions.length,
          approved: submissions.filter(s => s.status === "approved").length,
          pending: submissions.filter(s => s.status === "submitted" || s.status === "under_review").length,
        },
      });
    } catch (error) {
      logger.error("Error fetching partner analytics:", error);
      res.status(500).json({ error: "Failed to fetch partner analytics" });
    }
  });

  // ==================== PARTNER ESCALATIONS ====================

  // GET /api/partner-escalations/metrics - Get escalation performance metrics
  app.get("/api/partner-escalations/metrics", isAuthenticated, requireRole("halogate_admin", "halogate_support", "partner_admin", "partner_support"), async (req: Request, res: Response) => {
    try {
      const { partnerId } = req.query;
      const metrics = await storage.getPartnerEscalationMetrics(partnerId as string | undefined);
      res.json(metrics);
    } catch (error) {
      logger.error("Error fetching partner escalation metrics:", error);
      res.status(500).json({ error: "Failed to fetch partner escalation metrics" });
    }
  });

  // GET /api/partner-escalations - Get partner escalations list
  app.get("/api/partner-escalations", isAuthenticated, requireRole("halogate_admin", "halogate_support", "partner_admin", "partner_support"), async (req: Request, res: Response) => {
    try {
      const { partnerId } = req.query;
      const escalations = await storage.getPartnerEscalations(partnerId as string | undefined);
      res.json(escalations);
    } catch (error) {
      logger.error("Error fetching partner escalations:", error);
      res.status(500).json({ error: "Failed to fetch partner escalations" });
    }
  });

  // POST /api/partner-escalations/:id/resolve - Resolve an escalation
  app.post("/api/partner-escalations/:id/resolve", isAuthenticated, requireRole("halogate_admin", "halogate_support"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { resolvedBy, resolutionNotes } = req.body;
      
      if (!resolvedBy || !resolutionNotes) {
        return res.status(400).json({ error: "resolvedBy and resolutionNotes are required" });
      }
      
      const resolved = await storage.resolvePartnerEscalation(id, resolvedBy, resolutionNotes);
      if (!resolved) {
        return res.status(404).json({ error: "Escalation not found" });
      }
      res.json(resolved);
    } catch (error) {
      logger.error("Error resolving partner escalation:", error);
      res.status(500).json({ error: "Failed to resolve partner escalation" });
    }
  });

  // ==================== PARTNER MDF REQUESTS ====================

  // GET /api/partner/mdf-requests/:partnerId - Get MDF requests for a partner
  app.get("/api/partner/mdf-requests/:partnerId", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { partnerId } = req.params;
    const requests = await storage.getMdfRequestsByPartner(partnerId);
    res.json(requests);
  }));

  // POST /api/partner/mdf-requests - Create a new MDF request
  app.post("/api/partner/mdf-requests", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const validated = insertMdfRequestSchema.parse(req.body);
    const request = await storage.createMdfRequest(validated);
    await logAuditEvent(req, "CREATE", "mdf_request", request.id, request.eventName);
    res.status(201).json(request);
  }));

  // PATCH /api/partner/mdf-requests/:id - Update an MDF request
  app.patch("/api/partner/mdf-requests/:id", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const request = await storage.updateMdfRequest(id, req.body);
    if (!request) {
      return res.status(404).json({ error: "MDF request not found" });
    }
    await logAuditEvent(req, "UPDATE", "mdf_request", request.id, request.eventName);
    res.json(request);
  }));

  // GET /api/partner/mdf-budget/:partnerId/:fiscalYear - Get MDF budget for a partner
  app.get("/api/partner/mdf-budget/:partnerId/:fiscalYear", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { partnerId, fiscalYear } = req.params;
    const budget = await storage.getPartnerMdfBudget(partnerId, parseInt(fiscalYear));
    if (!budget) {
      return res.status(404).json({ error: "MDF budget not found" });
    }
    res.json(budget);
  }));

  // ==================== PARTNER SPECIALIZATIONS ====================

  // GET /api/partner/specializations/:partnerId - Get partner specializations
  app.get("/api/partner/specializations/:partnerId", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { partnerId } = req.params;
    const specializations = await storage.getPartnerSpecializations(partnerId);
    res.json(specializations);
  }));

  // POST /api/partner/specializations - Create a new partner specialization
  app.post("/api/partner/specializations", isAuthenticated, requireRole("halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const validated = insertPartnerSpecializationSchema.parse(req.body);
    const specialization = await storage.createPartnerSpecialization(validated);
    await logAuditEvent(req, "CREATE", "partner_specialization", specialization.id, specialization.specializationType);
    res.status(201).json(specialization);
  }));

  // PATCH /api/partner/specializations/:id - Update a partner specialization
  app.patch("/api/partner/specializations/:id", isAuthenticated, requireRole("halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const specialization = await storage.updatePartnerSpecialization(id, req.body);
    if (!specialization) {
      return res.status(404).json({ error: "Partner specialization not found" });
    }
    await logAuditEvent(req, "UPDATE", "partner_specialization", specialization.id, specialization.specializationType);
    res.json(specialization);
  }));

  // ==================== PARTNER QBR SESSIONS ====================

  // GET /api/partner/qbr-sessions/:partnerId - Get QBR sessions for a partner
  app.get("/api/partner/qbr-sessions/:partnerId", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { partnerId } = req.params;
    const sessions = await storage.getQbrSessionsByPartner(partnerId);
    res.json(sessions);
  }));

  // POST /api/partner/qbr-sessions - Create a new QBR session
  app.post("/api/partner/qbr-sessions", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const validated = insertQbrSessionSchema.parse(req.body);
    const session = await storage.createQbrSession(validated);
    await logAuditEvent(req, "CREATE", "qbr_session", session.id, `QBR for ${session.partnerId}`);
    res.status(201).json(session);
  }));

  // ==================== PARTNER ANALYTICS - WORKFLOW USAGE ====================

  // GET /api/partner/analytics/workflow-usage - Get aggregated workflow usage for partner's clients
  app.get("/api/partner/analytics/workflow-usage", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partnerId: string | undefined;
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      partnerId = partner.id;
    } else {
      partnerId = req.query.partnerId as string;
      if (!partnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    const clientOrgIds = submissions
      .filter(s => s.status === "active" && s.provisionedOrgId)
      .map(s => s.provisionedOrgId as string);
    
    const modes = ["quick-start", "guided", "advanced", "automated"];
    const cutoff30 = new Date(); cutoff30.setDate(cutoff30.getDate() - 30);

    let usageRows: { mode: string; totalSessions: number; uniqueUsers: number; totalMinutes: number }[] = [];
    let recentOrgActivity: { orgId: string; lastActiveAt: string; sessionsLast7: number; topMode: string | null }[] = [];

    if (clientOrgIds.length > 0) {
      const rows = await db
        .select({
          mode: workflowModeUsage.mode,
          totalSessions: sql<number>`count(*)::int`,
          uniqueUsers: sql<number>`count(distinct user_id)::int`,
          totalMinutes: sql<number>`coalesce(sum(duration_minutes), 0)::int`,
        })
        .from(workflowModeUsage)
        .where(and(sql`org_id = ANY(${clientOrgIds})`, gte(workflowModeUsage.activatedAt, cutoff30)))
        .groupBy(workflowModeUsage.mode);
      usageRows = rows as typeof usageRows;

      const cutoff7 = new Date(); cutoff7.setDate(cutoff7.getDate() - 7);
      const activityRows = await db
        .select({
          orgId: workflowModeUsage.orgId,
          lastActiveAt: sql<string>`max(activated_at)::text`,
          sessionsLast7: sql<number>`count(*)::int`,
          topMode: sql<string>`mode() within group (order by mode)`,
        })
        .from(workflowModeUsage)
        .where(and(sql`org_id = ANY(${clientOrgIds})`, gte(workflowModeUsage.activatedAt, cutoff7)))
        .groupBy(workflowModeUsage.orgId)
        .limit(10);
      recentOrgActivity = activityRows as typeof recentOrgActivity;
    }

    const usageByMode = modes.map(mode => {
      const row = usageRows.find(r => r.mode === mode);
      const totalSessions = row?.totalSessions ?? 0;
      const totalMinutes = row?.totalMinutes ?? 0;
      return {
        mode,
        totalSessions,
        uniqueUsers: row?.uniqueUsers ?? 0,
        avgDurationMinutes: totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0,
        completionRate: 0, // not tracked yet
      };
    });

    const recentActivity = recentOrgActivity.map(r => ({
      clientOrgId: r.orgId,
      lastActiveAt: r.lastActiveAt,
      sessionsLast7Days: r.sessionsLast7,
      mostUsedMode: r.topMode || "quick-start",
    }));

    res.json({
      partnerId,
      totalClients: clientOrgIds.length,
      usageByMode,
      recentActivity,
      generatedAt: new Date().toISOString(),
    });
  }));

  // GET /api/partner/analytics/workflow-usage/:clientId - Get specific client's usage
  app.get("/api/partner/analytics/workflow-usage/:clientId", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { clientId } = req.params;
    const user = req.user as any;
    
    let partnerId: string | undefined;
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      partnerId = partner.id;
    } else {
      partnerId = req.query.partnerId as string;
    }
    
    if (partnerId) {
      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
      const client = submissions.find(s => s.provisionedOrgId === clientId);
      if (!client) {
        return res.status(404).json({ error: "Client not found or not associated with partner" });
      }
    }
    
    const modes = ["quick-start", "guided", "advanced", "automated"];
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30);

    const modeRows = await db
      .select({
        mode: workflowModeUsage.mode,
        totalSessions: sql<number>`count(*)::int`,
        uniqueUsers: sql<number>`count(distinct user_id)::int`,
        totalMinutes: sql<number>`coalesce(sum(duration_minutes), 0)::int`,
      })
      .from(workflowModeUsage)
      .where(and(eq(workflowModeUsage.orgId, clientId), gte(workflowModeUsage.activatedAt, cutoff)))
      .groupBy(workflowModeUsage.mode);

    const dailyRows = await db
      .select({
        date: sql<string>`date_trunc('day', activated_at)::date::text`,
        sessions: sql<number>`count(*)::int`,
        uniqueUsers: sql<number>`count(distinct user_id)::int`,
      })
      .from(workflowModeUsage)
      .where(and(eq(workflowModeUsage.orgId, clientId), gte(workflowModeUsage.activatedAt, cutoff)))
      .groupBy(sql`date_trunc('day', activated_at)::date`);

    const usageByMode = modes.map(mode => {
      const row = modeRows.find(r => r.mode === mode);
      const totalSessions = row?.totalSessions ?? 0;
      const totalMinutes = row?.totalMinutes ?? 0;
      return {
        mode,
        totalSessions,
        uniqueUsers: row?.uniqueUsers ?? 0,
        avgDurationMinutes: totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0,
        completionRate: 0,
      };
    });

    res.json({
      clientOrgId: clientId,
      usageByMode,
      dailyActivity: dailyRows,
      generatedAt: new Date().toISOString(),
    });
  }));

  // GET /api/partner/analytics/adoption-summary - Get adoption rates by mode
  app.get("/api/partner/analytics/adoption-summary", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partnerId: string | undefined;
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      partnerId = partner.id;
    } else {
      partnerId = req.query.partnerId as string;
      if (!partnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    const clientOrgIds = submissions
      .filter(s => s.status === "active" && s.provisionedOrgId)
      .map(s => s.provisionedOrgId as string);
    
    const modes = ["quick-start", "guided", "advanced", "automated"];

    const getTrend = async (days: number) => {
      const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days);
      if (clientOrgIds.length === 0) return modes.map(m => ({ mode: m, adoptionRate: 0, avgSessionsPerClient: 0, avgMinutesPerSession: 0 }));
      const rows = await db
        .select({
          mode: workflowModeUsage.mode,
          sessions: sql<number>`count(*)::int`,
          uniqueOrgs: sql<number>`count(distinct org_id)::int`,
          totalMinutes: sql<number>`coalesce(sum(duration_minutes), 0)::int`,
        })
        .from(workflowModeUsage)
        .where(and(sql`org_id = ANY(${clientOrgIds})`, gte(workflowModeUsage.activatedAt, cutoff)))
        .groupBy(workflowModeUsage.mode);
      return modes.map(mode => {
        const row = rows.find(r => r.mode === mode);
        const sessions = row?.sessions ?? 0;
        const uniqueOrgs = row?.uniqueOrgs ?? 0;
        const totalMinutes = row?.totalMinutes ?? 0;
        return {
          mode,
          adoptionRate: Math.round((uniqueOrgs / Math.max(clientOrgIds.length, 1)) * 100),
          avgSessionsPerClient: uniqueOrgs > 0 ? Math.round(sessions / uniqueOrgs) : 0,
          avgMinutesPerSession: sessions > 0 ? Math.round(totalMinutes / sessions) : 0,
        };
      });
    };

    const [trend30, trend60, trend90] = await Promise.all([getTrend(30), getTrend(60), getTrend(90)]);

    const cutoff30 = new Date(); cutoff30.setDate(cutoff30.getDate() - 30);
    let activeClientCount = 0;
    if (clientOrgIds.length > 0) {
      const activeRows = await db.select({ orgId: workflowModeUsage.orgId }).from(workflowModeUsage)
        .where(and(sql`org_id = ANY(${clientOrgIds})`, gte(workflowModeUsage.activatedAt, cutoff30)))
        .groupBy(workflowModeUsage.orgId);
      activeClientCount = activeRows.length;
    }

    const topMode = [...trend30].sort((a, b) => b.adoptionRate - a.adoptionRate)[0]?.mode || "automated";
    const underutilizedMode = [...trend30].sort((a, b) => a.adoptionRate - b.adoptionRate)[0]?.mode || "advanced";

    const overallStats = {
      totalClients: clientOrgIds.length,
      activeClients: activeClientCount,
      avgUtilizationScore: clientOrgIds.length > 0 ? Math.round((activeClientCount / clientOrgIds.length) * 100) : 0,
      topMode,
      underutilizedMode,
    };

    const featureRecommendations = trend30
      .filter(t => t.adoptionRate < 30)
      .slice(0, 3)
      .map(t => ({
        mode: t.mode,
        message: `${t.mode} mode has ${t.adoptionRate}% adoption - consider targeted outreach`,
        priority: t.adoptionRate < 10 ? "high" : "medium",
      }));

    res.json({
      overallStats,
      trends: {
        last30Days: trend30,
        last60Days: trend60,
        last90Days: trend90,
      },
      featureRecommendations,
    });
  }));

  // ==================== PARTNER BRANDING (CO-BRANDED TRUST CENTER) ====================

  // GET /api/partner/branding - Get partner's branding config
  app.get("/api/partner/branding", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partnerId: string | undefined;
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      if (partner.tier !== "platinum") {
        return res.status(403).json({ error: "Co-Branded Trust Center is only available for Platinum partners" });
      }
      partnerId = partner.id;
    } else {
      const { partnerId: reqPartnerId } = req.query;
      if (!reqPartnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
      partnerId = reqPartnerId as string;
    }
    
    const brandingConfig = await storage.getPartnerBrandingConfig(partnerId);
    res.json(brandingConfig);
  }));

  // PUT /api/partner/branding - Update partner's branding config
  app.put("/api/partner/branding", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partner: any;
    
    if (user.role === "reseller") {
      partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      if (partner.tier !== "platinum") {
        return res.status(403).json({ error: "Co-Branded Trust Center is only available for Platinum partners" });
      }
    } else {
      const { partnerId } = req.body;
      if (!partnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
      partner = await storage.getResellerPartner(partnerId);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
    }
    
    const updateData = {
      partnerId: partner.id,
      partnerCode: partner.partnerCode,
      companyName: req.body.companyName || partner.companyName,
      logoUrl: req.body.logoUrl,
      primaryColor: req.body.primaryColor,
      secondaryColor: req.body.secondaryColor,
      contactEmail: req.body.contactEmail,
      customDomain: req.body.customDomain,
      trustCenterHeader: req.body.trustCenterHeader,
      trustCenterFooter: req.body.trustCenterFooter,
      poweredByText: req.body.poweredByText,
      showPoweredBy: req.body.showPoweredBy !== false,
      isActive: req.body.isActive !== false,
    };
    
    const brandingConfig = await storage.upsertPartnerBrandingConfig(updateData);
    res.json(brandingConfig);
  }));

  // GET /api/partner/branding/clients - Get list of clients using partner's branding
  app.get("/api/partner/branding/clients", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partnerId: string | undefined;
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      if (partner.tier !== "platinum") {
        return res.status(403).json({ error: "Co-Branded Trust Center is only available for Platinum partners" });
      }
      partnerId = partner.id;
    } else {
      const { partnerId: reqPartnerId } = req.query;
      if (!reqPartnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
      partnerId = reqPartnerId as string;
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    const activeClients = submissions
      .filter(s => s.status === "active" && s.provisionedOrgId)
      .map(s => ({
        id: s.id,
        companyName: s.clientCompanyName,
        orgId: s.provisionedOrgId,
        submittedAt: s.createdAt,
      }));
    
    res.json(activeClients);
  }));

  // ==================== PARTNER QBR TEMPLATES ====================

  // GET /api/partner/qbr/templates - List partner's QBR templates
  app.get("/api/partner/qbr/templates", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partnerId: string;
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      if (partner.tier !== "gold" && partner.tier !== "platinum") {
        return res.status(403).json({ error: "QBR Templates feature is only available for Gold and Platinum partners" });
      }
      partnerId = partner.id;
    } else {
      const { partnerId: reqPartnerId } = req.query;
      if (!reqPartnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
      partnerId = reqPartnerId as string;
    }
    
    const templates = await db.select().from(partnerQbrTemplates).where(eq(partnerQbrTemplates.partnerId, partnerId)).orderBy(desc(partnerQbrTemplates.createdAt));
    res.json(templates);
  }));

  // POST /api/partner/qbr/templates - Create new template
  app.post("/api/partner/qbr/templates", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    let partnerId: string;
    let partnerCode: string;
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      if (partner.tier !== "gold" && partner.tier !== "platinum") {
        return res.status(403).json({ error: "QBR Templates feature is only available for Gold and Platinum partners" });
      }
      partnerId = partner.id;
      partnerCode = partner.partnerCode;
    } else {
      const { partnerId: reqPartnerId } = req.body;
      if (!reqPartnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
      const partner = await storage.getResellerPartnerById(reqPartnerId);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      partnerId = partner.id;
      partnerCode = partner.partnerCode;
    }
    
    const data = insertPartnerQbrTemplateSchema.parse({
      ...req.body,
      partnerId,
      partnerCode,
    });
    
    if (data.isDefault) {
      await db.update(partnerQbrTemplates)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(partnerQbrTemplates.partnerId, partnerId));
    }
    
    const [template] = await db.insert(partnerQbrTemplates).values(data).returning();
    res.status(201).json(template);
  }));

  // PUT /api/partner/qbr/templates/:id - Update template
  app.put("/api/partner/qbr/templates/:id", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const templateId = req.params.id;
    
    const [template] = await db.select().from(partnerQbrTemplates).where(eq(partnerQbrTemplates.id, templateId));
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner || partner.id !== template.partnerId) {
        return res.status(403).json({ error: "Access denied" });
      }
    }
    
    const { templateName, sections, isDefault } = req.body;
    
    if (isDefault) {
      await db.update(partnerQbrTemplates)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(partnerQbrTemplates.partnerId, template.partnerId));
    }
    
    const [updated] = await db.update(partnerQbrTemplates)
      .set({
        templateName: templateName || template.templateName,
        sections: sections || template.sections,
        isDefault: isDefault ?? template.isDefault,
        updatedAt: new Date(),
      })
      .where(eq(partnerQbrTemplates.id, templateId))
      .returning();
    
    res.json(updated);
  }));

  // DELETE /api/partner/qbr/templates/:id - Delete template
  app.delete("/api/partner/qbr/templates/:id", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const templateId = req.params.id;
    
    const [template] = await db.select().from(partnerQbrTemplates).where(eq(partnerQbrTemplates.id, templateId));
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner || partner.id !== template.partnerId) {
        return res.status(403).json({ error: "Access denied" });
      }
    }
    
    await db.delete(partnerQbrTemplates).where(eq(partnerQbrTemplates.id, templateId));
    res.json({ success: true });
  }));

  // GET /api/partner/qbr/generate/:clientId - Generate QBR report for a client
  app.get("/api/partner/qbr/generate/:clientId", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { clientId: clientOrgId } = req.params;
    const { templateId } = req.query;
    const user = req.user as any;
    
    let partnerId: string;
    let partnerName: string;
    
    if (user.role === "reseller") {
      const partner = await storage.getResellerPartnerByUserId(user.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      if (partner.tier !== "gold" && partner.tier !== "platinum") {
        return res.status(403).json({ error: "QBR Reports feature is only available for Gold and Platinum partners" });
      }
      partnerId = partner.id;
      partnerName = partner.companyName;
    } else {
      const { partnerId: reqPartnerId } = req.query;
      if (!reqPartnerId) {
        return res.status(400).json({ error: "Partner ID required for admin access" });
      }
      const partner = await storage.getResellerPartnerById(reqPartnerId as string);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      partnerId = partner.id;
      partnerName = partner.companyName;
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    const client = submissions.find(s => s.provisionedOrgId === clientOrgId);
    if (!client) {
      return res.status(404).json({ error: "Client not found or not associated with this partner" });
    }
    
    let template = null;
    if (templateId) {
      const [t] = await db.select().from(partnerQbrTemplates).where(eq(partnerQbrTemplates.id, templateId as string));
      template = t;
    } else {
      const [t] = await db.select().from(partnerQbrTemplates).where(and(
        eq(partnerQbrTemplates.partnerId, partnerId),
        eq(partnerQbrTemplates.isDefault, true)
      ));
      template = t;
    }
    
    const now = new Date();
    const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 - 3, 1);
    const quarterEnd = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 0);
    
    const generateSectionData = (type: string) => {
      switch (type) {
        case "compliance_summary":
          return { score: 87, trend: "+5%", highlights: ["GDPR compliant", "SOC 2 Type II ready"] };
        case "risk_overview":
          return { openRisks: 3, closedThisQuarter: 12, avgResolutionDays: 7 };
        case "policy_status":
          return { totalPolicies: 24, upToDate: 22, pendingReview: 2 };
        case "recommendations":
          return { items: ["Implement MFA for all users", "Review data retention policy"] };
        default:
          return {};
      }
    };
    
    const reportData = {
      clientName: client.clientCompanyName,
      reportPeriod: {
        start: quarterStart.toISOString(),
        end: quarterEnd.toISOString(),
      },
      generatedBy: partnerName,
      sections: template?.sections?.filter((s: any) => s.enabled).map((s: any) => ({
        type: s.type,
        title: s.title,
        data: generateSectionData(s.type),
      })) || [],
      generatedAt: new Date().toISOString(),
    };
    
    res.json(reportData);
  }));

  logger.info("[Routes] Partner routes registered successfully");
}
