import { db, withTenantRLS, withPlatformContext } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { logger } from "../logger";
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
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(resellerPartners).orderBy(desc(resellerPartners.createdAt));
    });
}

export async function getResellerPartnerByCode(code: string): Promise<ResellerPartner | undefined> {
    return await withPlatformContext(async (tx) => {
      const [partner] = await tx.select().from(resellerPartners).where(eq(resellerPartners.partnerCode, code));
      return await partner;
    });
}

export async function getResellerPartnerByUserId(userId: string): Promise<ResellerPartner | undefined> {
    return await withPlatformContext(async (tx) => {
      const [partner] = await tx.select().from(resellerPartners).where(eq(resellerPartners.userId, userId));
      return await partner;
    });
}

export async function createResellerPartner(data: InsertResellerPartner): Promise<ResellerPartner> {
    return await withPlatformContext(async (tx) => {
      const [partner] = await tx.insert(resellerPartners).values(data).returning();
      return await partner;
    });
}

export async function getResellerClientSubmissions(): Promise<ResellerClientSubmission[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(resellerClientSubmissions).orderBy(desc(resellerClientSubmissions.createdAt));
    });
}

export async function getResellerClientSubmission(id: string): Promise<ResellerClientSubmission | undefined> {
    return await withPlatformContext(async (tx) => {
      const [submission] = await tx.select().from(resellerClientSubmissions).where(eq(resellerClientSubmissions.id, id));
      return await submission;
    });
}

export async function getResellerClientSubmissionsByPartner(partnerId: string): Promise<ResellerClientSubmission[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(resellerClientSubmissions).where(eq(resellerClientSubmissions.resellerId, partnerId)).orderBy(desc(resellerClientSubmissions.createdAt));
    });
}

export async function createResellerClientSubmission(data: InsertResellerClientSubmission & { submissionNumber: string }): Promise<ResellerClientSubmission> {
    return await withPlatformContext(async (tx) => {
      const [submission] = await tx.insert(resellerClientSubmissions).values(data).returning();
      return await submission;
    });
}

export async function updateResellerClientSubmission(id: string, data: Partial<ResellerClientSubmission>): Promise<ResellerClientSubmission | undefined> {
    return await withPlatformContext(async (tx) => {
      const [submission] = await tx.update(resellerClientSubmissions).set({ ...data, updatedAt: new Date() }).where(eq(resellerClientSubmissions.id, id)).returning();
      return await submission;
    });
}

export async function getResellerPartner(id: string): Promise<ResellerPartner | undefined> {
    return await withPlatformContext(async (tx) => {
      const [partner] = await tx.select().from(resellerPartners).where(eq(resellerPartners.id, id));
      return await partner;
    });
}

export async function updateResellerPartner(id: string, data: Partial<ResellerPartner>): Promise<ResellerPartner | undefined> {
    return await withPlatformContext(async (tx) => {
      const [partner] = await tx.update(resellerPartners).set({ ...data, updatedAt: new Date() }).where(eq(resellerPartners.id, id)).returning();
      return await partner;
    });
}

export async function getPartnerCommissions(partnerId?: string): Promise<PartnerCommission[]> {
    return await withPlatformContext(async (tx) => {
      if (partnerId) {
        return await tx.select().from(partnerCommissions).where(eq(partnerCommissions.partnerId, partnerId)).orderBy(desc(partnerCommissions.createdAt));
      }
      return await tx.select().from(partnerCommissions).orderBy(desc(partnerCommissions.createdAt));
    });
}

export async function createPartnerCommission(data: InsertPartnerCommission): Promise<PartnerCommission> {
    return await withPlatformContext(async (tx) => {
      const [commission] = await tx.insert(partnerCommissions).values(data).returning();
      return await commission;
    });
}

export async function updateCommissionStatus(id: string, status: string, approvedBy?: string): Promise<PartnerCommission | undefined> {
    return await withPlatformContext(async (tx) => {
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
      const [commission] = await tx.update(partnerCommissions).set(updateData).where(eq(partnerCommissions.id, id)).returning();
      return await commission;
    });
}

export async function getPartnerDealsByPartner(partnerId: string): Promise<PartnerDeal[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(partnerDeals).where(eq(partnerDeals.partnerId, partnerId)).orderBy(desc(partnerDeals.registeredAt));
    });
}

export async function createPartnerDeal(data: InsertPartnerDeal): Promise<PartnerDeal> {
    return await withPlatformContext(async (tx) => {
      const [deal] = await tx.insert(partnerDeals).values(data).returning();
      return await deal;
    });
}

export async function getPartnerTierHistory(partnerId: string): Promise<PartnerTierHistory[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(partnerTierHistory).where(eq(partnerTierHistory.partnerId, partnerId)).orderBy(desc(partnerTierHistory.createdAt));
    });
}

