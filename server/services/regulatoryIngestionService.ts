import { createHash } from "crypto";
import { db } from "../db";
import { eq, desc, and, sql } from "drizzle-orm";
import {
  rawRegulatoryIngestion,
  griotPredictiveAlerts,
  type RawRegulatoryIngestion,
  type InsertRawRegulatoryIngestion,
  type GriotPredictiveAlert,
  type InsertGriotPredictiveAlert,
  orgProfiles,
} from "@shared/schema";
import { analyzeRegulatoryContent } from "./agentLLMService";
import { logger } from "../logger";
import { AuditLogService } from "./auditLogService";

const ALERT_INSERT_CHUNK = 500;
const TENANT_QUERY_PAGE = 1000;
const MAX_LIST_LIMIT = 200;
const DEFAULT_LIST_LIMIT = 50;

function clampLimit(limit?: number, fallback = DEFAULT_LIST_LIMIT): number {
  if (!Number.isFinite(limit as number) || (limit as number) <= 0) return fallback;
  return Math.min(Math.floor(limit as number), MAX_LIST_LIMIT);
}

function clampOffset(offset?: number): number {
  if (!Number.isFinite(offset as number) || (offset as number) < 0) return 0;
  return Math.floor(offset as number);
}

function hashContent(s?: string | null): string {
  return createHash("sha256")
    .update(s ?? "")
    .digest("hex");
}

/**
 * Derive a stable signed 64-bit integer from a sourceUrl for use as a Postgres
 * advisory lock key. We take the first 8 bytes of sha256, mask the high bit so
 * it fits the signed bigint range pg_advisory_xact_lock expects.
 */
function sourceUrlLockKey(sourceUrl: string): bigint {
  const buf = createHash("sha256").update(sourceUrl).digest();
  // Mask off the sign bit to stay in the positive int64 range.
  const masked = buf[0] & 0x7f;
  return (
    (BigInt(masked) << 56n) |
    (BigInt(buf[1]) << 48n) |
    (BigInt(buf[2]) << 40n) |
    (BigInt(buf[3]) << 32n) |
    (BigInt(buf[4]) << 24n) |
    (BigInt(buf[5]) << 16n) |
    (BigInt(buf[6]) << 8n) |
    BigInt(buf[7])
  );
}

function parseTargetSegments(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((v) => String(v).trim().toLowerCase())
      .filter((v) => v.length > 0);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);
  }
  return [];
}

export class RegulatoryIngestionService {
  /** Per-id single-flight lock so concurrent analysis triggers collapse to one run. */
  private analysisInFlight = new Map<string, Promise<RawRegulatoryIngestion | null>>();

