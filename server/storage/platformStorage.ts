import { db, withTenantRLS, withPlatformContext } from "../db";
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
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(notifications)
          .where(and(
            eq(notifications.userId, userId),
            eq(notifications.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(notifications.createdAt));
      }

      // Platform admin or legacy call: filter by userId only
      logger.debug('[Security] getNotifications() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(notifications)
          .where(and(
            eq(notifications.userId, userId),
            eq(notifications.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(notifications.createdAt));
      }

      // Platform admin or legacy call: filter by userId only
      logger.debug('[Security] getNotifications() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt));
    });
}

export async function getNotification(id: number): Promise<Notification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.select().from(notifications).where(eq(notifications.id, id));
      return await notification;
    });
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
    return await withPlatformContext(async (tx) => {
      const result = await tx.select().from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
      return await result.length;
    });
}

export async function createNotification(data: InsertNotification): Promise<Notification> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.insert(notifications).values(data).returning();
      return await notification;
    });
}

export async function markNotificationRead(id: number): Promise<Notification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.update(notifications).set({ isRead: true }).where(eq(notifications.id, id)).returning();
      return await notification;
    });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
    });
}

export async function deleteNotification(id: number): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(notifications).where(eq(notifications.id, id));
    });
}

export async function getDemoRequests(): Promise<DemoRequest[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(demoRequests).orderBy(desc(demoRequests.createdAt));
    });
}

export async function getDemoRequest(id: string): Promise<DemoRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.select().from(demoRequests).where(eq(demoRequests.id, id));
      return await request;
    });
}

export async function createDemoRequest(data: InsertDemoRequest): Promise<DemoRequest> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.insert(demoRequests).values(data).returning();
      return await request;
    });
}

export async function updateDemoRequest(id: string, data: Partial<InsertDemoRequest>): Promise<DemoRequest | undefined> {
    return await withPlatformContext(async (tx) => {
      const [request] = await tx.update(demoRequests).set({ ...data, updatedAt: new Date() }).where(eq(demoRequests.id, id)).returning();
      return await request;
    });
}

export async function getScheduledReports(orgProfileId?: string): Promise<ScheduledReport[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(scheduledReports)
          .where(eq(scheduledReports.orgProfileId, orgProfileId))
          .orderBy(desc(scheduledReports.createdAt));
      }

      // Platform admin or legacy call: no filter
      logger.debug('[Security] getScheduledReports() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(scheduledReports)
        .orderBy(desc(scheduledReports.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(scheduledReports)
          .where(eq(scheduledReports.orgProfileId, orgProfileId))
          .orderBy(desc(scheduledReports.createdAt));
      }

      // Platform admin or legacy call: no filter
      logger.debug('[Security] getScheduledReports() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(scheduledReports)
        .orderBy(desc(scheduledReports.createdAt));
    });
}

export async function getScheduledReport(id: number): Promise<ScheduledReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.select().from(scheduledReports).where(eq(scheduledReports.id, id));
      return await report;
    });
}

export async function createScheduledReport(report: InsertScheduledReport): Promise<ScheduledReport> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(scheduledReports).values(report).returning();
      return await created;
    });
}

export async function updateScheduledReport(id: number, data: Partial<ScheduledReport>): Promise<ScheduledReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(scheduledReports).set({ ...data, updatedAt: new Date() }).where(eq(scheduledReports.id, id)).returning();
      return await updated;
    });
}

export async function deleteScheduledReport(id: number): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(reportRunHistory).where(eq(reportRunHistory.scheduledReportId, id));
      await tx.delete(scheduledReports).where(eq(scheduledReports.id, id));
    });
}

export async function getReportRunHistory(scheduledReportId: number, orgProfileId?: string): Promise<ReportRunHistory[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        // Verify scheduled report belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(reportRunHistory)
        .where(eq(reportRunHistory.scheduledReportId, scheduledReportId))
        .orderBy(desc(reportRunHistory.startedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        // Verify scheduled report belongs to org via JOIN for defense-in-depth
        return await tx.select({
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
      return await tx.select().from(reportRunHistory)
        .where(eq(reportRunHistory.scheduledReportId, scheduledReportId))
        .orderBy(desc(reportRunHistory.startedAt));
    });
}

export async function createReportRunHistory(run: InsertReportRunHistory): Promise<ReportRunHistory> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(reportRunHistory).values(run).returning();
      return await created;
    });
}

