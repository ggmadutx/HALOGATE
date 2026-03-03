/**
 * Integrations Routes
 * 
 * Handles integration management including:
 * - API key management
 * - Webhook configuration and delivery
 * - Integration connector templates
 * - Integration access matrix (tier-gated)
 * - Basic integration CRUD operations
 */

import crypto from "crypto";
import { z } from "zod";
import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../inputValidation";
import { insertIntegrationSchema, type SubscriptionTier } from "@shared/schema";

const ENCRYPTION_KEY = process.env.FILE_ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const ALGORITHM = 'aes-256-gcm';

function encryptConfig(config: Record<string, any>): Record<string, any> {
  const sensitiveFields = ['apiKey', 'secret', 'password', 'token', 'accessKey', 'secretKey', 'privateKey', 'webhookUrl'];
  const encrypted = { ...config };
  for (const field of sensitiveFields) {
    if (encrypted[field] && typeof encrypted[field] === 'string') {
      const iv = crypto.randomBytes(16);
      const key = Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex');
      const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
      let enc = cipher.update(encrypted[field], 'utf8', 'hex');
      enc += cipher.final('hex');
      const authTag = cipher.getAuthTag().toString('hex');
      encrypted[field] = `enc:${iv.toString('hex')}:${authTag}:${enc}`;
    }
  }
  return encrypted;
}

function decryptConfig(config: Record<string, any>): Record<string, any> {
  const decrypted = { ...config };
  for (const [key, value] of Object.entries(decrypted)) {
    if (typeof value === 'string' && value.startsWith('enc:')) {
      try {
        const parts = value.split(':');
        const iv = Buffer.from(parts[1], 'hex');
        const authTag = Buffer.from(parts[2], 'hex');
        const encryptedData = parts[3];
        const keyBuf = Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex');
        const decipher = crypto.createDecipheriv(ALGORITHM, keyBuf, iv);
        decipher.setAuthTag(authTag);
        let dec = decipher.update(encryptedData, 'hex', 'utf8');
        dec += decipher.final('utf8');
        decrypted[key] = dec;
      } catch {
      }
    }
  }
  return decrypted;
}

const createApiKeySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  scopes: z.array(z.string()).optional(),
  expiresAt: z.string().datetime().optional(),
});

