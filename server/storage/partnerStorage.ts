import { db } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  carfReports,
  carfTaxObligations,
  carfTransactions,
  ecosystemSyncRuns,
  ixbrlValidationResults,
  ixbrlValidationRuns,
  ixbrlWhitePapers,
  journeyProgress,
  journeyStepCompletions,
  mdfRequests,
  partnerBrandingConfigs,
  partnerCommissions,
  partnerDeals,
  partnerMdfBudgets,
  partnerPerformanceSnapshots,
  partnerSpecializations,
  partnerTierHistory,
  qbrSessions,
  regulatoryUpdateAcknowledgements,
  resellerAuditorAccess,
  resellerAuditorActivity,
  resellerClientHealthSnapshots,
  resellerClientSubmissions,
  resellerEscalations,
  resellerGovernanceConfigs,
  resellerManagedClients,
  resellerOnboardingProgress,
  resellerPartners,
  syncFindings,
  type CarfReport,
  type CarfTaxObligation,
  type CarfTransaction,
  type EcosystemSyncRun,
  type InsertCarfReport,
  type InsertCarfTaxObligation,
  type InsertCarfTransaction,
  type InsertEcosystemSyncRun,
  type InsertIxbrlValidationResult,
  type InsertIxbrlValidationRun,
  type InsertIxbrlWhitePaper,
  type InsertJourneyProgress,
  type InsertJourneyStepCompletion,
  type InsertMdfRequest,
  type InsertPartnerBrandingConfig,
  type InsertPartnerCommission,
  type InsertPartnerDeal,
  type InsertPartnerMdfBudget,
  type InsertPartnerPerformanceSnapshot,
  type InsertPartnerSpecialization,
  type InsertPartnerTierHistory,
  type InsertQbrSession,
  type InsertRegulatoryUpdateAcknowledgement,
  type InsertResellerAuditorAccess,
  type InsertResellerAuditorActivity,
  type InsertResellerClientHealthSnapshot,
  type InsertResellerClientSubmission,
  type InsertResellerEscalation,
  type InsertResellerGovernanceConfig,
  type InsertResellerManagedClient,
  type InsertResellerOnboardingProgress,
  type InsertResellerPartner,
  type InsertSyncFinding,
  type IxbrlValidationResult,
  type IxbrlValidationRun,
  type IxbrlWhitePaper,
  type JourneyProgress,
  type JourneyStepCompletion,
  type MdfRequest,
  type PartnerBrandingConfig,
  type PartnerCommission,
  type PartnerDeal,
  type PartnerMdfBudget,
  type PartnerPerformanceSnapshot,
  type PartnerSpecialization,
  type PartnerTierHistory,
  type QbrSession,
  type RegulatoryUpdateAcknowledgement,
  type ResellerAuditorAccess,
  type ResellerAuditorActivity,
  type ResellerClientHealthSnapshot,
  type ResellerClientSubmission,
  type ResellerEscalation,
  type ResellerGovernanceConfig,
  type ResellerManagedClient,
  type ResellerOnboardingProgress,
  type ResellerPartner,
  type SyncFinding,
} from "@shared/schema";

export async function getResellerPartners(): Promise<ResellerPartner[]> {
  return db.select().from(resellerPartners).orderBy(desc(resellerPartners.createdAt));
}

export async function getResellerPartnerByCode(
  code: string,
  orgProfileId?: string,
): Promise<ResellerPartner | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  const [partner] = await db
    .select()
    .from(resellerPartners)
    .where(
      and(
        eq(resellerPartners.partnerCode, code),
        resolvedOrgId && resolvedOrgId !== "platform"
          ? eq(resellerPartners.id, resolvedOrgId)
          : undefined,
      ),
    );
  return partner;
}

export async function getResellerPartnerByUserId(
  userId: string,
): Promise<ResellerPartner | undefined> {
  const [partner] = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.userId, userId));
  return partner;
}

export async function createResellerPartner(
  orgProfileId: string,
  data: InsertResellerPartner,
): Promise<ResellerPartner> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [partner] = await db
    .insert(resellerPartners)
    .values({ ...data, id: orgProfileId })
    .returning();
  return partner;
}

export async function getResellerClientSubmissions(
  resellerId?: string,
): Promise<ResellerClientSubmission[]> {
  const resolvedId = resellerId || getTenantContext()?.organizationId;
  if (!resolvedId) throw new Error("resellerId is required for Rule 6 compliance");
  return db
    .select()
    .from(resellerClientSubmissions)
    .where(eq(resellerClientSubmissions.resellerId, resolvedId))
    .orderBy(desc(resellerClientSubmissions.createdAt));
}

export async function getResellerClientSubmission(
  id: string,
  resellerId: string,
): Promise<ResellerClientSubmission | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [submission] = await db
    .select()
    .from(resellerClientSubmissions)
    .where(
      and(
        eq(resellerClientSubmissions.id, id),
        eq(resellerClientSubmissions.resellerId, resellerId),
      ),
    );
  return submission;
}

export async function getResellerClientSubmissionsByPartner(
  partnerId: string,
): Promise<ResellerClientSubmission[]> {
  return db
    .select()
    .from(resellerClientSubmissions)
    .where(eq(resellerClientSubmissions.resellerId, partnerId))
    .orderBy(desc(resellerClientSubmissions.createdAt));
}

export async function createResellerClientSubmission(
  resellerId: string,
  data: InsertResellerClientSubmission & { submissionNumber: string },
): Promise<ResellerClientSubmission> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [submission] = await db
    .insert(resellerClientSubmissions)
    .values({ ...data, resellerId })
    .returning();
  return submission;
}

export async function updateResellerClientSubmission(
  id: string,
  resellerId: string,
  data: Partial<ResellerClientSubmission>,
): Promise<ResellerClientSubmission | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [submission] = await db
    .update(resellerClientSubmissions)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(resellerClientSubmissions.id, id),
        eq(resellerClientSubmissions.resellerId, resellerId),
      ),
    )
    .returning();
  return submission;
}

export async function getResellerPartner(
  id: string,
  orgProfileId?: string,
): Promise<ResellerPartner | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  const [partner] = await db
    .select()
    .from(resellerPartners)
    .where(
      and(
        eq(resellerPartners.id, id),
        resolvedOrgId && resolvedOrgId !== "platform"
          ? eq(resellerPartners.id, resolvedOrgId)
          : undefined,
      ),
    );
  return partner;
}

export async function updateResellerPartner(
  id: string,
  orgProfileId: string,
  data: Partial<ResellerPartner>,
): Promise<ResellerPartner | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [partner] = await db
    .update(resellerPartners)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(resellerPartners.id, id), eq(resellerPartners.id, orgProfileId)))
    .returning();
  return partner;
}

