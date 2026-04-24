import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import {
  resellerClientSubmissions,
  orgProfiles,
  lifecycleStateTransitions,
  platformEvents,
  resellerEscalations,
  escalationAssignments,
  notifications,
  users,
  type ResellerClientSubmission,
  type OrgProfile,
  type InsertOrgProfile,
  type LifecycleStateTransition,
  type InsertLifecycleStateTransition,
  type PlatformEvent,
  type InsertPlatformEvent,
  type ResellerEscalation,
  type EscalationAssignment,
  type InsertEscalationAssignment,
} from "@shared/schema";
import { verticalPresetService } from "./services/verticalPresetService";
import { logger } from "../logger";

const VALID_LIFECYCLE_TRANSITIONS: Record<string, string[]> = {
  onboarding: ["assessment", "active"],
  assessment: ["implementation", "onboarding"],
  implementation: ["monitoring", "assessment"],
  monitoring: ["completion", "implementation"],
  completion: ["monitoring"],
  active: ["churned", "onboarding"],
  churned: ["onboarding"],
};

const ESCALATION_TYPE_TO_QUEUE: Record<string, string> = {
  billing_issue: "billing",
  technical_support: "technical",
  compliance_question: "compliance",
  security_concern: "security",
  partner_support: "partner_support",
  enterprise_request: "enterprise",
  general: "general",
};

const QUEUE_SLA_HOURS: Record<string, number> = {
  billing: 24,
  technical: 8,
  compliance: 48,
  security: 4,
  partner_support: 24,
  enterprise: 12,
  general: 48,
};

export class ResellerPipelineService {
  async convertApprovedClientToTenant(
    clientSubmissionId: string,
    triggeredBy: string
  ): Promise<{ orgProfile: OrgProfile; event: PlatformEvent }> {
    const [submission] = await db
      .select()
      .from(resellerClientSubmissions)
      .where(eq(resellerClientSubmissions.id, clientSubmissionId));

    if (!submission) {
      throw new Error(`Client submission not found: ${clientSubmissionId}`);
    }

    if (submission.status !== "approved") {
      throw new Error(
        `Client submission must be approved before conversion. Current status: ${submission.status}`
      );
    }

    const orgSlug = this.generateOrgSlug(submission.clientCompanyName);
    const orgProfileData: InsertOrgProfile = {
      companyName: submission.clientCompanyName,
      slug: orgSlug,
      industry: submission.clientIndustry,
      companySize: submission.clientCompanySize,
      primaryContact: submission.primaryContactName,
      primaryEmail: submission.primaryContactEmail,
      website: submission.clientWebsite || undefined,
      headquartersLocation: submission.clientHeadquarters || undefined,
      blockchains: submission.blockchains as string[] || [],
      jurisdictions: submission.targetRegulations as string[] || [],
      subscriptionTier: submission.selectedTier,
      currentStage: "onboarding",
      onboardingMode: submission.preferredOnboardingMode || "automated",
      resellerPartnerId: submission.resellerId,
      resellerSubmissionId: submission.id,
      provisionedViaReseller: true,
    };

    const [orgProfile] = await db
      .insert(orgProfiles)
      .values(orgProfileData)
      .returning();

    await db
      .update(resellerClientSubmissions)
      .set({
        status: "provisioning",
        provisionedOrgId: orgProfile.id,
        updatedAt: new Date(),
      })
      .where(eq(resellerClientSubmissions.id, clientSubmissionId));

    const event = await this.emitPlatformEvent({
      topic: "submission.provisioned",
      payload: {
        submissionId: clientSubmissionId,
        orgProfileId: orgProfile.id,
        resellerPartnerId: submission.resellerId,
        clientCompanyName: submission.clientCompanyName,
        subscriptionTier: submission.selectedTier,
      },
      sourcePortal: "admin",
      sourceUserId: triggeredBy,
      sourceOrgId: orgProfile.id,
      status: "completed",
    });

    await this.recordLifecycleTransition({
      orgProfileId: orgProfile.id,
      toStage: "onboarding",
      actorId: triggeredBy,
      actorType: "admin",
      triggerType: "manual",
      triggerRef: clientSubmissionId,
      metadata: {
        reason: "Client converted from reseller submission",
        notes: `Provisioned via reseller partner: ${submission.resellerPartnerCode}`,
      },
    });

    try {
      const appliedPresets = await verticalPresetService.applyPresetsFromSubmission(
        clientSubmissionId,
        orgProfile.id,
        triggeredBy
      );
      if (appliedPresets) {
        logger.info(
          `Auto-applied vertical presets for org ${orgProfile.id}: ${appliedPresets.vertical} -> ${appliedPresets.defaultPreset}`
        );
      }
    } catch (presetError) {
      logger.error(`Failed to auto-apply vertical presets for org ${orgProfile.id}:`, presetError);
    }

    return { orgProfile, event };
  }

