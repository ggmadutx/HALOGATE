import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { RecentPagesBar } from "@/components/navigation/RecentPagesBar";
import { openCommandPalette } from "@/components/ui/CommandInterface";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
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
import { cn } from "@/lib/utils";
import { PortalSwitcher } from "@/components/navigation/PortalSwitcher";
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
      { title: "Compliance Insights", url: "/halogate-admin/compliance-insights", icon: Activity },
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
    <div className="flex min-h-screen bg-[#09090b] text-foreground font-sans overflow-hidden">
      <KeyboardShortcuts />
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Persistent Tactical HUD Area for Admin (The Forge) */}
      <div className="flex flex-col flex-1 overflow-hidden relative">
        <header className="sticky top-0 z-50 bg-[#09090b]/80 backdrop-blur-md border-b border-white/5 px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 rounded bg-primary/20 flex items-center justify-center border border-primary/30">
              <Command className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight font-display">The Forge</h1>
              <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest">Sovereign Logic v2.6</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-md border border-white/5 mr-4">
               <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
               <span className="text-[10px] font-mono opacity-60 uppercase">System Ready</span>
            </div>
            <AdminContextualHelpButton />
            <ThemeToggle />
            <NotificationBell />
            <div className="h-8 w-px bg-white/10 mx-2" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 rounded-full hover:bg-white/5">
                  <Avatar className="h-8 w-8 border border-white/10">
                    <AvatarFallback className="text-[10px] bg-primary/20 text-primary">ADM</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass-spatial border-white/10">
                <DropdownMenuLabel>Admin Control</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem asChild><Link href="/dashboard">Mission Control</Link></DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Term. Session</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Global Intent Navigation (Operations Spine Refactored) */}
        <nav className="flex items-center px-6 py-2 border-b border-white/5 bg-[#09090b] gap-2 overflow-x-auto hide-scrollbar">
          {filteredIntentGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => toggleGroup(group.id)}
              className={cn(
                "px-4 py-1.5 rounded-md text-[11px] font-medium uppercase tracking-wider transition-all whitespace-nowrap",
                activeGroup === group.id
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-white/40 hover:text-white/60 hover:bg-white/5"
              )}
            >
              {group.label}
            </button>
          ))}
        </nav>

        {/* Sub-item HUD */}
        {activeGroup && activeItems.length > 0 && (
          <div className="flex items-center px-6 py-2 bg-[#09090b]/50 border-b border-white/5 overflow-x-auto hide-scrollbar gap-6">
            {activeItems.map((item) => {
              const isActive = isItemActive(item.url);
              return (
                <Link
                  key={item.title}
                  href={item.url}
                  className={cn(
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden relative">
          <header className="sticky top-0 z-40 bg-[hsl(var(--obsidian-deep))]/80 backdrop-blur-md border-b border-white/5 px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.2)]">
                <Command className="h-4 w-4 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-tighter text-white uppercase italic">The Forge</h1>
                <p className="text-[9px] font-mono opacity-40 uppercase tracking-[0.2em]">Sovereign Platform v2.6</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white/[0.02] rounded-lg border border-white/5 mr-4">
                 <div className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)] animate-pulse" />
                 <span className="text-[10px] font-mono opacity-60 uppercase tracking-widest">Logic Active</span>
              </div>
              <AdminContextualHelpButton />
              <NotificationBell />
            </div>
          </header>

          {/* Sub-item HUD (Refined Density) */}
          {activeGroup && activeItems.length > 0 && (
            <div className="flex items-center px-6 py-2.5 bg-black/10 border-b border-white/5 overflow-x-auto hide-scrollbar gap-8">
              {activeItems.map((item) => {
                const isActive = isItemActive(item.url);
                return (
                  <Link
                    key={item.title}
                    href={item.url}
                    className={cn(
                      "flex items-center gap-2.5 group transition-all",
                      isActive ? "text-cyan-400" : "text-white/30 hover:text-white/50"
                    )}
                  >
                    <item.icon className={cn("h-4 w-4 transition-colors", isActive ? "text-cyan-400" : "text-white/20 group-hover:text-white/40")} />
                    <span className="text-[10px] font-black whitespace-nowrap uppercase tracking-[0.1em]">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          )}

          <main id="main-content" className="flex-1 overflow-auto relative z-10 p-6 lg:p-8">
            <AdminPageTracker />
            <PageNavigation className="mb-6 opacity-40 hover:opacity-100 transition-opacity" />
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}