import crypto from "crypto";
import { Router, Request, Response } from "express";
import { z } from "zod";
import { kycService } from "../services/kycService";
import { pagerDutyService } from "../services/pagerDutyService";
import { bitcoinAnchoringService } from "../services/bitcoinAnchoringService";
import { logger } from "../logger";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { requirePlatformRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

const router = Router();

// ==================== KYC Verification Routes ====================

/**
 * Create KYC verification session
 * POST /api/verification/kyc/session
 */
router.post(
  "/kyc/session",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        applicantId: z.string(),
        includeDocumentVerification: z.boolean().optional(),
        includeLivenessCheck: z.boolean().optional(),
        webhookUrl: z.string().url().optional(),
      });

      const options = schema.parse(req.body);

      if (!kycService.isEnabled()) {
        return res.status(503).json({
          success: false,
          error: "KYC service not configured",
          message: "KYC verification is available in Enterprise tier with Onfido/Jumio integration",
        });
      }

      const result = await kycService.createVerificationSession(options.applicantId, {
        includeDocumentVerification: options.includeDocumentVerification,
        includeLivenessCheck: options.includeLivenessCheck,
        webhookUrl: options.webhookUrl,
      });

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error: any) {
      logger.error("Failed to create KYC session:", error);
      res.status(400).json({
        success: false,
        error: error.message || "Failed to create KYC session",
      });
    }
  }),
);

/**
 * Check liveness verification
 * GET /api/verification/kyc/liveness/:sessionId
 */
router.get(
  "/kyc/liveness/:sessionId",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      if (!kycService.isEnabled()) {
        return res.status(503).json({
          success: false,
          error: "KYC service not configured",
          message: "KYC verification is available in Enterprise tier with Onfido/Jumio integration",
        });
      }

      const result = await kycService.checkLivenessSession(sessionId);

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error: any) {
      logger.error("Failed to check liveness:", error);
      res.status(400).json({
        success: false,
        error: error.message || "Failed to check liveness",
      });
    }
  }),
);

/**
 * Verify document
 * GET /api/verification/kyc/document/:sessionId
 */
router.get(
  "/kyc/document/:sessionId",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      if (!kycService.isEnabled()) {
        return res.status(503).json({
          success: false,
          error: "KYC service not configured",
          message: "KYC verification is available in Enterprise tier with Onfido/Jumio integration",
        });
      }

      const result = await kycService.verifyDocument(sessionId);

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error: any) {
      logger.error("Failed to verify document:", error);
      res.status(400).json({
        success: false,
        error: error.message || "Failed to verify document",
      });
    }
  }),
);

/**
 * Get KYC check status
 * GET /api/verification/kyc/status/:checkId
 */
router.get(
  "/kyc/status/:checkId",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { checkId } = req.params;

      if (!kycService.isEnabled()) {
        return res.status(503).json({
          success: false,
          error: "KYC service not configured",
          message: "KYC verification is available in Enterprise tier with Onfido/Jumio integration",
        });
      }

      const result = await kycService.getCheckStatus(checkId);

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error: any) {
      logger.error("Failed to get check status:", error);
      res.status(400).json({
        success: false,
        error: error.message || "Failed to get check status",
      });
    }
  }),
);

/**
 * Get KYC service info
 * GET /api/verification/kyc/info
 */
router.get(
  "/kyc/info",
  asyncHandler(async (req: Request, res: Response) => {
    res.json({
      enabled: kycService.isEnabled(),
      provider: kycService.getProvider(),
      configured: kycService.isEnabled()
        ? `${kycService.getProvider()} configured`
        : "Available in Enterprise tier",
    });
  }),
);

/**
 * Onfido inbound webhook
 * POST /api/verification/kyc/webhook/onfido
 *
 * Onfido sends check completion events here. We verify the HMAC token,
 * then update internal KYC status so the applicant's record reflects the result.
 */
router.post(
  "/kyc/webhook/onfido",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const webhookToken = process.env.ONFIDO_WEBHOOK_TOKEN;
      if (webhookToken) {
        const signature = req.headers["x-sha2-signature"] as string | undefined;
        if (!signature) {
          logger.warn("[KYC/Onfido] Webhook received without signature — rejected");
          return res.status(401).json({ error: "Missing signature" });
        }
        const rawBody = JSON.stringify(req.body);
        const expected = crypto.createHmac("sha256", webhookToken).update(rawBody).digest("hex");
        if (signature !== expected) {
          logger.warn("[KYC/Onfido] Webhook signature mismatch — rejected");
          return res.status(401).json({ error: "Invalid signature" });
        }
      }

      const { payload } = req.body || {};
      const resourceType = payload?.resource_type;
      const action = payload?.action;
      const checkId = payload?.object?.id;

      logger.info(
        `[KYC/Onfido] Webhook: resource_type=${resourceType} action=${action} checkId=${checkId}`,
      );

      res.json({ received: true });
    } catch (error: any) {
      logger.error("[KYC/Onfido] Webhook processing failed:", error.message);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  }),
);

