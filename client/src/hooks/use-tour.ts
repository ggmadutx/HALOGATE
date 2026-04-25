import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

export interface TourStep {
  id: string;
  targetSelector: string;
  title: string;
  description: string;
  position?: "top" | "bottom" | "left" | "right";
}

export interface TourConfig {
  id: string;
  name: string;
  steps: TourStep[];
}

interface UseTourOptions {
  tourId: string;
  steps: TourStep[];
  autoStart?: boolean;
}

interface UseTourReturn {
  isActive: boolean;
  currentStep: number;
  currentStepData: TourStep | null;
  totalSteps: number;
  isCompleted: boolean;
  startTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTour: () => void;
  endTour: () => void;
  restartTour: () => void;
}

interface UserPreferencesData {
  id: number;
  userId: string;
  theme: string | null;
  completedTours: string[];
  recentCommands: { id: string; query: string; timestamp: number }[];
  createdAt: string;
  updatedAt: string;
}

const TOUR_STORAGE_KEY = "halogate_tours_completed";

function getCompletedToursFromStorage(): string[] {
  try {
    const stored = localStorage.getItem(TOUR_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setTourCompletedInStorage(tourId: string): void {
  try {
    const completed = getCompletedToursFromStorage();
    if (!completed.includes(tourId)) {
      completed.push(tourId);
      localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(completed));
    }
  } catch {}
}

function removeTourCompletedFromStorage(tourId: string): void {
  try {
    const completed = getCompletedToursFromStorage();
    const filtered = completed.filter((id) => id !== tourId);
    localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(filtered));
  } catch {}
}

export function useTour({ tourId, steps, autoStart = true }: UseTourOptions): UseTourReturn {
  const { user, isLoading: isAuthLoading } = useAuth();
  const isAuthenticated = !!user;

  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(() => {
    if (!isAuthenticated) {
      return getCompletedToursFromStorage().includes(tourId);
    }
    return false;
  });

  const preferencesQuery = useQuery<UserPreferencesData | null>({
    queryKey: ["/api/user/preferences"],
    enabled: isAuthenticated && !isAuthLoading,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const preferences = preferencesQuery.data;
  const isPreferencesLoaded = preferencesQuery.isFetched;

  const updatePreferencesMutation = useMutation({
    mutationFn: async (completedTours: string[]) => {
      return apiRequest("PATCH", "/api/user/preferences", { completedTours });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
    },
  });

  useEffect(() => {
    if (isAuthenticated && preferences?.completedTours) {
      if (preferences.completedTours.includes(tourId)) {
        setIsCompleted(true);
      }
    }
  }, [isAuthenticated, preferences?.completedTours, tourId]);

  useEffect(() => {
    if (!isAuthenticated && !isAuthLoading) {
      setIsCompleted(getCompletedToursFromStorage().includes(tourId));
    }
  }, [isAuthenticated, isAuthLoading, tourId]);

  useEffect(() => {
    if (autoStart && !isCompleted && steps.length > 0) {
      const timer = setTimeout(() => {
        setIsActive(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoStart, isCompleted, steps.length]);

  const completeTour = useCallback(
    (completedTourId: string) => {
      setIsCompleted(true);
      setIsActive(false);

      if (isAuthenticated && isPreferencesLoaded) {
        const currentCompleted = preferences?.completedTours || [];
        if (!currentCompleted.includes(completedTourId)) {
          updatePreferencesMutation.mutate([...currentCompleted, completedTourId]);
        }
      } else {
        setTourCompletedInStorage(completedTourId);
      }
    },
    [isAuthenticated, isPreferencesLoaded, preferences, updatePreferencesMutation],
  );

  const startTour = useCallback(() => {
    setCurrentStep(0);
    setIsActive(true);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      completeTour(tourId);
    }
  }, [currentStep, steps.length, tourId, completeTour]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const skipTour = useCallback(() => {
    completeTour(tourId);
  }, [tourId, completeTour]);

  const endTour = useCallback(() => {
    setIsActive(false);
  }, []);

  const restartTour = useCallback(() => {
    setIsCompleted(false);
    setCurrentStep(0);
    setIsActive(true);

    if (isAuthenticated && isPreferencesLoaded) {
      const currentCompleted = preferences?.completedTours || [];
      const filtered = currentCompleted.filter((id) => id !== tourId);
      updatePreferencesMutation.mutate(filtered);
    } else {
      removeTourCompletedFromStorage(tourId);
    }
  }, [tourId, isAuthenticated, isPreferencesLoaded, preferences, updatePreferencesMutation]);

  const currentStepData = steps[currentStep] || null;

  return {
    isActive,
    currentStep,
    currentStepData,
    totalSteps: steps.length,
    isCompleted,
    startTour,
    nextStep,
    prevStep,
    skipTour,
    endTour,
    restartTour,
  };
}

// Tour configurations for different pages
export const tourConfigs = {
  dashboard: {
    id: "dashboard-tour",
    name: "Dashboard Tour",
    steps: [
      {
        id: "dashboard-overview",
        targetSelector: '[data-tour-step="dashboard-overview"]',
        title: "Welcome to Your Dashboard",
        description:
          "This is your privacy compliance command center. Here you'll see an overview of your program's progress and key metrics.",
        position: "bottom" as const,
      },
      {
        id: "dashboard-widgets",
        targetSelector: '[data-tour-step="dashboard-widgets"]',
        title: "Compliance Widgets",
        description:
          "Track your DSARs, incidents, training progress, and more with these real-time widgets.",
        position: "top" as const,
      },
      {
        id: "dashboard-actions",
        targetSelector: '[data-tour-step="dashboard-actions"]',
        title: "Quick Actions",
        description:
          "Access common tasks quickly. Create DSARs, manage policies, or run assessments with one click.",
        position: "left" as const,
      },
      {
        id: "dashboard-navigation",
        targetSelector: '[data-tour-step="dashboard-navigation"]',
        title: "Navigation",
        description:
          "Use the sidebar to navigate between different modules of your privacy program.",
        position: "right" as const,
      },
      {
        id: "dashboard-getting-started",
        targetSelector: '[data-tour-step="dashboard-getting-started"]',
        title: "Get Started",
        description:
          "Follow the recommended next steps to build your compliance program step by step.",
        position: "bottom" as const,
      },
    ],
  },
  dsar: {
    id: "dsar-tour",
    name: "DSAR Management Tour",
    steps: [
      {
        id: "dsar-create",
        targetSelector: '[data-tour-step="dsar-create"]',
        title: "Create a Request",
        description:
          "Click here to create a new Data Subject Access Request. You can log requests from email, phone, or your privacy portal.",
        position: "bottom" as const,
      },
      {
        id: "dsar-track",
        targetSelector: '[data-tour-step="dsar-track"]',
        title: "Track Status",
        description:
          "Monitor all your DSARs in one place. See deadlines, SLA status, and assigned team members.",
        position: "top" as const,
      },
      {
        id: "dsar-respond",
        targetSelector: '[data-tour-step="dsar-respond"]',
        title: "Respond to Requests",
        description:
          "Use templates to respond quickly and consistently. Track all communications in the request timeline.",
        position: "left" as const,
      },
      {
        id: "dsar-complete",
        targetSelector: '[data-tour-step="dsar-complete"]',
        title: "Complete Requests",
        description:
          "Mark requests as complete when finished. The system will track your compliance metrics automatically.",
        position: "bottom" as const,
      },
    ],
  },
  policy: {
    id: "policy-tour",
    name: "Policy Management Tour",
    steps: [
      {
        id: "policy-browse",
        targetSelector: '[data-tour-step="policy-browse"]',
        title: "Browse Templates",
        description:
          "Access our library of pre-built policy templates covering GDPR, CCPA, and other regulations.",
        position: "bottom" as const,
      },
      {
        id: "policy-create",
        targetSelector: '[data-tour-step="policy-create"]',
        title: "Create Policies",
        description:
          "Create new policies from templates or from scratch. Customize content to match your organization's needs.",
        position: "left" as const,
      },
      {
        id: "policy-publish",
        targetSelector: '[data-tour-step="policy-publish"]',
        title: "Publish & Manage",
        description:
          "Publish policies for your team, track versions, and set review reminders to stay compliant.",
        position: "top" as const,
      },
    ],
  },
  missionControl: {
    id: "mission-control-tour",
    name: "Mission Control Tour",
    steps: [
      {
        id: "smart-search",
        targetSelector: '[data-tour-step="smart-search"]',
        title: "Smart Search",
        description:
          "Quickly find any feature, policy, or data with AI-powered search. Try searching for 'DSAR' or 'policies'.",
        position: "bottom" as const,
      },
      {
        id: "compliance-health",
        targetSelector: '[data-tour-step="compliance-health"]',
        title: "Compliance Health Dashboard",
        description:
          "Monitor your overall compliance score, framework progress, and priority actions. This is your command center for compliance oversight.",
        position: "bottom" as const,
      },
      {
        id: "priority-actions",
        targetSelector: '[data-tour-step="priority-actions"]',
        title: "Priority Actions",
        description:
          "See what needs your attention first. Critical items like overdue DSARs and approaching audit deadlines appear here.",
        position: "left" as const,
      },
      {
        id: "ai-recommendations",
        targetSelector: '[data-tour-step="ai-recommendations"]',
        title: "AI Recommendations",
        description:
          "Get personalized suggestions to improve your compliance program. These are based on your industry, role, and current usage.",
        position: "left" as const,
      },
      {
        id: "quick-start",
        targetSelector: '[data-tour-step="quick-start"]',
        title: "Quick Start Checklist",
        description:
          "Track your onboarding progress with industry-specific tasks. Complete these to get the most out of the platform.",
        position: "top" as const,
      },
      {
        id: "domain-zones",
        targetSelector: '[data-tour-step="domain-blockchain"]',
        title: "Domain Zones",
        description:
          "Features are organized by domain: Blockchain & Web3, Program Core, Automation & Intelligence, and Governance & Evidence.",
        position: "right" as const,
      },
      {
        id: "favorites",
        targetSelector: '[data-tour-step="favorites-section"]',
        title: "Favorites & Recent",
        description:
          "Pin your most-used features for quick access. Recent features appear automatically as you work.",
        position: "bottom" as const,
      },
      {
        id: "view-toggle",
        targetSelector: '[data-tour-step="view-toggle"]',
        title: "View Modes",
        description:
          "Switch between Grid and Expanded views. Expanded view shows more details for each domain at once.",
        position: "left" as const,
      },
    ],
  },
  adminOperations: {
    id: "admin-operations-tour",
    name: "Admin Operations Tour",
    steps: [
      {
        id: "platform-health",
        targetSelector: '[data-tour-step="platform-health"]',
        title: "Platform Health Monitoring",
        description:
          "Monitor real-time platform health metrics including uptime, API response times, error rates, and database performance. Critical issues appear immediately.",
        position: "bottom" as const,
      },
      {
        id: "customer-success",
        targetSelector: '[data-tour-step="customer-success"]',
        title: "Customer Success Metrics",
        description:
          "Track organization health, MRR, churn, at-risk customers, and tier distribution. Identify customers needing attention before they escalate.",
        position: "bottom" as const,
      },
      {
        id: "partner-performance",
        targetSelector: '[data-tour-step="partner-performance"]',
        title: "Partner Performance Analytics",
        description:
          "View reseller and partner metrics including client onboarding, commissions, and top performers. Use this data to optimize your partner program.",
        position: "left" as const,
      },
      {
        id: "system-operations",
        targetSelector: '[data-tour-step="system-operations"]',
        title: "System Operations Dashboard",
        description:
          "Monitor API usage, storage consumption, job status, and endpoint performance. Track infrastructure health and capacity planning.",
        position: "left" as const,
      },
      {
        id: "critical-alerts",
        targetSelector: '[data-tour-step="critical-alerts"]',
        title: "Critical Alerts Center",
        description:
          "All critical platform issues appear here categorized by severity. Alerts cover security, performance, customer health, and system issues.",
        position: "top" as const,
      },
      {
        id: "refresh-data",
        targetSelector: '[data-tour-step="refresh-button"]',
        title: "Real-time Updates",
        description:
          "Data refreshes automatically, but you can manually refresh anytime. Critical metrics update every 1-2 minutes automatically.",
        position: "left" as const,
      },
    ],
  },
  partnerOperations: {
    id: "partner-operations-tour",
    name: "Partner Operations Tour",
    steps: [
      {
        id: "client-pipeline",
        targetSelector: '[data-tour-step="client-pipeline"]',
        title: "Client Pipeline Management",
        description:
          "Track your client submissions from pending review through approval to active status. Monitor conversion rates and approval times.",
        position: "bottom" as const,
      },
      {
        id: "commissions",
        targetSelector: '[data-tour-step="commissions"]',
        title: "Commission Tracking",
        description:
          "View your total earnings, pending payouts, and next scheduled payout. Track your commission rate and payment history.",
        position: "bottom" as const,
      },
      {
        id: "performance",
        targetSelector: '[data-tour-step="performance"]',
        title: "Performance & Tier Progress",
        description:
          "Monitor your current tier status and progress toward the next level. Track deals closed and revenue generated to advance your partnership tier.",
        position: "left" as const,
      },
      {
        id: "training",
        targetSelector: '[data-tour-step="training"]',
        title: "Training & Certifications",
        description:
          "Complete required courses and maintain active certifications. Stay up-to-date with upcoming training sessions to enhance your partnership.",
        position: "left" as const,
      },
      {
        id: "partner-alerts",
        targetSelector: '[data-tour-step="partner-alerts"]',
        title: "Notifications & Alerts",
        description:
          "Stay informed about commission payouts, training requirements, deal updates, and other important partnership notifications.",
        position: "top" as const,
      },
    ],
  },
};
