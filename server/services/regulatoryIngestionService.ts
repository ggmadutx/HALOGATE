import { db } from "../db";
import { eq, desc, and, sql } from "drizzle-orm";
import { 
  rawRegulatoryIngestion, 
  griotPredictiveAlerts,
  type RawRegulatoryIngestion,
  type InsertRawRegulatoryIngestion,
  type GriotPredictiveAlert,
  type InsertGriotPredictiveAlert,
  orgProfiles 
} from "@shared/schema";
import { analyzeRegulatoryContent } from "./agentLLMService";
import { logger } from "../logger";
import { AuditLogService } from "./auditLogService";

export class RegulatoryIngestionService {
  /**
   * Ingest raw regulatory data from the scraper
   */
  async ingestRawData(data: InsertRawRegulatoryIngestion): Promise<RawRegulatoryIngestion> {
    logger.info(`[RIP] Ingesting raw data from ${data.sourceName}`);
    const [inserted] = await db
      .insert(rawRegulatoryIngestion)
      .values(data)
      .returning();
    
    // Create audit log for ingestion
    await AuditLogService.log({
      userId: 'SYSTEM_SCRAPER',
      action: "REGULATORY_INGESTION",
      resourceType: "regulatory_ingestion",
      resourceId: inserted.id,
      resourceName: inserted.sourceName,
      details: {
        jurisdiction: inserted.jurisdiction,
        isDraft: inserted.isDraft,
        sourceUrl: inserted.sourceUrl
      },
      severity: 'info'
    });

    // Automatically trigger AI analysis
    await this.processWithGriot(inserted.id);
    
    return inserted;
  }