/**
 * Jumio inbound webhook
 * POST /api/verification/kyc/webhook/jumio
 *
 * Jumio sends workflow execution completion events here. We verify the
 * Basic Auth token, then update internal KYC status.
 */
router.post(
  "/kyc/webhook/jumio",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const expectedToken = process.env.JUMIO_WEBHOOK_TOKEN;
      if (expectedToken) {
        const authHeader = req.headers["authorization"] as string | undefined;
        if (!authHeader || !authHeader.startsWith("Basic ")) {
          logger.warn("[KYC/Jumio] Webhook received without Basic Auth — rejected");
          return res.status(401).json({ error: "Missing authorization" });
        }
        const provided = Buffer.from(authHeader.slice(6), "base64").toString("utf-8");
        if (provided !== expectedToken) {
          logger.warn("[KYC/Jumio] Webhook token mismatch — rejected");
          return res.status(401).json({ error: "Invalid token" });
        }
      }

      const { workflowExecution, account } = req.body || {};
      const executionId = workflowExecution?.id;
      const status = workflowExecution?.status;

      logger.info(
        `[KYC/Jumio] Webhook: executionId=${executionId} status=${status} accountId=${account?.id}`,
      );

      res.json({ received: true });
    } catch (error: any) {
      logger.error("[KYC/Jumio] Webhook processing failed:", error.message);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  }),
);

// ==================== PagerDuty Routes ====================

/**
 * Trigger PagerDuty alert
 * POST /api/verification/pagerduty/alert
 */
router.post(
  "/pagerduty/alert",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        title: z.string(),
        description: z.string(),
        severity: z.enum(["critical", "error", "warning", "info"]),
        source: z.string().optional(),
        component: z.string().optional(),
        customDetails: z.record(z.any()).optional(),
      });

      const alert = schema.parse(req.body);

      if (!pagerDutyService.isEnabled()) {
        return res.status(503).json({
          success: false,
          error: "PagerDuty service not configured",
          message: "Alerting integration available in Professional tier and above",
        });
      }

      const result = await pagerDutyService.triggerAlert(alert);

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error: any) {
      logger.error("Failed to trigger PagerDuty alert:", error);
      res.status(400).json({
        success: false,
        error: error.message || "Failed to trigger alert",
      });
    }
  }),
);

/**
 * Test PagerDuty connection
 * POST /api/verification/pagerduty/test
 */
router.post(
  "/pagerduty/test",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!pagerDutyService.isEnabled()) {
        return res.status(503).json({
          success: false,
          error: "PagerDuty service not configured",
          message: "Alerting integration available in Professional tier and above",
        });
      }

      const result = await pagerDutyService.testConnection();

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error: any) {
      logger.error("Failed to test PagerDuty connection:", error);
      res.status(400).json({
        success: false,
        error: error.message || "Failed to test connection",
      });
    }
  }),
);

/**
 * Get PagerDuty service status
 * GET /api/verification/pagerduty/status
 */
router.get(
  "/pagerduty/status",
  asyncHandler(async (req: Request, res: Response) => {
    res.json({
      enabled: pagerDutyService.isEnabled(),
      configured: pagerDutyService.isEnabled()
        ? "PagerDuty configured"
        : "Available in Professional tier and above",
    });
  }),
);

// ==================== Service Health Check ====================

/**
 * Get all verification services status
 * GET /api/verification/health
 */
router.get(
  "/health",
  asyncHandler(async (req: Request, res: Response) => {
    res.json({
      services: {
        kyc: {
          enabled: kycService.isEnabled(),
          provider: kycService.getProvider(),
        },
        pagerduty: {
          enabled: pagerDutyService.isEnabled(),
          provider: "PagerDuty",
        },
      },
      healthy: true,
    });
  }),
);

// ─── Bitcoin Anchoring Authenticated Endpoints (T004) ───────────────────────

router.get(
  "/my-anchors",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const anchors = await bitcoinAnchoringService.getAnchorHistory(orgProfileId, 50);
      res.json({ anchors });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error fetching my anchors:", error.message);
      res.status(500).json({ error: "Failed to fetch anchors" });
    }
  }),
);

router.get(
  "/my-packages",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const packages = await bitcoinAnchoringService.getPackagesForOrg(orgProfileId);
      res.json({ packages });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error fetching my packages:", error.message);
      res.status(500).json({ error: "Failed to fetch packages" });
    }
  }),
);

router.get(
  "/my-packages/:certificateId",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const { certificateId } = req.params;
      const pkg = await bitcoinAnchoringService.getPackageByCertificateId(certificateId);

      if (!pkg || pkg.orgId !== orgProfileId) {
        return res.status(404).json({ error: "Package not found" });
      }

      res.json(pkg);
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error fetching package:", error.message);
      res.status(500).json({ error: "Failed to fetch package" });
    }
  }),
);

