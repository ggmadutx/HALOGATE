/**
 * DORA Register of Information routes — slice 1.
 *
 * Endpoints:
 *   POST   /api/dora/registers                       — create register
 *   GET    /api/dora/registers                       — list registers
 *   GET    /api/dora/registers/:id                   — get one register + entities
 *   GET    /api/dora/registers/:id/readiness         — readiness summary
 *   POST   /api/dora/registers/:id/entities          — add an RT.01.01 entity
 *   GET    /api/dora/gleif/:lei                      — proxy GLEIF lookup
 */

import type { Express, Request, Response } from "express";
import { z } from "zod";
import { isAuthenticated, requireRole } from "./shared/middleware";
import {
  sendSuccess,
  sendError,
  sendBadRequest,
  sendNotFound,
  sendCreated,
} from "../services/responseHelpers";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import {
  addContractToRegister,
  addEntityToRegister,
  createRegister,
  getRegister,
  getRegisterReadiness,
  listContracts,
  listEntities,
  listRegisters,
} from "../services/doraRoiService";
import { lookupLEI } from "../services/gleifService";

const ALLOWED_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
] as const;

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

const createRegisterSchema = z.object({
  reportingReferenceDate: z.coerce.date(),
  reportingEntityLei: z.string().length(20).optional(),
  notes: z.string().optional(),
});

const addEntitySchema = z.object({
  lei: z.string().length(20),
  entityType: z.enum(["reporting", "parent", "subsidiary", "branch", "other"]),
  entityName: z.string().min(1).optional(),
  country: z.string().length(2).optional(),
  corporateHierarchyCode: z.string().optional(),
  valueOfTotalAssets: z.string().optional(),
});

const addContractSchema = z.object({
  contractReferenceNumber: z.string().min(1).max(100),
  ictProviderLei: z.string().length(20),
  ictProviderName: z.string().min(1).optional(),
  contractType: z.enum(["service", "framework", "subcontract", "other"]),
  functionDescription: z.string().optional(),
  isCriticalOrImportant: z.boolean().optional(),
  effectiveDate: z.coerce.date(),
  terminationDate: z.coerce.date().optional(),
  noticePeriodDays: z.number().int().nonnegative().optional(),
  governingLawCountry: z.string().length(2).optional(),
  annualCost: z.string().optional(),
  status: z.enum(["active", "terminated", "expired", "draft"]).optional(),
});

export function registerDoraRoiRoutes(app: Express): void {
  logger.info("[Routes] Registering DORA Register of Information routes");

  const auth = [isAuthenticated, requireRole(...ALLOWED_ROLES)];

  app.post(
    "/api/dora/registers",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const parsed = createRegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendBadRequest(res, parsed.error.issues[0]?.message ?? "Invalid input");
      }
      try {
        const reg = await createRegister(orgProfileId, parsed.data);
        return sendCreated(res, reg);
      } catch (err: any) {
        const msg = err?.message ?? "";
        if (msg.includes("roi_register_org_date_unique")) {
          return sendBadRequest(
            res,
            "A register already exists for this reporting reference date.",
          );
        }
        logger.error("[doraRoi] createRegister failed:", err);
        return sendError(res, "Failed to create register");
      }
    }),
  );

  app.get(
    "/api/dora/registers",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const rows = await listRegisters(orgProfileId);
      return sendSuccess(res, rows);
    }),
  );

  app.get(
    "/api/dora/registers/:id",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const reg = await getRegister(orgProfileId, req.params.id);
      if (!reg) return sendNotFound(res, "Register not found");
      const entities = await listEntities(orgProfileId, reg.id);
      return sendSuccess(res, { register: reg, entities });
    }),
  );

  app.get(
    "/api/dora/registers/:id/readiness",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const summary = await getRegisterReadiness(orgProfileId, req.params.id);
        return sendSuccess(res, summary);
      } catch (err: any) {
        // Service throws "Register ... not found for org" specifically for the
        // missing-tenant-row case; everything else is a true 500.
        if ((err?.message ?? "").includes("not found for org")) {
          return sendNotFound(res, err.message);
        }
        logger.error("[doraRoi] readiness failed:", err);
        return sendError(res, "Failed to compute readiness");
      }
    }),
  );

  app.post(
    "/api/dora/registers/:id/entities",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const parsed = addEntitySchema.safeParse(req.body);
      if (!parsed.success) {
        return sendBadRequest(res, parsed.error.issues[0]?.message ?? "Invalid input");
      }
      try {
        const row = await addEntityToRegister(orgProfileId, {
          ...parsed.data,
          registerId: req.params.id,
        });
        return sendCreated(res, row);
      } catch (err: any) {
        logger.error("[doraRoi] addEntity failed:", err);
        return sendBadRequest(res, err?.message ?? "Failed to add entity");
      }
    }),
  );

  app.get(
    "/api/dora/registers/:id/contracts",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const reg = await getRegister(orgProfileId, req.params.id);
      if (!reg) return sendNotFound(res, "Register not found");
      const rows = await listContracts(orgProfileId, reg.id);
      return sendSuccess(res, rows);
    }),
  );

  app.post(
    "/api/dora/registers/:id/contracts",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const parsed = addContractSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendBadRequest(res, parsed.error.issues[0]?.message ?? "Invalid input");
      }
      try {
        const row = await addContractToRegister(orgProfileId, {
          ...parsed.data,
          registerId: req.params.id,
        });
        return sendCreated(res, row);
      } catch (err: any) {
        logger.error("[doraRoi] addContract failed:", err);
        return sendBadRequest(res, err?.message ?? "Failed to add contract");
      }
    }),
  );

  app.get(
    "/api/dora/gleif/:lei",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await lookupLEI(req.params.lei);
        if (!result) return sendNotFound(res, "LEI not found in GLEIF");
        return sendSuccess(res, result);
      } catch (err: any) {
        return sendBadRequest(res, err?.message ?? "GLEIF lookup failed");
      }
    }),
  );
}
