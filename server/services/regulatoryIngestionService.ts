import { createHash } from "crypto";
import { withPlatformContext } from "../db";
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

function sourceUrlLockKey(sourceUrl: string): bigint {
  const buf = createHash("sha256").update(sourceUrl).digest();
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
    return value.map((v) => String(v).trim().toLowerCase()).filter((v) => v.length > 0);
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
  private analysisInFlight = new Map<string, Promise<RawRegulatoryIngestion | null>>();

  async ingestRawData(data: InsertRawRegulatoryIngestion): Promise<RawRegulatoryIngestion> {
    const contentHash = hashContent(data.rawContent);

    return await withPlatformContext(async (tx) => {
      if (data.sourceUrl) {
        const lockKey = sourceUrlLockKey(data.sourceUrl);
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
              `[RIP] Duplicate ingestion for ${data.sourceName}; returning existing record ${existing.id}`,
            );
            return existing;
          }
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

          logger.info(`[RIP] Re-ingested ${data.sourceName}; scheduled re-analysis for ${updated.id}`);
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

  private scheduleAnalysis(id: string): void {
    setImmediate(() => {
      this.processWithGriot(id).catch((err) => {
        logger.error(`[RIP] Background analysis crashed for ${id}:`, err);
      });
    });
  }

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
    return await withPlatformContext(async (tx) => {
      const [regulation] = await tx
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
        logger.error(
          `[RIP] Griot analysis returned no result for regulation ${id}; row left as PENDING`,
        );
        return null;
      }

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

      const [updated] = await tx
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
    });
  }

  private async generatePredictiveAlerts(regulation: RawRegulatoryIngestion): Promise<void> {
    const summary = regulation.griotSummary as Record<string, any> | null;
    if (!summary) return;

    return await withPlatformContext(async (tx) => {
      logger.debug(
        `[RIP] Generating predictive alerts for ${regulation.id} (jurisdiction=${regulation.jurisdiction})`,
      );

      const targetTenants = await this.resolveTargetTenants(regulation, summary);

      await tx
        .delete(griotPredictiveAlerts)
        .where(
          and(
            eq(griotPredictiveAlerts.regulationId, regulation.id),
            eq(griotPredictiveAlerts.status, "ACTIVE"),
          ),
        );

      if (targetTenants.length === 0) {
        logger.warn(`[RIP] No target tenants identified for regulation ${regulation.id}`);
        await tx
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

      let inserted = 0;
      for (let i = 0; i < targetTenants.length; i += ALERT_INSERT_CHUNK) {
        const chunk = targetTenants.slice(i, i + ALERT_INSERT_CHUNK);
        const rows: InsertGriotPredictiveAlert[] = chunk.map((orgProfileId) => ({
          ...baseAlert,
          orgProfileId, // Rule 6 Compliance
        }));
        await tx.insert(griotPredictiveAlerts).values(rows);
        inserted += rows.length;
      }

      await tx
        .update(rawRegulatoryIngestion)
        .set({ affectedTenantCount: targetTenants.length })
        .where(eq(rawRegulatoryIngestion.id, regulation.id));

      logger.info(`[RIP] Broadcasted predictive alerts for ${regulation.id} to ${inserted} tenants`);
    });
  }

  private async resolveTargetTenants(
    regulation: RawRegulatoryIngestion,
    summary: Record<string, any>,
  ): Promise<string[]> {
    return await withPlatformContext(async (tx) => {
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
          ? await tx
              .select({ id: orgProfiles.id, companyType: orgProfiles.companyType })
              .from(orgProfiles)
              .limit(TENANT_QUERY_PAGE)
              .offset(offset)
          : await tx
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
    });
  }

  async approveRegulation(id: string, reviewerId: string): Promise<RawRegulatoryIngestion | null> {
    return await withPlatformContext(async (tx) => {
      logger.info(`[RIP] Sovereign Approval triggered for regulation ${id} by ${reviewerId}`);

      const [updated] = await tx
        .update(rawRegulatoryIngestion)
        .set({
          processingStatus: "APPROVED",
          reviewerId,
          approvedAt: new Date(),
        })
        .where(eq(rawRegulatoryIngestion.id, id))
        .returning();

      if (!updated) return null;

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

      await tx
        .update(griotPredictiveAlerts)
        .set({ status: "ENACTED" })
        .where(
          and(eq(griotPredictiveAlerts.regulationId, id), eq(griotPredictiveAlerts.status, "ACTIVE")),
        );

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
    });
  }

  async regulationExists(id: string): Promise<boolean> {
    return await withPlatformContext(async (tx) => {
      const [row] = await tx
        .select({ id: rawRegulatoryIngestion.id })
        .from(rawRegulatoryIngestion)
        .where(eq(rawRegulatoryIngestion.id, id))
        .limit(1);
      return Boolean(row);
    });
  }

  async getApprovedHistory(
    opts: { limit?: number; offset?: number } = {},
  ): Promise<RawRegulatoryIngestion[]> {
    return await withPlatformContext(async (tx) => {
      return tx
        .select()
        .from(rawRegulatoryIngestion)
        .where(eq(rawRegulatoryIngestion.processingStatus, "APPROVED"))
        .orderBy(desc(rawRegulatoryIngestion.approvedAt))
        .limit(clampLimit(opts.limit))
        .offset(clampOffset(opts.offset));
    });
  }

  async getPendingRegulations(
    opts: { limit?: number; offset?: number } = {},
  ): Promise<RawRegulatoryIngestion[]> {
    return await withPlatformContext(async (tx) => {
      return tx
        .select()
        .from(rawRegulatoryIngestion)
        .where(eq(rawRegulatoryIngestion.processingStatus, "ANALYZED"))
        .orderBy(desc(rawRegulatoryIngestion.ingestedAt))
        .limit(clampLimit(opts.limit))
        .offset(clampOffset(opts.offset));
    });
  }

  async getActiveAlerts(
    orgProfileId?: string,
    opts: { limit?: number; offset?: number } = {},
  ): Promise<GriotPredictiveAlert[]> {
    return await withPlatformContext(async (tx) => {
      return tx
        .select()
        .from(griotPredictiveAlerts)
        .where(
          and(
            eq(griotPredictiveAlerts.status, "ACTIVE"),
            orgProfileId
              ? eq(griotPredictiveAlerts.orgProfileId, orgProfileId)
              : sql`${griotPredictiveAlerts.orgProfileId} IS NULL`,
          ),
        )
        .orderBy(desc(griotPredictiveAlerts.createdAt))
        .limit(clampLimit(opts.limit))
        .offset(clampOffset(opts.offset));
    });
  }

  async getGlobalDriftAnalysis(): Promise<{
    jurisdictionDrift: Array<{ jurisdiction: string; averageDrift: number; count: number }>;
    systemicRisks: Array<{ controlId: string; intensity: number }>;
    totalAffectedTenants: number;
    activeAlerts: number;
  }> {
    return await withPlatformContext(async (tx) => {
      logger.debug("[RIP] Generating platform-wide regulatory drift analysis");

      const jurisdictionStats = await tx
        .select({
          jurisdiction: rawRegulatoryIngestion.jurisdiction,
          averageDrift: sql<number>`AVG(${rawRegulatoryIngestion.driftForecastScore})`,
          count: sql<number>`COUNT(*)`,
        })
        .from(rawRegulatoryIngestion)
        .where(sql`${rawRegulatoryIngestion.processingStatus} IN ('ANALYZED', 'APPROVED')`)
        .groupBy(rawRegulatoryIngestion.jurisdiction);

      const recentRegulations = await tx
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

      const [counts] = await tx
        .select({
          totalAffected: sql<number>`COALESCE(SUM(${rawRegulatoryIngestion.affectedTenantCount}), 0)`,
        })
        .from(rawRegulatoryIngestion)
        .where(sql`${rawRegulatoryIngestion.processingStatus} IN ('ANALYZED', 'APPROVED')`);

      const [alerts] = await tx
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
    });
  }
}

export const regulatoryIngestionService = new RegulatoryIngestionService();
