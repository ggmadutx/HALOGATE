import type { Express, Request, Response } from "express";
import { z } from "zod";
import { logger } from "../logger";
import { clientOnboardingChecklistService } from "../services/clientOnboardingService";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerClientOnboardingRoutes(app: Express): void {
  logger.info("[Routes] Registering Client Onboarding Checklist routes");

  app.get(
    "/api/client-onboarding/checklist",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const checklist = await clientOnboardingChecklistService.getChecklist(orgProfileId);
        res.json(checklist);
      } catch (error) {
        logger.error("[ClientOnboarding] Error getting checklist", { error });
        res.status(500).json({ error: "Failed to get onboarding checklist" });
      }
    }),
  );

  app.post(
    "/api/client-onboarding/initialize",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const steps = await clientOnboardingChecklistService.initializeOnboarding(orgProfileId);
        res.json({ steps });
      } catch (error) {
        logger.error("[ClientOnboarding] Error initializing onboarding", { error });
        res.status(500).json({ error: "Failed to initialize onboarding" });
      }
    }),
  );

  app.post(
    "/api/client-onboarding/steps/:stepId/complete",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const { stepId } = req.params;
        const stepSchema = z.object({
          metadata: z.record(z.unknown()).optional(),
        });
        const parsed = stepSchema.safeParse(req.body || {});
        if (!parsed.success) {
          return res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        }
        const { metadata } = parsed.data;
        const user = req.user as any;
        const result = await clientOnboardingChecklistService.completeStep(
          orgProfileId,
          stepId,
          metadata,
          user?.id,
        );
        res.json(result);
      } catch (error) {
        logger.error("[ClientOnboarding] Error completing step", { error });
        res.status(500).json({ error: "Failed to complete step" });
      }
    }),
  );

  app.post(
    "/api/client-onboarding/steps/:stepId/skip",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const { stepId } = req.params;
        await clientOnboardingChecklistService.skipStep(orgProfileId, stepId);
        res.json({ success: true });
      } catch (error) {
        logger.error("[ClientOnboarding] Error skipping step", { error });
        res.status(500).json({ error: "Failed to skip step" });
      }
    }),
  );

  app.get(
    "/api/client-onboarding/summary",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const summary = await clientOnboardingChecklistService.getOnboardingSummary(orgProfileId);
        res.json(summary);
      } catch (error) {
        logger.error("[ClientOnboarding] Error getting summary", { error });
        res.status(500).json({ error: "Failed to get onboarding summary" });
      }
    }),
  );
}