export async function createTierHistoryEntry(data: InsertPartnerTierHistory): Promise<PartnerTierHistory> {
    return await withPlatformContext(async (tx) => {
      const [entry] = await tx.insert(partnerTierHistory).values(data).returning();
      return await entry;
    });
}

export async function getPartnerPerformanceSnapshots(partnerId: string): Promise<PartnerPerformanceSnapshot[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(partnerPerformanceSnapshots).where(eq(partnerPerformanceSnapshots.partnerId, partnerId)).orderBy(desc(partnerPerformanceSnapshots.snapshotYear), desc(partnerPerformanceSnapshots.snapshotMonth));
    });
}

export async function createPerformanceSnapshot(data: InsertPartnerPerformanceSnapshot): Promise<PartnerPerformanceSnapshot> {
    return await withPlatformContext(async (tx) => {
      const [snapshot] = await tx.insert(partnerPerformanceSnapshots).values(data).returning();
      return await snapshot;
    });
}

export async function updateResellerPartnerTier(id: string, tier: string, updatedBy?: string): Promise<ResellerPartner | undefined> {
    return await withPlatformContext(async (tx) => {
      const partner = await getResellerPartner(id);
      if (!partner) return await undefined;

      const previousTier = partner.tier;
      const [updatedPartner] = await tx.update(resellerPartners).set({ 
        tier: tier as any, 
        updatedAt: new Date() 
      }).where(eq(resellerPartners.id, id)).returning();

      if (updatedPartner && previousTier !== tier) {
        await createTierHistoryEntry({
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

      return await updatedPartner;
    });
}

export async function getMdfRequestsByPartner(partnerId: string): Promise<MdfRequest[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(mdfRequests).where(eq(mdfRequests.partnerId, partnerId)).orderBy(desc(mdfRequests.createdAt));
    });
}

export async function getMdfRequest(id: string): Promise<MdfRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.select().from(mdfRequests).where(eq(mdfRequests.id, id));
      return await request;
    });
}

export async function createMdfRequest(data: InsertMdfRequest): Promise<MdfRequest> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.insert(mdfRequests).values(data).returning();
      return await request;
    });
}

export async function updateMdfRequest(id: string, data: Partial<MdfRequest>): Promise<MdfRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.update(mdfRequests).set({ ...data, updatedAt: new Date() }).where(eq(mdfRequests.id, id)).returning();
      return await request;
    });
}

export async function getPartnerSpecializations(partnerId: string): Promise<PartnerSpecialization[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(partnerSpecializations).where(eq(partnerSpecializations.partnerId, partnerId)).orderBy(desc(partnerSpecializations.createdAt));
    });
}

export async function createPartnerSpecialization(data: InsertPartnerSpecialization): Promise<PartnerSpecialization> {
    return await withPlatformContext(async (tx) => {
      const [specialization] = await tx.insert(partnerSpecializations).values(data).returning();
      return await specialization;
    });
}

export async function updatePartnerSpecialization(id: string, data: Partial<PartnerSpecialization>): Promise<PartnerSpecialization | undefined> {
    return await withPlatformContext(async (tx) => {
      const [specialization] = await tx.update(partnerSpecializations).set({ ...data, updatedAt: new Date() }).where(eq(partnerSpecializations.id, id)).returning();
      return await specialization;
    });
}

export async function getQbrSessionsByPartner(partnerId: string): Promise<QbrSession[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(qbrSessions).where(eq(qbrSessions.partnerId, partnerId)).orderBy(desc(qbrSessions.createdAt));
    });
}

export async function getQbrSession(id: string): Promise<QbrSession | undefined> {
    return await withPlatformContext(async (tx) => {
      const [session] = await tx.select().from(qbrSessions).where(eq(qbrSessions.id, id));
      return await session;
    });
}

export async function createQbrSession(data: InsertQbrSession): Promise<QbrSession> {
    return await withPlatformContext(async (tx) => {
      const [session] = await tx.insert(qbrSessions).values(data).returning();
      return await session;
    });
}

export async function updateQbrSession(id: string, data: Partial<QbrSession>): Promise<QbrSession | undefined> {
    return await withPlatformContext(async (tx) => {
      const [session] = await tx.update(qbrSessions).set({ ...data, updatedAt: new Date() }).where(eq(qbrSessions.id, id)).returning();
      return await session;
    });
}

export async function getPartnerMdfBudget(partnerId: string, fiscalYear: number): Promise<PartnerMdfBudget | undefined> {
    return await withPlatformContext(async (tx) => {
      const [budget] = await tx.select().from(partnerMdfBudgets).where(and(eq(partnerMdfBudgets.partnerId, partnerId), eq(partnerMdfBudgets.fiscalYear, fiscalYear)));
      return await budget;
    });
}

