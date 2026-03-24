import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { WorkflowContextPanel } from "@/components/dashboard/WorkflowContextPanel";
import { MegaDrawer } from "@/components/navigation/MegaDrawer";
import { Button } from "@/components/ui/button";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import {
  Command,
  ChevronLeft,
  ChevronRight,
  Search,
  Home,
  Menu,
  Share2,
} from "lucide-react";
import { ShareAccessDialog } from "@/components/share/ShareAccessDialog";
const halogateLogoUrl = "/images/halogate-logo.jpg";
import {
  featureRegistry,
  domainMeta,
  type FeatureDomain,
} from "@/lib/featureRegistry";
import { FeatureDiscoveryBar } from "@/components/navigation/FeatureDiscoveryBar";
import NextSteps from "@/components/navigation/NextSteps";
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

const domainColors: Record<FeatureDomain, string> = {
  blockchain_web3: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  program_core: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  automation_intelligence: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  governance_evidence: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  system_services: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

interface MissionControlHeaderProps {
  onOpenCommand: () => void;
  onOpenMegaDrawer: () => void;
  onOpenShareDialog: () => void;
}

function MissionControlHeader({ onOpenCommand, onOpenMegaDrawer, onOpenShareDialog }: MissionControlHeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const showAdminLink = isPlatformStaff(user);
  const [location, setLocation] = useLocation();

  // Find current feature
  const currentFeature = featureRegistry.find(f => f.url === location);
  
  // Determine if we're on a sub-page (not dashboard or mission control)
  const isSubPage = location !== "/dashboard" && location !== "/mission-control" && location !== "/";
  
  // Get domain info for breadcrumb
  const currentDomain = currentFeature?.domain;
  const domainInfo = currentDomain ? domainMeta[currentDomain] : null;

  const handleBack = () => {
    // If we have browser history, go back; otherwise go to dashboard
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/dashboard");
    }
  };

  return (
    <header className="flex items-center justify-between gap-4 px-4 h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50" role="banner">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Tooltip>
          <TooltipTrigger asChild><Button
              variant="ghost"
              size="icon"
              onClick={onOpenMegaDrawer}
              data-testid="button-open-mega-drawer"
              aria-label="Open navigation menu"
              className="shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button></TooltipTrigger>
          <TooltipContent>Navigation Menu</TooltipContent>
        </Tooltip>

        {isSubPage && (
          <Tooltip>
            <TooltipTrigger asChild><Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                data-testid="button-back"
                aria-label="Go back"
                className="shrink-0"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button></TooltipTrigger>
            <TooltipContent>Go back</TooltipContent>
          </Tooltip>
        )}

        <Breadcrumb className="hidden sm:flex min-w-0">
          <BreadcrumbList className="flex-wrap">
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link href="/mission-control" className="flex items-center gap-1.5">
                  <img
                    src={halogateLogoUrl}
                    alt="Halogate"
                    className="h-6 w-6 rounded-md object-cover"
                  />
                  <span className="hidden md:inline font-medium">Halogate</span>
                </Link></BreadcrumbLink>
            </BreadcrumbItem>
            
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {location === "/mission-control" || location === "/" ? (
                <BreadcrumbPage className="flex items-center gap-1.5">
                  <Home className="h-3.5 w-3.5" />
                  <span>Home</span>
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild><Link href="/mission-control" className="flex items-center gap-1.5">
                    <Home className="h-3.5 w-3.5" />
                    <span>Home</span>
                  </Link></BreadcrumbLink>
              )}
            </BreadcrumbItem>
            
            {currentFeature && domainInfo && currentFeature.domain !== "system_services" && currentFeature.id !== "dashboard" && currentFeature.id !== "mission_control" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild><Link 
                      href={`/features/${currentFeature.domain}`} 
                      className={cn("flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md border", domainColors[currentFeature.domain])}
                    >
                      {domainInfo.title}
                    </Link></BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            
            {currentFeature && currentFeature.id !== "dashboard" && currentFeature.id !== "mission_control" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate max-w-[200px]">
                    {currentFeature.shortTitle || currentFeature.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
            
            {!currentFeature && location !== "/dashboard" && location !== "/" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate max-w-[200px]">
                    {location.split("/").pop()?.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || "Page"}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        {/* Mobile: Show logo > Home > current page */}
        <div className="flex sm:hidden items-center gap-1.5 min-w-0">
          <Link href="/mission-control">
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-7 w-7 rounded-md object-cover shrink-0"
            />
          </Link>
          <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          {location === "/mission-control" || location === "/" ? (
            <span className="text-sm font-medium flex items-center gap-1">
              <Home className="h-3.5 w-3.5" />
              Home
            </span>
          ) : (
            <>
              <Link href="/mission-control" className="text-sm text-muted-foreground flex items-center gap-1">
                <Home className="h-3.5 w-3.5" />
                Home
              </Link>
              {currentFeature && currentFeature.id !== "mission_control" && (
                <>
                  <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium truncate">{currentFeature.shortTitle || currentFeature.title}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 text-muted-foreground hidden sm:flex"
          onClick={onOpenCommand}
          data-testid="button-open-command"
        >
          <Search className="h-4 w-4" />
          <span>Search...</span>
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <span className="text-xs">{typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl+'}</span>K
          </kbd></Button>

        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden"
          onClick={onOpenCommand}
          data-testid="button-open-command-mobile"
          aria-label="Search"
        >
          <Search className="h-5 w-5" />
        </Button>

        {isAuthenticated && (
          <Tooltip>
            <TooltipTrigger asChild><Button
                variant="ghost"
                size="icon"
                onClick={onOpenShareDialog}
                data-testid="button-share-access"
                aria-label="Share platform access"
              >
                <Share2 className="h-5 w-5" />
              </Button></TooltipTrigger>
            <TooltipContent>Share Access</TooltipContent>
          </Tooltip>
        )}

        {showAdminLink && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-2"
            data-testid="button-admin-view"
          ><Link href="/halogate-admin">
              <Command className="h-4 w-4" />
              <span className="hidden md:inline">Admin</span>
            </Link></Button>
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

export function MissionControlLayout({ children }: MissionControlLayoutProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [megaDrawerOpen, setMegaDrawerOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

  // Listen for Ctrl+K to open command palette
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
      <div className="flex flex-col h-screen w-full">
        <MissionControlHeader
          onOpenCommand={() => setCommandOpen(true)}
          onOpenMegaDrawer={() => setMegaDrawerOpen(true)}
          onOpenShareDialog={() => setShareDialogOpen(true)}
        />
        <FeatureDiscoveryBar />
        <NextSteps />
        <main id="main-content" className="flex-1 overflow-auto bg-muted/30 dark:bg-background" role="main">
          <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
            {children}
          </div>
        </main>
      </div>
      <ShareAccessDialog open={shareDialogOpen} onOpenChange={setShareDialogOpen} />
      {/* WorkflowContextPanel uses fixed/absolute positioning and renders as overlay */}
      <WorkflowContextPanel />
    </>
  );
}
