/**
 * Expert Review Workflow Service
 *
 * Handles expert review of AI-generated control mappings including:
 * - Review submission and decision recording
 * - Multi-reviewer consensus workflows
 * - Expert credential verification
 * - Review statistics and performance tracking
 * - Applying reviewer corrections to mappings
 *
 * Demonstrates to critics that AI suggestions are validated by
 * certified compliance experts before being marked as approved.
 */

import { db } from '../db';
import {
  controlMappings,
  controlMappingReviews,
  controlMappingAuditLog,
  expertCredentials,
  mappingValidationConfig,
  type InsertControlMappingReview,
} from '@shared/schema';
import { eq, and, desc, sql, inArray } from 'drizzle-orm';
import { logger } from '../logger';
import { ControlValidationService } from './controlValidationService';

export interface ReviewSubmission {
  mappingId: string;
  reviewerId: number;
  decision: 'approved' | 'rejected' | 'needs_revision' | 'escalated';
  reviewNotes: string;
  confidenceAssessment?: number;
  suggestedTargetFramework?: string;
  suggestedTargetControlId?: string;
  suggestedCoverageLevel?: string;
  correctionReasoning?: string;
  reviewDurationSeconds?: number;
}

export interface ReviewResult {
  reviewId: string;
  mappingId: string;
  decision: string;
  requiresAdditionalReview: boolean;
  consensusReached: boolean;
  finalStatus: string;
  auditLogId: string;
}

export interface ExpertReviewer {
  userId: number;
  credentials: typeof expertCredentials.$inferSelect[];
  isVerified: boolean;
  expertiseAreas: string[];
  reviewCount: number;
  approvalRate: number;
}

export class ExpertReviewService {
  /**
   * Submit an expert review for a control mapping
   */
  static async submitReview(submission: ReviewSubmission): Promise<ReviewResult> {
    // Get the mapping
    const [mapping] = await db
      .select()
      .from(controlMappings)
      .where(eq(controlMappings.id, submission.mappingId));

    if (!mapping) {
      throw new Error(`Mapping ${submission.mappingId} not found`);
    }

    // Verify reviewer has appropriate credentials
    const reviewer = await this.getExpertReviewer(submission.reviewerId);
    if (!reviewer) {
      throw new Error(`Reviewer ${submission.reviewerId} has no expert credentials`);
    }

    // Get validation config to check if multiple reviewers are required
    const config = await ControlValidationService.getValidationConfig(mapping.orgProfileId);

    // Get reviewer's most relevant credential
    const relevantCredential = this.findRelevantCredential(
      reviewer.credentials,
      mapping.targetFramework
    );

    // Create the review record
    const [review] = await db
      .insert(controlMappingReviews)
      .values({
        mappingId: submission.mappingId,
        reviewerId: submission.reviewerId,
        reviewerCredentialId: relevantCredential?.id || null,
        decision: submission.decision,
        reviewNotes: submission.reviewNotes,
        confidenceAssessment: submission.confidenceAssessment,
        suggestedTargetFramework: submission.suggestedTargetFramework,
        suggestedTargetControlId: submission.suggestedTargetControlId,
        suggestedCoverageLevel: submission.suggestedCoverageLevel,
        correctionReasoning: submission.correctionReasoning,
        reviewDurationSeconds: submission.reviewDurationSeconds,
        isConsensusReview: config.requireConsensus || false,
        consensusGroupId: config.requireConsensus ? mapping.id : null,
      })
      .returning();

    // Check if additional reviews are needed
    const existingReviews = await this.getReviewsForMapping(submission.mappingId);
    const reviewResult = await this.processReviewDecision(
      mapping,
      review,
      existingReviews,
      config,
      submission.reviewerId
    );

    logger.info(
      `[ExpertReview] Review ${review.id} submitted for mapping ${submission.mappingId} by reviewer ${submission.reviewerId} (decision: ${submission.decision})`
    );

    return reviewResult;
  }