export async function upsertPartnerMdfBudget(data: InsertPartnerMdfBudget): Promise<PartnerMdfBudget> {
    return await withPlatformContext(async (tx) => {
      const existing = await getPartnerMdfBudget(data.partnerId, data.fiscalYear);
      if (existing) {
        const [budget] = await tx.update(partnerMdfBudgets).set({ ...data, updatedAt: new Date() }).where(eq(partnerMdfBudgets.id, existing.id)).returning();
        return await budget;
      }
      const [budget] = await tx.insert(partnerMdfBudgets).values(data).returning();
      return await budget;
    });
}

export async function getPartnerEscalations(partnerId?: string): Promise<ResellerEscalation[]> {
    return await withPlatformContext(async (tx) => {
      if (partnerId) {
        return await tx.select().from(resellerEscalations)
          .where(eq(resellerEscalations.resellerId, partnerId))
          .orderBy(desc(resellerEscalations.createdAt));
      }
      return await tx.select().from(resellerEscalations).orderBy(desc(resellerEscalations.createdAt));
    });
}

export async function getPartnerEscalation(id: string): Promise<ResellerEscalation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [escalation] = await tx.select().from(resellerEscalations)
        .where(eq(resellerEscalations.id, id));
      return await escalation;
    });
}

export async function createPartnerEscalation(data: InsertResellerEscalation): Promise<ResellerEscalation> {
    return await withPlatformContext(async (tx) => {
      const [escalation] = await tx.insert(resellerEscalations).values({
        ...data,
        slaStartedAt: new Date(),
      }).returning();
      return await escalation;
    });
}

export async function updatePartnerEscalation(id: string, data: Partial<ResellerEscalation>): Promise<ResellerEscalation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(resellerEscalations)
        .set({ ...data, updatedAt: new Date() }).returning()
        .where(eq(resellerEscalations.id, id))
        .returning();
      return await updated;
    });
}

export async function resolvePartnerEscalation(id: string, resolvedBy: string, resolutionNotes: string): Promise<ResellerEscalation | undefined> {
    return await withPlatformContext(async (tx) => {
      const escalation = await getPartnerEscalation(id);
      if (!escalation) return await undefined;

      const resolvedAt = new Date();
      const slaBreached = escalation.slaDeadline ? resolvedAt > escalation.slaDeadline : false;

      const [updated] = await tx.update(resellerEscalations)
        .set({
          status: "resolved",
          resolvedBy,
          resolvedAt,
          resolutionNotes,
          slaBreached,
          updatedAt: new Date(),
        })
        .where(eq(resellerEscalations.id, id))
        .returning();
      return await updated;
    });
}

export async function getPartnerEscalationMetrics(partnerId?: string): Promise<{
  avgResolutionTimeByIssueType: { issueType: string; avgMinutes: number; count: number }[];
  escalationVolumeTrends: { date: string; count: number; issueType: string }[];
  topRecurringIssues: { subject: string; count: number; issueType: string }[];
  handlerPerformance: { handler: string; escalationsHandled: number; avgResolutionMinutes: number }[];
  slaCompliance: { total: number; withinSla: number; breached: number; complianceRate: number };
  summary: { totalEscalations: number; openEscalations: number; resolvedThisMonth: number; avgResolutionMinutes: number };
}> {
  const escalations = await getPartnerEscalations(partnerId);

  // Calculate average resolution time by issue type
  const resolvedEscalations = escalations.filter(e => e.resolvedAt && e.createdAt);
  const issueTypeGroups = new Map<string, { totalMinutes: number; count: number }>();
  
  for (const esc of resolvedEscalations) {
    const issueType = esc.issueType || "technical";
    const resolutionMinutes = (esc.resolvedAt!.getTime() - esc.createdAt!.getTime()) / (1000 * 60);
    
    const existing = issueTypeGroups.get(issueType) || { totalMinutes: 0, count: 0 };
    existing.totalMinutes += resolutionMinutes;
    existing.count += 1;
    issueTypeGroups.set(issueType, existing);
  }

  const avgResolutionTimeByIssueType = Array.from(issueTypeGroups.entries()).map(([issueType, data]) => ({
    issueType,
    avgMinutes: Math.round(data.totalMinutes / data.count),
    count: data.count,
  }));

  // Calculate escalation volume trends (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentEscalations = escalations.filter(e => e.createdAt && e.createdAt >= thirtyDaysAgo);
  const trendGroups = new Map<string, Map<string, number>>();
  
  for (const esc of recentEscalations) {
    const dateKey = esc.createdAt!.toISOString().split('T')[0];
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
      subject: key.split(':::')[0],
      count: data.count,
      issueType: data.issueType,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Handler performance
  const handlerGroups = new Map<string, { escalationsHandled: number; totalMinutes: number; resolvedCount: number }>();
  for (const esc of escalations) {
    const handler = esc.routedTo || esc.assignedTo || "Unassigned";
    const existing = handlerGroups.get(handler) || { escalationsHandled: 0, totalMinutes: 0, resolvedCount: 0 };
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
    avgResolutionMinutes: data.resolvedCount > 0 ? Math.round(data.totalMinutes / data.resolvedCount) : 0,
  }));

  // SLA compliance
  const total = escalations.length;
  const breached = escalations.filter(e => e.slaBreached).length;
  const withinSla = total - breached;
  const complianceRate = total > 0 ? Math.round((withinSla / total) * 100) : 100;

  // Summary
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const openEscalations = escalations.filter(e => 
    !["resolved", "closed", "rejected"].includes(e.status || "")
  ).length;
  const resolvedThisMonth = resolvedEscalations.filter(e => 
    e.resolvedAt && e.resolvedAt >= startOfMonth
  ).length;
  
  const totalResolutionMinutes = resolvedEscalations.reduce((sum, esc) => {
    return sum + (esc.resolvedAt!.getTime() - esc.createdAt!.getTime()) / (1000 * 60);
  }, 0);
  const avgResolutionMinutes = resolvedEscalations.length > 0 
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

