/**
 * Priority Action Service
 *
 * Aggregates and prioritizes actions from multiple data sources:
 * - DSAR requests (overdue/approaching deadline)
 * - Policy reviews (pending/overdue)
 * - Control gaps (from compliance scoring)
 * - Audit deadlines
 * - Training assignments
 * - Incident responses
 *
 * Scoring Algorithm:
 * finalPriority = (urgencyScore * 0.35) + (impactScore * 0.30) +
 *                 (effortScore * 0.20) + (roleRelevance * 0.15)
 */

import crypto from "crypto";
import { db } from "../db";
import { complianceScoringService } from "./complianceScoringService";
import type { User } from "@shared/schema";
import { logger } from "../logger";

export interface PriorityAction {
  id: string;
  title: string;
  description: string;
  priority: "critical" | "warning" | "info";
  dueDate?: string;
  url: string;
  icon: string;
  category: "Rights" | "Audit" | "Controls" | "Policy" | "Training" | "Incident";
  metadata?: {
    count?: number;
    deadline?: Date;
    completionPercent?: number;
  };
}

export interface PriorityActionsResponse {
  actions: PriorityAction[];
  summary: {
    critical: number;
    warning: number;
    info: number;
  };
  lastCalculated: Date;
}

interface ActionCandidate {
  type: string;
  title: string;
  description: string;
  dueDate?: Date;
  url: string;
  category: PriorityAction["category"];
  metadata?: PriorityAction["metadata"];
  // Scoring factors
  urgency: number; // 0-100
  impact: number; // 0-100
  effort: number; // 0-100
  roleRelevance: number; // 0-100
}

interface PriorityCalculation {
  urgencyScore: number;
  impactScore: number;
  effortScore: number;
  roleRelevance: number;
  finalScore: number;
  level: "critical" | "warning" | "info";
}

class PriorityActionService {
  /**
   * Get prioritized actions for an organization
   */
  async getPriorityActions(orgId: string, user: User): Promise<PriorityActionsResponse> {
    const candidates: ActionCandidate[] = [];

    // Gather action candidates from all sources
    candidates.push(...(await this.getDSARActions(orgId)));
    candidates.push(...(await this.getPolicyActions(orgId)));
    candidates.push(...(await this.getControlActions(orgId)));
    candidates.push(...(await this.getAuditActions(orgId)));
    candidates.push(...(await this.getTrainingActions(orgId)));

    // Calculate priority for each candidate
    const scoredActions = candidates.map((candidate) => {
      const priority = this.calculatePriority(candidate, user);
      return {
        candidate,
        priority,
      };
    });

    // Sort by priority score (highest first)
    scoredActions.sort((a, b) => b.priority.finalScore - a.priority.finalScore);

    // Convert to PriorityAction format (top 10)
    const actions: PriorityAction[] = scoredActions.slice(0, 10).map(({ candidate, priority }) => ({
      id: `${candidate.type}-${Date.now()}-${crypto.randomUUID()}`,
      title: candidate.title,
      description: candidate.description,
      priority: priority.level,
      dueDate: candidate.dueDate ? this.formatDueDate(candidate.dueDate) : undefined,
      url: candidate.url,
      icon: this.getIconForCategory(candidate.category),
      category: candidate.category,
      metadata: candidate.metadata,
    }));

    // Calculate summary
    const summary = {
      critical: actions.filter((a) => a.priority === "critical").length,
      warning: actions.filter((a) => a.priority === "warning").length,
      info: actions.filter((a) => a.priority === "info").length,
    };

    return {
      actions,
      summary,
      lastCalculated: new Date(),
    };
  }

