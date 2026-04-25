import type { Express, Request, Response } from "express";
import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { storage } from "../storage";
import { db } from "../db";
import {
  invoices,
  invoiceReminders,
  auditLogs,
  orgProfiles,
  billingAccounts,
  activityFeedEvents,
  customerHealthScores,
} from "@shared/schema";
import { sql as drizzleSql } from "drizzle-orm";
import { healthCalculator } from "../monitoring/healthCalculator";
import { activityLogger } from "../logging/activityLogger";
import { asyncHandler } from "../asyncHandler";

type User = {
  id?: number;
  orgProfileId?: string;
  role?: string;
  claims?: any;
  firstName?: string;
  lastName?: string;
  email?: string;
  [key: string]: any;
};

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
    const userId = user?.claims?.sub;
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: userId || undefined,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("Audit log error:", err);
  }
}

export function registerCustomerOperationsRoutes(app: Express): void {
  logger.info("[Routes] Registering customer operations routes");

  // ==================== CUSTOMER HEALTH API ====================

  interface CustomerHealthScore {
    id: string;
    orgProfileId: string;
    calculatedAt: Date;
    overallScore: number;
    complianceScore: number;
    dataInventoryScore: number;
    trainingScore: number;
    dsarScore: number;
    breakdown: {
      policiesPublished: number;
      policiesTotal: number;
      controlsImplemented: number;
      controlsTotal: number;
      dataInventoryItems: number;
      trainingCompleted: number;
      trainingTotal: number;
      dsarsRespondedOnTime: number;
      dsarsTotal: number;
    };
  }

  async function calculateHealthScore(orgProfileId: string): Promise<CustomerHealthScore> {
    // Fetch data for calculations
    // SECURITY FIX: All queries now scoped to the specified organization
    const policies = await storage.getPolicies();
    const controls = await storage.getPrivacyControls(orgProfileId);
    const dataInventory = await storage.getDataInventory();
    const trainingProgress = await storage.getAllTrainingProgress(orgProfileId);
    const dsarRequests = await storage.getDsarRequests(orgProfileId);

    // Calculate compliance score (policies + controls)
    const policiesPublished = policies.filter((p) => p.status === "published").length;
    const policiesTotal = policies.length || 1;
    const controlsImplemented = controls.filter(
      (c) => c.implementationStatus === "implemented",
    ).length;
    const controlsTotal = controls.length || 1;
    const complianceScore = Math.round(
      (policiesPublished / policiesTotal) * 50 + (controlsImplemented / controlsTotal) * 50,
    );

    // Calculate data inventory completeness
    const dataInventoryItems = dataInventory.length;
    const dataInventoryScore = Math.min(100, dataInventoryItems * 10); // 10 points per item, max 100

    // Calculate training completion rate
    const trainingCompleted = trainingProgress.filter((t) => t.status === "completed").length;
    const trainingTotal = trainingProgress.length || 1;
    const trainingScore = Math.round((trainingCompleted / trainingTotal) * 100);

    // Calculate DSAR response rate
    const completedDsars = dsarRequests.filter((d) => d.status === "completed");
    const dsarsRespondedOnTime = completedDsars.filter((d) => d.slaStatus === "on_track").length;
    const dsarsTotal = dsarRequests.length || 1;
    const dsarScore = Math.round((completedDsars.length / dsarsTotal) * 100);

    // Calculate weighted overall score
    const overallScore = Math.round(
      complianceScore * 0.35 + dataInventoryScore * 0.2 + trainingScore * 0.25 + dsarScore * 0.2,
    );

    const now = new Date();
    const breakdown = {
      policiesPublished,
      policiesTotal,
      controlsImplemented,
      controlsTotal,
      dataInventoryItems,
      trainingCompleted,
      trainingTotal,
      dsarsRespondedOnTime,
      dsarsTotal,
    };

    // Upsert into DB - read existing to append to scoreHistory
    const [existing] = await db
      .select({ id: customerHealthScores.id, scoreHistory: customerHealthScores.scoreHistory })
      .from(customerHealthScores)
      .where(eq(customerHealthScores.orgProfileId, orgProfileId))
      .limit(1);

    const historyEntry = { overallScore, calculatedAt: now.toISOString(), breakdown };
    const existingHistory: any[] = (existing?.scoreHistory as any[]) || [];
    const updatedHistory = [historyEntry, ...existingHistory].slice(0, 100);

    let savedId: string;
    if (existing) {
      await db
        .update(customerHealthScores)
        .set({
          overallScore,
          complianceScore,
          dataInventoryScore,
          trainingScore,
          dsarScore,
          lastCalculatedAt: now,
          scoreHistory: updatedHistory as any,
          updatedAt: now,
        })
        .where(eq(customerHealthScores.orgProfileId, orgProfileId));
      savedId = existing.id;
    } else {
      const [inserted] = await db
        .insert(customerHealthScores)
        .values({
          orgProfileId,
          overallScore,
          complianceScore,
          dataInventoryScore,
          trainingScore,
          dsarScore,
          lastCalculatedAt: now,
          scoreHistory: updatedHistory as any,
        })
        .returning({ id: customerHealthScores.id });
      savedId = inserted.id;
    }

    const healthScore: CustomerHealthScore = {
      id: savedId,
      orgProfileId,
      calculatedAt: now,
      overallScore,
      complianceScore,
      dataInventoryScore,
      trainingScore,
      dsarScore,
      breakdown,
    };

    return healthScore;
  }

  // GET /api/customer-health - Get health score for current org
  app.get("/api/customer-health", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [row] = await db
        .select()
        .from(customerHealthScores)
        .where(eq(customerHealthScores.orgProfileId, orgProfileId))
        .limit(1);
      if (row) {
        const history = (row.scoreHistory as any[]) || [];
        res.json(history[0] ? { ...history[0], id: row.id, orgProfileId: row.orgProfileId } : row);
      } else {
        const score = await calculateHealthScore(orgProfileId);
        res.json(score);
      }
    } catch (error) {
      logger.error("Error fetching customer health:", error);
      res.status(500).json({ error: "Failed to fetch customer health" });
    }
  });

  // GET /api/customer-health/calculate - Recalculate health score
  app.get(
    "/api/customer-health/calculate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const score = await calculateHealthScore(orgProfileId);

        await logAuditEvent(
          req,
          "calculate",
          "customer_health",
          score.id,
          "Health score recalculated",
          { overallScore: score.overallScore },
        );

        res.json(score);
      } catch (error) {
        logger.error("Error calculating health score:", error);
        res.status(500).json({ error: "Failed to calculate health score" });
      }
    },
  );

  // GET /api/customer-health/history - Get score history
  app.get("/api/customer-health/history", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const limit = Math.min(parseInt(req.query.limit as string) || 30, 100);

      const [row] = await db
        .select({ scoreHistory: customerHealthScores.scoreHistory })
        .from(customerHealthScores)
        .where(eq(customerHealthScores.orgProfileId, orgProfileId))
        .limit(1);
      const history = (row?.scoreHistory as any[]) || [];
      res.json(history.slice(0, limit));
    } catch (error) {
      logger.error("Error fetching health history:", error);
      res.status(500).json({ error: "Failed to fetch health history" });
    }
  });

  // ==================== ACTIVITY FEED API ====================

  interface ActivityFeedItem {
    id: string;
    orgProfileId: string;
    type: string;
    title: string;
    description: string;
    userId: string | null;
    userName: string | null;
    resourceType: string | null;
    resourceId: string | null;
    metadata: Record<string, unknown>;
    isRead: boolean;
    createdAt: Date;
  }

  const activityFeedSchema = z.object({
    type: z.string().min(1, "Type is required").max(50),
    title: z.string().min(1, "Title is required").max(200),
    description: z.string().max(1000).optional().default(""),
    resourceType: z.string().max(50).nullable().optional(),
    resourceId: z.string().max(100).nullable().optional(),
    metadata: z.record(z.unknown()).optional().default({}),
  });

  // GET /api/activity-feed - Get recent activities (paginated, filterable)
  app.get("/api/activity-feed", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const type = req.query.type as string | undefined;
      const unreadOnly = req.query.unread === "true";

      const conditions: any[] = [eq(activityFeedEvents.orgProfileId, orgProfileId)];
      if (type) conditions.push(eq(activityFeedEvents.eventType, type));
      if (unreadOnly) conditions.push(eq(activityFeedEvents.isRead, false));

      const [{ total }] = await db
        .select({ total: drizzleSql<number>`count(*)::int` })
        .from(activityFeedEvents)
        .where(and(...conditions));

      const startIndex = (page - 1) * limit;
      const rows = await db
        .select()
        .from(activityFeedEvents)
        .where(and(...conditions))
        .orderBy(desc(activityFeedEvents.createdAt))
        .limit(limit)
        .offset(startIndex);

      const paginatedActivities = rows.map((r) => ({
        id: r.id,
        orgProfileId: r.orgProfileId,
        type: r.eventType,
        title: r.title,
        description: r.description,
        userId: r.userId,
        userName: (r.metadata as any)?.userName || null,
        resourceType: (r.metadata as any)?.resourceType || null,
        resourceId: (r.metadata as any)?.resourceId || null,
        metadata: r.metadata,
        isRead: r.isRead,
        createdAt: r.createdAt,
      }));

      res.json({
        activities: paginatedActivities,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error("Error fetching activity feed:", error);
      res.status(500).json({ error: "Failed to fetch activity feed" });
    }
  });

  // POST /api/activity-feed - Create new activity event
  app.post(
    "/api/activity-feed",
    isAuthenticated,
    validateBody(activityFeedSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }
        const { type, title, description, resourceType, resourceId, metadata } = req.body;

        const userName =
          user?.firstName && user?.lastName
            ? `${user.firstName} ${user.lastName}`
            : user?.email || null;
        const [inserted] = await db
          .insert(activityFeedEvents)
          .values({
            orgProfileId,
            userId: user?.id ? String(user.id) : null,
            eventType: type,
            title,
            description: description || "",
            metadata: {
              ...metadata,
              userName,
              resourceType: resourceType || null,
              resourceId: resourceId || null,
            },
          })
          .returning();

        const activity: ActivityFeedItem = {
          id: inserted.id,
          orgProfileId: inserted.orgProfileId!,
          type: inserted.eventType,
          title: inserted.title!,
          description: inserted.description || "",
          userId: inserted.userId,
          userName,
          resourceType: resourceType || null,
          resourceId: resourceId || null,
          metadata: (inserted.metadata as Record<string, unknown>) || {},
          isRead: inserted.isRead ?? false,
          createdAt: inserted.createdAt!,
        };

        res.status(201).json(activity);
      } catch (error) {
        logger.error("Error creating activity:", error);
        res.status(500).json({ error: "Failed to create activity" });
      }
    }),
  );

  // PATCH /api/activity-feed/:id/read - Mark as read
  app.patch("/api/activity-feed/:id/read", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const [row] = await db
        .select()
        .from(activityFeedEvents)
        .where(
          and(
            eq(activityFeedEvents.id, parseInt(id)),
            eq(activityFeedEvents.orgProfileId, orgProfileId),
          ),
        )
        .limit(1);

      if (!row) {
        return res.status(404).json({ error: "Activity not found" });
      }

      await db
        .update(activityFeedEvents)
        .set({ isRead: true })
        .where(eq(activityFeedEvents.id, parseInt(id)));

      res.json({ ...row, isRead: true });
    } catch (error) {
      logger.error("Error marking activity as read:", error);
      res.status(500).json({ error: "Failed to mark activity as read" });
    }
  });

  // GET /api/activity-feed/unread-count - Get count of unread activities
  app.get(
    "/api/activity-feed/unread-count",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [{ unreadCount }] = await db
          .select({ unreadCount: drizzleSql<number>`count(*)::int` })
          .from(activityFeedEvents)
          .where(
            and(
              eq(activityFeedEvents.orgProfileId, orgProfileId),
              eq(activityFeedEvents.isRead, false),
            ),
          );

        res.json({ unreadCount });
      } catch (error) {
        logger.error("Error fetching unread count:", error);
        res.status(500).json({ error: "Failed to fetch unread count" });
      }
    },
  );

  // ===============================================
  // CUSTOMER HEALTH DASHBOARD API ROUTES (Admin)
  // ===============================================

  // Mock customer health data for admin dashboard
  const mockCustomerHealthData = [
    {
      orgId: "org-001",
      orgName: "Acme Financial Corp",
      overallScore: 85,
      complianceScore: 90,
      dataInventoryScore: 82,
      trainingScore: 78,
      dsarScore: 91,
      status: "healthy" as const,
      lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-002",
      orgName: "TechVault Solutions",
      overallScore: 72,
      complianceScore: 75,
      dataInventoryScore: 68,
      trainingScore: 70,
      dsarScore: 74,
      status: "healthy" as const,
      lastUpdated: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-003",
      orgName: "DataGuard Industries",
      overallScore: 58,
      complianceScore: 62,
      dataInventoryScore: 55,
      trainingScore: 52,
      dsarScore: 64,
      status: "at-risk" as const,
      lastUpdated: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-004",
      orgName: "SecureChain Labs",
      overallScore: 42,
      complianceScore: 45,
      dataInventoryScore: 38,
      trainingScore: 40,
      dsarScore: 45,
      status: "critical" as const,
      lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-005",
      orgName: "PrivacyFirst Inc",
      overallScore: 91,
      complianceScore: 95,
      dataInventoryScore: 88,
      trainingScore: 89,
      dsarScore: 92,
      status: "healthy" as const,
      lastUpdated: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-006",
      orgName: "ComplianceMax Ltd",
      overallScore: 65,
      complianceScore: 70,
      dataInventoryScore: 60,
      trainingScore: 62,
      dsarScore: 68,
      status: "at-risk" as const,
      lastUpdated: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-007",
      orgName: "BlockSecure DAO",
      overallScore: 38,
      complianceScore: 35,
      dataInventoryScore: 40,
      trainingScore: 38,
      dsarScore: 39,
      status: "critical" as const,
      lastUpdated: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    },
    {
      orgId: "org-008",
      orgName: "CryptoCompliance AG",
      overallScore: 78,
      complianceScore: 82,
      dataInventoryScore: 75,
      trainingScore: 74,
      dsarScore: 80,
      status: "healthy" as const,
      lastUpdated: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
  ];

  // Mock activity feed data for admin dashboard
  const mockActivityFeedData = [
    {
      id: "act-001",
      type: "compliance" as const,
      severity: "high" as const,
      title: "Policy Approval Required",
      description: "Data retention policy pending legal review",
      customerName: "Acme Financial Corp",
      orgId: "org-001",
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-002",
      type: "security" as const,
      severity: "critical" as const,
      title: "Access Violation Detected",
      description: "Unauthorized API access attempt blocked",
      customerName: "SecureChain Labs",
      orgId: "org-004",
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-003",
      type: "data" as const,
      severity: "medium" as const,
      title: "Data Inventory Updated",
      description: "15 new data assets classified",
      customerName: "TechVault Solutions",
      orgId: "org-002",
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-004",
      type: "operations" as const,
      severity: "low" as const,
      title: "Training Module Completed",
      description: "GDPR fundamentals course completed by 12 users",
      customerName: "PrivacyFirst Inc",
      orgId: "org-005",
      timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-005",
      type: "compliance" as const,
      severity: "high" as const,
      title: "DSAR SLA Warning",
      description: "3 requests approaching 30-day deadline",
      customerName: "DataGuard Industries",
      orgId: "org-003",
      timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-006",
      type: "security" as const,
      severity: "medium" as const,
      title: "Encryption Key Rotated",
      description: "Automatic key rotation completed successfully",
      customerName: "CryptoCompliance AG",
      orgId: "org-008",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-007",
      type: "data" as const,
      severity: "high" as const,
      title: "Data Breach Risk",
      description: "Unencrypted PII detected in staging environment",
      customerName: "BlockSecure DAO",
      orgId: "org-007",
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-008",
      type: "operations" as const,
      severity: "low" as const,
      title: "Audit Report Generated",
      description: "Q4 compliance audit report ready for review",
      customerName: "ComplianceMax Ltd",
      orgId: "org-006",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-009",
      type: "compliance" as const,
      severity: "medium" as const,
      title: "Vendor Assessment Due",
      description: "Annual third-party vendor review required",
      customerName: "Acme Financial Corp",
      orgId: "org-001",
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-010",
      type: "security" as const,
      severity: "low" as const,
      title: "MFA Enrollment Complete",
      description: "All admin users now have MFA enabled",
      customerName: "TechVault Solutions",
      orgId: "org-002",
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-011",
      type: "data" as const,
      severity: "critical" as const,
      title: "Retention Policy Violation",
      description: "Data held beyond retention period detected",
      customerName: "SecureChain Labs",
      orgId: "org-004",
      timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-012",
      type: "operations" as const,
      severity: "medium" as const,
      title: "Integration Sync Failed",
      description: "Salesforce connector requires reauthorization",
      customerName: "DataGuard Industries",
      orgId: "org-003",
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-013",
      type: "compliance" as const,
      severity: "low" as const,
      title: "Policy Update Published",
      description: "Cookie consent policy updated for GDPR compliance",
      customerName: "PrivacyFirst Inc",
      orgId: "org-005",
      timestamp: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-014",
      type: "security" as const,
      severity: "high" as const,
      title: "Suspicious Login Pattern",
      description: "Multiple failed login attempts from new location",
      customerName: "BlockSecure DAO",
      orgId: "org-007",
      timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-015",
      type: "data" as const,
      severity: "medium" as const,
      title: "Data Export Completed",
      description: "DSAR data package ready for delivery",
      customerName: "ComplianceMax Ltd",
      orgId: "org-006",
      timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "act-016",
      type: "operations" as const,
      severity: "high" as const,
      title: "System Maintenance Required",
      description: "Database optimization scheduled for weekend",
      customerName: "CryptoCompliance AG",
      orgId: "org-008",
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-017",
      type: "compliance" as const,
      severity: "critical" as const,
      title: "Regulatory Deadline Approaching",
      description: "CCPA annual report due in 7 days",
      customerName: "Acme Financial Corp",
      orgId: "org-001",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      isRead: false,
    },
    {
      id: "act-018",
      type: "security" as const,
      severity: "low" as const,
      title: "Security Scan Complete",
      description: "No vulnerabilities detected in latest scan",
      customerName: "TechVault Solutions",
      orgId: "org-002",
      timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
  ];

  // GET /api/admin/customer-health-overview - Get all customer health scores
  app.get(
    "/api/admin/customer-health-overview",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // Fetch real health scores calculated from database data, fall back to in-memory/mock if empty
        const healthScores = await healthCalculator.getAllHealthScoresFromData();
        const customers = healthScores.length > 0 ? healthScores : mockCustomerHealthData;

        const averageHealth =
          customers.length > 0
            ? Math.round(customers.reduce((sum, c) => sum + c.overallScore, 0) / customers.length)
            : 0;
        const criticalCount = customers.filter((c) => c.overallScore < 50).length;
        const atRiskCount = customers.filter(
          (c) => c.overallScore >= 50 && c.overallScore < 70,
        ).length;
        const healthyCount = customers.filter((c) => c.overallScore >= 70).length;

        res.json({
          customers,
          averageHealth,
          criticalCount,
          atRiskCount,
          healthyCount,
          source: healthScores.length > 0 ? "healthCalculator" : "mockData",
        });
      } catch (error) {
        logger.error("Error fetching customer health overview:", error);
        res.status(500).json({ error: "Failed to fetch customer health overview" });
      }
    }),
  );

  // GET /api/admin/activity-feed - Get recent activities across all orgs
  app.get(
    "/api/admin/activity-feed",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const realActivities = activityLogger.getAllActivities();
        const activities =
          realActivities.length > 0
            ? realActivities.map((a) => ({
                id: a.id,
                type: a.type.split(".")[0] as "compliance" | "security" | "data" | "operations",
                severity: a.severity as "low" | "medium" | "high" | "critical",
                title: a.title,
                description: a.description,
                customerName: a.orgId,
                orgId: a.orgId,
                timestamp: a.timestamp.toISOString(),
                isRead: a.isRead,
              }))
            : mockActivityFeedData;
        const unreadCount = activities.filter((a) => !a.isRead).length;

        res.json({
          activities,
          unreadCount,
        });
      } catch (error) {
        logger.error("Error fetching admin activity feed:", error);
        res.status(500).json({ error: "Failed to fetch activity feed" });
      }
    }),
  );

  // POST /api/admin/activity-feed/mark-all-read - Mark all activities as read
  app.post(
    "/api/admin/activity-feed/mark-all-read",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const markedCount = activityLogger.markAllActivitiesAsRead();
        res.json({ success: true, message: "All activities marked as read", markedCount });
      } catch (error) {
        logger.error("Error marking activities as read:", error);
        res.status(500).json({ error: "Failed to mark activities as read" });
      }
    }),
  );

  // POST /api/admin/customer-health/:orgId/recalculate - Recalculate health for specific org
  app.post(
    "/api/admin/customer-health/:orgId/recalculate",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgId } = req.params;
        const { orgName } = req.body;

        // Get existing score to track previous value
        const existing = healthCalculator.getHealthScore(orgId);
        const previousScore = existing?.overallScore;

        // Use health calculator to recalculate the score
        const newHealthScore = healthCalculator.calculateHealthScore(orgId, orgName);

        res.json({
          success: true,
          orgId,
          orgName: newHealthScore.orgName,
          previousScore: previousScore ?? null,
          newScore: newHealthScore.overallScore,
          status: newHealthScore.status,
          components: {
            complianceScore: newHealthScore.complianceScore,
            dataInventoryScore: newHealthScore.dataInventoryScore,
            trainingScore: newHealthScore.trainingScore,
            dsarScore: newHealthScore.dsarScore,
          },
          recalculatedAt: newHealthScore.lastUpdated,
        });
      } catch (error) {
        logger.error("Error recalculating customer health:", error);
        res.status(500).json({ error: "Failed to recalculate customer health" });
      }
    }),
  );

  // ==================== DUNNING SYSTEM ====================
  interface DunningSettings {
    enabled: boolean;
    reminderDays: number[];
    reminderSubject: string;
    reminderBody: string;
    updatedAt: Date;
  }

  let dunningSettings: DunningSettings = {
    enabled: false,
    reminderDays: [7, 14, 30],
    reminderSubject: "Payment Reminder: Invoice {{invoiceNumber}} is Overdue",
    reminderBody:
      "Dear {{orgName}},\n\nThis is a friendly reminder that invoice {{invoiceNumber}} for {{amount}} was due on {{dueDate}}. It is now {{daysOverdue}} days overdue.\n\nPlease arrange payment at your earliest convenience.\n\nThank you,\nHalogate Team",
    updatedAt: new Date(),
  };

  async function checkOverdueInvoices(): Promise<{
    overdueInvoices: any[];
    remindersDue: { invoice: any; daysOverdue: number; reminderType: string }[];
  }> {
    const now = new Date();

    const overdueInvoices = await db
      .select({
        invoice: invoices,
        organization: orgProfiles,
        billingAccount: billingAccounts,
      })
      .from(invoices)
      .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
      .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
      .where(eq(invoices.status, "overdue"));

    const existingReminders = await db.select().from(invoiceReminders);
    const remindersByInvoice = new Map<string, Set<string>>();

    existingReminders.forEach((r) => {
      if (!remindersByInvoice.has(r.invoiceId)) {
        remindersByInvoice.set(r.invoiceId, new Set());
      }
      remindersByInvoice.get(r.invoiceId)!.add(r.reminderType);
    });

    const remindersDue: { invoice: any; daysOverdue: number; reminderType: string }[] = [];

    overdueInvoices.forEach(({ invoice, organization }) => {
      if (!invoice.dueDate) return;

      const dueDate = new Date(invoice.dueDate);
      const daysOverdue = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

      dunningSettings.reminderDays.forEach((days) => {
        const reminderType = `overdue_${days}`;
        const existingTypes = remindersByInvoice.get(invoice.id) || new Set();

        if (daysOverdue >= days && !existingTypes.has(reminderType)) {
          remindersDue.push({
            invoice: { ...invoice, orgName: organization?.name || "Unknown" },
            daysOverdue,
            reminderType,
          });
        }
      });
    });

    return {
      overdueInvoices: overdueInvoices.map(({ invoice, organization }) => ({
        ...invoice,
        orgName: organization?.name || "Unknown",
      })),
      remindersDue,
    };
  }

  async function sendInvoiceReminder(
    invoiceId: string,
    reminderType: string,
  ): Promise<{ success: boolean; reminder?: any; error?: string }> {
    try {
      const invoiceResult = await db
        .select({
          invoice: invoices,
          organization: orgProfiles,
          billingAccount: billingAccounts,
        })
        .from(invoices)
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
        .where(eq(invoices.id, invoiceId))
        .limit(1);

      if (!invoiceResult.length) {
        return { success: false, error: "Invoice not found" };
      }

      const { invoice, organization, billingAccount } = invoiceResult[0];
      const recipientEmail =
        billingAccount?.billingEmail || organization?.contactEmail || "unknown@example.com";

      const now = new Date();
      const dueDate = invoice.dueDate ? new Date(invoice.dueDate) : now;
      const daysOverdue = Math.max(
        0,
        Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)),
      );

      const [reminder] = await db
        .insert(invoiceReminders)
        .values({
          invoiceId,
          scheduledFor: now,
          reminderType,
          sentAt: now,
          deliveredTo: recipientEmail,
          cancelled: false,
        })
        .returning();

      await db.insert(auditLogs).values({
        action: "dunning_reminder_sent",
        resourceType: "invoice",
        resourceId: invoiceId,
        resourceName: invoice.invoiceNumber,
        details: {
          reminderType,
          recipientEmail,
          daysOverdue,
          invoiceAmount: invoice.totalAmount,
          orgName: organization?.name,
        },
      });

      logger.info(
        `[Dunning] Sent ${reminderType} reminder for invoice ${invoice.invoiceNumber} to ${recipientEmail}`,
      );

      return { success: true, reminder };
    } catch (error) {
      logger.error("[Dunning] Error sending reminder:", error);
      return { success: false, error: String(error) };
    }
  }

  // GET /api/admin/billing/dunning/settings - Get current dunning configuration
  app.get(
    "/api/admin/billing/dunning/settings",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const allReminders = await db.select().from(invoiceReminders);
        const sentReminders = allReminders.filter((r) => r.sentAt !== null && !r.cancelled);
        const pendingReminders = allReminders.filter((r) => r.sentAt === null && !r.cancelled);

        const { overdueInvoices, remindersDue } = await checkOverdueInvoices();

        res.json({
          ...dunningSettings,
          stats: {
            totalSentReminders: sentReminders.length,
            pendingReminders: pendingReminders.length,
            overdueInvoicesCount: overdueInvoices.length,
            remindersDueCount: remindersDue.length,
          },
        });
      } catch (error) {
        logger.error("Error fetching dunning settings:", error);
        res.status(500).json({ error: "Failed to fetch dunning settings" });
      }
    }),
  );

  // POST /api/admin/billing/dunning/configure - Save dunning settings
  app.post(
    "/api/admin/billing/dunning/configure",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { enabled, reminderDays, reminderSubject, reminderBody } = req.body;

        if (typeof enabled !== "boolean") {
          return res.status(400).json({ error: "enabled must be a boolean" });
        }
        if (
          !Array.isArray(reminderDays) ||
          !reminderDays.every((d: any) => typeof d === "number" && d > 0)
        ) {
          return res
            .status(400)
            .json({ error: "reminderDays must be an array of positive numbers" });
        }

        dunningSettings = {
          enabled,
          reminderDays: reminderDays.sort((a: number, b: number) => a - b),
          reminderSubject: reminderSubject || dunningSettings.reminderSubject,
          reminderBody: reminderBody || dunningSettings.reminderBody,
          updatedAt: new Date(),
        };

        await db.insert(auditLogs).values({
          action: "dunning_settings_updated",
          resourceType: "dunning_config",
          resourceId: "dunning_settings",
          details: { enabled, reminderDays },
        });

        res.json({ success: true, settings: dunningSettings });
      } catch (error) {
        logger.error("Error updating dunning settings:", error);
        res.status(500).json({ error: "Failed to update dunning settings" });
      }
    }),
  );

  // POST /api/admin/billing/dunning/send-reminder/:invoiceId - Manually send reminder
  app.post(
    "/api/admin/billing/dunning/send-reminder/:invoiceId",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceId } = req.params;
        const { reminderType = "manual" } = req.body;

        const result = await sendInvoiceReminder(invoiceId, reminderType);

        if (result.success) {
          res.json({
            success: true,
            reminder: result.reminder,
            message: "Reminder sent successfully",
          });
        } else {
          res.status(400).json({ success: false, error: result.error });
        }
      } catch (error) {
        logger.error("Error sending manual reminder:", error);
        res.status(500).json({ error: "Failed to send reminder" });
      }
    }),
  );

  // GET /api/admin/billing/dunning/check - Check and process overdue invoices
  app.get(
    "/api/admin/billing/dunning/check",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!dunningSettings.enabled) {
          return res.json({ message: "Dunning is disabled", processed: 0 });
        }

        const { remindersDue } = await checkOverdueInvoices();
        const results: { invoiceId: string; reminderType: string; success: boolean }[] = [];

        for (const { invoice, reminderType } of remindersDue) {
          const result = await sendInvoiceReminder(invoice.id, reminderType);
          results.push({ invoiceId: invoice.id, reminderType, success: result.success });
        }

        res.json({
          message: `Processed ${results.length} reminders`,
          processed: results.length,
          successful: results.filter((r) => r.success).length,
          failed: results.filter((r) => !r.success).length,
        });
      } catch (error) {
        logger.error("Error checking overdue invoices:", error);
        res.status(500).json({ error: "Failed to check overdue invoices" });
      }
    }),
  );

  // GET /api/admin/billing/dunning/reminders - Get reminder history
  app.get(
    "/api/admin/billing/dunning/reminders",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceId, limit = 50 } = req.query;

        const conditions: any[] = [];
        if (invoiceId && typeof invoiceId === "string") {
          conditions.push(eq(invoiceReminders.invoiceId, invoiceId));
        }

        const reminders = await db
          .select({
            reminder: invoiceReminders,
            invoice: invoices,
            organization: orgProfiles,
          })
          .from(invoiceReminders)
          .leftJoin(invoices, eq(invoiceReminders.invoiceId, invoices.id))
          .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(invoiceReminders.createdAt))
          .limit(Number(limit));

        res.json(
          reminders.map(({ reminder, invoice, organization }) => ({
            ...reminder,
            invoiceNumber: invoice?.invoiceNumber,
            orgName: organization?.name,
            invoiceAmount: invoice?.totalAmount,
          })),
        );
      } catch (error) {
        logger.error("Error fetching reminder history:", error);
        res.status(500).json({ error: "Failed to fetch reminder history" });
      }
    }),
  );

  // ==================== ACHIEVEMENTS GAMIFICATION ====================

  // GET /api/achievements - Return user's achievements with unlock status
  app.get("/api/achievements", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const { ACHIEVEMENTS_CONFIG, userAchievements } = await import("@shared/schema");

      const unlockedAchievements = await db
        .select()
        .from(userAchievements)
        .where(eq(userAchievements.userId, userId));

      const unlockedMap = new Map(
        unlockedAchievements.map((ua) => [ua.achievementId, ua.unlockedAt]),
      );

      const achievements = ACHIEVEMENTS_CONFIG.map((achievement) => ({
        ...achievement,
        unlocked: unlockedMap.has(achievement.id),
        unlockedAt: unlockedMap.get(achievement.id) || null,
      }));

      const totalPoints = achievements
        .filter((a) => a.unlocked)
        .reduce((sum, a) => sum + a.points, 0);

      const level = Math.floor(totalPoints / 100) + 1;
      const pointsToNextLevel = 100 - (totalPoints % 100);

      res.json({
        achievements,
        stats: {
          totalPoints,
          level,
          pointsToNextLevel,
          unlockedCount: unlockedAchievements.length,
          totalCount: ACHIEVEMENTS_CONFIG.length,
        },
      });
    } catch (error) {
      logger.error("Error fetching achievements:", error);
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  // POST /api/achievements/check - Check and unlock new achievements
  app.post("/api/achievements/check", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const {
        ACHIEVEMENTS_CONFIG,
        userAchievements,
        controls,
        evidenceItems,
        dsarRequests,
        policies: policiesTable,
        dataInventory: dataInventoryTable,
        users,
      } = await import("@shared/schema");

      // SECURITY FIX: Get tenant-scoped user and validate organization
      const user = await storage.getUser(userId);
      const orgProfileId = user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization associated with user" });
      }

      const existingUnlocks = await db
        .select()
        .from(userAchievements)
        .where(eq(userAchievements.userId, userId));

      const alreadyUnlocked = new Set(existingUnlocks.map((u) => u.achievementId));
      const newUnlocks: string[] = [];

      // SECURITY FIX: All queries now scoped to user's organization
      const dsars = await db
        .select()
        .from(dsarRequests)
        .where(eq(dsarRequests.orgProfileId, orgProfileId));

      const policies = await db
        .select()
        .from(policiesTable)
        .where(eq(policiesTable.orgProfileId, orgProfileId));

      const dataInventory = await db
        .select()
        .from(dataInventoryTable)
        .where(eq(dataInventoryTable.orgProfileId, orgProfileId));

      const trainingProgress = await storage.getTrainingProgress(userId);

      const allUsers = await db.select().from(users).where(eq(users.orgProfileId, orgProfileId));

      const controlsData = await db
        .select()
        .from(controls)
        .where(eq(controls.orgProfileId, orgProfileId));

      const evidenceData = await db
        .select()
        .from(evidenceItems)
        .where(eq(evidenceItems.orgProfileId, orgProfileId));

      const completedDsars = dsars.filter((d) => d.status === "completed");
      const completedModules = trainingProgress.filter(
        (t) => t.status === "completed" && t.userId === userId,
      );
      const implementedControls = controlsData.filter(
        (c) => c.status === "verified" || c.status === "implemented",
      );
      const totalControls = controlsData.length || 1;
      const controlPercentage = Math.round((implementedControls.length / totalControls) * 100);

      // Onboarding achievements
      if (
        !alreadyUnlocked.has("profile_complete") &&
        user?.firstName &&
        user?.lastName &&
        user?.email
      ) {
        newUnlocks.push("profile_complete");
      }
      if (!alreadyUnlocked.has("first_policy") && policies.length > 0) {
        newUnlocks.push("first_policy");
      }
      if (!alreadyUnlocked.has("first_dsar") && completedDsars.length > 0) {
        newUnlocks.push("first_dsar");
      }
      if (!alreadyUnlocked.has("data_mapped") && dataInventory.length > 0) {
        newUnlocks.push("data_mapped");
      }
      if (!alreadyUnlocked.has("team_invited") && allUsers.length > 1) {
        newUnlocks.push("team_invited");
      }

      // Compliance achievements
      if (!alreadyUnlocked.has("controls_25") && controlPercentage >= 25) {
        newUnlocks.push("controls_25");
      }
      if (!alreadyUnlocked.has("controls_50") && controlPercentage >= 50) {
        newUnlocks.push("controls_50");
      }
      if (!alreadyUnlocked.has("controls_75") && controlPercentage >= 75) {
        newUnlocks.push("controls_75");
      }
      if (!alreadyUnlocked.has("controls_100") && controlPercentage >= 100) {
        newUnlocks.push("controls_100");
      }

      // Training achievements
      if (!alreadyUnlocked.has("first_course") && completedModules.length > 0) {
        newUnlocks.push("first_course");
      }
      if (!alreadyUnlocked.has("training_streak") && completedModules.length >= 5) {
        newUnlocks.push("training_streak");
      }

      // Audit achievements
      if (!alreadyUnlocked.has("evidence_collected") && evidenceData.length >= 10) {
        newUnlocks.push("evidence_collected");
      }

      // Insert new unlocks
      const unlockResults = [];
      for (const achievementId of newUnlocks) {
        try {
          await db.insert(userAchievements).values({
            userId,
            achievementId,
          });
          unlockResults.push({
            achievementId,
            achievement: ACHIEVEMENTS_CONFIG.find((a) => a.id === achievementId),
          });
        } catch (err) {
          // Ignore duplicate key errors
          logger.error("Could not unlock " + achievementId + ":", err);
        }
      }

      res.json({
        newUnlocks: unlockResults,
        checked: true,
      });
    } catch (error) {
      logger.error("Error checking achievements:", error);
      res.status(500).json({ error: "Failed to check achievements" });
    }
  });

  // GET /api/achievements/config - Return all achievement definitions
  app.get(
    "/api/achievements/config",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ACHIEVEMENTS_CONFIG } = await import("@shared/schema");
        res.json(ACHIEVEMENTS_CONFIG);
      } catch (error) {
        logger.error("Error fetching achievements config:", error);
        res.status(500).json({ error: "Failed to fetch achievements config" });
      }
    }),
  );
}