  async recordLifecycleTransition(
    data: InsertLifecycleStateTransition
  ): Promise<LifecycleStateTransition> {
    const [orgProfile] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, data.orgProfileId));

    if (!orgProfile) {
      throw new Error(`Organization not found: ${data.orgProfileId}`);
    }

    const currentStage = orgProfile.currentStage || "onboarding";
    const targetStage = data.toStage;

    if (data.fromStage && currentStage !== data.fromStage) {
      logger.warn(
        `Lifecycle transition mismatch: expected fromStage ${data.fromStage}, but org is in ${currentStage}`
      );
    }

    const allowedTransitions = VALID_LIFECYCLE_TRANSITIONS[currentStage] || [];
    if (!allowedTransitions.includes(targetStage)) {
      throw new Error(
        `Invalid lifecycle transition: ${currentStage} -> ${targetStage}. Allowed: ${allowedTransitions.join(", ")}`
      );
    }

    const transitionData: InsertLifecycleStateTransition = {
      ...data,
      fromStage: currentStage as any,
      transitionedAt: new Date(),
    };

    const [transition] = await db
      .insert(lifecycleStateTransitions)
      .values(transitionData)
      .returning();

    await db
      .update(orgProfiles)
      .set({
        currentStage: targetStage,
        updatedAt: new Date(),
      })
      .where(eq(orgProfiles.id, data.orgProfileId));

    await this.emitPlatformEvent({
      topic: "lifecycle.stage_changed",
      payload: {
        orgProfileId: data.orgProfileId,
        fromStage: currentStage,
        toStage: targetStage,
        actorId: data.actorId,
        actorType: data.actorType,
        transitionId: transition.id,
      },
      sourcePortal: data.actorType === "admin" ? "admin" : "tenant",
      sourceUserId: data.actorId || undefined,
      sourceOrgId: data.orgProfileId,
      status: "completed",
    });

    return transition;
  }

  async getLifecycleTransitions(
    orgProfileId?: string
  ): Promise<LifecycleStateTransition[]> {
    if (orgProfileId) {
      return db
        .select()
        .from(lifecycleStateTransitions)
        .where(eq(lifecycleStateTransitions.orgProfileId, orgProfileId))
        .orderBy(desc(lifecycleStateTransitions.transitionedAt));
    }
    return db
      .select()
      .from(lifecycleStateTransitions)
      .orderBy(desc(lifecycleStateTransitions.transitionedAt))
      .limit(100);
  }

  async autoRouteEscalation(
    escalationId: string,
    triggeredBy?: string
  ): Promise<EscalationAssignment> {
    const [escalation] = await db
      .select()
      .from(resellerEscalations)
      .where(eq(resellerEscalations.id, escalationId));

    if (!escalation) {
      throw new Error(`Escalation not found: ${escalationId}`);
    }

    const escalationType = this.determineEscalationType(escalation);
    const assignedQueue =
      (ESCALATION_TYPE_TO_QUEUE[escalationType] as any) || "general";
    const slaHours = QUEUE_SLA_HOURS[assignedQueue] || 48;
    const slaDeadline = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    const assignmentData: InsertEscalationAssignment = {
      escalationId: escalation.id,
      assignedQueue,
      slaHours,
      slaDeadline,
      assignmentNotes: `Auto-routed based on escalation type: ${escalationType}. Severity: ${escalation.severity}`,
    };

    const [assignment] = await db
      .insert(escalationAssignments)
      .values(assignmentData)
      .returning();

    await db
      .update(resellerEscalations)
      .set({
        status: "in_review",
        slaStartedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(resellerEscalations.id, escalationId));

    await this.emitPlatformEvent({
      topic: "escalation.assigned",
      payload: {
        escalationId: escalation.id,
        assignmentId: assignment.id,
        assignedQueue,
        slaHours,
        slaDeadline: slaDeadline.toISOString(),
        resellerPartnerCode: escalation.resellerPartnerCode,
        severity: escalation.severity,
      },
      sourcePortal: "admin",
      sourceUserId: triggeredBy || undefined,
      status: "completed",
    });

    await this.notifyQueueAdmins(assignedQueue, escalation, assignment);

    return assignment;
  }

  async assignEscalationToAdmin(
    escalationId: string,
    adminUserId: string,
    assignedBy: string,
    notes?: string
  ): Promise<EscalationAssignment> {
    const [existingAssignment] = await db
      .select()
      .from(escalationAssignments)
      .where(eq(escalationAssignments.escalationId, escalationId))
      .orderBy(desc(escalationAssignments.createdAt))
      .limit(1);

    if (existingAssignment) {
      const [updated] = await db
        .update(escalationAssignments)
        .set({
          assignedTo: adminUserId,
          assignmentNotes: notes || existingAssignment.assignmentNotes,
          updatedAt: new Date(),
        })
        .where(eq(escalationAssignments.id, existingAssignment.id))
        .returning();

      await db
        .update(resellerEscalations)
        .set({
          assignedTo: adminUserId,
          status: "investigating",
          updatedAt: new Date(),
        })
        .where(eq(resellerEscalations.id, escalationId));

      await this.emitPlatformEvent({
        topic: "escalation.assigned",
        payload: {
          escalationId,
          assignmentId: updated.id,
          assignedTo: adminUserId,
          assignedBy,
        },
        sourcePortal: "admin",
        sourceUserId: assignedBy,
        status: "completed",
      });

      await this.createAdminNotification(
        adminUserId,
        "Escalation Assigned",
        `You have been assigned escalation ${escalationId}`,
        `/halogate-admin/escalations/${escalationId}`
      );

      return updated;
    }

    const [escalation] = await db
      .select()
      .from(resellerEscalations)
      .where(eq(resellerEscalations.id, escalationId));

    if (!escalation) {
      throw new Error(`Escalation not found: ${escalationId}`);
    }

    const assignment = await this.autoRouteEscalation(escalationId, assignedBy);

    const [updated] = await db
      .update(escalationAssignments)
      .set({
        assignedTo: adminUserId,
        assignmentNotes: notes,
        updatedAt: new Date(),
      })
      .where(eq(escalationAssignments.id, assignment.id))
      .returning();

    return updated;
  }

  async getEscalationQueue(
    queue?: string,
    assignedTo?: string
  ): Promise<
    Array<{
      assignment: EscalationAssignment;
      escalation: ResellerEscalation;
    }>
  > {
    const query = db
      .select()
      .from(escalationAssignments)
      .innerJoin(
        resellerEscalations,
        eq(escalationAssignments.escalationId, resellerEscalations.id)
      )
      .orderBy(
        desc(escalationAssignments.slaDeadline),
        desc(escalationAssignments.createdAt)
      );

    const results = await query;

    let filtered = results;

    if (queue) {
      filtered = filtered.filter(
        (r) => r.escalation_assignments.assignedQueue === queue
      );
    }

    if (assignedTo) {
      filtered = filtered.filter(
        (r) => r.escalation_assignments.assignedTo === assignedTo
      );
    }

    return filtered.map((r) => ({
      assignment: r.escalation_assignments,
      escalation: r.reseller_escalations,
    }));
  }

  async emitPlatformEvent(
    data: InsertPlatformEvent
  ): Promise<PlatformEvent> {
    const [event] = await db.insert(platformEvents).values(data).returning();
    return event;
  }

  async getPlatformEvents(
    topic?: string,
    orgProfileId?: string,
    limit: number = 50
  ): Promise<PlatformEvent[]> {
    const query = db.select().from(platformEvents);

    if (topic && orgProfileId) {
      return db
        .select()
        .from(platformEvents)
        .where(
          and(
            eq(platformEvents.topic, topic as any),
            eq(platformEvents.sourceOrgId, orgProfileId)
          )
        )
        .orderBy(desc(platformEvents.createdAt))
        .limit(limit);
    } else if (topic) {
      return db
        .select()
        .from(platformEvents)
        .where(eq(platformEvents.topic, topic as any))
        .orderBy(desc(platformEvents.createdAt))
        .limit(limit);
    } else if (orgProfileId) {
      return db
        .select()
        .from(platformEvents)
        .where(eq(platformEvents.sourceOrgId, orgProfileId))
        .orderBy(desc(platformEvents.createdAt))
        .limit(limit);
    }

    return db
      .select()
      .from(platformEvents)
      .orderBy(desc(platformEvents.createdAt))
      .limit(limit);
  }

  async getResellerClientSubmission(
    id: string
  ): Promise<ResellerClientSubmission | undefined> {
    const [submission] = await db
      .select()
      .from(resellerClientSubmissions)
      .where(eq(resellerClientSubmissions.id, id));
    return submission;
  }

  async getResellerEscalation(
    id: string
  ): Promise<ResellerEscalation | undefined> {
    const [escalation] = await db
      .select()
      .from(resellerEscalations)
      .where(eq(resellerEscalations.id, id));
    return escalation;
  }

  async getResellerEscalations(): Promise<ResellerEscalation[]> {
    return db
      .select()
      .from(resellerEscalations)
      .orderBy(desc(resellerEscalations.createdAt));
  }

  private generateOrgSlug(companyName: string): string {
    const baseSlug = companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    return `${baseSlug}-${uniqueSuffix}`;
  }

  private determineEscalationType(escalation: ResellerEscalation): string {
    const errorMessage = (escalation.errorMessage || "").toLowerCase();
    const stepsToReproduce = (escalation.stepsToReproduce || "").toLowerCase();
    const combined = `${errorMessage} ${stepsToReproduce}`;

    if (
      combined.includes("billing") ||
      combined.includes("invoice") ||
      combined.includes("payment") ||
      combined.includes("charge")
    ) {
      return "billing_issue";
    }

    if (
      combined.includes("security") ||
      combined.includes("breach") ||
      combined.includes("vulnerability") ||
      combined.includes("unauthorized")
    ) {
      return "security_concern";
    }

    if (
      combined.includes("compliance") ||
      combined.includes("gdpr") ||
      combined.includes("regulation") ||
      combined.includes("audit")
    ) {
      return "compliance_question";
    }

    if (escalation.severity === "p1_critical") {
      return "enterprise_request";
    }

    return "technical_support";
  }

  private async notifyQueueAdmins(
    queue: string,
    escalation: ResellerEscalation,
    assignment: EscalationAssignment
  ): Promise<void> {
    const admins = await db
      .select()
      .from(users)
      .where(eq(users.role, "halogate_admin"));

    for (const admin of admins.slice(0, 5)) {
      await this.createAdminNotification(
        admin.id,
        `New ${queue} Escalation`,
        `Escalation from ${escalation.resellerPartnerCode}: ${escalation.severity}. SLA: ${assignment.slaHours}h`,
        `/halogate-admin/escalations/${escalation.id}`
      );
    }
  }

  private async createAdminNotification(
    userId: string,
    title: string,
    message: string,
    link?: string
  ): Promise<void> {
    try {
      await db.insert(notifications).values({
        userId,
        type: "escalation",
        title,
        message,
        priority: "high",
        link,
      });
    } catch (error) {
      logger.error("Failed to create admin notification:", error);
    }
  }
}

export const resellerPipelineService = new ResellerPipelineService();