export async function getRegulatoryUpdateAcknowledgements(userId: string): Promise<RegulatoryUpdateAcknowledgement[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(regulatoryUpdateAcknowledgements)
        .where(eq(regulatoryUpdateAcknowledgements.userId, userId))
        .orderBy(desc(regulatoryUpdateAcknowledgements.acknowledgedAt));
    });
}

export async function getRegulatoryUpdateAcknowledgementsByFramework(userId: string, frameworkId: string): Promise<RegulatoryUpdateAcknowledgement | undefined> {
    return await withPlatformContext(async (tx) => {
      const [ack] = await tx.select().from(regulatoryUpdateAcknowledgements)
        .where(and(
          eq(regulatoryUpdateAcknowledgements.userId, userId),
          eq(regulatoryUpdateAcknowledgements.frameworkId, frameworkId)
        ));
      return await ack;
    });
}

export async function createRegulatoryUpdateAcknowledgement(data: InsertRegulatoryUpdateAcknowledgement): Promise<RegulatoryUpdateAcknowledgement> {
    return await withPlatformContext(async (tx) => {
      const [ack] = await tx.insert(regulatoryUpdateAcknowledgements)
        .values(data)
        .onConflictDoUpdate({
          target: [regulatoryUpdateAcknowledgements.userId, regulatoryUpdateAcknowledgements.frameworkId, regulatoryUpdateAcknowledgements.updateReferenceDate],
          set: { acknowledgedAt: new Date() }
        }).returning()
        .returning();
      return await ack;
    });
}

export async function getResellerManagedClients(resellerId: string): Promise<ResellerManagedClient[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerManagedClients)
        .where(eq(resellerManagedClients.resellerId, resellerId))
        .orderBy(desc(resellerManagedClients.createdAt));
    });
}

export async function getResellerManagedClient(id: string): Promise<ResellerManagedClient | undefined> {
    return await withPlatformContext(async (tx) => {
      const [client] = await tx.select().from(resellerManagedClients)
        .where(eq(resellerManagedClients.id, id));
      return await client;
    });
}

export async function createResellerManagedClient(data: InsertResellerManagedClient): Promise<ResellerManagedClient> {
    return await withPlatformContext(async (tx) => {
      const [client] = await tx.insert(resellerManagedClients).values(data).returning();
      return await client;
    });
}

export async function updateResellerManagedClient(id: string, data: Partial<ResellerManagedClient>): Promise<ResellerManagedClient | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(resellerManagedClients)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(resellerManagedClients.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteResellerManagedClient(id: string): Promise<boolean> {
    return await withPlatformContext(async (tx) => {
      const [deleted] = await tx.delete(resellerManagedClients)
        .where(eq(resellerManagedClients.id, id))
        .returning();
      return await !!deleted;
    });
}

export async function getResellerOnboardingProgress(clientId: string): Promise<ResellerOnboardingProgress[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerOnboardingProgress)
        .where(eq(resellerOnboardingProgress.clientId, clientId))
        .orderBy(resellerOnboardingProgress.phase, resellerOnboardingProgress.stepOrder);
    });
}

export async function getResellerOnboardingProgressItem(id: string): Promise<ResellerOnboardingProgress | undefined> {
    return await withPlatformContext(async (tx) => {
      const [item] = await tx.select().from(resellerOnboardingProgress)
        .where(eq(resellerOnboardingProgress.id, id));
      return await item;
    });
}

export async function createResellerOnboardingProgress(data: InsertResellerOnboardingProgress): Promise<ResellerOnboardingProgress> {
    return await withPlatformContext(async (tx) => {
      const [item] = await tx.insert(resellerOnboardingProgress).values(data).returning();
      return await item;
    });
}

