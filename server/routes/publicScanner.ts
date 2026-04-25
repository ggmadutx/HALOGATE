/**
 * Public Data Risk Scanner API
 *
 * Unauthenticated endpoint for the free data scanner tool.
 * Used for lead generation and VC proof-of-execution metrics.
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import { scannerMetrics } from "@shared/schema";
import { sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { detectPII, parseCSV, extractDomain } from "../services/piiDetectionService";
import { subscribeToNurture } from "../services/emailNurtureService";
import { logger } from "../lib/logger";
import multer from "multer";
import { asyncHandler } from "../asyncHandler";

const router = Router();

// Configure multer for file uploads (in-memory, max 10MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    // Allow CSV, JSON, and text files
    const allowedTypes = ["text/csv", "application/json", "text/plain", "application/vnd.ms-excel"];
    if (
      allowedTypes.includes(file.mimetype) ||
      file.originalname.endsWith(".csv") ||
      file.originalname.endsWith(".json")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV, JSON, and text files are allowed"));
    }
  },
});

// Rate limiting map (in-memory for simplicity)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 5; // 5 scans per IP per day
const RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000; // 24 hours

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (entry.count >= RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

/**
 * POST /api/public/scan
 * Scan uploaded file or text for PII
 */
router.post(
  "/scan",
  upload.single("file"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.headers["x-forwarded-for"]?.toString() || "unknown";

      // Check rate limit
      if (!checkRateLimit(clientIp)) {
        return res.status(429).json({
          error: "Rate limit exceeded",
          message: "You've reached the daily scan limit. Sign up for unlimited scans.",
          upgradeUrl: "/pricing",
        });
      }

      let content: string;
      let fileName: string | undefined;
      let fileSize: number = 0;

      // Get content from file upload or text body
      if (req.file) {
        content = req.file.buffer.toString("utf-8");
        fileName = req.file.originalname;
        fileSize = req.file.size;
      } else if (req.body.text) {
        content = req.body.text;
        fileSize = Buffer.byteLength(content, "utf-8");
      } else {
        return res.status(400).json({ error: "No file or text provided" });
      }

      // Optional contact email for follow-up
      const contactEmail = req.body.email;

      // Detect PII
      const findings = detectPII(content);

      // Count records (lines for CSV, estimate for text)
      const lines = content.split(/\r?\n/).filter((l) => l.trim());
      const recordsScanned = lines.length;

      // Extract company domain from contact email
      const companyDomain = contactEmail ? extractDomain(contactEmail) : null;

      // Generate scan ID
      const scanId = `SCAN-${nanoid(10).toUpperCase()}`;

      // Only store aggregate metrics - individual scan data is NOT persisted
      // This ensures user privacy (data never stored permanently)
      try {
        const today = new Date().toISOString().split("T")[0];
        await db.execute(sql`
        INSERT INTO scanner_metrics (id, metric_date, total_scans, unique_companies, total_data_scanned, total_pii_found, toxic_data_instances, leads_generated)
        VALUES (gen_random_uuid(), ${today}, 1, ${companyDomain ? 1 : 0}, ${fileSize}, ${findings.total}, ${findings.toxicDataFound ? 1 : 0}, ${contactEmail ? 1 : 0})
        ON CONFLICT (metric_date) DO UPDATE SET
          total_scans = scanner_metrics.total_scans + 1,
          unique_companies = scanner_metrics.unique_companies + ${companyDomain ? 1 : 0},
          total_data_scanned = scanner_metrics.total_data_scanned + ${fileSize},
          total_pii_found = scanner_metrics.total_pii_found + ${findings.total},
          toxic_data_instances = scanner_metrics.toxic_data_instances + ${findings.toxicDataFound ? 1 : 0},
          leads_generated = scanner_metrics.leads_generated + ${contactEmail ? 1 : 0},
          updated_at = NOW()
      `);
      } catch (dbError) {
        // Log but don't fail - metrics are nice-to-have
        logger.warn("[PublicScanner] Failed to store aggregate metrics", { error: dbError });
      }

      // Subscribe to email nurture if contact email provided
      if (contactEmail) {
        try {
          await subscribeToNurture({
            email: contactEmail,
            leadMagnet: "gdpr-checklist", // Default to GDPR checklist for scanner
          });
          logger.info("[PublicScanner] User subscribed to email nurture", { email: contactEmail });
        } catch (nurtureError) {
          logger.warn("[PublicScanner] Failed to subscribe to nurture", {
            error: nurtureError,
            email: contactEmail,
          });
          // Don't fail the scan if nurture subscription fails
        }
      }

      logger.info("[PublicScanner] Scan completed", {
        scanId,
        recordsScanned,
        totalPii: findings.total,
        riskLevel: findings.riskLevel,
        companyDomain,
      });

      // Return results
      res.json({
        scanId,
        success: true,
        summary: {
          recordsScanned,
          fileSize,
          totalPiiFound: findings.total,
          riskScore: findings.riskScore,
          riskLevel: findings.riskLevel,
          toxicDataFound: findings.toxicDataFound,
        },
        findings: {
          emails: findings.emails,
          ssn: findings.ssn,
          creditCards: findings.creditCards,
          phoneNumbers: findings.phoneNumbers,
          addresses: findings.addresses,
          names: findings.names,
          dob: findings.dob,
          ipAddresses: findings.ipAddresses,
          other: findings.other,
        },
        details: findings.details,
        recommendations: getRecommendations(findings),
        cta: {
          message: findings.toxicDataFound
            ? "Critical PII detected. Get automated remediation with Halogate."
            : findings.total > 0
              ? "PII detected in your data. Automate compliance with Halogate."
              : "Your data looks clean. Stay compliant with continuous monitoring.",
          demoUrl: "/request-demo",
          pricingUrl: "/pricing",
        },
      });
    } catch (error) {
      logger.error("[PublicScanner] Scan failed", { error });
      res.status(500).json({ error: "Scan failed. Please try again." });
    }
  }),
);