  /**
   * Calculate priority score for an action
   */
  calculatePriority(candidate: ActionCandidate, user: User): PriorityCalculation {
    const weights = {
      urgency: 0.35,
      impact: 0.3,
      effort: 0.2,
      roleRelevance: 0.15,
    };

    // Apply role relevance multiplier
    const roleRelevance = this.calculateRoleRelevance(candidate.category, user.role);

    // Calculate weighted final score
    const finalScore =
      candidate.urgency * weights.urgency +
      candidate.impact * weights.impact +
      candidate.effort * weights.effort +
      roleRelevance * weights.roleRelevance;

    // Determine priority level
    let level: "critical" | "warning" | "info";
    if (finalScore >= 80) {
      level = "critical";
    } else if (finalScore >= 50) {
      level = "warning";
    } else {
      level = "info";
    }

    return {
      urgencyScore: candidate.urgency,
      impactScore: candidate.impact,
      effortScore: candidate.effort,
      roleRelevance,
      finalScore,
      level,
    };
  }

  /**
   * Calculate role relevance score (0-100)
   */
  private calculateRoleRelevance(category: PriorityAction["category"], userRole: string): number {
    // Role-category relevance mapping
    const roleRelevanceMap: Record<string, Record<string, number>> = {
      dpo: {
        Rights: 100,
        Policy: 90,
        Controls: 70,
        Audit: 60,
        Training: 50,
        Incident: 80,
      },
      compliance_officer: {
        Rights: 80,
        Policy: 100,
        Controls: 90,
        Audit: 100,
        Training: 70,
        Incident: 70,
      },
      privacy_manager: {
        Rights: 100,
        Policy: 80,
        Controls: 60,
        Audit: 50,
        Training: 40,
        Incident: 70,
      },
      security_officer: {
        Rights: 50,
        Policy: 60,
        Controls: 100,
        Audit: 80,
        Training: 70,
        Incident: 100,
      },
      auditor: {
        Rights: 60,
        Policy: 70,
        Controls: 90,
        Audit: 100,
        Training: 50,
        Incident: 60,
      },
    };

    const relevanceScores = roleRelevanceMap[userRole] || {
      Rights: 70,
      Policy: 70,
      Controls: 70,
      Audit: 70,
      Training: 70,
      Incident: 70,
    };

    return relevanceScores[category] || 50;
  }

  /**
   * Get DSAR-related priority actions
   */
  private async getDSARActions(orgId: string): Promise<ActionCandidate[]> {
    const actions: ActionCandidate[] = [];

    try {
      // Note: dsarRequests table doesn't have orgProfileId - fetch all for now
      const orgDsars = await db.query.dsarRequests.findMany();

      // Find overdue DSARs
      const overdueDsars = orgDsars.filter((d) => {
        if (!d.deadline || d.status === "completed") return false;
        return new Date(d.deadline) < new Date();
      });

      if (overdueDsars.length > 0) {
        actions.push({
          type: "dsar-overdue",
          title: `${overdueDsars.length} DSAR${overdueDsars.length > 1 ? "s" : ""} overdue`,
          description: "Data subject requests past 30-day deadline",
          dueDate: undefined,
          url: "/dsar?filter=overdue",
          category: "Rights",
          metadata: { count: overdueDsars.length },
          urgency: 100, // Overdue = maximum urgency
          impact: 90, // GDPR compliance risk
          effort: 60, // Moderate effort to resolve
          roleRelevance: 100,
        });
      }

      // Find DSARs approaching deadline (within 7 days)
      const approachingDsars = orgDsars.filter((d) => {
        if (!d.deadline || d.status === "completed") return false;
        const deadline = new Date(d.deadline);
        const now = new Date();
        const daysUntil = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return daysUntil > 0 && daysUntil <= 7;
      });

      if (approachingDsars.length > 0) {
        const nearestDeadline = approachingDsars
          .map((d) => new Date(d.deadline!))
          .sort((a, b) => a.getTime() - b.getTime())[0];

        actions.push({
          type: "dsar-approaching",
          title: `${approachingDsars.length} DSAR${approachingDsars.length > 1 ? "s" : ""} due soon`,
          description: "Requests approaching 30-day deadline",
          dueDate: nearestDeadline,
          url: "/dsar?filter=active",
          category: "Rights",
          metadata: { count: approachingDsars.length, deadline: nearestDeadline },
          urgency: 75,
          impact: 80,
          effort: 60,
          roleRelevance: 100,
        });
      }
    } catch (error) {
      logger.error("Error fetching DSAR actions:", error);
    }

    return actions;
  }

