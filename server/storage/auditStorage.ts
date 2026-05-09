import { db, withTenantRLS, withPlatformContext } from "../db";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { logger } from "../logger";
import {
  auditFindings,
  auditLogs,
  benchmarkScores,
  dsarSlaConfig,
  industryBenchmarks,
  kpiMetrics,
  maturityAssessments,
  maturityQuestions,
  maturityResponses,
  piaTemplates,
  type AuditFinding,
  type AuditLog,
  type BenchmarkScore,
  type DsarSlaConfig,
  type IndustryBenchmark,
  type InsertAuditFinding,
  type InsertAuditLog,
  type InsertBenchmarkScore,
  type InsertDsarSlaConfig,
  type InsertIndustryBenchmark,
  type InsertKpiMetric,
  type InsertMaturityAssessment,
  type InsertMaturityQuestion,
  type InsertMaturityResponse,
  type InsertPiaTemplate,
  type KpiMetric,
  type MaturityAssessment,
  type MaturityQuestion,
  type MaturityResponse,
  type PiaTemplate,
} from "@shared/schema";

export async function getAuditLogs(orgProfileId?: string, limit = 50): Promise<AuditLog[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(auditLogs)
          .where(eq(auditLogs.orgProfileId, parseInt(orgProfileId)))
          .orderBy(desc(auditLogs.createdAt))
          .limit(limit);
      }

      // Platform admin: no filter
      logger.debug('[Security] getAuditLogs() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(auditLogs)
          .where(eq(auditLogs.orgProfileId, parseInt(orgProfileId)))
          .orderBy(desc(auditLogs.createdAt))
          .limit(limit);
      }

      // Platform admin: no filter
      logger.debug('[Security] getAuditLogs() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
    });
}

export async function getAuditLogsWithFilters(filters: {
  page?: number;
  limit?: number;
  action?: string;
  resourceType?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<{ logs: AuditLog[]; total: number }> {
    return await withPlatformContext(async (tx) => {
      const { page = 1, limit = 20, action, resourceType, userId, startDate, endDate } = filters;
      const offset = (page - 1) * limit;

      const conditions: any[] = [];
      
      if (action) {
        conditions.push(eq(auditLogs.action, action));
      }
      if (resourceType) {
        conditions.push(eq(auditLogs.resourceType, resourceType));
      }
      if (userId) {
        conditions.push(eq(auditLogs.userId, userId));
      }
      if (startDate) {
        const { gte } = await import("drizzle-orm");
        conditions.push(gte(auditLogs.createdAt, startDate));
      }
      if (endDate) {
        const { lte } = await import("drizzle-orm");
        conditions.push(lte(auditLogs.createdAt, endDate));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const { count: countFn } = await import("drizzle-orm");
      const [logs, countResult] = await Promise.all([
        tx
          .select()
          .from(auditLogs)
          .where(whereClause)
          .orderBy(desc(auditLogs.createdAt))
          .limit(limit)
          .offset(offset),
        tx
          .select({ total: countFn() })
          .from(auditLogs)
          .where(whereClause),
      ]);

      return await { logs, total: countResult[0]?.total ?? 0 };
    });
}

export async function createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(auditLogs).values(log).returning();
      return await created;
    });
}

export async function getMaturityAssessments(orgProfileId?: string): Promise<MaturityAssessment[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(maturityAssessments)
          .where(eq(maturityAssessments.orgProfileId, orgProfileId))
          .orderBy(desc(maturityAssessments.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getMaturityAssessments() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(maturityAssessments).orderBy(desc(maturityAssessments.createdAt)).limit(200);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(maturityAssessments)
          .where(eq(maturityAssessments.orgProfileId, orgProfileId))
          .orderBy(desc(maturityAssessments.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getMaturityAssessments() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(maturityAssessments).orderBy(desc(maturityAssessments.createdAt)).limit(200);
    });
}

export async function getMaturityAssessment(id: string, orgProfileId?: string): Promise<MaturityAssessment | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [assessment] = await tx.select().from(maturityAssessments).where(and(eq(maturityAssessments.id, id), eq(maturityAssessments.orgProfileId, orgProfileId)));
        return await assessment;
      }
      logger.debug('[Security] getMaturityAssessment() called without orgProfileId - should only be used by platform admins');
      const [assessment] = await tx.select().from(maturityAssessments).where(eq(maturityAssessments.id, id));
      return await assessment;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [assessment] = await tx.select().from(maturityAssessments).where(and(eq(maturityAssessments.id, id), eq(maturityAssessments.orgProfileId, orgProfileId)));
        return await assessment;
      }
      logger.debug('[Security] getMaturityAssessment() called without orgProfileId - should only be used by platform admins');
      const [assessment] = await tx.select().from(maturityAssessments).where(eq(maturityAssessments.id, id));
      return await assessment;
    });
}