export async function updateResellerOnboardingProgress(id: string, data: Partial<ResellerOnboardingProgress>): Promise<ResellerOnboardingProgress | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(resellerOnboardingProgress)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(resellerOnboardingProgress.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteResellerOnboardingProgress(id: string): Promise<boolean> {
    return await withPlatformContext(async (tx) => {
      const [deleted] = await tx.delete(resellerOnboardingProgress)
        .where(eq(resellerOnboardingProgress.id, id))
        .returning();
      return await !!deleted;
    });
}

export async function upsertResellerOnboardingProgress(clientId: string, resellerId: string, data: { phaseId: string; stepId: string; stepTitle: string; isCompleted: boolean; notes?: string }): Promise<ResellerOnboardingProgress> {
    return await withPlatformContext(async (tx) => {
      const existing = await tx.select().from(resellerOnboardingProgress)
        .where(and(
          eq(resellerOnboardingProgress.clientId, clientId),
          eq(resellerOnboardingProgress.stepId, data.stepId)
        ))
        .limit(1);
      
      if (existing.length > 0) {
        const [updated] = await tx.update(resellerOnboardingProgress)
          .set({
            isCompleted: data.isCompleted,
            completedAt: data.isCompleted ? new Date() : null,
            notes: data.notes ?? existing[0].notes,
            updatedAt: new Date(),
          })
          .where(eq(resellerOnboardingProgress.id, existing[0].id))
          .returning();
        return await updated;
      } else {
        const [created] = await tx.insert(resellerOnboardingProgress).values({
          clientId,
          resellerId,
          phase: data.phaseId,
          stepId: data.stepId,
          stepTitle: data.stepTitle,
          isCompleted: data.isCompleted,
          completedAt: data.isCompleted ? new Date() : null,
          notes: data.notes,
        }).returning();
        return await created;
      }
    });
}

export async function getResellerGovernanceConfigs(clientId: string): Promise<ResellerGovernanceConfig[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerGovernanceConfigs)
        .where(eq(resellerGovernanceConfigs.clientId, clientId))
        .orderBy(desc(resellerGovernanceConfigs.version));
    });
}

export async function getResellerGovernanceConfig(id: string): Promise<ResellerGovernanceConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.select().from(resellerGovernanceConfigs)
        .where(eq(resellerGovernanceConfigs.id, id));
      return await config;
    });
}

export async function getActiveResellerGovernanceConfig(clientId: string): Promise<ResellerGovernanceConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.select().from(resellerGovernanceConfigs)
        .where(and(
          eq(resellerGovernanceConfigs.clientId, clientId),
          eq(resellerGovernanceConfigs.isActive, true)
        ));
      return await config;
    });
}

export async function createResellerGovernanceConfig(data: InsertResellerGovernanceConfig): Promise<ResellerGovernanceConfig> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.insert(resellerGovernanceConfigs).values(data).returning();
      return await config;
    });
}

export async function updateResellerGovernanceConfig(id: string, data: Partial<ResellerGovernanceConfig>): Promise<ResellerGovernanceConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(resellerGovernanceConfigs)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(resellerGovernanceConfigs.id, id))
        .returning();
      return await updated;
    });
}

export async function getResellerClientHealthSnapshots(clientId: string): Promise<ResellerClientHealthSnapshot[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerClientHealthSnapshots)
        .where(eq(resellerClientHealthSnapshots.clientId, clientId))
        .orderBy(desc(resellerClientHealthSnapshots.snapshotDate));
    });
}

export async function getResellerClientHealthSnapshot(id: string): Promise<ResellerClientHealthSnapshot | undefined> {
    return await withPlatformContext(async (tx) => {
      const [snapshot] = await tx.select().from(resellerClientHealthSnapshots)
        .where(eq(resellerClientHealthSnapshots.id, id));
      return await snapshot;
    });
}

export async function getLatestResellerClientHealthSnapshot(clientId: string): Promise<ResellerClientHealthSnapshot | undefined> {
    return await withPlatformContext(async (tx) => {
      const [snapshot] = await tx.select().from(resellerClientHealthSnapshots)
        .where(eq(resellerClientHealthSnapshots.clientId, clientId))
        .orderBy(desc(resellerClientHealthSnapshots.snapshotDate))
        .limit(1);
      return await snapshot;
    });
}

export async function createResellerClientHealthSnapshot(data: InsertResellerClientHealthSnapshot): Promise<ResellerClientHealthSnapshot> {
    return await withPlatformContext(async (tx) => {
      const [snapshot] = await tx.insert(resellerClientHealthSnapshots).values(data).returning();
      return await snapshot;
    });
}

export async function getResellerAuditorAccessList(clientId: string): Promise<ResellerAuditorAccess[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerAuditorAccess)
        .where(eq(resellerAuditorAccess.clientId, clientId))
        .orderBy(desc(resellerAuditorAccess.grantedAt));
    });
}

export async function getResellerAuditorAccess(id: string): Promise<ResellerAuditorAccess | undefined> {
    return await withPlatformContext(async (tx) => {
      const [access] = await tx.select().from(resellerAuditorAccess)
        .where(eq(resellerAuditorAccess.id, id));
      return await access;
    });
}