  /**
   * Ingest raw regulatory data from the scraper.
   *
   * Hot-path contract:
   *  - Idempotent on (sourceUrl, sha256(rawContent)). A duplicate POST returns the
   *    existing row without re-running the LLM or fanning out predictive alerts.
   *  - The LLM analysis (`processWithGriot`) is dispatched asynchronously via
   *    setImmediate so the HTTP request returns as soon as the row is persisted.
   */
  async ingestRawData(data: InsertRawRegulatoryIngestion): Promise<RawRegulatoryIngestion> {
    const contentHash = hashContent(data.rawContent);

    // Atomic idempotency on (sourceUrl). Wrap the read-then-write in a
    // transaction guarded by a Postgres advisory lock keyed on a 63-bit
    // hash of sourceUrl. Concurrent ingests for the same URL serialize
    // here, so we never double-insert or double-fan-out.
    if (data.sourceUrl) {
      const lockKey = sourceUrlLockKey(data.sourceUrl);

      return await db.transaction(async (tx) => {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockKey})`);

        const [existing] = await tx
          .select()
          .from(rawRegulatoryIngestion)
          .where(eq(rawRegulatoryIngestion.sourceUrl, data.sourceUrl as string))
          .limit(1);

        if (existing) {
          const existingHash = hashContent(existing.rawContent);
          if (existingHash === contentHash) {
            logger.debug(
              `[RIP] Duplicate ingestion for ${data.sourceName} (${data.sourceUrl}); returning existing record ${existing.id}`,
            );
            return existing;
          }
          // Same URL, new content — update raw + reset to PENDING so it gets re-analyzed.
          const [updated] = await tx
            .update(rawRegulatoryIngestion)
            .set({
              rawContent: data.rawContent,
              jurisdiction: data.jurisdiction ?? existing.jurisdiction,
              isDraft: data.isDraft ?? existing.isDraft,
              sourceName: data.sourceName ?? existing.sourceName,
              processingStatus: "PENDING",
              griotSummary: null,
              driftForecastScore: 0,
              affectedTenantCount: 0,
            })
            .where(eq(rawRegulatoryIngestion.id, existing.id))
            .returning();

          logger.info(
            `[RIP] Re-ingested ${data.sourceName} (content changed); scheduled re-analysis for ${updated.id}`,
          );
          // Defer the analysis dispatch until after the transaction commits.
          process.nextTick(() => this.scheduleAnalysis(updated.id));
          return updated;
        }

        const [inserted] = await tx
          .insert(rawRegulatoryIngestion)
          .values({
            ...data,
            affectedTenantCount: 0,
          })
          .returning();

        logger.info(`[RIP] Ingested ${data.sourceName} as ${inserted.id}`);

        void AuditLogService.log({
          userId: "SYSTEM_SCRAPER",
          action: "REGULATORY_INGESTION",
          resourceType: "regulatory_ingestion",
          resourceId: inserted.id,
          resourceName: inserted.sourceName,
          details: {
            jurisdiction: inserted.jurisdiction,
            isDraft: inserted.isDraft,
            sourceUrl: inserted.sourceUrl,
          },
          severity: "info",
        }).catch((err) => logger.error(`[RIP] Audit log failed for ${inserted.id}:`, err));

        process.nextTick(() => this.scheduleAnalysis(inserted.id));
        return inserted;
      });
    }

    // Fallback path for ingest payloads without a sourceUrl — no idempotency key.
    const [inserted] = await db
      .insert(rawRegulatoryIngestion)
      .values({
        ...data,
        // Don't ship a fabricated impact estimate; real count is set after fan-out.
        affectedTenantCount: 0,
      })
      .returning();

    logger.info(`[RIP] Ingested ${data.sourceName} as ${inserted.id}`);

    // Audit log fire-and-forget so we don't block the caller on it; failures are
    // surfaced explicitly in the audit log service.
    void AuditLogService.log({
      userId: "SYSTEM_SCRAPER",
      action: "REGULATORY_INGESTION",
      resourceType: "regulatory_ingestion",
      resourceId: inserted.id,
      resourceName: inserted.sourceName,
      details: {
        jurisdiction: inserted.jurisdiction,
        isDraft: inserted.isDraft,
        sourceUrl: inserted.sourceUrl,
      },
      severity: "info",
    }).catch((err) => logger.error(`[RIP] Audit log failed for ${inserted.id}:`, err));

    // Off the request critical path. The LLM call can take many seconds.
    this.scheduleAnalysis(inserted.id);

    return inserted;
  }

  /**
   * Schedule async analysis. Uses setImmediate so the caller (HTTP request) is
   * not blocked on the LLM call.
   */
  private scheduleAnalysis(id: string): void {
    setImmediate(() => {
      this.processWithGriot(id).catch((err) => {
        logger.error(`[RIP] Background analysis crashed for ${id}:`, err);
      });
    });
  }

  /**
   * Process an ingested regulation using the Griot AI.
   * Single-flight per id: concurrent triggers share the same in-flight promise.
   */
  async processWithGriot(id: string): Promise<RawRegulatoryIngestion | null> {
    const existing = this.analysisInFlight.get(id);
    if (existing) {
      logger.debug(`[RIP] Coalescing concurrent analysis trigger for ${id}`);
      return existing;
    }

    const run = (async () => {
      try {
        return await this.runAnalysis(id);
      } finally {
        this.analysisInFlight.delete(id);
      }
    })();

    this.analysisInFlight.set(id, run);
    return run;
  }

  private async runAnalysis(id: string): Promise<RawRegulatoryIngestion | null> {
    const [regulation] = await db
      .select()
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.id, id));

    if (!regulation || !regulation.rawContent) return null;

    logger.info(`[RIP] Analyzing regulation ${id} with Griot AI`);

    const analysis = await analyzeRegulatoryContent(
      regulation.rawContent,
      regulation.sourceName,
      regulation.isDraft || false,
    );

    if (!analysis) {
      // analyzeRegulatoryContent returns null on rate-limit, missing provider,
      // or production refusal of synthetic data. Leave row as PENDING so an
      // operator (or scheduled retry) can re-trigger; surface clearly.
      logger.error(
        `[RIP] Griot analysis returned no result for regulation ${id}; row left as PENDING for retry`,
      );
      return null;
    }

    // Enhanced Drift Calculation: Blend module-level drift with control impact intensity.
    const controlImpacts = Array.isArray(analysis.control_impacts) ? analysis.control_impacts : [];
    const controlSeveritySum = controlImpacts.reduce(
      (acc, ci) => acc + (Number(ci.severity) || 0),
      0,
    );
    const normalizedControlDrift =
      controlImpacts.length > 0
        ? Math.min(Math.round((controlSeveritySum / (controlImpacts.length * 10)) * 100), 100)
        : 0;

    const finalDriftScore = Math.round(
      ((Number(analysis.drift_score) || 0) + normalizedControlDrift) / 2,
    );

    const [updated] = await db
      .update(rawRegulatoryIngestion)
      .set({
        griotSummary: {
          ...analysis,
          control_impacts: controlImpacts,
        },
        processingStatus: "ANALYZED",
        driftForecastScore: finalDriftScore,
      })
      .where(eq(rawRegulatoryIngestion.id, id))
      .returning();

    if (!updated) return null;

    if (updated.isDraft) {
      try {
        await this.generatePredictiveAlerts(updated);
      } catch (err) {
        logger.error(`[RIP] Predictive alert generation failed for ${id}:`, err);
      }
    }

    return updated;
  }

  /**
   * Generate predictive early-warning alerts for customers using Smart Targeting.
   * Tenant fan-out is paginated and alert insert is chunked to keep memory and
   * a single statement parameter count bounded.
   */
  private async generatePredictiveAlerts(regulation: RawRegulatoryIngestion): Promise<void> {
    const summary = regulation.griotSummary as Record<string, any> | null;
    if (!summary) return;

    logger.debug(
      `[RIP] Generating predictive alerts for ${regulation.id} (jurisdiction=${regulation.jurisdiction})`,
    );

    const targetTenants = await this.resolveTargetTenants(regulation, summary);

    // Reconcile any prior ACTIVE alerts for this regulation before fan-out.
    // On re-analysis (sourceUrl re-ingest with new content, or manual
    // re-analyze) this prevents tenants accumulating duplicate ACTIVE alerts
    // for the same regulation. ENACTED/DISMISSED rows are preserved as audit.
    await db
      .delete(griotPredictiveAlerts)
      .where(
        and(
          eq(griotPredictiveAlerts.regulationId, regulation.id),
          eq(griotPredictiveAlerts.status, "ACTIVE"),
        ),
      );

    if (targetTenants.length === 0) {
      logger.warn(`[RIP] No target tenants identified for regulation ${regulation.id}`);
      // Reflect actual reach; don't leave a stale impact count behind.
      await db
        .update(rawRegulatoryIngestion)
        .set({ affectedTenantCount: 0 })
        .where(eq(rawRegulatoryIngestion.id, regulation.id));
      return;
    }

    const baseAlert = {
      regulationId: regulation.id,
      headline: String(summary.summary ?? "Regulatory update"),
      griotAdvice: String(summary.griot_advice ?? ""),
      probabilityOfEnactment: Number(summary.probability) || 0.5,
      driftScore: Number(summary.drift_score) || 0,
      status: "ACTIVE" as const,
    };

    // Chunked insert keeps each statement well under Postgres' 65k bind-param ceiling
    // (7 cols * 500 rows = 3500 params/statement) and bounds memory.
    let inserted = 0;
    for (let i = 0; i < targetTenants.length; i += ALERT_INSERT_CHUNK) {
      const chunk = targetTenants.slice(i, i + ALERT_INSERT_CHUNK);
      const rows: InsertGriotPredictiveAlert[] = chunk.map((tenantId) => ({
        ...baseAlert,
        tenantId,
      }));
      await db.insert(griotPredictiveAlerts).values(rows);
      inserted += rows.length;
    }

    await db
      .update(rawRegulatoryIngestion)
      .set({ affectedTenantCount: targetTenants.length })
      .where(eq(rawRegulatoryIngestion.id, regulation.id));

    logger.info(
      `[RIP] Broadcasted predictive alerts for ${regulation.id} to ${inserted} tenants`,
    );
  }

  /**
   * Resolve the set of tenants that should receive a predictive alert. Pulls
   * tenants in pages of 1000 to keep memory bounded for very large meshes.
   */
  private async resolveTargetTenants(
    regulation: RawRegulatoryIngestion,
    summary: Record<string, any>,
  ): Promise<string[]> {
    const isGlobal = regulation.jurisdiction?.toLowerCase() === "global";
    const targetSegments = parseTargetSegments(summary.target_segment);
    const strictIndustryFilter =
      targetSegments.length > 0 &&
      !targetSegments.includes("global") &&
      !targetSegments.includes("general compliance");

    const collected: string[] = [];
    let offset = 0;

    while (true) {
      const page = isGlobal
        ? await db
            .select({ id: orgProfiles.id, companyType: orgProfiles.companyType })
            .from(orgProfiles)
            .limit(TENANT_QUERY_PAGE)
            .offset(offset)
        : await db
            .select({ id: orgProfiles.id, companyType: orgProfiles.companyType })
            .from(orgProfiles)
            .where(sql`${regulation.jurisdiction} = ANY(${orgProfiles.jurisdictions})`)
            .limit(TENANT_QUERY_PAGE)
            .offset(offset);

      if (page.length === 0) break;

      for (const t of page) {
        if (!strictIndustryFilter) {
          collected.push(t.id);
          continue;
        }
        const tenantType = (t.companyType ?? "").toLowerCase();
        if (
          tenantType &&
          targetSegments.some((seg) => tenantType.includes(seg) || seg.includes(tenantType))
        ) {
          collected.push(t.id);
        }
      }

      if (page.length < TENANT_QUERY_PAGE) break;
      offset += TENANT_QUERY_PAGE;
    }

    return collected;
  }

  /**
   * Final sovereign approval of a regulation update.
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

    if (!updated) return null;

    // Formal audit log (await — approval flow is low-frequency; we want strong consistency).
    await AuditLogService.log({
      userId: reviewerId,
      action: "REGULATORY_APPROVAL",
      resourceType: "regulatory_ingestion",
      resourceId: updated.id,
      resourceName: updated.sourceName,
      details: {
        jurisdiction: updated.jurisdiction,
        approvedAt: updated.approvedAt,
        driftScore: updated.driftForecastScore,
      },
      severity: "info",
    }).catch((err) => logger.error(`[RIP] Approval audit log failed for ${id}:`, err));

    // Mark predictive alerts for this regulation as ENACTED. Constrain to ACTIVE
    // so we don't trample DISMISSED rows back to ENACTED.
    await db
      .update(griotPredictiveAlerts)
      .set({ status: "ENACTED" })
      .where(
        and(
          eq(griotPredictiveAlerts.regulationId, id),
          eq(griotPredictiveAlerts.status, "ACTIVE"),
        ),
      );

    // Mesh broadcast — non-fatal. Mesh availability shouldn't block approval.
    try {
      const { distributedMeshService } = await import("./distributedMeshService");
      await distributedMeshService.broadcastDriftSignal({
        jurisdiction: updated.jurisdiction || "Global",
        category: (updated.griotSummary as any)?.target_segment || "General Compliance",
        driftScore: updated.driftForecastScore || 0,
        summary: (updated.griotSummary as any)?.summary || "Regulatory update approved.",
        rawEvidence: updated.griotSummary,
      });
    } catch (err) {
      logger.error("[RIP] Failed to broadcast to sovereignty mesh", err);
    }

    return updated;
  }

  /**
   * Lightweight existence check used by routes to distinguish "not found" from
   * "Griot returned no analysis". Avoids selecting full row.
   */
  async regulationExists(id: string): Promise<boolean> {
    const [row] = await db
      .select({ id: rawRegulatoryIngestion.id })
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.id, id))
      .limit(1);
    return Boolean(row);
  }

  /**
   * Get all approved regulations for the audit history tab.
   */
  async getApprovedHistory(opts: { limit?: number; offset?: number } = {}): Promise<RawRegulatoryIngestion[]> {
    return db
      .select()
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.processingStatus, "APPROVED"))
      .orderBy(desc(rawRegulatoryIngestion.approvedAt))
      .limit(clampLimit(opts.limit))
      .offset(clampOffset(opts.offset));
  }

  /**
   * Get all pending regulations for the admin dashboard.
   */
  async getPendingRegulations(opts: { limit?: number; offset?: number } = {}): Promise<RawRegulatoryIngestion[]> {
    return db
      .select()
      .from(rawRegulatoryIngestion)
      .where(eq(rawRegulatoryIngestion.processingStatus, "ANALYZED"))
      .orderBy(desc(rawRegulatoryIngestion.ingestedAt))
      .limit(clampLimit(opts.limit))
      .offset(clampOffset(opts.offset));
  }

  /**
   * Get all active predictive alerts for a specific tenant or global.
   */
  async getActiveAlerts(
    tenantId?: string,
    opts: { limit?: number; offset?: number } = {},
  ): Promise<GriotPredictiveAlert[]> {
    return db
      .select()
      .from(griotPredictiveAlerts)
      .where(
        and(
          eq(griotPredictiveAlerts.status, "ACTIVE"),
          tenantId
            ? eq(griotPredictiveAlerts.tenantId, tenantId)
            : sql`${griotPredictiveAlerts.tenantId} IS NULL`,
        ),
      )
      .orderBy(desc(griotPredictiveAlerts.createdAt))
      .limit(clampLimit(opts.limit))
      .offset(clampOffset(opts.offset));
  }

  /**
   * Get platform-wide regulatory drift analysis (Sovereignty Oversight).
   */
  async getGlobalDriftAnalysis(): Promise<{
    jurisdictionDrift: Array<{ jurisdiction: string; averageDrift: number; count: number }>;
    systemicRisks: Array<{ controlId: string; intensity: number }>;
    totalAffectedTenants: number;
    activeAlerts: number;
  }> {
    logger.debug("[RIP] Generating platform-wide regulatory drift analysis");

    // 1. Aggregated drift per jurisdiction (live regulations only).
    const jurisdictionStats = await db
      .select({
        jurisdiction: rawRegulatoryIngestion.jurisdiction,
        averageDrift: sql<number>`AVG(${rawRegulatoryIngestion.driftForecastScore})`,
        count: sql<number>`COUNT(*)`,
      })
      .from(rawRegulatoryIngestion)
      .where(sql`${rawRegulatoryIngestion.processingStatus} IN ('ANALYZED', 'APPROVED')`)
      .groupBy(rawRegulatoryIngestion.jurisdiction);

    // 2. Systemic risks: top impacted controls across the most recent approvals.
    const recentRegulations = await db
      .select({ griotSummary: rawRegulatoryIngestion.griotSummary })
      .from(rawRegulatoryIngestion)
      .where(sql`${rawRegulatoryIngestion.processingStatus} = 'APPROVED'`)
      .orderBy(desc(rawRegulatoryIngestion.approvedAt))
      .limit(20);

    const controlImpactMap = new Map<string, number>();
    for (const reg of recentRegulations) {
      const summary = reg.griotSummary as any;
      const impacts = summary?.control_impacts;
      if (Array.isArray(impacts)) {
        for (const impact of impacts) {
          if (!impact?.control_id) continue;
          const current = controlImpactMap.get(impact.control_id) || 0;
          controlImpactMap.set(impact.control_id, current + (Number(impact.severity) || 1));
        }
      }
    }

    const systemicRisks = Array.from(controlImpactMap.entries())
      .map(([controlId, intensity]) => ({ controlId, intensity }))
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 5);

    // 3. Totals — scope to live regulations so dismissed/pending don't skew impact.
    const [counts] = await db
      .select({
        totalAffected: sql<number>`COALESCE(SUM(${rawRegulatoryIngestion.affectedTenantCount}), 0)`,
      })
      .from(rawRegulatoryIngestion)
      .where(sql`${rawRegulatoryIngestion.processingStatus} IN ('ANALYZED', 'APPROVED')`);

    const [alerts] = await db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(griotPredictiveAlerts)
      .where(eq(griotPredictiveAlerts.status, "ACTIVE"));

    return {
      jurisdictionDrift: jurisdictionStats.map((s) => ({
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
