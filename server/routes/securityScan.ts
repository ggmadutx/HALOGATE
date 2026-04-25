/**
 * Security Scan API Routes
 *
 * Endpoints for automated security scanning:
 * - POST /api/security/scan - Trigger manual scan
 * - GET /api/security/scans - Get scan history
 * - GET /api/security/schedules - Get scan schedules
 * - POST /api/security/scheduler/check - Check and run due scans
 */

import { Router } from "express";
import { db } from "../db";
import { securityScanResults } from "@shared/schema";
import { logger } from "../logger";
import {
  runAllScans,
  runDependencyScan,
  runHeadersScan,
  getLatestScanResults,
  getScanResultsByType,
  getScanSchedules,
  checkAndRunScheduledScans,
  initializeScanSchedules,
  ScanResult,
} from "../services/securityScanService";
import { asyncHandler } from "../asyncHandler";

const router = Router();

/**
 * Store a scan result in the database for audit trail
 */
async function persistScanResult(
  result: ScanResult,
  triggeredBy: string = "manual",
): Promise<void> {
  await db.insert(securityScanResults).values({
    scanType: result.scanType,
    status: result.status,
    triggeredBy,
    summary: result.summary,
    details: result.details,
    duration: result.duration,
  });
}

/**
 * POST /api/security/scan
 * Trigger a security scan manually
 */
router.post(
  "/scan",
  asyncHandler(async (req, res) => {
    try {
      const { scanType } = req.body;

      let results: ScanResult[];
      if (scanType === "dependency") {
        const result = await runDependencyScan();
        await persistScanResult(result, "manual");
        results = [result];
      } else if (scanType === "headers") {
        const result = await runHeadersScan();
        await persistScanResult(result, "manual");
        results = [result];
      } else {
        // Run all scans (already persists internally)
        results = await runAllScans("manual");
      }

      res.json({
        success: true,
        message: "Security scan completed",
        results,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      logger.error("Security scan error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),
);

/**
 * GET /api/security/scans
 * Get scan history
 */
router.get(
  "/scans",
  asyncHandler(async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const scanType = req.query.type as string;

      let results;
      if (scanType) {
        results = await getScanResultsByType(scanType, limit);
      } else {
        results = await getLatestScanResults(limit);
      }

      res.json({
        success: true,
        results,
        count: results.length,
      });
    } catch (error: any) {
      logger.error("Error fetching scan results:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),
);

/**
 * GET /api/security/schedules
 * Get all scan schedules
 */
router.get(
  "/schedules",
  asyncHandler(async (req, res) => {
    try {
      const schedules = await getScanSchedules();
      res.json({
        success: true,
        schedules,
      });
    } catch (error: any) {
      logger.error("Error fetching schedules:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),
);

/**
 * POST /api/security/scheduler/check
 * Check and run any due scheduled scans
 * This endpoint should be called by a cron job or external scheduler
 */
router.post(
  "/scheduler/check",
  asyncHandler(async (req, res) => {
    try {
      // Initialize schedules if they don't exist
      await initializeScanSchedules();

      // Check and run due scans
      const results = await checkAndRunScheduledScans();

      res.json({
        success: true,
        message: results.length > 0 ? "Scheduled scans completed" : "No scans due",
        scansRun: results.length,
        results,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      logger.error("Scheduler check error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),
);

/**
 * POST /api/security/initialize
 * Initialize scan schedules (run once on startup)
 */
router.post(
  "/initialize",
  asyncHandler(async (req, res) => {
    try {
      await initializeScanSchedules();
      const schedules = await getScanSchedules();

      res.json({
        success: true,
        message: "Scan schedules initialized",
        schedules,
      });
    } catch (error: any) {
      logger.error("Initialize error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),
);

/**
 * GET /api/security/status
 * Get overall security status summary
 */
router.get(
  "/status",
  asyncHandler(async (req, res) => {
    try {
      const latestScans = await getLatestScanResults(10);
      const schedules = await getScanSchedules();

      // Get latest result for each scan type
      const latestByType: Record<string, any> = {};
      for (const scan of latestScans) {
        if (!latestByType[scan.scanType]) {
          latestByType[scan.scanType] = scan;
        }
      }

      // Calculate overall status
      const scanTypes = Object.keys(latestByType);
      const hasFailures = scanTypes.some((t) => latestByType[t].status === "fail");
      const hasWarnings = scanTypes.some((t) => latestByType[t].status === "warning");

      const overallStatus = hasFailures ? "fail" : hasWarnings ? "warning" : "pass";

      res.json({
        success: true,
        overallStatus,
        lastScanAt: latestScans[0]?.createdAt || null,
        scansByType: latestByType,
        schedules,
        nextScheduledScan:
          schedules
            .filter((s) => s.enabled && s.nextRunAt)
            .sort(
              (a, b) => new Date(a.nextRunAt!).getTime() - new Date(b.nextRunAt!).getTime(),
            )[0] || null,
      });
    } catch (error: any) {
      logger.error("Status error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),
);

export default router;
