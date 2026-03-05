/**
 * Admin Routes
 * 
 * Handles administrative endpoints including:
 * - Cache management (warming, clearing, stats, metrics)
 * - Reseller submissions management
 * - System configuration
 * - File encryption management
 * - Template management
 * - Analytics and monitoring
 */

import type { Express, Request, Response } from "express";
import { desc, eq } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../inputValidation";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import { cache } from "../lib/cache";
import { db } from "../db";
import { invoiceReminders, auditLogs, insertResellerPartnerSchema, PLATFORM_STAFF_PERMISSIONS, platformSettings } from "@shared/schema";
import { 
  dataInventorySeedData,
  dsarResponseTemplatesSeedData,
  trainingModulesSeedData,
  complianceArtifactsSeedData
} from "../enterprise-seed-data";
import { healthCalculator } from "../healthCalculator";
import { activityLogger } from "../activityLogger";
import { FileEncryptionKeyRotationService } from "../services/fileEncryptionKeyRotationService";

// Idempotent bootstrap — creates platform_settings table and default row if absent
let platformSettingsBootstrapped = false;
async function ensurePlatformSettings(): Promise<void> {
  if (platformSettingsBootstrapped) return;
  await db.execute(`
    CREATE TABLE IF NOT EXISTS platform_settings (
      id VARCHAR(50) PRIMARY KEY DEFAULT 'global',
      maintenance_mode BOOLEAN NOT NULL DEFAULT false,
      maintenance_message TEXT NOT NULL DEFAULT 'The platform is currently undergoing scheduled maintenance. Please check back soon.',
      api_rate_limit INTEGER NOT NULL DEFAULT 1000,
      session_timeout INTEGER NOT NULL DEFAULT 30,
      max_concurrent_users INTEGER NOT NULL DEFAULT 500,
      debug_mode BOOLEAN NOT NULL DEFAULT false,
      log_level VARCHAR(20) NOT NULL DEFAULT 'info',
      backup_frequency VARCHAR(20) NOT NULL DEFAULT 'daily',
      data_retention_days INTEGER NOT NULL DEFAULT 90,
      updated_at TIMESTAMP DEFAULT NOW(),
      updated_by VARCHAR(255)
    )
  `);
  await db.execute(`
    INSERT INTO platform_settings (id) VALUES ('global') ON CONFLICT (id) DO NOTHING
  `);
  platformSettingsBootstrapped = true;
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  const user = req.user as any;
  try {
    const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
    await db.insert(auditLogs).values({
      orgProfileId: orgProfileId ? parseInt(orgProfileId, 10) : null,
      userId: user?.claims?.sub || user?.id,
      action,
      resourceType,
      resourceId: resourceId || null,
      resourceName: resourceName || null,
      details: details ? JSON.stringify(details) : null,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
    });
  } catch (error) {
    logger.error("Error logging audit event:", error);
  }
}

function paginateArray<T>(items: T[], page: number, limit: number): { paginatedItems: T[]; totalCount: number } {
  const startIndex = (page - 1) * limit;
  const paginatedItems = items.slice(startIndex, startIndex + limit);
  return { paginatedItems, totalCount: items.length };
}

function createPaginatedResponse<T>(items: T[], totalCount: number, page: number, limit: number) {
  return {
    data: items,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit)
    }
  };
}

