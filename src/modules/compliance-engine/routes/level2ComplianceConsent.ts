import type { Express, Response } from "express";
import { z } from "zod";
import { storage } from '../../../../server/storage';
import { isAuthenticated, requireRole, validateBody, type AuthenticatedRequest } from "./shared/middleware";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

async function logAuditEvent(
  req: AuthenticatedRequest,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
) {
  try {
    await storage.createAuditLog({
      userId: req.dbUser.id.toString(),
      action,
      resourceType,
      resourceId: resourceId || undefined,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });
  } catch (e) {
    logger.error("Failed to log audit event", e);
  }
}

export function registerLevel2ComplianceConsentRoutes(app: Express): void {
  // Law Enforcement Requests Routes
  app.get(
    "/api/law-enforcement",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const requests = await storage.getLawEnforcementRequests();
        res.json(requests);
      } catch (error) {
        logger.error("Error fetching law enforcement requests:", error);
        res.status(500).json({ error: "Failed to fetch requests" });
      }
    }),
  );

  app.get(
    "/api/law-enforcement/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { id } = req.params;
        const request = await storage.getLawEnforcementRequest(id);
        if (!request) {
          return res.status(404).json({ error: "Request not found" });
        }
        res.json(request);
      } catch (error) {
        logger.error("Error fetching law enforcement request:", error);
        res.status(500).json({ error: "Failed to fetch request" });
      }
    }),
  );

  const lawEnforcementInputSchema = z.object({
    requestType: z.enum(["subpoena", "court_order", "warrant", "informal_request", "nsl"]),
    agencyName: z.string().min(1, "Agency name is required"),
    agencyCountry: z.string().min(1, "Agency country is required"),
    officerName: z.string().optional(),
    officerBadge: z.string().optional(),
    officerEmail: z.string().email().optional(),
    legalBasis: z.string().min(1, "Legal basis is required"),
    courtOrder: z.boolean().optional(),
    subpoenaNumber: z.string().optional(),
    requestedData: z.string().min(1, "Requested data description is required"),
    affectedUsers: z.string().optional(),
    expiresAt: z.string().optional(),
  });

  app.post(
    "/api/law-enforcement",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(lawEnforcementInputSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const caseNumber = `LE-${Date.now()}-${(await import("crypto")).randomBytes(3).toString("hex").toUpperCase()}`;
        const request = await storage.createLawEnforcementRequest({
          ...req.body,
          caseNumber,
          expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined,
        });

        await storage.createAuditLog({
          userId: req.dbUser.id.toString(),
          action: "LAW_ENFORCEMENT_REQUEST_RECEIVED",
          resourceType: "law_enforcement_request",
          resourceId: request.id,
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
        });

        res.json(request);
      } catch (error) {
        logger.error("Error creating law enforcement request:", error);
        res.status(500).json({ error: "Failed to create request" });
      }
    }),
  );

  const lawEnforcementUpdateSchema = z.object({
    status: z
      .enum(["received", "under_review", "approved", "rejected", "fulfilled", "appealed"])
      .optional(),
    reviewNotes: z.string().optional(),
    responseData: z.string().optional(),
  });

  app.patch(
    "/api/law-enforcement/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(lawEnforcementUpdateSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { id } = req.params;
        const updateData = {
          ...req.body,
          reviewedBy: req.dbUser.id.toString(),
          fulfilledAt: req.body.status === "fulfilled" ? new Date() : undefined,
        };

        const updated = await storage.updateLawEnforcementRequest(id, updateData);
        if (!updated) {
          return res.status(404).json({ error: "Request not found" });
        }

        await storage.createAuditLog({
          userId: req.dbUser.id.toString(),
          action: `LAW_ENFORCEMENT_${req.body.status?.toUpperCase() || "UPDATED"}`,
          resourceType: "law_enforcement_request",
          resourceId: id,
          details: req.body,
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
        });

        res.json(updated);
      } catch (error) {
        logger.error("Error updating law enforcement request:", error);
        res.status(500).json({ error: "Failed to update request" });
      }
    }),
  );

  // Biometric Consent Routes (BIPA)
  app.get(
    "/api/biometric-consents",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const consents = await storage.getBiometricConsents();
        res.json(consents);
      } catch (error) {
        logger.error("Error fetching biometric consents:", error);
        res.status(500).json({ error: "Failed to fetch consents" });
      }
    }),
  );

  const biometricConsentInputSchema = z.object({
    email: z.string().email("Valid email is required"),
    walletAddress: z.string().optional(),
    consentType: z.enum(["facial_geometry", "fingerprint", "iris_scan", "voice_recognition"]),
    vendorName: z.string().optional(),
    purpose: z.string().min(1, "Purpose is required"),
    retentionPeriod: z.string().min(1, "Retention period is required"),
    destructionMethod: z.string().optional(),
    consentGiven: z.boolean(),
  });

  app.post(
    "/api/biometric-consents",
    isAuthenticated,
    validateBody(biometricConsentInputSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const consent = await storage.createBiometricConsent({
          ...req.body,
          userId: req.dbUser.id.toString(),
          consentTimestamp: req.body.consentGiven ? new Date() : undefined,
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
        });
        res.json(consent);
      } catch (error) {
        logger.error("Error creating biometric consent:", error);
        res.status(500).json({ error: "Failed to create consent" });
      }
    }),
  );

  app.post(
    "/api/biometric-consents/withdraw",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const email = req.dbUser.email;
        if (!email) {
          return res.status(400).json({ error: "Email required for withdrawal" });
        }

        const consent = await storage.getBiometricConsentByEmail(email);
        if (!consent) {
          return res.status(404).json({ error: "No consent found" });
        }

        const updated = await storage.updateBiometricConsent(consent.id, {
          consentGiven: false,
          withdrawnAt: new Date(),
        });

        await storage.createAuditLog({
          userId: req.dbUser.id.toString(),
          action: "BIOMETRIC_CONSENT_WITHDRAWN",
          resourceType: "biometric_consent",
          resourceId: consent.id,
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
        });

        res.json(updated);
        const orgProfileId = getSecureOrgProfileId(req);
        emitPlatformEvent(PLATFORM_EVENTS.CONSENT_WITHDRAWN, orgProfileId, {
          id: consent.id,
          purpose: "biometric",
          action: "withdrawn",
        });
      } catch (error) {
        logger.error("Error withdrawing biometric consent:", error);
        res.status(500).json({ error: "Failed to withdraw consent" });
      }
    }),
  );

  // Cookie & Profiling Consent Routes
  app.get(
    "/api/cookie-consents",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const consents = await storage.getCookieConsents();
        res.json(consents);
      } catch (error) {
        logger.error("Error fetching cookie consents:", error);
        res.status(500).json({ error: "Failed to fetch consents" });
      }
    }),
  );

  const cookieConsentInputSchema = z.object({
    sessionId: z.string().optional(),
    essential: z.boolean().default(true),
    analytics: z.boolean().default(false),
    marketing: z.boolean().default(false),
    riskScoring: z.boolean().default(false),
    deviceFingerprinting: z.boolean().default(false),
    crossBorderTransfer: z.boolean().default(false),
  });

  app.post(
    "/api/cookie-consents",
    isAuthenticated,
    validateBody(cookieConsentInputSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const expiresAt = new Date();
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);

        const consent = await storage.createCookieConsent({
          ...req.body,
          userId: req.dbUser.id.toString(),
          sessionId: req.body.sessionId || req.sessionID,
          consentTimestamp: new Date(),
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
          expiresAt,
        });
        res.json(consent);
      } catch (error) {
        logger.error("Error creating cookie consent:", error);
        res.status(500).json({ error: "Failed to create consent" });
      }
    }),
  );

  app.patch(
    "/api/cookie-consents/:id",
    isAuthenticated,
    validateBody(cookieConsentInputSchema.partial()),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { id } = req.params;
        const updated = await storage.updateCookieConsent(id, {
          ...req.body,
          consentTimestamp: new Date(),
        });
        if (!updated) {
          return res.status(404).json({ error: "Consent not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating cookie consent:", error);
        res.status(500).json({ error: "Failed to update consent" });
      }
    }),
  );

  // Klaro Consent SDK Sync Endpoint
  const klaroSyncSchema = z.object({
    sessionId: z.string().optional(),
    consentState: z.object({
      necessary: z.boolean(),
      analytics: z.boolean(),
      marketing: z.boolean(),
      functional: z.boolean(),
    }),
    gpcSignalReceived: z.boolean(),
    gpcHonored: z.boolean(),
    complianceMode: z.enum(["gdpr", "lgpd", "ccpa", "default"]),
    userAgent: z.string(),
    timestamp: z.string(),
  });

  app.post(
    "/api/cookie-consents/klaro-sync",
    isAuthenticated,
    validateBody(klaroSyncSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const {
          sessionId,
          consentState,
          gpcSignalReceived,
          gpcHonored,
          complianceMode,
          userAgent,
        } = req.body;
        const userId = req.dbUser.id.toString();

        const effectiveSessionId = sessionId || req.sessionID;

        // Check if consent record exists for this session
        const existingConsent = await storage.getCookieConsentBySession(effectiveSessionId);

        const expiresAt = new Date();
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);

        const consentData = {
          userId,
          sessionId: effectiveSessionId,
          essential: consentState.necessary,
          analytics: consentState.analytics,
          marketing: consentState.marketing,
          riskScoring: false,
          deviceFingerprinting: false,
          crossBorderTransfer: false,
          consentTimestamp: new Date(),
          ipAddress: req.ip,
          userAgent,
          expiresAt,
        };

        let result;
        if (existingConsent) {
          result = await storage.updateCookieConsent(existingConsent.id, consentData);
          await logAuditEvent(
            req,
            "UPDATE",
            "cookie_consent",
            existingConsent.id,
            `klaro_sync:${complianceMode}:gpc=${gpcHonored}`,
          );
        } else {
          result = await storage.createCookieConsent(consentData);
          await logAuditEvent(
            req,
            "CREATE",
            "cookie_consent",
            result.id,
            `klaro_sync:${complianceMode}:gpc=${gpcHonored}`,
          );
        }

        res.json({
          success: true,
          consentId: result?.id || existingConsent?.id,
          gpcHonored,
          complianceMode,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error syncing Klaro consent:", error);
        res.status(500).json({ error: "Failed to sync consent" });
      }
    }),
  );
}
