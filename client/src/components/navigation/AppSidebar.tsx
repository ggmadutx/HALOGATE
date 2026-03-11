import { Link, useLocation } from "wouter";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarMenuBadge,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import {
  Database,
  GraduationCap,
  Shield,
  AlertTriangle,
  LogOut,
  ChevronDown,
  Bot,
  Brain,
  Activity,
  ClipboardCheck,
  Building2,
  Cookie,
  Target,
  Home,
  FolderOpen,
  Cog,
  PieChart,
  Globe,
  Users,
  HelpCircle,
  Zap,
  CheckCircle2,
  Gavel,
  ShieldCheck,
  UserCheck,
  BarChart3,
  Blocks,
  UserCog,
  Lock,
  ScrollText,
  Settings,
  Workflow,
  Search,
  Bug,
  ServerCrash,
  Key,
  RefreshCw,
  Star,
  TrendingUp,
  FileText,
  PenLine,
  BookOpen,
  Heart,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { featureRegistry, type Feature, type FeatureCluster } from "@/lib/featureRegistry";
import { getRolePersona } from "@/lib/roleConfig";
import { navigationAnalytics } from "@/lib/navigationAnalytics";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Roles that should NOT see this item. If user's role is in this list, item is hidden. */
  hiddenRoles?: string[];
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
  defaultOpen?: boolean;
}

