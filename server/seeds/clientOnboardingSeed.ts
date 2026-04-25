/**
 * Client Onboarding Seed Data
 *
 * Seeds the client_onboarding_checklists table with initial onboarding steps
 * for the default demo organization on startup.
 *
 * Marks the first 3 steps (org_profile, regulatory_scope, compliance_program)
 * as "completed" to show progress, and leaves the remaining 3 as "not_started".
 */

import { db } from "../db";
import { clientOnboardingChecklistService } from "../services/clientOnboardingService";
import { clientOnboardingChecklists } from "@shared/schema-onboarding";
import { orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export async function seedClientOnboardingDataOnStartup(): Promise<void> {
  try {
    // Get the first org (demo org) - use test-demo-org-e2e if it exists, otherwise get the first one
    const demOrg = await db
      .select({ id: orgProfiles.id })
      .from(orgProfiles)
      .where(eq(orgProfiles.id, "test-demo-org-e2e"))
      .limit(1);

    let orgProfileId = demOrg[0]?.id;

    // If test-demo-org-e2e doesn't exist, get any org
    if (!orgProfileId) {
      const anyOrg = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(1);
      orgProfileId = anyOrg[0]?.id;
    }

    if (!orgProfileId) {
      logger.info("[ClientOnboarding Seed] No organizations found, skipping seed");
      return;
    }

    // Check if onboarding already seeded for this org
    const existingSteps = await db
      .select()
      .from(clientOnboardingChecklists)
      .where(eq(clientOnboardingChecklists.orgProfileId, orgProfileId));

    if (existingSteps.length > 0) {
      logger.info("[ClientOnboarding Seed] Onboarding already initialized for org", {
        orgProfileId,
        stepCount: existingSteps.length,
      });
      return;
    }

    // Initialize onboarding
    const steps = await clientOnboardingChecklistService.initializeOnboarding(orgProfileId);
    logger.info("[ClientOnboarding Seed] Onboarding initialized", {
      orgProfileId,
      stepCount: steps.length,
    });

    // Mark the first 3 steps as completed
    const stepsToComplete = ["org_profile", "regulatory_scope", "compliance_program"];
    for (const stepId of stepsToComplete) {
      await clientOnboardingChecklistService.completeStep(orgProfileId, stepId, null, "system");
      logger.info("[ClientOnboarding Seed] Step marked as completed", { orgProfileId, stepId });
    }

    logger.info("[ClientOnboarding Seed] Successfully seeded client onboarding data", {
      orgProfileId,
      completedSteps: stepsToComplete.length,
      totalSteps: steps.length,
    });
  } catch (error) {
    logger.error("[ClientOnboarding Seed] Error seeding client onboarding data", { error });
    throw error;
  }
}
