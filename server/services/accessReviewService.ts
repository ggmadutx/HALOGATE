import { db } from "../db";
import {
  accessReviewCampaigns,
  accessReviewCertifications,
  users,
  orgProfiles,
  insertAccessReviewCampaignSchema,
  insertAccessReviewCertificationSchema,
} from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { logger } from "../logger";

export class AccessReviewService {
  private static instance: AccessReviewService;

  private constructor() {}

  public static getInstance(): AccessReviewService {
    if (!AccessReviewService.instance) {
      AccessReviewService.instance = new AccessReviewService();
    }
    return AccessReviewService.instance;
  }

  /**
   * Automated scheduled export of users, roles, and last login data by organization.
   * This satisfies SOC 2 CC6.1 requirement for periodic access reviews.
   */
  async createScheduledReview(orgProfileId: string) {
    try {
      const org = await db.query.orgProfiles.findFirst({
        where: eq(orgProfiles.id, orgProfileId),
      });

      if (!org) throw new Error(`Organization ${orgProfileId} not found`);

      // 1. Create a new campaign
      const [campaign] = await db
        .insert(accessReviewCampaigns)
        .values({
          orgProfileId,
          name: `Quarterly Access Review - ${new Date().toLocaleDateString()}`,
          description: `Automated access review for ${org.name}`,
          reviewType: "quarterly",
          scope: "all_users",
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days deadline
          status: "active",
        })
        .returning();

      // 2. Fetch all users for this organization
      const orgUsers = await db.query.users.findMany({
        where: eq(users.orgProfileId, orgProfileId),
      });

      // 3. Create certifications for each user
      const certifications = orgUsers.map((user) => ({
        campaignId: campaign.id,
        userId: user.id,
        userEmail: user.email,
        userName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        currentRole: user.role,
        lastLoginAt: user.lastLoginAt,
        daysSinceLastLogin: user.lastLoginAt
          ? Math.floor((Date.now() - new Date(user.lastLoginAt).getTime()) / (1000 * 60 * 60 * 24))
          : null,
        isInactive: user.lastLoginAt
          ? Date.now() - new Date(user.lastLoginAt).getTime() > 90 * 24 * 60 * 60 * 1000
          : true,
        decision: "pending" as const,
      }));

      if (certifications.length > 0) {
        await db.insert(accessReviewCertifications).values(certifications);
      }

      // Update campaign user count
      await db
        .update(accessReviewCampaigns)
        .set({ totalUsers: orgUsers.length, pendingCount: orgUsers.length })
        .where(eq(accessReviewCampaigns.id, campaign.id));

      logger.info(
        `[AccessReview] Created automated campaign ${campaign.id} for org ${orgProfileId}`,
      );
      return campaign;
    } catch (error) {
      logger.error(`[AccessReview] Failed to create scheduled review:`, error);
      throw error;
    }
  }

  async recordDecision(
    certificationId: string,
    decision: "certified" | "revoked" | "modified",
    reviewerId: string,
    justification?: string,
  ) {
    try {
      const [certification] = await db
        .update(accessReviewCertifications)
        .set({
          decision,
          reviewerId,
          reviewedAt: new Date(),
          justification,
        })
        .where(eq(accessReviewCertifications.id, certificationId))
        .returning();

      // Update campaign counts
      const campaign = await db.query.accessReviewCampaigns.findFirst({
        where: eq(accessReviewCampaigns.id, certification.campaignId),
      });

      if (campaign) {
        const counts = await db
          .select({
            certified: sql`count(*) filter (where decision = 'certified')`,
            revoked: sql`count(*) filter (where decision = 'revoked')`,
            pending: sql`count(*) filter (where decision = 'pending')`,
          })
          .from(accessReviewCertifications)
          .where(eq(accessReviewCertifications.campaignId, campaign.id));

        await db
          .update(accessReviewCampaigns)
          .set({
            certifiedCount: Number(counts[0].certified),
            revokedCount: Number(counts[0].revoked),
            pendingCount: Number(counts[0].pending),
          })
          .where(eq(accessReviewCampaigns.id, campaign.id));
      }

      return certification;
    } catch (error) {
      logger.error(`[AccessReview] Failed to record decision:`, error);
      throw error;
    }
  }
}

export const accessReviewService = AccessReviewService.getInstance();
