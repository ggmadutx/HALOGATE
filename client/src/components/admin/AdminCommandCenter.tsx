import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { RecentPagesBar } from "@/components/navigation/RecentPagesBar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Activity,
  HeartPulse,
  Database,
  BookOpen,
  Bell,
  Key,
  Scale,
  UserPlus2,
  Mail,
  Building2,
  MessageSquare,
  Handshake,
  UserPlus,
  BarChart3,
  TrendingUp,
  Search,
  Settings,
  LogOut,
  User,
  ChevronDown,
  ListChecks,
  Command,
  AlertTriangle,
  Target,
  Eye,
  Users,
  ClipboardList,
  Globe,
  LifeBuoy,
  Workflow,
  DollarSign,
  FileText,
  Layers,
  Menu,
  X,
  Network,
  Link2,
  Share2,
  Bot,
  Zap,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { PageNavigation } from "@/components/navigation/PageNavigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ShareAccessDialog } from "@/components/share/ShareAccessDialog";
import { useAdminArchetype } from "@/hooks/useAdminArchetype";
import { isAdminSidebarGroupRelevant } from "@/lib/adminArchetypes";
import { AdminContextualHelpButton } from "@/components/admin/AdminContextualHelp";
import { AdminPageTracker } from "@/components/admin/AdminPageTracker";
import { AdminJourneyCompact } from "@/components/admin/AdminArchetypeSelector";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface SystemStatus {
  name: string;
  status: "healthy" | "warning" | "error" | "unknown";
}

const systemStatuses: SystemStatus[] = [
  { name: "Platform", status: "healthy" },
  { name: "KMS", status: "healthy" },
  { name: "Pulse", status: "healthy" },
  { name: "Tenants", status: "warning" },
];

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface IntentGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const intentGroups: IntentGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/halogate-admin", icon: LayoutDashboard },
      { title: "Pre-Flight Check", url: "/halogate-admin/pre-flight", icon: Target },
      { title: "Mandatory Rules", url: "/halogate-admin/mandatory-rules", icon: ListChecks },
      { title: "Audit Package", url: "/halogate-admin/audit-package", icon: FileText },
      { title: "Findings", url: "/halogate-admin/findings", icon: AlertTriangle },
    ],
  },
  {
    id: "governance",
    label: "Governance & Policy",
    items: [
      { title: "Policies", url: "/halogate-admin/policies", icon: FileText },
      { title: "Governance Sign-Off", url: "/halogate-admin/governance-signoff", icon: ClipboardList },
      { title: "Statement of Applicability", url: "/halogate-admin/soa", icon: ClipboardList },
      { title: "Legal Documents", url: "/halogate-admin/legal", icon: Scale },
    ],
  },
  {
    id: "risk",
    label: "Risk & Controls",
    items: [
      { title: "Risk Register", url: "/halogate-admin/risk-register", icon: AlertTriangle },
      { title: "Controls Library", url: "/halogate-admin/controls-library", icon: ListChecks },
      { title: "RCSA Controls", url: "/halogate-admin/rcsa-controls", icon: ListChecks },
      { title: "ISO Gap Analysis", url: "/halogate-admin/iso-gap-analysis", icon: Target },
      { title: "Access Reviews", url: "/halogate-admin/access-reviews", icon: Eye },
      { title: "Change Management", url: "/halogate-admin/change-management", icon: Activity },
      { title: "Data Transfers", url: "/halogate-admin/data-transfers", icon: Globe },
    ],
  },
  {
    id: "evidence",
    label: "Evidence & Security",
    items: [
      { title: "Chain Evidence", url: "/halogate-admin/chain-evidence", icon: Link2 },
      { title: "Bitcoin Anchoring", url: "/halogate-admin/bitcoin-anchoring", icon: Activity },
      { title: "Audit Log", url: "/halogate-admin/audit-log", icon: Database },
      { title: "KMS", url: "/halogate-admin/kms", icon: Key },
      { title: "Custody Oversight", url: "/halogate-admin/custody-oversight", icon: Scale },
    ],
  },
  {
    id: "customers",
    label: "Customer Operations",
    items: [
      { title: "Organizations", url: "/halogate-admin/organizations", icon: Building2 },
      { title: "Client Onboarding", url: "/halogate-admin/onboarding", icon: UserPlus2 },
      { title: "Tenant Health", url: "/halogate-admin/tenant-health", icon: HeartPulse },
      { title: "Customer Health", url: "/halogate-admin/customer-health", icon: HeartPulse },
      { title: "Helpdesk", url: "/halogate-admin/helpdesk", icon: LifeBuoy },
      { title: "Escalations", url: "/halogate-admin/escalations", icon: AlertTriangle },
      { title: "Sanctions Screening", url: "/halogate-admin/sanctions", icon: Globe },
      { title: "Communications", url: "/halogate-admin/communications", icon: Mail },
    ],
  },
  {
    id: "product",
    label: "Product & Content",
    items: [
      { title: "Frameworks", url: "/halogate-admin/frameworks", icon: Layers },
      { title: "Templates", url: "/halogate-admin/template-landscape", icon: Layers },
      { title: "Content Studio", url: "/halogate-admin/template-content-studio", icon: FileText },
      { title: "Workflow Builder", url: "/halogate-admin/workflow-builder", icon: Workflow },
      { title: "Questionnaires", url: "/halogate-admin/questionnaires", icon: ClipboardList },
      { title: "Diagrams", url: "/halogate-admin/diagrams", icon: Network },
      { title: "AI Trust & Governance", url: "/halogate-admin/ai-trust-governance", icon: Bot },
    ],
  },
  {
    id: "partners",
    label: "Partners & Revenue",
    items: [
      { title: "Partners", url: "/halogate-admin/partners", icon: Handshake },
      { title: "Partner Applications", url: "/halogate-admin/partner-applications", icon: UserPlus },
      { title: "Partner Analytics", url: "/halogate-admin/partner-analytics", icon: TrendingUp },
      { title: "Commissions", url: "/halogate-admin/commissions", icon: DollarSign },
      { title: "Billing", url: "/halogate-admin/billing", icon: DollarSign },
      { title: "Demo Management", url: "/halogate-admin/demo-requests", icon: MessageSquare },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { title: "Staff & IAM", url: "/halogate-admin/staff", icon: Users },
      { title: "Infrastructure", url: "/halogate-admin/infrastructure", icon: Network },
      { title: "Ops Manual", url: "/halogate-admin/ops-manual", icon: BookOpen },
      { title: "Ops Center", url: "/halogate-admin/ops-center", icon: Activity },
      { title: "Cache Monitoring", url: "/halogate-admin/cache-monitoring", icon: Database },
      { title: "Bulk Operations", url: "/halogate-admin/bulk-operations", icon: Database },
      { title: "Pulse Automation", url: "/halogate-admin/pulse", icon: Zap },
      { title: "Throttle", url: "/halogate-admin/throttle", icon: Activity },
      { title: "AI Monitoring", url: "/halogate-admin/ai-monitoring", icon: Bot },
      { title: "Auth Analytics", url: "/halogate-admin/auth-analytics", icon: Key },
      { title: "Analytics", url: "/halogate-admin/portal-analytics", icon: BarChart3 },
      { title: "Training Admin", url: "/halogate-admin/training-admin", icon: BookOpen },
      { title: "Settings", url: "/halogate-admin/settings", icon: Settings },
      { title: "API Docs", url: "/halogate-admin/api-docs", icon: FileText },
      { title: "Profile", url: "/halogate-admin/profile", icon: User },
    ],
  },
];

