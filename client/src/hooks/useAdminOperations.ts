/**
 * React Query hooks for Griot Admin Operations
 *
 * Provides data fetching for the Admin Operations Command Center
 * - Platform health monitoring
 * - Customer success metrics
 * - Partner/reseller analytics
 * - System operations tracking
 * - Critical alerts
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// ============================================================================
// Type Definitions
// ============================================================================

export interface PlatformHealthMetrics {
  status: "healthy" | "degraded" | "critical";
  uptime: number;
  apiResponseTime: number;
  errorRate: number;
  activeConnections: number;
  databasePerformance: {
    queryTime: number;
    connectionPool: number;
    slowQueries: number;
  };
  lastChecked: Date;
}

export interface CustomerSuccessMetrics {
  totalOrganizations: number;
  activeOrganizations: number;
  newOrganizationsThisMonth: number;
  churnedOrganizations: number;
  atRiskOrganizations: number;
  averageHealthScore: number;
  tierDistribution: Record<string, number>;
  monthlyRecurringRevenue: number;
  customerLifetimeValue: number;
}

export interface PartnerMetrics {
  totalPartners: number;
  activePartners: number;
  totalClientsOnboarded: number;
  monthlyCommissions: number;
  topPerformers: Array<{
    partnerId: string;
    name: string;
    clientsOnboarded: number;
    revenue: number;
    performanceScore: number;
  }>;
}

export interface SystemOperations {
  apiCallsToday: number;
  apiCallsThisMonth: number;
  topApiEndpoints: Array<{
    endpoint: string;
    calls: number;
    avgResponseTime: number;
  }>;
  storageUsed: number;
  storageLimit: number;
  activeJobs: number;
  failedJobsToday: number;
}

export interface CriticalAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  category: "security" | "performance" | "customer" | "system" | "partner";
  triggeredAt: Date;
  acknowledged: boolean;
  assignedTo?: string;
}

export interface OperationsOverview {
  health: PlatformHealthMetrics;
  customerSuccess: CustomerSuccessMetrics;
  partners: PartnerMetrics;
  system: SystemOperations;
  alerts: {
    critical: number;
    warning: number;
    total: number;
    items: CriticalAlert[];
  };
  lastUpdated: Date;
}

export interface FrameworkSummary {
  id: string;
  name: string;
  version: string;
  description: string;
  jurisdiction: string;
  category: string;
  controlCount: number;
  implementedCount: number;
  inProgressCount: number;
  compliancePercentage: number;
  status: "gap_analysis" | "implementation" | "certified";
  seededAt: string;
  lastUpdated: string;
}

export interface FrameworkControl {
  id: string;
  controlId: string;
  name: string;
  description: string | null;
  category: string | null;
  domain: string | null;
  framework: string;
  regulatoryReference: string | null;
  severity: string | null;
  implementationStatus: string | null;
  evidence: string | null;
  notes: string | null;
  createdAt: string | null;
}

export interface FrameworkDetails {
  id: string;
  name: string;
  version: string;
  description: string;
  stats: {
    total: number;
    implemented: number;
    inProgress: number;
    notStarted: number;
    compliancePercentage: number;
  };
  controls: FrameworkControl[];
  status: "gap_analysis" | "implementation" | "certified";
  seededAt: string;
  lastUpdated: string;
}

export interface FrameworksResponse {
  frameworks: FrameworkSummary[];
}

export interface ReseedResponse {
  success: boolean;
  message: string;
  framework: string;
  triggeredAt: string;
}

// ============================================================================
// React Query Hooks
// ============================================================================

/**
 * Fetch platform health metrics
 * Cached for 2 minutes (critical data needs frequent updates)
 */
export function usePlatformHealth() {
  return useQuery<PlatformHealthMetrics>({
    queryKey: ["/api/admin/operations/health"],
    staleTime: 1000 * 60 * 2, // 2 min cache
    refetchOnWindowFocus: true,
  });
}

/**
 * Fetch customer success metrics
 * Cached for 5 minutes
 */
export function useCustomerSuccessMetrics() {
  return useQuery<CustomerSuccessMetrics>({
    queryKey: ["/api/admin/operations/customer-success"],
    staleTime: 1000 * 60 * 5, // 5 min cache
  });
}

/**
 * Fetch partner/reseller metrics
 * Cached for 5 minutes
 */
export function usePartnerMetrics() {
  return useQuery<PartnerMetrics>({
    queryKey: ["/api/admin/operations/partners"],
    staleTime: 1000 * 60 * 5, // 5 min cache
  });
}

/**
 * Fetch system operations metrics
 * Cached for 3 minutes
 */
export function useSystemOperations() {
  return useQuery<SystemOperations>({
    queryKey: ["/api/admin/operations/system"],
    staleTime: 1000 * 60 * 3, // 3 min cache
  });
}

/**
 * Fetch critical alerts
 * Cached for 1 minute (most time-sensitive)
 */
export function useCriticalAlerts() {
  return useQuery<{ alerts: CriticalAlert[] }>({
    queryKey: ["/api/admin/operations/alerts"],
    staleTime: 1000 * 60 * 1, // 1 min cache
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 2, // Auto-refetch every 2 min
  });
}

/**
 * Fetch complete operations overview (all metrics)
 * Cached for 3 minutes
 * This endpoint is optimized to fetch all data in parallel
 */
export function useOperationsOverview() {
  return useQuery<OperationsOverview>({
    queryKey: ["/api/admin/operations/overview"],
    staleTime: 1000 * 60 * 3, // 3 min cache
    refetchOnWindowFocus: true,
  });
}

// ============================================================================
// Framework Management Hooks
// ============================================================================

/**
 * Fetch all frameworks with stats
 * Cached for 5 minutes
 */
export function useFrameworks() {
  return useQuery<FrameworksResponse>({
    queryKey: ["/api/admin/frameworks"],
    staleTime: 1000 * 60 * 5, // 5 min cache
  });
}

/**
 * Fetch framework details with all controls
 * Cached for 5 minutes
 */
export function useFrameworkDetails(frameworkId: string | null) {
  const encodedId = frameworkId ? encodeURIComponent(frameworkId) : null;
  return useQuery<FrameworkDetails>({
    queryKey: ["/api/admin/frameworks", encodedId],
    enabled: !!frameworkId,
    staleTime: 1000 * 60 * 5, // 5 min cache
  });
}

/**
 * Trigger framework reseed/sync
 */
export function useReseedFramework() {
  const queryClient = useQueryClient();

  return useMutation<ReseedResponse, Error, string>({
    mutationFn: async (frameworkId: string) => {
      const encodedId = encodeURIComponent(frameworkId);
      const response = await apiRequest("POST", `/api/admin/frameworks/${encodedId}/reseed`);
      return response.json();
    },
    onSuccess: (_, frameworkId) => {
      const encodedId = encodeURIComponent(frameworkId);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/frameworks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/frameworks", encodedId] });
    },
  });
}

/**
 * Trigger global framework sync
 */
export function useSyncAllFrameworks() {
  const queryClient = useQueryClient();

  return useMutation<ReseedResponse, Error, void>({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/frameworks/sync-all");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/frameworks"] });
    },
  });
}