export async function updateReportRunHistory(id: number, data: Partial<ReportRunHistory>): Promise<ReportRunHistory | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(reportRunHistory).set(data).where(eq(reportRunHistory.id, id)).returning();
      return await updated;
    });
}

export async function getOnboardingChecklists(): Promise<OnboardingChecklist[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(onboardingChecklists).orderBy(onboardingChecklists.order);
    });
}

export async function getOnboardingChecklist(id: string): Promise<OnboardingChecklist | undefined> {
    return await withPlatformContext(async (tx) => {
      const [checklist] = await tx.select().from(onboardingChecklists).where(eq(onboardingChecklists.id, id));
      return await checklist;
    });
}

export async function createOnboardingChecklist(data: InsertOnboardingChecklist): Promise<OnboardingChecklist> {
    return await withPlatformContext(async (tx) => {
      const [checklist] = await tx.insert(onboardingChecklists).values(data).returning();
      return await checklist;
    });
}

export async function getOnboardingProgress(userId: string, orgProfileId?: string): Promise<OnboardingProgress[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(onboardingProgress)
          .where(and(eq(onboardingProgress.userId, userId), eq(onboardingProgress.orgProfileId, orgProfileId)));
      }
      return await tx.select().from(onboardingProgress).where(eq(onboardingProgress.userId, userId));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(onboardingProgress)
          .where(and(eq(onboardingProgress.userId, userId), eq(onboardingProgress.orgProfileId, orgProfileId)));
      }
      return await tx.select().from(onboardingProgress).where(eq(onboardingProgress.userId, userId));
    });
}

export async function createOnboardingProgress(data: InsertOnboardingProgress): Promise<OnboardingProgress> {
    return await withPlatformContext(async (tx) => {
      const [progress] = await tx.insert(onboardingProgress).values(data).returning();
      return await progress;
    });
}

export async function updateOnboardingProgress(id: string, data: Partial<OnboardingProgress>): Promise<OnboardingProgress | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(onboardingProgress)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(onboardingProgress.id, id))
        .returning();
      return await updated;
    });
}

export async function getGuidedTours(): Promise<GuidedTour[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(guidedTours).where(eq(guidedTours.isActive, true)).orderBy(guidedTours.order);
    });
}

export async function getGuidedTour(id: string): Promise<GuidedTour | undefined> {
    return await withPlatformContext(async (tx) => {
      const [tour] = await tx.select().from(guidedTours).where(eq(guidedTours.id, id));
      return await tour;
    });
}

export async function getGuidedTourProgress(userId: string): Promise<GuidedTourProgress[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(guidedTourProgress).where(eq(guidedTourProgress.userId, userId));
    });
}

export async function createGuidedTourProgress(data: InsertGuidedTourProgress): Promise<GuidedTourProgress> {
    return await withPlatformContext(async (tx) => {
      const [progress] = await tx.insert(guidedTourProgress).values(data).returning();
      return await progress;
    });
}

export async function updateGuidedTourProgress(id: string, data: Partial<GuidedTourProgress>): Promise<GuidedTourProgress | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(guidedTourProgress)
        .set(data)
        .where(eq(guidedTourProgress.id, id))
        .returning();
      return await updated;
    });
}

export async function getQuickStartTemplates(): Promise<QuickStartTemplate[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(quickStartTemplates).where(eq(quickStartTemplates.isActive, true)).orderBy(quickStartTemplates.order);
    });
}

export async function getQuickStartTemplate(id: string): Promise<QuickStartTemplate | undefined> {
    return await withPlatformContext(async (tx) => {
      const [template] = await tx.select().from(quickStartTemplates).where(eq(quickStartTemplates.id, id));
      return await template;
    });
}

export async function getQuickStartTemplatesByIndustry(industry: string): Promise<QuickStartTemplate[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(quickStartTemplates)
        .where(and(eq(quickStartTemplates.industry, industry), eq(quickStartTemplates.isActive, true)))
        .orderBy(quickStartTemplates.order);
    });
}

export async function getAllHelpPanels(): Promise<HelpPanel[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(helpPanels)
        .where(eq(helpPanels.isActive, true))
        .orderBy(helpPanels.title);
    });
}

export async function getHelpPanel(pageKey: string): Promise<HelpPanel | undefined> {
    return await withPlatformContext(async (tx) => {
      const [panel] = await tx.select().from(helpPanels)
        .where(and(eq(helpPanels.pageKey, pageKey), eq(helpPanels.isActive, true)));
      return await panel;
    });
}

