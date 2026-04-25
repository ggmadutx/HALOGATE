import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, logAuditEvent } from "./helpers";
import { requirePermission } from "../middleware/rbacMiddleware";
import { storage } from "../storage";
import { logger } from "../logger";
import { db } from "../db";
import { eq, and, or, desc } from "drizzle-orm";
import { sql as drizzleSql } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { accessReviewCampaigns, accessReviewCertifications, users } from "@shared/schema";
import {
  onAccessReviewCompleted,
  onPamAccessGranted,
} from "../services/operationalEvidenceCaptureService";

const isUserPlatformStaff = (role: string | null | undefined): boolean => {
  return ["halogate_admin", "halogate_support", "owner"].includes(role || "");
};

const validateCampaignAccess = async (
  campaignId: string,
  user: any,
): Promise<{ allowed: boolean; error?: string; campaign?: any }> => {
  const [campaign] = await db
    .select()
    .from(accessReviewCampaigns)
    .where(eq(accessReviewCampaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return { allowed: false, error: "Campaign not found" };
  }

  const userIsPlatformStaff = isUserPlatformStaff(user.role);

  if (campaign.isAdminPortal) {
    if (!userIsPlatformStaff) {
      return {
        allowed: false,
        error: "Access denied - admin portal campaigns require platform staff access",
      };
    }
    return { allowed: true, campaign };
  }

  if (campaign.orgProfileId) {
    if (user.orgProfileId !== campaign.orgProfileId) {
      return { allowed: false, error: "Access denied - cross-tenant access not allowed" };
    }
    return { allowed: true, campaign };
  }

  return { allowed: false, error: "Invalid campaign configuration" };
};

export function registerAccessControlRoutes(app: Express) {
  // Get all access review campaigns (for current org or admin portal)
  app.get(
    "/api/access-reviews/campaigns",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userIsPlatformStaff = isUserPlatformStaff(user.role);
      const requestingAdminPortal = req.query.adminPortal === "true";

      let campaigns;

      if (requestingAdminPortal && userIsPlatformStaff) {
        campaigns = await db
          .select()
          .from(accessReviewCampaigns)
          .where(eq(accessReviewCampaigns.isAdminPortal, true))
          .orderBy(desc(accessReviewCampaigns.createdAt));
      } else if (user.orgProfileId) {
        campaigns = await db
          .select()
          .from(accessReviewCampaigns)
          .where(
            and(
              eq(accessReviewCampaigns.orgProfileId, user.orgProfileId),
              eq(accessReviewCampaigns.isAdminPortal, false),
            ),
          )
          .orderBy(desc(accessReviewCampaigns.createdAt));
      } else if (userIsPlatformStaff && !requestingAdminPortal) {
        campaigns = [];
      } else {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(campaigns);
    }),
  );

  // Get campaign details with certifications
  app.get(
    "/api/access-reviews/campaigns/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;

      const accessCheck = await validateCampaignAccess(id, user);
      if (!accessCheck.allowed) {
        const statusCode = accessCheck.error === "Campaign not found" ? 404 : 403;
        return res.status(statusCode).json({ error: accessCheck.error });
      }

      const certifications = await db
        .select()
        .from(accessReviewCertifications)
        .where(eq(accessReviewCertifications.campaignId, id))
        .orderBy(desc(accessReviewCertifications.createdAt));

      res.json({ campaign: accessCheck.campaign, certifications });
    }),
  );

  // Create access review campaign
  app.post(
    "/api/access-reviews/campaigns",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const {
        name,
        description,
        reviewType,
        scope,
        scopeFilter,
        startDate,
        endDate,
        reminderDays,
      } = req.body;

      const userIsPlatformStaff = isUserPlatformStaff(user.role);

      const isAdminPortal = userIsPlatformStaff && !user.orgProfileId;

      if (!isAdminPortal && !user.orgProfileId) {
        return res.status(403).json({ error: "Cannot create campaign - no organization context" });
      }

      let usersToReview: Array<Record<string, unknown>> = [];

      if (isAdminPortal) {
        usersToReview = await db
          .select()
          .from(users)
          .where(drizzleSql`role IN ('halogate_admin', 'halogate_support', 'owner')`);
      } else {
        if (scope === "all_users") {
          usersToReview = await db
            .select()
            .from(users)
            .where(eq(users.orgProfileId, user.orgProfileId));
        } else if (scope === "role" && scopeFilter?.roles) {
          usersToReview = await db
            .select()
            .from(users)
            .where(
              and(
                eq(users.orgProfileId, user.orgProfileId),
                drizzleSql`role = ANY(${scopeFilter.roles})`,
              ),
            );
        } else {
          usersToReview = await db
            .select()
            .from(users)
            .where(eq(users.orgProfileId, user.orgProfileId));
        }
      }

      const [campaign] = await db
        .insert(accessReviewCampaigns)
        .values({
          orgProfileId: isAdminPortal ? null : user.orgProfileId,
          name,
          description,
          reviewType: reviewType || "quarterly",
          scope: scope || "all_users",
          scopeFilter,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          reminderDays: reminderDays || 7,
          status: new Date(startDate) <= new Date() ? "in_progress" : "scheduled",
          totalUsers: usersToReview.length,
          pendingCount: usersToReview.length,
          createdById: user.id,
          reviewerId: user.id,
          isAdminPortal,
        })
        .returning();

      const now = new Date();
      for (const targetUser of usersToReview) {
        const lastLogin = targetUser.lastLoginAt
          ? new Date(targetUser.lastLoginAt as string)
          : null;
        const daysSinceLogin = lastLogin
          ? Math.floor((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24))
          : null;

        await db.insert(accessReviewCertifications).values({
          campaignId: campaign.id,
          userId: targetUser.id as string,
          userEmail: targetUser.email as string,
          userName:
            (
              ((targetUser.firstName as string) || "") +
              " " +
              ((targetUser.lastName as string) || "")
            ).trim() || (targetUser.email as string),
          currentRole: (targetUser.role as string) || "viewer",
          department: (targetUser.department as string) || null,
          lastLoginAt: targetUser.lastLoginAt as string | null,
          daysSinceLogin,
          riskLevel:
            daysSinceLogin && daysSinceLogin > 180
              ? "high"
              : daysSinceLogin && daysSinceLogin > 90
                ? "medium"
                : "low",
          decision: "pending",
        });
      }

      res.status(201).json(campaign);
    }),
  );

  // Update certification decision
  app.patch(
    "/api/access-reviews/certifications/:id",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { decision, newRole, justification } = req.body;

      if (!["certified", "revoked", "modified", "escalated"].includes(decision)) {
        return res.status(400).json({ error: "Invalid decision" });
      }

      if ((decision === "revoked" || decision === "modified") && !justification) {
        return res
          .status(400)
          .json({ error: "Justification required for revoke/modify decisions" });
      }

      const [existingCert] = await db
        .select()
        .from(accessReviewCertifications)
        .where(eq(accessReviewCertifications.id, id))
        .limit(1);

      if (!existingCert) {
        return res.status(404).json({ error: "Certification not found" });
      }

      const accessCheck = await validateCampaignAccess(existingCert.campaignId, user);
      if (!accessCheck.allowed) {
        return res.status(403).json({ error: accessCheck.error || "Access denied" });
      }

      const [certification] = await db
        .update(accessReviewCertifications)
        .set({
          decision,
          newRole: decision === "modified" ? newRole : null,
          justification,
          reviewerId: user.id,
          reviewerName: ((user.firstName || "") + " " + (user.lastName || "")).trim() || user.email,
          reviewedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(accessReviewCertifications.id, id))
        .returning();

      if (!certification) {
        return res.status(404).json({ error: "Certification not found" });
      }

      const allCerts = await db
        .select()
        .from(accessReviewCertifications)
        .where(eq(accessReviewCertifications.campaignId, certification.campaignId));

      const counts = {
        certifiedCount: allCerts.filter((c) => c.decision === "certified").length,
        revokedCount: allCerts.filter((c) => c.decision === "revoked").length,
        pendingCount: allCerts.filter((c) => c.decision === "pending").length,
      };

      const isComplete = counts.pendingCount === 0;

      await db
        .update(accessReviewCampaigns)
        .set({
          ...counts,
          status: isComplete ? "completed" : "in_progress",
          completedAt: isComplete ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(accessReviewCampaigns.id, certification.campaignId));

      if (isComplete) {
        const campaignOrgProfileId = accessCheck.campaign?.orgProfileId;
        if (campaignOrgProfileId) {
          onAccessReviewCompleted({
            type: "access_review_completed",
            orgProfileId: campaignOrgProfileId,
            campaignId: certification.campaignId,
            campaignName: accessCheck.campaign?.name || `Campaign ${certification.campaignId}`,
            totalReviewed: allCerts.length,
            certifiedCount: counts.certifiedCount,
            revokedCount: counts.revokedCount,
            completedBy:
              ((user.firstName || "") + " " + (user.lastName || "")).trim() || user.email,
          }).catch((err) =>
            logger.warn("[EvidenceCapture] Access review evidence capture failed:", err),
          );
        }
      }

      res.json(certification);
    }),
  );

  // Execute certification decision
  app.post(
    "/api/access-reviews/certifications/:id/execute",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;

      const [certification] = await db
        .select()
        .from(accessReviewCertifications)
        .where(eq(accessReviewCertifications.id, id));

      if (!certification) {
        return res.status(404).json({ error: "Certification not found" });
      }

      const accessCheck = await validateCampaignAccess(certification.campaignId, user);
      if (!accessCheck.allowed) {
        return res.status(403).json({ error: accessCheck.error || "Access denied" });
      }

      if (certification.decision === "pending") {
        return res.status(400).json({ error: "Cannot execute pending certification" });
      }

      if (certification.actionExecuted) {
        return res.status(400).json({ error: "Action already executed" });
      }

      if (certification.decision === "revoked") {
        await db
          .update(users)
          .set({
            status: "deactivated",
            deactivatedAt: new Date(),
            deactivatedById: user.id,
          })
          .where(eq(users.id, certification.userId));
      } else if (certification.decision === "modified" && certification.newRole) {
        await db
          .update(users)
          .set({ role: certification.newRole as any })
          .where(eq(users.id, certification.userId));
      }

      const [updated] = await db
        .update(accessReviewCertifications)
        .set({
          actionExecuted: true,
          executedAt: new Date(),
          executedById: user.id,
          updatedAt: new Date(),
        })
        .where(eq(accessReviewCertifications.id, id))
        .returning();

      res.json(updated);
    }),
  );

  // Get inactive users
  app.get(
    "/api/access-reviews/inactive-users",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userIsPlatformStaff = isUserPlatformStaff(user.role);
      const requestingAdminPortal = req.query.adminPortal === "true";
      const inactiveDays = parseInt(req.query.days as string) || 90;

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - inactiveDays);

      let inactiveUsers;

      if (requestingAdminPortal && userIsPlatformStaff) {
        inactiveUsers = await db
          .select()
          .from(users)
          .where(
            and(
              drizzleSql`role IN ('halogate_admin', 'halogate_support', 'owner')`,
              or(drizzleSql`last_login_at < ${cutoffDate}`, drizzleSql`last_login_at IS NULL`),
              eq(users.status, "active"),
            ),
          );
      } else if (user.orgProfileId) {
        inactiveUsers = await db
          .select()
          .from(users)
          .where(
            and(
              eq(users.orgProfileId, user.orgProfileId),
              or(drizzleSql`last_login_at < ${cutoffDate}`, drizzleSql`last_login_at IS NULL`),
              eq(users.status, "active"),
            ),
          );
      } else if (userIsPlatformStaff && !requestingAdminPortal) {
        inactiveUsers = [];
      } else {
        return res.status(403).json({ error: "Access denied" });
      }

      const now = new Date();
      const usersWithDays = inactiveUsers.map((u) => {
        const daysSinceLastLogin = u.lastLoginAt
          ? Math.floor((now.getTime() - new Date(u.lastLoginAt).getTime()) / (1000 * 60 * 60 * 24))
          : null;
        return {
          ...u,
          daysSinceLastLogin,
          daysSinceLogin: daysSinceLastLogin,
        };
      });

      res.json(usersWithDays);
    }),
  );

  // Get access review stats
  app.get(
    "/api/access-reviews/stats",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userIsPlatformStaff = isUserPlatformStaff(user.role);
      const requestingAdminPortal = req.query.adminPortal === "true";

      let campaigns;

      if (requestingAdminPortal && userIsPlatformStaff) {
        campaigns = await db
          .select()
          .from(accessReviewCampaigns)
          .where(eq(accessReviewCampaigns.isAdminPortal, true));
      } else if (user.orgProfileId) {
        campaigns = await db
          .select()
          .from(accessReviewCampaigns)
          .where(
            and(
              eq(accessReviewCampaigns.orgProfileId, user.orgProfileId),
              eq(accessReviewCampaigns.isAdminPortal, false),
            ),
          );
      } else if (userIsPlatformStaff && !requestingAdminPortal) {
        campaigns = [];
      } else {
        return res.status(403).json({ error: "Access denied" });
      }

      const stats = {
        totalCampaigns: campaigns.length,
        activeCampaigns: campaigns.filter((c) => c.status === "in_progress").length,
        completedCampaigns: campaigns.filter((c) => c.status === "completed").length,
        scheduledCampaigns: campaigns.filter((c) => c.status === "scheduled").length,
        totalUsersReviewed: campaigns.reduce((acc, c) => acc + (c.totalUsers || 0), 0),
        totalCertified: campaigns.reduce((acc, c) => acc + (c.certifiedCount || 0), 0),
        totalRevoked: campaigns.reduce((acc, c) => acc + (c.revokedCount || 0), 0),
        pendingReviews: campaigns.reduce((acc, c) => acc + (c.pendingCount || 0), 0),
      };

      res.json(stats);
    }),
  );

  // ============================================
  // PRIVILEGED ACCESS MANAGEMENT (PAM)
  // ============================================

  // Get all PAM requests
  app.get(
    "/api/pam/requests",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const { privilegedAccessRequests } = await import("@shared/schema");

      const userIsPlatformStaff = ["halogate_admin", "halogate_support", "owner"].includes(
        user.role || "",
      );

      let requests;
      if (userIsPlatformStaff) {
        requests = await db
          .select()
          .from(privilegedAccessRequests)
          .orderBy(desc(privilegedAccessRequests.createdAt));
      } else if (user.orgProfileId) {
        requests = await db
          .select()
          .from(privilegedAccessRequests)
          .where(eq(privilegedAccessRequests.orgProfileId, user.orgProfileId))
          .orderBy(desc(privilegedAccessRequests.createdAt));
      } else {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(requests);
    }),
  );

  // Create PAM request
  app.post(
    "/api/pam/requests",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const { privilegedAccessRequests, insertPrivilegedAccessRequestSchema } =
        await import("@shared/schema");

      const validatedData = insertPrivilegedAccessRequestSchema.parse({
        orgProfileId: user.orgProfileId,
        requesterId: user.id,
        requesterEmail: user.email,
        requesterName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        currentRole: user.role,
        ...req.body,
      });

      const [request] = await db.insert(privilegedAccessRequests).values(validatedData).returning();

      await logAuditEvent(
        req,
        "CREATE",
        "pam_request",
        request.id,
        `PAM request for ${request.requestedAccessLevel}`,
      );

      res.status(201).json(request);
    }),
  );

  // Approve/Deny PAM request
  app.patch(
    "/api/pam/requests/:id/decision",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { decision, denialReason, approvedDurationHours } = req.body;
      const { privilegedAccessRequests } = await import("@shared/schema");

      if (!["approved", "denied"].includes(decision)) {
        return res.status(400).json({ error: "Invalid decision. Must be 'approved' or 'denied'" });
      }

      if (decision === "denied" && !denialReason) {
        return res.status(400).json({ error: "Denial reason required" });
      }

      const [request] = await db
        .select()
        .from(privilegedAccessRequests)
        .where(eq(privilegedAccessRequests.id, id))
        .limit(1);

      if (!request) {
        return res.status(404).json({ error: "PAM request not found" });
      }

      if (request.orgProfileId && user.orgProfileId !== request.orgProfileId) {
        return res.status(403).json({ error: "Access denied - cross-tenant access not allowed" });
      }

      const updateData: Record<string, string | number | boolean | Date | null> = {
        status: decision,
        approverId: user.id,
        approverName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        updatedAt: new Date(),
      };

      if (decision === "approved") {
        updateData.approvedAt = new Date();
        updateData.approvedDurationHours = approvedDurationHours || request.requestedDurationHours;
      } else {
        updateData.deniedAt = new Date();
        updateData.denialReason = denialReason;
      }

      const [updated] = await db
        .update(privilegedAccessRequests)
        .set(updateData)
        .where(eq(privilegedAccessRequests.id, id))
        .returning();

      await logAuditEvent(req, "UPDATE", "pam_request", id, `PAM request ${decision}`);

      if (decision === "approved" && updated.orgProfileId) {
        onPamAccessGranted({
          type: "pam_access_granted",
          orgProfileId: updated.orgProfileId,
          requestId: updated.id,
          requesterName: updated.requesterName || updated.requesterEmail || "Unknown",
          requestedAccessLevel: updated.requestedAccessLevel || "privileged",
          justification: updated.justification || "",
          approvedDurationHours: updated.approvedDurationHours ?? undefined,
          approvedBy: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
        }).catch((err) =>
          logger.warn("[EvidenceCapture] PAM access evidence capture failed:", err),
        );
      }

      res.json(updated);
    }),
  );

  // Activate PAM request
  app.post(
    "/api/pam/requests/:id/activate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { privilegedAccessRequests, privilegedSessionLogs } = await import("@shared/schema");

      const [request] = await db
        .select()
        .from(privilegedAccessRequests)
        .where(eq(privilegedAccessRequests.id, id))
        .limit(1);

      if (!request) {
        return res.status(404).json({ error: "PAM request not found" });
      }

      if (request.requesterId !== user.id) {
        return res.status(403).json({ error: "Only the requester can activate this request" });
      }

      if (request.status !== "approved") {
        return res.status(400).json({ error: "Can only activate approved requests" });
      }

      const now = new Date();
      const durationHours = request.approvedDurationHours || request.requestedDurationHours;
      const expirationTime = new Date(now.getTime() + durationHours * 60 * 60 * 1000);

      const [activated] = await db
        .update(privilegedAccessRequests)
        .set({
          status: "active",
          activatedAt: now,
          activatedBy: user.id,
          startTime: now,
          expirationTime,
          updatedAt: now,
        })
        .where(eq(privilegedAccessRequests.id, id))
        .returning();

      await db.insert(privilegedSessionLogs).values({
        pamRequestId: id,
        userId: user.id,
        sessionStartedAt: now,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      await logAuditEvent(
        req,
        "ACTIVATE",
        "pam_request",
        id,
        `Elevated access activated until ${expirationTime.toISOString()}`,
      );

      res.json(activated);
    }),
  );

  // Revoke PAM request
  app.post(
    "/api/pam/requests/:id/revoke",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { revocationReason } = req.body;
      const { privilegedAccessRequests, privilegedSessionLogs } = await import("@shared/schema");

      if (!revocationReason) {
        return res.status(400).json({ error: "Revocation reason required" });
      }

      const [request] = await db
        .select()
        .from(privilegedAccessRequests)
        .where(eq(privilegedAccessRequests.id, id))
        .limit(1);

      if (!request) {
        return res.status(404).json({ error: "PAM request not found" });
      }

      if (request.orgProfileId && user.orgProfileId !== request.orgProfileId) {
        return res.status(403).json({ error: "Access denied - cross-tenant access not allowed" });
      }

      const [revoked] = await db
        .update(privilegedAccessRequests)
        .set({
          status: "revoked",
          revokedAt: new Date(),
          revokedBy: user.id,
          revocationReason,
          updatedAt: new Date(),
        })
        .where(eq(privilegedAccessRequests.id, id))
        .returning();

      await db
        .update(privilegedSessionLogs)
        .set({ sessionEndedAt: new Date() })
        .where(
          and(eq(privilegedSessionLogs.pamRequestId, id), drizzleSql`session_ended_at IS NULL`),
        );

      await logAuditEvent(
        req,
        "REVOKE",
        "pam_request",
        id,
        `Elevated access revoked: ${revocationReason}`,
      );

      res.json(revoked);
    }),
  );

  // ============================================
  // SEGREGATION OF DUTIES (SOD)
  // ============================================

  // Get SOD conflicts
  app.get(
    "/api/sod/conflicts",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const { sodConflicts } = await import("@shared/schema");

      const userIsPlatformStaff = ["halogate_admin", "halogate_support", "owner"].includes(
        user.role || "",
      );

      let conflicts;
      if (userIsPlatformStaff) {
        conflicts = await db.select().from(sodConflicts).orderBy(desc(sodConflicts.createdAt));
      } else if (user.orgProfileId) {
        conflicts = await db
          .select()
          .from(sodConflicts)
          .where(eq(sodConflicts.orgProfileId, user.orgProfileId))
          .orderBy(desc(sodConflicts.createdAt));
      } else {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(conflicts);
    }),
  );

  // Detect SOD conflicts for a user
  app.post(
    "/api/sod/detect",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const { userId, proposedRole } = req.body;
      const { sodConflicts, users: usersTable } = await import("@shared/schema");

      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }

      const [targetUser] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, userId))
        .limit(1);

      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      if (targetUser.orgProfileId && user.orgProfileId !== targetUser.orgProfileId) {
        return res.status(403).json({ error: "Access denied - cross-tenant access not allowed" });
      }

      const conflictRules = [
        {
          function1: "admin",
          function2: "auditor",
          description: "Administrators cannot also be auditors - creates conflict of interest",
          severity: "high" as const,
          fraudScenario: "Admin could modify systems then audit their own changes",
        },
        {
          function1: "compliance_officer",
          function2: "auditor",
          description: "Compliance officers cannot also audit their own work",
          severity: "medium" as const,
          fraudScenario: "Could approve policies then audit compliance with those policies",
        },
        {
          function1: "dpo",
          function2: "security_architect",
          description: "DPO independence - should not implement technical controls they oversee",
          severity: "medium" as const,
          fraudScenario: "Could implement weak controls then approve them as DPO",
        },
      ];

      const roleToCheck = proposedRole || targetUser.role;
      const detectedConflicts = [];

      for (const rule of conflictRules) {
        if (roleToCheck === rule.function1 || roleToCheck === rule.function2) {
          const hasConflict =
            (roleToCheck === rule.function1 && targetUser.role === rule.function2) ||
            (roleToCheck === rule.function2 && targetUser.role === rule.function1);

          if (hasConflict) {
            const [conflict] = await db
              .insert(sodConflicts)
              .values({
                orgProfileId: targetUser.orgProfileId,
                function1: rule.function1,
                function2: rule.function2,
                conflictDescription: rule.description,
                severity: rule.severity,
                fraudScenario: rule.fraudScenario,
                userId: targetUser.id,
                userName:
                  `${targetUser.firstName || ""} ${targetUser.lastName || ""}`.trim() ||
                  targetUser.email,
                detectedAt: new Date(),
                status: "open",
              })
              .returning();

            detectedConflicts.push(conflict);
          }
        }
      }

      res.json({
        hasConflicts: detectedConflicts.length > 0,
        conflicts: detectedConflicts,
      });
    }),
  );

  // Update SOD conflict status
  app.patch(
    "/api/sod/conflicts/:id",
    isAuthenticated,
    requirePermission("access_control"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const { status, remediationPlan } = req.body;
      const { sodConflicts } = await import("@shared/schema");

      if (!["open", "acknowledged", "remediated", "accepted_risk"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const [conflict] = await db
        .select()
        .from(sodConflicts)
        .where(eq(sodConflicts.id, id))
        .limit(1);

      if (!conflict) {
        return res.status(404).json({ error: "SOD conflict not found" });
      }

      if (conflict.orgProfileId && user.orgProfileId !== conflict.orgProfileId) {
        return res.status(403).json({ error: "Access denied - cross-tenant access not allowed" });
      }

      const updateData: Record<string, string | number | boolean | Date | null> = {
        status,
        updatedAt: new Date(),
      };

      if (remediationPlan) {
        updateData.remediationPlan = remediationPlan;
      }

      if (status === "remediated") {
        updateData.remediatedAt = new Date();
        updateData.remediatedBy = user.id;
      }

      const [updated] = await db
        .update(sodConflicts)
        .set(updateData)
        .where(eq(sodConflicts.id, id))
        .returning();

      await logAuditEvent(req, "UPDATE", "sod_conflict", id, `SOD conflict marked as ${status}`);

      res.json(updated);
    }),
  );
}
