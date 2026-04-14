import { db } from "../db";
import { eq, and, asc } from "drizzle-orm";
import { logger } from "../logger";
import { storage } from "../storage";
import {
  clientOnboardingChecklists,
  type ClientOnboardingChecklist,
} from "@shared/schema-onboarding";
import { clientInvitations } from "@shared/schema";
import { randomBytes } from "crypto";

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
    stepTitle: "Current Compliance Baseline",
    stepDescription: "Capture your current maturity level, priority areas, and program timeline. This becomes the baseline from which your roadmap is generated.",
    category: "compliance",
    orderIndex: 3,
    automatedAction: "Compliance baseline recorded — roadmap generation queued",
  },
  {
    stepId: "target_state",
    stepTitle: "Compliance Target State",
    stepDescription: "Define certification goals, target maturity, and business driver. Halogate uses this to generate your phased compliance roadmap.",
    category: "compliance",
    orderIndex: 4,
    automatedAction: "Target state recorded — compliance roadmap generated",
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
    if (stepId === "compliance_program" && metadata) {
      try {
        await storage.updateOrgProfile(orgProfileId, {
          currentMaturityLevel: metadata.maturityLevel || undefined,
          priorityAreas: metadata.priorityAreas || undefined,
        });
      } catch (profileError) {
        logger.warn("[ClientOnboardingService] Non-blocking: failed to persist compliance baseline to org profile", { orgProfileId, profileError });
      }
    }

    if (stepId === "target_state" && metadata) {
      try {
        await storage.updateOrgProfile(orgProfileId, {
          targetMaturityLevel: metadata.targetMaturityLevel || undefined,
          certifications: metadata.certificationGoals || undefined,
        });
      } catch (profileError) {
        logger.warn("[ClientOnboardingService] Non-blocking: failed to persist target state to org profile", { orgProfileId, profileError });
      }
    }

    if (stepId === "org_profile" && metadata) {
      try {
        await storage.updateOrgProfile(orgProfileId, {
          companyType: metadata.orgType || undefined,
          hasBlockchainOperations: metadata.handlesBlockchain ?? undefined,
        });
      } catch (profileError) {
        logger.warn("[ClientOnboardingService] Non-blocking: failed to persist org type to org profile", { orgProfileId, profileError });
      }
    }

    if (stepId === "team_setup" && metadata?.members?.length) {
      const invites = metadata.members
        .filter((member: any) => member?.email)
        .map((member: any) => ({
          orgProfileId,
          email: member.email,
          firstName: member.name?.split?.(" ")?.[0] || null,
          lastName: member.name?.split?.(" ")?.slice?.(1)?.join(" ") || null,
          role: member.role,
          token: randomBytes(24).toString("hex"),
          status: "pending_delivery",
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14),
          notes: "Queued during onboarding; pending admin-triggered delivery.",
        }));
      if (invites.length) {
        await db.insert(clientInvitations).values(invites as any);
      }
    }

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
