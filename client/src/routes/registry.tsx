import { Suspense } from "react";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { PremiumGate } from "@/components/ui/PremiumGate";
import { AuditDisclaimerGuard } from "@/components/audit/AuditDisclaimerGuard";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { MissionControlLayout } from "@/components/dashboard/MissionControlLayout";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PartnerSidebar } from "@/components/partner/PartnerSidebar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { PageNavigation } from "@/components/navigation/PageNavigation";
import { PartnerLayout } from "@/components/partner/PartnerLayout";
import { PartnerContextualHelpButton } from "@/components/partner/PartnerContextualHelp";
import { PartnerPageTracker } from "@/components/partner/PartnerPageTracker";
import { RecentPagesBar } from "@/components/navigation/RecentPagesBar";
import { openCommandPalette } from "@/components/ui/CommandInterface";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { getPageByPath } from "@/lib/pageIndex";
import { usePageTitle } from "@/hooks/usePageTitle";
import { Button } from "@/components/ui/button";
import { Search, ChevronRight } from "lucide-react";
import AdminCommandCenter from "@/components/admin/AdminCommandCenter";

import { useAuth, isReseller, isPlatformStaff } from "@/hooks/use-auth";

import {
  publicRoutes,
  authenticatedRoutes,
  adminRoutes,
  partnerRoutes,
  protectedRedirectPaths,
  NotFound,
} from "./index";
import type { RouteConfig } from "./index";
import type { PremiumFeature } from "@shared/schema";

function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 animate-in fade-in duration-500">
      <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  usePageTitle();
  return (
    <MissionControlLayout>
      <ErrorBoundary>
        {children}
      </ErrorBoundary>
    </MissionControlLayout>
  );
}

function PlatformAdminLayout({ children }: { children: React.ReactNode }) {
  usePageTitle();
  return (
    <AdminCommandCenter>
      <ErrorBoundary>
        {children}
      </ErrorBoundary>
    </AdminCommandCenter>
  );
}


function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="space-y-4 text-center">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }
  
  if (user?.isDemo) {
    return <>{children}</>;
  }

  if (!user?.orgProfileId && !location.startsWith("/lifecycle/onboarding")) {
    return <Redirect to="/lifecycle/onboarding" />;
  }
  
  return <>{children}</>;
}

function renderRoute(route: RouteConfig) {
  if (route.redirectTo) {
    return (
      <Route key={route.path} path={route.path}>
        {() => <Redirect to={route.redirectTo!} />}
      </Route>
    );
  }

  const Component = route.component;
  
  if (route.premiumFeature) {
    return (
      <Route key={route.path} path={route.path}>
        {() => (
          <PremiumGate feature={route.premiumFeature as PremiumFeature}>
            <Component />
          </PremiumGate>
        )}
      </Route>
    );
  }
  
  if (route.auditDisclaimer) {
    return (
      <Route key={route.path} path={route.path}>
        {() => (
          <AuditDisclaimerGuard context="feature_access">
            <Component />
          </AuditDisclaimerGuard>
        )}
      </Route>
    );
  }
  
  return <Route key={route.path} path={route.path} component={Component} />;
}

export function PublicRouter() {
  return (
    <ErrorBoundary>
    <Suspense fallback={<PageLoader />}>
      <Switch>
        {publicRoutes.map(renderRoute)}
        {protectedRedirectPaths.map((path) => (
          <Route key={path} path={path}>
            {() => {
              sessionStorage.setItem("halogate_return_to", path);
              window.location.href = "/login";
              return null;
            }}
          </Route>
        ))}
        <Route path="/guides">
          {() => {
            window.location.href = "/guidance";
            return null;
          }}
        </Route>
        <Route path="/guidance/:topic">
          {() => {
            sessionStorage.setItem("halogate_return_to", window.location.pathname);
            window.location.href = "/login";
            return null;
          }}
        </Route>
        <Route path="/partners/portal">
          {() => {
            sessionStorage.setItem("halogate_return_to", "/partners/portal");
            window.location.href = "/login";
            return null;
          }}
        </Route>
        <Route path="/partners/:rest*">
          {() => {
            sessionStorage.setItem("halogate_return_to", window.location.pathname);
            window.location.href = "/login";
            return null;
          }}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Suspense>
    </ErrorBoundary>
  );
}

export function AuthenticatedRouter() {
  return (
    <OnboardingGuard>
      <AuthenticatedLayout>
        <Suspense fallback={<PageLoader />}>
          <Switch>
            {authenticatedRoutes.map(renderRoute)}
            <Route path="/compliance">{() => <Redirect to="/certifications" />}</Route>
            <Route path="/training-center">{() => <Redirect to="/training" />}</Route>
            <Route component={NotFound} />
          </Switch>
        </Suspense>

      </AuthenticatedLayout>
    </OnboardingGuard>
  );
}

export function PlatformAdminRouter() {
  return (
    <PlatformAdminLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          {adminRoutes.map(renderRoute)}
          <Route path="/halogate-admin" component={adminRoutes.find(r => r.path === "/halogate-admin")?.component || adminRoutes[0].component} />
          <Route><Redirect to="/halogate-admin" /></Route>
        </Switch>
      </Suspense>
    </PlatformAdminLayout>
  );
}

export function PartnerRouter() {
  return (
    <PartnerLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          {partnerRoutes.map(renderRoute)}
          <Route path="/partners"><Redirect to="/partners/portal" /></Route>
          <Route><Redirect to="/partners/portal" /></Route>
        </Switch>
      </Suspense>
    </PartnerLayout>
  );
}
