import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { openCommandPalette } from "@/components/ui/CommandInterface";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { AdminContextualHelp } from "@/components/admin/AdminContextualHelp";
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
  Scale,
  Building2,
  MessageSquare,
  Handshake,
  UserPlus,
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
  DollarSign,
  FileText,
  Layers,
  Network,
  Link2,
  Bot,
  ChevronDown,
  Key,
  GraduationCap,
  ShieldCheck,
  Cpu,
  Radio,
  ClipboardCheck,
  Gauge,
  Zap,
  HelpCircle,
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
  /** When true, hidden for read-only staff (halogate_support) */
  requiresFullAccess?: boolean;
}

const intentGroups: IntentGroup[] = [
  {
    id: "command-center",
    label: "Command Center",
    items: [
      { title: "Dashboard", url: "/halogate-admin", icon: LayoutDashboard },
      { title: "Customer Health", url: "/halogate-admin/customer-health", icon: HeartPulse },
      { title: "Tenant Health", url: "/halogate-admin/tenant-health", icon: Gauge },
      { title: "Operations Center", url: "/halogate-admin/ops-center", icon: Network },
      { title: "Pulse Automation", url: "/halogate-admin/pulse", icon: Zap },
    ],
  },
  {
    id: "audit-readiness",
    label: "Audit Readiness",
    items: [
      { title: "Pre-Flight Check", url: "/halogate-admin/pre-flight", icon: Target },
      { title: "Mandatory Rules", url: "/halogate-admin/mandatory-rules", icon: ListChecks },
      { title: "Audit Package", url: "/halogate-admin/audit-package", icon: FileText },
      { title: "Findings", url: "/halogate-admin/findings", icon: AlertTriangle },
      {
        title: "Governance Sign-Off",
        url: "/halogate-admin/governance-signoff",
        icon: ShieldCheck,
      },
      { title: "Statement of Applicability", url: "/halogate-admin/soa", icon: ClipboardCheck },
      { title: "Change Management", url: "/halogate-admin/change-management", icon: ClipboardList },
    ],
  },
  {
    id: "governance-risk",
    label: "Governance & Risk",
    items: [
      { title: "Policies", url: "/halogate-admin/policies", icon: FileText },
      { title: "Risk Register", url: "/halogate-admin/risk-register", icon: AlertTriangle },
      { title: "ISO Gap Analysis", url: "/halogate-admin/iso-gap-analysis", icon: Target },
      { title: "RCSA Controls", url: "/halogate-admin/rcsa-controls", icon: ListChecks },
      { title: "Access Reviews", url: "/halogate-admin/access-reviews", icon: Eye },
      { title: "Questionnaires", url: "/halogate-admin/questionnaires", icon: HelpCircle },
      { title: "Sanctions Screening", url: "/halogate-admin/sanctions", icon: Globe },
      { title: "Controls Library", url: "/halogate-admin/controls-library", icon: Layers },
    ],
  },
  {
    id: "evidence-integrity",
    label: "Evidence & Integrity",
    items: [
      { title: "Chain Evidence", url: "/halogate-admin/chain-evidence", icon: Link2 },
      { title: "Bitcoin Anchoring", url: "/halogate-admin/bitcoin-anchoring", icon: Cpu },
      { title: "Audit Log", url: "/halogate-admin/audit-log", icon: Database },
      { title: "Custody Oversight", url: "/halogate-admin/custody-oversight", icon: Scale },
      { title: "KMS Management", url: "/halogate-admin/kms", icon: Key },
      { title: "Data Transfers", url: "/halogate-admin/data-transfers", icon: Globe },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    requiresFullAccess: true,
    items: [
      { title: "Organizations", url: "/halogate-admin/organizations", icon: Building2 },
      { title: "Client Onboarding", url: "/halogate-admin/onboarding", icon: UserPlus },
      { title: "Helpdesk", url: "/halogate-admin/helpdesk", icon: LifeBuoy },
      { title: "Communications", url: "/halogate-admin/communications", icon: MessageSquare },
      { title: "Escalations", url: "/halogate-admin/escalations", icon: AlertTriangle },
      { title: "Demo Management", url: "/halogate-admin/demo-requests", icon: Eye },
    ],
  },
  {
    id: "partners",
    label: "Partners & Revenue",
    items: [
      { title: "Partners", url: "/halogate-admin/partners", icon: Handshake },
      {
        title: "Partner Applications",
        url: "/halogate-admin/partner-applications",
        icon: UserPlus,
      },
      {
        title: "Partner Submissions",
        url: "/halogate-admin/partner-submissions",
        icon: ClipboardList,
      },
      { title: "Resellers", url: "/halogate-admin/resellers", icon: Building2 },
      { title: "Partner Analytics", url: "/halogate-admin/partner-analytics", icon: TrendingUp },
      { title: "Commissions", url: "/halogate-admin/commissions", icon: DollarSign },
      { title: "Billing", url: "/halogate-admin/billing", icon: DollarSign },
    ],
  },
  {
    id: "ai-griot",
    label: "AI & Griot",
    items: [
      { title: "Griot Monitor", url: "/halogate-admin/ai-monitoring", icon: Bot },
      {
        title: "AI Trust Governance",
        url: "/halogate-admin/ai-trust-governance",
        icon: ShieldCheck,
      },
      { title: "Regulatory Ingestion", url: "/halogate-admin/regulatory-ingestion", icon: Radio },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    requiresFullAccess: true,
    items: [
      { title: "Staff & IAM", url: "/halogate-admin/staff", icon: Users },
      { title: "Training Admin", url: "/halogate-admin/training-admin", icon: GraduationCap },
      { title: "Frameworks", url: "/halogate-admin/frameworks", icon: Layers },
      { title: "Templates", url: "/halogate-admin/template-landscape", icon: FileText },
      { title: "Bulk Operations", url: "/halogate-admin/bulk-operations", icon: Database },
      { title: "Workflow Builder", url: "/halogate-admin/workflow-builder", icon: Network },
      { title: "Infrastructure", url: "/halogate-admin/infrastructure", icon: Network },
      { title: "Cache Monitoring", url: "/halogate-admin/cache-monitoring", icon: Activity },
      { title: "Auth Analytics", url: "/halogate-admin/auth-analytics", icon: Eye },
      { title: "Portal Analytics", url: "/halogate-admin/portal-analytics", icon: TrendingUp },
      { title: "Ops Manual", url: "/halogate-admin/ops-manual", icon: FileText },
      { title: "Throttle", url: "/halogate-admin/throttle", icon: Gauge },
      { title: "Settings", url: "/halogate-admin/settings", icon: Settings },
    ],
  },
];

interface AdminCommandCenterProps {
  children: React.ReactNode;
}

export default function AdminCommandCenter({ children }: AdminCommandCenterProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const [activeGroup, setActiveGroup] = useState<string | null>("command-center");
  const { selectedArchetype, showAllFeatures } = useAdminArchetype();

  const { data: criticalItems } = useQuery<{
    pendingPartnerApplications: number;
    pendingCommissions: number;
    pendingDemoRequests: number;
    pendingMdfRequests: number;
  }>({ queryKey: ["/api/admin/quick-actions/summary"] });

  const criticalStrip = [
    {
      label: "Partner Applications",
      count: criticalItems?.pendingPartnerApplications ?? 0,
      href: "/halogate-admin/partner-applications",
      urgency: "amber",
    },
    {
      label: "Demo Requests",
      count: criticalItems?.pendingDemoRequests ?? 0,
      href: "/halogate-admin/demo-requests",
      urgency: "blue",
    },
    {
      label: "Commissions",
      count: criticalItems?.pendingCommissions ?? 0,
      href: "/halogate-admin/commissions",
      urgency: "amber",
    },
    {
      label: "MDF Claims",
      count: criticalItems?.pendingMdfRequests ?? 0,
      href: "/halogate-admin/partners",
      urgency: "blue",
    },
  ].filter((item) => item.count > 0);

  const isReadOnlyStaff = user?.role === "halogate_support";

  const filteredIntentGroups = intentGroups.filter((group) => {
    if (isReadOnlyStaff && group.requiresFullAccess) return false;
    return showAllFeatures || !selectedArchetype
      ? true
      : isAdminSidebarGroupRelevant(group.id, selectedArchetype);
  });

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

      {/* Admin Command Header — always dark, Palantir-inspired command center */}
      <header className="sticky top-0 z-50 dark bg-slate-950 border-b border-slate-800/80 shadow-md text-slate-200">
        <div className="flex items-center justify-between px-4 lg:px-6 h-12">
          <div className="flex items-center gap-3">
            <Link href="/halogate-admin" className="flex items-center gap-2.5">
              <img
                src={halogateLogoUrl}
                className="h-7 w-7 rounded-md object-cover"
                alt="Halogate"
              />
              <span className="hidden sm:block text-sm font-semibold text-slate-100 tracking-tight">
                Admin
              </span>
            </Link>
          </div>

          <div className="hidden sm:flex flex-1 max-w-sm mx-4">
            <Button
              variant="outline"
              className="w-full justify-start h-8 px-3 text-sm text-slate-400 border-slate-700 bg-slate-800/50 hover:bg-slate-800 hover:text-slate-200 hover:border-slate-600 transition-colors"
              onClick={openCommandPalette}
              data-testid="button-admin-search"
            >
              <Search className="h-3.5 w-3.5 mr-2 shrink-0" />
              <span>Search or command...</span>
              <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 font-mono text-[10px] font-medium text-slate-500">
                ⌘K
              </kbd>
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden h-8 w-8 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            onClick={openCommandPalette}
            data-testid="button-admin-search-mobile"
          >
            <Search className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-1">
            <AdminContextualHelp />
            <PortalSwitcher variant="header" />
            <ThemeToggle />
            <NotificationBell />
            <div className="h-5 w-px bg-slate-700 mx-1" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-8 w-8 p-0 rounded-full hover:bg-slate-800"
                  data-testid="button-admin-user-menu"
                >
                  <Avatar className="h-7 w-7 border border-slate-700">
                    <AvatarFallback className="text-[10px] bg-slate-800 text-slate-300">
                      {getInitials(user?.firstName, user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Admin Control</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/halogate-admin/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">Customer Portal</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/partners/portal">Partner Portal</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => (window.location.href = "/api/logout")}
                  className="text-destructive"
                  data-testid="button-admin-sign-out"
                >
                  End Session
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Category tab bar — dark band, Palantir-style */}
        <nav className="flex items-center px-4 lg:px-6 border-t border-slate-800/80 bg-slate-900 overflow-x-auto hide-scrollbar">
          {filteredIntentGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => toggleGroup(group.id)}
              className={cn(
                "px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap relative",
                activeGroup === group.id ? "text-white" : "text-slate-400 hover:text-slate-200",
              )}
              data-testid={`nav-group-${group.id}`}
            >
              {group.label}
              {activeGroup === group.id && (
                <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </nav>
      </header>

      {criticalStrip.length > 0 && (
        <div className="command-strip bg-rose-500/5 border-b-rose-500/20">
          <span className="text-[10px] font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400 shrink-0 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> Action required
          </span>
          <div className="h-3 w-px bg-rose-500/20 shrink-0" />
          {criticalStrip.map((item) => (
            <Link key={item.href} href={item.href}>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer transition-colors whitespace-nowrap",
                  item.urgency === "amber"
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
                    : "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400 hover:bg-blue-500/20",
                )}
              >
                <span className="font-bold tabular-nums">{item.count}</span>
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      )}

      {activeGroup && activeItems.length > 0 && (
        <div className="command-strip bg-muted/20">
          {activeItems.map((item) => {
            const isActive = isItemActive(item.url);
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.url}
                data-testid={`nav-item-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "h-8 gap-2 text-xs whitespace-nowrap",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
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
        <div className="p-4 lg:p-6 max-w-[1600px] mx-auto">
          <AdminPageTracker />
          <PageNavigation className="mb-4 text-sm text-muted-foreground" />
          <div className="animate-in fade-in duration-300">{children}</div>
        </div>
      </main>
    </div>
  );
}