  /**
   * Process an ingested regulation using the Griot AI
   */
  async processWithGriot(id: string): Promise<RawRegulatoryIngestion | null> {
    const [regulation] = await db
      .select()
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.id, id));

    if (!regulation || !regulation.rawContent) return null;

    logger.info(`[RIP] Analyzing regulation ${id} with Griot AI`);
    
    const analysis = await analyzeRegulatoryContent(
      regulation.rawContent,
      regulation.sourceName,
      regulation.isDraft || false
    );

    if (!analysis) {
      logger.error(`[RIP] Griot analysis failed for regulation ${id}`);
      return null;
    }

    // Enhanced Drift Calculation: Blend high-level module drift with granular control impact
    const controlSeveritySum = analysis.control_impacts?.reduce((acc, ci) => acc + ci.severity, 0) || 0;
    const normalizedControlDrift = analysis.control_impacts?.length > 0 
      ? Math.min(Math.round((controlSeveritySum / (analysis.control_impacts.length * 10)) * 100), 100)
      : 0;
    
    const finalDriftScore = Math.round((analysis.drift_score + normalizedControlDrift) / 2);

    const [updated] = await db
      .update(rawRegulatoryIngestion)
      .set({
        griotSummary: {
          ...analysis,
          control_impacts: analysis.control_impacts || []
        },
        processingStatus: "ANALYZED",
        driftForecastScore: finalDriftScore,
        // Estimation: hit 10% of tenants if it's a specific segment, or all if global
        affectedTenantCount: analysis.target_segment.toLowerCase().includes("global") ? 500 : 50, 
      })
      .where(eq(rawRegulatoryIngestion.id, id))
      .returning();

    // If it's a draft, generate predictive alerts
    if (updated.isDraft) {
      await this.generatePredictiveAlerts(updated);
    }

    return updated;
  }

  /**
   * Generate predictive early-warning alerts for customers using Smart Targeting.
   */
  private async generatePredictiveAlerts(regulation: RawRegulatoryIngestion): Promise<void> {
    const summary = regulation.griotSummary as any;
    if (!summary) return;

    logger.info(`[RIP] Generating predictive alerts for regulation ${regulation.id} (Jurisdiction: ${regulation.jurisdiction})`);

    // 1. Identification: Who is affected?
    let targetTenants: string[] = [];
    
    // Global Fallback: If regulation is Global, everyone gets it
    if (regulation.jurisdiction?.toLowerCase() === "global") {
      const allTenants = await db.select({ id: orgProfiles.id }).from(orgProfiles);
      targetTenants = allTenants.map(t => t.id);
      logger.info(`[RIP] Global regulation detected. Targeting all ${targetTenants.length} tenants.`);
    } else {
      // SMART Targeting: Match by jurisdiction array
      // Strict Industry Filtering: Only if summary specifically defines target segments
      const targetedSegments = summary.target_segment?.toLowerCase().split(",").map((s: string) => s.trim()) || [];
      
      const query = db.select({ id: orgProfiles.id, companyType: orgProfiles.companyType })
        .from(orgProfiles)
        .where(
          sql`${regulation.jurisdiction} = ANY(${orgProfiles.jurisdictions})`
        );
        
      const matchedTenants = await query;
      
      // Strict Industry-level filtering (User confirmed: MUST be strictly enforced)
      if (targetedSegments.length > 0 && !targetedSegments.includes("global") && !targetedSegments.includes("general compliance")) {
        targetTenants = matchedTenants
          .filter(t => {
            const tenantType = t.companyType?.toLowerCase() || "";
            return targetedSegments.some((seg: string) => tenantType.includes(seg) || seg.includes(tenantType));
          })
          .map(t => t.id);
        logger.info(`[RIP] Strict industry filtering applied for segments: ${targetedSegments}. Matched ${targetTenants.length}/${matchedTenants.length} regional tenants.`);
      } else {
        targetTenants = matchedTenants.map(t => t.id);
        logger.info(`[RIP] Jurisdiction-level matching: Found ${targetTenants.length} tenants in ${regulation.jurisdiction}.`);
      }
    }

    if (targetTenants.length === 0) {
      logger.warn(`[RIP] No target tenants identified for regulation ${regulation.id}`);
      return;
    }

    // 2. Batch Generation
    const batchAlerts: InsertGriotPredictiveAlert[] = targetTenants.map(tenantId => ({
      regulationId: regulation.id,
      tenantId,
      headline: summary.summary,
      griotAdvice: summary.griot_advice,
      probabilityOfEnactment: summary.probability || 0.5,
      driftScore: summary.drift_score || 0,
      status: "ACTIVE",
    }));

    // In a massive multi-tenant system, we'd use a background queue or batching. 
    // Here we use Drizzle batch insert.
    await db.insert(griotPredictiveAlerts).values(batchAlerts);
    
    // 3. Update the Raw Record with accurate impact counts
    await db.update(rawRegulatoryIngestion)
      .set({ affectedTenantCount: targetTenants.length })
      .where(eq(rawRegulatoryIngestion.id, regulation.id));

    logger.info(`[RIP] Successfully broadcasted predictive alerts to ${targetTenants.length} targeted tenants.`);
  }

  /**
   * Final sovereign approval of a regulation update
   */
  async approveRegulation(id: string, reviewerId: string): Promise<RawRegulatoryIngestion | null> {
    logger.info(`[RIP] Sovereign Approval triggered for regulation ${id} by ${reviewerId}`);
    
    const [updated] = await db
      .update(rawRegulatoryIngestion)
      .set({
        processingStatus: "APPROVED",
        reviewerId,
        approvedAt: new Date(),
      })
      .where(eq(rawRegulatoryIngestion.id, id))
      .returning();

    if (updated) {
      // Create a formal audit log entry for this sovereign approval
      await AuditLogService.log({
        userId: reviewerId,
        action: "REGULATORY_APPROVAL",
        resourceType: "regulatory_ingestion",
        resourceId: updated.id,
        resourceName: updated.sourceName,
        details: {
          jurisdiction: updated.jurisdiction,
          approvedAt: updated.approvedAt,
          driftScore: updated.driftForecastScore
        },
        severity: 'info'
      });
    }

    // After approval, marks alerts as ENACTED if they exist
    await db
      .update(griotPredictiveAlerts)
      .set({ status: "ENACTED" })
      .where(eq(griotPredictiveAlerts.regulationId, id));

    // Maturity Level 5: Broadcast to Global Sovereignty Mesh
    try {
      const { distributedMeshService } = await import("./distributedMeshService");
      await distributedMeshService.broadcastDriftSignal({
        jurisdiction: updated.jurisdiction || "Global",
        category: (updated.griotSummary as any)?.target_segment || "General Compliance",
        driftScore: updated.driftForecastScore || 0,
        summary: (updated.griotSummary as any)?.summary || "Regulatory update approved.",
        rawEvidence: updated.griotSummary
      });
    } catch (err) {
      logger.error("[RIP] Failed to broadcast to sovereignty mesh", err);
    }

    return updated;
  }

  /**
   * Get all approved regulations for the audit history tab
   */
  async getApprovedHistory(): Promise<RawRegulatoryIngestion[]> {
    return db
      .select()
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.processingStatus, "APPROVED"))
      .orderBy(desc(rawRegulatoryIngestion.approvedAt))
      .limit(50);
  }

  /**
   * Get all pending regulations for the admin dashboard
   */
  async getPendingRegulations(): Promise<RawRegulatoryIngestion[]> {
    return db
      .select()
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.processingStatus, "ANALYZED"))
      .orderBy(desc(rawRegulatoryIngestion.ingestedAt));
  }

  /**
   * Get all active predictive alerts for a specific tenant or global
   */
  async getActiveAlerts(tenantId?: string): Promise<GriotPredictiveAlert[]> {
    return db
      .select()
      .from(griotPredictiveAlerts)
      .where(
        and(
          eq(griotPredictiveAlerts.status, "ACTIVE"),
          tenantId ? eq(griotPredictiveAlerts.tenantId, tenantId) : sql`${griotPredictiveAlerts.tenantId} IS NULL`
        )
      )
      .orderBy(desc(griotPredictiveAlerts.createdAt));
  }
  /**
   * Get platform-wide regulatory drift analysis (Sovereignty Oversight)
   */
  async getGlobalDriftAnalysis(): Promise<{
    jurisdictionDrift: Array<{ jurisdiction: string; averageDrift: number; count: number }>;
    systemicRisks: Array<{ controlId: string; intensity: number }>;
    totalAffectedTenants: number;
    activeAlerts: number;
  }> {
    logger.info("[RIP] Generating platform-wide regulatory drift analysis");

    // 1. Aggregated Drift per Jurisdiction
    const jurisdictionStats = await db
      .select({
        jurisdiction: rawRegulatoryIngestion.jurisdiction,
        averageDrift: sql<number>`AVG(${rawRegulatoryIngestion.driftForecastScore})`,
        count: sql<number>`COUNT(*)`,
      })
      .from(rawRegulatoryIngestion)
      .where(sql`${rawRegulatoryIngestion.processingStatus} IN ('ANALYZED', 'APPROVED')`)
      .groupBy(rawRegulatoryIngestion.jurisdiction);

    // 2. Identify Systemic Risks (Top Impacted Controls across the mesh)
    // We parse the griot_summary jsonb to extract control_impacts
    const recentRegulations = await db
      .select({ griotSummary: rawRegulatoryIngestion.griotSummary })
      .from(rawRegulatoryIngestion)
      .where(sql`${rawRegulatoryIngestion.processingStatus} = 'APPROVED'`)
      .orderBy(desc(rawRegulatoryIngestion.approvedAt))
      .limit(20);

    const controlImpactMap = new Map<string, number>();
    recentRegulations.forEach(reg => {
      const summary = reg.griotSummary as any;
      if (summary?.control_impacts && Array.isArray(summary.control_impacts)) {
        summary.control_impacts.forEach((impact: any) => {
          const current = controlImpactMap.get(impact.control_id) || 0;
          controlImpactMap.set(impact.control_id, current + (impact.severity || 1));
        });
      }
    });

    const systemicRisks = Array.from(controlImpactMap.entries())
      .map(([controlId, intensity]) => ({ controlId, intensity }))
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 5);

    // 3. Totals
    const [counts] = await db
      .select({
        totalAffected: sql<number>`SUM(${rawRegulatoryIngestion.affectedTenantCount})`,
      })
      .from(rawRegulatoryIngestion);

    const [alerts] = await db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(griotPredictiveAlerts)
      .where(eq(griotPredictiveAlerts.status, "ACTIVE"));

    return {
      jurisdictionDrift: jurisdictionStats.map(s => ({
        jurisdiction: s.jurisdiction || "Global",
        averageDrift: Math.round(s.averageDrift || 0),
        count: Number(s.count),
      })),
      systemicRisks,
      totalAffectedTenants: Number(counts?.totalAffected || 0),
      activeAlerts: Number(alerts?.count || 0),
    };
  }
}

export const regulatoryIngestionService = new RegulatoryIngestionService();
