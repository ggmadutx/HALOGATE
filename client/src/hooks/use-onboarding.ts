import { useCallback, useMemo, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "./use-auth";

const ONBOARDING_COMPLETE_KEY_PREFIX = "halogate_onboarding_complete";

function getOnboardingKey(userId: number | string | undefined): string {
  if (!userId) return ONBOARDING_COMPLETE_KEY_PREFIX;
  return `${ONBOARDING_COMPLETE_KEY_PREFIX}_${userId}`;
}

interface UserPreferencesData {
  onboardingComplete?: boolean;
  [key: string]: any;
}

export function useOnboarding() {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  const storageKey = useMemo(() => getOnboardingKey(user?.id), [user?.id]);

  const preferencesQuery = useQuery<UserPreferencesData | null>({
    queryKey: ["/api/user/preferences"],
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (onboardingComplete: boolean) => {
      return apiRequest("PATCH", "/api/user/preferences", { onboardingComplete });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
    },
  });

  const [isOnboardingComplete, setIsOnboardingComplete] = useState(() => {
    if (typeof window === "undefined") return true;
    if (!user?.id) return true;
    if (!isAuthenticated) {
      return localStorage.getItem(getOnboardingKey(user?.id)) === "true";
    }
    return true;
  });

  useEffect(() => {
    if (!user?.id) {
      setIsOnboardingComplete(true);
      return;
    }

    if (isAuthenticated && preferencesQuery.isFetched) {
      const serverValue = preferencesQuery.data?.onboardingComplete;
      if (serverValue !== undefined) {
        setIsOnboardingComplete(serverValue);
      } else {
        setIsOnboardingComplete(false);
      }
    } else if (!isAuthenticated) {
      if (typeof window === "undefined") return;
      const stored = localStorage.getItem(storageKey) === "true";
      setIsOnboardingComplete(stored);
    }
  }, [
    storageKey,
    user?.id,
    isAuthenticated,
    preferencesQuery.isFetched,
    preferencesQuery.data?.onboardingComplete,
  ]);

  const isNewUser = useMemo(() => {
    if (!user) return false;
    if (!user.createdAt) return false;
    const createdAt = new Date(user.createdAt);
    const now = new Date();
    const daysSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceCreation < 1 && !user.lastLoginAt;
  }, [user]);

  const shouldRedirectToTour = useMemo(() => {
    if (!isAuthenticated) return false;
    if (isOnboardingComplete) return false;
    const tourPaths = ["/guided-tour", "/first-30-days"];
    if (tourPaths.some((path) => location.startsWith(path))) return false;
    const publicPaths = ["/", "/login", "/pricing", "/request-demo", "/about"];
    if (publicPaths.includes(location)) return false;
    return true;
  }, [isAuthenticated, isOnboardingComplete, location]);

  const completeOnboarding = useCallback(() => {
    if (!user?.id) return;
    setIsOnboardingComplete(true);

    if (isAuthenticated) {
      updatePreferencesMutation.mutate(true);
    } else {
      localStorage.setItem(storageKey, "true");
    }

    setLocation("/mission-control");
  }, [setLocation, storageKey, user?.id, isAuthenticated, updatePreferencesMutation]);

  const skipOnboarding = useCallback(() => {
    if (!user?.id) return;
    setIsOnboardingComplete(true);

    if (isAuthenticated) {
      updatePreferencesMutation.mutate(true);
    } else {
      localStorage.setItem(storageKey, "true");
    }

    setLocation("/mission-control");
  }, [setLocation, storageKey, user?.id, isAuthenticated, updatePreferencesMutation]);

  const resetOnboarding = useCallback(() => {
    if (!user?.id) return;
    setIsOnboardingComplete(false);

    if (isAuthenticated) {
      updatePreferencesMutation.mutate(false);
    } else {
      localStorage.removeItem(storageKey);
    }
  }, [storageKey, user?.id, isAuthenticated, updatePreferencesMutation]);

  return {
    isOnboardingComplete,
    isNewUser,
    shouldRedirectToTour,
    completeOnboarding,
    skipOnboarding,
    resetOnboarding,
  };
}
