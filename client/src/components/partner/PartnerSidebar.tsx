import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import { usePartnerArchetype } from "@/hooks/usePartnerArchetype";
import { isPartnerSidebarGroupRelevant } from "@/lib/partnerArchetypes";
import { 
  LayoutDashboard, 
  Activity, 
  Users, 
  ClipboardCheck, 
  Building2, 
  ShieldCheck, 
  UserCheck, 
  Bot, 
  Anchor, 
  UserPlus, 
  TrendingUp, 
  Swords, 
  Link2, 
  FlaskConical, 
  GraduationCap, 
  Award, 
  FileText, 
  BookOpen, 
  Target, 
  DollarSign, 
  Megaphone, 
  Calendar, 
  TicketCheck, 
  Headphones, 
  Scale,
  LogOut,
  Home,
  LayoutGrid
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";

const halogateLogoUrl = "/images/griot-logo.png";

interface PartnerProfile {
  id: string;
  tier: "Registered" | "Silver" | "Gold" | "Platinum";
  companyName: string;
  partnerCode: string;
}

interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tierRequired?: "Gold" | "Platinum";
  category: string;
}

const partnerNavItems: NavItem[] = [
  { id: "dashboard", title: "Dashboard", href: "/partners/portal", icon: LayoutDashboard, category: "Overview" },
  { id: "command-center", title: "Command Center", href: "/partners/command-center", icon: Activity, category: "Overview" },
  { id: "clients", title: "My Clients", href: "/partners/clients", icon: Users, category: "Overview" },
  { id: "onboarding", title: "Onboarding Checklist", href: "/partners/onboarding", icon: ClipboardCheck, category: "Client Mgmt" },
  { id: "governance", title: "Governance Builder", href: "/partners/governance-builder", icon: Building2, category: "Client Mgmt" },
  { id: "hipaa", title: "HIPAA Readiness", href: "/partners/hipaa-readiness", icon: ShieldCheck, category: "Client Mgmt" },
  { id: "auditor", title: "Auditor Access", href: "/partners/auditor-access", icon: UserCheck, category: "Client Mgmt" },
  { id: "anchoring", title: "Evidence Anchoring", href: "/partners/evidence-anchoring", icon: Anchor, category: "Client Mgmt" },
  { id: "submit-client", title: "Submit Client", href: "/partners/submit-client", icon: UserPlus, category: "Sales" },
  { id: "deals", title: "Deal Registration", href: "/partners/deals", icon: TrendingUp, category: "Sales" },
  { id: "battlecard", title: "Sales Battlecard", href: "/partners/battlecard", icon: Swords, category: "Sales" },
  { id: "demo-access", title: "Demo Access", href: "/partners/demo-access", icon: Link2, category: "Sales" },
  { id: "managed-services", title: "Managed Services", href: "/partners/managed-services", icon: Building2, category: "Sales" },
  { id: "training", title: "Training", href: "/partners/training", icon: GraduationCap, category: "Enablement" },
  { id: "certification", title: "Certification", href: "/partners/certification", icon: Award, category: "Enablement" },
  { id: "profitability", title: "Profitability", href: "/partners/profitability", icon: Target, category: "Earnings" },
  { id: "commissions", title: "Commissions", href: "/partners/commissions", icon: DollarSign, category: "Earnings" },
  { id: "mdf", title: "MDF Requests", href: "/partners/mdf", icon: Megaphone, category: "Earnings", tierRequired: "Gold" },
  { id: "qbr", title: "QBR Sessions", href: "/partners/qbr", icon: Calendar, category: "Earnings", tierRequired: "Gold" },
  { id: "escalations", title: "Escalations", href: "/partners/escalations", icon: Headphones, category: "Support" },
  { id: "legal", title: "Legal & Agreements", href: "/partners/legal", icon: Scale, category: "Legal" },
];

