import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { WorkflowContextPanel } from "@/components/dashboard/WorkflowContextPanel";
import { MegaDrawer } from "@/components/navigation/MegaDrawer";
import { CustomerSidebar } from "@/components/navigation/CustomerSidebar";
import { QuickActionsFAB } from "@/components/navigation/QuickActionsFAB";
import { Button } from "@/components/ui/button";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import {
  Command,
  ChevronLeft,
  ChevronRight,
  Search,
  Home,
  Share2,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { ShareAccessDialog } from "@/components/share/ShareAccessDialog";
import { ContextualHelpButton } from "@/components/help/ContextualHelp";
import NextSteps from "@/components/navigation/NextSteps";
import { FeatureDiscoveryBar } from "@/components/navigation/FeatureDiscoveryBar";
const halogateLogoUrl = "/images/halogate-logo.jpg";
import {
  featureRegistry,
  domainMeta,
  type FeatureDomain,
} from "@/lib/featureRegistry";
import { cn } from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const domainColors: Record<FeatureDomain, string> = {
  blockchain_web3: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  program_core: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  automation_intelligence: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  governance_evidence: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  system_services: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

interface MissionControlHeaderProps {
  onOpenCommand: () => void;
  onOpenShareDialog: () => void;
}

function MissionControlHeader({ onOpenCommand, onOpenShareDialog }: MissionControlHeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const showAdminLink = isPlatformStaff(user);
  const [location, setLocation] = useLocation();

  const currentFeature = featureRegistry.find(f => f.url === location);
  const isSubPage = location !== "/dashboard" && location !== "/mission-control" && location !== "/";
  const currentDomain = currentFeature?.domain;
  const domainInfo = currentDomain ? domainMeta[currentDomain] : null;

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/dashboard");
    }
  };

  return (
    <header className="flex items-center justify-between gap-3 px-3 h-12 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40" role="banner">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <SidebarTrigger data-testid="button-toggle-sidebar" aria-label="Toggle sidebar" className="shrink-0" />

        {isSubPage && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                data-testid="button-back"
                aria-label="Go back"
                className="shrink-0 h-8 w-8"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Go back</TooltipContent>
          </Tooltip>
        )}

        <Breadcrumb className="hidden sm:flex min-w-0">
          <BreadcrumbList className="flex-wrap gap-1">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/dashboard" className="flex items-center gap-1.5">
                  <Home className="h-3.5 w-3.5" />
                  <span className="text-sm">Home</span>
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {currentFeature && domainInfo && currentFeature.domain !== "system_services" && currentFeature.id !== "dashboard" && currentFeature.id !== "mission_control" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link 
                      href={`/features/${currentFeature.domain}`} 
                      className={cn("flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md border", domainColors[currentFeature.domain])}
                    >
                      {domainInfo.title}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}

            {currentFeature && currentFeature.id !== "dashboard" && currentFeature.id !== "mission_control" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate max-w-[200px] text-sm">
                    {currentFeature.shortTitle || currentFeature.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}

            {!currentFeature && location !== "/dashboard" && location !== "/" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate max-w-[200px] text-sm">
                    {location.split("/").pop()?.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || "Page"}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex sm:hidden items-center gap-1.5 min-w-0">
          {currentFeature && currentFeature.id !== "dashboard" && currentFeature.id !== "mission_control" ? (
            <span className="text-sm font-medium truncate">{currentFeature.shortTitle || currentFeature.title}</span>
          ) : (
            <span className="text-sm font-medium">Home</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 text-muted-foreground hidden sm:flex h-8 text-xs"
          onClick={onOpenCommand}
          data-testid="button-open-command"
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
          onClick={onOpenCommand}
          data-testid="button-open-command-mobile"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </Button>

        <ContextualHelpButton />

        {isAuthenticated && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onOpenShareDialog}
                data-testid="button-share-access"
                aria-label="Share platform access"
                className="h-8 w-8"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Share Access</TooltipContent>
          </Tooltip>
        )}

        {showAdminLink && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 h-8 text-xs"
            data-testid="button-admin-view"
          >
            <Link href="/halogate-admin">
              <Command className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Admin</span>
            </Link>
          </Button>
        )}

        <NotificationBell />
        <ThemeToggle />
      </div>
    </header>
  );
}

interface MissionControlLayoutProps {
  children: React.ReactNode;
}

function MissionControlLayoutInner({ children }: MissionControlLayoutProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [megaDrawerOpen, setMegaDrawerOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <MegaDrawer open={megaDrawerOpen} onClose={() => setMegaDrawerOpen(false)} />
      <KeyboardShortcuts />
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <CustomerSidebar onOpenMegaDrawer={() => setMegaDrawerOpen(true)} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <MissionControlHeader
          onOpenCommand={() => setCommandOpen(true)}
          onOpenShareDialog={() => setShareDialogOpen(true)}
        />
        <main id="main-content" className="flex-1 overflow-auto bg-muted/30 dark:bg-background" role="main">
          <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
            {children}
            <div className="mt-auto px-6 pb-6 space-y-4">
              <FeatureDiscoveryBar />
              <NextSteps />
            </div>
          </div>
        </main>
      </div>
      <QuickActionsFAB />
      <ShareAccessDialog open={shareDialogOpen} onOpenChange={setShareDialogOpen} />
      <WorkflowContextPanel />
    </>
  );
}

function getSidebarOpenFromCookie(): boolean {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("sidebar_state="));
  if (!match) return true;
  return match.split("=")[1] !== "false";
}

export function MissionControlLayout({ children }: MissionControlLayoutProps) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const defaultOpen = getSidebarOpenFromCookie();

  return (
    <SidebarProvider defaultOpen={defaultOpen} style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <MissionControlLayoutInner>{children}</MissionControlLayoutInner>
      </div>
    </SidebarProvider>
  );
}