export async function createHelpPanel(data: InsertHelpPanel): Promise<HelpPanel> {
    return await withPlatformContext(async (tx) => {
      const [panel] = await tx.insert(helpPanels).values(data).returning();
      return await panel;
    });
}

export async function updateHelpPanel(id: string, data: Partial<HelpPanel>): Promise<HelpPanel | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(helpPanels)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(helpPanels.id, id))
        .returning();
      return await updated;
    });
}

export async function getKnowledgeBaseArticles(category?: string): Promise<KnowledgeBaseArticle[]> {
    return await withPlatformContext(async (tx) => {
      if (category) {
        return await tx.select().from(knowledgeBaseArticles)
          .where(and(eq(knowledgeBaseArticles.category, category), eq(knowledgeBaseArticles.isPublished, true)))
          .orderBy(desc(knowledgeBaseArticles.isFeatured), desc(knowledgeBaseArticles.createdAt));
      }
      return await tx.select().from(knowledgeBaseArticles)
        .where(eq(knowledgeBaseArticles.isPublished, true))
        .orderBy(desc(knowledgeBaseArticles.isFeatured), desc(knowledgeBaseArticles.createdAt));
    });
}

export async function getKnowledgeBaseArticle(id: string): Promise<KnowledgeBaseArticle | undefined> {
    return await withPlatformContext(async (tx) => {
      const [article] = await tx.select().from(knowledgeBaseArticles).where(eq(knowledgeBaseArticles.id, id));
      return await article;
    });
}

export async function getKnowledgeBaseArticleBySlug(slug: string): Promise<KnowledgeBaseArticle | undefined> {
    return await withPlatformContext(async (tx) => {
      const [article] = await tx.select().from(knowledgeBaseArticles)
        .where(and(eq(knowledgeBaseArticles.slug, slug), eq(knowledgeBaseArticles.isPublished, true)));
      return await article;
    });
}

export async function searchKnowledgeBase(query: string): Promise<KnowledgeBaseArticle[]> {
    return await withPlatformContext(async (tx) => {
      const lowerQuery = query.toLowerCase();
      const allArticles = await tx.select().from(knowledgeBaseArticles)
        .where(eq(knowledgeBaseArticles.isPublished, true));
      return await allArticles.filter(article => 
        article.title.toLowerCase().includes(lowerQuery) ||
        article.summary?.toLowerCase().includes(lowerQuery) ||
        article.content.toLowerCase().includes(lowerQuery)
      );
    });
}

export async function getGlossaryTerms(category?: string): Promise<GlossaryTerm[]> {
    return await withPlatformContext(async (tx) => {
      if (category) {
        return await tx.select().from(glossaryTerms)
          .where(and(eq(glossaryTerms.category, category), eq(glossaryTerms.isActive, true)))
          .orderBy(glossaryTerms.term);
      }
      return await tx.select().from(glossaryTerms)
        .where(eq(glossaryTerms.isActive, true))
        .orderBy(glossaryTerms.term);
    });
}

export async function getGlossaryTerm(id: string): Promise<GlossaryTerm | undefined> {
    return await withPlatformContext(async (tx) => {
      const [term] = await tx.select().from(glossaryTerms).where(eq(glossaryTerms.id, id));
      return await term;
    });
}

export async function searchGlossaryTerms(query: string): Promise<GlossaryTerm[]> {
    return await withPlatformContext(async (tx) => {
      const lowerQuery = query.toLowerCase();
      const allTerms = await tx.select().from(glossaryTerms)
        .where(eq(glossaryTerms.isActive, true));
      return await allTerms.filter(term => 
        term.term.toLowerCase().includes(lowerQuery) ||
        term.acronym?.toLowerCase().includes(lowerQuery) ||
        term.definition.toLowerCase().includes(lowerQuery)
      );
    });
}

export async function getUserMilestones(userId: string, orgProfileId?: string): Promise<UserMilestone[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(userMilestones)
          .where(and(eq(userMilestones.userId, userId), eq(userMilestones.orgProfileId, orgProfileId)))
          .orderBy(desc(userMilestones.achievedAt));
      }
      return await tx.select().from(userMilestones)
        .where(eq(userMilestones.userId, userId))
        .orderBy(desc(userMilestones.achievedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(userMilestones)
          .where(and(eq(userMilestones.userId, userId), eq(userMilestones.orgProfileId, orgProfileId)))
          .orderBy(desc(userMilestones.achievedAt));
      }
      return await tx.select().from(userMilestones)
        .where(eq(userMilestones.userId, userId))
        .orderBy(desc(userMilestones.achievedAt));
    });
}

