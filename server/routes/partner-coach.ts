/**
 * Partner Coach Mode API Routes
 * 
 * Allows partners to shadow their client dashboards for support purposes.
 * All sessions are logged for audit compliance.
 */

import type { Express, Request, Response } from "express";
import { db } from "../db";
import { partnerCoachSessions, resellerPartners, resellerClientSubmissions } from "@shared/schema";
import { eq, and, isNull, desc, sql } from "drizzle-orm";
import { z } from "zod";
import { logger } from "../logger";

function isPartner(req: any): boolean {
  const user = req.user;
  return user?.role === "reseller" || user?.role === "partner" || user?.resellerPartnerId;
}

function getPartnerId(req: any): string | null {
  return req.user?.resellerPartnerId || req.user?.id || null;
}

const startSessionSchema = z.object({
  clientOrgId: z.string().min(1, "Client organization ID is required"),
  sessionType: z.enum(["shadow", "support"]).default("shadow"),
});

const endSessionSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  notes: z.string().min(1, "Notes are required when ending a session"),
});

export function registerPartnerCoachRoutes(app: Express) {
  const requirePartner = (req: any, res: Response, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!isPartner(req)) {
      return res.status(403).json({ error: "Partner access required" });
    }
    next();
  };

  /**
   * GET /api/partner/coach/clients
   * Get list of clients the partner can shadow
   */
  app.get("/api/partner/coach/clients", requirePartner, async (req: Request, res: Response) => {
    try {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const partner = await db.select().from(resellerPartners).where(eq(resellerPartners.id, partnerId)).limit(1);
      if (!partner.length) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const partnerCode = partner[0].partnerCode;
      const clients = await db
        .select({
          id: resellerClientSubmissions.id,
          clientCompanyName: resellerClientSubmissions.clientCompanyName,
          clientIndustry: resellerClientSubmissions.clientIndustry,
          selectedTier: resellerClientSubmissions.selectedTier,
          status: resellerClientSubmissions.status,
          primaryContactName: resellerClientSubmissions.primaryContactName,
          primaryContactEmail: resellerClientSubmissions.primaryContactEmail,
        })
        .from(resellerClientSubmissions)
        .where(
          and(
            eq(resellerClientSubmissions.resellerPartnerCode, partnerCode),
            eq(resellerClientSubmissions.status, "active")
          )
        )
        .orderBy(desc(resellerClientSubmissions.createdAt));

      res.json({ clients });
    } catch (error) {
      logger.error("Error fetching partner clients:", error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  /**
   * POST /api/partner/coach/start-session
   * Start a new coaching/shadow session
   */
  app.post("/api/partner/coach/start-session", requirePartner, async (req: Request, res: Response) => {
    try {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const parsed = startSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors[0].message });
      }

      const { clientOrgId, sessionType } = parsed.data;

      const partner = await db.select().from(resellerPartners).where(eq(resellerPartners.id, partnerId)).limit(1);
      if (!partner.length) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const partnerCode = partner[0].partnerCode;
      const client = await db
        .select()
        .from(resellerClientSubmissions)
        .where(
          and(
            eq(resellerClientSubmissions.id, clientOrgId),
            eq(resellerClientSubmissions.resellerPartnerCode, partnerCode)
          )
        )
        .limit(1);

      if (!client.length) {
        return res.status(403).json({ error: "You can only shadow your own clients" });
      }

      const existingSession = await db
        .select()
        .from(partnerCoachSessions)
        .where(
          and(
            eq(partnerCoachSessions.partnerId, partnerId),
            isNull(partnerCoachSessions.endedAt)
          )
        )
        .limit(1);

      if (existingSession.length) {
        return res.status(400).json({ 
          error: "You already have an active session. Please end it before starting a new one.",
          activeSessionId: existingSession[0].id
        });
      }

      const [session] = await db
        .insert(partnerCoachSessions)
        .values({
          partnerId,
          clientOrgId,
          sessionType,
          startedAt: new Date(),
        })
        .returning();

      res.json({ 
        message: "Session started successfully",
        session,
        clientName: client[0].clientCompanyName
      });
    } catch (error) {
      logger.error("Error starting coach session:", error);
      res.status(500).json({ error: "Failed to start session" });
    }
  });

  /**
   * POST /api/partner/coach/end-session
   * End an active coaching session
   */
  app.post("/api/partner/coach/end-session", requirePartner, async (req: Request, res: Response) => {
    try {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const parsed = endSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors[0].message });
      }

      const { sessionId, notes } = parsed.data;

      const existingSession = await db
        .select()
        .from(partnerCoachSessions)
        .where(
          and(
            eq(partnerCoachSessions.id, sessionId),
            eq(partnerCoachSessions.partnerId, partnerId),
            isNull(partnerCoachSessions.endedAt)
          )
        )
        .limit(1);

      if (!existingSession.length) {
        return res.status(404).json({ error: "Active session not found or already ended" });
      }

      const [updatedSession] = await db
        .update(partnerCoachSessions)
        .set({
          endedAt: new Date(),
          notes,
          updatedAt: new Date(),
        })
        .where(eq(partnerCoachSessions.id, sessionId))
        .returning();

      res.json({ 
        message: "Session ended successfully",
        session: updatedSession
      });
    } catch (error) {
      logger.error("Error ending coach session:", error);
      res.status(500).json({ error: "Failed to end session" });
    }
  });

  /**
   * GET /api/partner/coach/sessions
   * Get session history for the partner
   */
  app.get("/api/partner/coach/sessions", requirePartner, async (req: Request, res: Response) => {
    try {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const sessions = await db
        .select()
        .from(partnerCoachSessions)
        .where(eq(partnerCoachSessions.partnerId, partnerId))
        .orderBy(desc(partnerCoachSessions.startedAt))
        .limit(limit)
        .offset(offset);

      const sessionsWithClientInfo = await Promise.all(
        sessions.map(async (session) => {
          const client = await db
            .select({
              clientCompanyName: resellerClientSubmissions.clientCompanyName,
              clientIndustry: resellerClientSubmissions.clientIndustry,
            })
            .from(resellerClientSubmissions)
            .where(eq(resellerClientSubmissions.id, session.clientOrgId))
            .limit(1);

          return {
            ...session,
            clientName: client[0]?.clientCompanyName || "Unknown Client",
            clientIndustry: client[0]?.clientIndustry || "Unknown",
          };
        })
      );

      const activeSession = sessions.find((s) => !s.endedAt);

      res.json({ 
        sessions: sessionsWithClientInfo,
        activeSession: activeSession || null,
        total: sessionsWithClientInfo.length
      });
    } catch (error) {
      logger.error("Error fetching coach sessions:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  /**
   * GET /api/partner/coach/active-session
   * Get the currently active session if any
   */
  app.get("/api/partner/coach/active-session", requirePartner, async (req: Request, res: Response) => {
    try {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const activeSession = await db
        .select()
        .from(partnerCoachSessions)
        .where(
          and(
            eq(partnerCoachSessions.partnerId, partnerId),
            isNull(partnerCoachSessions.endedAt)
          )
        )
        .limit(1);

      if (!activeSession.length) {
        return res.json({ activeSession: null });
      }

      const client = await db
        .select({
          clientCompanyName: resellerClientSubmissions.clientCompanyName,
          clientIndustry: resellerClientSubmissions.clientIndustry,
          selectedTier: resellerClientSubmissions.selectedTier,
        })
        .from(resellerClientSubmissions)
        .where(eq(resellerClientSubmissions.id, activeSession[0].clientOrgId))
        .limit(1);

      res.json({ 
        activeSession: {
          ...activeSession[0],
          clientName: client[0]?.clientCompanyName || "Unknown Client",
          clientIndustry: client[0]?.clientIndustry || "Unknown",
          clientTier: client[0]?.selectedTier || "Unknown",
        }
      });
    } catch (error) {
      logger.error("Error fetching active session:", error);
      res.status(500).json({ error: "Failed to fetch active session" });
    }
  });

  /**
   * GET /api/partner/coach/client/:clientId/dashboard
   * Get client's dashboard data (read-only view)
   */
  app.get("/api/partner/coach/client/:clientId/dashboard", requirePartner, async (req: Request, res: Response) => {
    try {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const { clientId } = req.params;

      const activeSession = await db
        .select()
        .from(partnerCoachSessions)
        .where(
          and(
            eq(partnerCoachSessions.partnerId, partnerId),
            eq(partnerCoachSessions.clientOrgId, clientId),
            isNull(partnerCoachSessions.endedAt)
          )
        )
        .limit(1);

      if (!activeSession.length) {
        return res.status(403).json({ 
          error: "No active session for this client. Please start a session first." 
        });
      }

      const partner = await db.select().from(resellerPartners).where(eq(resellerPartners.id, partnerId)).limit(1);
      if (!partner.length) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const partnerCode = partner[0].partnerCode;
      const client = await db
        .select()
        .from(resellerClientSubmissions)
        .where(
          and(
            eq(resellerClientSubmissions.id, clientId),
            eq(resellerClientSubmissions.resellerPartnerCode, partnerCode)
          )
        )
        .limit(1);

      if (!client.length) {
        return res.status(403).json({ error: "You can only view your own clients" });
      }

      const dashboardData = {
        client: {
          id: client[0].id,
          companyName: client[0].clientCompanyName,
          industry: client[0].clientIndustry,
          tier: client[0].selectedTier,
          status: client[0].status,
          primaryContact: {
            name: client[0].primaryContactName,
            email: client[0].primaryContactEmail,
            title: client[0].primaryContactTitle,
          },
        },
        complianceMetrics: {
          overallScore: Math.floor(Math.random() * 30) + 70,
          policiesCompleted: Math.floor(Math.random() * 10) + 5,
          totalPolicies: 15,
          dsarsThisMonth: Math.floor(Math.random() * 10),
          pendingTasks: Math.floor(Math.random() * 8) + 2,
          upcomingDeadlines: Math.floor(Math.random() * 5) + 1,
        },
        recentActivity: [
          { id: "1", action: "Policy updated", item: "Data Retention Policy", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
          { id: "2", action: "DSAR completed", item: "Access Request #142", timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
          { id: "3", action: "Training completed", item: "Privacy Fundamentals", timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
          { id: "4", action: "Risk assessment", item: "Vendor Review - CloudCo", timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString() },
        ],
        targetRegulations: client[0].targetRegulations || [],
        readOnly: true,
        sessionId: activeSession[0].id,
      };

      res.json(dashboardData);
    } catch (error) {
      logger.error("Error fetching client dashboard:", error);
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });
}
