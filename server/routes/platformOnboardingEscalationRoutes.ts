import type { Express, Request, Response, RequestHandler } from "express";
import { z } from "zod";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated } from "./shared/middleware";
import { requirePlatformRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../security/inputValidation";
import { clientOnboardingService } from "../client/clientOnboarding";

const onboardingClientSchema = z.object({
  clientName: z.string().min(1).max(255).optional(),
  name: z.string().min(1).max(255).optional(),
  companyName: z.string().max(255).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(50).optional(),
  industry: z.string().max(100).optional(),
  tier: z.string().max(50).optional(),
  notes: z.string().max(5000).optional(),
});

const onboardingTaskUpdateSchema = z.object({
  completed: z.boolean(),
  notes: z.string().max(5000).optional(),
});

const onboardingStatusSchema = z.object({
  status: z.string().min(1, "Status is required").max(50),
});

const postMortemSchema = z.object({
  completionTime: z.number().optional(),
  lessonsLearned: z.string().max(10000).optional(),
  improvementAreas: z.array(z.string().max(500)).optional(),
  clientFeedback: z.string().max(5000).optional(),
  rating: z.number().min(1).max(5).optional(),
});

type Escalation = {
  id: string;
  resellerId: string;
  resellerPartnerCode: string;
  subTenantId: string;
  severity: string;
  status: string;
  internalCaseNumber: string;
  verifiedConnectivity: boolean;
  verifiedBrowser: boolean;
  attemptedReproduction: boolean;
  checkedStatusPage: boolean;
  endpointUrl?: string;
  incidentTimestamp: Date | string;
  errorMessage: string;
  stepsToReproduce: string;
  signedBy: string;
  signedAt: Date | string;
  assignedTo: string | null;
  resolvedBy: string | null;
  resolvedAt: Date | null;
  resolutionNotes: string | null;
  rootCauseAnalysis: string | null;
  slaStartedAt: Date;
  slaBreached: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const demoEscalations: Escalation[] = [
  {
    id: "esc-001",
    resellerId: "partner-acme",
    resellerPartnerCode: "ACME2024",
    subTenantId: "tenant-001",
    severity: "p1_critical",
    status: "investigating",
    internalCaseNumber: "ACME-2025-1547",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/api/compliance/reports",
    incidentTimestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    errorMessage: "500 Internal Server Error - Database connection timeout",
    stepsToReproduce:
      "1. Log into tenant dashboard\n2. Navigate to Compliance Reports\n3. Click 'Generate Annual Report'\n4. Error appears after 30 seconds",
    signedBy: "John Smith, Acme Support Lead",
    signedAt: new Date(Date.now() - 90 * 60 * 1000),
    assignedTo: "platform-ops",
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    rootCauseAnalysis: null,
    slaStartedAt: new Date(Date.now() - 90 * 60 * 1000),
    slaBreached: false,
    createdAt: new Date(Date.now() - 90 * 60 * 1000),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: "esc-002",
    resellerId: "partner-techcorp",
    resellerPartnerCode: "TECH2024",
    subTenantId: "tenant-089",
    severity: "p2_high",
    status: "in_review",
    internalCaseNumber: "TECH-2025-0892",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/api/dsar/export",
    incidentTimestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    errorMessage: "DSAR export fails with 'File too large' error",
    stepsToReproduce:
      "1. Open DSAR request #4521\n2. Click 'Export All Data'\n3. Processing starts but fails after 2 minutes",
    signedBy: "Sarah Lee, TechCorp Tier 1",
    signedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    assignedTo: null,
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    rootCauseAnalysis: null,
    slaStartedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    slaBreached: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
];

const createEscalationSchema = z.object({
  resellerId: z.string().min(1, "Reseller ID is required"),
  resellerPartnerCode: z.string().min(1, "Partner code is required"),
  subTenantId: z.string().min(1, "Sub-tenant ID is required"),
  severity: z.enum(["p1_critical", "p2_high", "p3_medium"], {
    errorMap: () => ({ message: "Invalid severity level" }),
  }),
  internalCaseNumber: z.string().min(1, "Internal case number is required"),
  verifiedConnectivity: z.literal(true, {
    errorMap: () => ({ message: "Must verify connectivity before escalating" }),
  }),
  verifiedBrowser: z.literal(true, {
    errorMap: () => ({ message: "Must verify browser/incognito before escalating" }),
  }),
  attemptedReproduction: z.literal(true, {
    errorMap: () => ({ message: "Must attempt reproduction before escalating" }),
  }),
  checkedStatusPage: z.literal(true, {
    errorMap: () => ({ message: "Must check status page before escalating" }),
  }),
  endpointUrl: z.string().optional(),
  incidentTimestamp: z.string().or(z.date()),
  errorMessage: z.string().min(1, "Error message is required"),
  stepsToReproduce: z.string().min(10, "Steps to reproduce must be detailed (min 10 chars)"),
  signedBy: z.string().min(5, "Sign-off with full name and title is required"),
  signedAt: z.string().or(z.date()),
});

const updateEscalationStatusSchema = z
  .object({
    status: z.enum(["submitted", "in_review", "investigating", "resolved", "rejected", "closed"], {
      errorMap: () => ({ message: "Invalid status value" }),
    }),
    resolutionNotes: z.string().optional(),
    rootCauseAnalysis: z.string().optional(),
  })
  .refine(
    (data) => {
      if ((data.status === "resolved" || data.status === "closed") && !data.resolutionNotes) {
        return false;
      }
      return true;
    },
    { message: "Resolution notes required when closing/resolving an escalation" },
  );

export function registerPlatformOnboardingEscalationRoutes(app: Express) {
  app.get(
    "/api/platform/onboarding/phases",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const phases = clientOnboardingService.getPhases();
        res.json(phases);
      } catch (error) {
        logger.error("Error fetching onboarding phases:", error);
        res.status(500).json({ error: "Failed to fetch onboarding phases" });
      }
    }),
  );

  app.get(
    "/api/platform/onboarding/sla-tiers",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tiers = clientOnboardingService.getSlaTiers();
        res.json(tiers);
      } catch (error) {
        logger.error("Error fetching SLA tiers:", error);
        res.status(500).json({ error: "Failed to fetch SLA tiers" });
      }
    }),
  );

  app.get(
    "/api/platform/onboarding/regions",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const regions = clientOnboardingService.getRegions();
        res.json(regions);
      } catch (error) {
        logger.error("Error fetching regions:", error);
        res.status(500).json({ error: "Failed to fetch regions" });
      }
    }),
  );

  app.get(
    "/api/platform/onboarding/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = clientOnboardingService.getStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching onboarding stats:", error);
        res.status(500).json({ error: "Failed to fetch onboarding stats" });
      }
    }),
  );

  app.get(
    "/api/platform/onboarding/clients",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const onboardings = clientOnboardingService.getAllOnboardings();
        res.json(onboardings);
      } catch (error) {
        logger.error("Error fetching onboardings:", error);
        res.status(500).json({ error: "Failed to fetch onboardings" });
      }
    }),
  );

  app.get(
    "/api/platform/onboarding/clients/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const onboarding = clientOnboardingService.getOnboarding(req.params.id);
        if (!onboarding) {
          return res.status(404).json({ error: "Onboarding not found" });
        }
        res.json(onboarding);
      } catch (error) {
        logger.error("Error fetching onboarding:", error);
        res.status(500).json({ error: "Failed to fetch onboarding" });
      }
    }),
  );

  app.post(
    "/api/platform/onboarding/clients",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(onboardingClientSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const onboarding = clientOnboardingService.createOnboarding({
          ...req.body,
          assignedTo: user?.firstName
            ? `${user.firstName} ${user.lastName || ""}`.trim()
            : "Platform Admin",
        });
        res.status(201).json(onboarding);
      } catch (error) {
        logger.error("Error creating onboarding:", error);
        res.status(500).json({ error: "Failed to create onboarding" });
      }
    }),
  );

  app.patch(
    "/api/platform/onboarding/clients/:id/tasks/:taskId",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(onboardingTaskUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { completed, notes } = req.body;
        const user = req.user as any;
        const completedBy = user?.firstName
          ? `${user.firstName} ${user.lastName || ""}`.trim()
          : "Platform Admin";

        const onboarding = clientOnboardingService.updateTaskStatus(
          req.params.id,
          req.params.taskId,
          completed,
          completedBy,
          notes,
        );

        if (!onboarding) {
          return res.status(404).json({ error: "Onboarding not found" });
        }
        res.json(onboarding);
      } catch (error) {
        logger.error("Error updating task:", error);
        res.status(500).json({ error: "Failed to update task" });
      }
    }),
  );

  app.post(
    "/api/platform/onboarding/clients/:id/tasks/:taskId/automate",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const executedBy = user?.firstName
          ? `${user.firstName} ${user.lastName || ""}`.trim()
          : "Platform Admin";

        const result = clientOnboardingService.runAutomation(
          req.params.id,
          req.params.taskId,
          executedBy,
        );

        if (!result.onboarding) {
          return res.status(404).json({ error: result.output });
        }
        res.json(result);
      } catch (error) {
        logger.error("Error running automation:", error);
        res.status(500).json({ error: "Failed to run automation" });
      }
    }),
  );

  app.patch(
    "/api/platform/onboarding/clients/:id/status",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(onboardingStatusSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { status } = req.body;
        const onboarding = clientOnboardingService.updateOnboardingStatus(req.params.id, status);

        if (!onboarding) {
          return res.status(404).json({ error: "Onboarding not found" });
        }
        res.json(onboarding);
      } catch (error) {
        logger.error("Error updating onboarding status:", error);
        res.status(500).json({ error: "Failed to update onboarding status" });
      }
    }),
  );

  app.post(
    "/api/platform/onboarding/clients/:id/post-mortem",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(postMortemSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const onboarding = clientOnboardingService.completePostMortem(req.params.id, req.body);

        if (!onboarding) {
          return res.status(404).json({ error: "Onboarding not found" });
        }
        res.json(onboarding);
      } catch (error) {
        logger.error("Error completing post-mortem:", error);
        res.status(500).json({ error: "Failed to complete post-mortem" });
      }
    }),
  );

  app.get(
    "/api/platform/onboarding/clients/:id/script",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const script = clientOnboardingService.generateProvisioningScript(req.params.id);
        if (!script) {
          return res.status(404).json({ error: "Onboarding not found" });
        }
        res.setHeader("Content-Type", "text/plain");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="provision_tenant_${req.params.id}.py"`,
        );
        res.send(script);
      } catch (error) {
        logger.error("Error generating script:", error);
        res.status(500).json({ error: "Failed to generate script" });
      }
    }),
  );

  app.get(
    "/api/platform/reseller-escalations",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { status, severity, resellerId } = req.query;
        let filtered = [...demoEscalations];

        if (status) {
          filtered = filtered.filter((e) => e.status === status);
        }
        if (severity) {
          filtered = filtered.filter((e) => e.severity === severity);
        }
        if (resellerId) {
          filtered = filtered.filter((e) => e.resellerId === resellerId);
        }

        res.json(filtered);
      } catch (error) {
        logger.error("Error fetching escalations:", error);
        res.status(500).json({ error: "Failed to fetch escalations" });
      }
    }),
  );

  app.get(
    "/api/platform/reseller-escalations/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          total: 47,
          open: 8,
          resolved: 36,
          rejected: 3,
          avgResolutionTime: "4.2 hours",
          slaCompliance: 94.5,
        });
      } catch (error) {
        logger.error("Error fetching escalation stats:", error);
        res.status(500).json({ error: "Failed to fetch escalation stats" });
      }
    }),
  );

  app.get(
    "/api/platform/reseller-escalations/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const escalation = demoEscalations.find((e) => e.id === req.params.id);
        if (!escalation) {
          return res.status(404).json({ error: "Escalation not found" });
        }
        res.json(escalation);
      } catch (error) {
        logger.error("Error fetching escalation:", error);
        res.status(500).json({ error: "Failed to fetch escalation" });
      }
    }),
  );

  app.post(
    "/api/platform/reseller-escalations",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const validationResult = createEscalationSchema.safeParse(req.body);

        if (!validationResult.success) {
          const errors = validationResult.error.flatten();
          return res.status(400).json({
            error: "Tier 1 verification incomplete or invalid data",
            details: errors.fieldErrors,
          });
        }

        const validated = validationResult.data;

        const newEscalation = {
          id: `esc-${Date.now()}`,
          ...validated,
          status: "submitted",
          assignedTo: null,
          resolvedBy: null,
          resolvedAt: null,
          resolutionNotes: null,
          rootCauseAnalysis: null,
          slaStartedAt: new Date(),
          slaBreached: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        demoEscalations.push(newEscalation);
        res.status(201).json(newEscalation);
      } catch (error) {
        logger.error("Error creating escalation:", error);
        res.status(500).json({ error: "Failed to create escalation" });
      }
    }),
  );

  app.patch(
    "/api/platform/reseller-escalations/:id/status",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const validationResult = updateEscalationStatusSchema.safeParse(req.body);

        if (!validationResult.success) {
          const errors = validationResult.error.flatten();
          return res.status(400).json({
            error: "Invalid status update",
            details: errors.fieldErrors,
            message: errors.formErrors.length > 0 ? errors.formErrors[0] : undefined,
          });
        }

        const { status, resolutionNotes, rootCauseAnalysis } = validationResult.data;
        const escalation = demoEscalations.find((e) => e.id === req.params.id);
        if (!escalation) {
          return res.status(404).json({ error: "Escalation not found" });
        }

        escalation.status = status;
        escalation.updatedAt = new Date();

        if (status === "resolved" || status === "closed") {
          escalation.resolvedAt = new Date();
          escalation.resolvedBy = "Platform Admin";
          if (resolutionNotes) escalation.resolutionNotes = resolutionNotes;
          if (rootCauseAnalysis) escalation.rootCauseAnalysis = rootCauseAnalysis;
        }

        res.json(escalation);
      } catch (error) {
        logger.error("Error updating escalation:", error);
        res.status(500).json({ error: "Failed to update escalation" });
      }
    }),
  );
}