export async function createUserMilestone(data: InsertUserMilestone): Promise<UserMilestone> {
    return await withPlatformContext(async (tx) => {
      const [milestone] = await tx.insert(userMilestones).values(data).returning();
      return await milestone;
    });
}

export async function updateUserMilestone(id: string, data: Partial<UserMilestone>): Promise<UserMilestone | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(userMilestones)
        .set(data)
        .where(eq(userMilestones.id, id))
        .returning();
      return await updated;
    });
}

export async function getSmartRecommendations(orgProfileId: string): Promise<SmartRecommendation[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(smartRecommendations)
        .where(and(
          eq(smartRecommendations.orgProfileId, orgProfileId),
          eq(smartRecommendations.isActive, true),
          eq(smartRecommendations.isDismissed, false)
        ))
        .orderBy(smartRecommendations.priority, desc(smartRecommendations.createdAt));
    });
}

export async function createSmartRecommendation(data: InsertSmartRecommendation): Promise<SmartRecommendation> {
    return await withPlatformContext(async (tx) => {
      const [recommendation] = await tx.insert(smartRecommendations).values(data).returning();
      return await recommendation;
    });
}

export async function updateSmartRecommendation(id: string, data: Partial<SmartRecommendation>): Promise<SmartRecommendation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(smartRecommendations)
        .set(data)
        .where(eq(smartRecommendations.id, id))
        .returning();
      return await updated;
    });
}

export async function getComplianceHealthSnapshots(orgProfileId: string, limit: number = 30): Promise<ComplianceHealthSnapshot[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select().from(complianceHealthSnapshots)
        .where(eq(complianceHealthSnapshots.orgProfileId, orgProfileId))
        .orderBy(desc(complianceHealthSnapshots.snapshotDate))
        .limit(limit);
    });
}

export async function getLatestComplianceHealthSnapshot(orgProfileId: string): Promise<ComplianceHealthSnapshot | undefined> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [snapshot] = await tx.select().from(complianceHealthSnapshots)
        .where(eq(complianceHealthSnapshots.orgProfileId, orgProfileId))
        .orderBy(desc(complianceHealthSnapshots.snapshotDate))
        .limit(1);
      return await snapshot;
    });
}

export async function createComplianceHealthSnapshot(data: InsertComplianceHealthSnapshot): Promise<ComplianceHealthSnapshot> {
    return await withPlatformContext(async (tx) => {
      const [snapshot] = await tx.insert(complianceHealthSnapshots).values(data).returning();
      return await snapshot;
    });
}

export async function getCrossPortalNotifications(userId?: string, audience?: string, orgProfileId?: string): Promise<CrossPortalNotification[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        // SECURITY: Require at least one scope identifier
      if (!userId && !orgProfileId && !audience) {
        return await [];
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
        return await [];
      }
      
      // Combine: (any match condition) AND (not dismissed)
      const whereClause = matchConditions.length === 1
        ? and(matchConditions[0], isNull(crossPortalNotifications.dismissedAt))
        : and(or(...matchConditions), isNull(crossPortalNotifications.dismissedAt));
      
      return await tx.select().from(crossPortalNotifications)
        .where(whereClause)
        .orderBy(desc(crossPortalNotifications.createdAt))
        .limit(50);
      });
    }
    return await withPlatformContext(async (tx) => {
      // SECURITY: Require at least one scope identifier
      if (!userId && !orgProfileId && !audience) {
        return await [];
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
        return await [];
      }
      
      // Combine: (any match condition) AND (not dismissed)
      const whereClause = matchConditions.length === 1
        ? and(matchConditions[0], isNull(crossPortalNotifications.dismissedAt))
        : and(or(...matchConditions), isNull(crossPortalNotifications.dismissedAt));
      
      return await tx.select().from(crossPortalNotifications)
        .where(whereClause)
        .orderBy(desc(crossPortalNotifications.createdAt))
        .limit(50);
    });
}

export async function getCrossPortalNotification(id: string): Promise<CrossPortalNotification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.select().from(crossPortalNotifications)
        .where(eq(crossPortalNotifications.id, id));
      return await notification;
    });
}

