import { logger } from "../lib/logger";

/**
 * Service Isolation Error
 * Triggers a hard-fail 403 response when caught by the global error handler.
 */
export class ServiceIsolationError extends Error {
  public readonly statusCode: number = 403;
  public readonly code: string;

  constructor(message: string, code: string = "TENANT_ISOLATION_VIOLATION") {
    super(message);
    this.name = "ServiceIsolationError";
    this.code = code;
  }
}

/**
 * Tenant Enforcement Utility
 *
 * MISSION CRITICAL: Implements Rule 6 (Hard-Fail Isolation) at the Service Boundary.
 * Ensures that all service-level operations have valid organizational context
 * and respect user role constraints (e.g., Auditor Read-Only).
 */
export const TenantEnforcement = {
  /**
   * Validates service context and returns a guaranteed orgProfileId.
   * Throws ServiceIsolationError (403) if context is missing.
   */
  requireTenant(orgProfileId: string | number | undefined | null): string {
    if (orgProfileId === undefined || orgProfileId === null || orgProfileId === "") {
      logger.error(
        "[TenantEnforcement] CRITICAL: Service called without mandatory orgProfileId context.",
        {
          severity: "CRITICAL",
          action: "HARD_FAIL_ISOLATION",
        },
      );
      throw new ServiceIsolationError(
        "Organizational context (orgProfileId) is required for this operation.",
      );
    }
    return String(orgProfileId);
  },

  /**
   * Enforces Read-Only constraint for Auditor roles at the service level.
   * Throws ServiceIsolationError (403) if a mutation is attempted by an Auditor.
   */
  requireWriteAccess(role: string | undefined): void {
    if (role === "auditor") {
      logger.warn("[TenantEnforcement] BLOCKED: Auditor attempted mutation at service level.", {
        role,
        action: "AUDITOR_WRITE_BLOCKED",
      });
      throw new ServiceIsolationError(
        "Auditors are restricted to read-only access for this resource.",
        "AUDITOR_READ_ONLY_VIOLATION",
      );
    }
  },

  /**
   * Helper to validate both tenant and write access in one call.
   */
  validateContext(orgProfileId: any, role?: string): string {
    const validId = this.requireTenant(orgProfileId);
    if (role) {
      this.requireWriteAccess(role);
    }
    return validId;
  },
};
