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
  DropdownMenuLabel,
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
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";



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
  const [griotOpen, setGriotOpen] = useState(false);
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
    <>
      <Sidebar 
        collapsible="none" 
        className="w-16 border-r border-white/5 bg-[#09090b] z-40"
        data-testid="customer-sidebar"
      >
        <SidebarHeader className="h-14 flex items-center justify-center border-b border-white/5">
          <Link href="/dashboard" className="p-2 transition-transform hover:scale-105">
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-8 w-8 rounded-lg object-cover"
            />
          </Link>
        </SidebarHeader>

        <SidebarContent className="hide-scrollbar">
          <SidebarGroup className="px-0">
            <SidebarGroupContent>
              <SidebarMenu className="items-center py-4 space-y-4">
                {quickAccessItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <SidebarMenuItem key={item.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <SidebarMenuButton
                            asChild
                            className={cn(
                              "h-10 w-10 p-0 flex items-center justify-center rounded-xl transition-all duration-300",
                              active 
                                ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]" 
                                : "text-white/30 hover:text-white/60 hover:bg-white/5"
                            )}

                            data-testid={`nav-${item.id}`}
                          >
                            <Link href={item.href}>
                              <Icon className="h-5 w-5" />
                            </Link>
                          </SidebarMenuButton>
                        </TooltipTrigger>
                        <TooltipContent side="right" className="glass-spatial border-white/10 uppercase text-[10px] tracking-widest font-mono">
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    </SidebarMenuItem>
                  );
                })}

                <div className="h-px w-8 bg-white/5 mx-auto my-2" />

                {/* Tactical Griot Button */}
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button 
                        onClick={() => setGriotOpen(true)}
                        className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all group relative"
                      >
                        <Bot className="h-5 w-5 text-emerald-500/60 group-hover:text-emerald-500 transition-colors" />
                        <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="bg-[#09090b] text-emerald-500 border-emerald-500/20 uppercase text-[10px] tracking-[0.2em] font-mono">
                       Summon Griot
                    </TooltipContent>
                  </Tooltip>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3 space-y-4 border-t border-white/5 flex flex-col items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                onClick={onOpenMegaDrawer}
                className="h-10 w-10 flex items-center justify-center rounded-xl text-white/20 hover:text-white/60 hover:bg-white/5 transition-all"
              >
                <LayoutGrid className="h-5 w-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="glass-spatial border-white/10 uppercase text-[10px] tracking-widest font-mono">
              Systems Index
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-[10px] font-bold text-primary transition-transform hover:scale-110">
                {userInitials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" className="w-56 glass-spatial border-white/10">
               <DropdownMenuLabel className="font-display">Platform Instance</DropdownMenuLabel>
               <DropdownMenuSeparator className="bg-white/5" />
               <DropdownMenuItem asChild><Link href="/settings">Identity Forge</Link></DropdownMenuItem>
               {showAdminLink && <DropdownMenuItem asChild><Link href="/halogate-admin">The Forge (Admin)</Link></DropdownMenuItem>}
               <DropdownMenuSeparator className="bg-white/5" />
               <DropdownMenuItem onClick={() => logout()} className="text-destructive">Disconnect</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <GriotSideSheet open={griotOpen} onClose={() => setGriotOpen(false)} />
    </>
  );
}

