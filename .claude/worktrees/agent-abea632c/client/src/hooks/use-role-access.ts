import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  FeatureKey, 
  UserRole, 
  roleCanAccess, 
  isShadowRole, 
  ROLE_DETAILS,
  getFeaturesForRole
} from "@shared/roleAccessMatrix";

export function useRoleAccess() {
  const { user } = useAuth();
  
  const role = user?.role as UserRole;
  
  const access = useMemo(() => {
    return {
      can: (featureKey: FeatureKey) => roleCanAccess(role, featureKey),
      isShadow: isShadowRole(role),
      isReadOnly: ROLE_DETAILS[role]?.isReadOnly ?? false,
      isExecutiveOnly: ROLE_DETAILS[role]?.isExecutive ?? false,
      capabilities: getFeaturesForRole(role),
      roleLabel: ROLE_DETAILS[role]?.label ?? "Unknown Role",
      roleDescription: ROLE_DETAILS[role]?.description ?? "",
      roleColor: ROLE_DETAILS[role]?.color ?? "bg-gray-100 text-gray-800"
    };
  }, [role]);

  return access;
}