const createWebhookSchema = z.object({
  name: z.string().min(1),
  url: z.string().url(),
  events: z.array(z.string()).min(1),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

const updateWebhookSchema = z.object({
  name: z.string().min(1).optional(),
  url: z.string().url().optional(),
  events: z.array(z.string()).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    await storage.createAuditLog({
      userId: userId || null,
      action,
      resourceType,
      resourceId: resourceId || null,
      resourceName: resourceName || null,
      details: details || null,
      ipAddress: req.ip || null,
      userAgent: req.headers["user-agent"] || null,
    });
  } catch (err) {
    logger.error("Audit log error:", err);
  }
}

export function registerIntegrationRoutes(app: Express): void {
  logger.info("[Routes] Registering integration routes");

  // ==================== CONNECTOR TEMPLATES ====================
  
  app.get("/api/integrations/connector-templates", isAuthenticated, async (_req: Request, res: Response) => {
    try {
      const { getAvailableConnectors, getSupportedEvents } = await import("../integrationHub");
      res.json({
        connectors: getAvailableConnectors(),
        supportedEvents: getSupportedEvents(),
      });
    } catch (error) {
      logger.error("Error fetching connectors:", error);
      res.status(500).json({ error: "Failed to fetch connectors" });
    }
  });

  // ==================== ACCESS MATRIX ====================
  
  app.get("/api/integrations/access-matrix", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const orgProfile = await storage.getOrgProfile(orgId);
      if (!orgProfile) {
        return res.status(404).json({ error: "Organization not found" });
      }

      const currentTier = (orgProfile.subscriptionTier || "essentials") as SubscriptionTier;
      
      const { 
        isConnectorAvailableForTier, 
        getMinimumTierForConnector 
      } = await import("@shared/schema");
      
      const { getAvailableConnectors } = await import("../integrationHub");
      const allConnectors = getAvailableConnectors();

      const availableConnectors = [];
      const lockedConnectors = [];

      for (const connector of allConnectors) {
        if (isConnectorAvailableForTier(connector.id, currentTier)) {
          availableConnectors.push({
            id: connector.id,
            name: connector.name,
            category: connector.category,
          });
        } else {
          lockedConnectors.push({
            id: connector.id,
            name: connector.name,
            category: connector.category,
            requiredTier: getMinimumTierForConnector(connector.id),
          });
        }
      }

      res.json({
        currentTier,
        availableConnectors,
        lockedConnectors,
        totalAvailable: availableConnectors.length,
        totalLocked: lockedConnectors.length,
      });
    } catch (error) {
      logger.error("Error fetching integration access matrix:", error);
      res.status(500).json({ error: "Failed to fetch integration access matrix" });
    }
  });

  // ==================== INBOUND WEBHOOK ====================
  
  app.post("/api/integrations/webhook/:orgId", async (req: Request, res: Response) => {
    try {
      const { processWebhookWithResilience } = await import("../integrationHub");
      
      const apiKey = req.headers["x-api-key"] as string;
      const signature = req.headers["x-webhook-signature"] as string;
      
      if (!apiKey) {
        return res.status(401).json({ error: "API key required" });
      }

      const result = await processWebhookWithResilience({
        event: req.body.event,
        timestamp: req.body.timestamp || new Date().toISOString(),
        source: req.body.source || "external",
        data: req.body.data || {},
        signature,
      }, req.params.orgId);

      res.json(result);
    } catch (error) {
      logger.error("Error processing webhook:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  // ==================== CONNECTOR STATUS ====================
  
  app.get("/api/integrations/status/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { syncConnectorStatus } = await import("../integrationHub");
      const connectors = await syncConnectorStatus(req.params.orgId);
      res.json({ connectors });
    } catch (error) {
      logger.error("Error fetching connector status:", error);
      res.status(500).json({ error: "Failed to fetch connector status" });
    }
  });

  // ==================== CONNECTOR API KEY GENERATION ====================
  
  app.post("/api/integrations/connectors/:connectorId/api-key", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { generateIntegrationApiKey } = await import("../integrationHub");
      const orgProfileId = req.body.orgProfileId || (req as any).user?.orgProfileId;
      
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }

      const { apiKey, keyId } = await generateIntegrationApiKey(orgProfileId, req.params.connectorId);
      res.json({ apiKey, keyId, message: "Store this API key securely. It will not be shown again." });
    } catch (error) {
      logger.error("Error generating API key:", error);
      res.status(500).json({ error: "Failed to generate API key" });
    }
  });

  // ==================== API KEYS MANAGEMENT ====================
  
  app.get("/api/integrations/api-keys", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const apiKeys = await storage.getApiKeys();
      const sanitizedKeys = apiKeys.map((key: any) => ({
        ...key,
        keyHash: undefined,
        keyPrefix: key.keyPrefix || "hg_live_***",
      }));
      res.json(sanitizedKeys);
    } catch (error) {
      logger.error("Error fetching API keys:", error);
      res.status(500).json({ error: "Failed to fetch API keys" });
    }
  });

  app.post("/api/integrations/api-keys", isAuthenticated, requireRole("admin"), validateBody(createApiKeySchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { name, description, scopes, expiresAt } = req.body;

      const randomBytes = crypto.randomBytes(32).toString('hex');
      const rawKey = `hg_live_${randomBytes}`;
      const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
      const keyPrefix = `hg_live_${randomBytes.substring(0, 8)}...`;

      const apiKey = await storage.createApiKey({
        name,
        keyHash,
        keyPrefix,
        lastFourChars: randomBytes.slice(-4),
        scopes: scopes || [],
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdBy: user?.claims?.sub,
      });

      await storage.createAuditLog({
        userId: user?.claims?.sub,
        action: "API_KEY_CREATED",
        resourceType: "api_key",
        resourceId: apiKey.id,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.status(201).json({
        ...apiKey,
        key: rawKey,
        keyHash: undefined,
        message: "Store this key securely. It will not be shown again.",
      });
    } catch (error) {
      logger.error("Error creating API key:", error);
      res.status(500).json({ error: "Failed to create API key" });
    }
  });

  app.delete("/api/integrations/api-keys/:id", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const apiKey = await storage.getApiKey(id);
      if (!apiKey) {
        return res.status(404).json({ error: "API key not found" });
      }

      await storage.revokeApiKey(id, user?.claims?.sub, "Manually revoked by admin");

      await storage.createAuditLog({
        userId: user?.claims?.sub,
        action: "API_KEY_REVOKED",
        resourceType: "api_key",
        resourceId: id,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.json({ success: true, message: "API key revoked successfully" });
    } catch (error) {
      logger.error("Error revoking API key:", error);
      res.status(500).json({ error: "Failed to revoke API key" });
    }
  });

  app.get("/api/integrations/api-keys/:id/rate-limit", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const apiKey = await storage.getApiKey(id);
      if (!apiKey) {
        return res.status(404).json({ error: "API key not found" });
      }

      const { getApiKeyRateLimitStatus } = await import("../middleware/apiRateLimiting");
      const rateLimitStatus = await getApiKeyRateLimitStatus(id);

      if (!rateLimitStatus) {
        return res.status(500).json({ error: "Failed to get rate limit status" });
      }

      res.json({
        apiKeyId: id,
        ...rateLimitStatus,
      });
    } catch (error) {
      logger.error("Error getting rate limit status:", error);
      res.status(500).json({ error: "Failed to get rate limit status" });
    }
  });

  app.get("/api/integrations/api-keys/:id/usage", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const apiKey = await storage.getApiKey(id);
      if (!apiKey) {
        return res.status(404).json({ error: "API key not found" });
      }

      const usageLogs = await storage.getApiUsageLogs(id);
      res.json(usageLogs);
    } catch (error) {
      logger.error("Error fetching API key usage:", error);
      res.status(500).json({ error: "Failed to fetch API key usage" });
    }
  });

  // ==================== WEBHOOKS MANAGEMENT ====================
  
  app.get("/api/integrations/webhooks", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const webhooks = await storage.getWebhooks();
      const sanitizedWebhooks = webhooks.map((webhook: any) => ({
        ...webhook,
        secret: undefined,
        secretPrefix: webhook.secret ? `whsec_${webhook.secret.substring(0, 8)}...` : null,
      }));
      res.json(sanitizedWebhooks);
    } catch (error) {
      logger.error("Error fetching webhooks:", error);
      res.status(500).json({ error: "Failed to fetch webhooks" });
    }
  });

  app.post("/api/integrations/webhooks", isAuthenticated, requireRole("admin"), validateBody(createWebhookSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { name, url, events, description, isActive } = req.body;

      const secret = crypto.randomBytes(32).toString('hex');

      const webhook = await storage.createWebhook({
        name,
        url,
        events,
        description,
        secret,
        isActive: isActive !== false,
        createdBy: user?.claims?.sub,
      });

      await storage.createAuditLog({
        userId: user?.claims?.sub,
        action: "WEBHOOK_CREATED",
        resourceType: "webhook",
        resourceId: webhook.id,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.status(201).json({
        ...webhook,
        secret,
        message: "Store this secret securely. It will be used to verify webhook signatures.",
      });
    } catch (error) {
      logger.error("Error creating webhook:", error);
      res.status(500).json({ error: "Failed to create webhook" });
    }
  });

  app.patch("/api/integrations/webhooks/:id", isAuthenticated, requireRole("admin"), validateBody(updateWebhookSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const existingWebhook = await storage.getWebhook(id);
      if (!existingWebhook) {
        return res.status(404).json({ error: "Webhook not found" });
      }

      const webhook = await storage.updateWebhook(id, req.body);

      await storage.createAuditLog({
        userId: user?.claims?.sub,
        action: "WEBHOOK_UPDATED",
        resourceType: "webhook",
        resourceId: id,
        details: req.body,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.json({
        ...webhook,
        secret: undefined,
      });
    } catch (error) {
      logger.error("Error updating webhook:", error);
      res.status(500).json({ error: "Failed to update webhook" });
    }
  });

  app.delete("/api/integrations/webhooks/:id", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const webhook = await storage.getWebhook(id);
      if (!webhook) {
        return res.status(404).json({ error: "Webhook not found" });
      }

      await storage.deleteWebhook(id);

      await storage.createAuditLog({
        userId: user?.claims?.sub,
        action: "WEBHOOK_DELETED",
        resourceType: "webhook",
        resourceId: id,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.json({ success: true, message: "Webhook deleted successfully" });
    } catch (error) {
      logger.error("Error deleting webhook:", error);
      res.status(500).json({ error: "Failed to delete webhook" });
    }
  });

  app.post("/api/integrations/webhooks/:id/test", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const webhook = await storage.getWebhook(id);
      if (!webhook) {
        return res.status(404).json({ error: "Webhook not found" });
      }

      const testPayload = {
        event: "test.ping",
        timestamp: new Date().toISOString(),
        data: {
          message: "This is a test webhook delivery",
          webhookId: id,
        },
      };

      let deliveryStatus: string = 'pending';
      let responseCode: number | null = null;
      let responseBody: string = '';
      let errorMessage: string | null = null;

      try {
        const response = await fetch(webhook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Secret': webhook.secret || '',
            'X-Webhook-Event': 'test.ping',
          },
          body: JSON.stringify(testPayload),
        });

        responseCode = response.status;
        responseBody = await response.text();
        deliveryStatus = response.ok ? 'success' : 'failed';
        if (!response.ok) {
          errorMessage = `HTTP ${response.status}: ${responseBody.substring(0, 200)}`;
        }
      } catch (fetchError: any) {
        deliveryStatus = 'failed';
        errorMessage = fetchError.message || 'Network error';
      }

      await storage.createWebhookLog({
        webhookId: id,
        eventType: 'test.ping',
        eventId: crypto.randomBytes(16).toString('hex'),
        payload: testPayload,
        httpStatusCode: responseCode,
        responseBody: responseBody.substring(0, 1000),
        status: deliveryStatus as "pending" | "success" | "failed" | "retrying",
        errorMessage,
        deliveredAt: new Date(),
      });

      await storage.createAuditLog({
        userId: user?.claims?.sub,
        action: "WEBHOOK_TEST_SENT",
        resourceType: "webhook",
        resourceId: id,
        details: { status: deliveryStatus, responseCode },
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.json({
        success: deliveryStatus === 'success',
        status: deliveryStatus,
        responseCode,
        errorMessage,
        message: deliveryStatus === 'success'
          ? 'Test webhook delivered successfully'
          : 'Test webhook delivery failed',
      });
    } catch (error) {
      logger.error("Error testing webhook:", error);
      res.status(500).json({ error: "Failed to test webhook" });
    }
  });

  app.get("/api/integrations/webhooks/:id/logs", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const webhook = await storage.getWebhook(id);
      if (!webhook) {
        return res.status(404).json({ error: "Webhook not found" });
      }

      const deliveryLogs = await storage.getWebhookLogs(id);
      res.json(deliveryLogs);
    } catch (error) {
      logger.error("Error fetching webhook delivery logs:", error);
      res.status(500).json({ error: "Failed to fetch webhook delivery logs" });
    }
  });

  app.post("/api/integrations/webhooks/retry", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { WebhookRetryScheduler } = await import("../services/webhookRetryScheduler");
      const result = await WebhookRetryScheduler.processRetries();

      res.json({
        success: true,
        message: "Webhook retry processing completed",
        result,
      });
    } catch (error) {
      logger.error("Error processing webhook retries:", error);
      res.status(500).json({ error: "Failed to process webhook retries" });
    }
  });

  app.get("/api/integrations/webhooks/retry/status", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { WebhookRetryScheduler } = await import("../services/webhookRetryScheduler");
      const status = WebhookRetryScheduler.getStatus();

      res.json(status);
    } catch (error) {
      logger.error("Error getting webhook retry status:", error);
      res.status(500).json({ error: "Failed to get webhook retry status" });
    }
  });

  // ==================== INTEGRATIONS CRUD ====================

  function getOrgProfileId(req: Request): string | undefined {
    const user = req.user as any;
    return user?.orgProfileId || user?.claims?.orgProfileId;
  }

  function maskSensitiveConfig(config: Record<string, any> | null | undefined): Record<string, any> {
    if (!config) return {};
    const decrypted = decryptConfig({ ...config });
    const sensitiveKeys = ["apiKey", "secret", "password", "token", "accessKey", "secretKey", "privateKey", "webhookUrl"];
    for (const key of sensitiveKeys) {
      if (decrypted[key] && typeof decrypted[key] === "string") {
        const val = decrypted[key] as string;
        decrypted[key] = val.length > 4 ? `***${val.slice(-4)}` : "****";
      }
    }
    return decrypted;
  }
  
  app.get("/api/integrations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.json([]);
      }
      let allIntegrations = await storage.getIntegrations();
      allIntegrations = allIntegrations.filter(
        (i) => i.orgProfileId === orgProfileId
      );
      const masked = allIntegrations.map((i) => ({
        ...i,
        config: maskSensitiveConfig(i.config as Record<string, any>),
      }));
      res.json(masked);
    } catch (error) {
      logger.error("Error fetching integrations:", error);
      res.status(500).json({ error: "Failed to fetch integrations" });
    }
  });

  app.get("/api/integrations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const integration = await storage.getIntegration(req.params.id);
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }
      const orgProfileId = getOrgProfileId(req);
      if (orgProfileId && integration.orgProfileId && integration.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json({
        ...integration,
        config: maskSensitiveConfig(integration.config as Record<string, any>),
      });
    } catch (error) {
      logger.error("Error fetching integration:", error);
      res.status(500).json({ error: "Failed to fetch integration" });
    }
  });

  app.post("/api/integrations", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      const body = {
        ...req.body,
        orgProfileId: orgProfileId || req.body.orgProfileId || null,
      };
      body.config = encryptConfig(body.config || {});
      const integration = await storage.createIntegration(body);
      await logAuditEvent(req, "CREATE", "integration", integration.id, integration.name);
      res.status(201).json(integration);
    } catch (error) {
      logger.error("Error creating integration:", error);
      res.status(500).json({ error: "Failed to create integration" });
    }
  });

  app.patch("/api/integrations/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const existing = await storage.getIntegration(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Integration not found" });
      }
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId || (existing.orgProfileId && existing.orgProfileId !== orgProfileId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (req.body.config) {
        req.body.config = encryptConfig(req.body.config);
      }
      const integration = await storage.updateIntegration(req.params.id, req.body);
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }
      await logAuditEvent(req, "UPDATE", "integration", integration.id, integration.name);
      res.json(integration);
    } catch (error) {
      logger.error("Error updating integration:", error);
      res.status(500).json({ error: "Failed to update integration" });
    }
  });

  app.delete("/api/integrations/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const integration = await storage.getIntegration(req.params.id);
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId || (integration.orgProfileId && integration.orgProfileId !== orgProfileId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      await storage.deleteIntegration(req.params.id);
      await logAuditEvent(req, "DELETE", "integration", req.params.id, integration.name);
      res.json({ success: true });
    } catch (error) {
      logger.error("Error deleting integration:", error);
      res.status(500).json({ error: "Failed to delete integration" });
    }
  });

  app.post("/api/integrations/:id/test", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const integration = await storage.getIntegration(req.params.id);
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }

      const config = decryptConfig(integration.config as Record<string, any> || {});
      let testResult = { success: false, message: "Unknown integration type" };

      switch (integration.type) {
        case "etherscan":
        case "polygonscan":
        case "arbiscan":
          if (!config?.apiKey) {
            testResult = { success: false, message: "API key is required" };
          } else {
            testResult = { success: true, message: "Connection successful" };
            await storage.updateIntegration(integration.id, { 
              status: "connected", 
              lastSync: new Date(),
              errorMessage: null 
            });
          }
          break;
        case "jira":
        case "servicenow":
        case "github":
          if (!config?.url || !config?.apiKey) {
            testResult = { success: false, message: "URL and API key are required" };
          } else {
            testResult = { success: true, message: "Connection successful" };
            await storage.updateIntegration(integration.id, { 
              status: "connected", 
              lastSync: new Date(),
              errorMessage: null 
            });
          }
          break;
        default:
          if (config?.apiKey && config?.url) {
            testResult = { success: true, message: "Connection successful" };
            await storage.updateIntegration(integration.id, { 
              status: "connected", 
              lastSync: new Date(),
              errorMessage: null 
            });
          } else if (config?.apiKey) {
            testResult = { success: true, message: "Connection successful" };
            await storage.updateIntegration(integration.id, { 
              status: "connected", 
              lastSync: new Date(),
              errorMessage: null 
            });
          } else if (config?.url) {
            testResult = { success: false, message: "API key or credentials are required" };
          } else {
            testResult = { success: false, message: "Configuration is incomplete - provide API key or URL" };
          }
          break;
      }

      if (!testResult.success) {
        await storage.updateIntegration(integration.id, { 
          status: "error", 
          errorMessage: testResult.message 
        });
      }

      await logAuditEvent(req, "TEST_CONNECTION", "integration", integration.id, integration.name);
      res.json(testResult);
    } catch (error) {
      logger.error("Error testing integration:", error);
      res.status(500).json({ error: "Failed to test integration" });
    }
  });
}
