import { db } from "../db";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { crossPortalEventService } from "../services/crossPortalEventService";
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
    return db.select().from(auditLogs)
      .where(eq(auditLogs.orgProfileId, parseInt(orgProfileId)))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  }

  // Platform admin: no filter
  logger.debug('[Security] getAuditLogs() called without orgProfileId - should only be used by platform admins');
  return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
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
    db
      .select()
      .from(auditLogs)
      .where(whereClause)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ total: countFn() })
      .from(auditLogs)
      .where(whereClause),
  ]);

  return { logs, total: countResult[0]?.total ?? 0 };
}

export async function createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
  const [created] = await db.insert(auditLogs).values(log).returning();
  return created;
}

export async function getMaturityAssessments(orgProfileId?: string): Promise<MaturityAssessment[]> {
  if (orgProfileId) {
    return db.select().from(maturityAssessments)
      .where(eq(maturityAssessments.orgProfileId, orgProfileId))
      .orderBy(desc(maturityAssessments.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getMaturityAssessments() called without orgProfileId - should only be used by platform admins');
  return db.select().from(maturityAssessments).orderBy(desc(maturityAssessments.createdAt)).limit(200);
}

export async function getMaturityAssessment(id: string, orgProfileId?: string): Promise<MaturityAssessment | undefined> {
  if (orgProfileId) {
    const [assessment] = await db.select().from(maturityAssessments).where(and(eq(maturityAssessments.id, id), eq(maturityAssessments.orgProfileId, orgProfileId)));
    return assessment;
  }
  logger.debug('[Security] getMaturityAssessment() called without orgProfileId - should only be used by platform admins');
  const [assessment] = await db.select().from(maturityAssessments).where(eq(maturityAssessments.id, id));
  return assessment;
}

export async function createMaturityAssessment(assessment: InsertMaturityAssessment & { assessmentNumber: string }): Promise<MaturityAssessment> {
  const [created] = await db.insert(maturityAssessments).values(assessment).returning();

  if (created) {
    // [Neural Bridge] Maturity assessment completion triggers a confidence boost signal
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.18.2.2", // Maturity Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "MATURITY_ASSESSMENT_COMPLETED",
        assessmentId: created.id,
        score: created.status === 'completed' ? 100 : 0 // Maturity impact logic
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Maturity signal:", err));
  }

  return created;
}

export async function updateMaturityAssessment(id: string, data: Partial<MaturityAssessment>): Promise<MaturityAssessment | undefined> {
  const [updated] = await db
    .update(maturityAssessments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(maturityAssessments.id, id))
    .returning();

  if (updated && updated.status === 'completed') {
    // [Neural Bridge] Finalized assessment triggers the "Maturity Bridge" ripple
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.18.2.2",
      sourceJurisdiction: "Global",
      payload: { 
        type: "MATURITY_ASSESSMENT_FINALIZED",
        assessmentId: updated.id
      },
      severity: "medium"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Maturity finalized signal:", err));
  }

  return updated;
}

export async function getMaturityQuestions(): Promise<MaturityQuestion[]> {
  return db.select().from(maturityQuestions).orderBy(maturityQuestions.domain, maturityQuestions.orderIndex);
}

export async function getMaturityQuestionsByDomain(domain: string): Promise<MaturityQuestion[]> {
  return db.select().from(maturityQuestions)
    .where(eq(maturityQuestions.domain, domain as any))
    .orderBy(maturityQuestions.orderIndex);
}

export async function createMaturityQuestion(question: InsertMaturityQuestion): Promise<MaturityQuestion> {
  const [created] = await db.insert(maturityQuestions).values(question).returning();
  return created;
}

export async function getMaturityResponsesByAssessment(assessmentId: string, orgProfileId?: string): Promise<MaturityResponse[]> {
  if (orgProfileId) {
    // Verify assessment belongs to org via JOIN for defense-in-depth
    return db.select({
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
  return db.select().from(maturityResponses)
    .where(eq(maturityResponses.assessmentId, assessmentId))
    .orderBy(maturityResponses.createdAt);
}

export async function createMaturityResponse(response: InsertMaturityResponse): Promise<MaturityResponse> {
  const [created] = await db.insert(maturityResponses).values(response).returning();
  return created;
}

export async function updateMaturityResponse(id: string, data: Partial<MaturityResponse>): Promise<MaturityResponse | undefined> {
  const [updated] = await db
    .update(maturityResponses)
    .set(data)
    .where(eq(maturityResponses.id, id))
    .returning();
  return updated;
}

export async function getAuditFindings(orgProfileId?: string): Promise<AuditFinding[]> {
  if (orgProfileId) {
    return db.select().from(auditFindings)
      .where(eq(auditFindings.orgProfileId, orgProfileId))
      .orderBy(desc(auditFindings.createdAt));
  }

  // Platform admin: no filter
  logger.debug('[Security] getAuditFindings() called without orgProfileId - should only be used by platform admins');
  return db.select().from(auditFindings).orderBy(desc(auditFindings.createdAt));
}

export async function getAuditFinding(id: string, orgProfileId?: string): Promise<AuditFinding | undefined> {
  if (orgProfileId) {
    const [finding] = await db.select().from(auditFindings).where(and(eq(auditFindings.id, id), eq(auditFindings.orgProfileId, orgProfileId)));
    return finding;
  }
  logger.debug('[Security] getAuditFinding() called without orgProfileId - should only be used by platform admins');
  const [finding] = await db.select().from(auditFindings).where(eq(auditFindings.id, id));
  return finding;
}

export async function createAuditFinding(finding: InsertAuditFinding & { findingNumber: string }): Promise<AuditFinding> {
  const [created] = await db.insert(auditFindings).values(finding).returning();

  if (created) {
    // [Neural Bridge] Critical/High findings trigger the "Domino Penalty" in the Oracle
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: created.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.18.2.2", // Audit Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "AUDIT_FINDING_CREATED",
        findingId: created.id,
        severity: created.severity,
        title: created.title
      },
      severity: created.severity === 'critical' ? 'critical' : 'high'
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Audit Finding signal:", err));
  }

  return created;
}

export async function updateAuditFinding(id: string, data: Partial<AuditFinding>): Promise<AuditFinding | undefined> {
  const [updated] = await db
    .update(auditFindings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(auditFindings.id, id))
    .returning();

  if (updated) {
    // [Neural Bridge] Finding updates (e.g. priority escalation) ripple through the Oracle
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.18.2.2",
      sourceJurisdiction: "Global",
      payload: { 
        type: "AUDIT_FINDING_UPDATED",
        findingId: updated.id,
        status: updated.status,
        severity: updated.severity
      },
      severity: "medium"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Audit Finding update signal:", err));
  }

  return updated;
}

export async function getAuditFindingsCount(): Promise<number> {
  const { count } = await import("drizzle-orm");
  const result = await db.select({ total: count() }).from(auditFindings);
  return result[0]?.total ?? 0;
}

export async function getKpiMetrics(): Promise<KpiMetric[]> {
  return db.select().from(kpiMetrics).orderBy(desc(kpiMetrics.createdAt));
}

export async function getKpiMetricsByPeriod(periodType: string, startDate: Date, endDate: Date): Promise<KpiMetric[]> {
  return db.select().from(kpiMetrics)
    .where(eq(kpiMetrics.periodType, periodType))
    .orderBy(desc(kpiMetrics.periodStart));
}

export async function createKpiMetric(metric: InsertKpiMetric): Promise<KpiMetric> {
  const [created] = await db.insert(kpiMetrics).values(metric).returning();
  return created;
}

export async function getPiaTemplates(): Promise<PiaTemplate[]> {
  return db.select().from(piaTemplates).orderBy(desc(piaTemplates.createdAt));
}

export async function getPiaTemplate(id: string): Promise<PiaTemplate | undefined> {
  const [template] = await db.select().from(piaTemplates).where(eq(piaTemplates.id, id));
  return template;
}

export async function createPiaTemplate(template: InsertPiaTemplate): Promise<PiaTemplate> {
  const [created] = await db.insert(piaTemplates).values(template).returning();
  return created;
}

export async function updatePiaTemplate(id: string, data: Partial<PiaTemplate>): Promise<PiaTemplate | undefined> {
  const [updated] = await db
    .update(piaTemplates)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(piaTemplates.id, id))
    .returning();
  return updated;
}

export async function getDsarSlaConfigs(): Promise<DsarSlaConfig[]> {
  return db.select().from(dsarSlaConfig).orderBy(dsarSlaConfig.regulation);
}

export async function getDsarSlaConfigByRegulation(regulation: string): Promise<DsarSlaConfig[]> {
  return db.select().from(dsarSlaConfig)
    .where(eq(dsarSlaConfig.regulation, regulation))
    .orderBy(dsarSlaConfig.requestType);
}

export async function createDsarSlaConfig(config: InsertDsarSlaConfig): Promise<DsarSlaConfig> {
  const [created] = await db.insert(dsarSlaConfig).values(config).returning();
  return created;
}

export async function updateDsarSlaConfig(id: string, data: Partial<DsarSlaConfig>): Promise<DsarSlaConfig | undefined> {
  const [updated] = await db
    .update(dsarSlaConfig)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(dsarSlaConfig.id, id))
    .returning();
  return updated;
}

export async function getBenchmarkScores(orgProfileId: string): Promise<BenchmarkScore[]> {
  return db.select().from(benchmarkScores).where(eq(benchmarkScores.orgProfileId, orgProfileId)).orderBy(benchmarkScores.framework, benchmarkScores.category);
}

export async function getBenchmarkScoresByFramework(orgProfileId: string, framework: string): Promise<BenchmarkScore[]> {
  return db.select().from(benchmarkScores).where(and(eq(benchmarkScores.orgProfileId, orgProfileId), eq(benchmarkScores.framework, framework))).orderBy(benchmarkScores.category);
}

export async function createBenchmarkScore(data: InsertBenchmarkScore): Promise<BenchmarkScore> {
  const [score] = await db.insert(benchmarkScores).values(data).returning();
  return score;
}

export async function upsertBenchmarkScore(orgProfileId: string, framework: string, category: string, data: InsertBenchmarkScore): Promise<BenchmarkScore> {
  const existing = await db.select().from(benchmarkScores).where(and(
    eq(benchmarkScores.orgProfileId, orgProfileId),
    eq(benchmarkScores.framework, framework),
    eq(benchmarkScores.category, category)
  ));
  if (existing.length > 0) {
    const [updated] = await db.update(benchmarkScores).set({ ...data, calculatedAt: new Date() }).where(eq(benchmarkScores.id, existing[0].id)).returning();
    return updated;
  }
  return createBenchmarkScore(data);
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
  await db.delete(benchmarkScores).where(eq(benchmarkScores.orgProfileId, orgProfileId));
}

export async function getIndustryBenchmarks(industry: string): Promise<IndustryBenchmark[]> {
  return db.select().from(industryBenchmarks).where(eq(industryBenchmarks.industry, industry)).orderBy(industryBenchmarks.framework, industryBenchmarks.category);
}

export async function getIndustryBenchmarksByFramework(industry: string, framework: string): Promise<IndustryBenchmark[]> {
  return db.select().from(industryBenchmarks).where(and(eq(industryBenchmarks.industry, industry), eq(industryBenchmarks.framework, framework))).orderBy(industryBenchmarks.category);
}

export async function createIndustryBenchmark(data: InsertIndustryBenchmark): Promise<IndustryBenchmark> {
  const [benchmark] = await db.insert(industryBenchmarks).values(data).returning();
  return benchmark;
}

export async function batchCreateIndustryBenchmarks(data: InsertIndustryBenchmark[]): Promise<IndustryBenchmark[]> {
  if (data.length === 0) return [];
  return db.transaction(async (tx) => {
    const results = await tx.insert(industryBenchmarks).values(data).returning();
    return results;
  });
}

export async function upsertIndustryBenchmark(industry: string, framework: string, category: string, data: InsertIndustryBenchmark): Promise<IndustryBenchmark> {
  const existing = await db.select().from(industryBenchmarks).where(and(
    eq(industryBenchmarks.industry, industry),
    eq(industryBenchmarks.framework, framework),
    eq(industryBenchmarks.category, category)
  ));
  if (existing.length > 0) {
    const [updated] = await db.update(industryBenchmarks).set({ ...data, updatedAt: new Date() }).where(eq(industryBenchmarks.id, existing[0].id)).returning();
    return updated;
  }
  return createIndustryBenchmark(data);
}
