/**
 * SSO CONFIGURATION ROUTES
 *
 * Self-service SSO configuration endpoints for administrators.
 * Allows organizations to configure their own SAML identity providers.
 *
 * ENDPOINTS:
 * - GET /api/sso/config - Get SSO configuration for organization
 * - POST /api/sso/config - Create/update SSO configuration
 * - DELETE /api/sso/config - Delete SSO configuration
 * - POST /api/sso/config/metadata - Parse IdP metadata XML
 * - POST /api/sso/config/test - Test SSO configuration
 * - GET /api/sso/config/sp-metadata - Download SP metadata XML
 *
 * RBAC:
 * - Only admin/compliance_officer roles can configure SSO
 * - Requires authenticated user with orgProfileId
 *
 * RELATED SERVICES:
 * - server/auth/samlService.ts - SAML protocol handling
 * - server/auth/ssoRoutes.ts - SSO authentication endpoints
 *
 * See also:
 * - SAML_FEDERATION_GUIDE.md - Setup instructions
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { getSamlService, IdPType } from "../auth/samlService";
import { isAuthenticated } from "../auth/cognitoMiddleware";
import { requireRole } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const requireAdminRole = requireRole("admin", "compliance_officer", "halogate_admin");

const router = Router();
const samlService = getSamlService();

/**
 * Validation schemas
 */
const createSsoConfigSchema = z.object({
  idpType: z.nativeEnum(IdPType),
  idpEntityId: z.string().url("Invalid entity ID URL"),
  idpSsoUrl: z.string().url("Invalid SSO URL"),
  idpCertificate: z.string().min(100, "Certificate is required"),
  idpLogoutUrl: z.string().url().optional(),
  attributeMapping: z
    .object({
      email: z.string().default("email"),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      groups: z.string().optional(),
    })
    .optional(),
  jitProvisioningEnabled: z.boolean().default(true),
  defaultRole: z.string().optional(),
  allowedDomains: z.array(z.string()).optional(),
});

const parseMetadataSchema = z.object({
  metadataXml: z.string().min(100, "Metadata XML is required"),
});

/**
 * GET /api/sso/config
 * Get SSO configuration for current organization
 */
router.get(
  "/config",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({
          error: "Organization ID required",
          message: "User must belong to an organization",
        });
      }

      const connection = await samlService.getConnectionByOrgId(orgProfileId);

      if (!connection) {
        return res.json({
          configured: false,
        });
      }

      // Return configuration without sensitive data
      res.json({
        configured: true,
        enabled: connection.enabled,
        idpType: connection.idpType,
        idpEntityId: connection.idpEntityId,
        idpSsoUrl: connection.idpSsoUrl,
        idpLogoutUrl: connection.idpLogoutUrl,
        spEntityId: connection.spEntityId,
        spAcsUrl: connection.spAcsUrl,
        spMetadataUrl: connection.spMetadataUrl,
        attributeMapping: connection.attributeMapping,
        jitProvisioningEnabled: connection.jitProvisioningEnabled,
        defaultRole: connection.defaultRole,
        allowedDomains: connection.allowedDomains,
        createdAt: connection.createdAt,
        updatedAt: connection.updatedAt,
      });
    } catch (error: any) {
      logger.error("[SSOConfig] Failed to get SSO config", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(500).json({
        error: "Failed to get SSO configuration",
        message: error.message,
      });
    }
  }),
);

/**
 * POST /api/sso/config
 * Create or update SSO configuration
 */
router.post(
  "/config",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({
          error: "Organization ID required",
          message: "User must belong to an organization",
        });
      }

      // Validate request body
      const validation = createSsoConfigSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: validation.error.errors,
        });
      }

      const data = validation.data;

      // Check if connection already exists
      const existingConnection = await samlService.getConnectionByOrgId(orgProfileId);

      let connection;
      if (existingConnection) {
        // Update existing connection
        connection = await samlService.updateConnection(existingConnection.id, {
          ...data,
          orgProfileId,
        });

        logger.info("[SSOConfig] SSO configuration updated", {
          orgProfileId,
          idpType: data.idpType,
          userId: req.user?.id,
        });
      } else {
        // Create new connection
        connection = await samlService.createConnection({
          ...data,
          orgProfileId,
        });

        logger.info("[SSOConfig] SSO configuration created", {
          orgProfileId,
          idpType: data.idpType,
          userId: req.user?.id,
        });
      }

      res.json({
        success: true,
        message: existingConnection ? "SSO configuration updated" : "SSO configuration created",
        configuration: {
          enabled: connection.enabled,
          idpType: connection.idpType,
          spEntityId: connection.spEntityId,
          spAcsUrl: connection.spAcsUrl,
          spMetadataUrl: connection.spMetadataUrl,
        },
      });
    } catch (error: any) {
      logger.error("[SSOConfig] Failed to save SSO config", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(500).json({
        error: "Failed to save SSO configuration",
        message: error.message,
      });
    }
  }),
);