export async function getCrossPortalUnreadCount(userId?: string, audience?: string, orgProfileId?: string): Promise<number> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        // SECURITY: Require at least one scope identifier
      if (!userId && !orgProfileId && !audience) {
        return await 0;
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
        return await 0;
      }
      
      // Combine conditions safely
      const orCondition = matchConditions.length === 1 ? matchConditions[0] : or(...matchConditions);
      const whereClause = and(
        orCondition,
        isNull(crossPortalNotifications.readAt),
        isNull(crossPortalNotifications.dismissedAt)
      );
      
      const result = await tx.select().from(crossPortalNotifications)
        .where(whereClause);
      return await result.length;
      });
    }
    return await withPlatformContext(async (tx) => {
      // SECURITY: Require at least one scope identifier
      if (!userId && !orgProfileId && !audience) {
        return await 0;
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
        return await 0;
      }
      
      // Combine conditions safely
      const orCondition = matchConditions.length === 1 ? matchConditions[0] : or(...matchConditions);
      const whereClause = and(
        orCondition,
        isNull(crossPortalNotifications.readAt),
        isNull(crossPortalNotifications.dismissedAt)
      );
      
      const result = await tx.select().from(crossPortalNotifications)
        .where(whereClause);
      return await result.length;
    });
}

export async function createCrossPortalNotification(data: InsertCrossPortalNotification): Promise<CrossPortalNotification> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.insert(crossPortalNotifications).values(data).returning();
      return await notification;
    });
}

export async function markCrossPortalNotificationRead(id: string): Promise<CrossPortalNotification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.update(crossPortalNotifications)
        .set({ readAt: new Date() })
        .where(eq(crossPortalNotifications.id, id))
        .returning();
      return await notification;
    });
}

export async function dismissCrossPortalNotification(id: string): Promise<CrossPortalNotification | undefined> {
    return await withPlatformContext(async (tx) => {
      const [notification] = await tx.update(crossPortalNotifications)
        .set({ dismissedAt: new Date() })
        .where(eq(crossPortalNotifications.id, id))
        .returning();
      return await notification;
    });
}

export async function getPlatformEvents(limit: number = 100): Promise<PlatformEvent[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(platformEvents)
        .orderBy(desc(platformEvents.createdAt))
        .limit(limit);
    });
}

export async function getPlatformEventsByTopic(topic: string): Promise<PlatformEvent[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(platformEvents)
        .where(eq(platformEvents.topic, topic as any))
        .orderBy(desc(platformEvents.createdAt));
    });
}

export async function getPlatformEventsCount(since?: Date): Promise<number> {
    return await withPlatformContext(async (tx) => {
      if (since) {
        const result = await tx.select({ count: count() }).from(platformEvents)
          .where(sql`${platformEvents.createdAt} >= ${since}`);
        return await result[0]?.count || 0;
      }
      const result = await tx.select({ count: count() }).from(platformEvents);
      return await result[0]?.count || 0;
    });
}

export async function getEventsByType(): Promise<{ topic: string; count: number }[]> {
    return await withPlatformContext(async (tx) => {
      const result = await tx.select({
        topic: platformEvents.topic,
        count: count(),
      })
        .from(platformEvents)
        .groupBy(platformEvents.topic);
      return await result.map(r => ({ topic: r.topic, count: Number(r.count) }));
    });
}

export async function createPlatformEvent(data: InsertPlatformEvent): Promise<PlatformEvent> {
    return await withPlatformContext(async (tx) => {
      const [event] = await tx.insert(platformEvents).values(data).returning();
      return await event;
    });
}

export async function getPortalActivityLogs(limit: number = 100, orgProfileId?: string): Promise<PortalActivityLog[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(portalActivityLogs)
          .where(eq(portalActivityLogs.orgProfileId, orgProfileId))
          .orderBy(desc(portalActivityLogs.occurredAt))
          .limit(limit);
      }

      // Platform admin or legacy call: no filter
      logger.debug('[Security] getPortalActivityLogs() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(portalActivityLogs)
        .orderBy(desc(portalActivityLogs.occurredAt))
        .limit(limit);
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(portalActivityLogs)
          .where(eq(portalActivityLogs.orgProfileId, orgProfileId))
          .orderBy(desc(portalActivityLogs.occurredAt))
          .limit(limit);
      }

      // Platform admin or legacy call: no filter
      logger.debug('[Security] getPortalActivityLogs() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(portalActivityLogs)
        .orderBy(desc(portalActivityLogs.occurredAt))
        .limit(limit);
    });
}

