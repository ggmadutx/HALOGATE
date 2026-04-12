import { db } from "../db";
import { eq, desc, and, sql } from "drizzle-orm";
import { 
  rawRegulatoryIngestion, 
  griotPredictiveAlerts,
  type RawRegulatoryIngestion,
  type InsertRawRegulatoryIngestion,
  type GriotPredictiveAlert,
  type InsertGriotPredictiveAlert 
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

    const [updated] = await db
      .update(rawRegulatoryIngestion)
      .set({
        griotSummary: analysis,
        processingStatus: "ANALYZED",
        driftForecastScore: analysis.drift_score,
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
   * Generate predictive early-warning alerts for customers
   */
  private async generatePredictiveAlerts(regulation: RawRegulatoryIngestion): Promise<void> {
    const summary = regulation.griotSummary as any;
    if (!summary) return;

    logger.info(`[RIP] Generating predictive alerts for regulation ${regulation.id}`);

    // Create a global alert for now (tenantId is null)
    // In a multi-tenant production system, we would loop through affected tenants
    const alertData: InsertGriotPredictiveAlert = {
      regulationId: regulation.id,
      tenantId: null, // Global early warning
      headline: summary.summary,
      griotAdvice: summary.griot_advice,
      probabilityOfEnactment: summary.probability || 0.5,
      driftScore: summary.drift_score || 0,
      status: "ACTIVE",
    };

    await db.insert(griotPredictiveAlerts).values(alertData);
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
}

export const regulatoryIngestionService = new RegulatoryIngestionService();