export async function getPartnerCommissions(partnerId?: string): Promise<PartnerCommission[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(partnerCommissions)
    .where(eq(partnerCommissions.partnerId, resolvedPartnerId))
    .orderBy(desc(partnerCommissions.createdAt));
}

export async function createPartnerCommission(
  partnerId: string,
  data: InsertPartnerCommission,
): Promise<PartnerCommission> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [commission] = await db
    .insert(partnerCommissions)
    .values({ ...data, partnerId })
    .returning();
  return commission;
}

export async function updateCommissionStatus(
  id: string,
  partnerId: string,
  status: string,
  approvedBy?: string,
): Promise<PartnerCommission | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const updateData: Partial<PartnerCommission> = {
    status: status as any,
    updatedAt: new Date(),
  };
  if (approvedBy && (status === "approved" || status === "paid")) {
    updateData.approvedBy = approvedBy;
    updateData.approvedAt = new Date();
  }
  if (status === "paid") {
    updateData.paidAt = new Date();
  }
  const [commission] = await db
    .update(partnerCommissions)
    .set(updateData)
    .where(and(eq(partnerCommissions.id, id), eq(partnerCommissions.partnerId, partnerId)))
    .returning();
  return commission;
}

export async function getPartnerDealsByPartner(partnerId?: string): Promise<PartnerDeal[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(partnerDeals)
    .where(eq(partnerDeals.partnerId, resolvedPartnerId))
    .orderBy(desc(partnerDeals.registeredAt));
}

export async function createPartnerDeal(
  partnerId: string,
  data: InsertPartnerDeal,
): Promise<PartnerDeal> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [deal] = await db
    .insert(partnerDeals)
    .values({ ...data, partnerId })
    .returning();
  return deal;
}

export async function getPartnerTierHistory(partnerId?: string): Promise<PartnerTierHistory[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(partnerTierHistory)
    .where(eq(partnerTierHistory.partnerId, resolvedPartnerId))
    .orderBy(desc(partnerTierHistory.createdAt));
}

export async function createTierHistoryEntry(
  partnerId: string,
  data: InsertPartnerTierHistory,
): Promise<PartnerTierHistory> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [entry] = await db
    .insert(partnerTierHistory)
    .values({ ...data, partnerId })
    .returning();
  return entry;
}

export async function getPartnerPerformanceSnapshots(
  partnerId?: string,
): Promise<PartnerPerformanceSnapshot[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(partnerPerformanceSnapshots)
    .where(eq(partnerPerformanceSnapshots.partnerId, resolvedPartnerId))
    .orderBy(
      desc(partnerPerformanceSnapshots.snapshotYear),
      desc(partnerPerformanceSnapshots.snapshotMonth),
    );
}

export async function createPerformanceSnapshot(
  partnerId: string,
  data: InsertPartnerPerformanceSnapshot,
): Promise<PartnerPerformanceSnapshot> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [snapshot] = await db
    .insert(partnerPerformanceSnapshots)
    .values({ ...data, partnerId })
    .returning();
  return snapshot;
}

export async function updateResellerPartnerTier(
  id: string,
  tier: string,
  updatedBy?: string,
): Promise<ResellerPartner | undefined> {
  const partner = await getResellerPartner(id);
  if (!partner) return undefined;

  const previousTier = partner.tier;
  const [updatedPartner] = await db
    .update(resellerPartners)
    .set({
      tier: tier as any,
      updatedAt: new Date(),
    })
    .where(eq(resellerPartners.id, id))
    .returning();

  if (updatedPartner && previousTier !== tier) {
    await createTierHistoryEntry(id, {
      partnerId: id,
      partnerCode: partner.partnerCode,
      previousTier: previousTier as any,
      newTier: tier as any,
      sourcedArr: partner.totalRevenue || 0,
      activeClients: partner.activeSeats || 0,
      changedBy: updatedBy || null,
      isAutomatic: !updatedBy,
    });
  }

  return updatedPartner;
}

export async function getMdfRequestsByPartner(partnerId?: string): Promise<MdfRequest[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(mdfRequests)
    .where(eq(mdfRequests.partnerId, resolvedPartnerId))
    .orderBy(desc(mdfRequests.createdAt));
}

export async function getMdfRequest(
  id: string,
  partnerId: string,
): Promise<MdfRequest | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [request] = await db
    .select()
    .from(mdfRequests)
    .where(and(eq(mdfRequests.id, id), eq(mdfRequests.partnerId, partnerId)));
  return request;
}

export async function createMdfRequest(
  partnerId: string,
  data: InsertMdfRequest,
): Promise<MdfRequest> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [request] = await db
    .insert(mdfRequests)
    .values({ ...data, partnerId })
    .returning();
  return request;
}

export async function updateMdfRequest(
  id: string,
  partnerId: string,
  data: Partial<MdfRequest>,
): Promise<MdfRequest | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [request] = await db
    .update(mdfRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(mdfRequests.id, id), eq(mdfRequests.partnerId, partnerId)))
    .returning();
  return request;
}

export async function getPartnerSpecializations(
  partnerId?: string,
): Promise<PartnerSpecialization[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(partnerSpecializations)
    .where(eq(partnerSpecializations.partnerId, resolvedPartnerId))
    .orderBy(desc(partnerSpecializations.createdAt));
}

export async function createPartnerSpecialization(
  partnerId: string,
  data: InsertPartnerSpecialization,
): Promise<PartnerSpecialization> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [specialization] = await db
    .insert(partnerSpecializations)
    .values({ ...data, partnerId })
    .returning();
  return specialization;
}

export async function updatePartnerSpecialization(
  id: string,
  partnerId: string,
  data: Partial<PartnerSpecialization>,
): Promise<PartnerSpecialization | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [specialization] = await db
    .update(partnerSpecializations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(partnerSpecializations.id, id), eq(partnerSpecializations.partnerId, partnerId)))
    .returning();
  return specialization;
}

export async function getQbrSessionsByPartner(partnerId?: string): Promise<QbrSession[]> {
  const resolvedPartnerId = partnerId || getTenantContext()?.organizationId;
  if (!resolvedPartnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(qbrSessions)
    .where(eq(qbrSessions.partnerId, resolvedPartnerId))
    .orderBy(desc(qbrSessions.createdAt));
}

export async function getQbrSession(
  id: string,
  partnerId: string,
): Promise<QbrSession | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [session] = await db
    .select()
    .from(qbrSessions)
    .where(and(eq(qbrSessions.id, id), eq(qbrSessions.partnerId, partnerId)));
  return session;
}

export async function createQbrSession(
  partnerId: string,
  data: InsertQbrSession,
): Promise<QbrSession> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [session] = await db
    .insert(qbrSessions)
    .values({ ...data, partnerId })
    .returning();
  return session;
}