/**
 * GET /api/public/scan/:scanId
 * Scan results are not stored (privacy by design)
 */
router.get(
  "/scan/:scanId",
  asyncHandler(async (req: Request, res: Response) => {
    // Privacy by design: We don't store individual scan results
    // Only aggregate metrics are tracked
    res.status(410).json({
      error: "Scan results are not stored",
      message:
        "For privacy, scan results are only shown immediately after scanning. Your data is never stored on our servers.",
      action: "Please run a new scan to see results.",
    });
  }),
);

/**
 * GET /api/public/scanner-metrics
 * Get aggregate scanner metrics (for VC dashboard)
 */
router.get(
  "/scanner-metrics",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      // Get all-time totals
      const totals = await db.execute(sql`
      SELECT 
        COALESCE(SUM(total_scans), 0) as total_scans,
        COALESCE(SUM(unique_companies), 0) as unique_companies,
        COALESCE(SUM(total_data_scanned), 0) as total_data_scanned,
        COALESCE(SUM(total_pii_found), 0) as total_pii_found,
        COALESCE(SUM(toxic_data_instances), 0) as toxic_data_instances,
        COALESCE(SUM(leads_generated), 0) as leads_generated,
        COALESCE(SUM(demos_requested), 0) as demos_requested
      FROM scanner_metrics
    `);

      // Get last 30 days trend
      const trend = await db.execute(sql`
      SELECT metric_date, total_scans, total_pii_found
      FROM scanner_metrics
      WHERE metric_date >= CURRENT_DATE - INTERVAL '30 days'
      ORDER BY metric_date ASC
    `);

      const allTime = totals.rows[0] || {};

      res.json({
        allTime: {
          totalScans: Number(allTime.total_scans) || 0,
          uniqueCompanies: Number(allTime.unique_companies) || 0,
          totalDataScanned: formatBytes(Number(allTime.total_data_scanned) || 0),
          totalDataScannedBytes: Number(allTime.total_data_scanned) || 0,
          totalPiiFound: Number(allTime.total_pii_found) || 0,
          toxicDataInstances: Number(allTime.toxic_data_instances) || 0,
          leadsGenerated: Number(allTime.leads_generated) || 0,
          demosRequested: Number(allTime.demos_requested) || 0,
        },
        trend: trend.rows,
        headline: `${Number(allTime.unique_companies) || 0} companies scanned, ${formatNumber(Number(allTime.total_pii_found) || 0)} PII records discovered`,
      });
    } catch (error) {
      logger.error("[PublicScanner] Failed to get metrics", { error });
      res.status(500).json({ error: "Failed to retrieve metrics" });
    }
  }),
);

function getRecommendations(findings: {
  toxicDataFound: boolean;
  ssn: number;
  creditCards: number;
  emails: number;
  riskLevel: string;
}): string[] {
  const recs: string[] = [];

  if (findings.ssn > 0) {
    recs.push(
      "URGENT: Social Security Numbers detected. Implement encryption and access controls immediately.",
    );
  }
  if (findings.creditCards > 0) {
    recs.push(
      "URGENT: Payment card data found. PCI-DSS compliance required. Consider tokenization.",
    );
  }
  if (findings.emails > 100) {
    recs.push("Large email dataset detected. Implement consent management and opt-out mechanisms.");
  }
  if (findings.riskLevel === "critical" || findings.riskLevel === "high") {
    recs.push("High-risk data detected. Conduct a Data Protection Impact Assessment (DPIA).");
  }
  if (findings.toxicDataFound) {
    recs.push(
      "Consider crypto-shredding for irreversible deletion of sensitive data when retention expires.",
    );
  }

  recs.push(
    "Implement data discovery automation to continuously monitor for PII across all systems.",
  );
  recs.push("Create a data inventory to track all personal data processing activities (ROPA).");

  return recs;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

export default router;