function StatusIndicator({ status }: { status: SystemStatus }) {
  const colorClasses = {
    healthy: "bg-emerald-400 shadow-emerald-400/50",
    warning: "bg-amber-400 shadow-amber-400/50",
    error: "bg-red-400 shadow-red-400/50",
    unknown: "bg-gray-400 shadow-gray-400/50",
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild><div
          className={`h-2.5 w-2.5 rounded-full ${colorClasses[status.status]} shadow-[0_0_8px_2px]`}
          data-testid={`status-indicator-${status.name.toLowerCase()}`}
        /></TooltipTrigger>
      <TooltipContent>
        <p className="text-xs">
          {status.name}: <span className="capitalize">{status.status}</span>
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

interface AdminCommandCenterProps {
  children: React.ReactNode;
}

export default function AdminCommandCenter({ children }: AdminCommandCenterProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const [activeGroup, setActiveGroup] = useState<string | null>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { selectedArchetype, showAllFeatures, setShowAllFeatures } = useAdminArchetype();

  const filteredIntentGroups = intentGroups.filter((group) =>
    showAllFeatures || !selectedArchetype
      ? true
      : isAdminSidebarGroupRelevant(group.id, selectedArchetype)
  );

  useEffect(() => {
    if (activeGroup && !filteredIntentGroups.some((g) => g.id === activeGroup)) {
      setActiveGroup(filteredIntentGroups[0]?.id ?? null);
    }
  }, [filteredIntentGroups.length, activeGroup, selectedArchetype, showAllFeatures]);

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const isItemActive = (url: string) => {
    return location === url || location.startsWith(url + "/");
  };

  const toggleGroup = (groupId: string) => {
    setActiveGroup(activeGroup === groupId ? null : groupId);
  };

  const activeItems = filteredIntentGroups.find((g) => g.id === activeGroup)?.items || [];

  return (
    <div className="admin-theme flex flex-col min-h-screen bg-background">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <header
        className="sticky top-0 z-50 flex items-center justify-between gap-2 md:gap-4 px-3 md:px-4 h-14 border-b bg-sidebar/95 backdrop-blur supports-[backdrop-filter]:bg-sidebar/80 border-border"
        data-testid="header-systems-bar"
      >
        <div className="flex items-center gap-2 md:gap-3">
          {/* Mobile menu button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild><Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                data-testid="button-admin-mobile-menu"
               aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button></SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SheetHeader className="p-4 border-b">
                <SheetTitle className="flex items-center gap-2">
                  <img
                    src={halogateLogoUrl}
                    alt="Halogate Admin"
                    className="h-6 w-6 rounded-md object-cover"
                  />
                  Admin Portal
                </SheetTitle>
              </SheetHeader>
              <div className="py-4 overflow-y-auto max-h-[calc(100vh-140px)]">
                {selectedArchetype && (
                  <div className="px-4 pb-3 mb-2 border-b">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="admin-mobile-show-all" className="text-xs text-muted-foreground">Show all sections</Label>
                      <Switch
                        id="admin-mobile-show-all"
                        checked={showAllFeatures}
                        onCheckedChange={setShowAllFeatures}
                        data-testid="switch-admin-mobile-show-all"
                      />
                    </div>
                    <AdminJourneyCompact />
                  </div>
                )}
                {filteredIntentGroups.map((group) => (
                  <div key={group.id} className="mb-4">
                    <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      const isActive = isItemActive(item.url);
                      return (
                        <Button
                          key={item.title}
                          variant="ghost"
                          asChild
                          className={`w-full justify-start gap-3 px-4 h-10 rounded-none ${
                            isActive
                              ? "text-primary bg-primary/10 font-medium"
                              : "text-muted-foreground"
                          }`}
                          data-testid={`mobile-link-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                        ><Link
                            href={item.url}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <item.icon className="h-4 w-4" />
                            {item.title}
                          </Link></Button>
                      );
                    })}
                  </div>
                ))}
              </div>
              {/* Switch Portal section for mobile */}
              <div className="border-t p-4">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Switch Portal
                </div>
                <div className="space-y-1">
                  <Button
                    variant="ghost"
                    asChild
                    className="w-full justify-start gap-3 h-10"
                    data-testid="mobile-link-landing"
                  ><Link href="/" onClick={() => setMobileMenuOpen(false)}>
                      <Globe className="h-4 w-4" />
                      Landing Page
                    </Link></Button>
                  <Button
                    variant="ghost"
                    asChild
                    className="w-full justify-start gap-3 h-10"
                    data-testid="mobile-link-customer-portal"
                  ><Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      <Building2 className="h-4 w-4" />
                      Customer Portal
                    </Link></Button>
                  <Button
                    variant="ghost"
                    asChild
                    className="w-full justify-start gap-3 h-10"
                    data-testid="mobile-link-partner-portal"
                  ><Link href="/partners/portal" onClick={() => setMobileMenuOpen(false)}>
                      <Users className="h-4 w-4" />
                      Partner Portal
                    </Link></Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/halogate-admin">
            <div className="relative">
              <div
                className="absolute -inset-1 rounded-lg blur-sm opacity-60 bg-primary/30"
              />
              <img
                src={halogateLogoUrl}
                alt="Halogate Admin"
                className="relative h-8 w-8 rounded-md object-cover"
                data-testid="img-logo-command-center"
              />
            </div>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-system-status">
                <div className="flex items-center gap-1">
                  {systemStatuses.map((status) => (
                    <div
                      key={status.name}
                      className={`h-2 w-2 rounded-full ${
                        status.status === "healthy" ? "bg-emerald-400" :
                        status.status === "warning" ? "bg-amber-400" :
                        status.status === "error" ? "bg-red-400" : "bg-gray-400"
                      }`}
                    />
                  ))}
                </div>
                <ChevronDown className="h-3 w-3" />
              </Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>System Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {systemStatuses.map((status) => (
                <DropdownMenuItem key={status.name} className="gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${
                    status.status === "healthy" ? "bg-emerald-400" :
                    status.status === "warning" ? "bg-amber-400" :
                    status.status === "error" ? "bg-red-400" : "bg-gray-400"
                  }`} />
                  <span>{status.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground capitalize">{status.status}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Desktop search - hidden on mobile */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search or command..."
              className="pl-9 pr-16 bg-accent/50 border-border text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 cursor-pointer"
              data-testid="input-command-search"
              readOnly
              onClick={() => {
                const event = new KeyboardEvent('keydown', {
                  key: 'k',
                  metaKey: true,
                  ctrlKey: true,
                  bubbles: true,
                });
                document.dispatchEvent(event);
              }}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-muted-foreground">
              <Command className="h-3 w-3" />
              <span>K</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-2">
          {/* Mobile search button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            data-testid="button-mobile-search"
            aria-label="Action" onClick={() => {
              const event = new KeyboardEvent('keydown', {
                key: 'k',
                metaKey: true,
                ctrlKey: true,
                bubbles: true,
              });
              document.dispatchEvent(event);
            }}
          >
            <Search className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm" className="gap-1.5 hidden sm:flex" data-testid="button-switch-portal">
                <Globe className="h-4 w-4" />
                <ChevronDown className="h-3 w-3" />
              </Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Switch Portal</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild data-testid="menu-item-landing"><Link href="/" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Landing Page
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild data-testid="menu-item-reseller"><Link href="/partners/portal" className="flex items-center gap-2">
                  <Handshake className="h-4 w-4" />
                  Reseller Portal
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild data-testid="menu-item-customer"><Link href="/dashboard" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Customer Dashboard
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild><Button
                variant="ghost"
                size="icon"
                onClick={() => setShareOpen(true)}
                data-testid="button-admin-share-access"
                aria-label="Share platform access"
              >
                <Share2 className="h-4 w-4" />
              </Button></TooltipTrigger>
            <TooltipContent>Share Access</TooltipContent>
          </Tooltip>

          <AdminContextualHelpButton />
          <ThemeToggle />
          <NotificationBell />

          <div className="ml-2 pl-2 border-l border-border">
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button
                  variant="ghost"
                  className="flex items-center gap-2"
                  data-testid="button-user-menu"
                >
                  <Avatar className="h-8 w-8">
                    {user?.profileImageUrl && (
                      <AvatarImage src={user.profileImageUrl} alt={user.firstName || "User"} />
                    )}
                    <AvatarFallback className="text-xs bg-primary/20 text-primary">
                      {getInitials(user?.firstName, user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4" />
                </Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>
                      {user?.firstName} {user?.lastName}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {user?.role === "halogate_admin" ? "Halogate Admin" : user?.role}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid="menu-item-profile">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="menu-item-settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild data-testid="menu-item-customer-view"><Link href="/dashboard">
                    <Building2 className="mr-2 h-4 w-4" />
                    Switch to Customer View
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild data-testid="menu-item-logout"><a href="/api/logout" className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Desktop navigation - hidden on mobile (mobile uses sheet menu) */}
      <nav
        className="hidden md:block sticky top-[57px] z-40 border-b backdrop-blur-md bg-sidebar/90 border-border"
        data-testid="nav-operations-spine"
      >
        <div className="flex items-center justify-evenly w-full px-6 py-3 gap-8">
          {selectedArchetype && (
            <div className="flex items-center gap-2 shrink-0 pr-4 border-r border-border">
              <Label htmlFor="admin-show-all" className="text-xs text-muted-foreground whitespace-nowrap">All</Label>
              <Switch
                id="admin-show-all"
                checked={showAllFeatures}
                onCheckedChange={setShowAllFeatures}
                data-testid="switch-admin-show-all"
              />
            </div>
          )}
          {filteredIntentGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => toggleGroup(group.id)}
              className={`px-5 py-2.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 hover-elevate ${
                activeGroup === group.id
                  ? "text-primary bg-primary/10 shadow-sm"
                  : "text-muted-foreground"
              }`}
              data-testid={`button-intent-${group.id}`}
            >
              {group.label}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  activeGroup === group.id ? "rotate-180" : ""
                }`}
              />
            </button>
          ))}
        </div>

        {activeGroup && activeItems.length > 0 && (
          <div
            className={`flex items-center justify-center px-8 py-3 border-t border-border overflow-x-auto ${
              activeItems.length > 6 ? "gap-4" : "gap-10"
            }`}
            data-testid="nav-sub-items"
          >
            {activeItems.map((item) => {
              const isActive = isItemActive(item.url);
              return (
                <Link
                  key={item.title}
                  href={item.url}
                  className={`flex items-center gap-2.5 px-5 py-2.5 rounded-md text-sm whitespace-nowrap transition-all hover-elevate ${
                    isActive
                      ? "text-primary bg-primary/15 font-medium shadow-sm"
                      : "text-muted-foreground"
                  }`}
                  data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      <main 
        id="main-content"
        className="flex-1 overflow-auto bg-muted/30 dark:bg-background" 
        data-testid="main-workspace"
      >
        <RecentPagesBar portal="admin" />
        <div className="p-4 md:p-6">
        <AdminPageTracker />
        <PageNavigation className="mb-4" />
        <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
          {children}
        </div>
        </div>
      </main>

      <ShareAccessDialog open={shareOpen} onOpenChange={setShareOpen} />
    </div>
  );
}