  /**
   * Process review decision and update mapping status if appropriate
   */
  private static async processReviewDecision(
    mapping: typeof controlMappings.$inferSelect,
    review: typeof controlMappingReviews.$inferSelect,
    existingReviews: typeof controlMappingReviews.$inferSelect[],
    config: typeof mappingValidationConfig.$inferSelect,
    reviewerId: number
  ): Promise<ReviewResult> {
    const allReviews = [...existingReviews, review];
    let finalStatus = mapping.status;
    let requiresAdditionalReview = false;
    let consensusReached = false;

    // Check if minimum reviewers requirement is met
    if (config.requireMultipleReviewers) {
      const reviewCount = allReviews.length;
      const minimumRequired = config.minimumReviewersRequired || 1;

      if (reviewCount < minimumRequired) {
        requiresAdditionalReview = true;
        finalStatus = 'pending_review';

        // Create audit log entry
        const auditLogId = await ControlValidationService.logAction({
          mappingId: mapping.id,
          action: 'reviewed',
          performedBy: reviewerId,
          performedByType: 'user',
          previousStatus: mapping.status,
          newStatus: finalStatus,
          changeDetails: {
            reviewId: review.id,
            decision: review.decision,
            reviewsCompleted: reviewCount,
            reviewsRequired: minimumRequired,
          },
          reason: `Review submitted (${reviewCount}/${minimumRequired} required reviews completed)`,
        });

        return {
          reviewId: review.id,
          mappingId: mapping.id,
          decision: review.decision,
          requiresAdditionalReview: true,
          consensusReached: false,
          finalStatus,
          auditLogId,
        };
      }
    }

    // Check for consensus if required
    if (config.requireConsensus) {
      const decisions = allReviews.map((r) => r.decision);
      const uniqueDecisions = new Set(decisions);

      if (uniqueDecisions.size === 1) {
        // Consensus reached
        consensusReached = true;
        finalStatus = decisions[0] === 'approved' ? 'approved' : 'rejected';
      } else {
        // No consensus - may need escalation or tiebreaker
        requiresAdditionalReview = true;
        finalStatus = 'pending_review';

        const auditLogId = await ControlValidationService.logAction({
          mappingId: mapping.id,
          action: 'reviewed',
          performedBy: reviewerId,
          performedByType: 'user',
          previousStatus: mapping.status,
          newStatus: finalStatus,
          changeDetails: {
            reviewId: review.id,
            decision: review.decision,
            consensusStatus: 'no_consensus',
            decisions: decisions,
          },
          reason: 'No consensus reached among reviewers - additional review or escalation needed',
        });

        return {
          reviewId: review.id,
          mappingId: mapping.id,
          decision: review.decision,
          requiresAdditionalReview: true,
          consensusReached: false,
          finalStatus,
          auditLogId,
        };
      }
    } else {
      // Single reviewer or no consensus required - apply decision directly
      if (review.decision === 'approved') {
        finalStatus = 'approved';
      } else if (review.decision === 'rejected') {
        finalStatus = 'rejected';
      } else if (review.decision === 'escalated') {
        requiresAdditionalReview = true;
        finalStatus = 'pending_review';
      }
    }

    // Update mapping status
    await db
      .update(controlMappings)
      .set({
        status: finalStatus,
        updatedAt: new Date(),
      })
      .where(eq(controlMappings.id, mapping.id));

    // Apply corrections if reviewer suggested changes and decision was approved
    if (
      finalStatus === 'approved' &&
      (review.suggestedTargetFramework || review.suggestedTargetControlId)
    ) {
      await this.applyReviewerCorrections(mapping.id, review);
    }

    // Create audit log entry
    const auditAction =
      finalStatus === 'approved' ? 'approved' : finalStatus === 'rejected' ? 'rejected' : 'reviewed';
    const auditLogId = await ControlValidationService.logAction({
      mappingId: mapping.id,
      action: auditAction,
      performedBy: reviewerId,
      performedByType: 'user',
      previousStatus: mapping.status,
      newStatus: finalStatus,
      changeDetails: {
        reviewId: review.id,
        decision: review.decision,
        confidenceAssessment: review.confidenceAssessment,
        consensusReached,
      },
      reason: review.reviewNotes,
    });

    return {
      reviewId: review.id,
      mappingId: mapping.id,
      decision: review.decision,
      requiresAdditionalReview,
      consensusReached,
      finalStatus,
      auditLogId,
    };
  }

