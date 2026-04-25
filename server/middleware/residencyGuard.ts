/**
 * Residency Guard Middleware
 *
 * Enforces per-tenant data-residency declarations against the requested
 * resource path. The signal we use is `orgProfiles.jurisdictions[]`,
 * which is already collected during onboarding.
 *
 * Behaviour matrix:
 *   - Tenant has NO declared jurisdictions   → permissive, log a "missing
 *                                              residency declaration" warning
 *   - Request targets a region the tenant
 *     has explicitly listed as in-scope      → allow
 *   - Request targets a region the tenant
 *     has NOT listed                         → 403 + Residency Protection
 *                                              Event in the audit log
 *
 * The guard is intentionally narrow: it inspects the pathname for region
 * tokens (e.g. `/api/eu/...`, `/api/us/...`, `/api/ng/...`) and the
 * `x-target-region` header. Routes that do not surface a region token
 * are pass-through. This keeps the guard a positive opt-in: feature
 * routes that want enforcement put the region token in their path or
 * header.
 *
 * NEVER fail open silently. If the audit log write fails, we still
 * deny the request and emit a structured logger error — the auditor's
 * record may be reconstructed from the application log of last resort.
 */

import type { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { AuditLogService } from "../services/auditLogService";
import { logger } from "../logger";

const REGION_TOKENS = new Set([
  "us",
  "eu",
  "ng",
  "za",
  "ke",
  "mu",
  "uk",
  "ae",
  "sg",
  "us-tx",
  "us-ny",
  "us-ca",
]);

/** Map region tokens to canonical jurisdiction labels stored in orgProfiles.jurisdictions. */
const REGION_TO_JURISDICTION: Record<string, string[]> = {
  us: ["US", "United States"],
  "us-tx": ["US", "United States", "US-TX", "Texas"],
  "us-ny": ["US", "United States", "US-NY", "New York"],
  "us-ca": ["US", "United States", "US-CA", "California"],
  eu: ["EU", "European Union"],
  uk: ["UK", "United Kingdom"],
  ng: ["NG", "Nigeria"],
  za: ["ZA", "South Africa"],
  ke: ["KE", "Kenya"],
  mu: ["MU", "Mauritius"],
  ae: ["AE", "UAE", "United Arab Emirates"],
  sg: ["SG", "Singapore"],
};

function detectTargetRegion(req: Request): string | null {
  const headerRegion = (req.headers["x-target-region"] as string | undefined)?.toLowerCase().trim();
  if (headerRegion && REGION_TOKENS.has(headerRegion)) return headerRegion;

  const segments = (req.path || "").toLowerCase().split("/").filter(Boolean);
  // Look at the second segment (after /api) for a region token.
  // e.g. /api/eu/anchor/... → "eu"
  for (const seg of segments.slice(0, 3)) {
    if (REGION_TOKENS.has(seg)) return seg;
  }
  return null;
}

function tenantCoversRegion(
  tenantJurisdictions: string[] | null | undefined,
  region: string,
): boolean {
  if (!tenantJurisdictions || tenantJurisdictions.length === 0) return false;
  const allowed = new Set(tenantJurisdictions.map((j) => j.toLowerCase()));
  const equivalents = REGION_TO_JURISDICTION[region] || [region.toUpperCase()];
  return equivalents.some((eq) => allowed.has(eq.toLowerCase()));
}

async function loadTenantJurisdictions(orgProfileId: string): Promise<string[] | null> {
  try {
    const [row] = await db
      .select({ jurisdictions: orgProfiles.jurisdictions })
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId))
      .limit(1);
    return row?.jurisdictions ?? null;
  } catch (err) {
    logger.error({ err, orgProfileId }, "[residencyGuard] failed to load tenant jurisdictions");
    return null;
  }
}

export function residencyGuard() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const region = detectTargetRegion(req);
    if (!region) return next();

    const user: any = (req as any).user;
    const claims = user?.claims || user;
    const orgProfileId: string | undefined =
      claims?.orgProfileId || (req as any).orgProfileId || undefined;

    if (!orgProfileId) {
      // No tenant context — leave authentication to upstream middleware.
      return next();
    }

    const tenantJurisdictions = await loadTenantJurisdictions(orgProfileId);

    // Permissive when the tenant has not declared any residency posture.
    if (!tenantJurisdictions || tenantJurisdictions.length === 0) {
      logger.warn(
        { orgProfileId, region, path: req.path },
        "[residencyGuard] tenant has no declared jurisdictions; allowing with warning",
      );
      try {
        await AuditLogService.log({
          orgProfileId,
          userId: claims?.id || claims?.sub,
          action: "RESIDENCY_DECLARATION_MISSING",
          resourceType: "residency",
          resourceId: region,
          severity: "warning",
          details: {
            path: req.path,
            method: req.method,
            targetRegion: region,
            outcome: "ALLOWED_WITH_WARNING",
          },
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"] || undefined,
        });
      } catch (err) {
        logger.error({ err }, "[residencyGuard] failed to write missing-declaration audit event");
      }
      return next();
    }

    if (tenantCoversRegion(tenantJurisdictions, region)) {
      return next();
    }

    // VIOLATION — log a Residency Protection Event and refuse.
    logger.warn(
      { orgProfileId, region, tenantJurisdictions, path: req.path },
      "[residencyGuard] residency violation — denying request",
    );
    try {
      await AuditLogService.log({
        orgProfileId,
        userId: claims?.id || claims?.sub,
        action: "RESIDENCY_PROTECTION_EVENT",
        resourceType: "residency",
        resourceId: region,
        severity: "critical",
        details: {
          path: req.path,
          method: req.method,
          targetRegion: region,
          tenantJurisdictions,
          outcome: "DENIED",
          reason:
            "Target region is not listed in the tenant's declared jurisdictions; cross-border access blocked at the residency boundary.",
        },
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"] || undefined,
      });
    } catch (err) {
      logger.error({ err }, "[residencyGuard] failed to write residency protection event");
    }

    return res.status(403).json({
      error: "RESIDENCY_PROTECTION",
      message:
        "This request targets a region outside your declared data-residency jurisdictions. Update your organization's jurisdiction declarations to enable cross-border access.",
      targetRegion: region,
      declaredJurisdictions: tenantJurisdictions,
    });
  };
}

// Exported for tests / programmatic re-use.
export const __internal = {
  detectTargetRegion,
  tenantCoversRegion,
  REGION_TO_JURISDICTION,
};
