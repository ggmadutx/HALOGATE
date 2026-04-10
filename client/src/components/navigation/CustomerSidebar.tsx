import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Shield,
  ShieldCheck,
  Database,
  Search,
  Star,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { PortalSwitcher } from "./PortalSwitcher";
import {
  Bot,
  Zap,
  BarChart3,
  Globe2,
  ClipboardList,
  FileCheck,
  BookOpen,
  MapIcon,
  Activity,
  Globe,
  Lock,
  Network,
  CheckCircle,
  BadgeCheck,
  Scale,
  ArrowLeftRight,
  ListTodo,
  Flag,
  Award,
} from "lucide-react";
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
import { useCustomerArchetype } from "@/hooks/useCustomerArchetype";
import { isSidebarGroupRelevant } from "@/lib/customerArchetypes";
import { useQuery } from "@tanstack/react-query";
import type { OrgProfile } from "@shared/schema";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";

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
  { id: "today", title: "Today", href: "/dashboard", icon: LayoutDashboard },
  { id: "action-items", title: "Compliance Calendar", href: "/action-items", icon: ListTodo },
];

const sidebarNavGroups: NavGroup[] = [
  {
    id: "audit-integrity",
    label: "AUDIT INTEGRITY",
    items: [
      { id: "evidence-vault", title: "Evidence Vault", href: "/evidence-hub", icon: FileCheck, description: "Bitcoin-anchored, tamper-evident" },
    ],
  },
  {
    id: "us-compliance",
    label: "US COMPLIANCE",
    items: [
      { id: "us-compliance-hub", title: "US Compliance Hub", href: "/us-compliance", icon: Flag, description: "MTL tracker, BSA/AML, IRS 1099-DA, asset classification" },
      { id: "certification-readiness", title: "Certification Readiness", href: "/certifications", icon: Award, description: "SOC 2, ISO 27001, HIPAA readiness pathways" },
    ],
  },
  {
    id: "market-access",
    label: "MARKET ACCESS",
    items: [
      { id: "blockchain-web3", title: "Blockchain & Web3", href: "/market/blockchain", icon: Network },
    ],
  },
  {
    id: "identity-privacy",
    label: "IDENTITY & PRIVACY",
    items: [
      { id: "data-discovery", title: "Data Discovery", href: "/sovereign/data-discovery", icon: Database },
      { id: "dsar-management", title: "DSAR Management", href: "/sovereign/dsar", icon: Zap, description: "Data Subject Access Requests — handle in 30d" },
      { id: "consent-hub", title: "Consent Hub", href: "/sovereign/consent", icon: CheckCircle },
      { id: "privacy-assessments", title: "Privacy Assessments", href: "/privacy-assessments", icon: ClipboardList, description: "PIA / DPIA — assess risk before new data processing" },
      { id: "ropa-generator", title: "RoPA Generator", href: "/sovereign/inventory", icon: BookOpen, description: "Records of Processing Activities (Art. 30 GDPR)" },
      { id: "complaint-tracking", title: "Complaint Tracking", href: "/complaint-tracking", icon: Scale },
    ],
  },
  {
    id: "us-compliance",
    label: "US COMPLIANCE",
    items: [
      { id: "us-hub", title: "US Compliance Hub", href: "/compliance/us-hub", icon: Zap, description: "SEC/CFTC, FinCEN, & 50-State MTL" },
      { id: "cert-readiness", title: "Certification Hub", href: "/compliance/certification-hub", icon: BadgeCheck, description: "SOC 2, ISO 27001, & HIPAA Pathways" },
    ],
  },
  {
    id: "risk-security",
    label: "RISK & SECURITY",
    items: [
      { id: "control-frameworks", title: "Control Frameworks", href: "/audit/iso", icon: Scale },
      { id: "policy-manager", title: "Policy Manager", href: "/policies", icon: BookOpen },
      { id: "gap-analyzer", title: "Gap Analyzer", href: "/audit/manager", icon: BarChart3 },
      { id: "auditor-portal", title: "Auditor Verification", href: "/auditor-verification", icon: ShieldCheck },
      { id: "ai-governance", title: "AI Governance", href: "/ops/ai-gov", icon: Bot },
    ],
  },
];

const FAVORITES_KEY = "halogate_sidebar_favorites";

export function CustomerSidebar({ onOpenMegaDrawer }: { onOpenMegaDrawer: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const [griotOpen, setGriotOpen] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "audit-integrity": true,
    "us-compliance": true,
    "market-access": true,
    "identity-privacy": true,
    "risk-security": false,
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? JSON.parse(stored) : ["dsar-management", "evidence-vault"];
    } catch { return ["dsar-management", "evidence-vault"]; }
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
                  const active = item.href === "#griot" ? false : isActive(item.href);
                  const isGriot = item.href === "#griot";

                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        asChild={!isGriot}
                        className={cn(
                          "h-9 px-3 gap-3 rounded-md text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground/70 hover:text-foreground hover:bg-accent"
                        )}
                        data-testid={`nav-${item.id}`}
                        onClick={isGriot ? () => setGriotOpen(true) : undefined}
                      >
                        {isGriot ? (
                          <span className="flex items-center gap-3 w-full cursor-pointer">
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{item.title}</span>
                          </span>
                        ) : (
                          <Link href={item.href}>
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{item.title}</span>
                          </Link>
                        )}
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
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  ) : (
                    <ChevronUp className="h-3 w-3 text-muted-foreground" />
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
                                <div className="min-w-0 flex-1">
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

        <SecurityHeartbeat isCollapsed={state === "collapsed"} className="mx-3 mb-2" />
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
              <DropdownMenuItem onClick={() => logout()} className="text-destructive">Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <GriotSideSheet open={griotOpen} onClose={() => setGriotOpen(false)} />
    </>
  );
}