export async function createMaturityAssessment(assessment: InsertMaturityAssessment & { assessmentNumber: string }): Promise<MaturityAssessment> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(maturityAssessments).values(assessment).returning();
      return await created;
    });
}

export async function updateMaturityAssessment(id: string, data: Partial<MaturityAssessment>): Promise<MaturityAssessment | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(maturityAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(maturityAssessments.id, id))
        .returning();
      return await updated;
    });
}

export async function getMaturityQuestions(): Promise<MaturityQuestion[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(maturityQuestions).orderBy(maturityQuestions.domain, maturityQuestions.orderIndex);
    });
}

export async function getMaturityQuestionsByDomain(domain: string): Promise<MaturityQuestion[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(maturityQuestions)
        .where(eq(maturityQuestions.domain, domain as any))
        .orderBy(maturityQuestions.orderIndex);
    });
}

export async function createMaturityQuestion(question: InsertMaturityQuestion): Promise<MaturityQuestion> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(maturityQuestions).values(question).returning();
      return await created;
    });
}

export async function getMaturityResponsesByAssessment(assessmentId: string, orgProfileId?: string): Promise<MaturityResponse[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify assessment belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: maturityResponses.id,
          assessmentId: maturityResponses.assessmentId,
          questionId: maturityResponses.questionId,
          score: maturityResponses.score,
          notes: maturityResponses.notes,
          evidence: maturityResponses.evidence,
          createdAt: maturityResponses.createdAt,
        })
          .from(maturityResponses)
          .innerJoin(maturityAssessments, eq(maturityResponses.assessmentId, maturityAssessments.id))
          .where(and(
            eq(maturityResponses.assessmentId, assessmentId),
            eq(maturityAssessments.orgProfileId, orgProfileId)
          ))
          .orderBy(maturityResponses.createdAt);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getMaturityResponsesByAssessment() called without orgProfileId - assessment ownership not verified');
      return await tx.select().from(maturityResponses)
        .where(eq(maturityResponses.assessmentId, assessmentId))
        .orderBy(maturityResponses.createdAt);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify assessment belongs to org via JOIN for defense-in-depth
        return await tx.select({
          id: maturityResponses.id,
          assessmentId: maturityResponses.assessmentId,
          questionId: maturityResponses.questionId,
          score: maturityResponses.score,
          notes: maturityResponses.notes,
          evidence: maturityResponses.evidence,
          createdAt: maturityResponses.createdAt,
        })
          .from(maturityResponses)
          .innerJoin(maturityAssessments, eq(maturityResponses.assessmentId, maturityAssessments.id))
          .where(and(
            eq(maturityResponses.assessmentId, assessmentId),
            eq(maturityAssessments.orgProfileId, orgProfileId)
          ))
          .orderBy(maturityResponses.createdAt);
      }

      // Platform admin or legacy call: no org verification
      logger.debug('[Security] getMaturityResponsesByAssessment() called without orgProfileId - assessment ownership not verified');
      return await tx.select().from(maturityResponses)
        .where(eq(maturityResponses.assessmentId, assessmentId))
        .orderBy(maturityResponses.createdAt);
    });
}

export async function createMaturityResponse(response: InsertMaturityResponse): Promise<MaturityResponse> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(maturityResponses).values(response).returning();
      return await created;
    });
}

export async function updateMaturityResponse(id: string, data: Partial<MaturityResponse>): Promise<MaturityResponse | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(maturityResponses)
        .set(data)
        .where(eq(maturityResponses.id, id))
        .returning();
      return await updated;
    });
}

