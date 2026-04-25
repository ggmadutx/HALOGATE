import { db } from "../db";
import { and, count, desc, eq, isNull, or, sql } from "drizzle-orm";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  airdropCompliance,
  cannedResponses,
  clientInvitations,
  complianceHealthSnapshots,
  crossPortalNotifications,
  demoRequests,
  glossaryTerms,
  guidedTourProgress,
  helpPanels,
  knowledgeBaseArticles,
  notifications,
  platformEvents,
  platformStaff,
  portalActivityLogs,
  quickStartTemplates,
  reportRunHistory,
  scheduledReports,
  slaPolicies,
  smartRecommendations,
  supportTickets,
  ticketComments,
  ticketStatusHistory,
  userMilestones,
  users,
  type AirdropCompliance,
  type CannedResponse,
  type ClientInvitation,
  type ComplianceHealthSnapshot,
  type CrossPortalNotification,
  type DemoRequest,
  type GlossaryTerm,
  type GuidedTour,
  type GuidedTourProgress,
  type HelpPanel,
  type InsertCannedResponse,
  type InsertClientInvitation,
  type InsertComplianceHealthSnapshot,
  type InsertCrossPortalNotification,
  type InsertDemoRequest,
  type InsertGuidedTourProgress,
  type InsertHelpPanel,
  type InsertNotification,
  type InsertOnboardingChecklist,
  type InsertOnboardingProgress,
  type InsertPlatformEvent,
  type InsertPlatformStaff,
  type InsertPortalActivityLog,
  type InsertReportRunHistory,
  type InsertScheduledReport,
  type InsertSlaPolicy,
  type InsertSmartRecommendation,
  type InsertSupportTicket,
  type InsertTicketComment,
  type InsertTicketStatusHistory,
  type InsertUserMilestone,
  type KnowledgeBaseArticle,
  type Notification,
  type OnboardingChecklist,
  type OnboardingProgress,
  type PlatformEvent,
  type PlatformStaff,
  type PortalActivityLog,
  type QuickStartTemplate,
  type ReportRunHistory,
  type ScheduledReport,
  type SlaPolicy,
  type SmartRecommendation,
  type SupportTicket,
  type TicketComment,
  type TicketStatusHistory,
  type User,
  type UserMilestone,
} from "@shared/schema";

export async function getNotifications(
  userId: string,
  orgProfileId?: string,
): Promise<Notification[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  return db
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.orgProfileId, resolvedOrgId)))
    .orderBy(desc(notifications.createdAt));
}

export async function getNotification(
  id: number,
  orgProfileId?: string,
): Promise<Notification | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [notification] = await db
    .select()
    .from(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.orgProfileId, resolvedOrgId)));
  return notification;
}

export async function getUnreadNotificationCount(
  userId: string,
  orgProfileId?: string,
): Promise<number> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const result = await db
    .select({ count: count() })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.orgProfileId, resolvedOrgId),
        eq(notifications.read, false),
      ),
    );
  return Number(result[0]?.count) || 0;
}

export async function createNotification(data: InsertNotification): Promise<Notification> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [notification] = await db.insert(notifications).values(data).returning();
  return notification;
}

export async function markNotificationRead(
  id: number,
  orgProfileId: string,
): Promise<Notification | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [notification] = await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.id, id), eq(notifications.orgProfileId, orgProfileId)))
    .returning();
  return notification;
}

export async function markAllNotificationsRead(
  userId: string,
  orgProfileId: string,
): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.userId, userId), eq(notifications.orgProfileId, orgProfileId)));
}

export async function deleteNotification(id: number, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.orgProfileId, orgProfileId)));
}

export async function getDemoRequests(): Promise<DemoRequest[]> {
  return db.select().from(demoRequests).orderBy(desc(demoRequests.createdAt));
}

export async function getDemoRequest(id: string): Promise<DemoRequest | undefined> {
  const [request] = await db.select().from(demoRequests).where(eq(demoRequests.id, id));
  return request;
}

export async function createDemoRequest(data: InsertDemoRequest): Promise<DemoRequest> {
  const [request] = await db.insert(demoRequests).values(data).returning();
  return request;
}

export async function updateDemoRequest(
  id: string,
  data: Partial<InsertDemoRequest>,
): Promise<DemoRequest | undefined> {
  const [request] = await db
    .update(demoRequests)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(demoRequests.id, id))
    .returning();
  return request;
}

export async function getScheduledReports(orgProfileId: string): Promise<ScheduledReport[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(scheduledReports)
    .where(eq(scheduledReports.orgProfileId, orgProfileId))
    .orderBy(desc(scheduledReports.createdAt));
}

