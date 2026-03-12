/**
 * Express type augmentation — typed authenticated user on req.user
 *
 * Replaces the pervasive `req.user as any` pattern throughout route handlers.
 * Import AuthenticatedUser when you need the type directly; the req.user
 * augmentation is applied globally once this file is included in the build.
 */

export interface AuthenticatedUser {
  /** Internal database ID */
  id: string;
  /** User email address */
  email: string;
  /** Display name */
  name?: string;
  /** Application role (admin, owner, compliance_officer, dpo, user, reseller, halogate_admin, etc.) */
  role: string;
  /** Organisation profile ID for tenant scoping */
  orgProfileId?: string;
  /** Legacy org ID alias */
  orgId?: string;
  /** Reseller partner ID (set when role is reseller) */
  resellerPartnerId?: string;
  /** Platform staff role (halogate_admin, halogate_support, etc.) */
  platformStaffRole?: string;
  /** OIDC claims from OpenID Connect provider */
  claims?: {
    sub?: string;
    email?: string;
    org_id?: string;
    [key: string]: unknown;
  };
  /** Granted permission keys */
  permissions?: string[];
}

declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
  }
}