export async function updateQbrSession(
  id: string,
  partnerId: string,
  data: Partial<QbrSession>,
): Promise<QbrSession | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [session] = await db
    .update(qbrSessions)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(qbrSessions.id, id), eq(qbrSessions.partnerId, partnerId)))
    .returning();
  return session;
}

export async function getPartnerMdfBudget(
  partnerId: string,
  fiscalYear: number,
): Promise<PartnerMdfBudget | undefined> {
  const [budget] = await db
    .select()
    .from(partnerMdfBudgets)
    .where(
      and(eq(partnerMdfBudgets.partnerId, partnerId), eq(partnerMdfBudgets.fiscalYear, fiscalYear)),
    );
  return budget;
}

export async function upsertPartnerMdfBudget(
  partnerId: string,
  data: InsertPartnerMdfBudget,
): Promise<PartnerMdfBudget> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const existing = await getPartnerMdfBudget(partnerId, data.fiscalYear);
  if (existing) {
    const [budget] = await db
      .update(partnerMdfBudgets)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(partnerMdfBudgets.id, existing.id))
      .returning();
    return budget;
  }
  const [budget] = await db.insert(partnerMdfBudgets).values(data).returning();
  return budget;
}

export async function getPartnerEscalations(partnerId: string): Promise<ResellerEscalation[]> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return db
    .select()
    .from(resellerEscalations)
    .where(eq(resellerEscalations.resellerId, partnerId))
    .orderBy(desc(resellerEscalations.createdAt));
}

export async function getPartnerEscalation(
  id: string,
  resellerId: string,
): Promise<ResellerEscalation | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [escalation] = await db
    .select()
    .from(resellerEscalations)
    .where(and(eq(resellerEscalations.id, id), eq(resellerEscalations.resellerId, resellerId)));
  return escalation;
}

export async function createPartnerEscalation(
  resellerId: string,
  data: InsertResellerEscalation,
): Promise<ResellerEscalation> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [escalation] = await db
    .insert(resellerEscalations)
    .values({
      ...data,
      resellerId,
      slaStartedAt: new Date(),
    })
    .returning();
  return escalation;
}

export async function updatePartnerEscalation(
  id: string,
  resellerId: string,
  data: Partial<ResellerEscalation>,
): Promise<ResellerEscalation | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [updated] = await db
    .update(resellerEscalations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(resellerEscalations.id, id), eq(resellerEscalations.resellerId, resellerId)))
    .returning();
  return updated;
}

export async function resolvePartnerEscalation(
  id: string,
  resellerId: string,
  resolvedBy: string,
  resolutionNotes: string,
): Promise<ResellerEscalation | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const escalation = await getPartnerEscalation(id, resellerId);
  if (!escalation) return undefined;

  const resolvedAt = new Date();
  const slaBreached = escalation.slaDeadline ? resolvedAt > escalation.slaDeadline : false;

  const [updated] = await db
    .update(resellerEscalations)
    .set({
      status: "resolved",
      resolvedBy,
      resolvedAt,
      resolutionNotes,
      slaBreached,
      updatedAt: new Date(),
    })
    .where(and(eq(resellerEscalations.id, id), eq(resellerEscalations.resellerId, resellerId)))
    .returning();
  return updated;
}

