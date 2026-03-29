import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User as BaseUser } from "@shared/models/auth";

type User = BaseUser & {
  isDemo?: boolean;
  demoLabel?: string;
  demoScenario?: string | null;
  demoScenarioMeta?: {
    scenario: string;
    name: string;
    description: string;
    orgName: string;
    sampleData: {
      frameworks: string[];
      policies: number;
      risks: number;
      vendors: number;
      assets: number;
      incidents: number;
    };
  } | null;
};

/**
 * RBAC Helper Functions
 * 
 * Three distinct access domains:
 * 1. Platform Staff (halogate_admin, halogate_support) - Internal Halogate employees
 * 2. Customer/Tenant (admin, compliance_officer, auditor, viewer) - Privacy platform users
 * 3. Reseller/Partner (reseller) - Channel partners
 */

export function isPlatformStaff(user: User | null | undefined): boolean {
  if (!user?.role) return false;
  return user.role === "halogate_admin" || user.role === "halogate_support";
}

export function isCustomerUser(user: User | null | undefined): boolean {
  if (!user?.role) return false;
  return ["admin", "compliance_officer", "auditor", "viewer"].includes(user.role);
}

export function isReseller(user: User | null | undefined): boolean {
  if (!user?.role) return false;
  return user.role === "reseller";
}

export function canAccessPlatformAdmin(user: User | null | undefined): boolean {
  return isPlatformStaff(user);
}

export function canAccessPartnerPortal(user: User | null | undefined): boolean {
  return isPlatformStaff(user) || isReseller(user);
}

export function canAccessMainApp(user: User | null | undefined): boolean {
  return isPlatformStaff(user) || isCustomerUser(user);
}

async function fetchUser(): Promise<User | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function logout(): Promise<void> {
  localStorage.removeItem("halogate_demo_token");
  localStorage.removeItem("halogate_demo_welcomed");
  window.location.href = "/api/logout";
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
