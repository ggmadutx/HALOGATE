import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { CustomerSidebar } from "@/components/navigation/CustomerSidebar";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { PageNavigation } from "@/components/navigation/PageNavigation";
import { RecentPagesBar } from "@/components/navigation/RecentPagesBar";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { FocusModeBanner, FocusModeToggle } from "@/components/ui/FocusModeToggle";
import { PortalSwitcher } from "@/components/navigation/PortalSwitcher";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { openCommandPalette } from "@/components/ui/CommandInterface";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import { useFocusMode } from "@/hooks/useFocusMode";
import { Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkflowContextPanel } from "@/components/dashboard/WorkflowContextPanel";
import { GriotFAB } from "@/components/dashboard/GriotFAB";

function SidebarFocusCollapser() {
  const { focusMode } = useFocusMode();
  const { setOpen } = useSidebar();
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;
  useEffect(() => { setOpenRef.current(!focusMode); }, [focusMode]);
  return null;
}

interface MissionControlLayoutProps {
  children: React.ReactNode;
}

export function MissionControlLayout({ children }: MissionControlLayoutProps) {
  const { user } = useAuth();
  const { focusMode } = useFocusMode();
  const showAdminLink = isPlatformStaff(user);

  return (
    <SidebarProvider defaultOpen={true} className="h-screen overflow-hidden">
      <SidebarFocusCollapser />
      <ErrorBoundary fallback={null}>
        <CustomerSidebar onOpenMegaDrawer={() => {}} />
      </ErrorBoundary>
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border px-3 lg:px-5 h-12 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {!focusMode && (
              <SidebarTrigger
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                data-testid="button-sidebar-toggle"
              />
            )}
            <PageNavigation className="text-sm" />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="hidden md:flex items-center gap-2 h-8 px-3 text-xs text-muted-foreground border-border hover:border-primary/30 hover:text-foreground transition-colors"
              onClick={openCommandPalette}
              data-testid="button-search"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search...</span>
              <kbd className="ml-2 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-8 w-8 text-muted-foreground"
              onClick={openCommandPalette}
              data-testid="button-search-mobile"
            >
              <Search className="h-4 w-4" />
            </Button>
            {showAdminLink && !focusMode && (
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground" data-testid="link-admin">
                <Link href="/halogate-admin">
                  <Settings className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Admin</span>
                </Link>
              </Button>
            )}
            {!focusMode && (
              <span className="hidden sm:flex items-center">
                <div className="h-4 w-px bg-border mx-0.5" />
                <PortalSwitcher variant="header" />
              </span>
            )}
            <span className="hidden sm:flex"><FocusModeToggle /></span>
            <span className="hidden sm:flex"><ThemeToggle /></span>
            <NotificationBell />
          </div>
        </header>
        <FocusModeBanner />
        <main
          id="main-content"
          className="flex-1 overflow-auto bg-background relative z-10"
          role="main"
        >
          {!focusMode && <RecentPagesBar portal="customer" />}
          <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
            <div className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
      <KeyboardShortcuts />
      <WorkflowContextPanel />
      <GriotFAB />
    </SidebarProvider>
  );
}