const navGroups: NavGroup[] = [
  {
    id: "compliance",
    label: "Compliance",
    icon: Shield,
    items: [
      { title: "Assessment Hub", url: "/assessment-hub", icon: Target },
      { title: "Controls Library", url: "/enterprise-controls", icon: Lock },
      { title: "Compliance Copilot", url: "/ai-recommendations", icon: Brain },
      { title: "Policy Workspace", url: "/policy-workspace", icon: Gavel },
      { title: "Compliance Calendar", url: "/compliance-calendar", icon: ClipboardCheck },
      { title: "Healthcare", url: "/healthcare-governance", icon: Heart },
    ],
  },
  {
    id: "privacy",
    label: "Privacy",
    icon: Cookie,
    items: [
      { title: "Consent Records", url: "/consent-hub?tab=records", icon: FileText },
      { title: "Cookie & Platform", url: "/consent-hub?tab=platform", icon: Cookie },
      { title: "Consent Orchestration", url: "/consent-hub?tab=orchestration", icon: Workflow },
      { title: "DSAR Requests", url: "/dsar", icon: UserCheck },
      { title: "Privacy Controls", url: "/privacy-controls", icon: Lock },
      { title: "Data Inventory", url: "/data-inventory", icon: Database },
      { title: "ROPA", url: "/ropa-generator", icon: ScrollText },
    ],
  },
  {
    id: "audit",
    label: "Audit",
    icon: ClipboardCheck,
    items: [
      { title: "Audit Hub", url: "/audit-workspace-hub", icon: ClipboardCheck },
      { title: "Evidence Hub", url: "/evidence-hub", icon: FolderOpen },
      { title: "Evidence Anchoring", url: "/evidence-anchoring", icon: Blocks },
      { title: "Certification", url: "/certification-hub", icon: CheckCircle2 },
    ],
  },
  {
    id: "security",
    label: "Security",
    icon: ShieldCheck,
    items: [
      { title: "Access Control", url: "/access-control", icon: UserCog },
      { title: "Vulnerability Mgmt", url: "/vulnerability-management", icon: Bug },
      { title: "BCDR Testing", url: "/bcdr-testing", icon: ServerCrash },
      { title: "Digital Signatures", url: "/digital-signatures", icon: PenLine },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    icon: Workflow,
    items: [
      { title: "Automation Hub", url: "/automation-hub", icon: Zap, hiddenRoles: ["viewer"] },
      { title: "Incident Hub", url: "/incident-hub", icon: AlertTriangle },
      { title: "Vendor Management", url: "/vendor-management", icon: Building2 },
      { title: "Change Management", url: "/change-management", icon: RefreshCw },
    ],
  },
  {
    id: "blockchain",
    label: "Blockchain",
    icon: Blocks,
    items: [
      { title: "Blockchain Hub", url: "/blockchain-hub", icon: Blocks },
      { title: "MiCA/DORA Incidents", url: "/mica-dora?tab=incidents", icon: AlertTriangle, hiddenRoles: ["viewer"] },
      { title: "Regulatory Liaison", url: "/regulatory-liaison", icon: Users, hiddenRoles: ["viewer"] },
      { title: "Readiness Paths", url: "/readiness-paths", icon: Target },
      { title: "VASP & Travel Rule", url: "/travel-rule", icon: Zap },
      { title: "Blockchain Analytics", url: "/blockchain-analytics", icon: BarChart3 },
      { title: "Smart Contract Audit", url: "/smart-contract-audit", icon: ShieldCheck },
    ],
  },
  {
    id: "regulatory",
    label: "Regulatory",
    icon: Globe,
    items: [
      { title: "Regulatory Intelligence", url: "/regulatory-intelligence", icon: Activity },
      { title: "Regional Compliance", url: "/regional-compliance", icon: Globe, hiddenRoles: ["viewer"] },
      { title: "AI Governance", url: "/ai-governance", icon: Brain, hiddenRoles: ["viewer"] },
      { title: "AI Trust Dashboard", url: "/ai-trust-dashboard", icon: ShieldCheck, hiddenRoles: ["viewer"] },
      { title: "Compliance Guides", url: "/compliance-guidance", icon: BookOpen },
    ],
  },
  {
    id: "training",
    label: "Training",
    icon: GraduationCap,
    items: [
      { title: "Training Center", url: "/training", icon: GraduationCap },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    items: [
      { title: "Settings", url: "/settings", icon: Cog },
      { title: "API Keys", url: "/api-keys", icon: Key, hiddenRoles: ["viewer", "auditor"] },
      { title: "Audit Log", url: "/audit-log", icon: ScrollText },
      { title: "AI Quality Monitor", url: "/ai-monitoring", icon: Brain },
    ],
  },
];

type SidebarSection =
  | "compliance"
  | "privacy"
  | "audit"
  | "security"
  | "operations"
  | "blockchain"
  | "regulatory"
  | "training"
  | "settings";

const SECTION_CLUSTERS: Record<SidebarSection, FeatureCluster[]> = {
  compliance: ["regulatory_legal", "program_ops"],
  privacy: ["rights_ops", "policy_consent"],
  audit: ["program_ops"],
  security: ["enterprise_security"],
  operations: ["ai_automation", "program_ops"],
  blockchain: ["mica_licensing", "token_assets", "protocol_security", "vasp_crossborder", "privacy_infra"],
  regulatory: ["regulatory_legal", "intel_analytics"],
  training: ["support"],
  settings: ["settings"],
};

function shouldShowSection(
  section: SidebarSection,
  userRole: string | undefined,
  showAll: boolean,
  isDemo?: boolean
): boolean {
  if (showAll || isDemo) return true;
  if (section === "settings") return true;

  const persona = getRolePersona(userRole);
  const relevantClusters = persona.relevantClusters;
  const sectionClusters = SECTION_CLUSTERS[section];

  return sectionClusters.some(cluster => relevantClusters.includes(cluster));
}

function isItemActive(location: string, url: string): boolean {
  if (location === url) return true;
  if (url.includes("?")) {
    return location.startsWith(url.split("?")[0]) && location.includes(url.split("?")[1]);
  }
  return location.startsWith(url + "/");
}

function NavGroupSection({ group, location, userRole }: { group: NavGroup; location: string; userRole?: string }) {
  const visibleItems = group.items.filter(item =>
    !item.hiddenRoles || !userRole || !item.hiddenRoles.includes(userRole)
  );
  const hasActiveItem = visibleItems.some((item) => isItemActive(location, item.url));
  const [isOpen, setIsOpen] = useState(group.defaultOpen || false);
  const isExpanded = isOpen || hasActiveItem;

  if (visibleItems.length === 0) return null;

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsOpen}>
      <SidebarGroup>
        <CollapsibleTrigger asChild>
          <SidebarGroupLabel className="cursor-pointer text-xs uppercase tracking-wider flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <group.icon className="w-3 h-3" />
              <span>{group.label}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {!isExpanded && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                  {visibleItems.length}
                </Badge>
              )}
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ease-in-out ${isExpanded ? "" : "-rotate-90"}`}
              />
            </div>
          </SidebarGroupLabel>
        </CollapsibleTrigger>
        <CollapsibleContent className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-top-1 data-[state=open]:slide-in-from-top-1 duration-200">
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={isItemActive(location, item.url)}
                  >
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

function FrequentlyUsedSection({ location }: { location: string }) {
  const [frequentlyUsed, setFrequentlyUsed] = useState<Array<{
    id: string;
    title: string;
    path: string;
    count: number;
  }>>([]);

  const [pinnedFeatures, setPinnedFeatures] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("sidebar_pinned_features");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const features = navigationAnalytics.getFrequentlyUsed(5);
    setFrequentlyUsed(features);
  }, [location]);

  const togglePin = (featureId: string) => {
    setPinnedFeatures(prev => {
      const newPinned = prev.includes(featureId)
        ? prev.filter(id => id !== featureId)
        : [...prev, featureId];

      localStorage.setItem("sidebar_pinned_features", JSON.stringify(newPinned));
      return newPinned;
    });
  };

  const displayFeatures = useMemo(() => {
    const pinned = pinnedFeatures
      .map(id => frequentlyUsed.find(f => f.id === id))
      .filter(Boolean) as typeof frequentlyUsed;

    const nonPinned = frequentlyUsed.filter(f => !pinnedFeatures.includes(f.id));

    return [...pinned, ...nonPinned].slice(0, 5);
  }, [pinnedFeatures, frequentlyUsed]);

  if (displayFeatures.length === 0) return null;

  return (
    <SidebarGroup data-testid="frequently-used-panel">
      <SidebarGroupLabel className="text-xs uppercase tracking-wider flex items-center gap-2">
        <TrendingUp className="w-3 h-3" />
        Frequently Used
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {displayFeatures.map((feature) => {
            const isPinned = pinnedFeatures.includes(feature.id);

            return (
              <SidebarMenuItem key={feature.id}>
                <SidebarMenuButton
                  asChild
                  isActive={location === feature.path || location.startsWith(feature.path + "/")}
                >
                  <Link href={feature.path} data-testid={`link-frequent-${feature.id}`}>
                    <span className="flex-1">{feature.title}</span>
                  </Link>
                </SidebarMenuButton>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    togglePin(feature.id);
                  }}
                  className="ml-auto mr-2"
                  data-testid={`pin-${feature.id}`}
                  title={isPinned ? "Unpin" : "Pin"}
                >
                  <Star
                    className={`h-3 w-3 ${
                      isPinned
                        ? "fill-amber-500 text-amber-500"
                        : "text-muted-foreground hover:text-amber-500"
                    }`}
                  />
                </button>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function HelpSection({ location }: { location: string }) {
  const helpItems = [
    { title: "AI Assistant", url: "/ai-assistant", icon: Bot },
    { title: "Support", url: "/support", icon: HelpCircle },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-xs uppercase tracking-wider flex items-center gap-2">
        <HelpCircle className="w-3 h-3" />
        Help
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {helpItems.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                asChild
                isActive={location === item.url || location.startsWith(item.url + "/")}
              >
                <Link href={item.url} data-testid={`link-help-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}


