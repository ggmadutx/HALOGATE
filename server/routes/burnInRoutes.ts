import { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { db } from "../db";
import { burnInTelemetry, burnInState } from "@shared/schema/enterprise-platform";
import { eq, desc, and } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { analyzeRegulatoryContent } from "../services/agentLLMService";

export function registerBurnInRoutes(app: Express): void {
  logger.info("[Routes] Registering Dark Forge Burn-in routes");

  // GET /api/admin/forge/burn-in-status
  app.get("/api/admin/forge/burn-in-status", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;

    const state = await db.query.burnInState.findFirst({
      where: eq(burnInState.orgProfileId, orgProfileId),
    });

    if (!state) {
      return res.json({ isActive: false, message: "Burn-in not initialized for this tenant." });
    }

    // Get telemetry stats
    const telemetry = await db.select()
      .from(burnInTelemetry)
      .where(eq(burnInTelemetry.orgProfileId, orgProfileId))
      .orderBy(desc(burnInTelemetry.timestamp))
      .limit(50);

    const systemTelemetry = await db.select()
      .from(burnInTelemetry)
      .where(eq(burnInTelemetry.orgProfileId, "system"))
      .orderBy(desc(burnInTelemetry.timestamp))
      .limit(50);

    res.json({
      state,
      tenantTelemetry: telemetry,
      systemTelemetry: systemTelemetry,
      serverTime: new Date().toISOString()
    });
  }));

  // POST /api/admin/forge/burn-in-initiate
  app.post("/api/admin/forge/burn-in-initiate", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const { durationHours } = req.body;

    await burnInTelemetryService.startBurnIn(orgProfileId, durationHours || 48);

    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: 'logic_trace',
      event: 'Burn-in Session Initiated',
      metadata: {
        initiatedBy: user.id || user.claims?.sub,
        durationHours: durationHours || 48,
        mode: "Autonomous Sovereign Affirmation"
      }
    });

    res.json({ success: true, message: "Dark Forge Burn-in initiated successfully." });
  }));

  // POST /api/admin/forge/stress-test/mica
  app.post("/api/admin/forge/stress-test/mica", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;

    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: 'logic_trace',
      event: 'STRESS_TEST: MiCA July Countdown',
      metadata: {
        trigger: "Manual Admin Trigger",
        scenario: "Nigerian Exchange EU Expansion",
        targetDeadline: "2026-07-01",
        logicGate: "MiCA Authorization Article 59"
      }
    });

    // Simulate the reasoning trigger
    const micaPayload = `
      MiCA ARTICLE 59: AUTHORIZATION REQUIREMENTS
      Any crypto-asset service provider intended to provide crypto-asset services shall submit their application for an authorisation to the competent authority of their home Member State.
      DEADLINE: 2026-07-01
      NEW REQUIREMENT: Proof of algorithmic stability for all asset-referenced tokens.
    `.trim();

    // Trigger the autonomous reasoning
    await analyzeRegulatoryContent(micaPayload, "EU MiCA Official Journal (Simulated)", false);
    
    // Also trigger the notification pulse service for the "Nigerian Exchange" scenario
    const { notificationPulseService } = await import("../services/notificationPulseService");
    await notificationPulseService.processEvent({
      orgProfileId,
      title: "MiCA Article 59 Compliance Pulse",
      message: "Algorithmic stability proof required for Nigerian Exchange EU expansion.",
      jurisdictionCode: "EU",
      assetId: "NEX-EU-001",
      metadata: { impactLevel: 0.8, deadlineVelocity: 0.9 }
    });
    
    res.json({ 
      success: true, 
      message: "MiCA Stress Test telemetry pulse recorded. Autonomous reasoning trace intercepted." 
    });
  }));

  // POST /api/admin/forge/pulse/flush
  app.post("/api/admin/forge/pulse/flush", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const { notificationPulseService } = await import("../services/notificationPulseService");
    
    const result = await notificationPulseService.flushPulse(orgProfileId);
    res.json({ success: true, ...result });
  }));

  // POST /api/admin/forge/trap/inject
  app.post("/api/admin/forge/trap/inject", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { hallucinationTrapService } = await import("../services/hallucinationTrapService");
    const injected = await hallucinationTrapService.injectTrap();
    res.json({ success: true, analysisId: injected.id });
  }));

  // POST /api/admin/forge/passport/generate
  app.post("/api/admin/forge/passport/generate", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const { auditorName, scope } = req.body;
    const { auditEnclaveService } = await import("../services/auditEnclaveService");

    const passport = await auditEnclaveService.generatePassport({
      orgProfileId,
      auditorName: auditorName || "External Auditor",
      scope: scope || "General Compliance Audit",
    });

    res.json({ success: true, ...passport });
  }));
}

