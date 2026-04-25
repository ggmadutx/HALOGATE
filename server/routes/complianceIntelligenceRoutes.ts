/**
 * Compliance Intelligence Routes
 *
 * GET  /api/compliance/benchmark          — org's percentile rank vs industry peers
 * GET  /api/compliance/benchmarks/platform — platform-wide industry benchmarks (admin)
 * GET  /api/compliance/regulatory-changes — regulatory changes relevant to the org
 * GET  /api/compliance/regulatory-changes/upcoming — changes due within N days
 * GET  /api/compliance/regulatory-changes/summary  — dashboard counts by impact level
 * GET  /api/compliance/regulatory-changes/all       — full feed (admin)
 */

import { Router, Request, Response } from "express";
import { benchmarkingService } from "../services/benchmarkingService";
import { regulatoryChangeFeedService } from "../services/regulatoryChangeFeedService";
import { getAnchorWsStats } from "../services/anchorWebSocketServer";
import { requirePlatformRole } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

function getOrgId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || (req as any).orgProfileId || null;
}

// ─── Benchmarking ─────────────────────────────────────────────────────────────

router.get(
  "/benchmark",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) return res.status(400).json({ error: "Organisation profile ID required" });

      const result = await benchmarkingService.getOrgBenchmark(orgId);
      res.json(result);
    } catch (error: any) {
      logger.error("[ComplianceIntel] Benchmark error:", error.message);
      res.status(500).json({ error: "Failed to fetch benchmark data" });
    }
  }),
);

router.get(
  "/benchmarks/platform",
  requirePlatformRole("admin"),
  asyncHandler(async (_req: Request, res: Response) => {
    try {
      const result = await benchmarkingService.getPlatformBenchmarks();
      res.json(result);
    } catch (error: any) {
      logger.error("[ComplianceIntel] Platform benchmark error:", error.message);
      res.status(500).json({ error: "Failed to fetch platform benchmarks" });
    }
  }),
);

// ─── Regulatory change feed ───────────────────────────────────────────────────

router.get(
  "/regulatory-changes",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) return res.status(400).json({ error: "Organisation profile ID required" });

      const changes = await regulatoryChangeFeedService.getChangesForOrg(orgId);
      res.json({ changes, total: changes.length });
    } catch (error: any) {
      logger.error("[ComplianceIntel] Regulatory changes error:", error.message);
      res.status(500).json({ error: "Failed to fetch regulatory changes" });
    }
  }),
);

router.get(
  "/regulatory-changes/upcoming",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) return res.status(400).json({ error: "Organisation profile ID required" });

      const days = parseInt((req.query.days as string) || "180", 10);
      const changes = await regulatoryChangeFeedService.getUpcomingChangesForOrg(orgId, days);
      res.json({ changes, withinDays: days, total: changes.length });
    } catch (error: any) {
      logger.error("[ComplianceIntel] Upcoming changes error:", error.message);
      res.status(500).json({ error: "Failed to fetch upcoming changes" });
    }
  }),
);

router.get(
  "/regulatory-changes/summary",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) return res.status(400).json({ error: "Organisation profile ID required" });

      const summary = await regulatoryChangeFeedService.getChangeSummaryForOrg(orgId);
      res.json(summary);
    } catch (error: any) {
      logger.error("[ComplianceIntel] Change summary error:", error.message);
      res.status(500).json({ error: "Failed to fetch change summary" });
    }
  }),
);

router.get(
  "/regulatory-changes/all",
  requirePlatformRole("admin"),
  (_req: Request, res: Response) => {
    const changes = regulatoryChangeFeedService.getAllChanges();
    res.json({ changes, total: changes.length });
  },
);

// ─── WebSocket anchor stats (admin) ──────────────────────────────────────────

router.get("/ws/anchor-stats", requirePlatformRole("admin"), (_req: Request, res: Response) => {
  res.json(getAnchorWsStats());
});

export default router;