export async function createResellerAuditorAccess(data: InsertResellerAuditorAccess): Promise<ResellerAuditorAccess> {
    return await withPlatformContext(async (tx) => {
      const [access] = await tx.insert(resellerAuditorAccess).values(data).returning();
      return await access;
    });
}

export async function updateResellerAuditorAccess(id: string, data: Partial<ResellerAuditorAccess>): Promise<ResellerAuditorAccess | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(resellerAuditorAccess)
        .set({ ...data })
        .where(eq(resellerAuditorAccess.id, id))
        .returning();
      return await updated;
    });
}

export async function revokeResellerAuditorAccess(id: string, revokedBy: string): Promise<ResellerAuditorAccess | undefined> {
    return await withPlatformContext(async (tx) => {
      const [revoked] = await tx.update(resellerAuditorAccess)
        .set({ revokedAt: new Date(), revokedBy })
        .where(eq(resellerAuditorAccess.id, id))
        .returning();
      return await revoked;
    });
}

export async function getResellerAuditorActivity(clientId: string): Promise<ResellerAuditorActivity[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerAuditorActivity)
        .where(eq(resellerAuditorActivity.clientId, clientId))
        .orderBy(desc(resellerAuditorActivity.timestamp));
    });
}

export async function getResellerAuditorActivityByAccess(accessId: string): Promise<ResellerAuditorActivity[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(resellerAuditorActivity)
        .where(eq(resellerAuditorActivity.accessId, accessId))
        .orderBy(desc(resellerAuditorActivity.timestamp));
    });
}

export async function createResellerAuditorActivity(data: InsertResellerAuditorActivity): Promise<ResellerAuditorActivity> {
    return await withPlatformContext(async (tx) => {
      const [activity] = await tx.insert(resellerAuditorActivity).values(data).returning();
      return await activity;
    });
}

export async function getJourneyProgressByOrg(orgProfileId: string): Promise<JourneyProgress | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [progress] = await tx.select().from(journeyProgress)
        .where(eq(journeyProgress.orgProfileId, orgProfileId));
      return await progress;
    });
}

export async function createJourneyProgress(data: InsertJourneyProgress): Promise<JourneyProgress> {
    return await withPlatformContext(async (tx) => {
      const [progress] = await tx.insert(journeyProgress).values(data).returning();
      return await progress;
    });
}

export async function updateJourneyProgress(id: string, data: Partial<JourneyProgress>): Promise<JourneyProgress | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(journeyProgress)
        .set({ ...data, updatedAt: new Date(), lastActivityAt: new Date() })
        .where(eq(journeyProgress.id, id))
        .returning();
      return await updated;
    });
}

export async function completeJourneyStep(data: InsertJourneyStepCompletion): Promise<JourneyStepCompletion> {
    return await withPlatformContext(async (tx) => {
      const [completion] = await tx.insert(journeyStepCompletions).values(data).returning();
      return await completion;
    });
}

export async function getJourneyStepCompletions(journeyProgressId: string, orgProfileId?: string): Promise<JourneyStepCompletion[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Filter by orgProfileId for tenant isolation
        return await await tx.select().from(journeyStepCompletions)
          .where(and(
            eq(journeyStepCompletions.journeyProgressId, journeyProgressId),
            eq(journeyStepCompletions.orgProfileId, orgProfileId)
          ))
          .orderBy(journeyStepCompletions.completedAt);
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getJourneyStepCompletions() called without orgProfileId - should only be used by platform admins');
      return await await tx.select().from(journeyStepCompletions)
        .where(eq(journeyStepCompletions.journeyProgressId, journeyProgressId))
        .orderBy(journeyStepCompletions.completedAt);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Filter by orgProfileId for tenant isolation
        return await await tx.select().from(journeyStepCompletions)
          .where(and(
            eq(journeyStepCompletions.journeyProgressId, journeyProgressId),
            eq(journeyStepCompletions.orgProfileId, orgProfileId)
          ))
          .orderBy(journeyStepCompletions.completedAt);
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getJourneyStepCompletions() called without orgProfileId - should only be used by platform admins');
      return await await tx.select().from(journeyStepCompletions)
        .where(eq(journeyStepCompletions.journeyProgressId, journeyProgressId))
        .orderBy(journeyStepCompletions.completedAt);
    });
}

export async function createEcosystemSyncRun(data: InsertEcosystemSyncRun): Promise<EcosystemSyncRun> {
    return await withPlatformContext(async (tx) => {
      const [run] = await tx.insert(ecosystemSyncRuns).values(data).returning();
      return await run;
    });
}

export async function updateEcosystemSyncRun(id: string, data: Partial<EcosystemSyncRun>): Promise<EcosystemSyncRun | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(ecosystemSyncRuns)
        .set(data)
        .where(eq(ecosystemSyncRuns.id, id))
        .returning();
      return await updated;
    });
}