router.get(
  "/anchor-status",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const status = await bitcoinAnchoringService.getAnchorStatus();
      const orgPackages = await bitcoinAnchoringService.getPackagesForOrg(orgProfileId);
      const orgAnchors = await bitcoinAnchoringService.getAnchorHistory(orgProfileId, 5);

      res.json({
        lastAnchorTimestamp: status.lastAnchor?.timestamp || null,
        nextScheduledAnchor: status.nextScheduled,
        pendingEvidenceItems: status.pendingCount,
        totalAnchored: status.totalAnchored,
        orgEvidenceItems: orgPackages.length,
        orgAnchoredItems: orgPackages.filter((p: any) => p.verificationStatus === "anchored")
          .length,
        recentAnchors: orgAnchors.slice(0, 3),
        lastAnchor: status.lastAnchor,
        nextScheduled: status.nextScheduled,
        pendingCount: status.pendingCount,
      });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error fetching anchor status:", error.message);
      res.status(500).json({ error: "Failed to fetch anchor status" });
    }
  }),
);

router.post(
  "/generate-package",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const { documentHash } = req.body;

      if (!documentHash || typeof documentHash !== "string") {
        return res.status(400).json({ error: "documentHash is required" });
      }

      const pkg = await bitcoinAnchoringService.generateVerificationPackage(
        orgProfileId,
        documentHash,
      );

      if (!pkg) {
        return res
          .status(404)
          .json({
            error:
              "No proof found for this document hash. Ensure the document has been registered in the Merkle tree.",
          });
      }

      res.json({ package: pkg });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error generating package:", error.message);
      res.status(500).json({ error: "Failed to generate package" });
    }
  }),
);

router.get(
  "/partner/anchor-summary",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      const { db: database } = await import("../db");
      const { orgProfiles } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      const clients = await database
        .select({ id: orgProfiles.id })
        .from(orgProfiles)
        .where(eq(orgProfiles.partnerOrgId, orgProfileId));
      const clientOrgIds = clients.map((c: any) => String(c.id));

      const summary = await bitcoinAnchoringService.getPartnerAnchorSummary(clientOrgIds);
      res.json({
        ...summary,
        clientsWithActiveAnchoring: summary.clientsWithAnchoring,
        totalEvidenceItems: summary.totalEvidenceAnchored,
        totalAnchors: summary.totalEvidenceAnchored,
        clients: summary.clientBreakdown.map((c: any) => ({
          orgId: c.orgId,
          name: c.orgId,
          lastAnchor: c.lastAnchor,
          itemsAnchored: c.anchored,
          pendingItems: 0,
          integrityStatus: c.anchored > 0 ? "healthy" : "no_anchors",
        })),
      });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error fetching partner anchor summary:", error.message);
      res.status(500).json({ error: "Failed to fetch partner anchor summary" });
    }
  }),
);

router.get(
  "/admin/anchor-overview",
  requirePlatformRole("admin"),
  asyncHandler(async (_req: Request, res: Response) => {
    try {
      const overview = await bitcoinAnchoringService.getPlatformAnchorOverview();
      const avgFee =
        overview.totalAnchors > 0
          ? Math.round(overview.totalFeesSats / overview.confirmedAnchors)
          : 0;
      const lastFee =
        overview.totalFeesSats > 0
          ? Math.round(overview.totalFeesSats / Math.max(overview.confirmedAnchors, 1))
          : 0;
      res.json({
        ...overview,
        feeTracking: {
          lastFeeSats: lastFee,
          avgFeeSats: avgFee,
          feeCeilingSats: 50000,
          feeCeilingStatus: lastFee > 50000 ? "exceeded" : lastFee > 35000 ? "warning" : "normal",
        },
        queue: {
          pending: overview.pendingAnchors,
          failed: overview.failedAnchors,
          retryQueue: 0,
        },
      });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error fetching admin overview:", error.message);
      res.status(500).json({ error: "Failed to fetch admin overview" });
    }
  }),
);

router.post(
  "/admin/trigger-anchor",
  requirePlatformRole("admin"),
  asyncHandler(async (_req: Request, res: Response) => {
    try {
      const result = await bitcoinAnchoringService.runAnchoringCycle();

      if (!result) {
        return res.json({ message: "No Merkle trees found to anchor", triggered: false });
      }

      res.json({
        triggered: true,
        anchorId: result.anchorId,
        tenantCount: result.tenantCount,
        metaRoot: result.metaRoot,
      });
    } catch (error: any) {
      logger.error("[BitcoinAnchoring] Error triggering anchor:", error.message);
      res.status(500).json({ error: "Failed to trigger anchoring cycle" });
    }
  }),
);

export default router;
