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
  addProviderToRegister,
  addServiceToContract,
  createRegister,
  exportRegisterToZip,
  getRegister,
  getRegisterReadiness,
  listContracts,
  listEntities,
  listPendingCorrections,
  listProviders,
  listServicesForContract,
  resolvePendingCorrection,
  submitRegister,
  validateRegister,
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

function getUserId(req: Request): string {
  return (
    (req as any).user?.claims?.sub ||
    (req as any).user?.id ||
    "system"
  );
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

const addProviderSchema = z.object({
  lei: z.string().length(20),
  providerName: z.string().min(1).optional(),
  country: z.string().length(2).optional(),
  providerType: z.enum(["intra_group", "external", "subcontractor"]),
  ictServiceTypeCode: z.string().optional(),
  isSubstitutable: z.boolean().optional(),
  parentLei: z.string().length(20).optional(),
});

const addServiceSchema = z.object({
  functionReference: z.string().min(1).max(100),
  functionName: z.string().min(1).max(255),
  serviceTypeCode: z.string().optional(),
  criticality: z.enum(["critical", "important", "non_critical"]).optional(),
  recoverabilityTier: z.enum(["tier_1", "tier_2", "tier_3"]).optional(),
  maxTolerableDowntimeHours: z.number().int().nonnegative().optional(),
  description: z.string().optional(),
});

const resolveCorrectionSchema = z.object({
  status: z.enum(["resolved", "suppressed"]).default("resolved"),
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

  // ---------- Slice 3: ICT providers (RT.05.01) ----------
  app.get(
    "/api/dora/registers/:id/providers",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const reg = await getRegister(orgProfileId, req.params.id);
      if (!reg) return sendNotFound(res, "Register not found");
      const rows = await listProviders(orgProfileId, reg.id);
      return sendSuccess(res, rows);
    }),
  );

  app.post(
    "/api/dora/registers/:id/providers",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const parsed = addProviderSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendBadRequest(res, parsed.error.issues[0]?.message ?? "Invalid input");
      }
      try {
        const row = await addProviderToRegister(orgProfileId, {
          ...parsed.data,
          registerId: req.params.id,
        });
        return sendCreated(res, row);
      } catch (err: any) {
        logger.error("[doraRoi] addProvider failed:", err);
        return sendBadRequest(res, err?.message ?? "Failed to add provider");
      }
    }),
  );

  // ---------- Slice 3: services per contract (RT.03.01) ----------
  app.get(
    "/api/dora/contracts/:contractId/services",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const rows = await listServicesForContract(orgProfileId, req.params.contractId);
        return sendSuccess(res, rows);
      } catch (err: any) {
        return sendBadRequest(res, err?.message ?? "Failed to list services");
      }
    }),
  );

  app.post(
    "/api/dora/contracts/:contractId/services",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const parsed = addServiceSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendBadRequest(res, parsed.error.issues[0]?.message ?? "Invalid input");
      }
      try {
        const row = await addServiceToContract(orgProfileId, {
          ...parsed.data,
          contractId: req.params.contractId,
        });
        return sendCreated(res, row);
      } catch (err: any) {
        logger.error("[doraRoi] addService failed:", err);
        return sendBadRequest(res, err?.message ?? "Failed to add service");
      }
    }),
  );

  // ---------- Slice 3: validator + submission state machine ----------
  app.post(
    "/api/dora/registers/:id/validate",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const report = await validateRegister(orgProfileId, req.params.id);
        return sendSuccess(res, report);
      } catch (err: any) {
        if ((err?.message ?? "").includes("not found for org")) {
          return sendNotFound(res, err.message);
        }
        logger.error("[doraRoi] validate failed:", err);
        return sendError(res, "Validation failed");
      }
    }),
  );

  app.post(
    "/api/dora/registers/:id/submit",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const result = await submitRegister(orgProfileId, req.params.id);
        return sendSuccess(res, result);
      } catch (err: any) {
        if ((err?.message ?? "").includes("not found for org")) {
          return sendNotFound(res, err.message);
        }
        return sendBadRequest(res, err?.message ?? "Submission rejected");
      }
    }),
  );

  // ---------- Slice 3: pending corrections ----------
  app.get(
    "/api/dora/registers/:id/corrections",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const status = req.query.status as
        | "open"
        | "resolved"
        | "suppressed"
        | undefined;
      const rows = await listPendingCorrections(orgProfileId, req.params.id, status);
      return sendSuccess(res, rows);
    }),
  );

  app.patch(
    "/api/dora/corrections/:id",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      const parsed = resolveCorrectionSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendBadRequest(res, parsed.error.issues[0]?.message ?? "Invalid input");
      }
      try {
        const row = await resolvePendingCorrection(
          orgProfileId,
          req.params.id,
          getUserId(req),
          parsed.data.status,
        );
        return sendSuccess(res, row);
      } catch (err: any) {
        return sendNotFound(res, err?.message ?? "Correction not found");
      }
    }),
  );

  // ---------- Slice 3: xBRL-CSV export (zip) ----------
  app.get(
    "/api/dora/registers/:id/export.zip",
    ...auth,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");
      try {
        const { filename, stream } = await exportRegisterToZip(
          orgProfileId,
          req.params.id,
        );
        res.setHeader("Content-Type", "application/zip");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${filename}"`,
        );
        // If the zip pipeline errors mid-stream, close the response so
        // the client doesn't hang on a partial body. Headers are
        // already flushed so we cannot send a JSON error.
        stream.on("error", (e: Error) => {
          logger.error(`[doraRoi] export stream error: ${e.message}`);
          if (!res.writableEnded) res.destroy(e);
        });
        // If the client aborts, destroy the source stream so its
        // 'close' handler aborts the archiver and releases resources.
        req.on("close", () => {
          if (!res.writableEnded) stream.destroy();
        });
        stream.pipe(res);
      } catch (err: any) {
        if ((err?.message ?? "").includes("not found for org")) {
          return sendNotFound(res, err.message);
        }
        logger.error("[doraRoi] export failed:", err);
        return sendError(res, "Failed to build export");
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