export async function getLatestEcosystemSyncRun(): Promise<EcosystemSyncRun | undefined> {
    return await withPlatformContext(async (tx) => {
      const [run] = await tx.select().from(ecosystemSyncRuns)
        .orderBy(desc(ecosystemSyncRuns.startedAt))
        .limit(1);
      return await run;
    });
}

export async function getEcosystemSyncRun(id: string): Promise<EcosystemSyncRun | undefined> {
    return await withPlatformContext(async (tx) => {
      const [run] = await tx.select().from(ecosystemSyncRuns)
        .where(eq(ecosystemSyncRuns.id, id));
      return await run;
    });
}

export async function getEcosystemSyncRuns(limit: number = 20): Promise<EcosystemSyncRun[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(ecosystemSyncRuns)
        .orderBy(desc(ecosystemSyncRuns.startedAt))
        .limit(limit);
    });
}

export async function createSyncFinding(data: InsertSyncFinding): Promise<SyncFinding> {
    return await withPlatformContext(async (tx) => {
      const [finding] = await tx.insert(syncFindings).values(data).returning();
      return await finding;
    });
}

export async function getUnresolvedSyncFindings(): Promise<SyncFinding[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(syncFindings)
        .where(eq(syncFindings.isResolved, false))
        .orderBy(desc(syncFindings.createdAt));
    });
}

export async function getSyncFindingsBySyncRun(syncRunId: string): Promise<SyncFinding[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(syncFindings)
        .where(eq(syncFindings.syncRunId, syncRunId))
        .orderBy(desc(syncFindings.createdAt));
    });
}

export async function resolveSyncFinding(id: string, resolvedById: string, notes?: string): Promise<SyncFinding | undefined> {
    return await withPlatformContext(async (tx) => {
      const [resolved] = await tx.update(syncFindings)
        .set({
          isResolved: true,
          resolvedAt: new Date(),
          resolvedById,
          resolutionNotes: notes,
        })
        .where(eq(syncFindings.id, id))
        .returning();
      return await resolved;
    });
}

export async function getSyncFinding(id: string): Promise<SyncFinding | undefined> {
    return await withPlatformContext(async (tx) => {
      const [finding] = await tx.select().from(syncFindings)
        .where(eq(syncFindings.id, id));
      return await finding;
    });
}

export async function getIxbrlWhitePapers(organizationId: string): Promise<IxbrlWhitePaper[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(ixbrlWhitePapers)
        .where(eq(ixbrlWhitePapers.orgProfileId, organizationId))
        .orderBy(desc(ixbrlWhitePapers.createdAt));
    });
}

export async function getIxbrlWhitePaper(id: string): Promise<IxbrlWhitePaper | undefined> {
    return await withPlatformContext(async (tx) => {
      const [paper] = await tx.select().from(ixbrlWhitePapers)
        .where(eq(ixbrlWhitePapers.id, id));
      return await paper;
    });
}

export async function createIxbrlWhitePaper(data: InsertIxbrlWhitePaper): Promise<IxbrlWhitePaper> {
    return await withPlatformContext(async (tx) => {
      const [paper] = await tx.insert(ixbrlWhitePapers).values(data).returning();
      return await paper;
    });
}

export async function updateIxbrlWhitePaper(id: string, data: Partial<IxbrlWhitePaper>): Promise<IxbrlWhitePaper | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(ixbrlWhitePapers)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(ixbrlWhitePapers.id, id))
        .returning();
      return await updated;
    });
}

export async function getIxbrlValidationResults(whitePaperId: string): Promise<IxbrlValidationResult[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(ixbrlValidationResults)
        .where(eq(ixbrlValidationResults.whitePaperId, whitePaperId))
        .orderBy(desc(ixbrlValidationResults.createdAt));
    });
}

export async function createIxbrlValidationResult(data: InsertIxbrlValidationResult): Promise<IxbrlValidationResult> {
    return await withPlatformContext(async (tx) => {
      const [result] = await tx.insert(ixbrlValidationResults).values(data).returning();
      return await result;
    });
}

export async function deleteIxbrlValidationResults(whitePaperId: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(ixbrlValidationResults)
        .where(eq(ixbrlValidationResults.whitePaperId, whitePaperId));
    });
}

export async function deleteIxbrlWhitePaper(id: string): Promise<boolean> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(ixbrlValidationResults).where(eq(ixbrlValidationResults.whitePaperId, id));
      await tx.delete(ixbrlValidationRuns).where(eq(ixbrlValidationRuns.whitePaperId, id));
      const result = await tx.delete(ixbrlWhitePapers).where(eq(ixbrlWhitePapers.id, id)).returning();
      return await result.length > 0;
    });
}

export async function getIxbrlValidationRuns(whitePaperId: string): Promise<IxbrlValidationRun[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(ixbrlValidationRuns)
        .where(eq(ixbrlValidationRuns.whitePaperId, whitePaperId))
        .orderBy(desc(ixbrlValidationRuns.runAt));
    });
}

