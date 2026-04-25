import type { Express, Request, Response } from "express";
import { isAuthenticated, requirePlatformRole, auditReadSide } from "./shared/middleware";
import { kmsManagementService } from "../crypto/kmsManagement";
import { awsSecurityService } from "../services/awsSecurityService";
import { awsS3Service } from "../services/awsS3Service";
import { awsSESService } from "../services/awsSESService";
import { logger } from "../logger";
import {
  getSecurityEvents,
  getSecurityAlerts,
  acknowledgeAlert,
  getSecurityStats,
} from "../monitoring/securityMonitoring";
import { asyncHandler } from "../asyncHandler";

export function registerAwsServiceRoutes(app: Express): void {
  // ============= Cloud KMS Management Routes =============

  // Get KMS stats and health overview
  app.get(
    "/api/platform/kms/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = await kmsManagementService.getStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching KMS stats:", error);
        res.status(500).json({ error: "Failed to fetch KMS stats" });
      }
    }),
  );

  // Get KMS health status
  app.get(
    "/api/platform/kms/health",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const health = await kmsManagementService.getHealthStatus();
        res.json(health);
      } catch (error) {
        logger.error("Error fetching KMS health:", error);
        res.status(500).json({ error: "Failed to fetch KMS health" });
      }
    }),
  );

  // Get AWS Secrets Manager health status
  app.get(
    "/api/platform/secrets/health",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { secretsManager } = await import("../services/secretsManager.js");
        const health = await secretsManager.healthCheck();
        res.json(health);
      } catch (error) {
        logger.error("Error fetching secrets health:", error);
        res.status(500).json({ error: "Failed to fetch secrets health" });
      }
    }),
  );

  // Get secrets cache statistics
  app.get(
    "/api/platform/secrets/cache",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { secretsManager } = await import("../services/secretsManager.js");
        const stats = secretsManager.getCacheStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching secrets cache:", error);
        res.status(500).json({ error: "Failed to fetch secrets cache" });
      }
    }),
  );

  // Invalidate secrets cache (force refresh)
  app.post(
    "/api/platform/secrets/cache/invalidate",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { secretsManager } = await import("../services/secretsManager.js");
        const { key } = req.body;
        secretsManager.invalidateCache(key);
        res.json({
          success: true,
          message: key ? `Cache invalidated for ${key}` : "All cache invalidated",
        });
      } catch (error) {
        logger.error("Error invalidating secrets cache:", error);
        res.status(500).json({ error: "Failed to invalidate secrets cache" });
      }
    }),
  );
  // Get all tenant keys

  // ==================== AWS WAF Management ====================

  // Get WAF health status
  app.get(
    "/api/platform/waf/health",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsWafService } = await import("../services/awsWafService.js");
        const health = awsWafService.getHealthStatus();
        res.json(health);
      } catch (error) {
        logger.error("Error fetching WAF health:", error);
        res.status(500).json({ error: "Failed to fetch WAF health" });
      }
    }),
  );

  // List all Web ACLs
  app.get(
    "/api/platform/waf/acls",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsWafService } = await import("../services/awsWafService.js");
        const acls = await awsWafService.listWebACLs();
        res.json(acls);
      } catch (error) {
        logger.error("Error listing Web ACLs:", error);
        res.status(500).json({ error: "Failed to list Web ACLs" });
      }
    }),
  );

  // Create Halogate Web ACL with default rules
  app.post(
    "/api/platform/waf/acls/create-default",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsWafService } = await import("../services/awsWafService.js");
        const config = awsWafService.createHalogateWebACLConfig();
        const result = await awsWafService.createWebACL(config);
        res.json({ success: true, ...result });
      } catch (error) {
        logger.error("Error creating Web ACL:", error);
        res.status(500).json({ error: "Failed to create Web ACL" });
      }
    }),
  );

  // List rule groups
  app.get(
    "/api/platform/waf/rule-groups",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsWafService } = await import("../services/awsWafService.js");
        const groups = await awsWafService.listRuleGroups();
        res.json(groups);
      } catch (error) {
        logger.error("Error listing rule groups:", error);
        res.status(500).json({ error: "Failed to list rule groups" });
      }
    }),
  );

  // ==================== AWS CloudFront Management ====================

  // Get CloudFront health status
  app.get(
    "/api/platform/cloudfront/health",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsCloudFrontService } = await import("../services/awsCloudFrontService.js");
        const health = awsCloudFrontService.getHealthStatus();
        res.json(health);
      } catch (error) {
        logger.error("Error fetching CloudFront health:", error);
        res.status(500).json({ error: "Failed to fetch CloudFront health" });
      }
    }),
  );

  // List CloudFront distributions
  app.get(
    "/api/platform/cloudfront/distributions",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsCloudFrontService } = await import("../services/awsCloudFrontService.js");
        const distributions = await awsCloudFrontService.listDistributions();
        res.json(distributions);
      } catch (error) {
        logger.error("Error listing distributions:", error);
        res.status(500).json({ error: "Failed to list distributions" });
      }
    }),
  );

  // Create CloudFront distribution for Halogate
  app.post(
    "/api/platform/cloudfront/distributions/create",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsCloudFrontService } = await import("../services/awsCloudFrontService.js");
        const { originDomain, webAclArn } = req.body;

        if (!originDomain) {
          return res.status(400).json({ error: "originDomain is required" });
        }

        const config = awsCloudFrontService.createHalogateDistributionConfig(
          originDomain,
          webAclArn,
        );
        const result = await awsCloudFrontService.createDistribution(config);
        res.json({ success: true, ...result });
      } catch (error) {
        logger.error("Error creating distribution:", error);
        res.status(500).json({ error: "Failed to create distribution" });
      }
    }),
  );

  // Create cache invalidation
  app.post(
    "/api/platform/cloudfront/invalidate",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { awsCloudFrontService } = await import("../services/awsCloudFrontService.js");
        const { distributionId, paths } = req.body;

        if (!distributionId || !paths || !Array.isArray(paths)) {
          return res.status(400).json({ error: "distributionId and paths array are required" });
        }

        const result = await awsCloudFrontService.createInvalidation(distributionId, paths);
        res.json({ success: true, ...result });
      } catch (error) {
        logger.error("Error creating invalidation:", error);
        res.status(500).json({ error: "Failed to create invalidation" });
      }
    }),
  );
  app.get(
    "/api/platform/kms/keys",
    isAuthenticated,
    requirePlatformRole(),
    auditReadSide("BYOK_KMS_KEYS"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const keys = await kmsManagementService.getAllTenantKeys();
        res.json(keys);
      } catch (error) {
        logger.error("Error fetching tenant keys:", error);
        res.status(500).json({ error: "Failed to fetch tenant keys" });
      }
    }),
  );

  // Get single tenant key
  app.get(
    "/api/platform/kms/keys/:id",
    isAuthenticated,
    requirePlatformRole(),
    auditReadSide("BYOK_KMS_KEY_DETAIL"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.getTenantKey(req.params.id);
        if (!key) {
          return res.status(404).json({ error: "Key not found" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error fetching tenant key:", error);
        res.status(500).json({ error: "Failed to fetch tenant key" });
      }
    }),
  );

  // Create new tenant key
  app.post(
    "/api/platform/kms/keys",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { tenantId, tenantName, region, slaTier } = req.body;
        const key = await kmsManagementService.createTenantKey({
          tenantId,
          tenantName,
          region,
          slaTier,
          createdBy: "Platform Admin",
        });
        res.status(201).json(key);
      } catch (error) {
        logger.error("Error creating tenant key:", error);
        res.status(500).json({ error: "Failed to create tenant key" });
      }
    }),
  );

  // Enable key rotation
  app.post(
    "/api/platform/kms/keys/:id/rotation/enable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.enableRotation(req.params.id, "Platform Admin");
        if (!key) {
          return res.status(404).json({ error: "Key not found" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error enabling key rotation:", error);
        res.status(500).json({ error: "Failed to enable key rotation" });
      }
    }),
  );

  // Disable key rotation
  app.post(
    "/api/platform/kms/keys/:id/rotation/disable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.disableRotation(req.params.id, "Platform Admin");
        if (!key) {
          return res.status(404).json({ error: "Key not found" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error disabling key rotation:", error);
        res.status(500).json({ error: "Failed to disable key rotation" });
      }
    }),
  );

  // Rotate key now (manual/emergency)
  app.post(
    "/api/platform/kms/keys/:id/rotate",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { reason } = req.body;
        const key = await kmsManagementService.rotateKeyNow(
          req.params.id,
          "Platform Admin",
          reason || "manual",
        );
        if (!key) {
          return res.status(404).json({ error: "Key not found or not enabled" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error rotating key:", error);
        res.status(500).json({ error: "Failed to rotate key" });
      }
    }),
  );

  // Disable key
  app.post(
    "/api/platform/kms/keys/:id/disable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.disableKey(req.params.id, "Platform Admin");
        if (!key) {
          return res.status(404).json({ error: "Key not found" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error disabling key:", error);
        res.status(500).json({ error: "Failed to disable key" });
      }
    }),
  );

  // Enable key
  app.post(
    "/api/platform/kms/keys/:id/enable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.enableKey(req.params.id, "Platform Admin");
        if (!key) {
          return res.status(404).json({ error: "Key not found or cannot be enabled" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error enabling key:", error);
        res.status(500).json({ error: "Failed to enable key" });
      }
    }),
  );

  // Schedule key deletion
  app.post(
    "/api/platform/kms/keys/:id/schedule-deletion",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { gracePeriodDays } = req.body;
        const key = await kmsManagementService.scheduleKeyDeletion(
          req.params.id,
          "Platform Admin",
          gracePeriodDays || 30,
        );
        if (!key) {
          return res.status(404).json({ error: "Key not found or already deleted" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error scheduling key deletion:", error);
        res.status(500).json({ error: "Failed to schedule key deletion" });
      }
    }),
  );

  // Cancel key deletion
  app.post(
    "/api/platform/kms/keys/:id/cancel-deletion",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.cancelKeyDeletion(req.params.id, "Platform Admin");
        if (!key) {
          return res.status(404).json({ error: "Key not found or not pending deletion" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error canceling key deletion:", error);
        res.status(500).json({ error: "Failed to cancel key deletion" });
      }
    }),
  );

  // Delete key permanently (crypto-shredding)
  app.delete(
    "/api/platform/kms/keys/:id",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const key = await kmsManagementService.deleteKeyPermanently(
          req.params.id,
          "Platform Admin",
        );
        if (!key) {
          return res.status(404).json({ error: "Key not found" });
        }
        res.json(key);
      } catch (error) {
        logger.error("Error deleting key:", error);
        res.status(500).json({ error: "Failed to delete key" });
      }
    }),
  );

  // Get KMS audit events
  app.get(
    "/api/platform/kms/audit",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { keyId, tenantId, eventType, status, limit } = req.query;
        const events = kmsManagementService.getAuditEvents({
          keyId: keyId as string,
          tenantId: tenantId as string,
          eventType: eventType as any,
          status: status as "success" | "failure",
          limit: limit ? parseInt(limit as string) : undefined,
        });
        res.json(events);
      } catch (error) {
        logger.error("Error fetching KMS audit events:", error);
        res.status(500).json({ error: "Failed to fetch KMS audit events" });
      }
    }),
  );

  // Get access denied events (security monitoring)
  app.get(
    "/api/platform/kms/audit/access-denied",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { hoursBack } = req.query;
        const events = kmsManagementService.getAccessDeniedEvents(
          hoursBack ? parseInt(hoursBack as string) : 24,
        );
        res.json(events);
      } catch (error) {
        logger.error("Error fetching access denied events:", error);
        res.status(500).json({ error: "Failed to fetch access denied events" });
      }
    }),
  );

  // Get all emergencies
  app.get(
    "/api/platform/kms/emergencies",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const emergencies = kmsManagementService.getAllEmergencies();
        res.json(emergencies);
      } catch (error) {
        logger.error("Error fetching emergencies:", error);
        res.status(500).json({ error: "Failed to fetch emergencies" });
      }
    }),
  );

  // Get open emergencies
  app.get(
    "/api/platform/kms/emergencies/open",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const emergencies = kmsManagementService.getOpenEmergencies();
        res.json(emergencies);
      } catch (error) {
        logger.error("Error fetching open emergencies:", error);
        res.status(500).json({ error: "Failed to fetch open emergencies" });
      }
    }),
  );

  // Create emergency
  app.post(
    "/api/platform/kms/emergencies",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { type, keyId } = req.body;
        const emergency = kmsManagementService.createEmergency({
          type,
          keyId,
          reportedBy: "Platform Admin",
        });
        res.status(201).json(emergency);
      } catch (error) {
        logger.error("Error creating emergency:", error);
        res.status(500).json({ error: "Failed to create emergency" });
      }
    }),
  );

  // Add emergency action
  app.post(
    "/api/platform/kms/emergencies/:id/actions",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { action, result } = req.body;
        const emergency = kmsManagementService.addEmergencyAction(
          req.params.id,
          action,
          "Platform Admin",
          result,
        );
        if (!emergency) {
          return res.status(404).json({ error: "Emergency not found" });
        }
        res.json(emergency);
      } catch (error) {
        logger.error("Error adding emergency action:", error);
        res.status(500).json({ error: "Failed to add emergency action" });
      }
    }),
  );

  // Resolve emergency
  app.post(
    "/api/platform/kms/emergencies/:id/resolve",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { resolution } = req.body;
        const emergency = kmsManagementService.resolveEmergency(
          req.params.id,
          resolution,
          "Platform Admin",
        );
        if (!emergency) {
          return res.status(404).json({ error: "Emergency not found" });
        }
        res.json(emergency);
      } catch (error) {
        logger.error("Error resolving emergency:", error);
        res.status(500).json({ error: "Failed to resolve emergency" });
      }
    }),
  );

  // ============= AWS Security Integration Routes =============

  // Check AWS security service status
  app.get(
    "/api/platform/aws-security/status",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // Try to initialize from env if not already initialized but credentials exist
        if (!awsSecurityService.isInitialized() && awsSecurityService.hasCredentials()) {
          awsSecurityService.initializeFromEnv();
        }

        const initialized = awsSecurityService.isInitialized();
        const config = awsSecurityService.getConfig();
        const hasCredentials = awsSecurityService.hasCredentials();
        const now = new Date().toISOString();

        if (initialized) {
          const health = await awsSecurityService.getHealthStatus();
          const region = config?.region || "us-east-1";

          // Return response with both legacy health field and new interface fields
          res.json({
            initialized: true,
            hasCredentials: true,
            region: region,
            // Legacy health field for backward compatibility
            health: {
              kmsConnected: health.kmsConnected,
              secretsManagerConnected: health.secretsManagerConnected,
            },
            // New fields matching frontend AWSSecurityStatus interface
            kms: {
              connected: health.kmsConnected,
              region: region,
              lastChecked: now,
              keysCount: 0,
            },
            secretsManager: {
              connected: health.secretsManagerConnected,
              region: region,
              lastChecked: now,
              secretsCount: 0,
            },
          });
        } else {
          // Return uninitialized status with all expected fields
          res.json({
            initialized: false,
            hasCredentials,
            region: "not-configured",
            message: hasCredentials
              ? "AWS credentials found. Click Initialize to connect."
              : "AWS Security Service not configured. Set AWS_REGION, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY environment variables.",
            health: {
              kmsConnected: false,
              secretsManagerConnected: false,
            },
            kms: {
              connected: false,
              region: "not-configured",
              lastChecked: now,
              keysCount: 0,
            },
            secretsManager: {
              connected: false,
              region: "not-configured",
              lastChecked: now,
              secretsCount: 0,
            },
          });
        }
      } catch (error) {
        logger.error("Error checking AWS security status:", error);
        res.status(500).json({ error: "Failed to check AWS security status" });
      }
    }),
  );
  // Initialize AWS security service from environment variables only (NEVER from request body)
  app.post(
    "/api/platform/aws-security/initialize",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // Security: Explicitly reject any client-supplied AWS credentials
        if (req.body?.accessKeyId || req.body?.secretAccessKey || req.body?.region) {
          return res.status(400).json({
            error:
              "Security violation: AWS credentials must only be configured via environment variables, not API requests.",
          });
        }

        // Use the secure initializeFromEnv method
        const success = awsSecurityService.initializeFromEnv();

        if (!alert) {
          return res.status(400).json({
            error:
              "AWS credentials not configured. Set AWS_REGION, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY as secrets in your environment.",
          });
        }

        const health = await awsSecurityService.getHealthStatus();
        const config = awsSecurityService.getConfig();
        res.json({
          success: true,
          region: config?.region,
          health,
        });
      } catch (error) {
        logger.error("Error initializing AWS security:", error);
        res.status(500).json({ error: "Failed to initialize AWS security service" });
      }
    }),
  );

  // AWS KMS: List keys
  app.get(
    "/api/platform/aws-security/kms/keys",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    auditReadSide("AWS_KMS_KEYS"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const keys = await awsSecurityService.listKeys();
        res.json(keys);
      } catch (error) {
        logger.error("Error listing KMS keys:", error);
        res.status(500).json({ error: "Failed to list KMS keys" });
      }
    }),
  );

  // AWS KMS: Create key
  app.post(
    "/api/platform/aws-security/kms/keys",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { description, keySpec, keyUsage, tags, tenantId } = req.body;
        const key = await awsSecurityService.createKey({
          description,
          keySpec,
          keyUsage,
          tags,
          tenantId,
        });
        res.status(201).json(key);
      } catch (error) {
        logger.error("Error creating KMS key:", error);
        res.status(500).json({ error: "Failed to create KMS key" });
      }
    }),
  );

  // AWS KMS: Describe key
  app.get(
    "/api/platform/aws-security/kms/keys/:keyId",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    auditReadSide("AWS_KMS_KEY_DETAIL"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const key = await awsSecurityService.describeKey(req.params.keyId);
        res.json(key);
      } catch (error) {
        logger.error("Error describing KMS key:", error);
        res.status(500).json({ error: "Failed to describe KMS key" });
      }
    }),
  );

  // AWS KMS: Enable/Disable key
  app.post(
    "/api/platform/aws-security/kms/keys/:keyId/enable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        await awsSecurityService.enableKey(req.params.keyId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error enabling KMS key:", error);
        res.status(500).json({ error: "Failed to enable KMS key" });
      }
    }),
  );

  app.post(
    "/api/platform/aws-security/kms/keys/:keyId/disable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        await awsSecurityService.disableKey(req.params.keyId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error disabling KMS key:", error);
        res.status(500).json({ error: "Failed to disable KMS key" });
      }
    }),
  );

  // AWS KMS: Key rotation
  app.post(
    "/api/platform/aws-security/kms/keys/:keyId/rotation/enable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        await awsSecurityService.enableKeyRotation(req.params.keyId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error enabling key rotation:", error);
        res.status(500).json({ error: "Failed to enable key rotation" });
      }
    }),
  );

  app.post(
    "/api/platform/aws-security/kms/keys/:keyId/rotation/disable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        await awsSecurityService.disableKeyRotation(req.params.keyId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error disabling key rotation:", error);
        res.status(500).json({ error: "Failed to disable key rotation" });
      }
    }),
  );

  // AWS KMS: Schedule/Cancel deletion
  app.post(
    "/api/platform/aws-security/kms/keys/:keyId/schedule-deletion",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { pendingWindowInDays } = req.body;
        const deletionDate = await awsSecurityService.scheduleKeyDeletion(
          req.params.keyId,
          pendingWindowInDays || 30,
        );
        res.json({ success: true, deletionDate });
      } catch (error) {
        logger.error("Error scheduling key deletion:", error);
        res.status(500).json({ error: "Failed to schedule key deletion" });
      }
    }),
  );

  app.post(
    "/api/platform/aws-security/kms/keys/:keyId/cancel-deletion",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        await awsSecurityService.cancelKeyDeletion(req.params.keyId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error canceling key deletion:", error);
        res.status(500).json({ error: "Failed to cancel key deletion" });
      }
    }),
  );

  // AWS Secrets Manager: List secrets
  app.get(
    "/api/platform/aws-security/secrets",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    auditReadSide("AWS_SECRETS_LIST"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const secrets = await awsSecurityService.listSecrets();
        // Filter out secret values — return only metadata
        const safeSecrets = Array.isArray(secrets)
          ? secrets.map((s: any) => {
              const { secretString, secretBinary, value, SecretString, SecretBinary, ...metadata } =
                s;
              return metadata;
            })
          : secrets;
        res.json(safeSecrets);
      } catch (error) {
        logger.error("Error listing secrets:", error);
        res.status(500).json({ error: "Failed to list secrets" });
      }
    }),
  );

  // AWS Secrets Manager: Create secret
  app.post(
    "/api/platform/aws-security/secrets",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { name, secretString, description, tags, kmsKeyId } = req.body;
        const arn = await awsSecurityService.createSecret({
          name,
          secretString,
          description,
          tags,
          kmsKeyId,
        });
        res.status(201).json({ arn });
      } catch (error) {
        logger.error("Error creating secret:", error);
        res.status(500).json({ error: "Failed to create secret" });
      }
    }),
  );

  // AWS Secrets Manager: Get secret value
  // Returns only metadata — secret string/binary values are never included in the response
  app.get(
    "/api/platform/aws-security/secrets/:secretId/value",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { versionId } = req.query;
        const value = await awsSecurityService.getSecretValue(
          req.params.secretId,
          versionId as string | undefined,
        );
        // Strip actual secret material from the response
        if (value && typeof value === "object") {
          const {
            secretString,
            secretBinary,
            value: val,
            SecretString,
            SecretBinary,
            ...metadata
          } = value as any;
          return res.json({ ...metadata, retrieved: true });
        }
        res.json({ retrieved: true });
      } catch (error) {
        logger.error("Error getting secret value:", error);
        res.status(500).json({ error: "Failed to get secret value" });
      }
    }),
  );

  // AWS Secrets Manager: Update secret value
  app.put(
    "/api/platform/aws-security/secrets/:secretId/value",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { secretString } = req.body;
        const versionId = await awsSecurityService.putSecretValue(
          req.params.secretId,
          secretString,
        );
        res.json({ versionId });
      } catch (error) {
        logger.error("Error updating secret value:", error);
        res.status(500).json({ error: "Failed to update secret value" });
      }
    }),
  );

  // AWS Secrets Manager: Describe secret
  app.get(
    "/api/platform/aws-security/secrets/:secretId",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const secret = await awsSecurityService.describeSecret(req.params.secretId);
        res.json(secret);
      } catch (error) {
        logger.error("Error describing secret:", error);
        res.status(500).json({ error: "Failed to describe secret" });
      }
    }),
  );

  // AWS Secrets Manager: Delete secret
  app.delete(
    "/api/platform/aws-security/secrets/:secretId",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { recoveryWindowInDays, forceDelete } = req.query;
        const deletionDate = await awsSecurityService.deleteSecret(
          req.params.secretId,
          recoveryWindowInDays ? parseInt(recoveryWindowInDays as string) : 30,
          forceDelete === "true",
        );
        res.json({ success: true, deletionDate });
      } catch (error) {
        logger.error("Error deleting secret:", error);
        res.status(500).json({ error: "Failed to delete secret" });
      }
    }),
  );

  // AWS Secrets Manager: Restore secret
  app.post(
    "/api/platform/aws-security/secrets/:secretId/restore",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        await awsSecurityService.restoreSecret(req.params.secretId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error restoring secret:", error);
        res.status(500).json({ error: "Failed to restore secret" });
      }
    }),
  );

  // AWS Secrets Manager: Rotate secret
  app.post(
    "/api/platform/aws-security/secrets/:secretId/rotate",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSecurityService.isInitialized()) {
          return res.status(400).json({ error: "AWS Security Service not initialized" });
        }
        const { rotationLambdaArn } = req.body;
        const versionId = await awsSecurityService.rotateSecret(
          req.params.secretId,
          rotationLambdaArn,
        );
        res.json({ versionId });
      } catch (error) {
        logger.error("Error rotating secret:", error);
        res.status(500).json({ error: "Failed to rotate secret" });
      }
    }),
  );

  // AWS Security: Get audit log
  app.get(
    "/api/platform/aws-security/audit-log",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { limit } = req.query;
        const auditLog = awsSecurityService.getAuditLog(limit ? parseInt(limit as string) : 100);
        res.json(auditLog);
      } catch (error) {
        logger.error("Error getting AWS audit log:", error);
        res.status(500).json({ error: "Failed to get AWS audit log" });
      }
    }),
  );

  // ============= AWS S3 Storage Routes =============

  // Get S3 service status
  app.get(
    "/api/platform/aws-s3/status",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = awsS3Service.getStatus();
        res.json(status);
      } catch (error) {
        logger.error("Error getting S3 status:", error);
        res.status(500).json({ error: "Failed to get S3 status" });
      }
    }),
  );

  // List S3 buckets
  app.get(
    "/api/platform/aws-s3/buckets",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsS3Service.isInitialized()) {
          return res.status(400).json({ error: "AWS S3 Service not initialized" });
        }
        const buckets = await awsS3Service.listBuckets();
        res.json(buckets);
      } catch (error) {
        logger.error("Error listing S3 buckets:", error);
        res.status(500).json({ error: "Failed to list S3 buckets" });
      }
    }),
  );

  // Create S3 bucket
  app.post(
    "/api/platform/aws-s3/buckets",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsS3Service.isInitialized()) {
          return res.status(400).json({ error: "AWS S3 Service not initialized" });
        }
        const { bucketName, enableVersioning } = req.body;
        await awsS3Service.createBucket(bucketName, enableVersioning !== false);
        res.status(201).json({ success: true, bucketName });
      } catch (error) {
        logger.error("Error creating S3 bucket:", error);
        res.status(500).json({ error: "Failed to create S3 bucket" });
      }
    }),
  );

  // List objects in S3 bucket
  app.get(
    "/api/platform/aws-s3/objects",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsS3Service.isInitialized()) {
          return res.status(400).json({ error: "AWS S3 Service not initialized" });
        }
        const { bucket, prefix, maxKeys } = req.query;
        const objects = await awsS3Service.listObjects({
          bucket: bucket as string,
          prefix: prefix as string,
          maxKeys: maxKeys ? parseInt(maxKeys as string) : undefined,
        });
        res.json(objects);
      } catch (error) {
        logger.error("Error listing S3 objects:", error);
        res.status(500).json({ error: "Failed to list S3 objects" });
      }
    }),
  );

  // Get bucket statistics
  app.get(
    "/api/platform/aws-s3/stats",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsS3Service.isInitialized()) {
          return res.status(400).json({ error: "AWS S3 Service not initialized" });
        }
        const { bucket } = req.query;
        const stats = await awsS3Service.getBucketStats(bucket as string);
        res.json(stats);
      } catch (error) {
        logger.error("Error getting S3 stats:", error);
        res.status(500).json({ error: "Failed to get S3 stats" });
      }
    }),
  );

  // Get S3 audit log
  app.get(
    "/api/platform/aws-s3/audit-log",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { limit } = req.query;
        const auditLog = awsS3Service.getAuditLog(limit ? parseInt(limit as string) : 100);
        res.json(auditLog);
      } catch (error) {
        logger.error("Error getting S3 audit log:", error);
        res.status(500).json({ error: "Failed to get S3 audit log" });
      }
    }),
  );

  // ============= AWS SES Email Routes =============

  // Get SES service status
  app.get(
    "/api/platform/aws-ses/status",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = awsSESService.getStatus();
        res.json(status);
      } catch (error) {
        logger.error("Error getting SES status:", error);
        res.status(500).json({ error: "Failed to get SES status" });
      }
    }),
  );

  // Get SES account status
  app.get(
    "/api/platform/aws-ses/account",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSESService.isInitialized()) {
          return res.status(400).json({ error: "AWS SES Service not initialized" });
        }
        const accountStatus = await awsSESService.getAccountStatus();
        const sendQuota = await awsSESService.getSendQuota();
        res.json({ ...accountStatus, ...sendQuota });
      } catch (error) {
        logger.error("Error getting SES account status:", error);
        res.status(500).json({ error: "Failed to get SES account status" });
      }
    }),
  );

  // List email identities
  app.get(
    "/api/platform/aws-ses/identities",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSESService.isInitialized()) {
          return res.status(400).json({ error: "AWS SES Service not initialized" });
        }
        const identities = await awsSESService.listEmailIdentities();
        res.json(identities);
      } catch (error) {
        logger.error("Error listing SES identities:", error);
        res.status(500).json({ error: "Failed to list SES identities" });
      }
    }),
  );

  // Create email identity
  app.post(
    "/api/platform/aws-ses/identities",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSESService.isInitialized()) {
          return res.status(400).json({ error: "AWS SES Service not initialized" });
        }
        const { identity } = req.body;
        await awsSESService.createEmailIdentity(identity);
        res.status(201).json({ success: true, identity });
      } catch (error) {
        logger.error("Error creating SES identity:", error);
        res.status(500).json({ error: "Failed to create SES identity" });
      }
    }),
  );

  // List email templates
  app.get(
    "/api/platform/aws-ses/templates",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!awsSESService.isInitialized()) {
          return res.status(400).json({ error: "AWS SES Service not initialized" });
        }
        const templates = await awsSESService.listTemplates();
        res.json(templates);
      } catch (error) {
        logger.error("Error listing SES templates:", error);
        res.status(500).json({ error: "Failed to list SES templates" });
      }
    }),
  );

  // Get SES audit log
  app.get(
    "/api/platform/aws-ses/audit-log",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { limit } = req.query;
        const auditLog = awsSESService.getAuditLog(limit ? parseInt(limit as string) : 100);
        res.json(auditLog);
      } catch (error) {
        logger.error("Error getting SES audit log:", error);
        res.status(500).json({ error: "Failed to get SES audit log" });
      }
    }),
  );

  // ============= Security Monitoring Routes =============

  // Get security stats (last 24 hours)
  app.get(
    "/api/platform/security/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = getSecurityStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching security stats:", error);
        res.status(500).json({ error: "Failed to fetch security stats" });
      }
    }),
  );

  // Get security events
  app.get(
    "/api/platform/security/events",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { type, severity, limit } = req.query;
        const events = getSecurityEvents({
          type: type as any,
          severity: severity as any,
          limit: limit ? parseInt(limit as string) : 100,
        });
        res.json(events);
      } catch (error) {
        logger.error("Error fetching security events:", error);
        res.status(500).json({ error: "Failed to fetch security events" });
      }
    }),
  );

  // Get active security alerts
  app.get(
    "/api/platform/security/alerts",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { includeAcknowledged } = req.query;
        const alerts = getSecurityAlerts(includeAcknowledged === "true");
        res.json(alerts);
      } catch (error) {
        logger.error("Error fetching security alerts:", error);
        res.status(500).json({ error: "Failed to fetch security alerts" });
      }
    }),
  );

  // Acknowledge a security alert
  app.post(
    "/api/platform/security/alerts/:alertId/acknowledge",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as Express.User;
        const success = acknowledgeAlert(req.params.alertId, user?.id || "unknown");
        if (!alert) {
          return res.status(404).json({ error: "Alert not found" });
        }
        res.json({ success: true, message: "Alert acknowledged" });
      } catch (error) {
        logger.error("Error acknowledging alert:", error);
        res.status(500).json({ error: "Failed to acknowledge alert" });
      }
    }),
  );
}
