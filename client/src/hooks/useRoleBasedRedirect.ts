import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useAuth, isPlatformStaff, isReseller } from "@/hooks/use-auth";
import { useOnboarding } from "@/hooks/use-onboarding";

/**
 * Handles role-based landing redirects after authentication.
 * Extracted from App.tsx to isolate routing decision logic.
 *
 * Decision tree (in priority order):
 * 1. If a return-to URL was saved (e.g., before login redirect) → restore it
 * 2. If onboarding tour is pending and user isn't staff/reseller → send to guided tour
 * 3. If landing on "/" with no prior redirect → send to role-appropriate home
 *    - Platform staff → /halogate-admin
 *    - Reseller → /partners/portal
 *    - Incomplete onboarding → /guided-tour
 *    - Default → /dashboard
 */
export function useRoleBasedRedirect(): void {
  const [location, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { shouldRedirectToTour, isOnboardingComplete } = useOnboarding();
  const hasRedirectedRef = useRef(false);
  const hasOnboardingRedirectedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || user?.isDemo) return;

    const returnTo = sessionStorage.getItem("halogate_return_to");
    if (returnTo) {
      sessionStorage.removeItem("halogate_return_to");
      setLocation(returnTo);
      return;
    }

    if (
      shouldRedirectToTour &&
      !hasOnboardingRedirectedRef.current &&
      !isPlatformStaff(user) &&
      !isReseller(user)
    ) {
      hasOnboardingRedirectedRef.current = true;
      setLocation("/guided-tour");
      return;
    }

    if (location === "/" && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      if (isPlatformStaff(user)) {
        setLocation("/halogate-admin");
        return;
      }
      if (isReseller(user)) {
        setLocation("/partners/portal");
        return;
      }
      if (!isOnboardingComplete) {
        setLocation("/guided-tour");
        return;
      }
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, location, setLocation, isOnboardingComplete, shouldRedirectToTour]);
}
