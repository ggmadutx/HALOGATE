import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  type FeatureKey,
  type AllRole,
  ROLE_ACCESS_MATRIX,
  SHADOW_ROLES,
  READ_ONLY_BYPASS_ROLES,
  roleCanAccess,
  isShadowRole,
  getFeaturesForRole,
} from "@shared/roleAccessMatrix";

export interface RoleAccessResult {
  /** Returns true if the current user can access the given feature. */
  can: (feature: FeatureKey) => boolean;
  /** The full list of feature keys accessible to the current user. */
  features: ReadonlyArray<FeatureKey>;
  /** True if the role bypasses all feature-level filters. */
  isShadow: boolean;
  /** True if the role is read-only even within its bypass scope. */
  isReadOnly: boolean;
  /** True if this role is restricted to executive dashboards and reports only. */
  isExecutiveOnly: boolean;
  /** Human-readable capabilities for this role (used in the RBAC matrix page). */
  capabilities: ReadonlyArray<string>;
  /** The resolved label for this role. */
  roleLabel: string;
  /** Raw role string from the user object. */
  role: string | null;
}

/**
 * useRoleAccess
 *
 * Provides feature-level access control derived from the canonical
 * ROLE_ACCESS_MATRIX. Shadow roles (halogate_admin, halogate_support)
 * bypass all feature checks.
 *
 * Usage:
 *   const { can } = useRoleAccess();
 *   if (can("logic_traces")) { ... }
 */
export function useRoleAccess(): RoleAccessResult {
  const { user } = useAuth();
  const role = user?.role ?? null;

  return useMemo(() => {
    const entry = role ? ROLE_ACCESS_MATRIX[role as AllRole] : null;

    return {
      can: (feature: FeatureKey) => roleCanAccess(role, feature),
      features: getFeaturesForRole(role),
      isShadow: isShadowRole(role),
      isReadOnly: role ? READ_ONLY_BYPASS_ROLES.has(role as AllRole) : false,
      isExecutiveOnly: entry?.isExecutiveOnly ?? false,
      capabilities: entry?.capabilities ?? [],
      roleLabel: entry?.label ?? "Unknown",
      role,
    };
  }, [role]);
}

export {
  roleCanAccess,
  isShadowRole,
  getFeaturesForRole,
  ROLE_ACCESS_MATRIX,
  SHADOW_ROLES,
  READ_ONLY_BYPASS_ROLES,
};

export type { FeatureKey, AllRole };