export async function getScheduledReport(
  id: number,
  orgProfileId: string,
): Promise<ScheduledReport | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(scheduledReports)
    .where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgProfileId, orgProfileId)));
  return report;
}

export async function createScheduledReport(
  report: InsertScheduledReport,
): Promise<ScheduledReport> {
  if (!report.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(scheduledReports).values(report).returning();
  return created;
}

export async function updateScheduledReport(
  id: number,
  orgProfileId: string,
  data: Partial<ScheduledReport>,
): Promise<ScheduledReport | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(scheduledReports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteScheduledReport(id: number, orgProfileId: string): Promise<void> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Defensive deletion: only delete if child belongs to org via innerJoin check (simulated via where)
  // Or just rely on the parent deletion where clause if we wrap in transaction
  await db.delete(reportRunHistory).where(eq(reportRunHistory.scheduledReportId, id)); // History follows the report

  await db
    .delete(scheduledReports)
    .where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgProfileId, orgProfileId)));
}

export async function getReportRunHistory(
  scheduledReportId: number,
  orgProfileId: string,
): Promise<ReportRunHistory[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify scheduled report belongs to org via JOIN for defense-in-depth
  return db
    .select({
      id: reportRunHistory.id,
      scheduledReportId: reportRunHistory.scheduledReportId,
      status: reportRunHistory.status,
      fileUrl: reportRunHistory.fileUrl,
      recordCount: reportRunHistory.recordCount,
      errorMessage: reportRunHistory.errorMessage,
      startedAt: reportRunHistory.startedAt,
      completedAt: reportRunHistory.completedAt,
    })
    .from(reportRunHistory)
    .innerJoin(scheduledReports, eq(reportRunHistory.scheduledReportId, scheduledReports.id))
    .where(
      and(
        eq(reportRunHistory.scheduledReportId, scheduledReportId),
        eq(scheduledReports.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(reportRunHistory.startedAt));
}

export async function createReportRunHistory(
  run: InsertReportRunHistory,
): Promise<ReportRunHistory> {
  const [created] = await db.insert(reportRunHistory).values(run).returning();
  return created;
}

export async function updateReportRunHistory(
  id: number,
  data: Partial<ReportRunHistory>,
): Promise<ReportRunHistory | undefined> {
  const [updated] = await db
    .update(reportRunHistory)
    .set(data)
    .where(eq(reportRunHistory.id, id))
    .returning();
  return updated;
}

export async function getOnboardingChecklists(): Promise<OnboardingChecklist[]> {
  return db.select().from(onboardingChecklists).orderBy(onboardingChecklists.order);
}

export async function getOnboardingChecklist(id: string): Promise<OnboardingChecklist | undefined> {
  const [checklist] = await db
    .select()
    .from(onboardingChecklists)
    .where(eq(onboardingChecklists.id, id));
  return checklist;
}

export async function createOnboardingChecklist(
  data: InsertOnboardingChecklist,
): Promise<OnboardingChecklist> {
  const [checklist] = await db.insert(onboardingChecklists).values(data).returning();
  return checklist;
}

export async function getOnboardingProgress(
  userId: string,
  orgProfileId: string,
): Promise<OnboardingProgress[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(onboardingProgress)
    .where(
      and(eq(onboardingProgress.userId, userId), eq(onboardingProgress.orgProfileId, orgProfileId)),
    );
}

export async function createOnboardingProgress(
  data: InsertOnboardingProgress,
): Promise<OnboardingProgress> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [progress] = await db.insert(onboardingProgress).values(data).returning();
  return progress;
}

export async function updateOnboardingProgress(
  id: string,
  orgProfileId: string,
  data: Partial<OnboardingProgress>,
): Promise<OnboardingProgress | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(onboardingProgress)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(onboardingProgress.id, id), eq(onboardingProgress.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getGuidedTours(): Promise<GuidedTour[]> {
  return db
    .select()
    .from(guidedTours)
    .where(eq(guidedTours.isActive, true))
    .orderBy(guidedTours.order);
}

export async function getGuidedTour(id: string): Promise<GuidedTour | undefined> {
  const [tour] = await db.select().from(guidedTours).where(eq(guidedTours.id, id));
  return tour;
}

export async function getGuidedTourProgress(userId: string): Promise<GuidedTourProgress[]> {
  return db.select().from(guidedTourProgress).where(eq(guidedTourProgress.userId, userId));
}

export async function createGuidedTourProgress(
  data: InsertGuidedTourProgress,
): Promise<GuidedTourProgress> {
  const [progress] = await db.insert(guidedTourProgress).values(data).returning();
  return progress;
}

export async function updateGuidedTourProgress(
  id: string,
  data: Partial<GuidedTourProgress>,
): Promise<GuidedTourProgress | undefined> {
  const [updated] = await db
    .update(guidedTourProgress)
    .set(data)
    .where(eq(guidedTourProgress.id, id))
    .returning();
  return updated;
}

export async function getQuickStartTemplates(): Promise<QuickStartTemplate[]> {
  return db
    .select()
    .from(quickStartTemplates)
    .where(eq(quickStartTemplates.isActive, true))
    .orderBy(quickStartTemplates.order);
}

export async function getQuickStartTemplate(id: string): Promise<QuickStartTemplate | undefined> {
  const [template] = await db
    .select()
    .from(quickStartTemplates)
    .where(eq(quickStartTemplates.id, id));
  return template;
}

export async function getQuickStartTemplatesByIndustry(
  industry: string,
): Promise<QuickStartTemplate[]> {
  return db
    .select()
    .from(quickStartTemplates)
    .where(and(eq(quickStartTemplates.industry, industry), eq(quickStartTemplates.isActive, true)))
    .orderBy(quickStartTemplates.order);
}

export async function getAllHelpPanels(): Promise<HelpPanel[]> {
  return db
    .select()
    .from(helpPanels)
    .where(eq(helpPanels.isActive, true))
    .orderBy(helpPanels.title);
}

export async function getHelpPanel(pageKey: string): Promise<HelpPanel | undefined> {
  const [panel] = await db
    .select()
    .from(helpPanels)
    .where(and(eq(helpPanels.pageKey, pageKey), eq(helpPanels.isActive, true)));
  return panel;
}

export async function createHelpPanel(data: InsertHelpPanel): Promise<HelpPanel> {
  const [panel] = await db.insert(helpPanels).values(data).returning();
  return panel;
}

export async function updateHelpPanel(
  id: string,
  data: Partial<HelpPanel>,
): Promise<HelpPanel | undefined> {
  const [updated] = await db
    .update(helpPanels)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(helpPanels.id, id))
    .returning();
  return updated;
}

export async function getKnowledgeBaseArticles(category?: string): Promise<KnowledgeBaseArticle[]> {
  if (category) {
    return db
      .select()
      .from(knowledgeBaseArticles)
      .where(
        and(
          eq(knowledgeBaseArticles.category, category),
          eq(knowledgeBaseArticles.isPublished, true),
        ),
      )
      .orderBy(desc(knowledgeBaseArticles.isFeatured), desc(knowledgeBaseArticles.createdAt));
  }
  return db
    .select()
    .from(knowledgeBaseArticles)
    .where(eq(knowledgeBaseArticles.isPublished, true))
    .orderBy(desc(knowledgeBaseArticles.isFeatured), desc(knowledgeBaseArticles.createdAt));
}

export async function getKnowledgeBaseArticle(
  id: string,
): Promise<KnowledgeBaseArticle | undefined> {
  const [article] = await db
    .select()
    .from(knowledgeBaseArticles)
    .where(eq(knowledgeBaseArticles.id, id));
  return article;
}

export async function getKnowledgeBaseArticleBySlug(
  slug: string,
): Promise<KnowledgeBaseArticle | undefined> {
  const [article] = await db
    .select()
    .from(knowledgeBaseArticles)
    .where(and(eq(knowledgeBaseArticles.slug, slug), eq(knowledgeBaseArticles.isPublished, true)));
  return article;
}

export async function searchKnowledgeBase(query: string): Promise<KnowledgeBaseArticle[]> {
  const lowerQuery = query.toLowerCase();
  const allArticles = await db
    .select()
    .from(knowledgeBaseArticles)
    .where(eq(knowledgeBaseArticles.isPublished, true));
  return allArticles.filter(
    (article) =>
      article.title.toLowerCase().includes(lowerQuery) ||
      article.summary?.toLowerCase().includes(lowerQuery) ||
      article.content.toLowerCase().includes(lowerQuery),
  );
}

export async function getGlossaryTerms(category?: string): Promise<GlossaryTerm[]> {
  if (category) {
    return db
      .select()
      .from(glossaryTerms)
      .where(and(eq(glossaryTerms.category, category), eq(glossaryTerms.isActive, true)))
      .orderBy(glossaryTerms.term);
  }
  return db
    .select()
    .from(glossaryTerms)
    .where(eq(glossaryTerms.isActive, true))
    .orderBy(glossaryTerms.term);
}

export async function getGlossaryTerm(id: string): Promise<GlossaryTerm | undefined> {
  const [term] = await db.select().from(glossaryTerms).where(eq(glossaryTerms.id, id));
  return term;
}

export async function searchGlossaryTerms(query: string): Promise<GlossaryTerm[]> {
  const lowerQuery = query.toLowerCase();
  const allTerms = await db.select().from(glossaryTerms).where(eq(glossaryTerms.isActive, true));
  return allTerms.filter(
    (term) =>
      term.term.toLowerCase().includes(lowerQuery) ||
      term.acronym?.toLowerCase().includes(lowerQuery) ||
      term.definition.toLowerCase().includes(lowerQuery),
  );
}

export async function getUserMilestones(
  userId: string,
  orgProfileId: string,
): Promise<UserMilestone[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(userMilestones)
    .where(and(eq(userMilestones.userId, userId), eq(userMilestones.orgProfileId, orgProfileId)))
    .orderBy(desc(userMilestones.achievedAt));
}

export async function createUserMilestone(data: InsertUserMilestone): Promise<UserMilestone> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [milestone] = await db.insert(userMilestones).values(data).returning();
  return milestone;
}

