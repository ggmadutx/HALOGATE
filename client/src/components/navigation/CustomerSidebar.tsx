import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth, isPlatformStaff, isReseller } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  LayoutGrid,
  Shield,
  Database,
  FileText,
  Users,
  AlertTriangle,
  FileCheck,
  Scale,
  Zap,
  BarChart3,
  Settings,
  Star,
  ChevronRight,
  LogOut,
  User,
  UserCheck,
  Building2,
  CreditCard,
  Bell,
  GraduationCap,
  Bot,
  BookOpen,
  Fingerprint,
  Search,
  ClipboardList,
  ChevronUp,
  Sparkles,
  Globe2,
  ArrowLeftRight,
  MessageSquare,
  MessageSquareWarning,
  Calendar,
  Compass,
  Activity,
  Workflow,
  BadgeCheck,
  Network,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrgProfile } from "@shared/schema";
import { useCustomerArchetype } from "@/hooks/useCustomerArchetype";
import { useBridge } from "@/hooks/useBridge";
import { isSidebarGroupRelevant, CUSTOMER_ARCHETYPES } from "@/lib/customerArchetypes";
import { JourneyProgressCompact } from "@/components/journey/JourneyProgress";
import { ArchetypeSelectorDialog } from "@/components/dashboard/ArchetypeSelector";
import { Eye, EyeOff } from "lucide-react";
import { SecurityHeartbeat } from "./SecurityHeartbeat";


const halogateLogoUrl = "/images/halogate-logo.jpg";

interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  advanced?: boolean;
  description?: string;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
  defaultOpen?: boolean;
}