export function registerAdminRoutes(app: Express): void {
  logger.info("[Routes] Registering admin routes");

  // ============================================

  // POST /api/admin/cache/warm - Trigger cache warming
  app.post("/api/admin/cache/warm", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { warmCriticalCaches } = await import("../lib/cache-warming");

      const { orgIds, maxOrgs, includeGlobal = true } = req.body;

      logger.info('[Admin] Triggering manual cache warming...');
      const stats = await warmCriticalCaches({
        orgIds,
        maxOrgs,
        includeGlobal,
      });

      res.json({
        success: true,
        message: 'Cache warming completed',
        stats: {
          orgsWarmed: stats.orgsWarmed,
          cachesWarmed: stats.cachesWarmed,
          duration: stats.duration,
          errors: stats.errors,
          cachesByType: stats.cachesByType,
        },
      });
    } catch (error) {
      logger.error('[Admin] Error during cache warming:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to warm caches',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // POST /api/admin/cache/clear - Clear caches (admin only)
  app.post("/api/admin/cache/clear", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { pattern } = req.body;

      if (pattern) {
        // Clear caches matching pattern
        await cache.deleteByPattern(pattern);
        logger.info(`[Admin] Cleared caches matching pattern: ${pattern}`);
        res.json({ success: true, message: `Cleared caches matching pattern: ${pattern}` });
      } else {
        // Clear all caches (use with caution!)
        await cache.clear();
        logger.info('[Admin] Cleared all caches');
        res.json({ success: true, message: 'Cleared all caches' });
      }
    } catch (error) {
      logger.error('[Admin] Error clearing caches:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to clear caches',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // GET /api/admin/cache/stats - Get cache statistics
  app.get("/api/admin/cache/stats", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { getComprehensiveCacheStats } = await import("../lib/cache-metrics");
      const comprehensiveStats = await getComprehensiveCacheStats();

      res.json({
        success: true,
        ...comprehensiveStats,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('[Admin] Error fetching cache stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch cache stats',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // GET /api/admin/cache/metrics - Get detailed cache metrics by endpoint
  app.get("/api/admin/cache/metrics", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { cacheMetrics } = await import("../lib/cache-metrics");
      const allMetrics = cacheMetrics.getAllMetrics();
      const summary = cacheMetrics.getSummary();

      res.json({
        success: true,
        summary,
        endpoints: allMetrics,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('[Admin] Error fetching cache metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch cache metrics',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // GET /api/admin/cache/metrics/prometheus - Get metrics in Prometheus format
  app.get("/api/admin/cache/metrics/prometheus", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { getPrometheusMetrics } = await import("../lib/cache-metrics");
      const metricsText = getPrometheusMetrics();

      res.setHeader('Content-Type', 'text/plain; version=0.0.4');
      res.send(metricsText);
    } catch (error) {
      logger.error('[Admin] Error generating Prometheus metrics:', error);
      res.status(500).send('# Error generating metrics\n');
    }
  });

  // POST /api/admin/cache/metrics/reset - Reset cache metrics
  app.post("/api/admin/cache/metrics/reset", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { cacheMetrics } = await import("../lib/cache-metrics");
      const { endpoint } = req.body;

      if (endpoint) {
        cacheMetrics.resetEndpoint(endpoint);
        res.json({ success: true, message: `Metrics reset for endpoint: ${endpoint}` });
      } else {
        cacheMetrics.reset();
        res.json({ success: true, message: 'All cache metrics reset' });
      }
    } catch (error) {
      logger.error('[Admin] Error resetting cache metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to reset cache metrics',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Admin: Get all submissions with pagination
  app.get("/api/admin/reseller-submissions", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const submissions = await storage.getResellerClientSubmissions();
    const { paginatedItems, totalCount } = paginateArray(submissions, page, limit);
    res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
  }));
  // Admin: Update submission status
  app.patch("/api/admin/reseller-submissions/:id", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const submission = await storage.updateResellerClientSubmission(id, req.body);
      
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }
      
      await logAuditEvent(req, "UPDATE", "reseller_client_submission", submission.id, submission.clientCompanyName, { updatedFields: Object.keys(req.body) });
      
      res.json(submission);
    } catch (error) {
      logger.error("Error updating reseller submission:", error);
      res.status(500).json({ error: "Failed to update submission" });
    }
  });

  // Admin: Create partner
  app.post("/api/admin/reseller-partners", isAuthenticated, requireRole("admin", "halogate_admin"), validateBody(insertResellerPartnerSchema), async (req: Request, res: Response) => {
    try {
      // Ensure partner code is uppercase
      const partnerCode = req.body.partnerCode.toUpperCase();
      
      // Check if code already exists
      const existing = await storage.getResellerPartnerByCode(partnerCode);
      if (existing) {
        return res.status(400).json({ error: "Partner code already exists" });
      }
      
      const partner = await storage.createResellerPartner({
        ...req.body,
        partnerCode,
      });
      
      await logAuditEvent(req, "CREATE", "reseller_partner", partner.id, partner.companyName);
      
      res.status(201).json(partner);
    } catch (error) {
      logger.error("Error creating reseller partner:", error);
      res.status(500).json({ error: "Failed to create partner" });
    }
  });

  // Admin: List all partners with pagination
  app.get("/api/admin/reseller-partners", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const partners = await storage.getResellerPartners();
    const { paginatedItems, totalCount } = paginateArray(partners, page, limit);
    res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
  }));
  // GET /api/reseller-partners - List all reseller partners with pagination
  app.get("/api/reseller-partners", isAuthenticated, requireRole("admin", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const partners = await storage.getResellerPartners();
    const activePartners = partners.filter(p => p.isActive);
    const { paginatedItems, totalCount } = paginateArray(activePartners, page, limit);
    res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
  }));

  // === ADMIN PARTNER ACCESS ROUTES ===
  // These routes give Halogate admins full access to view any partner's data
  
  // GET /api/admin/partners/:partnerId - Get specific partner profile
  app.get("/api/admin/partners/:partnerId", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partnerId = req.params.partnerId;
    if (!partnerId) {
      return res.status(400).json({ error: "Invalid partner ID" });
    }
    
    const partners = await storage.getResellerPartners();
    const partner = partners.find(p => p.id === partnerId);
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    res.json(partner);
  }));
  
  // GET /api/admin/partners/:partnerId/submissions - Get partner's client submissions
  app.get("/api/admin/partners/:partnerId/submissions", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partnerId = req.params.partnerId;
    if (!partnerId) {
      return res.status(400).json({ error: "Invalid partner ID" });
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    res.json(submissions);
  }));
  
  // GET /api/admin/partners/:partnerId/commissions - Get partner's commissions
  app.get("/api/admin/partners/:partnerId/commissions", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partnerId = req.params.partnerId;
    if (!partnerId) {
      return res.status(400).json({ error: "Invalid partner ID" });
    }
    
    const commissions = await storage.getPartnerCommissions(partnerId);
    res.json(commissions);
  }));
  
  // GET /api/admin/partners/:partnerId/stats - Get partner's stats
  app.get("/api/admin/partners/:partnerId/stats", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partnerId = req.params.partnerId;
    if (!partnerId) {
      return res.status(400).json({ error: "Invalid partner ID" });
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    const commissions = await storage.getPartnerCommissions(partnerId);
    
    const activeClients = submissions.filter(s => s.status === "active").length;
    const totalRevenue = submissions
      .filter(s => s.status === "active")
      .reduce((sum, s) => sum + (s.contractValueCents || 0), 0);
    
    const pendingCommissions = commissions
      .filter(c => c.status === "pending")
      .reduce((sum, c) => sum + c.amountCents, 0);
    const approvedCommissions = commissions
      .filter(c => c.status === "approved")
      .reduce((sum, c) => sum + c.amountCents, 0);
    const paidCommissions = commissions
      .filter(c => c.status === "paid")
      .reduce((sum, c) => sum + c.amountCents, 0);
    
    res.json({
      totalRevenue,
      activeClients,
      certifiedMembers: 0,
      totalSubmissions: submissions.length,
      pendingCommissions,
      approvedCommissions,
      paidCommissions
    });
  }));
  
  // GET /api/admin/partners/:partnerId/pipeline - Get partner's pipeline
  app.get("/api/admin/partners/:partnerId/pipeline", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partnerId = req.params.partnerId;
    if (!partnerId) {
      return res.status(400).json({ error: "Invalid partner ID" });
    }
    
    const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
    
    const tierPricing: Record<string, number> = {
      diy: 29900,
      professional: 99900,
      enterprise: 249900
    };
    
    const pipeline = submissions.map(s => ({
      id: s.id,
      companyName: s.clientCompanyName,
      contactName: s.clientContactName,
      contactEmail: s.clientContactEmail,
      tier: s.targetSubscriptionTier,
      status: s.status,
      estimatedValue: tierPricing[s.targetSubscriptionTier] || 99900,
      submittedAt: s.createdAt,
      conversionProbability: s.status === 'active' ? 100 : s.status === 'approved' ? 80 : s.status === 'under_review' ? 50 : 20
    }));
    
    res.json(pipeline);
  }));
  
  // GET /api/admin/partners/:partnerId/deals - Get partner's deals
  app.get("/api/admin/partners/:partnerId/deals", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partnerId = req.params.partnerId;
    if (!partnerId) {
      return res.status(400).json({ error: "Invalid partner ID" });
    }
    
    const deals = await storage.getPartnerDealsByPartner(partnerId);
    res.json(deals);
  }));
  
  // GET /api/admin/partners/aggregate - Get aggregated stats across all partners
  app.get("/api/admin/partners-aggregate", isAuthenticated, requireRole("halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const partners = await storage.getAllResellerPartners();
    const stats = {
      totalPartners: partners.length,
      activePartners: partners.filter(p => p.status === 'active').length,
    };
    res.json(stats);
  }));

  // ==========================================

  // POST /api/admin/seed/data-inventory - Seed data inventory items
  app.post("/api/admin/seed/data-inventory", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const existing = await storage.getDataInventory();
      let addedCount = 0;
      let skippedCount = 0;
      
      for (const item of dataInventorySeedData) {
        const exists = existing.find(e => e.dataType === item.dataType && e.category === item.category);
        if (!exists) {
          await storage.createDataInventoryItem(item);
          addedCount++;
        } else {
          skippedCount++;
        }
      }
      
      res.status(201).json({ message: "Data inventory seeded", added: addedCount, skipped: skippedCount });
    } catch (error) {
      logger.error("Error seeding data inventory:", error);
      res.status(500).json({ error: "Failed to seed data inventory" });
    }
  });

  // POST /api/admin/seed/dsar-test-data - Seed DSAR test data (requests + templates)
  app.post("/api/admin/seed/dsar-test-data", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { seedDsarTestData } = await import("../seeds/dsarSeed");
      const result = await seedDsarTestData();
      res.json({
        success: true,
        message: "DSAR test data seeded successfully",
        ...result,
      });
    } catch (error) {
      logger.error("Error seeding DSAR test data:", error);
      res.status(500).json({ error: "Failed to seed DSAR test data" });
    }
  });

  // POST /api/admin/seed/dsar-templates - Seed DSAR response templates
  app.post("/api/admin/seed/dsar-templates", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const existing = await storage.getDsarResponseTemplates();
      let addedCount = 0;
      let skippedCount = 0;
      
      for (const template of dsarResponseTemplatesSeedData) {
        // Extract type from seed data to match schema requirements
        const templateData = {
          name: template.name,
          type: template.type as "access" | "deletion" | "rectification" | "portability" | "objection",
          content: template.content,
          jurisdiction: template.jurisdiction,
          isDefault: template.isDefault,
        };
        const exists = existing.find(e => e.name === templateData.name && e.type === templateData.type);
        if (!exists) {
          await storage.createDsarResponseTemplate(templateData);
          addedCount++;
        } else {
          skippedCount++;
        }
      }
      
      res.status(201).json({ message: "DSAR templates seeded", added: addedCount, skipped: skippedCount });
    } catch (error) {
      logger.error("Error seeding DSAR templates:", error);
      res.status(500).json({ error: "Failed to seed DSAR templates" });
    }
  });

  // POST /api/admin/seed/training-modules-enhanced - Seed comprehensive training modules
  app.post("/api/admin/seed/training-modules-enhanced", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const existing = await storage.getTrainingModules();
      let addedCount = 0;
      let skippedCount = 0;
      
      for (const module of trainingModulesSeedData) {
        const exists = existing.find(e => e.title === module.title);
        if (!exists) {
          await storage.createTrainingModule(module);
          addedCount++;
        } else {
          skippedCount++;
        }
      }
      
      res.status(201).json({ message: "Training modules seeded", added: addedCount, skipped: skippedCount });
    } catch (error) {
      logger.error("Error seeding training modules:", error);
      res.status(500).json({ error: "Failed to seed training modules" });
    }
  });

  // POST /api/admin/seed/training-questions - Seed comprehensive quiz questions for all 13 training modules
  app.post("/api/admin/seed/training-questions", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
  });

  // POST /api/admin/seed/compliance-artifacts - Seed compliance artifacts (requires orgProfileId)
  app.post("/api/admin/seed/compliance-artifacts", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      if (!dbUser?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found. Please set up organization first." });
      }
      
      const existing = await storage.getComplianceArtifacts(dbUser.orgProfileId);
      let addedCount = 0;
      let skippedCount = 0;
      
      // Map artifact types to valid enum values
      const typeMap: Record<string, string> = {
        "policy": "policy_document",
        "procedure": "policy_document",
        "training_record": "evidence",
        "assessment": "audit_report",
        "certification": "evidence",
        "contract": "evidence",
      };
      
      for (const artifact of complianceArtifactsSeedData) {
        const mappedType = typeMap[(artifact as any).type] || "evidence";
        const artifactData = {
          title: (artifact as any).name,
          type: mappedType as any,
          description: (artifact as any).description,
          version: (artifact as any).version,
          status: "draft" as const,
          orgProfileId: dbUser.orgProfileId,
        };
        const exists = existing.find(e => e.title === artifactData.title);
        if (!exists) {
          await storage.createComplianceArtifact(artifactData);
          addedCount++;
        } else {
          skippedCount++;
        }
      }
      
      res.status(201).json({ message: "Compliance artifacts seeded", added: addedCount, skipped: skippedCount });
    } catch (error) {
      logger.error("Error seeding compliance artifacts:", error);
      res.status(500).json({ error: "Failed to seed compliance artifacts" });
    }
  });

  // GET /api/admin/customer-health-overview - Get all customer health scores
  app.get("/api/admin/customer-health-overview", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      // Fetch real health scores calculated from database data
      const healthScores = await healthCalculator.getAllHealthScoresFromData();
      const customers = healthScores;
      
      const averageHealth = customers.length > 0 
        ? Math.round(customers.reduce((sum, c) => sum + c.overallScore, 0) / customers.length)
        : 0;
      const criticalCount = customers.filter(c => c.overallScore < 50).length;
      const atRiskCount = customers.filter(c => c.overallScore >= 50 && c.overallScore < 70).length;
      const healthyCount = customers.filter(c => c.overallScore >= 70).length;

      res.json({
        customers,
        averageHealth,
        criticalCount,
        atRiskCount,
        healthyCount,
        source: "healthCalculator",
      });
    } catch (error) {
      logger.error("Error fetching customer health overview:", error);
      res.status(500).json({ error: "Failed to fetch customer health overview" });
    }
  });

  // GET /api/admin/activity-feed - Get recent activities across all orgs
  app.get("/api/admin/activity-feed", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {

      const realActivities = activityLogger.getAllActivities();
      const activities = realActivities.length > 0 ? realActivities.map(a => ({
        id: a.id,
        type: a.type.split('.')[0] as "compliance" | "security" | "data" | "operations",
        severity: a.severity as "low" | "medium" | "high" | "critical",
        title: a.title,
        description: a.description,
        customerName: a.orgId,
        orgId: a.orgId,
        timestamp: a.timestamp.toISOString(),
        isRead: a.isRead,
      })) : mockActivityFeedData;
      const unreadCount = activities.filter(a => !a.isRead).length;

      res.json({
        activities,
        unreadCount,
      });
    } catch (error) {
      logger.error("Error fetching admin activity feed:", error);
      res.status(500).json({ error: "Failed to fetch activity feed" });
    }
  });

  // POST /api/admin/activity-feed/mark-all-read - Mark all activities as read
  app.post("/api/admin/activity-feed/mark-all-read", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {

      const markedCount = activityLogger.markAllActivitiesAsRead();
      res.json({ success: true, message: "All activities marked as read", markedCount });
    } catch (error) {
      logger.error("Error marking activities as read:", error);
      res.status(500).json({ error: "Failed to mark activities as read" });
    }
  });

  // GET /api/admin/billing/seed - Trigger billing data seeding
  app.get("/api/admin/billing/seed", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const result = await seedBillingData();
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      logger.error("Error in billing seed endpoint:", error);
      res.status(500).json({ error: "Failed to seed billing data" });
    }
  });

  // GET /api/admin/billing/overview - Get billing overview stats (auto-seeds if empty)
  app.get("/api/admin/billing/overview", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      let totalInvoices = await db.select({ count: drizzleSql<number>`count(*)` }).from(invoices);
      
      if (Number(totalInvoices[0]?.count || 0) === 0) {
        const seedResult = await seedBillingData();
        if (seedResult.success) {
          totalInvoices = await db.select({ count: drizzleSql<number>`count(*)` }).from(invoices);
        }
      }
      
      const pendingInvoices = await db.select({ count: drizzleSql<number>`count(*)` }).from(invoices).where(eq(invoices.status, "pending"));
      const overdueInvoices = await db.select({ count: drizzleSql<number>`count(*)` }).from(invoices).where(eq(invoices.status, "overdue"));
      const paidInvoices = await db.select({ count: drizzleSql<number>`count(*)` }).from(invoices).where(eq(invoices.status, "paid"));
      
      const totalRevenue = await db.select({ sum: drizzleSql<string>`COALESCE(SUM("amount_paid"), 0)` }).from(invoices);
      const outstandingAmount = await db.select({ sum: drizzleSql<string>`COALESCE(SUM("amount_due"), 0)` }).from(invoices).where(inArray(invoices.status, ["pending", "overdue"]));
      
      const recentPayments = await db.select().from(payments).orderBy(desc(payments.createdAt)).limit(5);
      
      res.json({
        stats: {
          totalInvoices: Number(totalInvoices[0]?.count || 0),
          pendingInvoices: Number(pendingInvoices[0]?.count || 0),
          overdueInvoices: Number(overdueInvoices[0]?.count || 0),
          paidInvoices: Number(paidInvoices[0]?.count || 0),
          totalRevenue: Number(totalRevenue[0]?.sum || 0),
          outstandingAmount: Number(outstandingAmount[0]?.sum || 0),
        },
        recentPayments,
      });
    } catch (error) {
      logger.error("Error fetching billing overview:", error);
      res.status(500).json({ error: "Failed to fetch billing overview" });
    }
  });


  // GET /api/admin/billing/accounts - Get all billing accounts
  app.get("/api/admin/billing/accounts", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
      
      const accounts = await db.select({
        billingAccount: billingAccounts,
        organization: orgProfiles,
      })
      .from(billingAccounts)
      .leftJoin(orgProfiles, eq(billingAccounts.orgProfileId, orgProfiles.id))
      .orderBy(desc(billingAccounts.createdAt));
      
      const flatAccounts = accounts.map((a) => ({
        id: a.billingAccount.id,
        orgProfileId: a.billingAccount.orgProfileId,
        orgName: a.organization?.company || "Unknown Organization",
        billingEmail: a.billingAccount.billingEmail,
        billingAddress: a.billingAccount.billingAddress,
        paymentTerms: a.billingAccount.paymentTerms,
        currency: a.billingAccount.currency,
        taxId: a.billingAccount.taxId,
        status: a.billingAccount.status,
        creditLimit: a.billingAccount.creditLimit,
        currentBalance: a.billingAccount.currentBalance,
        createdAt: a.billingAccount.createdAt,
        updatedAt: a.billingAccount.updatedAt,
      }));
      
      const { paginatedItems, totalCount } = paginateArray(flatAccounts, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    } catch (error) {
      logger.error("Error fetching billing accounts:", error);
      res.status(500).json({ error: "Failed to fetch billing accounts" });
    }
  });

  // POST /api/admin/billing/accounts - Create billing account for an org
  app.post("/api/admin/billing/accounts", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const accountData = insertBillingAccountSchema.parse(req.body);
      const [newAccount] = await db.insert(billingAccounts).values(accountData).returning()
      res.status(201).json(newAccount);
    } catch (error) {
      logger.error("Error creating billing account:", error);
      res.status(500).json({ error: "Failed to create billing account" });
    }
  });

  // PATCH /api/admin/billing/accounts/:id - Update billing account
  app.patch("/api/admin/billing/accounts/:id", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const [updated] = await db.update(billingAccounts).set({ ...updates, updatedAt: new Date() }).where(eq(billingAccounts.id, id))
      if (!updated) return res.status(404).json({ error: "Billing account not found" });
      res.json(updated);
    } catch (error) {
      logger.error("Error updating billing account:", error);
      res.status(500).json({ error: "Failed to update billing account" });
    }
  });


  // POST /api/admin/billing/accounts/create-for-org/:orgId - Create billing account for existing org (idempotent)
  app.post("/api/admin/billing/accounts/create-for-org/:orgId", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { orgId } = req.params;
      
      // Verify org exists
      const org = await storage.getOrgProfile(orgId);
      if (!org) {
        return res.status(404).json({ error: "Organization not found" });
      }
      
      // Create billing account (function is idempotent)
      const result = await createBillingAccountForOrg(orgId, org.subscriptionTier, org.name);
      
      if (result.created) {
        res.status(201).json({ message: "Billing account created", billingAccount: result.billingAccount, created: true });
      } else {
        res.json({ message: "Billing account already exists", billingAccount: result.billingAccount, created: false });
      }
    } catch (error) {
      logger.error("Error creating billing account for org:", error);
      res.status(500).json({ error: "Failed to create billing account" });
    }
  });

  // GET /api/admin/billing/invoices - Get all invoices with filters
  app.get("/api/admin/billing/invoices", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
      const { status, orgId } = req.query;
      let conditions: any[] = [];
      if (status && typeof status === 'string') conditions.push(eq(invoices.status, status as any));
      if (orgId && typeof orgId === 'string') conditions.push(eq(invoices.orgProfileId, orgId));
      
      const allInvoices = await db.select({ invoice: invoices, organization: orgProfiles, billingAccount: billingAccounts })
        .from(invoices)
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(invoices.createdAt));
      
      const flatInvoices = allInvoices.map((i) => ({
        id: i.invoice.id,
        invoiceNumber: i.invoice.invoiceNumber,
        orgProfileId: i.invoice.orgProfileId,
        orgName: i.organization?.company || "Unknown Organization",
        billingAccountId: i.invoice.billingAccountId,
        status: i.invoice.status,
        issueDate: i.invoice.issueDate,
        dueDate: i.invoice.dueDate,
        subtotal: i.invoice.subtotal,
        taxAmount: i.invoice.taxAmount,
        discountAmount: i.invoice.discountAmount,
        totalAmount: i.invoice.totalAmount,
        amountPaid: i.invoice.amountPaid,
        amountDue: i.invoice.amountDue,
        currency: i.invoice.currency,
        notes: i.invoice.notes,
        createdAt: i.invoice.createdAt,
        paymentTerms: i.billingAccount?.paymentTerms,
      }));
      
      const { paginatedItems, totalCount } = paginateArray(flatInvoices, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    } catch (error) {
      logger.error("Error fetching invoices:", error);
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });
  // GET /api/admin/billing/invoices/:id - Get single invoice with line items
  app.get("/api/admin/billing/invoices/:id", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const invoice = await db.select({ invoice: invoices, organization: orgProfiles, billingAccount: billingAccounts })
        .from(invoices)
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
        .where(eq(invoices.id, id))
        .limit(1);
      
      if (invoice.length === 0) return res.status(404).json({ error: "Invoice not found" });
      
      const lineItems = await db.select().from(invoiceLineItems).where(eq(invoiceLineItems.invoiceId, id)).orderBy(invoiceLineItems.sortOrder);
      res.json({ ...invoice[0], lineItems });
    } catch (error) {
      logger.error("Error fetching invoice:", error);
      res.status(500).json({ error: "Failed to fetch invoice" });
    }
  });

  // POST /api/admin/billing/invoices - Create new invoice
  app.post("/api/admin/billing/invoices", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { lineItems: items, ...rawInvoiceData } = req.body;
      const invoiceData = insertInvoiceSchema.omit({ invoiceNumber: true, subtotal: true, totalAmount: true, amountDue: true, createdBy: true }).parse(rawInvoiceData);
      const user = req.user as any;
      const { generateInvoiceNumber } = await import("../invoiceGenerator");
      const invoiceNumber = generateInvoiceNumber();
      
      const subtotal = items?.reduce((sum: number, item: any) => sum + Number(item.amount), 0) || 0;
      const taxAmount = Number(invoiceData.taxAmount) || 0;
      const discountAmount = Number(invoiceData.discountAmount) || 0;
      const totalAmount = subtotal + taxAmount - discountAmount;
      
      const [newInvoice] = await db.insert(invoices).values({
        ...invoiceData,
        invoiceNumber,
        subtotal: subtotal.toString(),
        taxAmount: taxAmount.toString(),
        discountAmount: discountAmount.toString(),
        totalAmount: totalAmount.toString(),
        amountDue: totalAmount.toString(),
        createdBy: user?.id,
      }).returning()
      
      if (items && items.length > 0) {
        await db.insert(invoiceLineItems).values(items.map((item: any, index: number) => ({ invoiceId: newInvoice.id, ...item, sortOrder: index })));
      }
      
      res.status(201).json(newInvoice);
    } catch (error) {
      logger.error("Error creating invoice:", error);
      res.status(500).json({ error: "Failed to create invoice" });
    }
  });

  // PATCH /api/admin/billing/invoices/:id - Update invoice
  app.patch("/api/admin/billing/invoices/:id", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const [updated] = await db.update(invoices).set({ ...updates, updatedAt: new Date() }).where(eq(invoices.id, id))
      if (!updated) return res.status(404).json({ error: "Invoice not found" });
      res.json(updated);
    } catch (error) {
      logger.error("Error updating invoice:", error);
      res.status(500).json({ error: "Failed to update invoice" });
    }
  });

  // POST /api/admin/billing/invoices/:id/send - Mark invoice as sent
  app.post("/api/admin/billing/invoices/:id/send", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const [updated] = await db.update(invoices).set({ status: "pending", sentAt: new Date(), updatedAt: new Date() }).where(eq(invoices.id, id))
      if (!updated) return res.status(404).json({ error: "Invoice not found" });
      res.json(updated);
    } catch (error) {
      logger.error("Error sending invoice:", error);
      res.status(500).json({ error: "Failed to send invoice" });
    }
  });

  // PATCH /api/admin/billing/invoices/:id/void - Mark invoice as cancelled/void
  app.patch("/api/admin/billing/invoices/:id/void", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
      if (!invoice) return res.status(404).json({ error: "Invoice not found" });
      if (invoice.status === "paid") return res.status(400).json({ error: "Cannot void a paid invoice" });
      
      const [updated] = await db.update(invoices).set({ 
        status: "cancelled", 
        updatedAt: new Date() 
      }).where(eq(invoices.id, id))
      
      res.json(updated);
    } catch (error) {
      logger.error("Error voiding invoice:", error);
      res.status(500).json({ error: "Failed to void invoice" });
    }
  });

  // GET /api/admin/billing/invoices/:id/pdf - Generate invoice PDF
  app.get("/api/admin/billing/invoices/:id/pdf", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const invoiceResult = await db.select({ invoice: invoices, billingAccount: billingAccounts, organization: orgProfiles })
        .from(invoices)
        .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .where(eq(invoices.id, id))
        .limit(1);
      
      if (invoiceResult.length === 0) return res.status(404).json({ error: "Invoice not found" });
      
      const lineItems = await db.select().from(invoiceLineItems).where(eq(invoiceLineItems.invoiceId, id)).orderBy(invoiceLineItems.sortOrder);
      const { generateInvoicePDF } = await import("../invoiceGenerator");
      const pdfBuffer = await generateInvoicePDF({
        invoice: invoiceResult[0].invoice,
        lineItems,
        billingAccount: invoiceResult[0].billingAccount!,
        organizationName: invoiceResult[0].organization?.company || "Customer",
      });
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoiceResult[0].invoice.invoiceNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      logger.error("Error generating invoice PDF:", error);
      res.status(500).json({ error: "Failed to generate invoice PDF" });
    }
  });

  // POST /api/admin/billing/invoices/batch/send - Batch send invoices
  app.post("/api/admin/billing/invoices/batch/send", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { invoiceIds } = req.body;
      if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
        return res.status(400).json({ error: "invoiceIds array is required" });
      }
      
      const results: { success: string[]; failed: { id: string; reason: string }[] } = { success: [], failed: [] };
      
      for (const id of invoiceIds) {
        const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
        if (!invoice) {
          results.failed.push({ id, reason: "Invoice not found" });
          continue;
        }
        if (invoice.status !== "draft" && invoice.status !== "pending") {
          results.failed.push({ id, reason: `Cannot send invoice with status: ${invoice.status}` });
          continue;
        }
        await db.update(invoices).set({ status: "pending", sentAt: new Date(), updatedAt: new Date() }).where(eq(invoices.id, id));
        results.success.push(id);
      }
      
      res.json({
        message: `Successfully sent ${results.success.length} invoice(s)`,
        results,
      });
    } catch (error) {
      logger.error("Error batch sending invoices:", error);
      res.status(500).json({ error: "Failed to batch send invoices" });
    }
  });

  // POST /api/admin/billing/invoices/batch/mark-paid - Batch mark invoices as paid
  app.post("/api/admin/billing/invoices/batch/mark-paid", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { invoiceIds } = req.body;
      if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
        return res.status(400).json({ error: "invoiceIds array is required" });
      }
      
      const results: { success: string[]; failed: { id: string; reason: string }[] } = { success: [], failed: [] };
      
      for (const id of invoiceIds) {
        const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
        if (!invoice) {
          results.failed.push({ id, reason: "Invoice not found" });
          continue;
        }
        if (invoice.status === "paid") {
          results.failed.push({ id, reason: "Invoice already paid" });
          continue;
        }
        if (invoice.status === "cancelled") {
          results.failed.push({ id, reason: "Cannot mark cancelled invoice as paid" });
          continue;
        }
        await db.update(invoices).set({ status: "paid", paidAt: new Date(), amountDue: "0", updatedAt: new Date() }).where(eq(invoices.id, id));
        results.success.push(id);
      }
      
      res.json({
        message: `Successfully marked ${results.success.length} invoice(s) as paid`,
        results,
      });
    } catch (error) {
      logger.error("Error batch marking invoices as paid:", error);
      res.status(500).json({ error: "Failed to batch mark invoices as paid" });
    }
  });

  // POST /api/admin/billing/invoices/batch/export - Export selected invoices as CSV
  app.post("/api/admin/billing/invoices/batch/export", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { invoiceIds } = req.body;
      if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
        return res.status(400).json({ error: "invoiceIds array is required" });
      }
      
      const selectedInvoices = await db.select({
        invoice: invoices,
        organization: orgProfiles,
      })
        .from(invoices)
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .where(drizzleSql`${invoices.id} IN ${invoiceIds}`);
      
      if (selectedInvoices.length === 0) {
        return res.status(404).json({ error: "No invoices found for the provided IDs" });
      }
      
      const csvHeader = "Invoice Number,Organization,Amount,Due Date,Status,Created At,Paid At\n";
      const csvRows = selectedInvoices.map((row) => {
        const inv = row.invoice;
        const org = row.organization;
        return [
          inv.invoiceNumber,
          org?.company || "Unknown",
          inv.totalAmount,
          inv.dueDate ? new Date(inv.dueDate).toISOString().split("T")[0] : "",
          inv.status,
          inv.createdAt ? new Date(inv.createdAt).toISOString().split("T")[0] : "",
          inv.paidAt ? new Date(inv.paidAt).toISOString().split("T")[0] : "",
        ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
      }).join("\n");
      
      const csvContent = csvHeader + csvRows;
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="invoices-export-${new Date().toISOString().split("T")[0]}.csv"`);
      res.send(csvContent);
    } catch (error) {
      logger.error("Error exporting invoices:", error);
      res.status(500).json({ error: "Failed to export invoices" });
    }
  });

  // GET /api/admin/billing/payments - Get all payments
  app.get("/api/admin/billing/payments", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
      const { status } = req.query;
      let conditions: any[] = [];
      if (status && typeof status === 'string') conditions.push(eq(payments.status, status as any));
      
      const allPayments = await db.select({ payment: payments, invoice: invoices, billingAccount: billingAccounts, organization: orgProfiles })
        .from(payments)
        .leftJoin(invoices, eq(payments.invoiceId, invoices.id))
        .leftJoin(billingAccounts, eq(payments.billingAccountId, billingAccounts.id))
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(payments.createdAt));
      
      const flatPayments = allPayments.map((p) => ({
        id: p.payment.id,
        receiptNumber: p.payment.receiptNumber,
        invoiceId: p.payment.invoiceId,
        invoiceNumber: p.invoice?.invoiceNumber,
        orgName: p.organization?.company || "Unknown Organization",
        billingAccountId: p.payment.billingAccountId,
        amount: p.payment.amount,
        currency: p.payment.currency,
        paymentMethod: p.payment.paymentMethod,
        status: p.payment.status,
        paymentDate: p.payment.paymentDate,
        transactionId: p.payment.transactionId,
        notes: p.payment.notes,
        createdAt: p.payment.createdAt,
      }));
      
      const { paginatedItems, totalCount } = paginateArray(flatPayments, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    } catch (error) {
      logger.error("Error fetching payments:", error);
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  // POST /api/admin/billing/payments - Record a payment
  app.post("/api/admin/billing/payments", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const receiptNumber = "RCP-" + Date.now().toString(36).toUpperCase();
      
      const [newPayment] = await db.insert(payments).values({
        ...paymentData,
        receiptNumber,
        status: "completed",
        processedAt: new Date(),
        settledAt: new Date(),
      }).returning()
      
      if (paymentData.invoiceId) {
        const [invoice] = await db.select().from(invoices).where(eq(invoices.id, paymentData.invoiceId)).limit(1);
        if (invoice) {
          const newAmountPaid = Number(invoice.amountPaid) + Number(paymentData.amount);
          const newAmountDue = Number(invoice.totalAmount) - newAmountPaid;
          let newStatus: "paid" | "partially_paid" = newAmountDue <= 0 ? "paid" : "partially_paid";
          
          await db.update(invoices).set({
            amountPaid: newAmountPaid.toString(),
            amountDue: Math.max(0, newAmountDue).toString(),
            status: newStatus,
            paidDate: newStatus === "paid" ? new Date() : null,
            updatedAt: new Date(),
          }).where(eq(invoices.id, paymentData.invoiceId));
        }
      }
      
      res.status(201).json(newPayment);
    } catch (error) {
      logger.error("Error recording payment:", error);
      res.status(500).json({ error: "Failed to record payment" });
    }
  });

  // GET /api/admin/billing/payments/:id/receipt - Generate receipt PDF
  app.get("/api/admin/billing/payments/:id/receipt", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const paymentResult = await db.select({ payment: payments, invoice: invoices, billingAccount: billingAccounts, organization: orgProfiles })
        .from(payments)
        .leftJoin(invoices, eq(payments.invoiceId, invoices.id))
        .leftJoin(billingAccounts, eq(payments.billingAccountId, billingAccounts.id))
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .where(eq(payments.id, id))
        .limit(1);
      
      if (paymentResult.length === 0) return res.status(404).json({ error: "Payment not found" });
      
      const { generateReceiptPDF } = await import("../invoiceGenerator");
      const pdfBuffer = await generateReceiptPDF({
        payment: paymentResult[0].payment,
        invoice: paymentResult[0].invoice!,
        billingAccount: paymentResult[0].billingAccount!,
        organizationName: paymentResult[0].organization?.company || "Customer",
      });
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="receipt-${paymentResult[0].payment.receiptNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      logger.error("Error generating receipt PDF:", error);
      res.status(500).json({ error: "Failed to generate receipt PDF" });
    }
  });

  // GET /api/admin/billing/aging-report - Get aging report
  app.get("/api/admin/billing/aging-report", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      
      const unpaidInvoices = await db.select({ invoice: invoices, organization: orgProfiles })
        .from(invoices)
        .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
        .where(inArray(invoices.status, ["pending", "overdue"]))
        .orderBy(invoices.dueDate);
      
      const aging = {
        current: { count: 0, amount: 0, invoices: [] as any[] },
        thirtyDays: { count: 0, amount: 0, invoices: [] as any[] },
        sixtyDays: { count: 0, amount: 0, invoices: [] as any[] },
        ninetyPlusDays: { count: 0, amount: 0, invoices: [] as any[] },
      };
      
      unpaidInvoices.forEach((item) => {
        const dueDate = new Date(item.invoice.dueDate);
        const amountDue = Number(item.invoice.amountDue);
        const flatInvoice = {
          id: item.invoice.id,
          invoiceNumber: item.invoice.invoiceNumber,
          orgName: item.organization?.company || "Unknown Organization",
          status: item.invoice.status,
          dueDate: item.invoice.dueDate,
          totalAmount: item.invoice.totalAmount,
          amountPaid: item.invoice.amountPaid,
          amountDue: item.invoice.amountDue,
        };
        if (dueDate >= now) { aging.current.count++; aging.current.amount += amountDue; aging.current.invoices.push(flatInvoice); }
        else if (dueDate >= thirtyDaysAgo) { aging.thirtyDays.count++; aging.thirtyDays.amount += amountDue; aging.thirtyDays.invoices.push(flatInvoice); }
        else if (dueDate >= sixtyDaysAgo) { aging.sixtyDays.count++; aging.sixtyDays.amount += amountDue; aging.sixtyDays.invoices.push(flatInvoice); }
        else { aging.ninetyPlusDays.count++; aging.ninetyPlusDays.amount += amountDue; aging.ninetyPlusDays.invoices.push(flatInvoice); }
      });
      
      res.json(aging);
    } catch (error) {
      logger.error("Error fetching aging report:", error);
      res.status(500).json({ error: "Failed to fetch aging report" });
    }
  });



  // GET /api/admin/billing/analytics/monthly-revenue - Get monthly revenue for last 6 months
  app.get("/api/admin/billing/analytics/monthly-revenue", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const now = new Date();
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      
      const paidPayments = await db.select({
        amount: payments.amount,
        processedAt: payments.processedAt,
      })
        .from(payments)
        .where(and(
          eq(payments.status, "completed"),
          drizzleSql`${payments.processedAt} >= ${sixMonthsAgo.toISOString()}`
        ));
      
      const monthlyData: { month: string; revenue: number; monthIndex: number }[] = [];
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        monthlyData.push({
          month: monthName,
          revenue: 0,
          monthIndex: date.getMonth() + date.getFullYear() * 12,
        });
      }
      
      paidPayments.forEach((payment) => {
        if (!payment.processedAt) return;
        const paymentDate = new Date(payment.processedAt);
        const paymentMonthIndex = paymentDate.getMonth() + paymentDate.getFullYear() * 12;
        
        const monthEntry = monthlyData.find(m => m.monthIndex === paymentMonthIndex);
        if (monthEntry) {
          monthEntry.revenue += Number(payment.amount) || 0;
        }
      });
      
      res.json(monthlyData.map(({ month, revenue }) => ({ month, revenue })));
    } catch (error) {
      logger.error("Error fetching monthly revenue:", error);
      res.status(500).json({ error: "Failed to fetch monthly revenue" });
    }
  });

  // GET /api/admin/billing/analytics/payment-methods - Get payment method distribution
  app.get("/api/admin/billing/analytics/payment-methods", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      res.json({ message: "Payment method analytics endpoint" });
    } catch (error) {
      logger.error("Error fetching payment method analytics:", error);
      res.status(500).json({ error: "Failed to fetch payment method analytics" });
    }
  });

  // GET /api/admin/billing/dunning/settings - Get current dunning configuration
  app.get("/api/admin/billing/dunning/settings", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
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
  });

  // POST /api/admin/billing/dunning/configure - Save dunning settings
  app.post("/api/admin/billing/dunning/configure", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { enabled, reminderDays, reminderSubject, reminderBody } = req.body;
      
      if (typeof enabled !== "boolean") {
        return res.status(400).json({ error: "enabled must be a boolean" });
      }
      if (!Array.isArray(reminderDays) || !reminderDays.every((d: any) => typeof d === "number" && d > 0)) {
        return res.status(400).json({ error: "reminderDays must be an array of positive numbers" });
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
  });

  // POST /api/admin/billing/dunning/send-reminder/:invoiceId - Manually send reminder
  app.post("/api/admin/billing/dunning/send-reminder/:invoiceId", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { invoiceId } = req.params;
      const { reminderType = "manual" } = req.body;
      
      const result = await sendInvoiceReminder(invoiceId, reminderType);
      
      if (result.success) {
        res.json({ success: true, reminder: result.reminder, message: "Reminder sent successfully" });
      } else {
        res.status(400).json({ success: false, error: result.error });
      }
    } catch (error) {
      logger.error("Error sending manual reminder:", error);
      res.status(500).json({ error: "Failed to send reminder" });
    }
  });

  // GET /api/admin/billing/dunning/check - Check and process overdue invoices
  app.get("/api/admin/billing/dunning/check", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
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
  });

  // GET /api/admin/billing/dunning/reminders - Get reminder history
  app.get("/api/admin/billing/dunning/reminders", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const reminders = await db.select().from(invoiceReminders).orderBy(desc(invoiceReminders.createdAt));
      res.json(reminders);
    } catch (error) {
      logger.error("Error fetching dunning reminders:", error);
      res.status(500).json({ error: "Failed to fetch dunning reminders" });
    }
  });

  // ===== Platform Staff Management (Halogate Admin Portal IAM) =====
  // Middleware to verify platform staff access
  const isPlatformStaff = async (req: Request, res: Response, next: Function) => {
    const sessionUser = req.user as any;
    // Email can be in claims (from session) or directly on user (from database lookup)
    const email = sessionUser?.claims?.email || sessionUser?.email;
    const firstName = sessionUser?.claims?.first_name || sessionUser?.firstName || "Platform";
    const lastName = sessionUser?.claims?.last_name || sessionUser?.lastName || "Staff";
    const role = sessionUser?.role;
    
    if (!email) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    let staffMember = await storage.getPlatformStaffByEmail(email);
    
    // Auto-create platform staff entry for users with platform roles
    if (!staffMember && (role === "halogate_admin" || role === "halogate_support")) {
      const roleMapping: Record<string, "owner" | "operator" | "readonly"> = {
        halogate_admin: "owner",
        halogate_support: "operator",
      };
      staffMember = await storage.createPlatformStaff({
        email: email,
        firstName: firstName,
        lastName: lastName,
        role: roleMapping[role] || "readonly",
        isActive: true,
      });
    }
    
    if (!staffMember || !staffMember.isActive) {
      return res.status(403).json({ error: "Access denied - not a platform staff member" });
    }
    (req as any).platformStaff = staffMember;
    next();
  };

  // Middleware to check specific permissions
  const requiresPermission = (permission: keyof typeof PLATFORM_STAFF_PERMISSIONS["owner"]) => {
    return async (req: Request, res: Response, next: Function) => {
      const staffMember = (req as any).platformStaff;
      if (!staffMember) {
        return res.status(403).json({ error: "Platform staff access required" });
      }
      const permissions = PLATFORM_STAFF_PERMISSIONS[staffMember.role as keyof typeof PLATFORM_STAFF_PERMISSIONS];
      if (!permissions || !permissions[permission]) {
        return res.status(403).json({ error: `Permission denied: ${permission}` });
      }
      next();
    };
  };

  // GET /api/admin/platform-staff - List all platform staff
  app.get("/api/admin/platform-staff", isAuthenticated, isPlatformStaff, requiresPermission("canViewHealthDashboard"), async (req: Request, res: Response) => {
    try {
      const staff = await storage.getPlatformStaff();
      res.json(staff);
    } catch (error) {
      logger.error("Error fetching platform staff:", error);
      res.status(500).json({ error: "Failed to fetch platform staff" });
    }
  });

  // GET /api/admin/platform-staff/me - Get current staff member info
  app.get("/api/admin/platform-staff/me", isAuthenticated, isPlatformStaff, async (req: Request, res: Response) => {
    try {
      const staffMember = (req as any).platformStaff;
      const permissions = PLATFORM_STAFF_PERMISSIONS[staffMember.role as keyof typeof PLATFORM_STAFF_PERMISSIONS];
      res.json({ ...staffMember, permissions });
    } catch (error) {
      logger.error("Error fetching staff member:", error);
      res.status(500).json({ error: "Failed to fetch staff member" });
    }
  });


  // GET /api/admin/platform-settings - Get platform configuration settings
  app.get("/api/admin/platform-settings", isAuthenticated, isPlatformStaff, async (req: Request, res: Response) => {
    try {
      await ensurePlatformSettings();
      const [row] = await db.select().from(platformSettings).where(eq(platformSettings.id, "global")).limit(1);
      res.json(row);
    } catch (error) {
      logger.error("Error fetching platform settings:", error);
      res.status(500).json({ error: "Failed to fetch platform settings" });
    }
  });

  // PUT /api/admin/platform-settings - Update platform configuration settings
  app.put("/api/admin/platform-settings", isAuthenticated, isPlatformStaff, async (req: Request, res: Response) => {
    try {
      await ensurePlatformSettings();
      const staff = (req as any).platformStaff;
      const allowed = [
        "maintenanceMode", "maintenanceMessage", "apiRateLimit", "sessionTimeout",
        "maxConcurrentUsers", "debugMode", "logLevel", "backupFrequency", "dataRetentionDays",
      ] as const;
      const updates: Record<string, unknown> = { updatedAt: new Date(), updatedBy: staff?.email ?? null };
      for (const key of allowed) {
        if (key in req.body) updates[key] = req.body[key];
      }
      const [updated] = await db.update(platformSettings)
        .set(updates)
        .where(eq(platformSettings.id, "global"))
        .returning();
      await logAuditEvent(req, "platform_settings.updated", "platform_settings", "global", null, { changes: Object.keys(updates).filter(k => k !== "updatedAt" && k !== "updatedBy") });
      res.json({ success: true, settings: updated });
    } catch (error) {
      logger.error("Error updating platform settings:", error);
      res.status(500).json({ error: "Failed to update platform settings" });
    }
  });

  // GET /api/admin/audit-log/recent - Get recent admin audit log entries
  app.get("/api/admin/audit-log/recent", isAuthenticated, isPlatformStaff, async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getRecentAuditLogs(limit);
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  // POST /api/admin/platform-staff - Create new platform staff member
  app.post("/api/admin/platform-staff", isAuthenticated, isPlatformStaff, requiresPermission("canManageStaff"), async (req: Request, res: Response) => {
    try {
      const currentStaff = (req as any).platformStaff;
      const { email, firstName, lastName, role } = req.body;
      
      if (!email || !firstName || !lastName) {
        return res.status(400).json({ error: "Email, first name, and last name are required" });
      }
      
      // Check if email already exists
      const existing = await storage.getPlatformStaffByEmail(email);
      if (existing) {
        return res.status(409).json({ error: "Staff member with this email already exists" });
      }
      
      // Only owner can create other owners
      if (role === "owner" && currentStaff.role !== "owner") {
        return res.status(403).json({ error: "Only owners can create owner accounts" });
      }
      
      const newStaff = await storage.createPlatformStaff({
        email,
        firstName,
        lastName,
        role: role || "readonly",
        isActive: true,
        createdById: currentStaff.id,
      });
      
      emitPlatformEvent(PLATFORM_EVENTS.STAFF_CREATED, "system", { staffId: newStaff.id, username: `${newStaff.firstName} ${newStaff.lastName}`, role: newStaff.role, performedBy: `${currentStaff.firstName} ${currentStaff.lastName}` });

      res.status(201).json(newStaff);
    } catch (error) {
      logger.error("Error creating platform staff:", error);
      res.status(500).json({ error: "Failed to create platform staff" });
    }
  });

  // PATCH /api/admin/platform-staff/:id - Update platform staff member
  app.patch("/api/admin/platform-staff/:id", isAuthenticated, isPlatformStaff, requiresPermission("canManageStaff"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const currentStaff = (req as any).platformStaff;
      const { firstName, lastName, role, isActive } = req.body;
      
      const targetStaff = await storage.getPlatformStaffMember(id);
      if (!targetStaff) {
        return res.status(404).json({ error: "Staff member not found" });
      }
      
      // Cannot modify own owner status or deactivate self
      if (targetStaff.id === currentStaff.id) {
        if (role && role !== currentStaff.role) {
          return res.status(403).json({ error: "Cannot change your own role" });
        }
        if (isActive === false) {
          return res.status(403).json({ error: "Cannot deactivate your own account" });
        }
      }
      
      // Only owner can modify owner accounts or promote to owner
      if ((targetStaff.role === "owner" || role === "owner") && currentStaff.role !== "owner") {
        return res.status(403).json({ error: "Only owners can modify owner accounts" });
      }
      
      const updateData: any = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (role) updateData.role = role;
      if (typeof isActive === "boolean") updateData.isActive = isActive;
      
      const updated = await storage.updatePlatformStaff(id, updateData);

      if (role && role !== targetStaff.role) {
        emitPlatformEvent(PLATFORM_EVENTS.STAFF_ROLE_CHANGED, "system", { staffId: updated.id, username: `${updated.firstName} ${updated.lastName}`, role: updated.role, previousRole: targetStaff.role, performedBy: `${currentStaff.firstName} ${currentStaff.lastName}` });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating platform staff:", error);
      res.status(500).json({ error: "Failed to update platform staff" });
    }
  });

  // DELETE /api/admin/platform-staff/:id - Deactivate platform staff member
  app.delete("/api/admin/platform-staff/:id", isAuthenticated, isPlatformStaff, requiresPermission("canManageStaff"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const currentStaff = (req as any).platformStaff;
      
      if (id === currentStaff.id) {
        return res.status(403).json({ error: "Cannot deactivate your own account" });
      }
      
      const targetStaff = await storage.getPlatformStaffMember(id);
      if (!targetStaff) {
        return res.status(404).json({ error: "Staff member not found" });
      }
      
      // Only owner can deactivate owners
      if (targetStaff.role === "owner" && currentStaff.role !== "owner") {
        return res.status(403).json({ error: "Only owners can deactivate owner accounts" });
      }
      
      const deactivated = await storage.deactivatePlatformStaff(id);

      emitPlatformEvent(PLATFORM_EVENTS.STAFF_DEACTIVATED, "system", { staffId: deactivated.id, username: `${deactivated.firstName} ${deactivated.lastName}`, role: deactivated.role, performedBy: `${currentStaff.firstName} ${currentStaff.lastName}` });
      res.json(deactivated);
    } catch (error) {
      logger.error("Error deactivating platform staff:", error);
      res.status(500).json({ error: "Failed to deactivate platform staff" });
    }
  });

  // POST /api/admin/platform-staff/:id/reactivate - Reactivate platform staff member
  app.post("/api/admin/platform-staff/:id/reactivate", isAuthenticated, isPlatformStaff, requiresPermission("canManageStaff"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const staff = await storage.reactivatePlatformStaff(id);
      if (!staff) {
        return res.status(404).json({ error: "Staff member not found" });
      }
      res.json(staff);
    } catch (error) {
      logger.error("Error reactivating platform staff:", error);
      res.status(500).json({ error: "Failed to reactivate platform staff" });
    }
  });

  // ============================================================================

  // POST /api/admin/file-encryption/rotate/initiate - Initiate key rotation
  app.post("/api/admin/file-encryption/rotate/initiate", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub || 'unknown';
      const { rotationType = 'manual', keyVersion } = req.body;

      if (!['manual', 'scheduled', 'emergency'].includes(rotationType)) {
        return res.status(400).json({ error: "Invalid rotation type. Must be: manual, scheduled, or emergency" });
      }

      await logAuditEvent(req, "INITIATE_KEY_ROTATION", "file_encryption", "rotation", `Initiating ${rotationType} key rotation`);

      const rotationId = await FileEncryptionKeyRotationService.initiateRotation(
        userId,
        rotationType,
        keyVersion
      );

      res.status(201).json({
        success: true,
        data: {
          rotationId,
          message: "Key rotation initiated successfully",
        },
      });
    } catch (error) {
      logger.error("Error initiating key rotation:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to initiate key rotation"
      });
    }
  });

  // POST /api/admin/file-encryption/rotate/:rotationId/execute - Execute pending rotation
  app.post("/api/admin/file-encryption/rotate/:rotationId/execute", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { rotationId } = req.params;

      await logAuditEvent(req, "EXECUTE_KEY_ROTATION", "file_encryption", rotationId, `Executing key rotation ${rotationId}`);

      const result = await FileEncryptionKeyRotationService.executeRotation(rotationId);

      res.json({
        success: result.status === 'completed',
        data: result,
      });
    } catch (error) {
      logger.error("Error executing key rotation:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to execute key rotation"
      });
    }
  });

  // GET /api/admin/file-encryption/rotate/status/:rotationId - Get rotation status
  app.get("/api/admin/file-encryption/rotate/status/:rotationId", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { rotationId } = req.params;

      const progress = await FileEncryptionKeyRotationService.getRotationProgress(rotationId);

      res.json({
        success: true,
        data: progress,
      });
    } catch (error) {
      logger.error("Error fetching rotation status:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch rotation status"
      });
    }
  });

  // GET /api/admin/file-encryption/rotate/history - Get rotation history
  app.get("/api/admin/file-encryption/rotate/history", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;

      const history = await FileEncryptionKeyRotationService.getRotationHistory(limit);

      res.json({
        success: true,
        data: history,
      });
    } catch (error) {
      logger.error("Error fetching rotation history:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch rotation history"
      });
    }
  });

  // GET /api/admin/file-encryption/rotate/stats - Get rotation statistics
  app.get("/api/admin/file-encryption/rotate/stats", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const stats = await FileEncryptionKeyRotationService.getRotationStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error("Error fetching rotation stats:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch rotation statistics"
      });
    }
  });

  // POST /api/admin/file-encryption/rotate/:rotationId/rollback - Rollback rotation
  app.post("/api/admin/file-encryption/rotate/:rotationId/rollback", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const { rotationId } = req.params;

      await logAuditEvent(req, "ROLLBACK_KEY_ROTATION", "file_encryption", rotationId, `Rolling back key rotation ${rotationId}`);

      await FileEncryptionKeyRotationService.rollbackRotation(rotationId);

      res.json({
        success: true,
        message: "Key rotation rolled back successfully",
      });
    } catch (error) {
      logger.error("Error rolling back key rotation:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to rollback key rotation"
      });
    }
  });

  // GET /api/admin/file-encryption/scheduler/status - Get scheduler status
  app.get("/api/admin/file-encryption/scheduler/status", isAuthenticated, requireRole("admin", "halogate_admin"), async (req: Request, res: Response) => {
    try {
      const status = await FileEncryptionKeyRotationService.getSchedulerStatus();
      res.json({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error("Error fetching scheduler status:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch scheduler status"
      });
    }
  });
  // ============================================
  // BACKUP VERIFICATION ROUTES
  // ============================================

  app.get("/api/admin/backup-verification/latest", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { getLatestVerificationResult } = await import("../services/backupVerificationService");
    const result = await getLatestVerificationResult();
    if (!result) {
      return res.json({ data: null, message: "No verification checks have been run yet" });
    }
    res.json({ data: result });
  }));

  app.get("/api/admin/backup-verification/history", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { getVerificationHistory } = await import("../services/backupVerificationService");
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 30));
    const results = await getVerificationHistory(limit);
    res.json({ data: results });
  }));

  app.post("/api/admin/backup-verification/run", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { runBackupVerificationCheck } = await import("../services/backupVerificationService");
    const result = await runBackupVerificationCheck("manual");
    res.json({ data: result });
  }));

  // End of registerAdminRoutes function
}
