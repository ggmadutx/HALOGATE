import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  ShieldCheck,
  Database,
  Star,
  ChevronUp,
  ChevronDown,
  Bot,
  ClipboardList,
  BookOpen,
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
  TrendingUp,
  Globe,
  FileCheck,
  Sparkles,
  Radio,
  ClipboardCheck,
  Calculator,
  Lock,
  CalendarDays,
  Map,
} from "lucide-react";
import { PortalSwitcher } from "./PortalSwitcher";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";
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
  { id: "compliance-calendar", title: "Compliance Calendar", href: "/compliance-calendar", icon: CalendarDays },
];

const sidebarNavGroups: NavGroup[] = [
  {
    id: "corridor-mesh",
    label: "Market Access",
    items: [
      { id: "cross-border-bridge", title: "Verify Sovereignty Mesh", href: "/cross-border-bridge", icon: Globe2 },
      { id: "market-access", title: "Launch Cross-Border", href: "/market", icon: Globe },
      { id: "casp-licensing", title: "Achieve Authorization", href: "/casp-licensing", icon: FileCheck },
      { id: "carf-tax-reporting", title: "Report Multi-Jurisdiction", href: "/carf-tax-reporting", icon: Calculator },
    ],
  },
  {
    id: "compliance",
    label: "Certify",
    items: [
      { id: "certification-readiness", title: "Obtain Trust Marks", href: "/certifications", icon: Award },
      { id: "control-gap-analysis", title: "Bridge Readiness Gaps", href: "/control-gap-analysis", icon: BarChart3 },
      { id: "us-compliance-hub", title: "Verify US Sovereignty", href: "/us-compliance", icon: Flag },
      { id: "healthcare-governance", title: "Healthcare (HIPAA)", href: "/healthcare-governance", icon: Heart },
      { id: "validation-hub", title: "Validation Hub", href: "/compliance/validation-hub", icon: ShieldCheck },
      { id: "rcsa", title: "RCSA", href: "/rcsa", icon: ClipboardCheck },
      { id: "benchmarks", title: "Benchmarks", href: "/benchmarks", icon: TrendingUp },
    ],
  },
  {
    id: "audit-evidence",
    label: "Evidence",
    items: [
      { id: "audit-workspace", title: "Command Integrity Ledger", href: "/audit", icon: FileSearch },
      { id: "evidence-hub", title: "Gather Digital Evidence", href: "/evidence-hub", icon: Anchor },
      { id: "audit-report-builder", title: "Export Attestations", href: "/audit-report-builder", icon: FileText },
      { id: "capa-register", title: "Resolution Tracker", href: "/capa-register", icon: ClipboardList },
      { id: "continual-improvement", title: "Continual Optimization", href: "/continual-improvement", icon: IterationCw },
      { id: "auditor-portal", title: "Verify Forensic Trail", href: "/auditor-verification", icon: ShieldCheck },
    ],
  },
  {
    id: "privacy-data",
    label: "Sovereignty",
    items: [
      { id: "privacy-center", title: "Govern Data Sovereignty", href: "/sovereign", icon: Database },
      { id: "privacy-assessments", title: "Readiness Assessments", href: "/privacy-assessments", icon: Scale },
      { id: "data-redaction", title: "Forensic Redaction", href: "/data-redaction", icon: Eraser },
      { id: "biometric-privacy", title: "Biometric Protection", href: "/biometric-privacy", icon: Fingerprint },
    ],
  },
  {
    id: "risk-governance",
    label: "Governance",
    items: [
      { id: "policy-manager", title: "Policy Architect", href: "/policies", icon: BookOpen },
      { id: "vendor-risk", title: "Institutional Supply Chain", href: "/tprm", icon: Briefcase },
      { id: "access-control", title: "Perimeter Governance", href: "/access-control", icon: Lock },
      { id: "incidents", title: "Active Threat Intelligence", href: "/incidents", icon: AlertTriangle },
      { id: "whistleblower", title: "Safe Reporting", href: "/whistleblower", icon: MessageSquareWarning },
      { id: "cyber-insurance", title: "Cyber Coverage", href: "/cyber-insurance", icon: ShieldAlert },
      { id: "strategic-resilience", title: "Verify Resilience", href: "/strategic-resilience", icon: Shield },
    ],
  },
  {
    id: "ai-automation",
    label: "AI",
    items: [
      { id: "griot-advisor", title: "Griot Intelligence", href: "/ops/griot", icon: Sparkles },
      { id: "ai-governance", title: "Govern AI Systems", href: "/ops/ai-gov", icon: Bot },
      { id: "automation-studio", title: "Automation Engine", href: "/automation-studio", icon: Zap },
      { id: "regulatory-intelligence", title: "Monitor Global Shifts", href: "/ops/intel", icon: Radio },
    ],
  },
  {
    id: "tools",
    label: "Growth",
    items: [
      { id: "training", title: "Readiness Training", href: "/training", icon: GraduationCap },
      { id: "analytics", title: "Institutional Analytics", href: "/analytics-aggregator", icon: BarChart3 },
      { id: "trust-center", title: "Forensic Trust Hub", href: "/trust-center-settings", icon: ListTodo },
      { id: "target", title: "Growth Roadmap", href: "/implementation-roadmap", icon: Target },
    ],
  },
];

