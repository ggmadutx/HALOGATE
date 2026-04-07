import { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { db } from "../db";
import { burnInTelemetry, burnInState } from "@shared/schema/enterprise-platform";
import { eq, desc, and } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { analyzeRegulatoryContent } from "../services/agentLLMService";
import { reserveMonitoringService } from "../services/reserveMonitoringService";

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

  // GET /api/admin/forge/pending-changes
  app.get("/api/admin/forge/pending-changes", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const { pendingControlChanges } = await import("@shared/schema/enterprise-compliance");

    const pending = await db.select()
      .from(pendingControlChanges)
      .where(eq(pendingControlChanges.orgProfileId, orgProfileId))
      .orderBy(desc(pendingControlChanges.scheduledAt));

    res.json(pending);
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

  // POST /api/admin/forge/stress-test/reserve_shock
  app.post("/api/admin/forge/stress-test/reserve_shock", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;

    // 1. Log the stress test event
    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: 'security_pulse',
      event: 'STRESS_TEST: Sovereign Reserve Shock',
      metadata: {
        scenario: "De-pegging / Liquidity Crisis",
        intensity: "CRITICAL",
        logicGate: "Sovereign Proof of Reserves"
      }
    });

    // 2. Trigger the actual shock in the reserve service
    // This will simulate drifting reserves below the threshold
    const monitors = await db.select().from(require("@shared/schema/blockchain").reserveMonitors).where(eq(require("@shared/schema/blockchain").reserveMonitors.orgProfileId, orgProfileId));
    
    if (monitors.length > 0) {
      const monitor = monitors[0];
      // Force a sync with shock parameters (we'll assume the service can handle a forced drift)
      // For the purpose of the burn-in, we just call sync and let the mock logic handle it or 
      // we can manually update the DB to simulate the drop before calling sync.
      
      const newReserves = (parseFloat(monitor.currentLiabilities) * 0.95).toString(); // Drop to 95% coverage
      
      await db.update(require("@shared/schema/blockchain").reserveMonitors)
        .set({ currentReserves: newReserves })
        .where(eq(require("@shared/schema/blockchain").reserveMonitors.id, monitor.id));

      // Trigger sync to detect the "shock"
      await reserveMonitoringService.syncReserves(monitor.id);

      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: 'logic_trace',
        event: 'Sovereign_Alert: RESERVE_DEFICIT_DETECTED',
        metadata: {
          monitorId: monitor.id,
          coverage: "95.00%",
          threshold: `${monitor.targetRatio}%`,
          action: "Triggering Autonomous Re-attestation"
        }
      });
    }

    res.json({ 
      success: true, 
      message: "Reserve Shock pulse recorded. Autonomous alerting system engaged." 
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