export async function getPartnerEscalationMetrics(partnerId: string): Promise<{
  avgResolutionTimeByIssueType: { issueType: string; avgMinutes: number; count: number }[];
  escalationVolumeTrends: { date: string; count: number; issueType: string }[];
  topRecurringIssues: { subject: string; count: number; issueType: string }[];
  handlerPerformance: {
    handler: string;
    escalationsHandled: number;
    avgResolutionMinutes: number;
  }[];
  slaCompliance: { total: number; withinSla: number; breached: number; complianceRate: number };
  summary: {
    totalEscalations: number;
    openEscalations: number;
    resolvedThisMonth: number;
    avgResolutionMinutes: number;
  };
}> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const escalations = await getPartnerEscalations(partnerId);

  // Calculate average resolution time by issue type
  const resolvedEscalations = escalations.filter((e) => e.resolvedAt && e.createdAt);
  const issueTypeGroups = new Map<string, { totalMinutes: number; count: number }>();

  for (const esc of resolvedEscalations) {
    const issueType = esc.issueType || "technical";
    const resolutionMinutes = (esc.resolvedAt!.getTime() - esc.createdAt!.getTime()) / (1000 * 60);

    const existing = issueTypeGroups.get(issueType) || { totalMinutes: 0, count: 0 };
    existing.totalMinutes += resolutionMinutes;
    existing.count += 1;
    issueTypeGroups.set(issueType, existing);
  }

  const avgResolutionTimeByIssueType = Array.from(issueTypeGroups.entries()).map(
    ([issueType, data]) => ({
      issueType,
      avgMinutes: Math.round(data.totalMinutes / data.count),
      count: data.count,
    }),
  );

  // Calculate escalation volume trends (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentEscalations = escalations.filter((e) => e.createdAt && e.createdAt >= thirtyDaysAgo);
  const trendGroups = new Map<string, Map<string, number>>();

  for (const esc of recentEscalations) {
    const dateKey = esc.createdAt!.toISOString().split("T")[0];
    const issueType = esc.issueType || "technical";

    if (!trendGroups.has(dateKey)) {
      trendGroups.set(dateKey, new Map());
    }
    const dateMap = trendGroups.get(dateKey)!;
    dateMap.set(issueType, (dateMap.get(issueType) || 0) + 1);
  }

  const escalationVolumeTrends: { date: string; count: number; issueType: string }[] = [];
  for (const [date, issueMap] of trendGroups.entries()) {
    for (const [issueType, count] of issueMap.entries()) {
      escalationVolumeTrends.push({ date, count, issueType });
    }
  }
  escalationVolumeTrends.sort((a, b) => a.date.localeCompare(b.date));

  // Top recurring issues
  const subjectCounts = new Map<string, { count: number; issueType: string }>();
  for (const esc of escalations) {
    const subject = esc.subject || "Unknown Issue";
    const issueType = esc.issueType || "technical";
    const key = `${subject}:::${issueType}`;
    const existing = subjectCounts.get(key) || { count: 0, issueType };
    existing.count += 1;
    subjectCounts.set(key, existing);
  }

  const topRecurringIssues = Array.from(subjectCounts.entries())
    .map(([key, data]) => ({
      subject: key.split(":::")[0],
      count: data.count,
      issueType: data.issueType,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Handler performance
  const handlerGroups = new Map<
    string,
    { escalationsHandled: number; totalMinutes: number; resolvedCount: number }
  >();
  for (const esc of escalations) {
    const handler = esc.routedTo || esc.assignedTo || "Unassigned";
    const existing = handlerGroups.get(handler) || {
      escalationsHandled: 0,
      totalMinutes: 0,
      resolvedCount: 0,
    };
    existing.escalationsHandled += 1;

    if (esc.resolvedAt && esc.createdAt) {
      const resolutionMinutes = (esc.resolvedAt.getTime() - esc.createdAt.getTime()) / (1000 * 60);
      existing.totalMinutes += resolutionMinutes;
      existing.resolvedCount += 1;
    }
    handlerGroups.set(handler, existing);
  }

  const handlerPerformance = Array.from(handlerGroups.entries()).map(([handler, data]) => ({
    handler,
    escalationsHandled: data.escalationsHandled,
    avgResolutionMinutes:
      data.resolvedCount > 0 ? Math.round(data.totalMinutes / data.resolvedCount) : 0,
  }));

  // SLA compliance
  const total = escalations.length;
  const breached = escalations.filter((e) => e.slaBreached).length;
  const withinSla = total - breached;
  const complianceRate = total > 0 ? Math.round((withinSla / total) * 100) : 100;

  // Summary
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const openEscalations = escalations.filter(
    (e) => !["resolved", "closed", "rejected"].includes(e.status || ""),
  ).length;
  const resolvedThisMonth = resolvedEscalations.filter(
    (e) => e.resolvedAt && e.resolvedAt >= startOfMonth,
  ).length;

  const totalResolutionMinutes = resolvedEscalations.reduce((sum, esc) => {
    return sum + (esc.resolvedAt!.getTime() - esc.createdAt!.getTime()) / (1000 * 60);
  }, 0);
  const avgResolutionMinutes =
    resolvedEscalations.length > 0
      ? Math.round(totalResolutionMinutes / resolvedEscalations.length)
      : 0;

  return {
    avgResolutionTimeByIssueType,
    escalationVolumeTrends,
    topRecurringIssues,
    handlerPerformance,
    slaCompliance: { total, withinSla, breached, complianceRate },
    summary: { totalEscalations: total, openEscalations, resolvedThisMonth, avgResolutionMinutes },
  };
}

export async function getRegulatoryUpdateAcknowledgements(
  userId: string,
): Promise<RegulatoryUpdateAcknowledgement[]> {
  return await db
    .select()
    .from(regulatoryUpdateAcknowledgements)
    .where(eq(regulatoryUpdateAcknowledgements.userId, userId))
    .orderBy(desc(regulatoryUpdateAcknowledgements.acknowledgedAt));
}

export async function getRegulatoryUpdateAcknowledgementsByFramework(
  userId: string,
  frameworkId: string,
): Promise<RegulatoryUpdateAcknowledgement | undefined> {
  const [ack] = await db
    .select()
    .from(regulatoryUpdateAcknowledgements)
    .where(
      and(
        eq(regulatoryUpdateAcknowledgements.userId, userId),
        eq(regulatoryUpdateAcknowledgements.frameworkId, frameworkId),
      ),
    );
  return ack;
}

export async function createRegulatoryUpdateAcknowledgement(
  data: InsertRegulatoryUpdateAcknowledgement,
): Promise<RegulatoryUpdateAcknowledgement> {
  const [ack] = await db
    .insert(regulatoryUpdateAcknowledgements)
    .values(data)
    .onConflictDoUpdate({
      target: [
        regulatoryUpdateAcknowledgements.userId,
        regulatoryUpdateAcknowledgements.frameworkId,
        regulatoryUpdateAcknowledgements.updateReferenceDate,
      ],
      set: { acknowledgedAt: new Date() },
    })
    .returning()
    .returning();
  return ack;
}

export async function getResellerManagedClients(
  resellerId: string,
): Promise<ResellerManagedClient[]> {
  return await db
    .select()
    .from(resellerManagedClients)
    .where(eq(resellerManagedClients.resellerId, resellerId))
    .orderBy(desc(resellerManagedClients.createdAt));
}

export async function getResellerManagedClient(
  id: string,
  resellerId: string,
): Promise<ResellerManagedClient | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [client] = await db
    .select()
    .from(resellerManagedClients)
    .where(
      and(eq(resellerManagedClients.id, id), eq(resellerManagedClients.resellerId, resellerId)),
    );
  return client;
}

export async function createResellerManagedClient(
  resellerId: string,
  data: InsertResellerManagedClient,
): Promise<ResellerManagedClient> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [client] = await db
    .insert(resellerManagedClients)
    .values({ ...data, resellerId })
    .returning();
  return client;
}

export async function updateResellerManagedClient(
  id: string,
  resellerId: string,
  data: Partial<ResellerManagedClient>,
): Promise<ResellerManagedClient | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [updated] = await db
    .update(resellerManagedClients)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(resellerManagedClients.id, id), eq(resellerManagedClients.resellerId, resellerId)),
    )
    .returning();
  return updated;
}

export async function deleteResellerManagedClient(
  id: string,
  resellerId: string,
): Promise<boolean> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [deleted] = await db
    .delete(resellerManagedClients)
    .where(
      and(eq(resellerManagedClients.id, id), eq(resellerManagedClients.resellerId, resellerId)),
    )
    .returning();
  return !!deleted;
}

export async function getResellerOnboardingProgress(
  clientId: string,
  resellerId: string,
): Promise<ResellerOnboardingProgress[]> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(resellerOnboardingProgress)
    .where(
      and(
        eq(resellerOnboardingProgress.clientId, clientId),
        eq(resellerOnboardingProgress.resellerId, resellerId),
      ),
    )
    .orderBy(resellerOnboardingProgress.phase, resellerOnboardingProgress.stepOrder);
}

export async function getResellerOnboardingProgressItem(
  id: string,
  resellerId: string,
): Promise<ResellerOnboardingProgress | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [item] = await db
    .select()
    .from(resellerOnboardingProgress)
    .where(
      and(
        eq(resellerOnboardingProgress.id, id),
        eq(resellerOnboardingProgress.resellerId, resellerId),
      ),
    );
  return item;
}

export async function createResellerOnboardingProgress(
  resellerId: string,
  data: InsertResellerOnboardingProgress,
): Promise<ResellerOnboardingProgress> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [item] = await db
    .insert(resellerOnboardingProgress)
    .values({ ...data, resellerId })
    .returning();
  return item;
}

export async function updateResellerOnboardingProgress(
  id: string,
  resellerId: string,
  data: Partial<ResellerOnboardingProgress>,
): Promise<ResellerOnboardingProgress | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [updated] = await db
    .update(resellerOnboardingProgress)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(resellerOnboardingProgress.id, id),
        eq(resellerOnboardingProgress.resellerId, resellerId),
      ),
    )
    .returning();
  return updated;
}

export async function deleteResellerOnboardingProgress(
  id: string,
  resellerId: string,
): Promise<boolean> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [deleted] = await db
    .delete(resellerOnboardingProgress)
    .where(
      and(
        eq(resellerOnboardingProgress.id, id),
        eq(resellerOnboardingProgress.resellerId, resellerId),
      ),
    )
    .returning();
  return !!deleted;
}

