import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  ShieldCheck,
  Database,
  Search,
  Star,
  ChevronUp,
  ChevronDown,
  Bot,
  ClipboardList,
  BookOpen,
  Network,
  Scale,
  ListTodo,
  Flag,
  Award,
  Anchor,
  Briefcase,
  AlertTriangle,
  Globe2,
  FileSearch,
  FileText,
  Heart,
  Shield,
  Target,
  Zap,
  BarChart3,
  GraduationCap,
  Fingerprint,
  Eraser,
  ShieldAlert,
  MessageSquareWarning,
  IterationCw,
  Users,
  TrendingUp,
  Cog,
} from "lucide-react";
import { PortalSwitcher } from "./PortalSwitcher";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { SecurityHeartbeat } from "@/components/navigation/SecurityHeartbeat";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth, isPlatformStaff, isReseller } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import type { OrgProfile } from "@shared/schema";

const halogateLogoUrl = "/images/halogate-logo.jpg";

interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: any;
  description?: string;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const quickAccessItems: NavItem[] = [
  { id: "today", title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { id: "evidence-vault-quick", title: "Evidence Vault", href: "/audit/vault", icon: Anchor },
  { id: "compliance-calendar", title: "Compliance Calendar", href: "/compliance-calendar", icon: ListTodo },
];

const sidebarNavGroups: NavGroup[] = [
  {
    id: "get-certified",
    label: "GET CERTIFIED",
    items: [
      { id: "certification-readiness", title: "Certification Readiness", href: "/certifications", icon: Award, description: "SOC 2, ISO 27001, HIPAA readiness pathways" },
      { id: "us-compliance-hub", title: "US Compliance", href: "/us-compliance", icon: Flag, description: "MTL tracker, BSA/AML program, asset classification" },
      { id: "healthcare-governance", title: "Healthcare (HIPAA)", href: "/healthcare-governance", icon: Heart, description: "HIPAA/HITECH governance and compliance" },
      { id: "implementation-roadmap", title: "Implementation Roadmap", href: "/implementation-roadmap", icon: Target, description: "Step-by-step framework rollout plan" },
    ],
  },
  {
    id: "audit-evidence",
    label: "AUDIT & EVIDENCE",
    items: [
      { id: "audit-workspace", title: "Audit Workspace", href: "/audit", icon: FileSearch, description: "Evidence, controls, gap analysis, remediation" },
      { id: "audit-report-builder", title: "Report Builder", href: "/audit-report-builder", icon: FileText, description: "Build auditor-ready report packages" },
      { id: "audit-package-export", title: "Package Export", href: "/audit-package-export", icon: FileText, description: "Bundle evidence for auditor review" },
      { id: "control-gap-analysis", title: "Control Gap Analysis", href: "/control-gap-analysis", icon: Target, description: "Visualize gaps between current and target controls" },
      { id: "capa-register", title: "CAPA Register", href: "/capa-register", icon: ClipboardList, description: "Corrective and preventive actions tracking" },
      { id: "continual-improvement", title: "Continual Improvement", href: "/continual-improvement", icon: IterationCw, description: "PDCA cycle management for ISO compliance" },
      { id: "competence-matrix", title: "Competence Matrix", href: "/competence-matrix", icon: Users, description: "Staff training and role competency tracking" },
      { id: "auditor-portal", title: "Auditor Portal", href: "/auditor-verification", icon: ShieldCheck, description: "Read-only verification access for external auditors" },
    ],
  },
  {
    id: "data-privacy",
    label: "DATA PRIVACY",
    items: [
      { id: "privacy-center", title: "Privacy Center", href: "/sovereign", icon: Database, description: "Data inventory, DSARs, consent, RoPA" },
      { id: "privacy-assessments", title: "Privacy Assessments", href: "/privacy-assessments", icon: ClipboardList, description: "PIA / DPIA — assess risk before new processing" },
      { id: "biometric-privacy", title: "Biometric Privacy", href: "/biometric-privacy", icon: Fingerprint, description: "BIPA compliance for biometric data" },
      { id: "data-redaction", title: "Data Redaction", href: "/data-redaction", icon: Eraser, description: "PII removal and redaction tools" },
    ],
  },
  {
    id: "governance",
    label: "GOVERNANCE",
    items: [
      { id: "policy-manager", title: "Policy Manager", href: "/policies", icon: BookOpen },
      { id: "vendor-risk", title: "Vendor Risk", href: "/tprm", icon: Briefcase, description: "Third-party risk management and vendor oversight" },
      { id: "ai-governance", title: "AI Governance", href: "/ops/ai-gov", icon: Bot },
      { id: "incidents", title: "Incidents", href: "/incidents", icon: AlertTriangle, description: "Incident response and breach management" },
      { id: "cyber-insurance", title: "Cyber Insurance", href: "/cyber-insurance", icon: ShieldAlert, description: "Insurance policy and coverage management" },
      { id: "whistleblower", title: "Whistleblower Portal", href: "/whistleblower", icon: MessageSquareWarning, description: "Anonymous compliance violation reporting" },
      { id: "strategic-resilience", title: "Resilience Hub", href: "/strategic-resilience", icon: Shield, description: "DORA-style operational resilience planning" },
    ],
  },
  {
    id: "cross-border",
    label: "CROSS-BORDER",
    items: [
      { id: "market-access", title: "Market Access", href: "/market", icon: Globe2, description: "Regulatory mesh, MiCA/DORA, blockchain compliance" },
      { id: "carf-tax-reporting", title: "CARF Tax Reporting", href: "/carf-tax-reporting", icon: FileText, description: "Crypto-Asset Reporting Framework compliance" },
    ],
  },
  {
    id: "operations",
    label: "OPERATIONS",
    items: [
      { id: "automation-studio", title: "Automation Studio", href: "/automation-studio", icon: Zap, description: "Visual workflow builder for compliance automation" },
      { id: "autonomous-agents", title: "Autonomous Agents", href: "/autonomous-agents", icon: Bot, description: "AI-driven compliance agent oversight" },
      { id: "benchmarks", title: "Benchmarks", href: "/benchmarks", icon: BarChart3, description: "Compare performance against industry standards" },
      { id: "analytics", title: "Analytics", href: "/analytics-aggregator", icon: TrendingUp, description: "Cross-functional compliance reporting" },
      { id: "training", title: "Training", href: "/training", icon: GraduationCap, description: "Compliance training and certifications" },
      { id: "achievements", title: "Achievements", href: "/achievements", icon: Award, description: "Track progress and earned certifications" },
      { id: "trust-center", title: "Trust Center Settings", href: "/trust-center-settings", icon: Cog, description: "Configure your public-facing trust center" },
    ],
  },
];

const FAVORITES_KEY = "halogate_sidebar_favorites";

export function CustomerSidebar({ onOpenMegaDrawer }: { onOpenMegaDrawer: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const [filterText, setFilterText] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "get-certified": true,
    "audit-evidence": true,
    "data-privacy": false,
    "governance": false,
    "cross-border": false,
    "operations": false,
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });
  const [showAllFavorites, setShowAllFavorites] = useState(false);

  const userInitials = (user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase();
  const userName = user?.firstName || user?.email?.split("@")[0] || "User";
  const showAdminLink = isPlatformStaff(user);

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  const orgName = orgProfile?.company_name || "Organization";

  const isActive = (href: string) => {
    if (href === "/dashboard") return location === "/dashboard" || location === "/";
    return location === href || location.startsWith(href.split("?")[0]);
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const toggleFavorite = (itemId: string) => {
    setFavorites(prev => {
      const next = prev.includes(itemId) ? prev.filter(f => f !== itemId) : [...prev, itemId];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const allItems = useMemo(() => sidebarNavGroups.flatMap(g => g.items), []);
  const favoriteItems = useMemo(() => allItems.filter(i => favorites.includes(i.id)), [favorites, allItems]);
  const displayedFavorites = showAllFavorites ? favoriteItems : favoriteItems.slice(0, 3);

  const filteredGroups = useMemo(() => {
    if (!filterText.trim()) return sidebarNavGroups;
    const lower = filterText.toLowerCase();
    return sidebarNavGroups.map(group => ({
      ...group,
      items: group.items.filter(item =>
        item.title.toLowerCase().includes(lower) ||
        item.description?.toLowerCase().includes(lower)
      ),
    })).filter(group => group.items.length > 0);
  }, [filterText]);

  return (
    <>
      <Sidebar
        collapsible="icon"
        className="border-r border-border bg-background z-40 transition-all duration-300 flex flex-col"
        data-testid="customer-sidebar"
      >
        <SidebarHeader className="p-0">
          <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
            <img src={halogateLogoUrl} className="h-8 w-8 rounded-lg object-cover shrink-0" alt="Halogate" />
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="text-sm font-semibold text-foreground truncate" data-testid="text-org-name">Halogate</p>
              <p className="text-xs text-muted-foreground truncate">{orgName}</p>
            </div>
          </div>
          <div className="px-3 pt-3 pb-2 group-data-[collapsible=icon]:hidden">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <label htmlFor="sidebar-filter" className="sr-only">Filter navigation</label>
              <input
                id="sidebar-filter"
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-md border border-border bg-muted/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30"
                placeholder="Filter..."
                data-testid="input-sidebar-filter"
              />
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="flex-1 overflow-y-auto">
          <SidebarGroup className="py-1">
            <SidebarGroupContent>
              <SidebarMenu>
                {quickAccessItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        className={cn(
                          "h-9 px-3 gap-3 rounded-md text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground/70 hover:text-foreground hover:bg-accent"
                        )}
                        data-testid={`nav-${item.id}`}
                      >
                        <Link href={item.href}>
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {favoriteItems.length > 0 && (
            <SidebarGroup className="py-1 group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel className="px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Favorites
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {displayedFavorites.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          asChild
                          className={cn(
                            "h-auto px-3 py-1.5 gap-3 rounded-md text-sm transition-colors",
                            active
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-foreground/70 hover:text-foreground hover:bg-accent"
                          )}
                          data-testid={`nav-fav-${item.id}`}
                        >
                          <Link href={item.href}>
                            <Star className="h-3.5 w-3.5 shrink-0 text-amber-500 fill-amber-500" />
                            <div className="min-w-0">
                              <span className="truncate text-sm">{item.title}</span>
                              {item.description && (
                                <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.description}</p>
                              )}
                            </div>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                  {favoriteItems.length > 3 && (
                    <button
                      onClick={() => setShowAllFavorites(!showAllFavorites)}
                      className="px-3 py-1 text-xs text-primary hover:underline"
                      data-testid="button-show-all-favorites"
                    >
                      {showAllFavorites ? "Show less" : "Show all"}
                    </button>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {filteredGroups.map((group) => {
            const expanded = expandedGroups[group.id] !== false;
            const iconMode = state === "collapsed";
            return (
              <SidebarGroup key={group.id} className="py-1">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="flex items-center justify-between w-full px-3 py-1.5 group group-data-[collapsible=icon]:hidden"
                  data-testid={`button-toggle-${group.id}`}
                  aria-expanded={expandedGroups[group.id] !== false}
                >
                  <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {group.label}
                  </span>
                  {expanded ? (
                    <ChevronUp className="h-3 w-3 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  )}
                </button>
                {(expanded || iconMode) && (
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        const isFav = favorites.includes(item.id);
                        return (
                          <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                              asChild
                              tooltip={item.title}
                              className={cn(
                                "h-auto px-3 py-1.5 gap-3 rounded-md text-sm transition-colors group/item",
                                active
                                  ? "bg-primary/10 text-primary font-semibold"
                                  : "text-foreground/70 hover:text-foreground hover:bg-accent"
                              )}
                              data-testid={`nav-${item.id}`}
                            >
                              <Link href={item.href}>
                                <Icon className="h-4 w-4 shrink-0" />
                                <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                                  <span className="truncate">{item.title}</span>
                                  {item.description && (
                                    <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.description}</p>
                                  )}
                                </div>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                )}
              </SidebarGroup>
            );
          })}
        </SidebarContent>

        <SecurityHeartbeat isCollapsed={state === "collapsed"} className="mx-3 mb-2 group-data-[collapsible=icon]:mx-1" />
        <SidebarRail />
        <SidebarFooter className="p-3 border-t border-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-3 w-full px-2 py-2 rounded-md hover:bg-accent transition-colors"
                data-testid="button-user-menu"
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary border border-primary/20 shrink-0">
                  {userInitials}
                </div>
                <div className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                  <p className="text-sm font-medium text-foreground truncate">{userName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">halogate admin</p>
                </div>
                <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuLabel>Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/settings">Settings</Link></DropdownMenuItem>
              {showAdminLink && <DropdownMenuItem asChild><Link href="/halogate-admin">Admin Portal</Link></DropdownMenuItem>}
              {(isReseller(user) || isPlatformStaff(user)) && (
                <DropdownMenuItem asChild><Link href="/partners/portal">Partner Portal</Link></DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => logout()} className="text-destructive" data-testid="button-sign-out">Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
    </>
  );
}