export async function getIxbrlValidationRun(id: string): Promise<IxbrlValidationRun | undefined> {
    return await withPlatformContext(async (tx) => {
      const [run] = await tx.select().from(ixbrlValidationRuns)
        .where(eq(ixbrlValidationRuns.id, id));
      return await run;
    });
}

export async function createIxbrlValidationRun(data: InsertIxbrlValidationRun): Promise<IxbrlValidationRun> {
    return await withPlatformContext(async (tx) => {
      const [run] = await tx.insert(ixbrlValidationRuns).values(data).returning();
      return await run;
    });
}

export async function updateIxbrlValidationRun(id: string, data: Partial<IxbrlValidationRun>): Promise<IxbrlValidationRun | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(ixbrlValidationRuns)
        .set(data)
        .where(eq(ixbrlValidationRuns.id, id))
        .returning();
      return await updated;
    });
}

export async function getValidationHistory(organizationId: string): Promise<Array<{ whitePaper: IxbrlWhitePaper; runs: IxbrlValidationRun[] }>> {
  const whitePapers = await getIxbrlWhitePapers(organizationId);
  const history = await Promise.all(
    whitePapers.map(async (wp) => ({
      whitePaper: wp,
      runs: await getIxbrlValidationRuns(wp.id),
    }))
  );
  return history;
}

export async function getCarfReports(organizationId: string): Promise<CarfReport[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(carfReports)
        .where(eq(carfReports.orgProfileId, organizationId))
        .orderBy(desc(carfReports.createdAt));
    });
}

export async function getCarfReport(id: string): Promise<CarfReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.select().from(carfReports)
        .where(eq(carfReports.id, id));
      return await report;
    });
}

export async function createCarfReport(data: InsertCarfReport): Promise<CarfReport> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.insert(carfReports).values(data).returning();
      return await report;
    });
}

export async function updateCarfReport(id: string, data: Partial<CarfReport>): Promise<CarfReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(carfReports)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(carfReports.id, id))
        .returning();
      return await updated;
    });
}

export async function getCarfTransactions(reportId: string): Promise<CarfTransaction[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(carfTransactions)
        .where(eq(carfTransactions.reportId, reportId))
        .orderBy(desc(carfTransactions.timestamp));
    });
}

export async function createCarfTransaction(data: InsertCarfTransaction): Promise<CarfTransaction> {
    return await withPlatformContext(async (tx) => {
      const [transaction] = await tx.insert(carfTransactions).values(data).returning();
      return await transaction;
    });
}

export async function createCarfTransactions(data: InsertCarfTransaction[]): Promise<CarfTransaction[]> {
    return await withPlatformContext(async (tx) => {
      if (data.length === 0) return await [];
      return await await tx.insert(carfTransactions).values(data).returning();
    });
}

export async function getCarfTaxObligations(reportId: string): Promise<CarfTaxObligation[]> {
    return await withPlatformContext(async (tx) => {
      return await await tx.select().from(carfTaxObligations)
        .where(eq(carfTaxObligations.reportId, reportId))
        .orderBy(desc(carfTaxObligations.dueDate));
    });
}

export async function createCarfTaxObligation(data: InsertCarfTaxObligation): Promise<CarfTaxObligation> {
    return await withPlatformContext(async (tx) => {
      const [obligation] = await tx.insert(carfTaxObligations).values(data).returning();
      return await obligation;
    });
}

export async function createCarfTaxObligations(data: InsertCarfTaxObligation[]): Promise<CarfTaxObligation[]> {
    return await withPlatformContext(async (tx) => {
      if (data.length === 0) return await [];
      return await await tx.insert(carfTaxObligations).values(data).returning();
    });
}

export async function updateCarfTaxObligation(id: string, data: Partial<CarfTaxObligation>): Promise<CarfTaxObligation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(carfTaxObligations)
        .set(data)
        .where(eq(carfTaxObligations.id, id))
        .returning();
      return await updated;
    });
}

export async function deleteCarfTaxObligationsByReport(reportId: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(carfTaxObligations)
        .where(eq(carfTaxObligations.reportId, reportId));
    });
}

export async function getPartnerBrandingConfig(partnerId: string): Promise<PartnerBrandingConfig | undefined> {
    return await withPlatformContext(async (tx) => {
      const [config] = await tx.select().from(partnerBrandingConfigs).where(eq(partnerBrandingConfigs.partnerId, partnerId));
      return await config;
    });
}

export async function upsertPartnerBrandingConfig(data: InsertPartnerBrandingConfig): Promise<PartnerBrandingConfig> {
    return await withPlatformContext(async (tx) => {
      const existing = await getPartnerBrandingConfig(data.partnerId);
      if (existing) {
        const [updated] = await tx.update(partnerBrandingConfigs)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(partnerBrandingConfigs.partnerId, data.partnerId))
          .returning();
        return await updated;
      } else {
        const [created] = await tx.insert(partnerBrandingConfigs).values(data).returning();
        return await created;
      }
    });
}