  /**
   * Get policy-related priority actions
   */
  private async getPolicyActions(orgId: string): Promise<ActionCandidate[]> {
    const actions: ActionCandidate[] = [];

    try {
      // Note: policies table doesn't have orgProfileId - fetch all for now
      const orgPolicies = await db.query.policies.findMany();

      // Find policies pending review
      const pendingReview = orgPolicies.filter((p) => {
        if (!p.nextReviewDate || p.status !== "published") return false;
        const reviewDate = new Date(p.nextReviewDate);
        const now = new Date();
        // Overdue or due within 30 days
        return reviewDate <= new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      });

      if (pendingReview.length > 0) {
        const nearestReview = pendingReview
          .map((p) => new Date(p.nextReviewDate!))
          .sort((a, b) => a.getTime() - b.getTime())[0];

        const isOverdue = nearestReview < new Date();

        actions.push({
          type: "policy-review",
          title: `${pendingReview.length} polic${pendingReview.length === 1 ? "y" : "ies"} pending review`,
          description: isOverdue ? "Annual review cycle overdue" : "Annual review cycle due",
          dueDate: nearestReview,
          url: "/policy-workspace?filter=pending",
          category: "Policy",
          metadata: { count: pendingReview.length, deadline: nearestReview },
          urgency: isOverdue ? 80 : 60,
          impact: 70,
          effort: 50,
          roleRelevance: 90,
        });
      }
    } catch (error) {
      logger.error("Error fetching policy actions:", error);
    }

    return actions;
  }

  /**
   * Get control-related priority actions
   */
  private async getControlActions(orgId: string): Promise<ActionCandidate[]> {
    const actions: ActionCandidate[] = [];

    try {
      const scores = await complianceScoringService.getAllComplianceScores(orgId);

      // Identify frameworks with critical gaps
      const criticalGaps = scores.frameworks.filter((f) => f.score.score < 70);

      for (const framework of criticalGaps) {
        const gapCount = framework.score.riskFactors.length;

        if (gapCount > 0) {
          actions.push({
            type: "control-gap",
            title: `${gapCount} control${gapCount > 1 ? "s" : ""} need attention`,
            description: `${framework.frameworkName} framework gaps detected`,
            url: "/enterprise-controls?status=gap",
            category: "Controls",
            metadata: { count: gapCount },
            urgency: 70,
            impact: 85,
            effort: 70,
            roleRelevance: 90,
          });
        }
      }
    } catch (error) {
      logger.error("Error fetching control actions:", error);
    }

    return actions;
  }