/**
 * DELETE /api/sso/config
 * Delete SSO configuration
 */
router.delete(
  "/config",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({
          error: "Organization ID required",
        });
      }

      const connection = await samlService.getConnectionByOrgId(orgProfileId);

      if (!connection) {
        return res.status(404).json({
          error: "SSO not configured",
          message: "No SSO configuration found for this organization",
        });
      }

      await samlService.deleteConnection(connection.id);

      logger.info("[SSOConfig] SSO configuration deleted", {
        orgProfileId,
        userId: req.user?.id,
      });

      res.json({
        success: true,
        message: "SSO configuration deleted",
      });
    } catch (error: any) {
      logger.error("[SSOConfig] Failed to delete SSO config", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(500).json({
        error: "Failed to delete SSO configuration",
        message: error.message,
      });
    }
  }),
);

/**
 * POST /api/sso/config/metadata
 * Parse IdP metadata XML and extract configuration
 */
router.post(
  "/config/metadata",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const validation = parseMetadataSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: validation.error.errors,
        });
      }

      const { metadataXml } = validation.data;

      // Parse metadata
      const parsed = await samlService.parseIdPMetadata(metadataXml);

      logger.info("[SSOConfig] IdP metadata parsed", {
        entityId: parsed.entityId,
        userId: req.user?.id,
      });

      res.json({
        success: true,
        configuration: {
          idpEntityId: parsed.entityId,
          idpSsoUrl: parsed.ssoUrl,
          idpCertificate: parsed.certificate,
          idpLogoutUrl: parsed.logoutUrl,
        },
      });
    } catch (error: any) {
      logger.error("[SSOConfig] Failed to parse metadata", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(400).json({
        error: "Failed to parse metadata",
        message: error.message,
      });
    }
  }),
);

/**
 * POST /api/sso/config/test
 * Test SSO configuration
 */
router.post(
  "/config/test",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({
          error: "Organization ID required",
        });
      }

      const connection = await samlService.getConnectionByOrgId(orgProfileId);

      if (!connection) {
        return res.status(404).json({
          error: "SSO not configured",
          message: "Please configure SSO before testing",
        });
      }

      // Generate test login URL
      const testUrl = await samlService.generateAuthRequest({
        orgProfileId,
        redirectUrl: `${process.env.FRONTEND_URL}/sso/test-result`,
      });

      logger.info("[SSOConfig] SSO test initiated", {
        orgProfileId,
        userId: req.user?.id,
      });

      res.json({
        success: true,
        testUrl,
        message: "Follow the test URL to verify SSO configuration",
      });
    } catch (error: any) {
      logger.error("[SSOConfig] SSO test failed", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(500).json({
        error: "SSO test failed",
        message: error.message,
      });
    }
  }),
);

/**
 * GET /api/sso/config/sp-metadata
 * Download SP metadata XML for IdP configuration
 */
router.get(
  "/config/sp-metadata",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({
          error: "Organization ID required",
        });
      }

      const connection = await samlService.getConnectionByOrgId(orgProfileId);

      if (!connection) {
        return res.status(404).json({
          error: "SSO not configured",
          message: "Please configure SSO first",
        });
      }

      // Generate SP metadata
      const metadata = samlService.generateSpMetadata(connection);

      // Set filename for download
      const filename = `halogate-sp-metadata-${orgProfileId}.xml`;

      res.header("Content-Type", "application/xml");
      res.header("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(metadata);
    } catch (error: any) {
      logger.error("[SSOConfig] Failed to generate SP metadata", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(500).json({
        error: "Failed to generate SP metadata",
        message: error.message,
      });
    }
  }),
);

/**
 * PUT /api/sso/config/toggle
 * Enable or disable SSO
 */
router.put(
  "/config/toggle",
  isAuthenticated,
  requireAdminRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      const { enabled } = req.body;

      if (!orgProfileId) {
        return res.status(400).json({
          error: "Organization ID required",
        });
      }

      if (typeof enabled !== "boolean") {
        return res.status(400).json({
          error: "Validation failed",
          message: "enabled must be a boolean",
        });
      }

      const connection = await samlService.getConnectionByOrgId(orgProfileId);

      if (!connection) {
        return res.status(404).json({
          error: "SSO not configured",
          message: "Please configure SSO first",
        });
      }

      await samlService.updateConnection(connection.id, { enabled });

      logger.info("[SSOConfig] SSO toggled", {
        orgProfileId,
        enabled,
        userId: req.user?.id,
      });

      res.json({
        success: true,
        enabled,
        message: `SSO ${enabled ? "enabled" : "disabled"}`,
      });
    } catch (error: any) {
      logger.error("[SSOConfig] Failed to toggle SSO", {
        error: error.message,
        userId: req.user?.id,
      });

      res.status(500).json({
        error: "Failed to toggle SSO",
        message: error.message,
      });
    }
  }),
);

export default router;
