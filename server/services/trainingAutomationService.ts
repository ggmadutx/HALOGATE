import { db } from "../db";
import { logger } from "../logger";
import { users, trainingModules, trainingAssignments, trainingProgress } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

export class TrainingAutomationService {
  async onPolicyPublished(
    policyId: string,
    policyTitle: string,
    orgProfileId: string,
    publishedByUserId: string,
  ): Promise<{ assignmentsCreated: number }> {
    let assignmentsCreated = 0;
    try {
      logger.info(
        `[TrainingAutomation] Policy published: "${policyTitle}" (${policyId}) for org ${orgProfileId}`,
      );

      const orgUsers = await db
        .select()
        .from(users)
        .where(and(eq(users.orgProfileId, orgProfileId), eq(users.status, "active")));

      if (orgUsers.length === 0) {
        logger.info(`[TrainingAutomation] No active users found for org ${orgProfileId}`);
        return { assignmentsCreated: 0 };
      }

      const policyReviewModule = await db
        .select()
        .from(trainingModules)
        .where(eq(trainingModules.title, "Policy Review Training"))
        .limit(1);

      let moduleId: string;
      if (policyReviewModule.length === 0) {
        const [created] = await db
          .insert(trainingModules)
          .values({
            title: "Policy Review Training",
            description:
              "Review and acknowledge newly published or updated organizational policies",
            content: `This training module ensures all team members review and understand the latest published policies. Please review the policy content carefully and complete the acknowledgment.`,
            duration: 15,
            isRequired: true,
          })
          .returning();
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
          const existing = await db
            .select()
            .from(trainingAssignments)
            .where(
              and(
                eq(trainingAssignments.moduleId, moduleId),
                eq(trainingAssignments.targetUserId, user.id),
                eq(trainingAssignments.isActive, true),
              ),
            )
            .limit(1);

          if (existing.length > 0) continue;

          await db
            .insert(trainingAssignments)
            .values({
              orgProfileId,
              moduleId,
              scope: "individual",
              targetUserId: user.id,
              dueDate,
              assignedBy: publishedByUserId,
              notes: `Auto-assigned: Review published policy "${policyTitle}"`,
              isActive: true,
            })
            .onConflictDoNothing();

          await db
            .insert(trainingProgress)
            .values({
              userId: user.id,
              moduleId,
              status: "not_started",
              dueDate,
            })
            .onConflictDoNothing();

          assignmentsCreated++;
        } catch (err) {
          logger.warn(`[TrainingAutomation] Failed to assign training to user ${user.id}: ${err}`);
        }
      }

      logger.info(
        `[TrainingAutomation] Created ${assignmentsCreated} training assignments for policy "${policyTitle}"`,
      );
    } catch (error) {
      logger.error(`[TrainingAutomation] Error in onPolicyPublished:`, error);
    }
    return { assignmentsCreated };
  }

  async onUserRoleChanged(
    userId: string,
    newRole: string,
    orgProfileId: string,
    changedByUserId: string,
  ): Promise<{ assignmentsCreated: number }> {
    let assignmentsCreated = 0;
    try {
      logger.info(
        `[TrainingAutomation] User ${userId} role changed to ${newRole} in org ${orgProfileId}`,
      );

      const roleTrainingMap: Record<string, string[]> = {
        admin: ["Security Awareness", "Data Privacy Fundamentals", "Admin Operations"],
        compliance_officer: [
          "Regulatory Compliance",
          "Data Privacy Fundamentals",
          "Policy Management",
        ],
        dpo: ["GDPR Deep Dive", "Data Privacy Fundamentals", "Data Protection Impact Assessment"],
        privacy_manager: ["Privacy Program Management", "Data Privacy Fundamentals"],
        privacy_analyst: ["DSAR Processing", "Data Privacy Fundamentals", "Vendor Assessment"],
        security_architect: [
          "Security Architecture",
          "Data Privacy Fundamentals",
          "Technical Controls",
        ],
        data_steward: ["Data Classification", "Data Privacy Fundamentals", "Data Governance"],
        auditor: ["Audit Procedures", "Data Privacy Fundamentals", "Evidence Collection"],
        viewer: ["Data Privacy Fundamentals"],
        executive_sponsor: ["Executive Privacy Overview", "Data Privacy Fundamentals"],
      };

      const requiredTrainings = roleTrainingMap[newRole] || ["Data Privacy Fundamentals"];

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);

      for (const trainingTitle of requiredTrainings) {
        const modules = await db
          .select()
          .from(trainingModules)
          .where(eq(trainingModules.title, trainingTitle))
          .limit(1);

        let moduleId: string;
        if (modules.length === 0) {
          const [created] = await db
            .insert(trainingModules)
            .values({
              title: trainingTitle,
              description: `Role-specific training for ${newRole}: ${trainingTitle}`,
              content: `This training module covers the essential knowledge required for the ${newRole} role in the area of ${trainingTitle}.`,
              duration: 30,
              isRequired: true,
            })
            .returning();
          moduleId = created.id;
        } else {
          moduleId = modules[0].id;
        }

        try {
          const existing = await db
            .select()
            .from(trainingAssignments)
            .where(
              and(
                eq(trainingAssignments.moduleId, moduleId),
                eq(trainingAssignments.targetUserId, userId),
                eq(trainingAssignments.isActive, true),
              ),
            )
            .limit(1);

          if (existing.length > 0) continue;

          await db
            .insert(trainingAssignments)
            .values({
              orgProfileId,
              moduleId,
              scope: "individual",
              targetUserId: userId,
              dueDate,
              assignedBy: changedByUserId,
              notes: `Auto-assigned: Role changed to ${newRole}`,
              isActive: true,
            })
            .onConflictDoNothing();

          await db
            .insert(trainingProgress)
            .values({
              userId,
              moduleId,
              status: "not_started",
              dueDate,
            })
            .onConflictDoNothing();

          assignmentsCreated++;
        } catch (err) {
          logger.warn(
            `[TrainingAutomation] Failed to assign training "${trainingTitle}" to user ${userId}: ${err}`,
          );
        }
      }

      logger.info(
        `[TrainingAutomation] Created ${assignmentsCreated} role-based training assignments for user ${userId} (role: ${newRole})`,
      );
    } catch (error) {
      logger.error(`[TrainingAutomation] Error in onUserRoleChanged:`, error);
    }
    return { assignmentsCreated };
  }
}

export const trainingAutomationService = new TrainingAutomationService();