  /**
   * Get audit-related priority actions
   */
  private async getAuditActions(orgId: string): Promise<ActionCandidate[]> {
    const actions: ActionCandidate[] = [];

    try {
      // Sprint 2.2: Query audit findings from audit log
      // Check for open/unresolved audit findings
      const auditFindings = await db.query.auditLogs.findMany({
        where: (auditLog, { and, eq, like, or }) =>
          and(
            eq(auditLog.entityType, "audit_finding"),
            or(
              like(auditLog.action, "%FINDING_CREATED%"),
              like(auditLog.action, "%FINDING_IDENTIFIED%"),
            ),
          ),
        orderBy: (auditLog, { desc }) => [desc(auditLog.createdAt)],
        limit: 50,
      });

      // Count unresolved findings (those without corresponding resolution entries)
      const unresolvedFindings = auditFindings.filter((finding) => {
        const details = finding.details as any;
        return !details?.resolved && !details?.status?.includes("closed");
      });

      if (unresolvedFindings.length > 0) {
        const criticalFindings = unresolvedFindings.filter((f) => {
          const details = f.details as any;
          return details?.severity === "critical" || details?.severity === "high";
        });

        if (criticalFindings.length > 0) {
          actions.push({
            type: "audit-findings",
            title: `${criticalFindings.length} critical audit finding${criticalFindings.length > 1 ? "s" : ""}`,
            description: "High-priority audit findings require remediation",
            url: "/audit-readiness?filter=findings",
            category: "Audit",
            metadata: { count: criticalFindings.length },
            urgency: 85,
            impact: 90,
            effort: 75,
            roleRelevance: 95,
          });
        }

        // Add action for all unresolved findings if significant
        if (unresolvedFindings.length >= 5) {
          actions.push({
            type: "audit-findings-all",
            title: `${unresolvedFindings.length} audit findings pending`,
            description: "Multiple audit findings need attention",
            url: "/audit-readiness?filter=pending",
            category: "Audit",
            metadata: { count: unresolvedFindings.length },
            urgency: 70,
            impact: 75,
            effort: 80,
            roleRelevance: 90,
          });
        }
      }

      // Check compliance score for audit readiness
      const scores = await complianceScoringService.getAllComplianceScores(orgId);

      // If overall score is low, suggest audit preparation
      if (scores.overallScore < 80) {
        actions.push({
          type: "audit-prep",
          title: "Audit readiness needs improvement",
          description: `Overall compliance score: ${scores.overallScore}%`,
          url: "/audit-readiness",
          category: "Audit",
          urgency: 60,
          impact: 80,
          effort: 80,
          roleRelevance: 85,
        });
      }

      // Check for upcoming regulatory audits from calendar
      const upcomingAudits = await db.query.auditLogs.findMany({
        where: (auditLog, { and, eq, gte, like }) =>
          and(
            like(auditLog.action, "%AUDIT_SCHEDULED%"),
            gte(auditLog.createdAt, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)), // Last 90 days
          ),
        limit: 10,
      });

      if (upcomingAudits.length > 0) {
        const nextAudit = upcomingAudits[0];
        const details = nextAudit.details as any;
        const auditDate = details?.scheduledDate ? new Date(details.scheduledDate) : undefined;

        if (auditDate && auditDate > new Date()) {
          const daysUntil = Math.floor((auditDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

          if (daysUntil <= 30) {
            actions.push({
              type: "audit-upcoming",
              title: `Audit scheduled in ${daysUntil} days`,
              description: details?.auditor || "Regulatory audit preparation needed",
              dueDate: auditDate,
              url: "/audit-readiness",
              category: "Audit",
              metadata: { deadline: auditDate },
              urgency: Math.max(100 - daysUntil * 2, 60),
              impact: 90,
              effort: 85,
              roleRelevance: 100,
            });
          }
        }
      }
    } catch (error) {
      logger.error("Error fetching audit actions:", error);
    }

    return actions;
  }

  /**
   * Get training-related priority actions
   */
  private async getTrainingActions(orgId: string): Promise<ActionCandidate[]> {
    const actions: ActionCandidate[] = [];

    try {
      // Sprint 2.2: Query training completion data from audit log
      // Check for training assignments and completion rates
      const trainingEvents = await db.query.auditLogs.findMany({
        where: (auditLog, { and, like, or, gte }) =>
          and(
            or(like(auditLog.action, "%TRAINING%"), like(auditLog.entityType, "%training%")),
            gte(auditLog.createdAt, new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)), // Last 180 days
          ),
        orderBy: (auditLog, { desc }) => [desc(auditLog.createdAt)],
        limit: 100,
      });

      // Identify incomplete training assignments
      const assignments = trainingEvents.filter(
        (e) => e.action.includes("ASSIGNED") || e.action.includes("REQUIRED"),
      );

      const completions = trainingEvents.filter(
        (e) => e.action.includes("COMPLETED") || e.action.includes("FINISHED"),
      );

      // Calculate completion rate
      const assignmentCount = assignments.length;
      const completionCount = completions.length;
      const completionRate =
        assignmentCount > 0 ? Math.round((completionCount / assignmentCount) * 100) : 100;

      // Check for overdue training (assignments > 90 days old without completion)
      const overdueAssignments = assignments.filter((assignment) => {
        const assignedDate = assignment.createdAt;
        const daysAgo = (Date.now() - assignedDate.getTime()) / (1000 * 60 * 60 * 24);

        if (daysAgo <= 90) return false;

        // Check if this assignment has a corresponding completion
        const assignmentDetails = assignment.details as any;
        const userId = assignmentDetails?.userId || assignment.userId;
        const courseId = assignmentDetails?.courseId;

        const hasCompletion = completions.some((completion) => {
          const completionDetails = completion.details as any;
          return completionDetails?.userId === userId && completionDetails?.courseId === courseId;
        });

        return !hasCompletion;
      });

      if (overdueAssignments.length > 0) {
        actions.push({
          type: "training-overdue",
          title: `${overdueAssignments.length} overdue training assignment${overdueAssignments.length > 1 ? "s" : ""}`,
          description: "Staff training assignments past due date",
          url: "/training?filter=overdue",
          category: "Training",
          metadata: { count: overdueAssignments.length },
          urgency: 75,
          impact: 70,
          effort: 40,
          roleRelevance: 85,
        });
      }

      // Check for low overall completion rate
      if (completionRate < 80 && assignmentCount >= 10) {
        actions.push({
          type: "training-completion",
          title: `Training completion rate: ${completionRate}%`,
          description: `${assignmentCount - completionCount} training assignments incomplete`,
          url: "/training?filter=incomplete",
          category: "Training",
          metadata: {
            count: assignmentCount - completionCount,
            completionPercent: completionRate,
          },
          urgency: 65,
          impact: 60,
          effort: 50,
          roleRelevance: 70,
        });
      }

      // Check for mandatory compliance training requirements
      const complianceTraining = trainingEvents.filter((e) => {
        const details = e.details as any;
        return (
          details?.mandatory ||
          details?.type?.toLowerCase().includes("compliance") ||
          details?.type?.toLowerCase().includes("gdpr") ||
          details?.type?.toLowerCase().includes("security")
        );
      });

      const incompleteCompliance = complianceTraining.filter(
        (e) =>
          e.action.includes("ASSIGNED") &&
          !completions.some((c) => {
            const eDetails = e.details as any;
            const cDetails = c.details as any;
            return (
              cDetails?.userId === eDetails?.userId && cDetails?.courseId === eDetails?.courseId
            );
          }),
      );

      if (incompleteCompliance.length > 0) {
        actions.push({
          type: "training-compliance",
          title: `${incompleteCompliance.length} mandatory compliance training${incompleteCompliance.length > 1 ? "s" : ""} pending`,
          description: "Required compliance training not completed",
          url: "/training?filter=compliance&status=pending",
          category: "Training",
          metadata: { count: incompleteCompliance.length },
          urgency: 80,
          impact: 75,
          effort: 45,
          roleRelevance: 90,
        });
      }

      // Check for expiring certifications (training completed > 11 months ago)
      const expiringCertifications = completions.filter((completion) => {
        const completionDate = completion.createdAt;
        const monthsAgo = (Date.now() - completionDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
        return monthsAgo >= 11 && monthsAgo < 13; // Between 11-13 months (renewal due)
      });

      if (expiringCertifications.length > 0) {
        actions.push({
          type: "training-renewal",
          title: `${expiringCertifications.length} certification${expiringCertifications.length > 1 ? "s" : ""} expiring soon`,
          description: "Annual training renewal required",
          url: "/training?filter=expiring",
          category: "Training",
          metadata: { count: expiringCertifications.length },
          urgency: 70,
          impact: 65,
          effort: 40,
          roleRelevance: 75,
        });
      }
    } catch (error) {
      logger.error("Error fetching training actions:", error);
    }

    return actions;
  }

  /**
   * Format due date for display
   */
  private formatDueDate(date: Date): string {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days < 0) {
      return "Overdue";
    } else if (days === 0) {
      return "Today";
    } else if (days === 1) {
      return "Tomorrow";
    } else if (days < 7) {
      return `${days} days`;
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  }

  /**
   * Get icon identifier for category
   */
  private getIconForCategory(category: PriorityAction["category"]): string {
    const iconMap: Record<PriorityAction["category"], string> = {
      Rights: "FileWarning",
      Audit: "CalendarClock",
      Controls: "ShieldAlert",
      Policy: "Clock",
      Training: "GraduationCap",
      Incident: "AlertTriangle",
    };
    return iconMap[category] || "AlertCircle";
  }
}

// Export singleton instance
export const priorityActionService = new PriorityActionService();