export async function getPortalActivityByPortal(portalType: string, orgProfileId?: string): Promise<PortalActivityLog[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(portalActivityLogs)
          .where(and(
            eq(portalActivityLogs.portalType, portalType as any),
            eq(portalActivityLogs.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(portalActivityLogs.occurredAt));
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getPortalActivityByPortal() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(portalActivityLogs)
        .where(eq(portalActivityLogs.portalType, portalType as any))
        .orderBy(desc(portalActivityLogs.occurredAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(portalActivityLogs)
          .where(and(
            eq(portalActivityLogs.portalType, portalType as any),
            eq(portalActivityLogs.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(portalActivityLogs.occurredAt));
      }

      // Platform admin or legacy call: no org filter
      logger.debug('[Security] getPortalActivityByPortal() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(portalActivityLogs)
        .where(eq(portalActivityLogs.portalType, portalType as any))
        .orderBy(desc(portalActivityLogs.occurredAt));
    });
}

export async function getActivityTimeline(days: number = 7, orgProfileId?: string): Promise<{ date: string; count: number; portalType: string }[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        const since = new Date();
      since.setDate(since.getDate() - days);

      let logs;
      if (orgProfileId) {
        logs = await tx.select().from(portalActivityLogs)
          .where(and(
            sql`${portalActivityLogs.occurredAt} >= ${since}`,
            eq(portalActivityLogs.orgProfileId, orgProfileId)
          ))
          .orderBy(portalActivityLogs.occurredAt);
      } else {
        // Platform admin or legacy call: no org filter
        logger.debug('[Security] getActivityTimeline() called without orgProfileId - should only be used by platform admins');
        logs = await tx.select().from(portalActivityLogs)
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

      return await Array.from(grouped.entries()).map(([key, value]) => ({
        date: key.split('-').slice(0, 3).join('-'),
        ...value,
      }));
      });
    }
    return await withPlatformContext(async (tx) => {
      const since = new Date();
      since.setDate(since.getDate() - days);

      let logs;
      if (orgProfileId) {
        logs = await tx.select().from(portalActivityLogs)
          .where(and(
            sql`${portalActivityLogs.occurredAt} >= ${since}`,
            eq(portalActivityLogs.orgProfileId, orgProfileId)
          ))
          .orderBy(portalActivityLogs.occurredAt);
      } else {
        // Platform admin or legacy call: no org filter
        logger.debug('[Security] getActivityTimeline() called without orgProfileId - should only be used by platform admins');
        logs = await tx.select().from(portalActivityLogs)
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

      return await Array.from(grouped.entries()).map(([key, value]) => ({
        date: key.split('-').slice(0, 3).join('-'),
        ...value,
      }));
    });
}

export async function createPortalActivityLog(data: InsertPortalActivityLog): Promise<PortalActivityLog> {
    return await withPlatformContext(async (tx) => {
      const [log] = await tx.insert(portalActivityLogs).values(data).returning();
      return await log;
    });
}

export async function getSupportTickets(filters?: { 
  orgProfileId?: string; 
  status?: string; 
  priority?: string; 
  assignedToUserId?: string; 
  resellerPartnerId?: string 
}): Promise<SupportTicket[]> {
    return await withPlatformContext(async (tx) => {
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
        return await tx.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));
      }
      return await tx.select().from(supportTickets)
        .where(and(...conditions))
        .orderBy(desc(supportTickets.createdAt));
    });
}

export async function getSupportTicket(id: string): Promise<SupportTicket | undefined> {
    return await withPlatformContext(async (tx) => {
      const [ticket] = await tx.select().from(supportTickets).where(eq(supportTickets.id, id));
      return await ticket;
    });
}

export async function getSupportTicketByNumber(ticketNumber: string): Promise<SupportTicket | undefined> {
    return await withPlatformContext(async (tx) => {
      const [ticket] = await tx.select().from(supportTickets).where(eq(supportTickets.ticketNumber, ticketNumber));
      return await ticket;
    });
}

export async function createSupportTicket(ticket: InsertSupportTicket & { ticketNumber: string }): Promise<SupportTicket> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(supportTickets).values(ticket).returning();
      return await created;
    });
}

export async function updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(supportTickets)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(supportTickets.id, id))
        .returning();
      return await updated;
    });
}

export async function getTicketComments(ticketId: string, includeInternal: boolean = false): Promise<TicketComment[]> {
    return await withPlatformContext(async (tx) => {
      if (includeInternal) {
        return await tx.select().from(ticketComments)
          .where(eq(ticketComments.ticketId, ticketId))
          .orderBy(ticketComments.createdAt);
      }
      return await tx.select().from(ticketComments)
        .where(and(
          eq(ticketComments.ticketId, ticketId),
          eq(ticketComments.isInternal, false)
        ))
        .orderBy(ticketComments.createdAt);
    });
}

