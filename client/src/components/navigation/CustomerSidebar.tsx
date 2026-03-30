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
  Shield,
  Lock,
  Database,
  FileText,
  Users,
  AlertTriangle,
  FileCheck,
  Scale,
  Key,
  Zap,
  BarChart3,
  Settings,
  Star,
  LayoutGrid,
  ChevronRight,
  LogOut,
  User,
  Building2,
  CreditCard,
  Bell,
  GraduationCap,
  Target,
  Blocks,
  Bot,
  Workflow,
  BookOpen,
  Fingerprint,
  Search,
  Gauge,
  ClipboardList,
  ChevronUp,
  Sparkles,
  Globe2,
  Network,
  ArrowLeftRight,
  MessageSquare,
  UserCheck,
  Bug,
  Activity,
  Coins,
  MessageSquareWarning,
  Calendar,
  ArrowRightLeft,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrgProfile } from "@shared/schema";
import { useCustomerArchetype } from "@/hooks/useCustomerArchetype";
import { isSidebarGroupRelevant, CUSTOMER_ARCHETYPES } from "@/lib/customerArchetypes";
import { JourneyProgressCompact } from "@/components/journey/JourneyProgress";
import { ArchetypeSelectorDialog } from "@/components/dashboard/ArchetypeSelector";
import { Eye, EyeOff } from "lucide-react";

const halogateLogoUrl = "/images/halogate-logo.jpg";

interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
  defaultOpen?: boolean;
}