export async function upsertResellerOnboardingProgress(
  clientId: string,
  resellerId: string,
  data: {
    phaseId: string;
    stepId: string;
    stepTitle: string;
    isCompleted: boolean;
    notes?: string;
  },
): Promise<ResellerOnboardingProgress> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [existing] = await db
    .select()
    .from(resellerOnboardingProgress)
    .where(
      and(
        eq(resellerOnboardingProgress.clientId, clientId),
        eq(resellerOnboardingProgress.resellerId, resellerId),
        eq(resellerOnboardingProgress.stepId, data.stepId),
      ),
    )
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(resellerOnboardingProgress)
      .set({
        isCompleted: data.isCompleted,
        completedAt: data.isCompleted ? new Date() : null,
        notes: data.notes ?? existing.notes,
        updatedAt: new Date(),
      })
      .where(eq(resellerOnboardingProgress.id, existing.id))
      .returning();
    return updated;
  } else {
    const [created] = await db
      .insert(resellerOnboardingProgress)
      .values({
        clientId,
        resellerId,
        phase: data.phaseId,
        stepId: data.stepId,
        stepTitle: data.stepTitle,
        isCompleted: data.isCompleted,
        completedAt: data.isCompleted ? new Date() : null,
        notes: data.notes,
      })
      .returning();
    return created;
  }
}

export async function getResellerGovernanceConfigs(
  clientId: string,
  resellerId: string,
): Promise<ResellerGovernanceConfig[]> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(resellerGovernanceConfigs)
    .where(
      and(
        eq(resellerGovernanceConfigs.clientId, clientId),
        eq(resellerGovernanceConfigs.resellerId, resellerId),
      ),
    )
    .orderBy(desc(resellerGovernanceConfigs.version));
}

export async function getResellerGovernanceConfig(
  id: string,
  resellerId: string,
): Promise<ResellerGovernanceConfig | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(resellerGovernanceConfigs)
    .where(
      and(
        eq(resellerGovernanceConfigs.id, id),
        eq(resellerGovernanceConfigs.resellerId, resellerId),
      ),
    );
  return config;
}

export async function getActiveResellerGovernanceConfig(
  clientId: string,
  resellerId: string,
): Promise<ResellerGovernanceConfig | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [config] = await db
    .select()
    .from(resellerGovernanceConfigs)
    .where(
      and(
        eq(resellerGovernanceConfigs.clientId, clientId),
        eq(resellerGovernanceConfigs.resellerId, resellerId),
        eq(resellerGovernanceConfigs.isActive, true),
      ),
    );
  return config;
}

export async function createResellerGovernanceConfig(
  resellerId: string,
  data: InsertResellerGovernanceConfig,
): Promise<ResellerGovernanceConfig> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [config] = await db
    .insert(resellerGovernanceConfigs)
    .values({ ...data, resellerId })
    .returning();
  return config;
}

export async function updateResellerGovernanceConfig(
  id: string,
  resellerId: string,
  data: Partial<ResellerGovernanceConfig>,
): Promise<ResellerGovernanceConfig | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [updated] = await db
    .update(resellerGovernanceConfigs)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(resellerGovernanceConfigs.id, id),
        eq(resellerGovernanceConfigs.resellerId, resellerId),
      ),
    )
    .returning();
  return updated;
}

export async function getResellerClientHealthSnapshots(
  clientId: string,
  resellerId: string,
): Promise<ResellerClientHealthSnapshot[]> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(resellerClientHealthSnapshots)
    .where(
      and(
        eq(resellerClientHealthSnapshots.clientId, clientId),
        eq(resellerClientHealthSnapshots.resellerId, resellerId),
      ),
    )
    .orderBy(desc(resellerClientHealthSnapshots.snapshotDate));
}

export async function getResellerClientHealthSnapshot(
  id: string,
  resellerId: string,
): Promise<ResellerClientHealthSnapshot | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [snapshot] = await db
    .select()
    .from(resellerClientHealthSnapshots)
    .where(
      and(
        eq(resellerClientHealthSnapshots.id, id),
        eq(resellerClientHealthSnapshots.resellerId, resellerId),
      ),
    );
  return snapshot;
}

export async function getLatestResellerClientHealthSnapshot(
  clientId: string,
  resellerId: string,
): Promise<ResellerClientHealthSnapshot | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [snapshot] = await db
    .select()
    .from(resellerClientHealthSnapshots)
    .where(
      and(
        eq(resellerClientHealthSnapshots.clientId, clientId),
        eq(resellerClientHealthSnapshots.resellerId, resellerId),
      ),
    )
    .orderBy(desc(resellerClientHealthSnapshots.snapshotDate))
    .limit(1);
  return snapshot;
}

export async function createResellerClientHealthSnapshot(
  resellerId: string,
  data: InsertResellerClientHealthSnapshot,
): Promise<ResellerClientHealthSnapshot> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [snapshot] = await db
    .insert(resellerClientHealthSnapshots)
    .values({ ...data, resellerId })
    .returning();
  return snapshot;
}

export async function getResellerAuditorAccessList(
  clientId: string,
  resellerId: string,
): Promise<ResellerAuditorAccess[]> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(resellerAuditorAccess)
    .where(
      and(
        eq(resellerAuditorAccess.clientId, clientId),
        eq(resellerAuditorAccess.resellerId, resellerId),
      ),
    )
    .orderBy(desc(resellerAuditorAccess.grantedAt));
}

export async function getResellerAuditorAccess(
  id: string,
  resellerId: string,
): Promise<ResellerAuditorAccess | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [access] = await db
    .select()
    .from(resellerAuditorAccess)
    .where(and(eq(resellerAuditorAccess.id, id), eq(resellerAuditorAccess.resellerId, resellerId)));
  return access;
}

export async function createResellerAuditorAccess(
  resellerId: string,
  data: InsertResellerAuditorAccess,
): Promise<ResellerAuditorAccess> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [access] = await db
    .insert(resellerAuditorAccess)
    .values({ ...data, resellerId })
    .returning();
  return access;
}

export async function updateResellerAuditorAccess(
  id: string,
  resellerId: string,
  data: Partial<ResellerAuditorAccess>,
): Promise<ResellerAuditorAccess | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [updated] = await db
    .update(resellerAuditorAccess)
    .set({ ...data })
    .where(and(eq(resellerAuditorAccess.id, id), eq(resellerAuditorAccess.resellerId, resellerId)))
    .returning();
  return updated;
}