const quickAccessItems: NavItem[] = [
  { id: "dashboard", title: "Today", href: "/dashboard", icon: LayoutDashboard },
  { id: "compliance-autopilot", title: "Compliance Autopilot", href: "/compliance-autopilot", icon: Zap },
  { id: "action-items", title: "Action Items", href: "/compliance-calendar", icon: ClipboardList },
  { id: "operations-center", title: "Operations Center", href: "/operations-center", icon: Compass },
  { id: "ai-assistant", title: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
];

const sidebarNavGroups: NavGroup[] = [
  {
    id: "market-access",
    label: "Market Access",
    icon: Globe2,
    defaultOpen: true,
    items: [
      { id: "cross-border-bridge", title: "Cross-Border Bridge", href: "/cross-border-bridge", icon: ArrowLeftRight, description: "See how your NDPA/POPIA controls map to MiCA & GDPR" },
      { id: "market-access-hub", title: "Jurisdiction Mapper", href: "/global-market-access", icon: Globe2, description: "Select jurisdictions, get applicable frameworks" },
      { id: "mica", title: "MiCA & DORA", href: "/mica-dora-hub", icon: Scale, description: "EU crypto & digital finance regulations" },
      { id: "licensing-pathways", title: "Licensing Pathways", href: "/casp-licensing", icon: FileCheck, description: "CASP, EMI, VASP authorization steps" },
      { id: "cross-framework", title: "Cross-Framework Map", href: "/regulatory-cross-reference?tab=control-mappings", icon: Network, description: "Reuse controls across frameworks" },
    ],
  },
  {
    id: "identity-privacy",
    label: "Identity & Privacy",
    icon: Fingerprint,
    defaultOpen: false,
    items: [
      { id: "dsar", title: "DSAR Management", href: "/dsar", icon: Users, description: "Data Subject Access Requests — handle in 30 days" },
      { id: "consent", title: "Consent Hub", href: "/consent-hub", icon: Fingerprint },
      { id: "data-inventory", title: "Data Inventory", href: "/data-inventory", icon: Database },
      { id: "pia", title: "Privacy Assessments", href: "/pia", icon: FileText, description: "PIA / DPIA — assess risk before new data processing" },
      { id: "ropa", title: "RoPA Generator", href: "/ropa-generator", icon: FileCheck, description: "Records of Processing Activities (Art. 30 GDPR)" },
      { id: "privacy-complaints", title: "Complaint Tracking", href: "/privacy-complaints", icon: MessageSquareWarning },
      { id: "privacy-notices", title: "Privacy Notices", href: "/privacy-notices", icon: Bell, advanced: true },
      { id: "retention-schedules", title: "Retention Schedules", href: "/retention-schedules", icon: Calendar, advanced: true },
      { id: "legal-basis", title: "Legal Basis", href: "/legal-basis-justification", icon: Scale, advanced: true },
      { id: "whistleblower", title: "Whistleblower Channel", href: "/whistleblower", icon: MessageSquare, advanced: true },
    ],
  },
  {
    id: "risk-security",
    label: "Risk & Security",
    icon: Shield,
    defaultOpen: false,
    items: [
      { id: "incidents", title: "Incidents & Breach", href: "/incident-hub", icon: AlertTriangle },
      { id: "sentinel-oversight", title: "Sentinel Oversight", href: "/compliance/sentinel-oversight", icon: UserCheck, description: "Human-in-the-loop compliance control" },
      { id: "vendor-mgmt", title: "Vendor Management", href: "/vendor-management", icon: Building2 },
      { id: "rcsa", title: "RCSA", href: "/rcsa", icon: ClipboardList, description: "Risk & Control Self-Assessment — map risks to controls" },
      { id: "travel-rule", title: "Travel Rule", href: "/travel-rule", icon: Shield, description: "FATF Travel Rule — VASP-to-VASP data sharing" },
      { id: "defi-compliance", title: "DeFi Compliance", href: "/defi-compliance", icon: Zap },
      { id: "smart-contracts", title: "Smart Contracts", href: "/smart-contract-audit", icon: FileCheck },
      { id: "physical-security", title: "Physical Security", href: "/physical-security", icon: Shield, advanced: true },
    ],
  },
  {
    id: "governance-policy",
    label: "Governance & Policy",
    icon: Scale,
    defaultOpen: false,
    items: [
      { id: "policies", title: "Policy Library", href: "/policies", icon: BookOpen },
      { id: "ai-governance", title: "AI Governance", href: "/ai-governance", icon: Bot },
      { id: "training", title: "Training Portal", href: "/training", icon: GraduationCap },
      { id: "regulatory-intel", title: "Regulatory Intel", href: "/regulatory-intelligence", icon: Activity },
    ],
  },
  {
    id: "audit-proof",
    label: "Audit & Proof",
    icon: FileCheck,
    defaultOpen: false,
    items: [
      { id: "evidence-hub", title: "Evidence & Audit", href: "/evidence-hub", icon: Shield },
      { id: "evidence-anchoring", title: "Evidence Anchoring", href: "/evidence-anchoring", icon: Database, description: "Timestamp compliance evidence on Bitcoin (immutable)" },
      { id: "certification-hub", title: "Certifications", href: "/certification-hub", icon: FileCheck },
      { id: "gap-analysis", title: "Gap Analysis", href: "/assessment-hub?tab=gap", icon: BarChart3 },
      { id: "reports", title: "Reports & Analytics", href: "/reports", icon: BarChart3 },
      { id: "executive-dashboard", title: "Executive View", href: "/executive-dashboard", icon: BarChart3 },
      { id: "command-center", title: "Command Center", href: "/compliance-command-center", icon: Zap },
      { id: "strategic-resilience", title: "Strategic Resilience", href: "/strategic-resilience", icon: Workflow },
      { id: "ai-verification", title: "AI Verification", href: "/ai-verification-hub", icon: BadgeCheck },
    ],
  },
];

const FAVORITES_KEY = "halogate_sidebar_favorites";
const EXPANDED_KEY = "halogate_sidebar_expanded";

function getStoredFavorites(): string[] {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : ["cross-border-bridge", "mica", "evidence-hub"];
  } catch {
    return ["cross-border-bridge", "mica", "evidence-hub"];
  }
}

const PILLAR_MIGRATION_KEY = "halogate_sidebar_pillar_v2";

