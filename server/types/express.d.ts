/**
 * Express type augmentation — typed authenticated user on req.user and req.platformStaff
 *
 * Replaces the pervasive `req.user as any` and `(req as any).platformStaff` patterns
 * throughout route handlers. Import AuthenticatedUser when you need the type directly.
 */

import type { PlatformStaff } from "@shared/schema";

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
    interface Request {
      /** Set by isPlatformStaff middleware after successful staff authentication */
      platformStaff?: PlatformStaff;
    }
  }
}
