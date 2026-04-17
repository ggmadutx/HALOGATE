/**
 * React Query hooks for Reseller Partner Operations
 *
 * Provides data fetching for the Partner Command Center
 * - Client pipeline management
 * - Commission tracking
 * - Performance analytics
 * - Training and certification
 * - MDF (Marketing Development Funds)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// ============================================================================
// Type Definitions
// ============================================================================

export interface ClientPipelineMetrics {
  totalSubmissions: number;
  pendingReview: number;
  approved: number;
  activeClients: number;
  conversionRate: number;
  averageDaysToApproval: number;
}

export interface CommissionMetrics {
  totalEarned: number;
  pendingPayout: number;
  paidThisMonth: number;
  paidYTD: number;
  nextPayoutDate: string;
  nextPayoutAmount: number;
  commissionRate: number;
}

export interface PerformanceMetrics {
  currentTier: string;
  nextTier: string;
  progressToNextTier: number;
  dealsClosedThisMonth: number;
  dealsClosedYTD: number;
  revenueGeneratedThisMonth: number;
  revenueGeneratedYTD: number;
  performanceScore: number;
  ranking: {
    position: number;
    totalPartners: number;
  };
}

export interface TrainingStatus {
  requiredCoursesCompleted: number;
  requiredCoursesTotal: number;
  optionalCoursesCompleted: number;
  certifications: Array<{
    name: string;
    status: "active" | "expired" | "pending";
    expiryDate?: Date;
  }>;
  nextTrainingSession?: {
    title: string;
    date: Date;
  };
}

export interface MDFMetrics {
  totalAllocated: number;
  totalSpent: number;
  remainingBalance: number;
  pendingRequests: number;
  approvedThisQuarter: number;
  utilizationRate: number;
}

export interface DealRegistration {
  id: string;
  companyName: string;
  estimatedValue: number;
  status: "pending" | "approved" | "rejected" | "won" | "lost";
  submittedAt: Date;
  expectedCloseDate?: Date;
}

export interface PartnerAlert {
  id: string;
  type: "commission" | "training" | "deal" | "mdf" | "client";
  severity: "info" | "warning" | "urgent";
  title: string;
  description: string;
  actionRequired: boolean;
  dueDate?: Date;
}

export interface InfrastructureHealth {
  wallets: { used: number; total: number; percentage: number };
  frameworks: { used: number; total: number; percentage: number };
  nodes: { used: number; total: number; percentage: number };
  status: "healthy" | "warning" | "critical";
}

export interface StripeStatus {
  isConnected: boolean;
  onboardingComplete: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  accountId?: string;
  requirements?: string[];
}

export interface PartnerDashboardOverview {
  pipeline: ClientPipelineMetrics;
  commissions: CommissionMetrics;
  performance: PerformanceMetrics;
  training: TrainingStatus;
  mdf: MDFMetrics;
  infrastructure: InfrastructureHealth;
  stripe: StripeStatus;
  recentDeals: DealRegistration[];
  alerts: {
    urgent: number;
    warning: number;
    total: number;
    items: PartnerAlert[];
  };
  lastUpdated: string;
}

// ============================================================================
// React Query Hooks
// ============================================================================

/**
 * Fetch client pipeline metrics
 * Cached for 3 minutes
 */
export function useClientPipeline() {
  return useQuery<ClientPipelineMetrics>({
    queryKey: ["/api/reseller/operations/pipeline"],
    staleTime: 1000 * 60 * 3, // 3 min cache
  });
}

/**
 * Fetch commission metrics
 * Cached for 5 minutes
 */
export function useCommissions() {
  return useQuery<CommissionMetrics>({
    queryKey: ["/api/reseller/operations/commissions"],
    staleTime: 1000 * 60 * 5, // 5 min cache
  });
}

/**
 * Fetch performance metrics
 * Cached for 3 minutes
 */
export function usePerformance() {
  return useQuery<PerformanceMetrics>({
    queryKey: ["/api/reseller/operations/performance"],
    staleTime: 1000 * 60 * 3, // 3 min cache
  });
}

/**
 * Fetch training and certification status
 * Cached for 10 minutes
 */
export function useTrainingStatus() {
  return useQuery<TrainingStatus>({
    queryKey: ["/api/reseller/operations/training"],
    staleTime: 1000 * 60 * 10, // 10 min cache
  });
}

/**
 * Fetch MDF metrics
 * Cached for 5 minutes
 */
export function useMDFMetrics() {
  return useQuery<MDFMetrics>({
    queryKey: ["/api/reseller/operations/mdf"],
    staleTime: 1000 * 60 * 5, // 5 min cache
  });
}

/**
 * Fetch recent deal registrations
 * Cached for 2 minutes
 */
export function useDealRegistrations(limit: number = 10) {
  return useQuery<{ deals: DealRegistration[] }>({
    queryKey: ["/api/reseller/operations/deals", limit],
    staleTime: 1000 * 60 * 2, // 2 min cache
  });
}

/**
 * Fetch partner alerts
 * Cached for 1 minute (time-sensitive)
 */
export function usePartnerAlerts() {
  return useQuery<{ alerts: PartnerAlert[] }>({
    queryKey: ["/api/reseller/operations/alerts"],
    staleTime: 1000 * 60 * 1, // 1 min cache
    refetchOnWindowFocus: true,
  });
}

/**
 * Fetch complete partner dashboard overview (all metrics)
 * Cached for 3 minutes
 * This endpoint is optimized to fetch all data in parallel
 */
export function usePartnerDashboardOverview() {
  return useQuery<PartnerDashboardOverview>({
    queryKey: ["/api/reseller/operations/overview"],
    staleTime: 1000 * 60 * 3, // 3 min cache
    refetchOnWindowFocus: true,
  });
}

/**
 * Mutation to initiate Stripe Connect onboarding
 * Returns a Stripe Connect Onboarding link
 */
export function useConnectStripe() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/reseller/revenue/connect");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reseller/operations/overview"] });
    },
  });
}
