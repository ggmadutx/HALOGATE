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
  Map as MapIcon,
  Lock,
  CheckCircle,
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


const halogateLogoUrl = "/images/griot-logo.png";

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
  { id: "dashboard", title: "Compliance Today", href: "/dashboard", icon: LayoutDashboard },
  { id: "sovereign-data", title: "Sovereign Data", href: "/sovereign", icon: Database },
  { id: "audit-ready", title: "Audit-Ready Hub", href: "/audit", icon: Shield },
  { id: "market-intel", title: "Market Intelligence", href: "/market", icon: Globe2 },
  { id: "platform-ops", title: "Platform Ops", href: "/system", icon: Activity },
];

const DOMESTIC_12_MODULES = new Set([
  "pii-discovery", "dsar-automation", "consent-manager",
  "evidence-vault", "control-frameworks", "policy-manager", "gap-analyzer", "auditor-portal",
  "vendor-assessor", "vulnerability-scanner",
  "ai-governance", "identity-access"
]);

const sidebarNavGroups: NavGroup[] = [
  {
    id: "sovereign-data",
    label: "Sovereign Data",
    icon: Database,
    defaultOpen: true,
    items: [
      { id: "pii-discovery", title: "PII Discovery", href: "/sovereign/inventory", icon: Search, description: "Automated identity scanning across nodes" },
      { id: "dsar-automation", title: "DSAR Automation", href: "/sovereign/rights", icon: Users, description: "Fulfill subject data requests instantly" },
      { id: "consent-manager", title: "Consent Manager", href: "/sovereign/consent", icon: Fingerprint, description: "Global preference center management" },
      { id: "data-mapping", title: "Data Inventory", href: "/sovereign/inventory", icon: Database, description: "Live data flow visualization" },
      { id: "residency-guard", title: "Residency Guard", href: "/sovereign/inventory", icon: Shield, description: "Enforce jurisdictional data boundaries" },
    ],
  },
  {
    id: "audit-ready-hub",
    label: "Audit-Ready Hub",
    icon: Shield,
    defaultOpen: false,
    items: [
      { id: "evidence-vault", title: "Evidence & Audit Hub", href: "/evidence-hub", icon: FileCheck, description: "Blockchain-anchored audit evidence & workspace" },
      { id: "control-frameworks", title: "Control Frameworks", href: "/audit/iso", icon: Scale, description: "SOC 2, ISO 27001, & NDPA mapping" },
      { id: "policy-manager", title: "Policy Manager", href: "/policies", icon: BookOpen, description: "Legally signed governance artifacts" },
      { id: "gap-analyzer", title: "Gap Analyzer", href: "/audit/manager", icon: BarChart3, description: "Real-time remediation tracking" },
      { id: "auditor-portal", title: "Auditor Portal", href: "/evidence-hub?tab=audit-overview", icon: UserCheck, description: "Read-only verification gateway" },
    ],
  },
  {
    id: "market-intelligence",
    label: "Market Intelligence",
    icon: Globe2,
    defaultOpen: false,
    items: [
      { id: "jurisdiction-mesh", title: "Jurisdiction Mesh", href: "/market/mesh", icon: MapIcon, description: "Live regulatory status by region" },
      { id: "cross-border-bridge", title: "Cross-Border Bridge", href: "/cross-border-bridge", icon: ArrowLeftRight, description: "Map NDPA to MiCA/GDPR instantly" },
      { id: "regulatory-tracker", title: "MiCA/DORA Tracker", href: "/market/mica-dora", icon: Activity, description: "EU Digital Finance compliance status" },
      { id: "licensing-navigator", title: "Licensing Navigator", href: "/casp-licensing", icon: FileCheck, description: "VASP / CASP authorization pathways" },
      { id: "blockchain-web3", title: "Blockchain & Web3", href: "/market/blockchain", icon: Network, description: "Travel Rule, DeFi, DAO, ZK Attestation & Proof of Reserves" },
      { id: "travel-rule", title: "Travel Rule", href: "/travel-rule", icon: ArrowLeftRight, description: "FATF Travel Rule compliance gateway" },
      { id: "smart-contract-audit", title: "Smart Contract Audit", href: "/smart-contract-audit", icon: FileCheck, description: "Automated smart contract security review" },
      { id: "defi-compliance", title: "DeFi Compliance", href: "/defi-compliance", icon: Activity, description: "Decentralized finance regulatory controls" },
      { id: "dao-governance", title: "DAO Governance", href: "/dao-governance", icon: Building2, description: "Decentralized governance compliance" },
      { id: "stablecoin-reserves", title: "Stablecoin Reserves", href: "/stablecoin-reserves", icon: Shield, description: "Reserve attestation and monitoring" },
      { id: "proof-of-reserves", title: "Proof of Reserves", href: "/proof-of-reserves", icon: CheckCircle, description: "Cryptographic reserve verification" },
      { id: "zk-attestation", title: "ZK Attestation", href: "/zk-attestation", icon: Lock, description: "Zero-knowledge compliance proofs" },
      { id: "nft-compliance", title: "NFT Compliance", href: "/nft-compliance", icon: FileText, description: "NFT regulatory requirements" },
    ],
  },
  {
    id: "partner-risk",
    label: "Partner Risk (TPRM)",
    icon: Network,
    defaultOpen: false,
    items: [
      { id: "vendor-assessor", title: "Vendor Assessor", href: "/tprm/vendors", icon: Building2, description: "Automated third-party due diligence" },
      { id: "vulnerability-scanner", title: "Vulnerability Scanner", href: "/tprm/vendors", icon: AlertTriangle, description: "Live partner security health scores" },
      { id: "risk-register", title: "Risk Register", href: "/rcsa", icon: ClipboardList, description: "Consolidated enterprise risk map" },
      { id: "supply-chain-map", title: "Supply Chain Map", href: "/tprm/vendors", icon: Workflow, description: "Trace data across the vendor ecosystem" },
    ],
  },
  {
    id: "platform-ops",
    label: "Platform Ops",
    icon: Activity,
    defaultOpen: false,
    items: [
      { id: "sovereignty-pulse", title: "Sovereignty Pulse", href: "/system", icon: Zap, description: "Real-time policy enforcement telemetry" },
      { id: "ai-governance", title: "AI Governance", href: "/ops/ai-gov", icon: Bot, description: "Algorithmic audit and bias tracking" },
      { id: "identity-access", title: "Identity & Access", href: "/system/iam", icon: UserCheck, description: "FIDO2 / Passkey security lockdown" },
      { id: "automation-logs", title: "Automation Logs", href: "/system/logs", icon: Activity, description: "Tamper-proof audit trails" },
      { id: "trust-center", title: "Transparency Hub", href: "/ai-verification-hub", icon: BadgeCheck, description: "Public-facing compliance proof" },
    ],
  },
];

