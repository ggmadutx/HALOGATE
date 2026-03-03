import { db } from "../db";
import { and, count, desc, eq, isNull, or } from "drizzle-orm";
import { logger } from "../logger";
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

export async function getNotifications(userId: string, orgProfileId?: string): Promise<Notification[]> {
  if (orgProfileId) {
    return db.select().from(notifications)
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(notifications.createdAt));
  }

  // Platform admin or legacy call: filter by userId only
  logger.debug('[Security] getNotifications() called without orgProfileId - should only be used by platform admins');
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function getNotification(id: number): Promise<Notification | undefined> {
  const [notification] = await db.select().from(notifications).where(eq(notifications.id, id));
  return notification;
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const result = await db.select().from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  return result.length;
}

export async function createNotification(data: InsertNotification): Promise<Notification> {
  const [notification] = await db.insert(notifications).values(data).returning();
  return notification;
}

export async function markNotificationRead(id: number): Promise<Notification | undefined> {
  const [notification] = await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id)).returning();
  return notification;
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
}

export async function deleteNotification(id: number): Promise<void> {
  await db.delete(notifications).where(eq(notifications.id, id));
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

export async function updateDemoRequest(id: string, data: Partial<InsertDemoRequest>): Promise<DemoRequest | undefined> {
  const [request] = await db.update(demoRequests).set({ ...data, updatedAt: new Date() }).where(eq(demoRequests.id, id)).returning();
  return request;
}

export async function getScheduledReports(orgProfileId?: string): Promise<ScheduledReport[]> {
  if (orgProfileId) {
    return db.select().from(scheduledReports)
      .where(eq(scheduledReports.orgProfileId, orgProfileId))
      .orderBy(desc(scheduledReports.createdAt));
  }

  // Platform admin or legacy call: no filter
  logger.debug('[Security] getScheduledReports() called without orgProfileId - should only be used by platform admins');
  return db.select().from(scheduledReports)
    .orderBy(desc(scheduledReports.createdAt));
}

export async function getScheduledReport(id: number): Promise<ScheduledReport | undefined> {
  const [report] = await db.select().from(scheduledReports).where(eq(scheduledReports.id, id));
  return report;
}

export async function createScheduledReport(report: InsertScheduledReport): Promise<ScheduledReport> {
  const [created] = await db.insert(scheduledReports).values(report).returning();
  return created;
}

export async function updateScheduledReport(id: number, data: Partial<ScheduledReport>): Promise<ScheduledReport | undefined> {
  const [updated] = await db.update(scheduledReports).set({ ...data, updatedAt: new Date() }).where(eq(scheduledReports.id, id)).returning();
  return updated;
}

export async function deleteScheduledReport(id: number): Promise<void> {
  await db.delete(reportRunHistory).where(eq(reportRunHistory.scheduledReportId, id));
  await db.delete(scheduledReports).where(eq(scheduledReports.id, id));
}

export async function getReportRunHistory(scheduledReportId: number, orgProfileId?: string): Promise<ReportRunHistory[]> {
  if (orgProfileId) {
    // Verify scheduled report belongs to org via JOIN for defense-in-depth
    return db.select({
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
      .where(and(
        eq(reportRunHistory.scheduledReportId, scheduledReportId),
        eq(scheduledReports.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(reportRunHistory.startedAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getReportRunHistory() called without orgProfileId - scheduled report ownership not verified');
  return db.select().from(reportRunHistory)
    .where(eq(reportRunHistory.scheduledReportId, scheduledReportId))
    .orderBy(desc(reportRunHistory.startedAt));
}

export async function createReportRunHistory(run: InsertReportRunHistory): Promise<ReportRunHistory> {
  const [created] = await db.insert(reportRunHistory).values(run).returning();
  return created;
}

export async function updateReportRunHistory(id: number, data: Partial<ReportRunHistory>): Promise<ReportRunHistory | undefined> {
  const [updated] = await db.update(reportRunHistory).set(data).where(eq(reportRunHistory.id, id)).returning();
  return updated;
}

export async function getOnboardingChecklists(): Promise<OnboardingChecklist[]> {
  return db.select().from(onboardingChecklists).orderBy(onboardingChecklists.order);
}

export async function getOnboardingChecklist(id: string): Promise<OnboardingChecklist | undefined> {
  const [checklist] = await db.select().from(onboardingChecklists).where(eq(onboardingChecklists.id, id));
  return checklist;
}

export async function createOnboardingChecklist(data: InsertOnboardingChecklist): Promise<OnboardingChecklist> {
  const [checklist] = await db.insert(onboardingChecklists).values(data).returning();
  return checklist;
}

export async function getOnboardingProgress(userId: string, orgProfileId?: string): Promise<OnboardingProgress[]> {
  if (orgProfileId) {
    return db.select().from(onboardingProgress)
      .where(and(eq(onboardingProgress.userId, userId), eq(onboardingProgress.orgProfileId, orgProfileId)));
  }
  return db.select().from(onboardingProgress).where(eq(onboardingProgress.userId, userId));
}

export async function createOnboardingProgress(data: InsertOnboardingProgress): Promise<OnboardingProgress> {
  const [progress] = await db.insert(onboardingProgress).values(data).returning();
  return progress;
}

export async function updateOnboardingProgress(id: string, data: Partial<OnboardingProgress>): Promise<OnboardingProgress | undefined> {
  const [updated] = await db.update(onboardingProgress)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(onboardingProgress.id, id))
    .returning();
  return updated;
}

export async function getGuidedTours(): Promise<GuidedTour[]> {
  return db.select().from(guidedTours).where(eq(guidedTours.isActive, true)).orderBy(guidedTours.order);
}

export async function getGuidedTour(id: string): Promise<GuidedTour | undefined> {
  const [tour] = await db.select().from(guidedTours).where(eq(guidedTours.id, id));
  return tour;
}

export async function getGuidedTourProgress(userId: string): Promise<GuidedTourProgress[]> {
  return db.select().from(guidedTourProgress).where(eq(guidedTourProgress.userId, userId));
}

export async function createGuidedTourProgress(data: InsertGuidedTourProgress): Promise<GuidedTourProgress> {
  const [progress] = await db.insert(guidedTourProgress).values(data).returning();
  return progress;
}

export async function updateGuidedTourProgress(id: string, data: Partial<GuidedTourProgress>): Promise<GuidedTourProgress | undefined> {
  const [updated] = await db.update(guidedTourProgress)
    .set(data)
    .where(eq(guidedTourProgress.id, id))
    .returning();
  return updated;
}

export async function getQuickStartTemplates(): Promise<QuickStartTemplate[]> {
  return db.select().from(quickStartTemplates).where(eq(quickStartTemplates.isActive, true)).orderBy(quickStartTemplates.order);
}

export async function getQuickStartTemplate(id: string): Promise<QuickStartTemplate | undefined> {
  const [template] = await db.select().from(quickStartTemplates).where(eq(quickStartTemplates.id, id));
  return template;
}

export async function getQuickStartTemplatesByIndustry(industry: string): Promise<QuickStartTemplate[]> {
  return db.select().from(quickStartTemplates)
    .where(and(eq(quickStartTemplates.industry, industry), eq(quickStartTemplates.isActive, true)))
    .orderBy(quickStartTemplates.order);
}

export async function getAllHelpPanels(): Promise<HelpPanel[]> {
  return db.select().from(helpPanels)
    .where(eq(helpPanels.isActive, true))
    .orderBy(helpPanels.title);
}

export async function getHelpPanel(pageKey: string): Promise<HelpPanel | undefined> {
  const [panel] = await db.select().from(helpPanels)
    .where(and(eq(helpPanels.pageKey, pageKey), eq(helpPanels.isActive, true)));
  return panel;
}

export async function createHelpPanel(data: InsertHelpPanel): Promise<HelpPanel> {
  const [panel] = await db.insert(helpPanels).values(data).returning();
  return panel;
}

export async function updateHelpPanel(id: string, data: Partial<HelpPanel>): Promise<HelpPanel | undefined> {
  const [updated] = await db.update(helpPanels)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(helpPanels.id, id))
    .returning();
  return updated;
}

export async function getKnowledgeBaseArticles(category?: string): Promise<KnowledgeBaseArticle[]> {
  if (category) {
    return db.select().from(knowledgeBaseArticles)
      .where(and(eq(knowledgeBaseArticles.category, category), eq(knowledgeBaseArticles.isPublished, true)))
      .orderBy(desc(knowledgeBaseArticles.isFeatured), desc(knowledgeBaseArticles.createdAt));
  }
  return db.select().from(knowledgeBaseArticles)
    .where(eq(knowledgeBaseArticles.isPublished, true))
    .orderBy(desc(knowledgeBaseArticles.isFeatured), desc(knowledgeBaseArticles.createdAt));
}

export async function getKnowledgeBaseArticle(id: string): Promise<KnowledgeBaseArticle | undefined> {
  const [article] = await db.select().from(knowledgeBaseArticles).where(eq(knowledgeBaseArticles.id, id));
  return article;
}

export async function getKnowledgeBaseArticleBySlug(slug: string): Promise<KnowledgeBaseArticle | undefined> {
  const [article] = await db.select().from(knowledgeBaseArticles)
    .where(and(eq(knowledgeBaseArticles.slug, slug), eq(knowledgeBaseArticles.isPublished, true)));
  return article;
}

export async function searchKnowledgeBase(query: string): Promise<KnowledgeBaseArticle[]> {
  const lowerQuery = query.toLowerCase();
  const allArticles = await db.select().from(knowledgeBaseArticles)
    .where(eq(knowledgeBaseArticles.isPublished, true));
  return allArticles.filter(article => 
    article.title.toLowerCase().includes(lowerQuery) ||
    article.summary?.toLowerCase().includes(lowerQuery) ||
    article.content.toLowerCase().includes(lowerQuery)
  );
}

export async function getGlossaryTerms(category?: string): Promise<GlossaryTerm[]> {
  if (category) {
    return db.select().from(glossaryTerms)
      .where(and(eq(glossaryTerms.category, category), eq(glossaryTerms.isActive, true)))
      .orderBy(glossaryTerms.term);
  }
  return db.select().from(glossaryTerms)
    .where(eq(glossaryTerms.isActive, true))
    .orderBy(glossaryTerms.term);
}

export async function getGlossaryTerm(id: string): Promise<GlossaryTerm | undefined> {
  const [term] = await db.select().from(glossaryTerms).where(eq(glossaryTerms.id, id));
  return term;
}

export async function searchGlossaryTerms(query: string): Promise<GlossaryTerm[]> {
  const lowerQuery = query.toLowerCase();
  const allTerms = await db.select().from(glossaryTerms)
    .where(eq(glossaryTerms.isActive, true));
  return allTerms.filter(term => 
    term.term.toLowerCase().includes(lowerQuery) ||
    term.acronym?.toLowerCase().includes(lowerQuery) ||
    term.definition.toLowerCase().includes(lowerQuery)
  );
}

export async function getUserMilestones(userId: string, orgProfileId?: string): Promise<UserMilestone[]> {
  if (orgProfileId) {
    return db.select().from(userMilestones)
      .where(and(eq(userMilestones.userId, userId), eq(userMilestones.orgProfileId, orgProfileId)))
      .orderBy(desc(userMilestones.achievedAt));
  }
  return db.select().from(userMilestones)
    .where(eq(userMilestones.userId, userId))
    .orderBy(desc(userMilestones.achievedAt));
}

export async function createUserMilestone(data: InsertUserMilestone): Promise<UserMilestone> {
  const [milestone] = await db.insert(userMilestones).values(data).returning();
  return milestone;
}

export async function updateUserMilestone(id: string, data: Partial<UserMilestone>): Promise<UserMilestone | undefined> {
  const [updated] = await db.update(userMilestones)
    .set(data)
    .where(eq(userMilestones.id, id))
    .returning();
  return updated;
}

export async function getSmartRecommendations(orgProfileId: string): Promise<SmartRecommendation[]> {
  return db.select().from(smartRecommendations)
    .where(and(
      eq(smartRecommendations.orgProfileId, orgProfileId),
      eq(smartRecommendations.isActive, true),
      eq(smartRecommendations.isDismissed, false)
    ))
    .orderBy(smartRecommendations.priority, desc(smartRecommendations.createdAt));
}

export async function createSmartRecommendation(data: InsertSmartRecommendation): Promise<SmartRecommendation> {
  const [recommendation] = await db.insert(smartRecommendations).values(data).returning();
  return recommendation;
}

export async function updateSmartRecommendation(id: string, data: Partial<SmartRecommendation>): Promise<SmartRecommendation | undefined> {
  const [updated] = await db.update(smartRecommendations)
    .set(data)
    .where(eq(smartRecommendations.id, id))
    .returning();
  return updated;
}

export async function getComplianceHealthSnapshots(orgProfileId: string, limit: number = 30): Promise<ComplianceHealthSnapshot[]> {
  return db.select().from(complianceHealthSnapshots)
    .where(eq(complianceHealthSnapshots.orgProfileId, orgProfileId))
    .orderBy(desc(complianceHealthSnapshots.snapshotDate))
    .limit(limit);
}

export async function getLatestComplianceHealthSnapshot(orgProfileId: string): Promise<ComplianceHealthSnapshot | undefined> {
  const [snapshot] = await db.select().from(complianceHealthSnapshots)
    .where(eq(complianceHealthSnapshots.orgProfileId, orgProfileId))
    .orderBy(desc(complianceHealthSnapshots.snapshotDate))
    .limit(1);
  return snapshot;
}

export async function createComplianceHealthSnapshot(data: InsertComplianceHealthSnapshot): Promise<ComplianceHealthSnapshot> {
  const [snapshot] = await db.insert(complianceHealthSnapshots).values(data).returning();
  return snapshot;
}

export async function getCrossPortalNotifications(userId?: string, audience?: string, orgProfileId?: string): Promise<CrossPortalNotification[]> {
  // SECURITY: Require at least one scope identifier
  if (!userId && !orgProfileId && !audience) {
    return [];
  }
  
  // Build OR conditions to support broadcasts (user_id=NULL) + direct messages
  // Matches: (userId match) OR (org match via targetRef) OR (audience-wide broadcasts)
  const matchConditions: any[] = [];
  if (userId) {
    matchConditions.push(eq(crossPortalNotifications.userId, userId));
  }
  if (orgProfileId) {
    matchConditions.push(eq(crossPortalNotifications.orgProfileId, orgProfileId));
  }
  // Include audience-wide broadcasts (no specific userId) if audience is specified
  if (audience) {
    matchConditions.push(
      and(
        eq(crossPortalNotifications.audience, audience as any),
        isNull(crossPortalNotifications.userId)
      )
    );
  }
  
  // Safety check: ensure we have at least one condition
  if (matchConditions.length === 0) {
    return [];
  }
  
  // Combine: (any match condition) AND (not dismissed)
  const whereClause = matchConditions.length === 1
    ? and(matchConditions[0], isNull(crossPortalNotifications.dismissedAt))
    : and(or(...matchConditions), isNull(crossPortalNotifications.dismissedAt));
  
  return db.select().from(crossPortalNotifications)
    .where(whereClause)
    .orderBy(desc(crossPortalNotifications.createdAt))
    .limit(50);
}

export async function getCrossPortalNotification(id: string): Promise<CrossPortalNotification | undefined> {
  const [notification] = await db.select().from(crossPortalNotifications)
    .where(eq(crossPortalNotifications.id, id));
  return notification;
}

export async function getCrossPortalUnreadCount(userId?: string, audience?: string, orgProfileId?: string): Promise<number> {
  // SECURITY: Require at least one scope identifier
  if (!userId && !orgProfileId && !audience) {
    return 0;
  }
  
  // Build OR conditions matching getCrossPortalNotifications logic
  const matchConditions: any[] = [];
  if (userId) {
    matchConditions.push(eq(crossPortalNotifications.userId, userId));
  }
  if (orgProfileId) {
    matchConditions.push(eq(crossPortalNotifications.orgProfileId, orgProfileId));
  }
  if (audience) {
    matchConditions.push(
      and(
        eq(crossPortalNotifications.audience, audience as any),
        isNull(crossPortalNotifications.userId)
      )
    );
  }
  
  // Safety check: ensure we have at least one condition
  if (matchConditions.length === 0) {
    return 0;
  }
  
  // Combine conditions safely
  const orCondition = matchConditions.length === 1 ? matchConditions[0] : or(...matchConditions);
  const whereClause = and(
    orCondition,
    isNull(crossPortalNotifications.readAt),
    isNull(crossPortalNotifications.dismissedAt)
  );
  
  const result = await db.select().from(crossPortalNotifications)
    .where(whereClause);
  return result.length;
}

export async function createCrossPortalNotification(data: InsertCrossPortalNotification): Promise<CrossPortalNotification> {
  const [notification] = await db.insert(crossPortalNotifications).values(data).returning();
  return notification;
}

export async function markCrossPortalNotificationRead(id: string): Promise<CrossPortalNotification | undefined> {
  const [notification] = await db.update(crossPortalNotifications)
    .set({ readAt: new Date() })
    .where(eq(crossPortalNotifications.id, id))
    .returning();
  return notification;
}

export async function dismissCrossPortalNotification(id: string): Promise<CrossPortalNotification | undefined> {
  const [notification] = await db.update(crossPortalNotifications)
    .set({ dismissedAt: new Date() })
    .where(eq(crossPortalNotifications.id, id))
    .returning();
  return notification;
}

export async function getPlatformEvents(limit: number = 100): Promise<PlatformEvent[]> {
  return db.select().from(platformEvents)
    .orderBy(desc(platformEvents.createdAt))
    .limit(limit);
}

export async function getPlatformEventsByTopic(topic: string): Promise<PlatformEvent[]> {
  return db.select().from(platformEvents)
    .where(eq(platformEvents.topic, topic as any))
    .orderBy(desc(platformEvents.createdAt));
}

export async function getPlatformEventsCount(since?: Date): Promise<number> {
  if (since) {
    const result = await db.select({ count: count() }).from(platformEvents)
      .where(sql`${platformEvents.createdAt} >= ${since}`);
    return result[0]?.count || 0;
  }
  const result = await db.select({ count: count() }).from(platformEvents);
  return result[0]?.count || 0;
}

export async function getEventsByType(): Promise<{ topic: string; count: number }[]> {
  const result = await db.select({
    topic: platformEvents.topic,
    count: count(),
  })
    .from(platformEvents)
    .groupBy(platformEvents.topic);
  return result.map(r => ({ topic: r.topic, count: Number(r.count) }));
}

export async function createPlatformEvent(data: InsertPlatformEvent): Promise<PlatformEvent> {
  const [event] = await db.insert(platformEvents).values(data).returning();
  return event;
}

export async function getPortalActivityLogs(limit: number = 100, orgProfileId?: string): Promise<PortalActivityLog[]> {
  if (orgProfileId) {
    return db.select().from(portalActivityLogs)
      .where(eq(portalActivityLogs.orgProfileId, orgProfileId))
      .orderBy(desc(portalActivityLogs.occurredAt))
      .limit(limit);
  }

  // Platform admin or legacy call: no filter
  logger.debug('[Security] getPortalActivityLogs() called without orgProfileId - should only be used by platform admins');
  return db.select().from(portalActivityLogs)
    .orderBy(desc(portalActivityLogs.occurredAt))
    .limit(limit);
}

export async function getPortalActivityByPortal(portalType: string, orgProfileId?: string): Promise<PortalActivityLog[]> {
  if (orgProfileId) {
    return db.select().from(portalActivityLogs)
      .where(and(
        eq(portalActivityLogs.portalType, portalType as any),
        eq(portalActivityLogs.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(portalActivityLogs.occurredAt));
  }

  // Platform admin or legacy call: no org filter
  logger.debug('[Security] getPortalActivityByPortal() called without orgProfileId - should only be used by platform admins');
  return db.select().from(portalActivityLogs)
    .where(eq(portalActivityLogs.portalType, portalType as any))
    .orderBy(desc(portalActivityLogs.occurredAt));
}

export async function getActivityTimeline(days: number = 7, orgProfileId?: string): Promise<{ date: string; count: number; portalType: string }[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  let logs;
  if (orgProfileId) {
    logs = await db.select().from(portalActivityLogs)
      .where(and(
        sql`${portalActivityLogs.occurredAt} >= ${since}`,
        eq(portalActivityLogs.orgProfileId, orgProfileId)
      ))
      .orderBy(portalActivityLogs.occurredAt);
  } else {
    // Platform admin or legacy call: no org filter
    logger.debug('[Security] getActivityTimeline() called without orgProfileId - should only be used by platform admins');
    logs = await db.select().from(portalActivityLogs)
      .where(sql`${portalActivityLogs.occurredAt} >= ${since}`)
      .orderBy(portalActivityLogs.occurredAt);
  }

  const grouped = new Map<string, { count: number; portalType: string }>();
  for (const log of logs) {
    const date = log.occurredAt ? new Date(log.occurredAt).toISOString().split('T')[0] : '';
    const key = `${date}-${log.portalType}`;
    if (grouped.has(key)) {
      grouped.get(key)!.count++;
    } else {
      grouped.set(key, { count: 1, portalType: log.portalType });
    }
  }

  return Array.from(grouped.entries()).map(([key, value]) => ({
    date: key.split('-').slice(0, 3).join('-'),
    ...value,
  }));
}

export async function createPortalActivityLog(data: InsertPortalActivityLog): Promise<PortalActivityLog> {
  const [log] = await db.insert(portalActivityLogs).values(data).returning();
  return log;
}

export async function getSupportTickets(filters?: { 
  orgProfileId?: string; 
  status?: string; 
  priority?: string; 
  assignedToUserId?: string; 
  resellerPartnerId?: string 
}): Promise<SupportTicket[]> {
  const conditions = [];
  if (filters?.orgProfileId) {
    conditions.push(eq(supportTickets.orgProfileId, filters.orgProfileId));
  }
  if (filters?.status) {
    conditions.push(eq(supportTickets.status, filters.status as any));
  }
  if (filters?.priority) {
    conditions.push(eq(supportTickets.priority, filters.priority as any));
  }
  if (filters?.assignedToUserId) {
    conditions.push(eq(supportTickets.assignedToUserId, filters.assignedToUserId));
  }
  if (filters?.resellerPartnerId) {
    conditions.push(eq(supportTickets.resellerPartnerId, filters.resellerPartnerId));
  }
  
  if (conditions.length === 0) {
    return db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));
  }
  return db.select().from(supportTickets)
    .where(and(...conditions))
    .orderBy(desc(supportTickets.createdAt));
}

export async function getSupportTicket(id: string): Promise<SupportTicket | undefined> {
  const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
  return ticket;
}

export async function getSupportTicketByNumber(ticketNumber: string): Promise<SupportTicket | undefined> {
  const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.ticketNumber, ticketNumber));
  return ticket;
}

export async function createSupportTicket(ticket: InsertSupportTicket & { ticketNumber: string }): Promise<SupportTicket> {
  const [created] = await db.insert(supportTickets).values(ticket).returning();
  return created;
}

export async function updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket | undefined> {
  const [updated] = await db.update(supportTickets)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(supportTickets.id, id))
    .returning();
  return updated;
}

export async function getTicketComments(ticketId: string, includeInternal: boolean = false): Promise<TicketComment[]> {
  if (includeInternal) {
    return db.select().from(ticketComments)
      .where(eq(ticketComments.ticketId, ticketId))
      .orderBy(ticketComments.createdAt);
  }
  return db.select().from(ticketComments)
    .where(and(
      eq(ticketComments.ticketId, ticketId),
      eq(ticketComments.isInternal, false)
    ))
    .orderBy(ticketComments.createdAt);
}

export async function createTicketComment(comment: InsertTicketComment): Promise<TicketComment> {
  const [created] = await db.insert(ticketComments).values(comment).returning();
  return created;
}

export async function getSlaPolicies(): Promise<SlaPolicy[]> {
  return db.select().from(slaPolicies).where(eq(slaPolicies.isActive, true));
}

export async function getSlaPolicy(priority: string, subscriptionTier?: string): Promise<SlaPolicy | undefined> {
  // Try to find tier-specific policy first
  if (subscriptionTier) {
    const [tierPolicy] = await db.select().from(slaPolicies)
      .where(and(
        eq(slaPolicies.priority, priority as any),
        eq(slaPolicies.subscriptionTier, subscriptionTier as any),
        eq(slaPolicies.isActive, true)
      ));
    if (tierPolicy) return tierPolicy;
  }
  // Fall back to default policy (no tier specified)
  const [defaultPolicy] = await db.select().from(slaPolicies)
    .where(and(
      eq(slaPolicies.priority, priority as any),
      isNull(slaPolicies.subscriptionTier),
      eq(slaPolicies.isActive, true)
    ));
  return defaultPolicy;
}

export async function createSlaPolicy(policy: InsertSlaPolicy): Promise<SlaPolicy> {
  const [created] = await db.insert(slaPolicies).values(policy).returning();
  return created;
}

export async function getCannedResponses(category?: string): Promise<CannedResponse[]> {
  if (category) {
    return db.select().from(cannedResponses)
      .where(and(
        eq(cannedResponses.category, category as any),
        eq(cannedResponses.isActive, true)
      ))
      .orderBy(desc(cannedResponses.usageCount));
  }
  return db.select().from(cannedResponses)
    .where(eq(cannedResponses.isActive, true))
    .orderBy(desc(cannedResponses.usageCount));
}

export async function getCannedResponse(id: string): Promise<CannedResponse | undefined> {
  const [response] = await db.select().from(cannedResponses).where(eq(cannedResponses.id, id));
  return response;
}

export async function createCannedResponse(response: InsertCannedResponse): Promise<CannedResponse> {
  const [created] = await db.insert(cannedResponses).values(response).returning();
  return created;
}

export async function updateCannedResponse(id: string, data: Partial<CannedResponse>): Promise<CannedResponse | undefined> {
  const [updated] = await db.update(cannedResponses)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(cannedResponses.id, id))
    .returning();
  return updated;
}

export async function getTicketStats(filters?: { orgProfileId?: string; resellerPartnerId?: string }): Promise<{
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  slaBreached: number;
  avgResolutionTimeHours: number;
}> {
  const conditions = [];
  if (filters?.orgProfileId) {
    conditions.push(eq(supportTickets.orgProfileId, filters.orgProfileId));
  }
  if (filters?.resellerPartnerId) {
    conditions.push(eq(supportTickets.resellerPartnerId, filters.resellerPartnerId));
  }

  const allTickets = conditions.length > 0
    ? await db.select().from(supportTickets).where(and(...conditions))
    : await db.select().from(supportTickets);

  const total = allTickets.length;
  const open = allTickets.filter(t => t.status === 'open' || t.status === 'reopened').length;
  const inProgress = allTickets.filter(t => t.status === 'in_progress' || t.status === 'waiting_customer' || t.status === 'waiting_vendor' || t.status === 'escalated').length;
  const resolved = allTickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
  const slaBreached = allTickets.filter(t => t.slaBreached).length;

  // Calculate average resolution time for resolved tickets
  const resolvedTickets = allTickets.filter(t => t.resolvedAt && t.createdAt);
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

export async function createTicketStatusHistory(data: InsertTicketStatusHistory): Promise<TicketStatusHistory> {
  const [created] = await db.insert(ticketStatusHistory).values(data).returning();
  return created;
}

export async function getTicketStatusHistory(ticketId: string): Promise<TicketStatusHistory[]> {
  return db.select().from(ticketStatusHistory)
    .where(eq(ticketStatusHistory.ticketId, ticketId))
    .orderBy(desc(ticketStatusHistory.createdAt));
}

export async function getTicketStatusHistoryWithUsers(ticketId: string): Promise<Array<TicketStatusHistory & { changedByUser: { id: string; firstName: string | null; lastName: string | null; email: string } | null }>> {
  return db.select({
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
    `.as('changedByUser')
  } as any)
    .from(ticketStatusHistory)
    .leftJoin(users, eq(ticketStatusHistory.changedByUserId, users.id))
    .where(eq(ticketStatusHistory.ticketId, ticketId))
    .orderBy(desc(ticketStatusHistory.createdAt));
}

export async function createClientInvitation(invitation: InsertClientInvitation): Promise<ClientInvitation> {
  const [created] = await db.insert(clientInvitations).values(invitation).returning();
  return created;
}

export async function getClientInvitation(id: string): Promise<ClientInvitation | undefined> {
  const [invitation] = await db.select().from(clientInvitations).where(eq(clientInvitations.id, id));
  return invitation;
}

export async function getClientInvitationByToken(token: string): Promise<ClientInvitation | undefined> {
  const [invitation] = await db.select().from(clientInvitations).where(eq(clientInvitations.token, token));
  return invitation;
}

export async function getClientInvitations(filters?: { orgProfileId?: string; status?: string }): Promise<ClientInvitation[]> {
  const conditions = [];
  if (filters?.orgProfileId) {
    conditions.push(eq(clientInvitations.orgProfileId, filters.orgProfileId));
  }
  if (filters?.status) {
    conditions.push(eq(clientInvitations.status, filters.status as any));
  }
  if (conditions.length === 0) {
    return db.select().from(clientInvitations).orderBy(desc(clientInvitations.createdAt));
  }
  return db.select().from(clientInvitations)
    .where(and(...conditions))
    .orderBy(desc(clientInvitations.createdAt));
}

export async function updateClientInvitation(id: string, data: Partial<ClientInvitation>): Promise<ClientInvitation | undefined> {
  const [updated] = await db.update(clientInvitations)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(clientInvitations.id, id))
    .returning();
  return updated;
}

export async function acceptClientInvitation(token: string, userId: string): Promise<ClientInvitation | undefined> {
  const invitation = await getClientInvitationByToken(token);
  if (!invitation) return undefined;
  if (invitation.status !== 'pending') return undefined;
  if (new Date(invitation.expiresAt) < new Date()) {
    await updateClientInvitation(invitation.id, { status: 'expired' });
    return undefined;
  }
  
  const [updated] = await db.update(clientInvitations)
    .set({ 
      status: 'accepted', 
      acceptedAt: new Date(), 
      acceptedByUserId: userId,
      updatedAt: new Date() 
    })
    .where(eq(clientInvitations.id, invitation.id))
    .returning();
  return updated;
}

export async function revokeClientInvitation(id: string, revokedByUserId: string, reason?: string): Promise<ClientInvitation | undefined> {
  const [updated] = await db.update(clientInvitations)
    .set({ 
      status: 'revoked', 
      revokedAt: new Date(), 
      revokedByUserId,
      revokeReason: reason,
      updatedAt: new Date() 
    })
    .where(eq(clientInvitations.id, id))
    .returning();
  return updated;
}

export async function expireStaleInvitations(): Promise<number> {
  const now = new Date();
  const result = await db.update(clientInvitations)
    .set({ status: 'expired', updatedAt: now })
    .where(and(
      eq(clientInvitations.status, 'pending'),
      sql`${clientInvitations.expiresAt} < ${now}`
    ))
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

export async function updatePlatformStaff(id: string, data: Partial<PlatformStaff>): Promise<PlatformStaff | undefined> {
  const [updated] = await db.update(platformStaff)
    .set(data)
    .where(eq(platformStaff.id, id))
    .returning();
  return updated;
}

export async function deactivatePlatformStaff(id: string): Promise<PlatformStaff | undefined> {
  const [deactivated] = await db.update(platformStaff)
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