export async function createTicketComment(comment: InsertTicketComment): Promise<TicketComment> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(ticketComments).values(comment).returning();
      return await created;
    });
}

export async function getSlaPolicies(): Promise<SlaPolicy[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(slaPolicies).where(eq(slaPolicies.isActive, true));
    });
}

export async function getSlaPolicy(priority: string, subscriptionTier?: string): Promise<SlaPolicy | undefined> {
    return await withPlatformContext(async (tx) => {
      // Try to find tier-specific policy first
      if (subscriptionTier) {
        const [tierPolicy] = await tx.select().from(slaPolicies)
          .where(and(
            eq(slaPolicies.priority, priority as any),
            eq(slaPolicies.subscriptionTier, subscriptionTier as any),
            eq(slaPolicies.isActive, true)
          ));
        if (tierPolicy) return await tierPolicy;
      }
      // Fall back to default policy (no tier specified)
      const [defaultPolicy] = await tx.select().from(slaPolicies)
        .where(and(
          eq(slaPolicies.priority, priority as any),
          isNull(slaPolicies.subscriptionTier),
          eq(slaPolicies.isActive, true)
        ));
      return await defaultPolicy;
    });
}

export async function createSlaPolicy(policy: InsertSlaPolicy): Promise<SlaPolicy> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(slaPolicies).values(policy).returning();
      return await created;
    });
}

export async function getCannedResponses(category?: string): Promise<CannedResponse[]> {
    return await withPlatformContext(async (tx) => {
      if (category) {
        return await tx.select().from(cannedResponses)
          .where(and(
            eq(cannedResponses.category, category as any),
            eq(cannedResponses.isActive, true)
          ))
          .orderBy(desc(cannedResponses.usageCount));
      }
      return await tx.select().from(cannedResponses)
        .where(eq(cannedResponses.isActive, true))
        .orderBy(desc(cannedResponses.usageCount));
    });
}

export async function getCannedResponse(id: string): Promise<CannedResponse | undefined> {
    return await withPlatformContext(async (tx) => {
      const [response] = await tx.select().from(cannedResponses).where(eq(cannedResponses.id, id));
      return await response;
    });
}

export async function createCannedResponse(response: InsertCannedResponse): Promise<CannedResponse> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(cannedResponses).values(response).returning();
      return await created;
    });
}

export async function updateCannedResponse(id: string, data: Partial<CannedResponse>): Promise<CannedResponse | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(cannedResponses)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(cannedResponses.id, id))
        .returning();
      return await updated;
    });
}

export async function getTicketStats(filters?: { orgProfileId?: string; resellerPartnerId?: string }): Promise<{
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  slaBreached: number;
  avgResolutionTimeHours: number;
}> {
    return await withPlatformContext(async (tx) => {
      const conditions = [];
      if (filters?.orgProfileId) {
        conditions.push(eq(supportTickets.orgProfileId, filters.orgProfileId));
      }
      if (filters?.resellerPartnerId) {
        conditions.push(eq(supportTickets.resellerPartnerId, filters.resellerPartnerId));
      }

      const allTickets = conditions.length > 0
        ? await tx.select().from(supportTickets).where(and(...conditions))
        : await tx.select().from(supportTickets);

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
          return await sum + (resolved - created) / (1000 * 60 * 60);
        }, 0);
        avgResolutionTimeHours = Math.round(totalHours / resolvedTickets.length);
      }

      return await { total, open, inProgress, resolved, slaBreached, avgResolutionTimeHours };
    });
}

export async function createTicketStatusHistory(data: InsertTicketStatusHistory): Promise<TicketStatusHistory> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(ticketStatusHistory).values(data).returning();
      return await created;
    });
}

export async function getTicketStatusHistory(ticketId: string): Promise<TicketStatusHistory[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(ticketStatusHistory)
        .where(eq(ticketStatusHistory.ticketId, ticketId))
        .orderBy(desc(ticketStatusHistory.createdAt));
    });
}

export async function getTicketStatusHistoryWithUsers(ticketId: string): Promise<Array<TicketStatusHistory & { changedByUser: { id: string; firstName: string | null; lastName: string | null; email: string } | null }>> {
    return await withPlatformContext(async (tx) => {
      return await tx.select({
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
    });
}

export async function createClientInvitation(invitation: InsertClientInvitation): Promise<ClientInvitation> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(clientInvitations).values(invitation).returning();
      return await created;
    });
}