const FAVORITES_KEY = "griot_sidebar_favorites";
const EXPANDED_KEY = "griot_sidebar_expanded";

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
    let groups = sidebarNavGroups;

    // Filter for regional scope (US Domestic Step-Down)
    if (orgProfile?.regionScope === 'US_DOMESTIC' && !showAllFeatures) {
      groups = groups.map(group => ({
        ...group,
        items: group.items.filter(item => DOMESTIC_12_MODULES.has(item.id))
      })).filter(group => group.items.length > 0);
    }

    return (!selectedArchetype || showAllFeatures)
      ? groups
      : groups.filter((group) => 
          isSidebarGroupRelevant(group.id, selectedArchetype)
        );
  }, [selectedArchetype, showAllFeatures, orgProfile?.regionScope]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify(Array.from(expandedGroups)));
  }, [expandedGroups]);

  const allItems = useMemo(() => {
    const apps = [...quickAccessItems, ...sidebarNavGroups.flatMap((g) => g.items)];
    if (orgProfile?.regionScope === 'US_DOMESTIC' && !showAllFeatures) {
      return apps.filter(item => item.id === 'dashboard' || DOMESTIC_12_MODULES.has(item.id));
    }
    return apps;
  }, [orgProfile?.regionScope, showAllFeatures]);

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
            alt="Griot"
            className="h-8 w-8 rounded-lg object-cover shrink-0"
          />
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sm truncate">Griot</span>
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
        {orgProfile?.regionScope === 'US_DOMESTIC' && !showAllFeatures && (
          <div className="px-2 py-1">
            <Button 
              variant="outline" 
              className="w-full justify-start border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary h-9 gap-2 shadow-sm"
              onClick={() => setShowAllFeatures(true)}
              aria-label="Upgrade to global capabilities and unlock cross-border compliance modules."
              data-testid="button-go-global"
            >
              <Globe2 className="h-4 w-4" />
              <span className="text-xs font-semibold">Go Global</span>
            </Button>
          </div>
        )}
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
