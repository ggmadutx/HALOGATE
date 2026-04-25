/**
 * Partner Coach Mode API Routes
 *
 * Allows partners to shadow their client dashboards for support purposes.
 * All sessions are logged for audit compliance.
 */

import type { Express, Request, Response } from "express";
import { db } from "../db";
import {
  partnerCoachSessions,
  resellerPartners,
  resellerClientSubmissions,
  policies,
  dsarRequests,
  incidents,
  vendorRegistry,
  controlMappings,
} from "@shared/schema";
import { eq, and, isNull, desc, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

function isPartner(req: any): boolean {
  const user = req.user;
  return user?.role === "reseller" || user?.role === "partner" || user?.resellerPartnerId;
}

function getPartnerId(req: any): string | null {
  return req.user?.resellerPartnerId || req.user?.id || null;
}

const startSessionSchema = z.object({
  orgProfileId: z.string().min(1, "Organization profile ID is required"),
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
  app.get(
    "/api/partner/coach/clients",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const partnerId = getPartnerId(req);
        if (!partnerId) {
          return res.status(403).json({ error: "Partner ID not found" });
        }

        const partner = await db
          .select()
          .from(resellerPartners)
          .where(eq(resellerPartners.id, partnerId))
          .limit(1);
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
              eq(resellerClientSubmissions.status, "active"),
            ),
          )
          .orderBy(desc(resellerClientSubmissions.createdAt));

        res.json({ clients });
      } catch (error) {
        logger.error("Error fetching partner clients:", error);
        res.status(500).json({ error: "Failed to fetch clients" });
      }
    }),
  );

  /**
   * POST /api/partner/coach/start-session
   * Start a new coaching/shadow session
   */
  app.post(
    "/api/partner/coach/start-session",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const partnerId = getPartnerId(req);
        if (!partnerId) {
          return res.status(403).json({ error: "Partner ID not found" });
        }

        const parsed = startSessionSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({ error: parsed.error.errors[0].message });
        }

        const { orgProfileId, sessionType } = parsed.data;

        const partner = await db
          .select()
          .from(resellerPartners)
          .where(eq(resellerPartners.id, partnerId))
          .limit(1);
        if (!partner.length) {
          return res.status(404).json({ error: "Partner not found" });
        }

        const partnerCode = partner[0].partnerCode;
        const client = await db
          .select()
          .from(resellerClientSubmissions)
          .where(
            and(
              eq(resellerClientSubmissions.id, orgProfileId),
              eq(resellerClientSubmissions.resellerPartnerCode, partnerCode),
            ),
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
              isNull(partnerCoachSessions.endedAt),
            ),
          )
          .limit(1);

        if (existingSession.length) {
          return res.status(400).json({
            error: "You already have an active session. Please end it before starting a new one.",
            activeSessionId: existingSession[0].id,
          });
        }

        const [session] = await db
          .insert(partnerCoachSessions)
          .values({
            partnerId,
            orgProfileId,
            sessionType,
            startedAt: new Date(),
          })
          .returning();

        res.json({
          message: "Session started successfully",
          session,
          clientName: client[0].clientCompanyName,
        });
      } catch (error) {
        logger.error("Error starting coach session:", error);
        res.status(500).json({ error: "Failed to start session" });
      }
    }),
  );

  /**
   * POST /api/partner/coach/end-session
   * End an active coaching session
   */
  app.post(
    "/api/partner/coach/end-session",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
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
              isNull(partnerCoachSessions.endedAt),
            ),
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
          session: updatedSession,
        });
      } catch (error) {
        logger.error("Error ending coach session:", error);
        res.status(500).json({ error: "Failed to end session" });
      }
    }),
  );

  /**
   * GET /api/partner/coach/sessions
   * Get session history for the partner
   */
  app.get(
    "/api/partner/coach/sessions",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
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
              .where(eq(resellerClientSubmissions.id, session.orgProfileId))
              .limit(1);

            return {
              ...session,
              clientName: client[0]?.clientCompanyName || "Unknown Client",
              clientIndustry: client[0]?.clientIndustry || "Unknown",
            };
          }),
        );

        const activeSession = sessions.find((s) => !s.endedAt);

        res.json({
          sessions: sessionsWithClientInfo,
          activeSession: activeSession || null,
          total: sessionsWithClientInfo.length,
        });
      } catch (error) {
        logger.error("Error fetching coach sessions:", error);
        res.status(500).json({ error: "Failed to fetch sessions" });
      }
    }),
  );

  /**
   * GET /api/partner/coach/active-session
   * Get the currently active session if any
   */
  app.get(
    "/api/partner/coach/active-session",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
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
              isNull(partnerCoachSessions.endedAt),
            ),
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
          .where(eq(resellerClientSubmissions.id, activeSession[0].orgProfileId))
          .limit(1);

        res.json({
          activeSession: {
            ...activeSession[0],
            clientName: client[0]?.clientCompanyName || "Unknown Client",
            clientIndustry: client[0]?.clientIndustry || "Unknown",
            clientTier: client[0]?.selectedTier || "Unknown",
          },
        });
      } catch (error) {
        logger.error("Error fetching active session:", error);
        res.status(500).json({ error: "Failed to fetch active session" });
      }
    }),
  );

  /**
   * GET /api/partner/coach/client/:clientId/dashboard
   * Get client's dashboard data (read-only view)
   */
  app.get(
    "/api/partner/coach/client/:clientId/dashboard",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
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
              eq(partnerCoachSessions.orgProfileId, clientId),
              isNull(partnerCoachSessions.endedAt),
            ),
          )
          .limit(1);

        if (!activeSession.length) {
          return res.status(403).json({
            error: "No active session for this client. Please start a session first.",
          });
        }

        const partner = await db
          .select()
          .from(resellerPartners)
          .where(eq(resellerPartners.id, partnerId))
          .limit(1);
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
              eq(resellerClientSubmissions.resellerPartnerCode, partnerCode),
            ),
          )
          .limit(1);

        if (!client.length) {
          return res.status(403).json({ error: "You can only view your own clients" });
        }

        const provisionedOrgId = client[0].provisionedOrgId;
        let complianceMetrics: Record<string, number | boolean>;
        let recentActivity: { id: string; action: string; item: string; timestamp: string }[];

        if (provisionedOrgId) {
          const startOfMonth = new Date();
          startOfMonth.setDate(1);
          startOfMonth.setHours(0, 0, 0, 0);

          const [policyCounts] = await db
            .select({
              total: sql<number>`count(*)::int`,
              published: sql<number>`count(*) filter (where status = 'published')::int`,
            })
            .from(policies)
            .where(eq(policies.orgProfileId, provisionedOrgId));

          const [dsarCounts] = await db
            .select({
              thisMonth: sql<number>`count(*)::int`,
              pending: sql<number>`count(*) filter (where status in ('pending', 'in_progress'))::int`,
              withDeadline: sql<number>`count(*) filter (where status = 'pending' and deadline_date > now())::int`,
            })
            .from(dsarRequests)
            .where(
              and(
                eq(dsarRequests.orgProfileId, provisionedOrgId),
                gte(dsarRequests.createdAt, startOfMonth),
              ),
            );

          const total = policyCounts?.total ?? 0;
          const published = policyCounts?.published ?? 0;
          const overallScore = total > 0 ? Math.round((published / total) * 100) : 0;

          complianceMetrics = {
            overallScore,
            policiesCompleted: published,
            totalPolicies: total,
            dsarsThisMonth: dsarCounts?.thisMonth ?? 0,
            pendingTasks: dsarCounts?.pending ?? 0,
            upcomingDeadlines: dsarCounts?.withDeadline ?? 0,
            provisioned: true,
          };

          const recentPolicies = await db
            .select({
              id: policies.id,
              title: policies.title,
              status: policies.status,
              updatedAt: policies.updatedAt,
            })
            .from(policies)
            .where(eq(policies.orgProfileId, provisionedOrgId))
            .orderBy(desc(policies.updatedAt))
            .limit(3);

          const recentDsars = await db
            .select({
              id: dsarRequests.id,
              ticketNumber: dsarRequests.ticketNumber,
              type: dsarRequests.type,
              status: dsarRequests.status,
              createdAt: dsarRequests.createdAt,
            })
            .from(dsarRequests)
            .where(eq(dsarRequests.orgProfileId, provisionedOrgId))
            .orderBy(desc(dsarRequests.createdAt))
            .limit(3);

          recentActivity = [
            ...recentPolicies.map((p) => ({
              id: p.id,
              action: p.status === "published" ? "Policy published" : "Policy updated",
              item: p.title,
              timestamp: p.updatedAt?.toISOString() ?? new Date().toISOString(),
            })),
            ...recentDsars.map((d) => ({
              id: d.id,
              action: d.status === "completed" ? "DSAR completed" : "DSAR submitted",
              item: `${d.type} request ${d.ticketNumber}`,
              timestamp: d.createdAt?.toISOString() ?? new Date().toISOString(),
            })),
          ]
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 5);
        } else {
          complianceMetrics = {
            overallScore: 0,
            policiesCompleted: 0,
            totalPolicies: 0,
            dsarsThisMonth: 0,
            pendingTasks: 0,
            upcomingDeadlines: 0,
            provisioned: false,
          };
          recentActivity = [];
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
          complianceMetrics,
          recentActivity,
          targetRegulations: client[0].targetRegulations || [],
          readOnly: true,
          sessionId: activeSession[0].id,
        };

        res.json(dashboardData);
      } catch (error) {
        logger.error("Error fetching client dashboard:", error);
        res.status(500).json({ error: "Failed to fetch dashboard data" });
      }
    }),
  );

  /**
   * GET /api/partner/coach/record/:type/:id
   * Fetch a single record (policy / dsar / vendor / incident / control) scoped
   * to the partner's currently active coaching session. Returns a small
   * read-only summary used by the Coach Mode focus banner.
   */
  app.get(
    "/api/partner/coach/record/:type/:id",
    requirePartner,
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = getPartnerId(req);
      if (!partnerId) {
        return res.status(403).json({ error: "Partner ID not found" });
      }

      const type = String(req.params.type || "").toLowerCase();
      const id = String(req.params.id || "");
      const allowed = new Set(["policy", "dsar", "vendor", "incident", "control"]);
      if (!allowed.has(type)) {
        return res.status(400).json({ error: `Unsupported record type: ${type}` });
      }
      if (!id) {
        return res.status(400).json({ error: "Record id is required" });
      }

      // Find the partner's active session and confirm we have a provisioned org
      // for the client being shadowed.
      const [session] = await db
        .select()
        .from(partnerCoachSessions)
        .where(
          and(eq(partnerCoachSessions.partnerId, partnerId), isNull(partnerCoachSessions.endedAt)),
        )
        .limit(1);

      if (!session) {
        return res.status(403).json({ error: "No active coaching session" });
      }

      const [client] = await db
        .select({ provisionedOrgId: resellerClientSubmissions.provisionedOrgId })
        .from(resellerClientSubmissions)
        .where(eq(resellerClientSubmissions.id, session.orgProfileId))
        .limit(1);

      const provisionedOrgId = client?.provisionedOrgId ?? null;
      if (!provisionedOrgId) {
        return res.status(404).json({
          error: "Client workspace has not been provisioned yet",
          type,
          id,
        });
      }

      try {
        if (type === "policy") {
          const [row] = await db
            .select({
              id: policies.id,
              title: policies.title,
              type: policies.type,
              status: policies.status,
              version: policies.version,
              category: policies.category,
              owner: policies.owner,
              description: policies.description,
              updatedAt: policies.updatedAt,
              nextReviewDate: policies.nextReviewDate,
            })
            .from(policies)
            .where(and(eq(policies.id, id), eq(policies.orgProfileId, provisionedOrgId)))
            .limit(1);
          if (!row) return res.status(404).json({ error: "Policy not found", type, id });
          return res.json({ type, record: row });
        }

        if (type === "dsar") {
          const [row] = await db
            .select({
              id: dsarRequests.id,
              ticketNumber: dsarRequests.ticketNumber,
              type: dsarRequests.type,
              status: dsarRequests.status,
              requesterEmail: dsarRequests.requesterEmail,
              deadlineDate: dsarRequests.deadlineDate,
              slaStatus: dsarRequests.slaStatus,
              createdAt: dsarRequests.createdAt,
            })
            .from(dsarRequests)
            .where(and(eq(dsarRequests.id, id), eq(dsarRequests.orgProfileId, provisionedOrgId)))
            .limit(1);
          if (!row) return res.status(404).json({ error: "DSAR request not found", type, id });
          return res.json({ type, record: row });
        }

        if (type === "vendor") {
          const [row] = await db
            .select({
              id: vendorRegistry.id,
              name: vendorRegistry.name,
              vendorType: vendorRegistry.vendorType,
              category: vendorRegistry.category,
              riskLevel: vendorRegistry.riskLevel,
              status: vendorRegistry.status,
              headquartersCountry: vendorRegistry.headquartersCountry,
              nextReviewDate: vendorRegistry.nextReviewDate,
              contactEmail: vendorRegistry.contactEmail,
            })
            .from(vendorRegistry)
            .where(
              and(eq(vendorRegistry.id, id), eq(vendorRegistry.orgProfileId, provisionedOrgId)),
            )
            .limit(1);
          if (!row) return res.status(404).json({ error: "Vendor not found", type, id });
          return res.json({ type, record: row });
        }

        if (type === "incident") {
          const [row] = await db
            .select({
              id: incidents.id,
              title: incidents.title,
              severity: incidents.severity,
              status: incidents.status,
              description: incidents.description,
              resolvedAt: incidents.resolvedAt,
              createdAt: incidents.createdAt,
              updatedAt: incidents.updatedAt,
            })
            .from(incidents)
            .where(and(eq(incidents.id, id), eq(incidents.orgProfileId, provisionedOrgId)))
            .limit(1);
          if (!row) return res.status(404).json({ error: "Incident not found", type, id });
          return res.json({ type, record: row });
        }

        // control → controlMappings
        const [row] = await db
          .select({
            id: controlMappings.id,
            sourceControlName: controlMappings.sourceControlName,
            targetFramework: controlMappings.targetFramework,
            targetControlId: controlMappings.targetControlId,
            targetControlName: controlMappings.targetControlName,
            coverageLevel: controlMappings.coverageLevel,
            confidenceScore: controlMappings.confidenceScore,
            status: controlMappings.status,
            updatedAt: controlMappings.updatedAt,
          })
          .from(controlMappings)
          .where(
            and(eq(controlMappings.id, id), eq(controlMappings.orgProfileId, provisionedOrgId)),
          )
          .limit(1);
        if (!row) return res.status(404).json({ error: "Control not found", type, id });
        return res.json({ type, record: row });
      } catch (error) {
        logger.error("Error fetching coach record:", error);
        return res.status(500).json({ error: "Failed to fetch record" });
      }
    }),
  );
}
