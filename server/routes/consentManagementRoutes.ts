import type { Express, Request, Response } from "express";
import crypto from "crypto";
import { z } from "zod";
import { logger } from "../logger";
import { storage } from "../storage";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../security/inputValidation";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { enforceUsageLimit, METERED_METRICS } from "../middleware/usageLimits";
import {
  insertConsentRecordSchema,
  insertCookieCategorySchema,
  insertDataProcessingAgreementSchema,
} from "@shared/schema";
import type { User } from "@shared/schema";
import { merkleTreeService } from "../services/merkleTreeService";

function paginateArray<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;
  return { paginatedItems: items.slice(start, start + limit), totalCount: items.length };
}

function createPaginatedResponse<T>(items: T[], totalCount: number, page: number, limit: number) {
  return {
    data: items,
    pagination: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) },
  };
}

const cookieScanCreateSchema = z.object({
  domain: z.string().min(1).max(500).optional(),
  url: z.string().max(2000).optional(),
  scanType: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
  results: z.record(z.unknown()).optional(),
});

const consentIntegrationCreateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  type: z.string().max(100).optional(),
  platform: z.string().max(100).optional(),
  status: z.string().max(50).optional(),
  config: z.record(z.unknown()).optional(),
});

const consentActivityCreateSchema = z.object({
  action: z.string().min(1).max(100).optional(),
  type: z.string().max(100).optional(),
  details: z.string().max(5000).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export function registerConsentManagementRoutes(
  app: Express,
  emitPlatformEvent: Function,
  PLATFORM_EVENTS: any,
) {
  app.get(
    "/api/consent-records",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const records = await storage.getConsentRecords();
        if (req.query.page !== undefined) {
          const page = Math.max(1, parseInt(req.query.page as string) || 1);
          const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
          const { paginatedItems, totalCount } = paginateArray(records, page, limit);
          return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
        }
        res.json(records);
      } catch (error) {
        logger.error("Error fetching consent records:", error);
        res.status(500).json({ error: "Failed to fetch consent records" });
      }
    }),
  );

  app.get(
    "/api/consent-records/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const record = await storage.getConsentRecord(req.params.id);
        if (!record) {
          return res.status(404).json({ error: "Consent record not found" });
        }
        const userOrgId = getSecureOrgProfileId(req);
        if (
          (record as any).orgProfileId &&
          userOrgId &&
          (record as any).orgProfileId !== userOrgId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }
        res.json(record);
      } catch (error) {
        logger.error("Error fetching consent record:", error);
        res.status(500).json({ error: "Failed to fetch consent record" });
      }
    }),
  );

  app.post(
    "/api/consent-records",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertConsentRecordSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const record = await storage.createConsentRecord(req.body);
        emitPlatformEvent(PLATFORM_EVENTS.CONSENT_RECORDED, (req as any).orgProfileId, {
          id: record.id,
          userId: record.userId,
          purpose: record.purpose,
          action: "recorded",
        });
        res.status(201).json(record);
      } catch (error) {
        logger.error("Error creating consent record:", error);
        res.status(500).json({ error: "Failed to create consent record" });
      }
    }),
  );

  app.patch(
    "/api/consent-records/:id",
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
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existingRecord = await storage.getConsentRecord(req.params.id);
        const userOrgId = getSecureOrgProfileId(req);
        if (
          existingRecord &&
          (existingRecord as any).orgProfileId &&
          userOrgId &&
          (existingRecord as any).orgProfileId !== userOrgId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }
        const record = await storage.updateConsentRecord(req.params.id, req.body);
        if (!record) {
          return res.status(404).json({ error: "Consent record not found" });
        }
        if (
          req.body.status === "withdrawn" ||
          req.body.status === "revoked" ||
          req.body.consentGiven === false
        ) {
          emitPlatformEvent(PLATFORM_EVENTS.CONSENT_WITHDRAWN, (req as any).orgProfileId, {
            id: record.id,
            userId: record.userId,
            purpose: record.purpose,
            action: "withdrawn",
          });
        }
        res.json(record);
      } catch (error) {
        logger.error("Error updating consent record:", error);
        res.status(500).json({ error: "Failed to update consent record" });
      }
    }),
  );

  app.post(
    "/api/consent-records/:id/anchor",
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
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existingRecord = await storage.getConsentRecord(req.params.id);
        if (!existingRecord) {
          return res.status(404).json({ error: "Consent record not found" });
        }
        const userOrgId = getSecureOrgProfileId(req);
        if (
          (existingRecord as any).orgProfileId &&
          userOrgId &&
          (existingRecord as any).orgProfileId !== userOrgId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }

        // Serialize consent record into a canonical payload for deterministic hashing
        const record = existingRecord as any;
        const canonicalPayload = JSON.stringify({
          id: record.id,
          userId: record.userId,
          purpose: record.purpose,
          consentGiven: record.consentGiven,
          status: record.status,
          orgProfileId: record.orgProfileId,
          anchoredAt: new Date().toISOString(),
        });

        // Generate SHA-256 content hash
        const contentHash = crypto.createHash("sha256").update(canonicalPayload).digest("hex");

        // Build a single-leaf Merkle tree for structural consistency with the anchoring pipeline
        const treeResult = merkleTreeService.buildTree([contentHash]);

        logger.info(
          `[ConsentAnchor] Record ${record.id} anchored — hash=${contentHash.slice(0, 16)}… root=${treeResult.root.slice(0, 16)}…`,
        );

        emitPlatformEvent(PLATFORM_EVENTS.CONSENT_RECORDED, (req as any).orgProfileId, {
          id: record.id,
          action: "anchored",
          hash: contentHash,
          merkleRoot: treeResult.root,
        });

        res.json({
          success: true,
          message: "Consent record cryptographically anchored.",
          hash: contentHash,
          merkleRoot: treeResult.root,
          treeHeight: treeResult.height,
          leafCount: treeResult.leafCount,
          algorithm: "sha256",
        });
      } catch (error) {
        logger.error("Error anchoring consent record:", error);
        res.status(500).json({ error: "Failed to anchor consent record" });
      }
    }),
  );

  app.get(
    "/api/consent-hub/cookie-scans",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = user.orgProfileId || "";
        const scans = await storage.getCookieScans(orgProfileId);
        res.json(scans);
      } catch (error) {
        logger.error("Error fetching cookie scans:", error);
        res.status(500).json({ error: "Failed to fetch cookie scans" });
      }
    }),
  );

  app.post(
    "/api/consent-hub/cookie-scans",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(cookieScanCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const scan = await storage.createCookieScan({
          ...req.body,
          orgProfileId: user.orgProfileId,
        });
        res.json(scan);
      } catch (error) {
        logger.error("Error creating cookie scan:", error);
        res.status(500).json({ error: "Failed to create cookie scan" });
      }
    }),
  );

  app.get(
    "/api/consent-hub/integrations",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = user.orgProfileId || "";
        const integrations = await storage.getConsentIntegrations(orgProfileId);
        res.json(integrations);
      } catch (error) {
        logger.error("Error fetching consent integrations:", error);
        res.status(500).json({ error: "Failed to fetch consent integrations" });
      }
    }),
  );

  app.post(
    "/api/consent-hub/integrations",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(consentIntegrationCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const integration = await storage.createConsentIntegration({
          ...req.body,
          orgProfileId: user.orgProfileId,
        });
        res.json(integration);
      } catch (error) {
        logger.error("Error creating consent integration:", error);
        res.status(500).json({ error: "Failed to create consent integration" });
      }
    }),
  );

  app.get(
    "/api/consent-hub/activity",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = user.orgProfileId || "";
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
        const activity = await storage.getConsentActivityLog(orgProfileId, limit);
        res.json(activity);
      } catch (error) {
        logger.error("Error fetching consent activity:", error);
        res.status(500).json({ error: "Failed to fetch consent activity" });
      }
    }),
  );

  app.post(
    "/api/consent-hub/activity",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(consentActivityCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const activity = await storage.createConsentActivityLog({
          ...req.body,
          orgProfileId: user.orgProfileId,
        });
        res.json(activity);
      } catch (error) {
        logger.error("Error creating consent activity:", error);
        res.status(500).json({ error: "Failed to create consent activity" });
      }
    }),
  );

  app.get(
    "/api/consent-hub/preferences",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = user.orgProfileId || "";
        const preferences = await storage.getConsentPreferences(orgProfileId);
        res.json(preferences);
      } catch (error) {
        logger.error("Error fetching consent preferences:", error);
        res.status(500).json({ error: "Failed to fetch consent preferences" });
      }
    }),
  );

  app.post(
    "/api/consent-hub/seed",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgProfileId = user.orgProfileId || "";
        await storage.seedConsentHubData(orgProfileId);
        res.json({ success: true, message: "Consent hub data seeded successfully" });
      } catch (error) {
        logger.error("Error seeding consent hub data:", error);
        res.status(500).json({ error: "Failed to seed consent hub data" });
      }
    }),
  );

  app.get(
    "/api/cookie-categories",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const categories = await storage.getCookieCategories();
        res.json(categories);
      } catch (error) {
        logger.error("Error fetching cookie categories:", error);
        res.status(500).json({ error: "Failed to fetch cookie categories" });
      }
    }),
  );

  app.post(
    "/api/cookie-categories",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertCookieCategorySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const category = await storage.createCookieCategory(req.body);
        res.status(201).json(category);
      } catch (error) {
        logger.error("Error creating cookie category:", error);
        res.status(500).json({ error: "Failed to create cookie category" });
      }
    }),
  );

  app.patch(
    "/api/cookie-categories/:id",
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
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const category = await storage.updateCookieCategory(req.params.id, req.body);
        if (!category) {
          return res.status(404).json({ error: "Cookie category not found" });
        }
        res.json(category);
      } catch (error) {
        logger.error("Error updating cookie category:", error);
        res.status(500).json({ error: "Failed to update cookie category" });
      }
    }),
  );

  app.delete(
    "/api/cookie-categories/:id",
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
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const deleted = await storage.deleteCookieCategory(req.params.id);
        if (!deleted) {
          return res.status(404).json({ error: "Cookie category not found" });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting cookie category:", error);
        res.status(500).json({ error: "Failed to delete cookie category" });
      }
    }),
  );

  app.get(
    "/api/dpas",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dpas = await storage.getDpas();
        res.json(dpas);
      } catch (error) {
        logger.error("Error fetching DPAs:", error);
        res.status(500).json({ error: "Failed to fetch DPAs" });
      }
    }),
  );

  app.get(
    "/api/dpas/vendor/:vendorId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dpas = await storage.getDpasByVendor(req.params.vendorId);
        res.json(dpas);
      } catch (error) {
        logger.error("Error fetching DPAs by vendor:", error);
        res.status(500).json({ error: "Failed to fetch DPAs" });
      }
    }),
  );

  app.post(
    "/api/dpas",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    enforceUsageLimit(METERED_METRICS.DPAS),
    validateBody(insertDataProcessingAgreementSchema),
    async (req: Request, res: Response) => {
      try {
        const dpa = await storage.createDpa(req.body);
        res.status(201).json(dpa);
      } catch (error) {
        logger.error("Error creating DPA:", error);
        res.status(500).json({ error: "Failed to create DPA" });
      }
    },
  );

  app.patch(
    "/api/dpas/:id",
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
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dpa = await storage.updateDpa(req.params.id, req.body);
        if (!dpa) {
          return res.status(404).json({ error: "DPA not found" });
        }
        res.json(dpa);
      } catch (error) {
        logger.error("Error updating DPA:", error);
        res.status(500).json({ error: "Failed to update DPA" });
      }
    }),
  );
}