  /**
   * Apply reviewer corrections to a mapping
   */
  private static async applyReviewerCorrections(
    mappingId: string,
    review: typeof controlMappingReviews.$inferSelect
  ): Promise<void> {
    const updates: Partial<typeof controlMappings.$inferInsert> = {};

    if (review.suggestedTargetFramework) {
      updates.targetFramework = review.suggestedTargetFramework;
    }
    if (review.suggestedTargetControlId) {
      updates.targetControlId = review.suggestedTargetControlId;
    }
    if (review.suggestedCoverageLevel) {
      updates.coverageLevel = review.suggestedCoverageLevel;
    }

    if (Object.keys(updates).length > 0) {
      updates.updatedAt = new Date();

      await db.update(controlMappings).set(updates).where(eq(controlMappings.id, mappingId));

      await ControlValidationService.logAction({
        mappingId,
        action: 'corrected',
        performedBy: review.reviewerId,
        performedByType: 'user',
        previousStatus: null,
        newStatus: null,
        changeDetails: {
          reviewId: review.id,
          corrections: updates,
          reasoning: review.correctionReasoning,
        },
        reason: 'Expert reviewer applied corrections to mapping',
      });

      logger.info(`[ExpertReview] Applied corrections to mapping ${mappingId} from review ${review.id}`);
    }
  }

  /**
   * Get all reviews for a mapping
   */
  static async getReviewsForMapping(mappingId: string) {
    return await db
      .select()
      .from(controlMappingReviews)
      .where(eq(controlMappingReviews.mappingId, mappingId))
      .orderBy(desc(controlMappingReviews.reviewedAt));
  }

  /**
   * Get expert reviewer profile with credentials and statistics
   */
  static async getExpertReviewer(userId: number): Promise<ExpertReviewer | null> {
    // Get credentials
    const credentials = await db
      .select()
      .from(expertCredentials)
      .where(
        and(
          eq(expertCredentials.userId, userId),
          eq(expertCredentials.isActive, true)
        )
      );

    if (credentials.length === 0) {
      return null;
    }

    // Check if any credentials are verified
    const isVerified = credentials.some((c) => c.verificationStatus === 'verified');

    // Get expertise areas from credentials
    const expertiseAreas = Array.from(
      new Set(credentials.flatMap((c) => c.expertiseAreas || []))
    );

    // Get review statistics
    const reviews = await db
      .select({
        count: sql<number>`count(*)::int`,
        approved: sql<number>`sum(case when ${controlMappingReviews.decision} = 'approved' then 1 else 0 end)::int`,
      })
      .from(controlMappingReviews)
      .where(eq(controlMappingReviews.reviewerId, userId));

    const reviewCount = reviews[0]?.count || 0;
    const approvedCount = reviews[0]?.approved || 0;
    const approvalRate = reviewCount > 0 ? Math.round((approvedCount / reviewCount) * 100) : 0;

    return {
      userId,
      credentials,
      isVerified,
      expertiseAreas,
      reviewCount,
      approvalRate,
    };
  }