const sidebarNavGroups: NavGroup[] = [
  {
    id: "essentials",
    label: "Essentials",
    icon: Sparkles,
    defaultOpen: true,
    items: [
      { id: "dashboard", title: "Today", href: "/dashboard", icon: LayoutDashboard },
      { id: "action-items", title: "Action Items", href: "/compliance-calendar", icon: ClipboardList },
      { id: "guidance-center", title: "Guidance Center", href: "/guidance-center", icon: Gauge },
      { id: "readiness-paths", title: "Readiness Paths", href: "/readiness-paths", icon: Compass },
    ],
  },
  {
    id: "privacy-data",
    label: "Privacy & Data",
    icon: Shield,
    defaultOpen: false,
    items: [
      { id: "dsar", title: "DSAR Management", href: "/dsar", icon: Users },
      { id: "privacy-complaints", title: "Complaint Tracking", href: "/privacy-complaints", icon: MessageSquareWarning },
      { id: "retention-schedules", title: "Retention Schedules", href: "/retention-schedules", icon: Calendar },
      { id: "data-corrections", title: "Correction Propagation", href: "/data-correction-propagation", icon: ArrowRightLeft },
      { id: "consent", title: "Consent Hub", href: "/consent-hub", icon: Fingerprint },
      { id: "data-inventory", title: "Data Inventory", href: "/data-inventory", icon: Database },
      { id: "pia", title: "Privacy Assessments", href: "/pia", icon: FileText },
      { id: "incidents", title: "Incidents & Breach", href: "/incident-hub", icon: AlertTriangle },
      { id: "ropa", title: "RoPA Generator", href: "/ropa-generator", icon: FileCheck },
      { id: "legal-basis", title: "Legal Basis", href: "/legal-basis-justification", icon: Scale },
      { id: "data-discovery", title: "Data Discovery", href: "/data-discovery", icon: Search },
      { id: "privacy-notices", title: "Privacy Notices", href: "/privacy-notices", icon: Bell },
      { id: "whistleblower", title: "Whistleblower Channel", href: "/whistleblower", icon: MessageSquare },
    ],
  },
  {
    id: "security-controls",
    label: "Security & Controls",
    icon: Lock,
    defaultOpen: false,
    items: [
      { id: "controls", title: "Controls Library", href: "/enterprise-controls", icon: Shield },
      { id: "security-posture", title: "Security Posture", href: "/security-posture", icon: Target },
      { id: "vendor-mgmt", title: "Vendor Management", href: "/vendor-management", icon: Building2 },
      { id: "access-control", title: "Access Control", href: "/access-control", icon: Lock },
      { id: "crypto-shredding", title: "Crypto-Shredding", href: "/crypto-shredding", icon: Key },
      { id: "policies", title: "Policy Library", href: "/policies", icon: BookOpen },
      { id: "access-reviews", title: "Access Reviews", href: "/access-reviews", icon: UserCheck },
      { id: "vulnerability-mgmt", title: "Vulnerability Management", href: "/vulnerability-management", icon: Bug },
      { id: "security-training", title: "Security Training", href: "/security-training", icon: GraduationCap },
      { id: "physical-security", title: "Physical Security", href: "/physical-security", icon: Shield },
    ],
  },
  {
    id: "compliance-audit",
    label: "Compliance & Audit",
    icon: FileCheck,
    defaultOpen: false,
    items: [
      { id: "audit-hub", title: "Audit Workspace", href: "/audit-workspace-hub", icon: FileCheck },
      { id: "certification-hub", title: "Certifications", href: "/certification-hub", icon: FileCheck },
      { id: "evidence-hub", title: "Evidence Hub", href: "/evidence-hub", icon: Shield },
      { id: "gap-analysis", title: "Gap Analysis", href: "/assessment-hub?tab=gap", icon: BarChart3 },
      { id: "control-gap-analysis", title: "Control Evidence Gaps", href: "/control-gap-analysis", icon: AlertTriangle },
      { id: "reports", title: "Reports & Analytics", href: "/reports", icon: BarChart3 },
      { id: "executive-dashboard", title: "Executive View", href: "/executive-dashboard", icon: BarChart3 },
      { id: "rcsa", title: "RCSA", href: "/rcsa", icon: ClipboardList },
      { id: "sox-compliance", title: "SOX Compliance", href: "/sox-compliance", icon: FileCheck },
      { id: "benchmarks", title: "Benchmarks", href: "/benchmarks", icon: BarChart3 },
      { id: "iso-gap-analysis", title: "ISO Gap Analysis", href: "/iso-gap-analysis", icon: Target },
      { id: "healthcare-governance", title: "Healthcare Governance", href: "/healthcare-governance", icon: Activity },
    ],
  },
  {
    id: "blockchain",
    label: "Blockchain & Web3",
    icon: Blocks,
    defaultOpen: false,
    items: [
      { id: "blockchain-hub", title: "Blockchain Hub", href: "/blockchain-hub", icon: Blocks },
      { id: "mica", title: "MiCA & DORA", href: "/mica-dora-hub", icon: Scale },
      { id: "mica-article-matrix", title: "Article Compliance Matrix", href: "/mica-article-matrix", icon: ClipboardList },
      { id: "travel-rule", title: "Travel Rule", href: "/travel-rule", icon: Shield },
      { id: "smart-contracts", title: "Smart Contract Audits", href: "/smart-contract-audit", icon: FileCheck },
      { id: "dao-governance", title: "DAO Governance", href: "/dao-governance", icon: Users },
      { id: "defi-compliance", title: "DeFi Compliance", href: "/defi-compliance", icon: Zap },
      { id: "stablecoin-reserves", title: "Stablecoin Reserves", href: "/stablecoin-reserves", icon: Coins },
      { id: "proof-of-reserves", title: "Proof of Reserves", href: "/proof-of-reserves", icon: Shield },
      { id: "zk-attestation", title: "ZK Attestation", href: "/zk-attestation", icon: Lock },
    ],
  },
  {
    id: "global-market",
    label: "Global Market Access",
    icon: Globe2,
    defaultOpen: true,
    items: [
      { id: "market-access", title: "Market Access Hub", href: "/global-market-access", icon: Globe2, badge: "New" },
      { id: "jurisdiction-mesh", title: "Jurisdiction Mesh", href: "/global-market-access?tab=mesh", icon: Network },
      { id: "licensing-pathways", title: "Licensing Pathways", href: "/global-market-access?tab=pathways", icon: ArrowLeftRight },
      { id: "pathway-compare", title: "Compare Pathways", href: "/global-market-access?tab=compare", icon: ArrowLeftRight },
      { id: "africa-eu-bridge", title: "Africa–EU Bridge", href: "/global-market-access?tab=africa-bridge", icon: Blocks },
      { id: "us-eu-access", title: "US → EU Access", href: "/global-market-access?tab=pathways", icon: Scale },
    ],
  },
  {
    id: "automation",
    label: "AI & Automation",
    icon: Bot,
    defaultOpen: false,
    items: [
      { id: "operations-center", title: "Operations Center", href: "/operations-center", icon: Gauge, badge: "New" },
      { id: "automation-hub", title: "Automation Hub", href: "/automation-hub", icon: Workflow },
      { id: "autonomous-agents", title: "Autonomous Agents", href: "/autonomous-agents", icon: Bot },
      { id: "ai-assistant", title: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
      { id: "integrations", title: "Integrations", href: "/integration-hub", icon: Zap },
      { id: "regulatory-intel", title: "Regulatory Intel", href: "/regulatory-intelligence", icon: Scale },
      { id: "cross-framework", title: "Cross-Framework Map", href: "/regulatory-cross-reference?tab=control-mappings", icon: ArrowLeftRight },
      { id: "ai-governance", title: "AI Governance", href: "/ai-governance", icon: Bot },
      { id: "knowledge-graph", title: "Knowledge Graph", href: "/knowledge-graph", icon: Network },
      { id: "training", title: "Training Portal", href: "/training", icon: GraduationCap },
    ],
  },
];

const FAVORITES_KEY = "halogate_sidebar_favorites";
const EXPANDED_KEY = "halogate_sidebar_expanded";

function getStoredFavorites(): string[] {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : ["dsar", "incidents", "controls", "audit-hub"];
  } catch {
    return ["dsar", "incidents", "controls", "audit-hub"];
  }
}