export function PartnerSidebar() {
  const [location] = useLocation();
  const { user, logout, isLoggingOut } = useAuth();
  const { selectedArchetype, showAllFeatures, isFeatureRelevant } = usePartnerArchetype();
  const [griotOpen, setGriotOpen] = useState(false);

  const { data: partnerProfile } = useQuery<PartnerProfile>({
    queryKey: ["/api/my-partner/profile"],
  });

  const currentTier = partnerProfile?.tier || "Registered";
  const canAccessGoldFeatures = currentTier === "Gold" || currentTier === "Platinum";

  const visibleItems = useMemo(() => {
    let items = partnerNavItems;
    if (selectedArchetype && !showAllFeatures) {
       items = items.filter(item => isFeatureRelevant(item.href));
    }
    return items;
  }, [selectedArchetype, showAllFeatures, isFeatureRelevant]);

  const isActive = (href: string) => {
    if (href === "/partners/portal") return location === "/partners/portal";
    return location === href || location.startsWith(href);
  };

  const userInitials = (user?.firstName?.[0] || user?.email?.[0] || "P").toUpperCase();

  return (
    <>
      <Sidebar 
        collapsible="none" 
        className="w-16 border-r border-white/5 bg-[#09090b]/80 backdrop-blur-xl z-50 transition-all duration-500"
      >
        <SidebarHeader className="h-14 flex items-center justify-center border-b border-white/5">
          <Link href="/partners/portal" className="p-2 transition-transform hover:scale-105">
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
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  const isGated = item.tierRequired && !canAccessGoldFeatures;
                  
                  return (
                    <SidebarMenuItem key={item.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <SidebarMenuButton
                            asChild
                            className={cn(
                              "h-10 w-10 p-0 flex items-center justify-center rounded-xl transition-all duration-300",
                              active 
                                ? "bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]" 
                                : "text-white/30 hover:text-white/60 hover:bg-white/5",
                              isGated && "opacity-20 cursor-not-allowed grayscale"
                            )}
                            data-testid={`nav-${item.id}`}
                          >
                            <Link href={isGated ? "#" : item.href} onClick={(e) => isGated && e.preventDefault()}>
                              <Icon className="h-5 w-5" />
                              {isGated && (
                                <div className="absolute top-0 right-0 h-1.5 w-1.5 rounded-full bg-yellow-500/50" />
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </TooltipTrigger>
                        <TooltipContent side="right" className="glass-spatial border-white/10 p-3 w-48">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-mono tracking-widest text-[#10b981]/60 uppercase">{item.category}</span>
                            <span className="text-[11px] font-semibold text-white/90">{item.title}</span>
                            {isGated && (
                              <Badge variant="outline" className="mt-1 text-[9px] border-yellow-500/30 text-yellow-500/80 w-fit">
                                {item.tierRequired}+ Required
                              </Badge>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </SidebarMenuItem>
                  );
                })}

                <div className="h-px w-8 bg-white/5 mx-auto my-2" />

                {/* Griot Pulse Button */}
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button 
                        onClick={() => setGriotOpen(true)}
                        className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#10b981]/5 border border-[#10b981]/10 hover:bg-[#10b981]/10 hover:border-[#10b981]/30 transition-all group relative"
                      >
                        <Bot className="h-5 w-5 text-[#10b981]/60 group-hover:text-[#10b981] transition-colors" />
                        <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#10b981] shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="bg-[#09090b] text-[#10b981] border-[#10b981]/20 uppercase text-[10px] tracking-[0.2em] font-mono">
                       Summon Griot
                    </TooltipContent>
                  </Tooltip>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3 space-y-4 border-t border-white/5 flex flex-col items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-8 w-8 rounded-full bg-[#10b981]/20 border border-[#10b981]/30 flex items-center justify-center text-[10px] font-bold text-[#10b981] transition-transform hover:scale-110">
                {userInitials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" className="w-56 glass-spatial border-white/10">
               <DropdownMenuLabel className="font-display">Partner Intelligence</DropdownMenuLabel>
               <DropdownMenuSeparator className="bg-white/5" />
               <div className="px-2 py-1.5">
                  <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-1">Company</p>
                  <p className="text-xs font-semibold text-white/80 truncate">{partnerProfile?.companyName || "Organization"}</p>
                  <Badge variant="outline" className="mt-2 text-[10px] bg-[#10b981]/5 border-[#10b981]/20 text-[#10b981]">
                    {currentTier} Tier
                  </Badge>
               </div>
               <DropdownMenuSeparator className="bg-white/5" />
               <DropdownMenuItem asChild><Link href="/partners/branding">Branding Lab</Link></DropdownMenuItem>
               <DropdownMenuItem asChild><Link href="/partners/settings">Operations Center</Link></DropdownMenuItem>
               {isPlatformStaff(user) && (
                 <>
                   <DropdownMenuSeparator className="bg-white/5" />
                   <DropdownMenuItem asChild><Link href="/halogate-admin">The Forge (Admin)</Link></DropdownMenuItem>
                   <DropdownMenuItem asChild><Link href="/mission-control">Customer Core</Link></DropdownMenuItem>
                 </>
               )}
               <DropdownMenuSeparator className="bg-white/5" />
               <DropdownMenuItem onClick={() => logout()} className="text-destructive font-semibold">Disconnect</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <GriotSideSheet open={griotOpen} onClose={() => setGriotOpen(false)} />

    </>
  );
}
