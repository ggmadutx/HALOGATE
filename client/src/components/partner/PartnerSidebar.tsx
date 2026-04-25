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
import { useAuth } from "@/hooks/use-auth";
import { usePartnerArchetype } from "@/hooks/usePartnerArchetype";
import {
  LayoutDashboard,
  Users,
  Building2,
  ShieldCheck,
  UserPlus,
  TrendingUp,
  BookOpen,
  GraduationCap,
  DollarSign,
  Headphones,
  ChevronUp,
  Briefcase,
  Gauge,
  Award,
  BarChart3,
  Calendar,
  Swords,
  Gift,
  FileText,
  ScrollText,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";
import { GriotIcon } from "@/components/icons/GriotIcon";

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
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/partners/portal",
    icon: LayoutDashboard,
    category: "Overview",
  },

  {
    id: "clients",
    title: "Client Posture",
    href: "/partners/clients",
    icon: Users,
    category: "Ecosystem",
  },
  {
    id: "client-health",
    title: "Client Health",
    href: "/partners/client-health",
    icon: ShieldCheck,
    category: "Ecosystem",
  },
  {
    id: "submit-client",
    title: "Add Client",
    href: "/partners/submit-client",
    icon: UserPlus,
    category: "Ecosystem",
  },

  {
    id: "governance",
    title: "Governance Builder",
    href: "/partners/governance-builder",
    icon: Building2,
    category: "Revenue",
  },
  { id: "deals", title: "Deals", href: "/partners/deals", icon: TrendingUp, category: "Revenue" },
  {
    id: "demo-access",
    title: "Demo Access",
    href: "/partners/demo-access",
    icon: Gauge,
    category: "Revenue",
  },
  {
    id: "managed-services",
    title: "Managed Services",
    href: "/partners/managed-services",
    icon: Briefcase,
    category: "Revenue",
  },

  {
    id: "commissions",
    title: "Commissions",
    href: "/partners/revenue",
    icon: DollarSign,
    category: "Profitability",
  },
  {
    id: "profitability",
    title: "Margins",
    href: "/partners/revenue",
    icon: BarChart3,
    category: "Profitability",
  },
  {
    id: "mdf",
    title: "MDF Budget",
    href: "/partners/revenue",
    icon: Gift,
    category: "Profitability",
  },

  {
    id: "command-center",
    title: "Command Center",
    href: "/partners/command-center",
    icon: Gauge,
    category: "Operations",
  },
  {
    id: "dora-roi",
    title: "DORA Register",
    href: "/partners/dora-roi",
    icon: ScrollText,
    category: "Operations",
  },
  { id: "qbr", title: "QBR", href: "/partners/revenue", icon: Calendar, category: "Operations" },
  {
    id: "escalations",
    title: "Escalations",
    href: "/partners/support",
    icon: FileText,
    category: "Operations",
  },

  {
    id: "training",
    title: "Training",
    href: "/partners/training",
    icon: GraduationCap,
    category: "Team",
  },
  { id: "tier", title: "Tier Status", href: "/partners/revenue", icon: Award, category: "Team" },

  {
    id: "resources",
    title: "Knowledge Base",
    href: "/partners/resources",
    icon: BookOpen,
    category: "RESOURCES",
  },
  {
    id: "support",
    title: "Support",
    href: "/partners/support",
    icon: Headphones,
    category: "RESOURCES",
  },
  {
    id: "settings",
    title: "Settings",
    href: "/partners/settings",
    icon: Settings,
    category: "RESOURCES",
  },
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
      items = items.filter((item) => isFeatureRelevant(item.href));
    }
    return items;
  }, [selectedArchetype, showAllFeatures, isFeatureRelevant]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, NavItem[]> = {};
    visibleItems.forEach((item) => {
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
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-indigo-500/5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={halogateLogoUrl}
                  className="h-8 w-8 rounded-lg object-cover"
                  alt="Halogate"
                />
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-indigo-500 border-2 border-background group-data-[collapsible=icon]:hidden" />
              </div>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="text-sm font-semibold text-foreground truncate">Partner Business</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold border border-primary/20 capitalize">
                    {currentTier} Partner
                  </span>
                </div>
              </div>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="flex-1 overflow-y-auto">
          {Object.entries(groupedItems).map(([category, items]) => (
            <SidebarGroup key={category} className="py-1">
              <SidebarGroupLabel className="px-2.5 text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase group-data-[collapsible=icon]:hidden">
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
                            "h-8 px-2.5 gap-2.5 rounded-md text-sm transition-colors",
                            active
                              ? "bg-primary/8 text-primary font-medium"
                              : "text-muted-foreground hover:text-foreground hover:bg-accent/60",
                            isGated && "opacity-40 cursor-not-allowed",
                          )}
                          data-testid={`nav-${item.id}`}
                        >
                          <Link
                            href={isGated ? "#" : item.href}
                            onClick={(e) => isGated && e.preventDefault()}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate group-data-[collapsible=icon]:hidden">
                              {item.title}
                            </span>
                            {isGated && (
                              <Badge
                                variant="outline"
                                className="ml-auto text-[9px] px-1 py-0 border-amber-500/30 text-amber-600 dark:text-amber-400 group-data-[collapsible=icon]:hidden"
                              >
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
              className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors"
              data-testid="button-griot-trigger"
              aria-label="Open AI Assistant"
            >
              <GriotIcon className="h-4 w-4 shrink-0 text-primary" />
              <span className="group-data-[collapsible=icon]:hidden">Ask Griot</span>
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
                  <p className="text-[11px] text-muted-foreground truncate">
                    {currentTier.toLowerCase()} Partner
                  </p>
                </div>
                <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuLabel>Partner Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5">
                <p className="text-xs text-muted-foreground">
                  {partnerProfile?.companyName || "Organization"}
                </p>
                <Badge variant="outline" className="mt-1 text-[10px]">
                  {currentTier} Tier
                </Badge>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/partners/settings">Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => logout()} className="text-destructive">
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <GriotSideSheet open={griotOpen} onClose={() => setGriotOpen(false)} />
    </>
  );
}