const EXPANDED_INITIALIZED_KEY = "halogate_sidebar_market_init";

function getStoredExpanded(): string[] {
  try {
    const stored = localStorage.getItem(EXPANDED_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const alreadyInit = localStorage.getItem(EXPANDED_INITIALIZED_KEY);
      if (!alreadyInit && !parsed.includes("global-market")) {
        parsed.push("global-market");
        localStorage.setItem(EXPANDED_INITIALIZED_KEY, "1");
      }
      return parsed;
    }
    localStorage.setItem(EXPANDED_INITIALIZED_KEY, "1");
    return ["essentials", "global-market"];
  } catch {
    return ["essentials", "global-market"];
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

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  const filteredNavGroups = useMemo(() => {
    if (!selectedArchetype || showAllFeatures) return sidebarNavGroups;
    return sidebarNavGroups.filter((group) => 
      group.id === "essentials" || isSidebarGroupRelevant(group.id, selectedArchetype)
    );
  }, [selectedArchetype, showAllFeatures]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify(Array.from(expandedGroups)));
  }, [expandedGroups]);

  const allItems = useMemo(() => {
    return sidebarNavGroups.flatMap((g) => g.items);
  }, []);

  const favoriteItems = useMemo(() => {
    return favorites
      .map((id) => allItems.find((item) => item.id === id))
      .filter(Boolean) as NavItem[];
  }, [favorites, allItems]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    return allItems.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  }, [searchQuery, allItems]);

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
  const orgName = orgProfile?.companyName || "Organization";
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
              <div className="flex items-center justify-between mt-2">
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
                      ) : (
                        <><Eye className="h-3 w-3" /> Show all</>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {showAllFeatures ? "Show only features relevant to your archetype" : "Show all platform features"}
                  </TooltipContent>
                </Tooltip>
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
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        const isFav = favorites.includes(item.id);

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

      <SidebarFooter className="border-t p-2">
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
