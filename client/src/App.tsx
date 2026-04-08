import { useEffect, useRef, useState } from "react";
import { useLocation, Redirect } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { AccessibilityProvider } from "@/hooks/useAccessibility";
import { GlobalAlertProvider } from "@/hooks/useGlobalAlerts";
import { RouteAnnouncer } from "@/components/navigation/RouteAnnouncer";
import { FocusModeProvider } from "@/hooks/useFocusMode";
import { BridgeProvider } from "@/hooks/useBridge";
import { PageTransition } from "@/components/navigation/PageTransition";
import { CommandInterface } from "@/components/ui/CommandInterface";
import { VersionCheck } from "@/components/ui/VersionCheck";
import { useAuth, isPlatformStaff, isReseller, canAccessPlatformAdmin, canAccessPartnerPortal, canAccessMainApp } from "@/hooks/use-auth";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { usePageTracking } from "@/hooks/use-analytics";
import { DemoExplorer } from "@/components/demo/DemoExplorer";
import { useOnboarding } from "@/hooks/use-onboarding";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle, Loader2, FileSignature } from "lucide-react";
import { publicAuthenticatedPaths } from "@/routes";
import {
  PublicRouter,
  AuthenticatedRouter,
  PlatformAdminRouter,
  PartnerRouter,
} from "@/routes/registry";

function AppContent() {
  usePageTracking();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { shouldRedirectToTour, isOnboardingComplete } = useOnboarding();
  const [location, setLocation] = useLocation();
  const isAdminRoute = location.startsWith("/halogate-admin") || location.startsWith("/admin");
  const publicPartnerPaths = ["/partners/apply", "/partners/showcase", "/partner-program"];
  const isPartnerRoute = location.startsWith("/partners") && !publicPartnerPaths.some(p => location.startsWith(p));
  const hasRedirectedRef = useRef(false);
  const hasOnboardingRedirectedRef = useRef(false);
  const [demoReconnecting, setDemoReconnecting] = useState(false);
  const [demoExpired, setDemoExpired] = useState(false);
  const demoReconnectAttemptedRef = useRef(false);

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.isDemo) return;
      const returnTo = sessionStorage.getItem("halogate_return_to");
      if (returnTo) {
        sessionStorage.removeItem("halogate_return_to");
        // Remove the forced redirect from /dashboard to /mission-control
        setLocation(returnTo);
        return;
      }
      
      // Removed the /dashboard to /mission-control redirect
      
      if (shouldRedirectToTour && !hasOnboardingRedirectedRef.current && !isPlatformStaff(user) && !isReseller(user)) {
        hasOnboardingRedirectedRef.current = true;
        setLocation("/guided-tour");
        return;
      }
      
      // Primary role-based landing logic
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
        // Change default landing from /mission-control to /dashboard
        setLocation("/dashboard");
        return;
      }
    }
  }, [isAuthenticated, user, location, setLocation, isOnboardingComplete, shouldRedirectToTour]);


  useEffect(() => {
    if (isLoading || isAuthenticated || demoReconnectAttemptedRef.current) return;

    const savedToken = localStorage.getItem("halogate_demo_token");
    if (!savedToken) return;

    demoReconnectAttemptedRef.current = true;
    setDemoReconnecting(true);

    (async () => {
      try {
        await apiRequest("POST", `/api/demo-access/enter/${savedToken}`);
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      } catch {
        localStorage.removeItem("halogate_demo_token");
        setDemoExpired(true);
      } finally {
        setDemoReconnecting(false);
      }
    })();
  }, [isLoading, isAuthenticated]);

  useEffect(() => {
    if (user?.role === 'auditor') {
      document.body.classList.add("auditor-mode");
    } else {
      document.body.classList.remove("auditor-mode");
    }
    return () => {
      document.body.classList.remove("auditor-mode");
    };
  }, [user?.role]);

  if (isLoading || demoReconnecting) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="space-y-4 text-center">
          {demoReconnecting ? (
            <>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-demo-reconnecting">Reconnecting to your demo session...</p>
            </>
          ) : (
            <>
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-4 w-32 mx-auto" />
            </>
          )}
        </div>
      </div>
    );
  }

  if (demoExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4" data-testid="demo-expired-page">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle data-testid="text-demo-expired-title">Demo Session Expired</CardTitle>
            <CardDescription data-testid="text-demo-expired-description">
              Your demo session has expired or been revoked. Please request a new link from the person who shared it with you.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <Button
              onClick={() => { setDemoExpired(false); window.location.href = "/"; }}
              className="w-full"
              data-testid="button-demo-expired-home"
            >
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAuthenticated) {
    if (user?.isDemo) {
      return (
        <>
          <DemoModeBanner label={user.demoLabel} />
          <AuthenticatedRouter />
          <DemoExplorer
            demoLabel={user.demoLabel}
            demoScenario={user.demoScenario}
            demoScenarioMeta={user.demoScenarioMeta}
          />
        </>
      );
    }

    if (isAdminRoute) {
      if (canAccessPlatformAdmin(user)) {
        return <PlatformAdminRouter />;
      }
      return <Redirect to="/" />;
    }
    
    if (isPartnerRoute) {
      if (canAccessPartnerPortal(user)) {
        return <PartnerRouter />;
      }
      return <Redirect to="/" />;
    }
    
    if (location === "/integrations") {
      return <PublicRouter />;
    }
    if (publicAuthenticatedPaths.some(path => location === path || (path !== "/" && location.startsWith(path + "/")))) {
      return <PublicRouter />;
    }
    
    if (canAccessMainApp(user)) {
      return (
        <>
          <AuthenticatedRouter />
          {user?.role === 'auditor' && (
            <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t border-green-500/30 p-2 flex items-center justify-center gap-2 shadow-lg animate-in slide-in-from-bottom-5">
              <FileSignature className="h-4 w-4 text-green-500" />
              <span className="text-xs font-mono font-medium tracking-tight">
                Verification Signature: This view is a real-time reflection of the Hardened Data Layer (RLS & BYOK Active). Operations are Read-Only.
              </span>
            </div>
          )}
        </>
      );
    }
    
    if (isReseller(user)) {
      return <Redirect to="/partners/portal" />;
    }
    
    return <Redirect to="/" />;
  }

  if (isAdminRoute || isPartnerRoute) {
    sessionStorage.setItem("halogate_return_to", location);
    window.location.href = "/login";
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="space-y-4 text-center">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  return <PublicRouter />;
}

import { SimpleErrorBoundary } from "@/components/ui/error-boundary";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GlobalAlertProvider>
        <AccessibilityProvider>
          <ThemeProvider>
            <FocusModeProvider>
              <BridgeProvider>
                <TooltipProvider>
                  <SimpleErrorBoundary>
                    <a 
                      href="#main-content" 
                      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    >
                      Skip to Main Content
                    </a>
                    <RouteAnnouncer />
                    <PageTransition>
                      <AppContent />
                    </PageTransition>
                  </SimpleErrorBoundary>
                  <Toaster />
                  <CommandInterface />
                  <VersionCheck />
                </TooltipProvider>
              </BridgeProvider>
            </FocusModeProvider>
          </ThemeProvider>
        </AccessibilityProvider>
      </GlobalAlertProvider>
    </QueryClientProvider>
  );
}

export default App;
