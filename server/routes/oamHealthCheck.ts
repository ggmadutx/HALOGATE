import type { Express, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

export function registerOamHealthCheckRoutes(app: Express): void {
  app.get(
    "/api/oam/registry",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { oamSubmissionService } = await import("../services/oamSubmissionService");
      const registry = await oamSubmissionService.getOamRegistry();
      res.json(registry);
    }),
  );

  app.get(
    "/api/oam/registry/:protocol",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { protocolParamSchema } = await import("@shared/oamSchemas");
      const { oamSubmissionService } = await import("../services/oamSubmissionService");
      const parseResult = protocolParamSchema.safeParse(req.params.protocol);
      if (!parseResult.success) {
        res.status(400).json({ error: "Validation failed", details: parseResult.error.format() });
        return;
      }
      const protocol = parseResult.data;
      const oams = oamSubmissionService.getOamsByProtocol(protocol);
      res.json(oams);
    }),
  );

  app.post(
    "/api/oam/validate-file",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { validateFileRequestSchema } = await import("@shared/oamSchemas");
      const { oamSubmissionService } = await import("../services/oamSubmissionService");
      const parseResult = validateFileRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({ error: "Validation failed", details: parseResult.error.format() });
        return;
      }
      const { fileName, oamCode, fileSizeMb } = parseResult.data;

      const formatValidation = oamSubmissionService.validateFileFormat(fileName, oamCode);
      const sizeValidation =
        fileSizeMb !== undefined
          ? oamSubmissionService.validateFileSizeMb(fileSizeMb, oamCode)
          : { valid: true, errors: [] };

      const valid = formatValidation.valid && sizeValidation.valid;
      const errors = [...formatValidation.errors, ...sizeValidation.errors];

      res.json({ valid, errors, formatValidation, sizeValidation });
    }),
  );

  app.get(
    "/api/oam/health",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { oamHealthCheckService } = await import("../services/oamHealthCheckService");
      const lastResults = oamHealthCheckService.getLastResults();
      const scheduleInfo = oamHealthCheckService.getScheduleInfo();
      res.json({ lastResults, scheduleInfo });
    }),
  );

  app.post(
    "/api/oam/health/check",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { healthCheckRequestSchema } = await import("@shared/oamSchemas");
      const { oamHealthCheckService } = await import("../services/oamHealthCheckService");
      const parseResult = healthCheckRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({ error: "Validation failed", details: parseResult.error.format() });
        return;
      }
      const { oamCode, protocol, testEndpointsOnly } = parseResult.data;

      if (oamCode) {
        const result = await oamHealthCheckService.checkSingleOam(oamCode);
        if (!result) {
          res.status(404).json({ error: "OAM not found" });
          return;
        }
        res.json(result);
        return;
      }

      if (protocol) {
        const results = await oamHealthCheckService.checkByProtocol(protocol);
        res.json(results);
        return;
      }

      const results = await oamHealthCheckService.checkAllOams(testEndpointsOnly === true);
      res.json(results);
    }),
  );

  app.get(
    "/api/oam/health/unhealthy",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { oamHealthCheckService } = await import("../services/oamHealthCheckService");
      const unhealthyOams = oamHealthCheckService.getUnhealthyOams();
      res.json(unhealthyOams);
    }),
  );

  app.post(
    "/api/oam/health/schedule",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { healthCheckScheduleSchema } = await import("@shared/oamSchemas");
      const { oamHealthCheckService } = await import("../services/oamHealthCheckService");
      const parseResult = healthCheckScheduleSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({ error: "Validation failed", details: parseResult.error.format() });
        return;
      }
      const { action, intervalMs } = parseResult.data;

      if (action === "stop") {
        oamHealthCheckService.stopScheduledHealthChecks();
        res.json({ success: true, message: "Scheduled health checks stopped" });
        return;
      }

      if (action === "start") {
        const interval = intervalMs && intervalMs > 0 ? intervalMs : 3600000;
        oamHealthCheckService.startScheduledHealthChecks(interval);
        res.json({
          success: true,
          message: `Scheduled health checks started with interval ${interval}ms`,
          scheduleInfo: oamHealthCheckService.getScheduleInfo(),
        });
        return;
      }
    }),
  );
}
