import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import type {
  PriorityAction,
  FrameworkScore,
  AIRecommendation,
} from "@/components/compliance/ComplianceHealthPanel";
import type { FeatureStats } from "@/components/public/EnhancedFeatureTile";

/**
 * Hook to fetch compliance health data
 */
export function useComplianceHealth() {
  return useQuery<{
    score: number;
    trend: string;
    lastUpdated: string;
  }>({
    queryKey: ["/api/mission-control/health"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch framework scores
 */
export function useFrameworkScores() {
  return useQuery<{
    frameworks: FrameworkScore[];
  }>({
    queryKey: ["/api/mission-control/frameworks"],
    staleTime: 1000 * 60 * 5, // 5 minutes
    select: (data) => ({
      frameworks: data.frameworks,
      isLoading: false,
      error: null,
    }),
  });
}

/**
 * Hook to fetch priority actions
 */
export function usePriorityActions() {
  return useQuery<{
    actions: PriorityAction[];
    summary: { critical: number; warning: number; info: number };
  }>({
    queryKey: ["/api/mission-control/priority-actions"],
    staleTime: 1000 * 60 * 2, // 2 minutes (more frequent for critical items)
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to fetch AI recommendations
 */
export function useAIRecommendations() {
  return useQuery<{
    recommendations: AIRecommendation[];
  }>({
    queryKey: ["/api/mission-control/recommendations"],
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

/**
 * Hook to fetch feature statistics
 */
export function useFeatureStats() {
  return useQuery<{
    stats: Record<string, FeatureStats>;
  }>({
    queryKey: ["/api/mission-control/feature-stats"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch domain activity level
 */
export function useDomainActivity(domain: string) {
  return useQuery<{
    activityLevel: "high" | "medium" | "low";
    newFeaturesCount: number;
    recommendations: string[];
  }>({
    queryKey: ["/api/mission-control/domain-activity", domain],
    staleTime: 1000 * 60 * 10, // 10 minutes
    enabled: !!domain,
  });
}

/**
 * Hook to get user profile data
 * Uses the existing useAuth hook which fetches from /api/auth/user
 */
export function useUserProfile() {
  const { user, isLoading } = useAuth();

  return {
    user: user
      ? {
          name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
          role: user.role,
          industry: user.orgProfile?.industry || "general",
          frameworks: user.orgProfile?.regulationsToComply || [],
          isNewUser: false, // Could be determined by checking account age
        }
      : null,
    isLoading,
    error: null,
  };
}

/**
 * Today's Focus metrics data type
 */
export interface FocusMetricData {
  count: number;
  trend?: "up" | "down" | "stable";
}

/**
 * Hook to fetch Today's Focus metrics for role-specific priorities
 * CONSOLIDATED: Now uses the unified telemetry endpoint
 */
export function useTodaysFocus() {
  return useQuery<{
    metrics: Record<string, FocusMetricData>;
    summary: {
      overallHealth: number;
      overallPathProgress: number;
      overallAuditReadiness: number;
      activePathsCount: number;
      overdueProcessesCount: number;
      criticalActionsCount: number;
      autoEvidenceCount: number;
    };
    pathsProgress: any[];
    nextActions: any[];
    recentEvidence: any[];
  }>({
    queryKey: ["/api/smart-automation/unified-progress"],
    staleTime: 1000 * 60 * 3, // 3 minutes
    refetchOnWindowFocus: true,
  });
}