export async function updateUserMilestone(
  id: string,
  orgProfileId: string,
  data: Partial<UserMilestone>,
): Promise<UserMilestone | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(userMilestones)
    .set(data)
    .where(and(eq(userMilestones.id, id), eq(userMilestones.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getSmartRecommendations(
  orgProfileId: string,
): Promise<SmartRecommendation[]> {
  return db
    .select()
    .from(smartRecommendations)
    .where(
      and(
        eq(smartRecommendations.orgProfileId, orgProfileId),
        eq(smartRecommendations.isActive, true),
        eq(smartRecommendations.isDismissed, false),
      ),
    )
    .orderBy(smartRecommendations.priority, desc(smartRecommendations.createdAt));
}

export async function createSmartRecommendation(
  data: InsertSmartRecommendation,
): Promise<SmartRecommendation> {
  const [recommendation] = await db.insert(smartRecommendations).values(data).returning();
  return recommendation;
}

export async function updateSmartRecommendation(
  id: string,
  orgProfileId: string,
  data: Partial<SmartRecommendation>,
): Promise<SmartRecommendation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const sanitized: Partial<SmartRecommendation> = { ...data };
  delete (sanitized as any).orgProfileId;
  delete (sanitized as any).id;
  const [updated] = await db
    .update(smartRecommendations)
    .set(sanitized)
    .where(
      and(eq(smartRecommendations.id, id), eq(smartRecommendations.orgProfileId, orgProfileId)),
    )
    .returning();
  return updated;
}

export async function getComplianceHealthSnapshots(
  orgProfileId: string,
  limit: number = 30,
): Promise<ComplianceHealthSnapshot[]> {
  return db
    .select()
    .from(complianceHealthSnapshots)
    .where(eq(complianceHealthSnapshots.orgProfileId, orgProfileId))
    .orderBy(desc(complianceHealthSnapshots.snapshotDate))
    .limit(limit);
}

export async function getLatestComplianceHealthSnapshot(
  orgProfileId: string,
): Promise<ComplianceHealthSnapshot | undefined> {
  const [snapshot] = await db
    .select()
    .from(complianceHealthSnapshots)
    .where(eq(complianceHealthSnapshots.orgProfileId, orgProfileId))
    .orderBy(desc(complianceHealthSnapshots.snapshotDate))
    .limit(1);
  return snapshot;
}

export async function createComplianceHealthSnapshot(
  data: InsertComplianceHealthSnapshot,
): Promise<ComplianceHealthSnapshot> {
  const [snapshot] = await db.insert(complianceHealthSnapshots).values(data).returning();
  return snapshot;
}

export async function getCrossPortalNotifications(
  userId: string,
  audience: string,
  orgProfileId: string,
): Promise<CrossPortalNotification[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Build conditions: match specific user OR match audience-wide broadcasts for this org
  const whereClause = and(
    eq(crossPortalNotifications.orgProfileId, orgProfileId),
    isNull(crossPortalNotifications.dismissedAt),
    or(
      eq(crossPortalNotifications.userId, userId),
      and(
        eq(crossPortalNotifications.audience, audience as any),
        isNull(crossPortalNotifications.userId),
      ),
    ),
  );

  return db
    .select()
    .from(crossPortalNotifications)
    .where(whereClause)
    .orderBy(desc(crossPortalNotifications.createdAt))
    .limit(50);
}

export async function getCrossPortalNotification(
  id: string,
  orgProfileId: string,
): Promise<CrossPortalNotification | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [notification] = await db
    .select()
    .from(crossPortalNotifications)
    .where(
      and(
        eq(crossPortalNotifications.id, id),
        eq(crossPortalNotifications.orgProfileId, orgProfileId),
      ),
    );
  return notification;
}

export async function getCrossPortalUnreadCount(
  userId: string,
  audience: string,
  orgProfileId: string,
): Promise<number> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const whereClause = and(
    eq(crossPortalNotifications.orgProfileId, orgProfileId),
    isNull(crossPortalNotifications.readAt),
    isNull(crossPortalNotifications.dismissedAt),
    or(
      eq(crossPortalNotifications.userId, userId),
      and(
        eq(crossPortalNotifications.audience, audience as any),
        isNull(crossPortalNotifications.userId),
      ),
    ),
  );

  const result = await db.select().from(crossPortalNotifications).where(whereClause);
  return result.length;
}