export async function revokeResellerAuditorAccess(
  id: string,
  resellerId: string,
  revokedBy: string,
): Promise<ResellerAuditorAccess | undefined> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [revoked] = await db
    .update(resellerAuditorAccess)
    .set({ revokedAt: new Date(), revokedBy })
    .where(and(eq(resellerAuditorAccess.id, id), eq(resellerAuditorAccess.resellerId, resellerId)))
    .returning();
  return revoked;
}

export async function getResellerAuditorActivity(
  clientId: string,
  resellerId: string,
): Promise<ResellerAuditorActivity[]> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(resellerAuditorActivity)
    .where(
      and(
        eq(resellerAuditorActivity.clientId, clientId),
        eq(resellerAuditorActivity.resellerId, resellerId),
      ),
    )
    .orderBy(desc(resellerAuditorActivity.timestamp));
}

export async function getResellerAuditorActivityByAccess(
  accessId: string,
  resellerId: string,
): Promise<ResellerAuditorActivity[]> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(resellerAuditorActivity)
    .where(
      and(
        eq(resellerAuditorActivity.accessId, accessId),
        eq(resellerAuditorActivity.resellerId, resellerId),
      ),
    )
    .orderBy(desc(resellerAuditorActivity.timestamp));
}

export async function createResellerAuditorActivity(
  resellerId: string,
  data: InsertResellerAuditorActivity,
): Promise<ResellerAuditorActivity> {
  if (!resellerId) throw new Error("resellerId is required for Rule 6 compliance");
  const [activity] = await db
    .insert(resellerAuditorActivity)
    .values({ ...data, resellerId })
    .returning();
  return activity;
}

export async function getJourneyProgressByOrg(
  orgProfileId: string,
): Promise<JourneyProgress | undefined> {
  const [progress] = await db
    .select()
    .from(journeyProgress)
    .where(eq(journeyProgress.orgProfileId, orgProfileId));
  return progress;
}

export async function createJourneyProgress(
  orgProfileId: string,
  data: InsertJourneyProgress,
): Promise<JourneyProgress> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [progress] = await db
    .insert(journeyProgress)
    .values({ ...data, orgProfileId })
    .returning();
  return progress;
}

export async function updateJourneyProgress(
  id: string,
  orgProfileId: string,
  data: Partial<JourneyProgress>,
): Promise<JourneyProgress | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(journeyProgress)
    .set({ ...data, updatedAt: new Date(), lastActivityAt: new Date() })
    .where(and(eq(journeyProgress.id, id), eq(journeyProgress.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function completeJourneyStep(
  orgProfileId: string,
  data: InsertJourneyStepCompletion,
): Promise<JourneyStepCompletion> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [completion] = await db
    .insert(journeyStepCompletions)
    .values({ ...data, orgProfileId })
    .returning();
  return completion;
}

export async function getJourneyStepCompletions(
  orgProfileId: string,
  journeyProgressId: string,
): Promise<JourneyStepCompletion[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return await db
    .select()
    .from(journeyStepCompletions)
    .where(
      and(
        eq(journeyStepCompletions.journeyProgressId, journeyProgressId),
        eq(journeyStepCompletions.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(journeyStepCompletions.completedAt);
}

export async function createEcosystemSyncRun(
  partnerId: string,
  data: InsertEcosystemSyncRun,
): Promise<EcosystemSyncRun> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [run] = await db
    .insert(ecosystemSyncRuns)
    .values({ ...data, partnerId })
    .returning();
  return run;
}

export async function updateEcosystemSyncRun(
  id: string,
  partnerId: string,
  data: Partial<EcosystemSyncRun>,
): Promise<EcosystemSyncRun | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [updated] = await db
    .update(ecosystemSyncRuns)
    .set(data)
    .where(and(eq(ecosystemSyncRuns.id, id), eq(ecosystemSyncRuns.partnerId, partnerId)))
    .returning();
  return updated;
}

export async function getLatestEcosystemSyncRun(
  partnerId: string,
): Promise<EcosystemSyncRun | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [run] = await db
    .select()
    .from(ecosystemSyncRuns)
    .where(eq(ecosystemSyncRuns.partnerId, partnerId))
    .orderBy(desc(ecosystemSyncRuns.startedAt))
    .limit(1);
  return run;
}

export async function getEcosystemSyncRun(
  id: string,
  partnerId: string,
): Promise<EcosystemSyncRun | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [run] = await db
    .select()
    .from(ecosystemSyncRuns)
    .where(and(eq(ecosystemSyncRuns.id, id), eq(ecosystemSyncRuns.partnerId, partnerId)));
  return run;
}

export async function getEcosystemSyncRuns(
  partnerId: string,
  limit: number = 20,
): Promise<EcosystemSyncRun[]> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(ecosystemSyncRuns)
    .where(eq(ecosystemSyncRuns.partnerId, partnerId))
    .orderBy(desc(ecosystemSyncRuns.startedAt))
    .limit(limit);
}

export async function createSyncFinding(
  partnerId: string,
  data: InsertSyncFinding,
): Promise<SyncFinding> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  // Verification: Ensure the sync run belongs to the partner
  const [run] = await db
    .select()
    .from(ecosystemSyncRuns)
    .where(
      and(eq(ecosystemSyncRuns.id, data.syncRunId), eq(ecosystemSyncRuns.partnerId, partnerId)),
    );
  if (!run) throw new Error("Invalid syncRunId or cross-tenant access denied");

  const [finding] = await db.insert(syncFindings).values(data).returning();
  return finding;
}

export async function getUnresolvedSyncFindings(partnerId: string): Promise<SyncFinding[]> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(syncFindings)
    .innerJoin(ecosystemSyncRuns, eq(syncFindings.syncRunId, ecosystemSyncRuns.id))
    .where(and(eq(syncFindings.isResolved, false), eq(ecosystemSyncRuns.partnerId, partnerId)))
    .orderBy(desc(syncFindings.createdAt));
}

export async function getSyncFindingsBySyncRun(
  syncRunId: string,
  partnerId: string,
): Promise<SyncFinding[]> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  return await db
    .select()
    .from(syncFindings)
    .innerJoin(ecosystemSyncRuns, eq(syncFindings.syncRunId, ecosystemSyncRuns.id))
    .where(and(eq(syncFindings.syncRunId, syncRunId), eq(ecosystemSyncRuns.partnerId, partnerId)))
    .orderBy(desc(syncFindings.createdAt));
}

export async function resolveSyncFinding(
  id: string,
  partnerId: string,
  resolvedById: string,
  notes?: string,
): Promise<SyncFinding | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");

  // Verify ownership via sync run join
  const [existing] = await db
    .select()
    .from(syncFindings)
    .innerJoin(ecosystemSyncRuns, eq(syncFindings.syncRunId, ecosystemSyncRuns.id))
    .where(and(eq(syncFindings.id, id), eq(ecosystemSyncRuns.partnerId, partnerId)));

  if (!existing) return undefined;

  const [resolved] = await db
    .update(syncFindings)
    .set({
      isResolved: true,
      resolvedAt: new Date(),
      resolvedById,
      resolutionNotes: notes,
    })
    .where(eq(syncFindings.id, id))
    .returning();
  return resolved;
}