function getStoredExpanded(): string[] {
  try {
    const migrated = localStorage.getItem(PILLAR_MIGRATION_KEY);
    if (!migrated) {
      localStorage.setItem(PILLAR_MIGRATION_KEY, "1");
      const defaults: string[] = [];
      localStorage.setItem(EXPANDED_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const stored = localStorage.getItem(EXPANDED_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  } catch {
    return [];
  }
}

interface CustomerSidebarProps {
  onOpenMegaDrawer: () => void;
}

export function CustomerSidebar({ onOpenMegaDrawer }: CustomerSidebarProps) {
  const [location] = useLocation();
  const { user, logout, isLoggingOut } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const [favorites, setFavorites] = useState<string[]>(getStoredFavorites);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(getStoredExpanded())
  );
  const [searchQuery, setSearchQuery] = useState("");
  const { selectedArchetype, showAllFeatures, setShowAllFeatures } = useCustomerArchetype();
  const { state: bridgeState, relevantSidebarIds, corridorLabel } = useBridge();

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  const filteredNavGroups = useMemo(() => {
    return (!selectedArchetype || showAllFeatures)
      ? sidebarNavGroups
      : sidebarNavGroups.filter((group) => 
          isSidebarGroupRelevant(group.id, selectedArchetype)
        );
  }, [selectedArchetype, showAllFeatures]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify(Array.from(expandedGroups)));
  }, [expandedGroups]);

  const allItems = useMemo(() => {
    return [...quickAccessItems, ...sidebarNavGroups.flatMap((g) => g.items)];
  }, []);

  const favoriteItems = useMemo(() => {
    return favorites
      .map((id) => allItems.find((item) => item.id === id))
      .filter(Boolean) as NavItem[];
  }, [favorites, allItems]);

  const isItemVisible = (item: NavItem) => {
    if (showAllFeatures) return true;
    if (item.advanced && !favorites.includes(item.id)) return false;
    // When a bridge corridor is active, filter items to corridor-relevant ones
    // Favorites always remain visible regardless of corridor
    if (bridgeState.isActive && relevantSidebarIds.size > 0 && !favorites.includes(item.id)) {
      return relevantSidebarIds.has(item.id);
    }
    return true;
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    return allItems.filter(item =>
      isItemVisible(item) && (
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      )
    );
  }, [searchQuery, allItems, showAllFeatures, favorites]);

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => {
      if (prev.includes(itemId)) {
        return prev.filter((id) => id !== itemId);
      }
      if (prev.length >= 8) return prev;
      return [...prev, itemId];
    });
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return location === "/dashboard" || location === "/" || location === "/mission-control";
    return location === href || location.startsWith(href.split("?")[0]);
  };

  const userName = user?.firstName || user?.email?.split("@")[0] || "User";
  const userInitials = (user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase();
  const orgName = orgProfile?.name || "Organization";
  const showAdminLink = isPlatformStaff(user);
  const showPartnerLink = isReseller(user) || isPlatformStaff(user);

  return (
    <Sidebar collapsible="icon" data-testid="customer-sidebar">
      <SidebarHeader className="border-b p-3">
        <Link href="/dashboard" className="flex items-center gap-3" data-testid="link-sidebar-home">
          <img
            src={halogateLogoUrl}
            alt="Halogate"
            className="h-8 w-8 rounded-lg object-cover shrink-0"
          />
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sm truncate">Halogate</span>
              <span className="text-[11px] text-muted-foreground truncate">{orgName}</span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <ScrollArea className="flex-1">
          {!isCollapsed && bridgeState.isActive && corridorLabel && (
            <div className="px-3 pt-2 pb-1">
              <Link href="/cross-border-bridge?tab=bridge-lifecycle">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/15 transition-colors" data-testid="sidebar-active-bridge">
                  <Globe2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-mono text-teal-600 dark:text-teal-400 uppercase tracking-wider">Active Bridge</div>
                    <div className="text-xs font-medium truncate">{corridorLabel}</div>
                  </div>
                </div>
              </Link>
            </div>
          )}
          {!isCollapsed && (
            <div className="px-3 pt-2 pb-1">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Filter..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pl-8 text-sm bg-muted/50 border-none focus-visible:ring-1"
                  data-testid="input-sidebar-search"
                />
              </div>
            </div>
          )}

          {searchResults && searchResults.length > 0 && (
            <SidebarGroup>
              {!isCollapsed && (
                <SidebarGroupLabel className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                  Results ({searchResults.length})
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {searchResults.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          data-testid={`nav-search-${item.id}`}
                        >
                          <Link href={item.href} onClick={() => setSearchQuery("")}>
                            <Icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {searchResults && searchResults.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground" data-testid="sidebar-no-results">
              No features match "{searchQuery}"
            </div>
          )}

          {!searchResults && (
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {quickAccessItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          data-testid={`nav-${item.id}`}
                        >
                          <Link href={item.href}>
                            <Icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {!searchResults && favoriteItems.length > 0 && (
            <SidebarGroup>
              {!isCollapsed && (
                <SidebarGroupLabel className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                  Favorites
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {favoriteItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          data-testid={`nav-fav-${item.id}`}
                        >
                          <Link href={item.href}>
                            <Icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {!searchResults && !isCollapsed && selectedArchetype && (
            <div className="px-3 py-1.5">
              <JourneyProgressCompact />
            </div>
          )}

          {!searchResults && !isCollapsed && (
            <div className="px-3 py-1.5">
              <div className="flex items-center justify-between">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setShowAllFeatures(!showAllFeatures)}
                      className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="button-toggle-all-features"
                    >
                      {showAllFeatures ? (
                        <><EyeOff className="h-3 w-3" /> Focused view</>
                      ) : bridgeState.isActive ? (
                        <><Eye className="h-3 w-3" /> <span className="text-teal-500">Filtered to corridor</span></>
                      ) : (
                        <><Eye className="h-3 w-3" /> Show all</>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {showAllFeatures
                      ? "Show only features relevant to your corridor"
                      : bridgeState.isActive
                      ? `Showing tools for ${corridorLabel} — click to see all`
                      : "Show all platform features"}
                  </TooltipContent>
                </Tooltip>
                {selectedArchetype && (
                  <ArchetypeSelectorDialog
                    trigger={
                      <button
                        type="button"
                        className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                        data-testid="button-sidebar-change-archetype"
                      >
                        Change
                      </button>
                    }
                  />
                )}
              </div>
            </div>
          )}

          {!searchResults && filteredNavGroups.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = expandedGroups.has(group.id);

            if (isCollapsed) {
              return (
                <SidebarGroup key={group.id}>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.slice(0, 2).map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                          <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                              asChild
                              isActive={active}
                              data-testid={`nav-${item.id}`}
                            >
                              <Link href={item.href}>
                                <Icon className="h-4 w-4" />
                                <span>{item.title}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              );
            }

            return (
              <SidebarGroup key={group.id}>
                <SidebarGroupLabel
                  asChild
                  data-testid={`nav-group-${group.id}`}
                >
                <button
                  type="button"
                  className="flex items-center w-full cursor-pointer select-none hover:text-foreground transition-colors text-[11px] uppercase tracking-wider bg-transparent border-none p-0 font-inherit"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isExpanded}
                  aria-label={`Toggle ${group.label} section`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-1.5">
                      <GroupIcon className="h-3.5 w-3.5" />
                      <span>{group.label}</span>
                    </div>
                    <ChevronRight
                      className={cn(
                        "h-3 w-3 transition-transform duration-200",
                        isExpanded && "rotate-90"
                      )}
                    />
                  </div>
                </button>
                </SidebarGroupLabel>
                {isExpanded && (
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.filter(item => !item.advanced).map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        const isFav = favorites.includes(item.id);
                        const isBridgeRelevant = bridgeState.isActive && relevantSidebarIds.has(item.id);

                        return (
                          <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                              asChild
                              isActive={active}
                              data-testid={`nav-${item.id}`}
                            >
                              <Link href={item.href}>
                                <Icon className="h-4 w-4 shrink-0" />
                                <span className="flex flex-col min-w-0">
                                  <span>{item.title}</span>
                                  {item.description && (
                                    <span className="text-[10px] text-muted-foreground/70 font-normal leading-tight truncate">{item.description}</span>
                                  )}
                                </span>
                                {isBridgeRelevant && (
                                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" data-testid={`bridge-dot-${item.id}`} />
                                )}
                              </Link>
                            </SidebarMenuButton>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleFavorite(item.id);
                                  }}
                                  className={cn(
                                    "absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover/menu-item:opacity-100 hover:bg-accent transition-all",
                                    isFav && "opacity-100 text-yellow-500"
                                  )}
                                  aria-label={isFav ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
                                  data-testid={`btn-fav-${item.id}`}
                                >
                                  <Star className={cn("h-3 w-3", isFav && "fill-yellow-500")} />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent side="right">
                                {isFav ? "Remove from favorites" : "Add to favorites"}
                              </TooltipContent>
                            </Tooltip>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                    {group.items.some(item => item.advanced && isItemVisible(item)) && (
                      <>
                        <div className="px-3 pt-2 pb-1">
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-medium" data-testid={`label-advanced-${group.id}`}>Advanced</span>
                        </div>
                        <SidebarMenu>
                          {group.items.filter(item => item.advanced && isItemVisible(item)).map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);
                            const isFav = favorites.includes(item.id);
                            const isBridgeRelevant = bridgeState.isActive && relevantSidebarIds.has(item.id);

                            return (
                              <SidebarMenuItem key={item.id}>
                                <SidebarMenuButton
                                  asChild
                                  isActive={active}
                                  data-testid={`nav-${item.id}`}
                                >
                                  <Link href={item.href}>
                                    <Icon className="h-4 w-4" />
                                    <span>{item.title}</span>
                                    {isBridgeRelevant && (
                                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" data-testid={`bridge-dot-${item.id}`} />
                                    )}
                                  </Link>
                                </SidebarMenuButton>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        toggleFavorite(item.id);
                                      }}
                                      className={cn(
                                        "absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover/menu-item:opacity-100 hover:bg-accent transition-all",
                                        isFav && "opacity-100 text-yellow-500"
                                      )}
                                      aria-label={isFav ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
                                      data-testid={`btn-fav-${item.id}`}
                                    >
                                      <Star className={cn("h-3 w-3", isFav && "fill-yellow-500")} />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent side="right">
                                    {isFav ? "Remove from favorites" : "Add to favorites"}
                                  </TooltipContent>
                                </Tooltip>
                              </SidebarMenuItem>
                            );
                          })}
                        </SidebarMenu>
                      </>
                    )}
                  </SidebarGroupContent>
                )}
              </SidebarGroup>
            );
          })}

          {!searchResults && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={onOpenMegaDrawer}
                    tooltip="Browse All Features"
                    data-testid="nav-browse-all"
                  >
                    <LayoutGrid className="h-4 w-4" />
                    <span>Browse All Features</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive("/settings")}
                    data-testid="nav-settings"
                  >
                    <Link href="/settings">
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          )}
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="border-t p-2 space-y-2">
        <SecurityHeartbeat isCollapsed={isCollapsed} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "flex items-center gap-3 w-full rounded-lg p-2 hover:bg-accent transition-colors text-left",
                isCollapsed && "justify-center"
              )}
              data-testid="button-user-menu"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium shrink-0">
                {userInitials}
              </div>
              {!isCollapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{userName}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {(user?.role || "user").replace(/_/g, " ")}
                    </p>
                  </div>
                  <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{userName}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer" data-testid="menu-profile">
                <User className="h-4 w-4 mr-2" />
                Profile & Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer" data-testid="menu-billing">
                <CreditCard className="h-4 w-4 mr-2" />
                Billing & Plans
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/notifications" className="cursor-pointer" data-testid="menu-notifications">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </Link>
            </DropdownMenuItem>
            {showAdminLink && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/halogate-admin" className="cursor-pointer" data-testid="menu-admin">
                    <Shield className="h-4 w-4 mr-2" />
                    Admin Portal
                  </Link>
                </DropdownMenuItem>
              </>
            )}
            {showPartnerLink && (
              <DropdownMenuItem asChild>
                <Link href="/partners/portal" className="cursor-pointer" data-testid="menu-partner">
                  <Building2 className="h-4 w-4 mr-2" />
                  Partner Portal
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => logout()}
              disabled={isLoggingOut}
              className="cursor-pointer text-destructive focus:text-destructive"
              data-testid="menu-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {isLoggingOut ? "Signing out..." : "Sign Out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