export async function getAuditFindings(orgProfileId?: string): Promise<AuditFinding[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(auditFindings)
          .where(eq(auditFindings.orgProfileId, orgProfileId))
          .orderBy(desc(auditFindings.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getAuditFindings() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(auditFindings).orderBy(desc(auditFindings.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(auditFindings)
          .where(eq(auditFindings.orgProfileId, orgProfileId))
          .orderBy(desc(auditFindings.createdAt));
      }

      // Platform admin: no filter
      logger.debug('[Security] getAuditFindings() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(auditFindings).orderBy(desc(auditFindings.createdAt));
    });
}

export async function getAuditFinding(id: string, orgProfileId?: string): Promise<AuditFinding | undefined> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        const [finding] = await tx.select().from(auditFindings).where(and(eq(auditFindings.id, id), eq(auditFindings.orgProfileId, orgProfileId)));
        return await finding;
      }
      logger.debug('[Security] getAuditFinding() called without orgProfileId - should only be used by platform admins');
      const [finding] = await tx.select().from(auditFindings).where(eq(auditFindings.id, id));
      return await finding;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        const [finding] = await tx.select().from(auditFindings).where(and(eq(auditFindings.id, id), eq(auditFindings.orgProfileId, orgProfileId)));
        return await finding;
      }
      logger.debug('[Security] getAuditFinding() called without orgProfileId - should only be used by platform admins');
      const [finding] = await tx.select().from(auditFindings).where(eq(auditFindings.id, id));
      return await finding;
    });
}

export async function createAuditFinding(finding: InsertAuditFinding & { findingNumber: string }): Promise<AuditFinding> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(auditFindings).values(finding).returning();
      return await created;
    });
}

export async function updateAuditFinding(id: string, data: Partial<AuditFinding>): Promise<AuditFinding | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(auditFindings)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(auditFindings.id, id))
        .returning();
      return await updated;
    });
}

export async function getAuditFindingsCount(): Promise<number> {
    return await withPlatformContext(async (tx) => {
      const { count } = await import("drizzle-orm");
      const result = await tx.select({ total: count() }).from(auditFindings);
      return await result[0]?.total ?? 0;
    });
}

export async function getKpiMetrics(): Promise<KpiMetric[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(kpiMetrics).orderBy(desc(kpiMetrics.createdAt));
    });
}

export async function getKpiMetricsByPeriod(periodType: string, startDate: Date, endDate: Date): Promise<KpiMetric[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(kpiMetrics)
        .where(eq(kpiMetrics.periodType, periodType))
        .orderBy(desc(kpiMetrics.periodStart));
    });
}

export async function createKpiMetric(metric: InsertKpiMetric): Promise<KpiMetric> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(kpiMetrics).values(metric).returning();
      return await created;
    });
}

export async function getPiaTemplates(): Promise<PiaTemplate[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(piaTemplates).orderBy(desc(piaTemplates.createdAt));
    });
}

export async function getPiaTemplate(id: string): Promise<PiaTemplate | undefined> {
    return await withPlatformContext(async (tx) => {
      const [template] = await tx.select().from(piaTemplates).where(eq(piaTemplates.id, id));
      return await template;
    });
}

export async function createPiaTemplate(template: InsertPiaTemplate): Promise<PiaTemplate> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(piaTemplates).values(template).returning();
      return await created;
    });
}

export async function updatePiaTemplate(id: string, data: Partial<PiaTemplate>): Promise<PiaTemplate | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(piaTemplates)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(piaTemplates.id, id))
        .returning();
      return await updated;
    });
}

export async function getDsarSlaConfigs(): Promise<DsarSlaConfig[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dsarSlaConfig).orderBy(dsarSlaConfig.regulation);
    });
}

export async function getDsarSlaConfigByRegulation(regulation: string): Promise<DsarSlaConfig[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(dsarSlaConfig)
        .where(eq(dsarSlaConfig.regulation, regulation))
        .orderBy(dsarSlaConfig.requestType);
    });
}

export async function createDsarSlaConfig(config: InsertDsarSlaConfig): Promise<DsarSlaConfig> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(dsarSlaConfig).values(config).returning();
      return await created;
    });
}

export async function updateDsarSlaConfig(id: string, data: Partial<DsarSlaConfig>): Promise<DsarSlaConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx
        .update(dsarSlaConfig)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dsarSlaConfig.id, id))
        .returning();
      return await updated;
    });
}

export async function getBenchmarkScores(orgProfileId: string): Promise<BenchmarkScore[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(benchmarkScores).where(eq(benchmarkScores.orgProfileId, orgProfileId)).orderBy(benchmarkScores.framework, benchmarkScores.category);
    });
}