export async function getSyncFinding(
  id: string,
  partnerId: string,
): Promise<SyncFinding | undefined> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const [finding] = await db
    .select({
      id: syncFindings.id,
      syncRunId: syncFindings.syncRunId,
      type: syncFindings.type,
      resourceIdentifier: syncFindings.resourceIdentifier,
      description: syncFindings.description,
      severity: syncFindings.severity,
      isResolved: syncFindings.isResolved,
      resolvedAt: syncFindings.resolvedAt,
      resolvedById: syncFindings.resolvedById,
      resolutionNotes: syncFindings.resolutionNotes,
      createdAt: syncFindings.createdAt,
    })
    .from(syncFindings)
    .innerJoin(ecosystemSyncRuns, eq(syncFindings.syncRunId, ecosystemSyncRuns.id))
    .where(and(eq(syncFindings.id, id), eq(ecosystemSyncRuns.partnerId, partnerId)));
  return finding;
}

export async function getIxbrlWhitePapers(organizationId: string): Promise<IxbrlWhitePaper[]> {
  return await db
    .select()
    .from(ixbrlWhitePapers)
    .where(eq(ixbrlWhitePapers.organizationId, organizationId))
    .orderBy(desc(ixbrlWhitePapers.createdAt));
}

export async function getIxbrlWhitePaper(
  id: string,
  organizationId: string,
): Promise<IxbrlWhitePaper | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [paper] = await db
    .select()
    .from(ixbrlWhitePapers)
    .where(and(eq(ixbrlWhitePapers.id, id), eq(ixbrlWhitePapers.organizationId, organizationId)));
  return paper;
}

export async function createIxbrlWhitePaper(
  organizationId: string,
  data: InsertIxbrlWhitePaper,
): Promise<IxbrlWhitePaper> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [paper] = await db
    .insert(ixbrlWhitePapers)
    .values({ ...data, organizationId })
    .returning();
  return paper;
}

export async function updateIxbrlWhitePaper(
  id: string,
  organizationId: string,
  data: Partial<IxbrlWhitePaper>,
): Promise<IxbrlWhitePaper | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(ixbrlWhitePapers)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(ixbrlWhitePapers.id, id), eq(ixbrlWhitePapers.organizationId, organizationId)))
    .returning();
  return updated;
}

export async function getIxbrlValidationResults(
  whitePaperId: string,
  organizationId: string,
): Promise<IxbrlValidationResult[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(ixbrlValidationResults)
    .innerJoin(ixbrlWhitePapers, eq(ixbrlValidationResults.whitePaperId, ixbrlWhitePapers.id))
    .where(
      and(
        eq(ixbrlValidationResults.whitePaperId, whitePaperId),
        eq(ixbrlWhitePapers.organizationId, organizationId),
      ),
    )
    .orderBy(desc(ixbrlValidationResults.createdAt));
}

export async function createIxbrlValidationResult(
  organizationId: string,
  data: InsertIxbrlValidationResult,
): Promise<IxbrlValidationResult> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  // Verification
  const [paper] = await db
    .select()
    .from(ixbrlWhitePapers)
    .where(
      and(
        eq(ixbrlWhitePapers.id, data.whitePaperId),
        eq(ixbrlWhitePapers.organizationId, organizationId),
      ),
    );
  if (!paper) throw new Error("Invalid whitePaperId or cross-tenant access denied");

  const [result] = await db.insert(ixbrlValidationResults).values(data).returning();
  return result;
}

export async function deleteIxbrlValidationResults(
  whitePaperId: string,
  organizationId: string,
): Promise<void> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [paper] = await db
    .select()
    .from(ixbrlWhitePapers)
    .where(
      and(
        eq(ixbrlWhitePapers.id, whitePaperId),
        eq(ixbrlWhitePapers.organizationId, organizationId),
      ),
    );
  if (!paper) return;

  await db
    .delete(ixbrlValidationResults)
    .where(eq(ixbrlValidationResults.whitePaperId, whitePaperId));
}

export async function deleteIxbrlWhitePaper(id: string, organizationId: string): Promise<boolean> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [paper] = await db
    .select()
    .from(ixbrlWhitePapers)
    .where(and(eq(ixbrlWhitePapers.id, id), eq(ixbrlWhitePapers.organizationId, organizationId)));
  if (!paper) return false;

  await db.delete(ixbrlValidationResults).where(eq(ixbrlValidationResults.whitePaperId, id));
  await db.delete(ixbrlValidationRuns).where(eq(ixbrlValidationRuns.whitePaperId, id));
  const result = await db.delete(ixbrlWhitePapers).where(eq(ixbrlWhitePapers.id, id)).returning();
  return result.length > 0;
}

export async function getIxbrlValidationRuns(
  whitePaperId: string,
  organizationId: string,
): Promise<IxbrlValidationRun[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(ixbrlValidationRuns)
    .innerJoin(ixbrlWhitePapers, eq(ixbrlValidationRuns.whitePaperId, ixbrlWhitePapers.id))
    .where(
      and(
        eq(ixbrlValidationRuns.whitePaperId, whitePaperId),
        eq(ixbrlWhitePapers.organizationId, organizationId),
      ),
    )
    .orderBy(desc(ixbrlValidationRuns.runAt));
}

export async function getIxbrlValidationRun(
  id: string,
  organizationId: string,
): Promise<IxbrlValidationRun | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [run] = await db
    .select({
      id: ixbrlValidationRuns.id,
      whitePaperId: ixbrlValidationRuns.whitePaperId,
      runAt: ixbrlValidationRuns.runAt,
      status: ixbrlValidationRuns.status,
      errorMessage: ixbrlValidationRuns.errorMessage,
    })
    .from(ixbrlValidationRuns)
    .innerJoin(ixbrlWhitePapers, eq(ixbrlValidationRuns.whitePaperId, ixbrlWhitePapers.id))
    .where(
      and(eq(ixbrlValidationRuns.id, id), eq(ixbrlWhitePapers.organizationId, organizationId)),
    );
  return run;
}

export async function createIxbrlValidationRun(
  organizationId: string,
  data: InsertIxbrlValidationRun,
): Promise<IxbrlValidationRun> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [paper] = await db
    .select()
    .from(ixbrlWhitePapers)
    .where(
      and(
        eq(ixbrlWhitePapers.id, data.whitePaperId),
        eq(ixbrlWhitePapers.organizationId, organizationId),
      ),
    );
  if (!paper) throw new Error("Invalid whitePaperId or cross-tenant access denied");

  const [run] = await db.insert(ixbrlValidationRuns).values(data).returning();
  return run;
}

