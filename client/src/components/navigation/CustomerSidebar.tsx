import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  LayoutGrid,
  Shield,
  ShieldCheck,
  Database,
  FileText,
  Users,
  Search,
  Settings,
  Star,
  Plus,
  ArrowLeftRight,
  Bot,
  Zap,
  BarChart3,
  Globe2,
  Workflow,
  ClipboardList,
  AlertTriangle,
  FileCheck,
  UserCheck,
  BookOpen,
  Building2,
  MapIcon,
  Activity,
  Globe,
  Lock,
  Network,
  CheckCircle,
  BadgeCheck,
  Scale
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { useBridge } from "@/hooks/useBridge";

const halogateLogoUrl = "https://raw.githubusercontent.com/ggmadu/HALOGATE/main/halogate_ico.png";

const DOMESTIC_12_MODULES = new Set([
  'evidence-vault', 'policy-manager', 'gap-analyzer', 'auditor-portal',
  'vendor-assessor', 'vulnerability-scanner', 'risk-register', 'supply-chain-map',
  'sovereignty-pulse', 'ai-governance', 'identity-access', 'automation-logs'
]);

interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: any;
  description?: string;
  advanced?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  icon: any;
  defaultOpen: boolean;
  color?: string;
  items: NavItem[];
}

const quickAccessItems: NavItem[] = [
  { id: "dashboard", title: "Mission Control", href: "/dashboard", icon: LayoutDashboard },
  { id: "sovereign-data", title: "Sovereign Data Forge", href: "/sovereign/data-discovery", icon: Database },
  { id: "mica", title: "Regulatory Hub", href: "/market/mica-dora", icon: Globe },
  { id: "evidence-hub", title: "Audit Verification", href: "/evidence-hub", icon: ShieldCheck },
  { id: "risk-rcsa", title: "Enterprise Risk (RCSA)", href: "/rcsa", icon: ClipboardList },
];

const sidebarNavGroups: NavGroup[] = [
  {
    id: "sovereign-privacy",
    label: "Sovereign Privacy",
    icon: Database,
    defaultOpen: true,
    color: "text-emerald-500",
    items: [
      { id: "data-discovery", title: "Data Discovery", href: "/sovereign/data-discovery", icon: Search, description: "Automated PII/SPI inventory & classification" },
      { id: "isolation-control", title: "Isolation Control", href: "/sovereign/isolation", icon: Lock, description: "Tenant residency & encryption guardrails" },
      { id: "dsar-automator", title: "DSAR Automator", href: "/sovereign/dsar", icon: Zap, description: "Zero-touch subject access requests" },
    ],
  },
  {
    id: "audit-ready-hub",
    label: "Audit-Ready Hub",
    icon: ShieldCheck,
    defaultOpen: true,
    color: "text-emerald-500",
    items: [
      { id: "evidence-vault", title: "Evidence & Audit Hub", href: "/evidence-hub", icon: FileCheck, description: "Blockchain-anchored audit evidence & workspace" },
      { id: "control-frameworks", title: "Control Frameworks", href: "/audit/iso", icon: Scale, description: "SOC 2, ISO 27001, & NDPA mapping" },
      { id: "policy-manager", title: "Policy Manager", href: "/policies", icon: BookOpen, description: "Legally signed governance artifacts" },
      { id: "gap-analyzer", title: "Gap Analyzer", href: "/audit/manager", icon: BarChart3, description: "Real-time remediation tracking" },
      { id: "auditor-portal", title: "Auditor Verification", href: "/auditor-verification", icon: ShieldCheck, description: "Advanced cryptographic verification gateway" },
    ],
  },
  {
    id: "market-intelligence",
    label: "Market Intelligence",
    icon: Globe2,
    defaultOpen: false,
    color: "text-blue-400",
    items: [
      { id: "jurisdiction-mesh", title: "Jurisdiction Mesh", href: "/market/mesh", icon: MapIcon, description: "Live regulatory status by region" },
      { id: "cross-border-bridge", title: "Cross-Border Bridge", href: "/cross-border-bridge", icon: ArrowLeftRight, description: "Map NDPA to MiCA/GDPR instantly" },
      { id: "regulatory-tracker", title: "MiCA/DORA Tracker", href: "/market/mica-dora", icon: Activity, description: "EU Digital Finance compliance status" },
      { id: "licensing-navigator", title: "Licensing Navigator", href: "/casp-licensing", icon: FileCheck, description: "VASP / CASP authorization pathways" },
      { id: "blockchain-web3", title: "Blockchain & Web3", href: "/market/blockchain", icon: Network, description: "Travel Rule, DeFi, DAO, ZK Attestation & Proof of Reserves" },
    ],
  },
  {
    id: "platform-ops",
    label: "Platform Ops",
    icon: Activity,
    defaultOpen: false,
    color: "text-amber-400",
    items: [
      { id: "sovereignty-pulse", title: "Sovereignty Pulse", href: "/system", icon: Zap, description: "Real-time policy enforcement telemetry" },
      { id: "ai-governance", title: "AI Governance", href: "/ops/ai-gov", icon: Bot, description: "Algorithmic audit and bias tracking" },
      { id: "trust-center", title: "Transparency Hub", href: "/ai-verification-hub", icon: BadgeCheck, description: "Public-facing compliance proof" },
      { id: "automation-logs", title: "Automation Logs", href: "/system/logs", icon: Activity, description: "Tamper-proof audit trails" },
    ],
  },
];

