import { db } from "../db";
import { eq, and, asc } from "drizzle-orm";
import { logger } from "../logger";
import { storage } from "../storage";
import {
  clientOnboardingChecklists,
  type ClientOnboardingChecklist,
} from "@shared/schema-onboarding";
import { clientInvitations } from "@shared/schema/enterprise-platform";
import { nanoid } from "nanoid";

const ONBOARDING_STEPS = [
  {
    stepId: "org_profile",
    stepTitle: "Organization Profile",
    stepDescription: "Verify your organization name, industry, size, and headquarters location to personalize your compliance experience.",
    category: "setup",
    orderIndex: 1,
    automatedAction: "Organization profile verified",
  },
  {
    stepId: "regulatory_scope",
    stepTitle: "Regulatory Scope Selection",
    stepDescription: "Select which compliance frameworks apply to your organization (ISO 27001, DORA, MiCA, SOC 2, GDPR, etc.) and specify your operating jurisdictions.",
    category: "compliance",
    orderIndex: 2,
    automatedAction: "Regulatory scope configured for compliance tracking",
  },
  {
    stepId: "compliance_program",
    stepTitle: "Compliance Program Generation",
    stepDescription: "Auto-generate initial policies and controls based on your selected frameworks. This creates a tailored compliance program foundation.",
    category: "compliance",
    orderIndex: 3,
    automatedAction: "Compliance program auto-generated with policies and controls",
  },
  {
    stepId: "target_state",
    stepTitle: "Target State & Roadmap",
    stepDescription: "Define your target maturity level and certification goals. This helps us build your multi-year compliance roadmap.",
    category: "compliance",
    orderIndex: 4,
    automatedAction: "Strategic roadmap and target state defined",
  },
  {
    stepId: "initial_assessment",
    stepTitle: "Initial Risk Assessment",
    stepDescription: "Auto-seed your risk register based on your industry profile and blockchain exposure. Identifies key risk areas to address.",
    category: "compliance",
    orderIndex: 5,
    automatedAction: "Initial risk assessment populated based on industry profile",
  },
  {
    stepId: "evidence_setup",
    stepTitle: "Evidence Collection Setup",
    stepDescription: "Configure evidence collection channels and set up your initial evidence library for audit readiness.",
    category: "evidence",
    orderIndex: 6,
    automatedAction: "Evidence collection channels configured",
  },
  {
    stepId: "team_setup",
    stepTitle: "Team & Access Setup",
    stepDescription: "Invite team members and assign compliance roles to establish your organization's governance structure.",
    category: "team",
    orderIndex: 7,
    automatedAction: "Team roles and access configured",
  },
];

const TIME_PER_STEP_MINUTES = 10;

export class ClientOnboardingService {
  async initializeOnboarding(orgProfileId: string): Promise<ClientOnboardingChecklist[]> {
    logger.info("[ClientOnboardingService] Initializing onboarding", { orgProfileId });

    const existing = await db
      .select()
      .from(clientOnboardingChecklists)
      .where(eq(clientOnboardingChecklists.orgProfileId, orgProfileId));

    if (existing.length > 0) {
      logger.info("[ClientOnboardingService] Onboarding already initialized", { orgProfileId });
      return existing;
    }

    const steps: ClientOnboardingChecklist[] = [];
    for (const step of ONBOARDING_STEPS) {
      const [inserted] = await db
        .insert(clientOnboardingChecklists)
        .values({
          orgProfileId,
          stepId: step.stepId,
          stepTitle: step.stepTitle,
          stepDescription: step.stepDescription,
          category: step.category,
          orderIndex: step.orderIndex,
          status: "not_started",
          automatedAction: step.automatedAction,
        })
        .returning();
      steps.push(inserted);
    }

    logger.info("[ClientOnboardingService] Onboarding initialized with steps", {
      orgProfileId,
      stepCount: steps.length,
    });

    return steps;
  }

