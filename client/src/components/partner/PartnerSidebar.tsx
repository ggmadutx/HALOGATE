import { useState, useMemo } from "react";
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
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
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
  GraduationCap,
  Award,
  Target,
  DollarSign,
  Megaphone,
  Calendar,
  Headphones,
  Scale,
  LogOut,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";

const halogateLogoUrl = "/images/halogate-logo.jpg";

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
  { id: "onboarding", title: "Onboarding Checklist", href: "/partners/onboarding", icon: ClipboardCheck, category: "Client Management" },
  { id: "governance", title: "Governance Builder", href: "/partners/governance-builder", icon: Building2, category: "Client Management" },
  { id: "client-health", title: "Client Health", href: "/partners/client-health", icon: ShieldCheck, category: "Client Management" },
  { id: "hipaa", title: "HIPAA Readiness", href: "/partners/hipaa-readiness", icon: ShieldCheck, category: "Client Management" },
  { id: "auditor", title: "Auditor Access", href: "/partners/auditor-access", icon: UserCheck, category: "Client Management" },
  { id: "ai-trust", title: "AI Trust Overview", href: "/partners/ai-overview", icon: Bot, category: "Client Management" },
  { id: "anchoring", title: "Evidence Anchoring", href: "/partners/evidence-anchoring", icon: Anchor, category: "Client Management" },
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
  { id: "support", title: "Support", href: "/partners/support", icon: Headphones, category: "Support" },
  { id: "resources", title: "Resources", href: "/partners/resources", icon: Link2, category: "Resources" },
  { id: "docs", title: "Documentation", href: "/partners/docs", icon: Scale, category: "Resources" },
  { id: "tier", title: "Tier Progress", href: "/partners/tier", icon: Award, category: "Resources" },
  { id: "legal", title: "Legal & Agreements", href: "/partners/legal", icon: Scale, category: "Legal" },
];

export function PartnerSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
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

  const groupedItems = useMemo(() => {
    const groups: Record<string, NavItem[]> = {};
    visibleItems.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [visibleItems]);

  const isActive = (href: string) => {
    if (href === "/partners/portal") return location === "/partners/portal";
    return location === href || location.startsWith(href);
  };

  const userInitials = (user?.firstName?.[0] || user?.email?.[0] || "P").toUpperCase();
  const userName = user?.firstName
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`
    : user?.email?.split("@")[0] || "Partner";

  return (
    <>
      <Sidebar
        collapsible="icon"
        className="border-r border-border bg-background z-50 transition-all duration-300 flex flex-col"
        data-testid="partner-sidebar"
      >
        <SidebarHeader className="p-0">
          <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
            <img src={halogateLogoUrl} className="h-8 w-8 rounded-lg object-cover shrink-0" alt="Halogate" />
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="text-sm font-semibold text-foreground truncate">Halogate</p>
              <p className="text-xs text-muted-foreground truncate">Partner Portal</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="flex-1 overflow-y-auto">
          {Object.entries(groupedItems).map(([category, items]) => (
            <SidebarGroup key={category} className="py-1">
              <SidebarGroupLabel className="px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase group-data-[collapsible=icon]:hidden">
                {category}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    const isGated = item.tierRequired && !canAccessGoldFeatures;

                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          asChild
                          tooltip={item.title}
                          className={cn(
                            "h-9 px-3 gap-3 rounded-md text-sm font-medium transition-colors",
                            active
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-foreground/70 hover:text-foreground hover:bg-accent",
                            isGated && "opacity-40 cursor-not-allowed"
                          )}
                          data-testid={`nav-${item.id}`}
                        >
                          <Link href={isGated ? "#" : item.href} onClick={(e) => isGated && e.preventDefault()}>
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                            {isGated && (
                              <Badge variant="outline" className="ml-auto text-[9px] px-1 py-0 border-amber-500/30 text-amber-600 dark:text-amber-400 group-data-[collapsible=icon]:hidden">
                                {item.tierRequired}
                              </Badge>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
          <SidebarGroup className="py-2 px-3">
            <button
              onClick={() => setGriotOpen(true)}
              className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm font-medium text-primary/80 hover:text-primary hover:bg-primary/5 transition-colors"
              data-testid="button-griot-trigger"
              aria-label="Open AI Assistant"
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span className="group-data-[collapsible=icon]:hidden">AI Assistant</span>
              <div className="ml-auto h-2 w-2 rounded-full bg-primary animate-pulse group-data-[collapsible=icon]:hidden" />
            </button>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3 border-t border-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-3 w-full px-2 py-2 rounded-md hover:bg-accent transition-colors"
                data-testid="button-partner-user-menu"
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary border border-primary/20 shrink-0">
                  {userInitials}
                </div>
                <div className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                  <p className="text-sm font-medium text-foreground truncate">{userName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{currentTier.toLowerCase()} Partner</p>
                </div>
                <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuLabel>Partner Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5">
                <p className="text-xs text-muted-foreground">{partnerProfile?.companyName || "Organization"}</p>
                <Badge variant="outline" className="mt-1 text-[10px]">
                  {currentTier} Tier
                </Badge>
              </div>
              <DropdownMenuSeparator />
              {isPlatformStaff(user) && (
                <>
                  <DropdownMenuItem asChild><Link href="/halogate-admin">Admin Portal</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link href="/dashboard">Customer Portal</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={() => logout()} className="text-destructive">Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <GriotSideSheet open={griotOpen} onClose={() => setGriotOpen(false)} />
    </>
  );
}