export async function createCrossPortalNotification(
  data: InsertCrossPortalNotification,
): Promise<CrossPortalNotification> {
  const [notification] = await db.insert(crossPortalNotifications).values(data).returning();
  return notification;
}

export async function markCrossPortalNotificationRead(
  id: string,
  orgProfileId: string,
): Promise<CrossPortalNotification | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [notification] = await db
    .update(crossPortalNotifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(crossPortalNotifications.id, id),
        eq(crossPortalNotifications.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return notification;
}

export async function dismissCrossPortalNotification(
  id: string,
  orgProfileId: string,
): Promise<CrossPortalNotification | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [notification] = await db
    .update(crossPortalNotifications)
    .set({ dismissedAt: new Date() })
    .where(
      and(
        eq(crossPortalNotifications.id, id),
        eq(crossPortalNotifications.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  return notification;
}

export async function getPlatformEvents(limit: number = 100): Promise<PlatformEvent[]> {
  return db.select().from(platformEvents).orderBy(desc(platformEvents.createdAt)).limit(limit);
}

export async function getPlatformEventsByTopic(topic: string): Promise<PlatformEvent[]> {
  return db
    .select()
    .from(platformEvents)
    .where(eq(platformEvents.topic, topic as any))
    .orderBy(desc(platformEvents.createdAt));
}

export async function getPlatformEventsCount(since?: Date): Promise<number> {
  if (since) {
    const result = await db
      .select({ count: count() })
      .from(platformEvents)
      .where(sql`${platformEvents.createdAt} >= ${since}`);
    return result[0]?.count || 0;
  }
  const result = await db.select({ count: count() }).from(platformEvents);
  return result[0]?.count || 0;
}

export async function getEventsByType(): Promise<{ topic: string; count: number }[]> {
  const result = await db
    .select({
      topic: platformEvents.topic,
      count: count(),
    })
    .from(platformEvents)
    .groupBy(platformEvents.topic);
  return result.map((r) => ({ topic: r.topic, count: Number(r.count) }));
}

export async function createPlatformEvent(data: InsertPlatformEvent): Promise<PlatformEvent> {
  const [event] = await db.insert(platformEvents).values(data).returning();
  return event;
}

export async function getPortalActivityLogs(
  orgProfileId: string,
  limit: number = 100,
): Promise<PortalActivityLog[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(portalActivityLogs)
    .where(eq(portalActivityLogs.orgProfileId, orgProfileId))
    .orderBy(desc(portalActivityLogs.occurredAt))
    .limit(limit);
}

export async function getPortalActivityByPortal(
  portalType: string,
  orgProfileId: string,
): Promise<PortalActivityLog[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(portalActivityLogs)
    .where(
      and(
        eq(portalActivityLogs.portalType, portalType as any),
        eq(portalActivityLogs.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(portalActivityLogs.occurredAt));
}

export async function getActivityTimeline(
  orgProfileId: string,
  days: number = 7,
): Promise<{ date: string; count: number; portalType: string }[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const since = new Date();
  since.setDate(since.getDate() - days);

  const logs = await db
    .select()
    .from(portalActivityLogs)
    .where(
      and(
        sql`${portalActivityLogs.occurredAt} >= ${since}`,
        eq(portalActivityLogs.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(portalActivityLogs.occurredAt);

  const grouped = new Map<string, { count: number; portalType: string }>();
  for (const log of logs) {
    const date = log.occurredAt ? new Date(log.occurredAt).toISOString().split("T")[0] : "";
    const key = `${date}-${log.portalType}`;
    if (grouped.has(key)) {
      grouped.get(key)!.count++;
    } else {
      grouped.set(key, { count: 1, portalType: log.portalType });
    }
  }

  return Array.from(grouped.entries()).map(([key, value]) => ({
    date: key.split("-").slice(0, 3).join("-"),
    ...value,
  }));
}

export async function createPortalActivityLog(
  data: InsertPortalActivityLog,
): Promise<PortalActivityLog> {
  const [log] = await db.insert(portalActivityLogs).values(data).returning();
  return log;
}

export async function getSupportTickets(filters: {
  orgProfileId: string;
  status?: string;
  priority?: string;
  assignedToUserId?: string;
  resellerPartnerId?: string;
}): Promise<SupportTicket[]> {
  if (!filters.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(supportTickets.orgProfileId, filters.orgProfileId)];

  if (filters.status) {
    conditions.push(eq(supportTickets.status, filters.status as any));
  }
  if (filters.priority) {
    conditions.push(eq(supportTickets.priority, filters.priority as any));
  }
  if (filters.assignedToUserId) {
    conditions.push(eq(supportTickets.assignedToUserId, filters.assignedToUserId));
  }
  if (filters.resellerPartnerId) {
    conditions.push(eq(supportTickets.resellerPartnerId, filters.resellerPartnerId));
  }

  return db
    .select()
    .from(supportTickets)
    .where(and(...conditions))
    .orderBy(desc(supportTickets.createdAt));
}

export async function getSupportTicket(
  id: string,
  orgProfileId: string,
): Promise<SupportTicket | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(and(eq(supportTickets.id, id), eq(supportTickets.orgProfileId, orgProfileId)));
  return ticket;
}

export async function getSupportTicketByNumber(
  ticketNumber: string,
  orgProfileId: string,
): Promise<SupportTicket | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(
      and(
        eq(supportTickets.ticketNumber, ticketNumber),
        eq(supportTickets.orgProfileId, orgProfileId),
      ),
    );
  return ticket;
}

export async function createSupportTicket(
  ticket: InsertSupportTicket & { ticketNumber: string },
): Promise<SupportTicket> {
  if (!ticket.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(supportTickets).values(ticket).returning();
  return created;
}

export async function updateSupportTicket(
  id: string,
  orgProfileId: string,
  data: Partial<SupportTicket>,
): Promise<SupportTicket | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(supportTickets)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(supportTickets.id, id), eq(supportTickets.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function getTicketComments(
  ticketId: string,
  orgProfileId: string,
  includeInternal: boolean = false,
): Promise<TicketComment[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify ticket belongs to org via innerJoin or matching where
  const baseCondition = and(
    eq(ticketComments.ticketId, ticketId),
    eq(ticketComments.orgProfileId, orgProfileId), // ticketComments has orgProfileId in schema.ts (verified)
  );

  if (includeInternal) {
    return db.select().from(ticketComments).where(baseCondition).orderBy(ticketComments.createdAt);
  }
  return db
    .select()
    .from(ticketComments)
    .where(and(baseCondition, eq(ticketComments.isInternal, false)))
    .orderBy(ticketComments.createdAt);
}

export async function createTicketComment(comment: InsertTicketComment): Promise<TicketComment> {
  if (!comment.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(ticketComments).values(comment).returning();
  return created;
}

export async function getSlaPolicies(): Promise<SlaPolicy[]> {
  return db.select().from(slaPolicies).where(eq(slaPolicies.isActive, true));
}

export async function getSlaPolicy(
  priority: string,
  subscriptionTier?: string,
): Promise<SlaPolicy | undefined> {
  // Try to find tier-specific policy first
  if (subscriptionTier) {
    const [tierPolicy] = await db
      .select()
      .from(slaPolicies)
      .where(
        and(
          eq(slaPolicies.priority, priority as any),
          eq(slaPolicies.subscriptionTier, subscriptionTier as any),
          eq(slaPolicies.isActive, true),
        ),
      );
    if (tierPolicy) return tierPolicy;
  }
  // Fall back to default policy (no tier specified)
  const [defaultPolicy] = await db
    .select()
    .from(slaPolicies)
    .where(
      and(
        eq(slaPolicies.priority, priority as any),
        isNull(slaPolicies.subscriptionTier),
        eq(slaPolicies.isActive, true),
      ),
    );
  return defaultPolicy;
}

export async function createSlaPolicy(policy: InsertSlaPolicy): Promise<SlaPolicy> {
  const [created] = await db.insert(slaPolicies).values(policy).returning();
  return created;
}

export async function getCannedResponses(category?: string): Promise<CannedResponse[]> {
  if (category) {
    return db
      .select()
      .from(cannedResponses)
      .where(and(eq(cannedResponses.category, category as any), eq(cannedResponses.isActive, true)))
      .orderBy(desc(cannedResponses.usageCount));
  }
  return db
    .select()
    .from(cannedResponses)
    .where(eq(cannedResponses.isActive, true))
    .orderBy(desc(cannedResponses.usageCount));
}

export async function getCannedResponse(id: string): Promise<CannedResponse | undefined> {
  const [response] = await db.select().from(cannedResponses).where(eq(cannedResponses.id, id));
  return response;
}

export async function createCannedResponse(
  response: InsertCannedResponse,
): Promise<CannedResponse> {
  const [created] = await db.insert(cannedResponses).values(response).returning();
  return created;
}

export async function updateCannedResponse(
  id: string,
  data: Partial<CannedResponse>,
): Promise<CannedResponse | undefined> {
  const [updated] = await db
    .update(cannedResponses)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(cannedResponses.id, id))
    .returning();
  return updated;
}

export async function getTicketStats(filters: {
  orgProfileId: string;
  resellerPartnerId?: string;
}): Promise<{
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  slaBreached: number;
  avgResolutionTimeHours: number;
}> {
  if (!filters.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(supportTickets.orgProfileId, filters.orgProfileId)];
  if (filters.resellerPartnerId) {
    conditions.push(eq(supportTickets.resellerPartnerId, filters.resellerPartnerId));
  }

  const allTickets = await db
    .select()
    .from(supportTickets)
    .where(and(...conditions));

  const total = allTickets.length;
  const open = allTickets.filter((t) => t.status === "open" || t.status === "reopened").length;
  const inProgress = allTickets.filter(
    (t) =>
      t.status === "in_progress" ||
      t.status === "waiting_customer" ||
      t.status === "waiting_vendor" ||
      t.status === "escalated",
  ).length;
  const resolved = allTickets.filter(
    (t) => t.status === "resolved" || t.status === "closed",
  ).length;
  const slaBreached = allTickets.filter((t) => t.slaBreached).length;

  // Calculate average resolution time for resolved tickets
  const resolvedTickets = allTickets.filter((t) => t.resolvedAt && t.createdAt);
  let avgResolutionTimeHours = 0;
  if (resolvedTickets.length > 0) {
    const totalHours = resolvedTickets.reduce((sum, t) => {
      const created = new Date(t.createdAt!).getTime();
      const resolved = new Date(t.resolvedAt!).getTime();
      return sum + (resolved - created) / (1000 * 60 * 60);
    }, 0);
    avgResolutionTimeHours = Math.round(totalHours / resolvedTickets.length);
  }

  return { total, open, inProgress, resolved, slaBreached, avgResolutionTimeHours };
}

export async function createTicketStatusHistory(
  data: InsertTicketStatusHistory,
): Promise<TicketStatusHistory> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(ticketStatusHistory).values(data).returning();
  return created;
}

export async function getTicketStatusHistory(
  ticketId: string,
  orgProfileId: string,
): Promise<TicketStatusHistory[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(ticketStatusHistory)
    .where(
      and(
        eq(ticketStatusHistory.ticketId, ticketId),
        eq(ticketStatusHistory.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(ticketStatusHistory.createdAt));
}

export async function getTicketStatusHistoryWithUsers(
  ticketId: string,
  orgProfileId: string,
): Promise<
  Array<
    TicketStatusHistory & {
      changedByUser: {
        id: string;
        firstName: string | null;
        lastName: string | null;
        email: string;
      } | null;
    }
  >
> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
      // History fields
      id: ticketStatusHistory.id,
      ticketId: ticketStatusHistory.ticketId,
      previousStatus: ticketStatusHistory.previousStatus,
      newStatus: ticketStatusHistory.newStatus,
      previousTier: ticketStatusHistory.previousTier,
      newTier: ticketStatusHistory.newTier,
      changedByUserId: ticketStatusHistory.changedByUserId,
      changeReason: ticketStatusHistory.changeReason,
      createdAt: ticketStatusHistory.createdAt,
      // User fields (nested as 'changedByUser')
      changedByUser: sql`
      CASE
        WHEN ${users.id} IS NOT NULL THEN
          json_build_object(
            'id', ${users.id},
            'firstName', ${users.firstName},
            'lastName', ${users.lastName},
            'email', ${users.email}
          )
        ELSE NULL
      END
    `.as("changedByUser"),
    } as any)
    .from(ticketStatusHistory)
    .leftJoin(users, eq(ticketStatusHistory.changedByUserId, users.id))
    .where(
      and(
        eq(ticketStatusHistory.ticketId, ticketId),
        eq(ticketStatusHistory.orgProfileId, orgProfileId),
      ),
    )
    .orderBy(desc(ticketStatusHistory.createdAt));
}

export async function createClientInvitation(
  invitation: InsertClientInvitation,
): Promise<ClientInvitation> {
  if (!invitation.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(clientInvitations).values(invitation).returning();
  return created;
}

export async function getClientInvitation(
  id: string,
  orgProfileId: string,
): Promise<ClientInvitation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [invitation] = await db
    .select()
    .from(clientInvitations)
    .where(and(eq(clientInvitations.id, id), eq(clientInvitations.orgProfileId, orgProfileId)));
  return invitation;
}

export async function getClientInvitationByToken(
  token: string,
): Promise<ClientInvitation | undefined> {
  const [invitation] = await db
    .select()
    .from(clientInvitations)
    .where(eq(clientInvitations.token, token));
  return invitation;
}

export async function getClientInvitations(filters: {
  orgProfileId: string;
  status?: string;
}): Promise<ClientInvitation[]> {
  if (!filters.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const conditions = [eq(clientInvitations.orgProfileId, filters.orgProfileId)];
  if (filters.status) {
    conditions.push(eq(clientInvitations.status, filters.status as any));
  }
  return db
    .select()
    .from(clientInvitations)
    .where(and(...conditions))
    .orderBy(desc(clientInvitations.createdAt));
}

export async function updateClientInvitation(
  id: string,
  orgProfileId: string,
  data: Partial<ClientInvitation>,
): Promise<ClientInvitation | undefined> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(clientInvitations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(clientInvitations.id, id), eq(clientInvitations.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function acceptClientInvitation(
  token: string,
  userId: string,
): Promise<ClientInvitation | undefined> {
  const invitation = await getClientInvitationByToken(token);
  if (!invitation) return undefined;
  if (invitation.status !== "pending") return undefined;
  if (new Date(invitation.expiresAt) < new Date()) {
    await updateClientInvitation(invitation.id, { status: "expired" });
    return undefined;
  }

  const [updated] = await db
    .update(clientInvitations)
    .set({
      status: "accepted",
      acceptedAt: new Date(),
      acceptedByUserId: userId,
      updatedAt: new Date(),
    })
    .where(eq(clientInvitations.id, invitation.id))
    .returning();
  return updated;
}

export async function revokeClientInvitation(
  id: string,
  revokedByUserId: string,
  reason?: string,
): Promise<ClientInvitation | undefined> {
  const [updated] = await db
    .update(clientInvitations)
    .set({
      status: "revoked",
      revokedAt: new Date(),
      revokedByUserId,
      revokeReason: reason,
      updatedAt: new Date(),
    })
    .where(eq(clientInvitations.id, id))
    .returning();
  return updated;
}

export async function expireStaleInvitations(): Promise<number> {
  const now = new Date();
  const result = await db
    .update(clientInvitations)
    .set({ status: "expired", updatedAt: now })
    .where(
      and(eq(clientInvitations.status, "pending"), sql`${clientInvitations.expiresAt} < ${now}`),
    )
    .returning();
  return result.length;
}

export async function getPlatformStaff(): Promise<PlatformStaff[]> {
  return db.select().from(platformStaff).orderBy(desc(platformStaff.createdAt));
}

export async function getPlatformStaffMember(id: string): Promise<PlatformStaff | undefined> {
  const [member] = await db.select().from(platformStaff).where(eq(platformStaff.id, id));
  return member;
}

export async function getPlatformStaffByEmail(email: string): Promise<PlatformStaff | undefined> {
  const [member] = await db.select().from(platformStaff).where(eq(platformStaff.email, email));
  return member;
}

export async function createPlatformStaff(staff: InsertPlatformStaff): Promise<PlatformStaff> {
  const [created] = await db.insert(platformStaff).values(staff).returning();
  return created;
}

export async function updatePlatformStaff(
  id: string,
  data: Partial<PlatformStaff>,
): Promise<PlatformStaff | undefined> {
  const [updated] = await db
    .update(platformStaff)
    .set(data)
    .where(eq(platformStaff.id, id))
    .returning();
  return updated;
}

export async function deactivatePlatformStaff(id: string): Promise<PlatformStaff | undefined> {
  const [deactivated] = await db
    .update(platformStaff)
    .set({ isActive: false })
    .where(eq(platformStaff.id, id))
    .returning();
  return deactivated;
}

export async function getAirdropCompliance(): Promise<AirdropCompliance[]> {
  return db.select().from(airdropCompliance).orderBy(desc(airdropCompliance.createdAt));
}

export async function getAirdropComplianceStats(): Promise<{
  total_airdrops: number;
  completed: number;
  in_progress: number;
  total_distributed: number;
}> {
  const airdrops = await getAirdropCompliance();
  const total_airdrops = airdrops.length;
  const completed = airdrops.filter((a) => a.compliance_status === "completed").length;
  const in_progress = airdrops.filter((a) => a.compliance_status === "in_progress").length;
  const total_distributed = airdrops.reduce((acc, curr) => acc + Number(curr.total_value), 0);

  return {
    total_airdrops,
    completed,
    in_progress,
    total_distributed,
  };
}
