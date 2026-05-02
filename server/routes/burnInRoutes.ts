import { Router, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { db } from "../db";
import { burnInTelemetry, burnInState } from "@shared/schema/enterprise-platform";
import { eq, desc, and } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { analyzeRegulatoryContent } from "../services/agentLLMService";
import { reserveMonitoringService } from "../services/reserveMonitoringService";
import { sovereignAuditService } from "../services/sovereignAuditService";
import { sovereignReportPdfService } from "../services/sovereignReportPdfService";
import { sovereignAffirmationService } from "../services/sovereignAffirmationService";
import { testnetAnchorService } from "../services/testnetAnchor";
import { micaStressTestService } from "../services/micaStressTestService";

const router = Router();

// GET /api/admin/forge/audit-certificate
router.get(
  "/audit-certificate",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;

    const certificate = await sovereignAuditService.getCertificationRecord(orgProfileId);

    if (req.query.format === "pdf") {
      const pdfBuffer = await sovereignReportPdfService.generateAffirmationCertificate(certificate);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=Sovereign_Affirmation_${orgProfileId}.pdf`,
      );
      return res.send(pdfBuffer);
    }

    res.json(certificate);
  }),
);

// GET /api/admin/forge/burn-in-status
router.get(
  "/burn-in-status",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;

    const [state] = await db
      .select()
      .from(burnInState)
      .where(eq(burnInState.orgProfileId, orgProfileId))
      .limit(1);

    const telemetry = await db
      .select()
      .from(burnInTelemetry)
      .where(eq(burnInTelemetry.orgProfileId, orgProfileId))
      .orderBy(desc(burnInTelemetry.timestamp))
      .limit(50);

    const affirmationStatus = await sovereignAffirmationService.getAffirmationStatus();
    const recentAnchors = await testnetAnchorService.getAllAnchoredEvidenceFromDb();

    res.json({
      state,
      telemetry,
      affirmationStatus,
      finalAnchor: recentAnchors.find(
        (a) =>
          a.dataHash.includes(affirmationStatus.governanceHash) || a.evidenceType === "audit_trail",
      ),
    });
  }),
);

// POST /api/admin/forge/telemetry
router.post(
  "/telemetry",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  asyncHandler(async (req: Request, res: Response) => {
    const { type, payload, severity } = req.body;
    const user = req.user as any;

    const entry = await burnInTelemetryService.logTelemetry(
      user.orgProfileId,
      type,
      payload,
      severity,
    );

    res.json(entry);
  }),
);

// GET /api/admin/forge/agent-analysis
router.get(
  "/agent-analysis",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  asyncHandler(async (req: Request, res: Response) => {
    const { content, agentType } = req.query;

    if (!content) {
      return res.status(400).json({ error: "Content required" });
    }

    const analysis = await analyzeRegulatoryContent(content as string, agentType as string);
    res.json(analysis);
  }),
);

// GET /api/admin/forge/reserve-health
router.get(
  "/reserve-health",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  asyncHandler(async (req: Request, res: Response) => {
    const health = await reserveMonitoringService.getHealthStatus();
    res.json(health);
  }),
);

// POST /api/admin/forge/run-mica-test
router.post(
  "/run-mica-test",
  isAuthenticated,
  requireRole("admin", "halogate_admin"),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const results = await micaStressTestService.runStressTest(user.orgProfileId);
    res.json(results);
  }),
);

export default router;