export async function updateIxbrlValidationRun(
  id: string,
  organizationId: string,
  data: Partial<IxbrlValidationRun>,
): Promise<IxbrlValidationRun | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(ixbrlValidationRuns)
    .innerJoin(ixbrlWhitePapers, eq(ixbrlValidationRuns.whitePaperId, ixbrlWhitePapers.id))
    .where(
      and(eq(ixbrlValidationRuns.id, id), eq(ixbrlWhitePapers.organizationId, organizationId)),
    );

  if (!existing) return undefined;

  const [updated] = await db
    .update(ixbrlValidationRuns)
    .set(data)
    .where(eq(ixbrlValidationRuns.id, id))
    .returning();
  return updated;
}

export async function getValidationHistory(
  organizationId: string,
): Promise<Array<{ whitePaper: IxbrlWhitePaper; runs: IxbrlValidationRun[] }>> {
  const whitePapers = await getIxbrlWhitePapers(organizationId);
  const history = await Promise.all(
    whitePapers.map(async (wp) => ({
      whitePaper: wp,
      runs: await getIxbrlValidationRuns(wp.id, organizationId),
    })),
  );
  return history;
}

export async function getCarfReports(organizationId: string): Promise<CarfReport[]> {
  return await db
    .select()
    .from(carfReports)
    .where(eq(carfReports.organizationId, organizationId))
    .orderBy(desc(carfReports.createdAt));
}

export async function getCarfReport(
  id: string,
  organizationId: string,
): Promise<CarfReport | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, id), eq(carfReports.organizationId, organizationId)));
  return report;
}

export async function createCarfReport(
  organizationId: string,
  data: InsertCarfReport,
): Promise<CarfReport> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [report] = await db
    .insert(carfReports)
    .values({ ...data, organizationId })
    .returning();
  return report;
}

export async function updateCarfReport(
  id: string,
  organizationId: string,
  data: Partial<CarfReport>,
): Promise<CarfReport | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [updated] = await db
    .update(carfReports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(carfReports.id, id), eq(carfReports.organizationId, organizationId)))
    .returning();
  return updated;
}

export async function getCarfTransactions(
  reportId: string,
  organizationId: string,
): Promise<CarfTransaction[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(carfTransactions)
    .innerJoin(carfReports, eq(carfTransactions.reportId, carfReports.id))
    .where(
      and(eq(carfTransactions.reportId, reportId), eq(carfReports.organizationId, organizationId)),
    )
    .orderBy(desc(carfTransactions.timestamp));
}

export async function createCarfTransaction(
  organizationId: string,
  data: InsertCarfTransaction,
): Promise<CarfTransaction> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data.reportId), eq(carfReports.organizationId, organizationId)));
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  const [transaction] = await db.insert(carfTransactions).values(data).returning();
  return transaction;
}

export async function createCarfTransactions(
  organizationId: string,
  data: InsertCarfTransaction[],
): Promise<CarfTransaction[]> {
  if (data.length === 0) return [];
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  // Basic verification for bulk: first item
  const [report] = await db
    .select()
    .from(carfReports)
    .where(
      and(eq(carfReports.id, data[0].reportId), eq(carfReports.organizationId, organizationId)),
    );
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  return await db.insert(carfTransactions).values(data).returning();
}

export async function getCarfTaxObligations(
  reportId: string,
  organizationId: string,
): Promise<CarfTaxObligation[]> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  return await db
    .select()
    .from(carfTaxObligations)
    .innerJoin(carfReports, eq(carfTaxObligations.reportId, carfReports.id))
    .where(
      and(
        eq(carfTaxObligations.reportId, reportId),
        eq(carfReports.organizationId, organizationId),
      ),
    )
    .orderBy(desc(carfTaxObligations.dueDate));
}

export async function createCarfTaxObligation(
  organizationId: string,
  data: InsertCarfTaxObligation,
): Promise<CarfTaxObligation> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data.reportId), eq(carfReports.organizationId, organizationId)));
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  const [obligation] = await db.insert(carfTaxObligations).values(data).returning();
  return obligation;
}

export async function createCarfTaxObligations(
  organizationId: string,
  data: InsertCarfTaxObligation[],
): Promise<CarfTaxObligation[]> {
  if (data.length === 0) return [];
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(
      and(eq(carfReports.id, data[0].reportId), eq(carfReports.organizationId, organizationId)),
    );
  if (!report) throw new Error("Invalid reportId or cross-tenant access denied");

  return await db.insert(carfTaxObligations).values(data).returning();
}

export async function updateCarfTaxObligation(
  id: string,
  organizationId: string,
  data: Partial<CarfTaxObligation>,
): Promise<CarfTaxObligation | undefined> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(carfTaxObligations)
    .innerJoin(carfReports, eq(carfTaxObligations.reportId, carfReports.id))
    .where(and(eq(carfTaxObligations.id, id), eq(carfReports.organizationId, organizationId)));

  if (!existing) return undefined;

  const [updated] = await db
    .update(carfTaxObligations)
    .set(data)
    .where(eq(carfTaxObligations.id, id))
    .returning();
  return updated;
}

export async function deleteCarfTaxObligationsByReport(
  reportId: string,
  organizationId: string,
): Promise<void> {
  if (!organizationId) throw new Error("organizationId is required for Rule 6 compliance");

  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, reportId), eq(carfReports.organizationId, organizationId)));
  if (!report) return;

  await db.delete(carfTaxObligations).where(eq(carfTaxObligations.reportId, reportId));
}

export async function getPartnerBrandingConfig(
  partnerId: string,
  observerPartnerId?: string,
): Promise<PartnerBrandingConfig | undefined> {
  if (observerPartnerId && partnerId !== observerPartnerId) {
    logger.warn(
      `[Security] Potential cross-tenant branding access: observer ${observerPartnerId} requested ${partnerId}`,
    );
    throw new Error("Cross-tenant branding access denied");
  }
  const [config] = await db
    .select()
    .from(partnerBrandingConfigs)
    .where(eq(partnerBrandingConfigs.partnerId, partnerId));
  return config;
}

export async function upsertPartnerBrandingConfig(
  partnerId: string,
  data: InsertPartnerBrandingConfig,
): Promise<PartnerBrandingConfig> {
  if (!partnerId) throw new Error("partnerId is required for Rule 6 compliance");
  const existing = await getPartnerBrandingConfig(partnerId);
  if (existing) {
    const [updated] = await db
      .update(partnerBrandingConfigs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(partnerBrandingConfigs.partnerId, partnerId))
      .returning();
    return updated;
  } else {
    const [created] = await db
      .insert(partnerBrandingConfigs)
      .values({ ...data, partnerId })
      .returning();
    return created;
  }
}