export function AppSidebar() {
  const [location] = useLocation();
  const { user, isLoading, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const [showAll, setShowAll] = useState(() => {
    const saved = localStorage.getItem("sidebar_show_all");
    return saved === "true";
  });

  const handleShowAllToggle = (checked: boolean) => {
    setShowAll(checked);
    localStorage.setItem("sidebar_show_all", checked.toString());
  };

  const filteredFeatures = searchQuery.trim()
    ? featureRegistry.filter((feature) => {
        const query = searchQuery.toLowerCase();
        return (
          feature.title.toLowerCase().includes(query) ||
          feature.shortTitle.toLowerCase().includes(query) ||
          feature.description.toLowerCase().includes(query) ||
          feature.keywords.some((k) => k.includes(query)) ||
          feature.url.toLowerCase().includes(query)
        );
      })
    : [];

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-3">
          <img
            src={halogateLogoUrl}
            alt="Halogate"
            className="h-8 w-8 rounded-md object-cover"
          />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">Halogate</span>
            <span className="text-xs text-muted-foreground">Privacy Platform</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-2 space-y-1 overflow-y-auto scroll-smooth">
        <div className="px-3 pb-2 space-y-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-9"
              data-testid="sidebar-search"
            />
          </div>

          {user && user.role !== "admin" && user.role !== "viewer" && !searchQuery.trim() && (
            <div className="flex items-center justify-between gap-2 px-1">
              <Label htmlFor="show-all-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Show all features
              </Label>
              <Switch
                id="show-all-toggle"
                checked={showAll}
                onCheckedChange={handleShowAllToggle}
                data-testid="toggle-show-all"
              />
            </div>
          )}
        </div>

        {searchQuery.trim() && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider">
              Search Results ({filteredFeatures.length})
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredFeatures.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    No features found
                  </div>
                ) : (
                  filteredFeatures.slice(0, 10).map((feature) => {
                    const FeatureIcon = feature.icon;
                    return (
                      <SidebarMenuItem key={feature.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={location === feature.url}
                        >
                          <Link href={feature.url}>
                            <FeatureIcon className="h-4 w-4" />
                            <span>{feature.shortTitle}</span>
                            {feature.new && (
                              <SidebarMenuBadge>New</SidebarMenuBadge>
                            )}
                            {feature.premium && (
                              <SidebarMenuBadge>Pro</SidebarMenuBadge>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {!searchQuery.trim() && (
          <>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location === "/dashboard" || location === "/"}
                      className="font-medium"
                    >
                      <Link href="/dashboard" data-testid="link-nav-dashboard">
                        <Home className="h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location === "/executive-dashboard"}
                    >
                      <Link href="/executive-dashboard" data-testid="link-nav-executive">
                        <PieChart className="h-4 w-4" />
                        <span>Executive View</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <FrequentlyUsedSection location={location} />

            <SidebarSeparator className="mx-3" />

            {navGroups.map((group) => {
              if (!shouldShowSection(group.id as SidebarSection, user?.role, showAll, user?.isDemo)) {
                return null;
              }
              return <NavGroupSection key={group.id} group={group} location={location} userRole={user?.role} />;
            })}

            <SidebarSeparator className="mx-3" />

            <HelpSection location={location} />
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        {(user?.role === "halogate_admin" || user?.role === "halogate_support") && (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild className="bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                <Link href="/halogate-admin" data-testid="link-nav-admin">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Command Center</span>
                  <Badge variant="outline" className="ml-auto bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px] px-1.5">
                    STAFF
                  </Badge>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}

        <div className="flex items-center gap-3 px-2 py-2">
          {isLoading ? (
            <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
          ) : user ? (
            <>
              <Avatar className="h-9 w-9 shrink-0">
                {user.profileImageUrl ? (
                  <AvatarImage src={user.profileImageUrl} alt={user.firstName || "User"} />
                ) : null}
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {user.firstName?.[0] || user.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" data-testid="text-user-name">
                  {user.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user.email}
                </p>
                <p className="text-xs text-muted-foreground truncate capitalize" data-testid="text-user-role">
                  {user.role?.replace(/_/g, " ")}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => logout()}
                data-testid="button-logout"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="outline" className="w-full flex-1" data-testid="button-login" asChild>
              <Link href="/login">
                Sign In
              </Link>
            </Button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