  async getChecklist(orgProfileId: string): Promise<{
    steps: ClientOnboardingChecklist[];
    overallProgress: number;
    currentStep: string;
  }> {
    let steps = await db
      .select()
      .from(clientOnboardingChecklists)
      .where(eq(clientOnboardingChecklists.orgProfileId, orgProfileId))
      .orderBy(asc(clientOnboardingChecklists.orderIndex));

    // Auto-initialize onboarding if no steps exist for this org
    if (steps.length === 0) {
      logger.info("[ClientOnboardingService] No steps found, auto-initializing onboarding", { orgProfileId });
      steps = await this.initializeOnboarding(orgProfileId);
    }

    const completedOrSkipped = steps.filter(
      (s) => s.status === "completed" || s.status === "skipped"
    ).length;
    const overallProgress = steps.length > 0 ? Math.round((completedOrSkipped / steps.length) * 100) : 0;

    const currentStep =
      steps.find((s) => s.status === "in_progress")?.stepId ||
      steps.find((s) => s.status === "not_started")?.stepId ||
      "";

    return { steps, overallProgress, currentStep };
  }

  async completeStep(
    orgProfileId: string,
    stepId: string,
    metadata?: any,
    completedBy?: string
  ): Promise<{ step: ClientOnboardingChecklist; nextStep?: string }> {
    logger.info("[ClientOnboardingService] Completing step", { orgProfileId, stepId });

    const updateValues: any = {
      status: "completed",
      completedAt: new Date(),
      updatedAt: new Date(),
    };
    if (completedBy) updateValues.completedBy = completedBy;
    if (metadata) updateValues.metadata = metadata;

    const [updated] = await db
      .update(clientOnboardingChecklists)
      .set(updateValues)
      .where(
        and(
          eq(clientOnboardingChecklists.orgProfileId, orgProfileId),
          eq(clientOnboardingChecklists.stepId, stepId)
        )
      )
      .returning();

    if (!updated) {
      throw new Error(`Step ${stepId} not found for org ${orgProfileId}`);
    }

    // Phase 12: Harden Backend Persistence for Onboarding Metadata
    try {
      if (metadata) {
        const updatePayload: any = {};
        
        switch (stepId) {
          case "org_profile":
            if (metadata.orgType) updatePayload.companyType = metadata.orgType;
            if (metadata.companyName) updatePayload.name = metadata.companyName;
            if (metadata.industry) updatePayload.industry = metadata.industry;
            if (metadata.companySize) updatePayload.size = metadata.companySize;
            if (metadata.headquarters) updatePayload.headquarters = metadata.headquarters;
            break;
            
          case "compliance_program":
            if (metadata.maturityLevel) updatePayload.currentMaturityLevel = metadata.maturityLevel;
            if (metadata.priorityAreas) updatePayload.priorityAreas = metadata.priorityAreas;
            break;
            
          case "target_state":
            if (metadata.targetMaturityLevel) updatePayload.targetMaturityLevel = metadata.targetMaturityLevel;
            if (metadata.certificationGoals) updatePayload.certifications = metadata.certificationGoals;
            if (metadata.businessDriver) updatePayload.businessDriver = metadata.businessDriver;
            if (metadata.targetTimeline) updatePayload.targetTimeline = metadata.targetTimeline;
            break;
        }
        
        if (Object.keys(updatePayload).length > 0) {
          logger.info("[ClientOnboardingService] Syncing metadata to org profile", { 
            orgProfileId, 
            stepId,
            fields: Object.keys(updatePayload)
          });
          await storage.updateOrgProfile(orgProfileId, updatePayload);
        }
      }
    } catch (syncError) {
      // Non-blocking sync per instructions
      logger.error("[ClientOnboardingService] Failed to sync metadata to org profile", {
        orgProfileId,
        stepId,
        error: syncError
      });
    }

    // Task 2: Real Invitation Provisioning for team_setup
    if (stepId === "team_setup" && metadata?.members && Array.isArray(metadata.members)) {
      logger.info("[ClientOnboardingService] Provisioning team invitations from onboarding metadata", { 
        orgProfileId, 
        memberCount: metadata.members.length 
      });

      for (const member of metadata.members) {
        try {
          // Check if invitation already exists for this email and org to avoid duplicates
          const existing = await db
            .select()
            .from(clientInvitations)
            .where(
              and(
                eq(clientInvitations.orgProfileId, orgProfileId),
                eq(clientInvitations.email, member.email)
              )
            );

          if (existing.length === 0) {
            await db.insert(clientInvitations).values({
              orgProfileId,
              email: member.email,
              firstName: member.name?.split(' ')[0] || "",
              lastName: member.name?.split(' ').slice(1).join(' ') || "",
              role: member.role || "viewer",
              token: nanoid(48),
              status: "pending", // Pending Delivery per user instruction
              invitedByUserId: completedBy || null,
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days expiration
              notes: "Auto-provisioned via onboarding checklist",
            });
            logger.info("[ClientOnboardingService] Invitation provisioned", { email: member.email, orgProfileId });
          }
        } catch (inviteError) {
          logger.error("[ClientOnboardingService] Failed to provision invitation", { 
            email: member.email, 
            orgProfileId, 
            error: inviteError 
          });
          // Continue with other members even if one fails
        }
      }
    }

    const allSteps = await db
      .select()
      .from(clientOnboardingChecklists)
      .where(eq(clientOnboardingChecklists.orgProfileId, orgProfileId))
      .orderBy(asc(clientOnboardingChecklists.orderIndex));

    const nextStep = allSteps.find(
      (s) => s.status === "not_started" || s.status === "in_progress"
    );

    const allDone = allSteps.every(
      (s) => s.status === "completed" || s.status === "skipped"
    );

    if (allDone) {
      const completer = completedBy || updated.completedBy || 'system';
      logger.info("[ClientOnboardingService] All steps completed, triggering lifecycle completion", { orgProfileId, completer });
      try {
        await storage.completeOnboarding(orgProfileId, completer);
        logger.info("[ClientOnboardingService] Lifecycle onboarding completion triggered successfully", { orgProfileId });
      } catch (lcError) {
        logger.error("[ClientOnboardingService] Lifecycle completion failed (non-blocking)", { orgProfileId, error: lcError });
      }
    }

    logger.info("[ClientOnboardingService] Step completed", {
      orgProfileId,
      stepId,
      nextStepId: nextStep?.stepId,
      allDone,
    });

    return { step: updated, nextStep: nextStep?.stepId };
  }