const FAVORITES_KEY = "halogate_sidebar_favorites";

export function CustomerSidebar({ onOpenMegaDrawer }: { onOpenMegaDrawer: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [griotOpen, setGriotOpen] = useState(false);

  const userInitials = (user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase();
  const showAdminLink = isPlatformStaff(user);

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  const { data: nexusData } = useQuery<{ 
    agents: { id: string; status: string; focus: string }[] 
  }>({
    queryKey: ["/api/admin/global/reasoning-nexus"],
    refetchInterval: 10000, 
    enabled: !!user && showAdminLink
  });

  const isActive = (href: string) => {
    if (href === "/dashboard") return location === "/dashboard" || location === "/" || location === "/mission-control";
    return location === href || location.startsWith(href.split("?")[0]);
  };

  return (
    <>
      <Sidebar 
        collapsible="none" 
        className="w-16 border-r border-white/5 bg-[#09090b] z-40 transition-all duration-300"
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
                  const group = sidebarNavGroups.find(g => g.items.find(i => i.id === item.id));
                  const iconColor = group?.color || "text-white/30";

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
                              <Icon className={cn("h-5 w-5", active ? "text-primary" : iconColor)} />
                            </Link>
                          </SidebarMenuButton>
                        </TooltipTrigger>
                        <TooltipContent side="right" className="halo-glass border-white/10 uppercase text-[10px] tracking-widest font-mono">
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    </SidebarMenuItem>
                  );
                })}

                <div className="h-px w-8 bg-white/5 mx-auto my-2" />

                {/* Tactical Griot Button & Reasoning Pulse */}
                <SidebarMenuItem className="relative">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button 
                        onClick={() => setGriotOpen(true)}
                        className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all group relative"
                      >
                        <Bot className="h-5 w-5 text-emerald-500/60 group-hover:text-emerald-500 transition-colors" />
                        {nexusData?.agents?.some(a => a.status === "active") && (
                          <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="halo-glass border-emerald-500/20 text-emerald-500 uppercase text-[10px] tracking-[0.2em] font-mono">
                       {nexusData?.agents?.some(a => a.status === "active") ? "Nexus Active" : "Summon Griot"}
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
            <TooltipContent side="right" className="halo-glass border-white/10 uppercase text-[10px] tracking-widest font-mono">
              Systems Index
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-[10px] font-bold text-primary transition-transform hover:scale-110">
                {userInitials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" className="w-56 halo-glass border-white/10 p-2">
               <DropdownMenuLabel className="font-display hud-label">Platform Instance</DropdownMenuLabel>
               <DropdownMenuSeparator className="bg-white/5" />
               <DropdownMenuItem asChild className="focus:bg-white/5 focus:text-primary"><Link href="/settings">Identity Forge</Link></DropdownMenuItem>
               {showAdminLink && <DropdownMenuItem asChild className="focus:bg-white/5 focus:text-primary"><Link href="/halogate-admin">The Forge (Admin)</Link></DropdownMenuItem>}
               <DropdownMenuSeparator className="bg-white/5" />
               <DropdownMenuItem onClick={() => logout()} className="text-destructive focus:bg-destructive/10 focus:text-destructive">Disconnect</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
    </>
  );
}