export async function getClientInvitation(id: string): Promise<ClientInvitation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [invitation] = await tx.select().from(clientInvitations).where(eq(clientInvitations.id, id));
      return await invitation;
    });
}

export async function getClientInvitationByToken(token: string): Promise<ClientInvitation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [invitation] = await tx.select().from(clientInvitations).where(eq(clientInvitations.token, token));
      return await invitation;
    });
}

export async function getClientInvitations(filters?: { orgProfileId?: string; status?: string }): Promise<ClientInvitation[]> {
    return await withPlatformContext(async (tx) => {
      const conditions = [];
      if (filters?.orgProfileId) {
        conditions.push(eq(clientInvitations.orgProfileId, filters.orgProfileId));
      }
      if (filters?.status) {
        conditions.push(eq(clientInvitations.status, filters.status as any));
      }
      if (conditions.length === 0) {
        return await tx.select().from(clientInvitations).orderBy(desc(clientInvitations.createdAt));
      }
      return await tx.select().from(clientInvitations)
        .where(and(...conditions))
        .orderBy(desc(clientInvitations.createdAt));
    });
}

export async function updateClientInvitation(id: string, data: Partial<ClientInvitation>): Promise<ClientInvitation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(clientInvitations)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(clientInvitations.id, id))
        .returning();
      return await updated;
    });
}

export async function acceptClientInvitation(token: string, userId: string): Promise<ClientInvitation | undefined> {
    return await withPlatformContext(async (tx) => {
      const invitation = await getClientInvitationByToken(token);
      if (!invitation) return await undefined;
      if (invitation.status !== 'pending') return await undefined;
      if (new Date(invitation.expiresAt) < new Date()) {
        await updateClientInvitation(invitation.id, { status: 'expired' });
        return await undefined;
      }
      
      const [updated] = await tx.update(clientInvitations)
        .set({ 
          status: 'accepted', 
          acceptedAt: new Date(), 
          acceptedByUserId: userId,
          updatedAt: new Date() 
        })
        .where(eq(clientInvitations.id, invitation.id))
        .returning();
      return await updated;
    });
}

export async function revokeClientInvitation(id: string, revokedByUserId: string, reason?: string): Promise<ClientInvitation | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(clientInvitations)
        .set({ 
          status: 'revoked', 
          revokedAt: new Date(), 
          revokedByUserId,
          revokeReason: reason,
          updatedAt: new Date() 
        })
        .where(eq(clientInvitations.id, id))
        .returning();
      return await updated;
    });
}

export async function expireStaleInvitations(): Promise<number> {
    return await withPlatformContext(async (tx) => {
      const now = new Date();
      const result = await tx.update(clientInvitations)
        .set({ status: 'expired', updatedAt: now })
        .where(and(
          eq(clientInvitations.status, 'pending'),
          sql`${clientInvitations.expiresAt} < ${now}`
        ))
        .returning();
      return await result.length;
    });
}

export async function getPlatformStaff(): Promise<PlatformStaff[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(platformStaff).orderBy(desc(platformStaff.createdAt));
    });
}

export async function getPlatformStaffMember(id: string): Promise<PlatformStaff | undefined> {
    return await withPlatformContext(async (tx) => {
      const [member] = await tx.select().from(platformStaff).where(eq(platformStaff.id, id));
      return await member;
    });
}

export async function getPlatformStaffByEmail(email: string): Promise<PlatformStaff | undefined> {
    return await withPlatformContext(async (tx) => {
      const [member] = await tx.select().from(platformStaff).where(eq(platformStaff.email, email));
      return await member;
    });
}

export async function createPlatformStaff(staff: InsertPlatformStaff): Promise<PlatformStaff> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(platformStaff).values(staff).returning();
      return await created;
    });
}

export async function updatePlatformStaff(id: string, data: Partial<PlatformStaff>): Promise<PlatformStaff | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(platformStaff)
        .set(data)
        .where(eq(platformStaff.id, id))
        .returning();
      return await updated;
    });
}

export async function deactivatePlatformStaff(id: string): Promise<PlatformStaff | undefined> {
    return await withPlatformContext(async (tx) => {
      const [deactivated] = await tx.update(platformStaff)
        .set({ isActive: false })
        .where(eq(platformStaff.id, id))
        .returning();
      return await deactivated;
    });
}

export async function getAirdropCompliance(): Promise<AirdropCompliance[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(airdropCompliance).orderBy(desc(airdropCompliance.createdAt));
    });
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