  async skipStep(orgProfileId: string, stepId: string): Promise<void> {
    logger.info("[ClientOnboardingService] Skipping step", { orgProfileId, stepId });

    await db
      .update(clientOnboardingChecklists)
      .set({
        status: "skipped",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(clientOnboardingChecklists.orgProfileId, orgProfileId),
          eq(clientOnboardingChecklists.stepId, stepId)
        )
      );
  }

  async getOnboardingSummary(orgProfileId: string): Promise<{
    totalSteps: number;
    completed: number;
    skipped: number;
    progress: number;
    estimatedTimeRemaining: string;
  }> {
    const steps = await db
      .select()
      .from(clientOnboardingChecklists)
      .where(eq(clientOnboardingChecklists.orgProfileId, orgProfileId));

    const totalSteps = steps.length;
    const completed = steps.filter((s) => s.status === "completed").length;
    const skipped = steps.filter((s) => s.status === "skipped").length;
    const remaining = totalSteps - completed - skipped;
    const progress = totalSteps > 0 ? Math.round(((completed + skipped) / totalSteps) * 100) : 0;

    const estimatedMinutes = remaining * TIME_PER_STEP_MINUTES;
    const estimatedTimeRemaining =
      estimatedMinutes === 0
        ? "Complete"
        : estimatedMinutes < 60
        ? `${estimatedMinutes} minutes`
        : `${Math.round(estimatedMinutes / 60)} hour(s)`;

    return { totalSteps, completed, skipped, progress, estimatedTimeRemaining };
  }
}

export const clientOnboardingChecklistService = new ClientOnboardingService();
