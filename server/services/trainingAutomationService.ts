import { db } from "../db";
import { logger } from "../logger";
import { users } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

export class TrainingAutomationService {
  async onPolicyPublished(policyId: string, policyTitle: string, orgProfileId: string, publishedByUserId: string): Promise<{ assignmentsCreated: number }> {
    let assignmentsCreated = 0;
    try {
      logger.info(`[TrainingAutomation] Policy published: "${policyTitle}" (${policyId}) for org ${orgProfileId}`);

      const orgUsers = await db.select().from(users)
        .where(and(
          eq(users.orgProfileId, orgProfileId),
          eq(users.status, "active")
        ));

      if (orgUsers.length === 0) {
        logger.info(`[TrainingAutomation] No active users found for org ${orgProfileId}`);
        return { assignmentsCreated: 0 };
      }
      let moduleId: string;
      if (policyReviewModule.length === 0) {
        moduleId = created.id;
        logger.info(`[TrainingAutomation] Created Policy Review Training module: ${moduleId}`);
      } else {
        moduleId = policyReviewModule[0].id;
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      for (const user of orgUsers) {
        if (user.id === publishedByUserId) continue;

        try {
          if (existing.length > 0) continue;
          assignmentsCreated++;
        } catch (err) {
          logger.warn(`[TrainingAutomation] Failed to assign training to user ${user.id}: ${err}`);
        }
      }

      logger.info(`[TrainingAutomation] Created ${assignmentsCreated} training assignments for policy "${policyTitle}"`);
    } catch (error) {
      logger.error(`[TrainingAutomation] Error in onPolicyPublished:`, error);
    }
    return { assignmentsCreated };
  }

  async onUserRoleChanged(userId: string, newRole: string, orgProfileId: string, changedByUserId: string): Promise<{ assignmentsCreated: number }> {
    let assignmentsCreated = 0;
    try {
      logger.info(`[TrainingAutomation] User ${userId} role changed to ${newRole} in org ${orgProfileId}`);

      const roleTrainingMap: Record<string, string[]> = {
        admin: ["Security Awareness", "Data Privacy Fundamentals", "Admin Operations"],
        compliance_officer: ["Regulatory Compliance", "Data Privacy Fundamentals", "Policy Management"],
        dpo: ["GDPR Deep Dive", "Data Privacy Fundamentals", "Data Protection Impact Assessment"],
        privacy_manager: ["Privacy Program Management", "Data Privacy Fundamentals"],
        privacy_analyst: ["DSAR Processing", "Data Privacy Fundamentals", "Vendor Assessment"],
        security_architect: ["Security Architecture", "Data Privacy Fundamentals", "Technical Controls"],
        data_steward: ["Data Classification", "Data Privacy Fundamentals", "Data Governance"],
        auditor: ["Audit Procedures", "Data Privacy Fundamentals", "Evidence Collection"],
        viewer: ["Data Privacy Fundamentals"],
        executive_sponsor: ["Executive Privacy Overview", "Data Privacy Fundamentals"],
      };

      const requiredTrainings = roleTrainingMap[newRole] || ["Data Privacy Fundamentals"];

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);

      for (const trainingTitle of requiredTrainings) {
        let moduleId: string;
        if (modules.length === 0) {
          moduleId = created.id;
        } else {
          moduleId = modules[0].id;
        }

        try {
          if (existing.length > 0) continue;
          assignmentsCreated++;
        } catch (err) {
          logger.warn(`[TrainingAutomation] Failed to assign training "${trainingTitle}" to user ${userId}: ${err}`);
        }
      }

      logger.info(`[TrainingAutomation] Created ${assignmentsCreated} role-based training assignments for user ${userId} (role: ${newRole})`);
    } catch (error) {
      logger.error(`[TrainingAutomation] Error in onUserRoleChanged:`, error);
    }
    return { assignmentsCreated };
  }
}

export const trainingAutomationService = new TrainingAutomationService();
