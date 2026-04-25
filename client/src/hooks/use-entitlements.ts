import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  PREMIUM_FEATURES,
  TIER_HIERARCHY,
  type PremiumFeature,
  type SubscriptionTier,
} from "@shared/schema";

export type UsageMetric =
  | "dsars"
  | "data_items"
  | "regulations"
  | "integrations"
  | "users"
  | "ai_queries";
export type TierName = "diy" | "starter" | "professional" | "enterprise" | "custom";

export interface EntitlementStatus {
  metric: UsageMetric;
  used: number;
  cap: number;
  remaining: number;
  percentUsed: number;
  isHardGate: boolean;
  overageAllowed: boolean;
  overageUnitPrice: number | null;
  overageUnits: number;
  overageCharge: number;
  thresholds: {
    at70: boolean;
    at90: boolean;
    at100: boolean;
  };
}

export interface OrgEntitlements {
  orgProfileId: string;
  tier: TierName;
  monthlyPrice: number;
  status: string;
  metrics: Record<UsageMetric, EntitlementStatus>;
  currentBillingPeriod: {
    start: string;
    end: string;
  };
  totalOverageCharges: number;
  recommendations: string[];
}

export interface UsageCheckResult {
  allowed: boolean;
  reason?: string;
  overageWillApply?: boolean;
  overageCharge?: number;
  upgradeRequired?: boolean;
  suggestedTier?: TierName;
}

export interface RecordUsageResult {
  success: boolean;
  newTotal: number;
  overageApplied: boolean;
  overageCharge?: number;
}

export function useEntitlements() {
  return useQuery<OrgEntitlements>({
    queryKey: ["/api/entitlements"],
    staleTime: 30000,
    refetchOnWindowFocus: true,
  });
}

export function useCheckUsage(metric: UsageMetric, amount: number = 1) {
  return useQuery<UsageCheckResult>({
    queryKey: ["/api/entitlements/check", metric, amount],
    enabled: !!metric,
    staleTime: 10000,
  });
}

export function useRecordUsage() {
  return useMutation<RecordUsageResult, Error, { metric: UsageMetric; amount?: number }>({
    mutationFn: async ({ metric, amount }) => {
      const response = await apiRequest("POST", `/api/entitlements/record/${metric}`, { amount });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/entitlements"] });
    },
  });
}

export function useTierInfo() {
  return useQuery<{
    tiers: typeof import("@shared/schema").TIER_CAPS;
    overagePricing: typeof import("@shared/schema").OVERAGE_PRICING;
  }>({
    queryKey: ["/api/entitlements/tier-info"],
    staleTime: 60000 * 5,
  });
}

export function getMetricLabel(metric: UsageMetric): string {
  const labels: Record<UsageMetric, string> = {
    dsars: "DSARs",
    data_items: "Data Items",
    regulations: "Regulations",
    integrations: "Integrations",
    users: "Team Members",
    ai_queries: "AI Queries",
  };
  return labels[metric] || metric;
}

export function getTierLabel(tier: TierName): string {
  const labels: Record<TierName, string> = {
    diy: "DIY",
    starter: "Essentials",
    professional: "Professional",
    enterprise: "Enterprise",
    custom: "Custom",
  };
  return labels[tier] || tier;
}

export function getUsageStatusColor(percentUsed: number): string {
  if (percentUsed >= 100) return "text-red-500";
  if (percentUsed >= 90) return "text-amber-500";
  if (percentUsed >= 70) return "text-yellow-500";
  return "text-green-500";
}

export function getUsageProgressColor(percentUsed: number): string {
  if (percentUsed >= 100) return "bg-red-500";
  if (percentUsed >= 90) return "bg-amber-500";
  if (percentUsed >= 70) return "bg-yellow-500";
  return "bg-green-500";
}

export function shouldShowUpgradePrompt(entitlements: OrgEntitlements | undefined): boolean {
  if (!entitlements) return false;

  const metrics = Object.values(entitlements.metrics);
  return metrics.some((m) => m.percentUsed >= 90) || entitlements.recommendations.length > 0;
}

export function getUpgradeSuggestion(currentTier: TierName): TierName | null {
  const tierOrder: TierName[] = ["diy", "starter", "professional", "enterprise", "custom"];
  const currentIndex = tierOrder.indexOf(currentTier);

  if (currentIndex < tierOrder.length - 1) {
    return tierOrder[currentIndex + 1];
  }

  return null;
}

// Premium feature access checking
export interface FeatureAccessResult {
  hasAccess: boolean;
  userTier: SubscriptionTier;
  requiredTier: SubscriptionTier;
  featureLabel: string;
}

function tierMeetsMinimum(userTier: SubscriptionTier, minTier: SubscriptionTier): boolean {
  const userIndex = TIER_HIERARCHY.indexOf(userTier);
  const minIndex = TIER_HIERARCHY.indexOf(minTier);
  return userIndex >= minIndex;
}

export function checkFeatureAccess(
  userTier: SubscriptionTier,
  feature: PremiumFeature,
): FeatureAccessResult {
  const featureConfig = PREMIUM_FEATURES[feature];
  const requiredTier = featureConfig.minTier as SubscriptionTier;
  const hasAccess = tierMeetsMinimum(userTier, requiredTier);

  return {
    hasAccess,
    userTier,
    requiredTier,
    featureLabel: featureConfig.label,
  };
}

export function useFeatureAccess(feature: PremiumFeature) {
  const { data: entitlements, isLoading } = useEntitlements();
  const userTier = (entitlements?.tier || "diy") as SubscriptionTier;

  const result = checkFeatureAccess(userTier, feature);

  return {
    ...result,
    isLoading,
  };
}

export function usePremiumFeatures() {
  const { data: entitlements, isLoading } = useEntitlements();
  const userTier = (entitlements?.tier || "diy") as SubscriptionTier;

  const hasFeature = (feature: PremiumFeature): boolean => {
    return checkFeatureAccess(userTier, feature).hasAccess;
  };

  return {
    isLoading,
    userTier,
    hasFeature,
    isEnterprise: tierMeetsMinimum(userTier, "enterprise"),
    isProfessional: tierMeetsMinimum(userTier, "professional"),
    isStarter: tierMeetsMinimum(userTier, "starter"),
  };
}

export type { PremiumFeature, SubscriptionTier };