  /**
   * Find most relevant credential for a framework
   */
  private static findRelevantCredential(
    credentials: typeof expertCredentials.$inferSelect[],
    targetFramework: string
  ): typeof expertCredentials.$inferSelect | null {
    // Try exact match on expertise areas
    const exactMatch = credentials.find((c) =>
      c.expertiseAreas?.some((area) => area.toLowerCase() === targetFramework.toLowerCase())
    );
    if (exactMatch) return exactMatch;

    // Try partial match (e.g., "ISO27001" contains "ISO")
    const partialMatch = credentials.find((c) =>
      c.expertiseAreas?.some((area) =>
        targetFramework.toLowerCase().includes(area.toLowerCase())
      )
    );
    if (partialMatch) return partialMatch;

    // Return most recently issued credential as fallback
    const sorted = [...credentials].sort(
      (a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
    );
    return sorted[0] || null;
  }

  /**
   * Get pending reviews assigned to or available for a reviewer
   */
  static async getPendingReviewsForExpert(
    reviewerId: number,
    limit = 50,
    offset = 0
  ) {
    const reviewer = await this.getExpertReviewer(reviewerId);
    if (!reviewer) {
      return {
        mappings: [],
        total: 0,
        limit,
        offset,
      };
    }

    // Get mappings that match reviewer's expertise and are pending review
    const conditions = [eq(controlMappings.status, 'pending_review')];

    // Filter by expertise areas if available
    if (reviewer.expertiseAreas.length > 0) {
      conditions.push(inArray(controlMappings.targetFramework, reviewer.expertiseAreas));
    }

    const mappings = await db
      .select()
      .from(controlMappings)
      .where(and(...conditions))
      .orderBy(desc(controlMappings.createdAt))
      .limit(limit)
      .offset(offset);

    const total = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(controlMappings)
      .where(and(...conditions));

    return {
      mappings,
      total: total[0]?.count || 0,
      limit,
      offset,
    };
  }

  /**
   * Get review statistics for a reviewer
   */
  static async getReviewerStatistics(reviewerId: number) {
    const reviews = await db
      .select({
        decision: controlMappingReviews.decision,
        count: sql<number>`count(*)::int`,
        avgConfidenceAssessment: sql<number>`avg(${controlMappingReviews.confidenceAssessment})::int`,
        avgReviewDuration: sql<number>`avg(${controlMappingReviews.reviewDurationSeconds})::int`,
      })
      .from(controlMappingReviews)
      .where(eq(controlMappingReviews.reviewerId, reviewerId))
      .groupBy(controlMappingReviews.decision);

    // Get framework breakdown
    const frameworkBreakdown = await db
      .select({
        framework: controlMappings.targetFramework,
        count: sql<number>`count(*)::int`,
      })
      .from(controlMappingReviews)
      .innerJoin(controlMappings, eq(controlMappingReviews.mappingId, controlMappings.id))
      .where(eq(controlMappingReviews.reviewerId, reviewerId))
      .groupBy(controlMappings.targetFramework);

    // Get recent reviews
    const recentReviews = await db
      .select()
      .from(controlMappingReviews)
      .where(eq(controlMappingReviews.reviewerId, reviewerId))
      .orderBy(desc(controlMappingReviews.reviewedAt))
      .limit(10);

    return {
      byDecision: reviews,
      byFramework: frameworkBreakdown,
      recentReviews,
    };
  }

  /**
   * Add or update expert credentials
   */
  static async upsertExpertCredential(
    credential: typeof expertCredentials.$inferInsert
  ): Promise<typeof expertCredentials.$inferSelect> {
    // Check if credential already exists
    const existing = await db
      .select()
      .from(expertCredentials)
      .where(
        and(
          eq(expertCredentials.userId, credential.userId),
          eq(expertCredentials.credentialType, credential.credentialType),
          credential.credentialNumber
            ? eq(expertCredentials.credentialNumber, credential.credentialNumber)
            : sql`${expertCredentials.credentialNumber} IS NULL`
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Update existing
      const [updated] = await db
        .update(expertCredentials)
        .set({
          ...credential,
          updatedAt: new Date(),
        })
        .where(eq(expertCredentials.id, existing[0].id))
        .returning();

      logger.info(`[ExpertReview] Updated credential ${updated.id} for user ${credential.userId}`);
      return updated;
    } else {
      // Create new
      const [created] = await db
        .insert(expertCredentials)
        .values(credential)
        .returning();

      logger.info(`[ExpertReview] Added credential ${created.id} for user ${credential.userId}`);
      return created;
    }
  }

  /**
   * Get all expert reviewers with their credentials
   */
  static async getAllExpertReviewers(): Promise<ExpertReviewer[]> {
    // Get all unique user IDs who have credentials
    const userIds = await db
      .selectDistinct({ userId: expertCredentials.userId })
      .from(expertCredentials)
      .where(eq(expertCredentials.isActive, true));

    const reviewers: ExpertReviewer[] = [];

    for (const { userId } of userIds) {
      const reviewer = await this.getExpertReviewer(userId);
      if (reviewer) {
        reviewers.push(reviewer);
      }
    }

    return reviewers;
  }
}
