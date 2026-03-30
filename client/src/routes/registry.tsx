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
  return (
    <MissionControlLayout>
      <ErrorBoundary>
        {children}
      </ErrorBoundary>
    </MissionControlLayout>
  );
}

function HalogateAdminLayout({ children }: { children: React.ReactNode }) {
  usePageTitle();
  return (
    <AdminCommandCenter>
      <ErrorBoundary>
        {children}
      </ErrorBoundary>
    </AdminCommandCenter>
  );
}

function PartnerLayout({ children }: { children: React.ReactNode }) {
  usePageTitle();
  const [location] = useLocation();
  const currentPage = getPageByPath(location);
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <div className="partner-theme">
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <PartnerSidebar />
          <div className="flex flex-col flex-1 overflow-hidden bg-background">
            <a href="#main-content" className="skip-to-content">
              Skip to main content
            </a>
            <header className="flex items-center justify-between gap-4 px-4 h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
              <div className="flex items-center gap-3 min-w-0">
                <SidebarTrigger data-testid="button-partner-sidebar-toggle" aria-label="Toggle sidebar navigation" />
                <div className="hidden sm:flex items-center gap-1.5 min-w-0" data-testid="partner-header-breadcrumb">
                  <span className="text-sm text-muted-foreground shrink-0">Partner Portal</span>
                  {currentPage && currentPage.path !== "/partners/portal" && (
                    <>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                      <span className="text-sm font-medium text-foreground truncate" data-testid="partner-header-page-title">
                        {currentPage.shortTitle || currentPage.title}
                      </span>
                    </>
                  )}
                  {!currentPage && location !== "/partners/portal" && (
                    <>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                      <span className="text-sm font-medium text-foreground truncate">
                        {location.split("/").pop()?.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-muted-foreground hidden sm:flex h-8 text-xs"
                  onClick={() => openCommandPalette()}
                  data-testid="button-partner-open-command"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search...</span>
                  <kbd className="pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border bg-muted px-1 font-mono text-[10px] font-medium text-muted-foreground">
                    <span>{typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl+'}</span>K
                  </kbd>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:hidden h-8 w-8"
                  onClick={() => openCommandPalette()}
                  data-testid="button-partner-open-command-mobile"
                  aria-label="Search"
                >
                  <Search className="h-4 w-4" />
                </Button>
                <PartnerContextualHelpButton />
                <NotificationBell />
                <ThemeToggle />
              </div>
            </header>
            <main id="main-content" className="flex-1 overflow-auto bg-muted/30 dark:bg-background" role="main">
              <RecentPagesBar portal="partner" />
              <div className="p-4 sm:p-6">
              <PartnerPageTracker />
              <PageNavigation className="mb-4" />
              <ErrorBoundary>
                <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
                  {children}
                </div>
              </ErrorBoundary>
              </div>
            </main>
            <KeyboardShortcuts />
          </div>
        </div>
      </SidebarProvider>
    </div>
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
            <Route path="/training-center">{() => <Redirect to="/training" />}</Route>
            <Route component={NotFound} />
          </Switch>
        </Suspense>

      </AuthenticatedLayout>
    </OnboardingGuard>
  );
}

export function HalogateAdminRouter() {
  return (
    <HalogateAdminLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          {adminRoutes.map(renderRoute)}
          <Route><Redirect to="/halogate-admin" /></Route>
        </Switch>
      </Suspense>
    </HalogateAdminLayout>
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
