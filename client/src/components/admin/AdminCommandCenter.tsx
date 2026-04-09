import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { openCommandPalette } from "@/components/ui/CommandInterface";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Activity,
  HeartPulse,
  Database,
  BookOpen,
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
  ListChecks,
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
  Network,
  Link2,
  Bot,
  Zap,
  ChevronDown,
  User,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { PageNavigation } from "@/components/navigation/PageNavigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAdminArchetype } from "@/hooks/useAdminArchetype";
import { isAdminSidebarGroupRelevant } from "@/lib/adminArchetypes";
import { AdminPageTracker } from "@/components/admin/AdminPageTracker";
import { PortalSwitcher } from "@/components/navigation/PortalSwitcher";
import { cn } from "@/lib/utils";

const halogateLogoUrl = "/images/halogate-logo.jpg";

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
      { title: "Compliance Insights", url: "/halogate-admin/compliance-insights", icon: Activity },
      { title: "Pre-Flight Check", url: "/halogate-admin/pre-flight", icon: Target },
      { title: "Mandatory Rules", url: "/halogate-admin/mandatory-rules", icon: ListChecks },
      { title: "Audit Package", url: "/halogate-admin/audit-package", icon: FileText },
      { title: "Findings", url: "/halogate-admin/findings", icon: AlertTriangle },
      { title: "Corridor Health", url: "/cross-border-bridge", icon: Globe },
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
      { title: "Demo Access", url: "/halogate-admin/demo-access", icon: Eye },
      { title: "Command Center", url: "/halogate-admin/command-center", icon: Activity },
      { title: "Template Library", url: "/halogate-admin/template-library", icon: Layers },
    ],
  },
];

interface AdminCommandCenterProps {
  children: React.ReactNode;
}

export default function AdminCommandCenter({ children }: AdminCommandCenterProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const [activeGroup, setActiveGroup] = useState<string | null>("overview");
  const { selectedArchetype, showAllFeatures } = useAdminArchetype();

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
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans overflow-hidden">
      <KeyboardShortcuts />
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 lg:px-6 h-12">
          <div className="flex items-center gap-3">
            <Link href="/halogate-admin" className="flex items-center gap-2">
              <img src={halogateLogoUrl} className="h-7 w-7 rounded-lg object-cover" alt="Halogate" />
            </Link>
          </div>

          <div className="flex-1 max-w-md mx-4">
            <Button
              variant="outline"
              className="w-full justify-start h-9 px-3 text-sm text-muted-foreground border-border"
              onClick={openCommandPalette}
              data-testid="button-admin-search"
            >
              <Search className="h-4 w-4 mr-2" />
              <span>Search or command...</span>
              <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <PortalSwitcher variant="header" />
            <ThemeToggle />
            <NotificationBell />
            <div className="h-6 w-px bg-border mx-1" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 rounded-full">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                      {getInitials(user?.firstName, user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Admin Control</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href="/dashboard">Customer Portal</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/partners/portal">Partner Portal</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => window.location.href = "/api/logout"} className="text-destructive">End Session</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <nav className="flex items-center px-4 lg:px-6 border-t border-border bg-background overflow-x-auto hide-scrollbar">
          {filteredIntentGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => toggleGroup(group.id)}
              className={cn(
                "px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap relative",
                activeGroup === group.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-group-${group.id}`}
            >
              {group.label}
              <ChevronDown className="inline h-3 w-3 ml-1" />
              {activeGroup === group.id && (
                <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </nav>
      </header>

      {activeGroup && activeItems.length > 0 && (
        <div className="flex items-center gap-2 px-4 lg:px-6 py-2 bg-muted/30 border-b border-border overflow-x-auto hide-scrollbar">
          {activeItems.map((item) => {
            const isActive = isItemActive(item.url);
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.url}
                data-testid={`nav-item-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "h-8 gap-2 text-xs whitespace-nowrap",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.title}
                </Button>
              </Link>
            );
          })}
        </div>
      )}

      <main id="main-content" className="flex-1 overflow-auto relative z-10">
        <div className="p-4 lg:p-6">
          <AdminPageTracker />
          <PageNavigation className="mb-4 text-sm text-muted-foreground" />
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
