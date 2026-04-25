import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PartnerSidebar } from "./PartnerSidebar";
import { RecentPagesBar } from "@/components/navigation/RecentPagesBar";
import { PageNavigation } from "@/components/navigation/PageNavigation";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { FocusModeBanner } from "@/components/ui/FocusModeToggle";
import { PartnerPageTracker } from "./PartnerPageTracker";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { PortalSwitcher } from "@/components/navigation/PortalSwitcher";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { openCommandPalette } from "@/components/ui/CommandInterface";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/hooks/usePageTitle";

interface PartnerLayoutProps {
  children: React.ReactNode;
}

export function PartnerLayout({ children }: PartnerLayoutProps) {
  usePageTitle();
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen w-full overflow-hidden bg-background relative">
        <PartnerSidebar />
        <div className="flex flex-col flex-1 overflow-hidden relative">
          <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border px-3 lg:px-5 h-12 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <SidebarTrigger
                className="h-8 w-8 shrink-0"
                data-testid="button-partner-sidebar-trigger"
              />
              <PageNavigation className="text-sm" />
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="hidden md:flex items-center gap-2 h-8 px-3 text-xs text-muted-foreground border-border hover:border-primary/30 hover:text-foreground transition-colors"
                onClick={openCommandPalette}
                data-testid="button-partner-search"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search...</span>
                <kbd className="ml-2 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  ⌘K
                </kbd>
              </Button>
              <PortalSwitcher variant="header" />
              <ThemeToggle />
              <NotificationBell />
            </div>
          </header>
          <FocusModeBanner />
          <main
            id="main-content"
            className="flex-1 overflow-auto bg-background relative z-10"
            role="main"
          >
            <RecentPagesBar portal="partner" />
            <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
              <div className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
                <PartnerPageTracker />
                <ErrorBoundary>{children}</ErrorBoundary>
              </div>
            </div>
          </main>
        </div>
        <KeyboardShortcuts />
      </div>
    </SidebarProvider>
  );
}