export async function getBenchmarkScoresByFramework(orgProfileId: string, framework: string): Promise<BenchmarkScore[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(benchmarkScores).where(and(eq(benchmarkScores.orgProfileId, orgProfileId), eq(benchmarkScores.framework, framework))).orderBy(benchmarkScores.category);
    });
}

export async function createBenchmarkScore(data: InsertBenchmarkScore): Promise<BenchmarkScore> {
    return await withPlatformContext(async (tx) => {
      const [score] = await tx.insert(benchmarkScores).values(data).returning();
      return await score;
    });
}

export async function upsertBenchmarkScore(orgProfileId: string, framework: string, category: string, data: InsertBenchmarkScore): Promise<BenchmarkScore> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const existing = await tx.select().from(benchmarkScores).where(and(
        eq(benchmarkScores.orgProfileId, orgProfileId),
        eq(benchmarkScores.framework, framework),
        eq(benchmarkScores.category, category)
      ));
      if (existing.length > 0) {
        const [updated] = await tx.update(benchmarkScores).set({ ...data, calculatedAt: new Date() }).where(eq(benchmarkScores.id, existing[0].id)).returning();
        return await updated;
      }
      return await createBenchmarkScore(data);
    });
}

export async function batchUpsertBenchmarkScores(scores: Array<{ orgProfileId: string; framework: string; category: string; data: InsertBenchmarkScore }>): Promise<BenchmarkScore[]> {
  return db.transaction(async (tx) => {
    const results: BenchmarkScore[] = [];
    for (const { orgProfileId, framework, category, data } of scores) {
      const existing = await tx.select().from(benchmarkScores).where(and(
        eq(benchmarkScores.orgProfileId, orgProfileId),
        eq(benchmarkScores.framework, framework),
        eq(benchmarkScores.category, category)
      ));
      if (existing.length > 0) {
        const [updated] = await tx.update(benchmarkScores).set({ ...data, calculatedAt: new Date() }).where(eq(benchmarkScores.id, existing[0].id)).returning();
        results.push(updated);
      } else {
        const [created] = await tx.insert(benchmarkScores).values(data).returning();
        results.push(created);
      }
    }
    return results;
  });
}

export async function deleteBenchmarkScores(orgProfileId: string): Promise<void> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      await tx.delete(benchmarkScores).where(eq(benchmarkScores.orgProfileId, orgProfileId));
    });
}

export async function getIndustryBenchmarks(industry: string): Promise<IndustryBenchmark[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(industryBenchmarks).where(eq(industryBenchmarks.industry, industry)).orderBy(industryBenchmarks.framework, industryBenchmarks.category);
    });
}

export async function getIndustryBenchmarksByFramework(industry: string, framework: string): Promise<IndustryBenchmark[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(industryBenchmarks).where(and(eq(industryBenchmarks.industry, industry), eq(industryBenchmarks.framework, framework))).orderBy(industryBenchmarks.category);
    });
}

export async function createIndustryBenchmark(data: InsertIndustryBenchmark): Promise<IndustryBenchmark> {
    return await withPlatformContext(async (tx) => {
      const [benchmark] = await tx.insert(industryBenchmarks).values(data).returning();
      return await benchmark;
    });
}

export async function batchCreateIndustryBenchmarks(data: InsertIndustryBenchmark[]): Promise<IndustryBenchmark[]> {
  if (data.length === 0) return [];
  return db.transaction(async (tx) => {
    const results = await tx.insert(industryBenchmarks).values(data).returning();
    return results;
  });
}

export async function upsertIndustryBenchmark(industry: string, framework: string, category: string, data: InsertIndustryBenchmark): Promise<IndustryBenchmark> {
    return await withPlatformContext(async (tx) => {
      const existing = await tx.select().from(industryBenchmarks).where(and(
        eq(industryBenchmarks.industry, industry),
        eq(industryBenchmarks.framework, framework),
        eq(industryBenchmarks.category, category)
      ));
      if (existing.length > 0) {
        const [updated] = await tx.update(industryBenchmarks).set({ ...data, updatedAt: new Date() }).where(eq(industryBenchmarks.id, existing[0].id)).returning();
        return await updated;
      }
      return await createIndustryBenchmark(data);
    });
}