function sidebarCorridorStatus(corridor: (typeof BRIDGE_CORRIDORS)[0]): "red" | "amber" | "green" {
  const gaps = corridor.criticalGaps ?? [];
  const critical = gaps.filter(g => g.severity === "critical").length;
  const high = gaps.filter(g => g.severity === "high").length;
  if (critical >= 3) return "red";
  if (critical >= 1 || high >= 3) return "amber";
  return "green";
}

const CORRIDOR_REGION_FLAGS: Record<string, string> = { Africa: "🌍", EU: "🇪🇺", US: "🇺🇸", International: "🌐" };

const FAVORITES_KEY = "halogate_sidebar_favorites";

export function CustomerSidebar({ onOpenMegaDrawer }: { onOpenMegaDrawer: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const [filterText, setFilterText] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "corridor-mesh": false,
    "compliance": false,
    "audit-evidence": true,
    "privacy-data": false,
    "risk-governance": false,
    "ai-automation": false,
    "tools": false,
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });
  const [showAllFavorites, setShowAllFavorites] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const userInitials = (user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase();
  const userName = user?.firstName || user?.email?.split("@")[0] || "User";
  const userRole = (user as any)?.role || "member";
  const showAdminLink = isPlatformStaff(user);

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  const { data: healthData } = useQuery<{ score: number }>({
    queryKey: ["/api/dashboard/health-score"],
  });
  const healthScore = healthData?.score ?? null;

  const orgName = orgProfile?.company_name || "Organization";

  const isActive = (href: string) => {
    if (href === "/dashboard") return location === "/dashboard" || location === "/";
    return location === href || location.startsWith(href.split("?")[0]);
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const toggleFavorite = (e: React.MouseEvent, itemId: string) => {
    e.preventDefault();
    e.stopPropagation();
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
        item.title.toLowerCase().includes(lower)
      ),
    })).filter(group => group.items.length > 0);
  }, [filterText]);

  const iconMode = state === "collapsed";

  return (
    <>
      <Sidebar
        collapsible="icon"
        className="border-r border-border bg-background z-40 transition-all duration-300 flex flex-col"
        data-testid="customer-sidebar"
      >
        <SidebarHeader className="p-0">
          <div className="flex items-center gap-2.5 px-3 py-3 border-b border-border">
            <img src={halogateLogoUrl} className="h-7 w-7 rounded-md object-cover shrink-0" alt="Halogate" />
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="text-sm font-semibold text-foreground truncate leading-tight" data-testid="text-org-name">Halogate</p>
              <p className="text-[11px] text-muted-foreground truncate leading-tight">{orgName}</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="flex-1 overflow-y-auto">
          {/* Quick Access */}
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
                          "h-8 px-2.5 gap-2.5 rounded-md text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/8 text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                        )}
                        data-testid={`nav-${item.id}`}
                      >
                        <Link href={item.href}>
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* My Corridors — corridor-first navigation lens */}
          <SidebarGroup className="py-1 group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel className="px-2.5 text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase">
              My Corridors
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {BRIDGE_CORRIDORS.slice(0, 6).map(corridor => {
                  const status = sidebarCorridorStatus(corridor);
                  const dotClass = status === "red" ? "bg-red-500" : status === "amber" ? "bg-amber-500" : "bg-emerald-500";
                  const href = `/cross-border-bridge?source=${corridor.sourceRegion}&target=${corridor.targetRegion}`;
                  const active = isActive(href.split("?")[0]);
                  const shortLabel = corridor.label.split("→")[0].trim().split(" ")[0];
                  const targetShort = corridor.label.split("→")[1]?.trim().split(" ")[0] ?? corridor.targetRegion;
                  return (
                    <SidebarMenuItem key={corridor.id}>
                      <SidebarMenuButton
                        asChild
                        tooltip={corridor.label}
                        className={cn(
                          "h-8 px-2.5 gap-2 rounded-md text-sm transition-colors",
                          active
                            ? "bg-primary/8 text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                        )}
                        data-testid={`nav-corridor-${corridor.id}`}
                      >
                        <Link href={href}>
                          <span className="text-xs leading-none shrink-0">
                            {CORRIDOR_REGION_FLAGS[corridor.sourceRegion]}
                          </span>
                          <span className="truncate flex-1 text-xs">
                            {shortLabel} → {targetShort}
                          </span>
                          <span className={cn("h-1.5 w-1.5 rounded-full shrink-0 ml-auto", dotClass)} />
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Favorites */}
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
                            <span className="truncate text-sm">{item.title}</span>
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
                      {showAllFavorites ? "Show less" : `Show all (${favoriteItems.length})`}
                    </button>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {/* Nav Groups */}
          {filteredGroups.map((group) => {
            const expanded = expandedGroups[group.id] !== false;
            return (
              <SidebarGroup key={group.id} className="py-1">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="flex items-center justify-between w-full px-2.5 py-1 rounded-md hover:bg-accent/40 group-data-[collapsible=icon]:hidden transition-colors"
                  data-testid={`button-toggle-${group.id}`}
                  aria-expanded={expanded}
                >
                  <span className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground/60">
                    {group.label}
                  </span>
                  {expanded
                    ? <ChevronUp className="h-2.5 w-2.5 text-muted-foreground/40" />
                    : <ChevronDown className="h-2.5 w-2.5 text-muted-foreground/40" />
                  }
                </button>
                {(expanded || iconMode) && (
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        const isFav = favorites.includes(item.id);
                        const isHovered = hoveredItem === item.id;
                        return (
                          <SidebarMenuItem key={item.id}>
                            <div
                              className="relative flex items-center group/item"
                              onMouseEnter={() => setHoveredItem(item.id)}
                              onMouseLeave={() => setHoveredItem(null)}
                            >
                              <SidebarMenuButton
                                asChild
                                tooltip={item.title}
                                className={cn(
                                  "flex-1 h-8 px-2.5 gap-2.5 rounded-md text-sm transition-colors pr-8",
                                  active
                                    ? "bg-primary/8 text-primary font-medium"
                                    : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                                )}
                                data-testid={`nav-${item.id}`}
                              >
                                <Link href={item.href}>
                                  <Icon className="h-3.5 w-3.5 shrink-0" />
                                  <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                                </Link>
                              </SidebarMenuButton>
                              {/* Favorite toggle — visible on hover or when already starred */}
                              {!iconMode && (
                                <button
                                  onClick={(e) => toggleFavorite(e, item.id)}
                                  className={cn(
                                    "absolute right-2 h-5 w-5 flex items-center justify-center rounded transition-opacity",
                                    "group-data-[collapsible=icon]:hidden",
                                    isFav
                                      ? "opacity-100"
                                      : isHovered ? "opacity-60 hover:opacity-100" : "opacity-0"
                                  )}
                                  aria-label={isFav ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
                                  data-testid={`button-fav-${item.id}`}
                                >
                                  <Star
                                    className={cn(
                                      "h-3 w-3",
                                      isFav ? "fill-amber-500 text-amber-500" : "text-muted-foreground"
                                    )}
                                  />
                                </button>
                              )}
                            </div>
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

        {/* Readiness Pulse — always visible */}
        {healthScore !== null && (
          <Link href="/dashboard" className="group-data-[collapsible=icon]:hidden mx-3 mb-1 block" data-testid="link-readiness-pulse">
            <div className={cn(
              "flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors hover:opacity-90 cursor-pointer",
              healthScore >= 80
                ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                : healthScore >= 50
                ? "bg-amber-500/5 border-amber-500/20 text-amber-700 dark:text-amber-400"
                : "bg-red-500/5 border-red-500/20 text-red-700 dark:text-red-400"
            )}>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={cn(
                    "animate-ping absolute inline-flex h-full w-full rounded-full opacity-60",
                    healthScore >= 80 ? "bg-emerald-400" : healthScore >= 50 ? "bg-amber-400" : "bg-red-400"
                  )} />
                  <span className={cn(
                    "relative inline-flex rounded-full h-2 w-2",
                    healthScore >= 80 ? "bg-emerald-500" : healthScore >= 50 ? "bg-amber-500" : "bg-red-500"
                  )} />
                </span>
                <span className="font-semibold">Readiness Pulse</span>
              </div>
              <span className="font-bold tabular-nums">{healthScore}%</span>
            </div>
          </Link>
        )}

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
                  <p className="text-[11px] text-muted-foreground truncate capitalize">{userRole}</p>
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
