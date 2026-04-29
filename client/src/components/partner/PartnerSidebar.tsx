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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import { usePartnerArchetype } from "@/hooks/usePartnerArchetype";
import { isPartnerSidebarGroupRelevant } from "@/lib/partnerArchetypes";
import { PartnerJourneyCompact } from "@/components/partner/PartnerArchetypeSelector";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  DollarSign,
  GraduationCap,
  FileText,
  Headphones,
  Swords,
  Award,
  LogOut,
  Building2,
  TrendingUp,
  BookOpen,
  TicketCheck,
  Target,
  ClipboardCheck,
  Activity,
  UserCheck,
  Megaphone,
  Bot,
  Calendar,
  Scale,
  Link2,
  FlaskConical,
  ShieldCheck,
  Home,
  Anchor,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface PartnerProfile {
  id: string;
  tier: "Registered" | "Silver" | "Gold" | "Platinum";
  companyName: string;
  partnerCode: string;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tierRequired?: "Gold" | "Platinum";
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const partnerNavItems: NavGroup[] = [
  {
    group: "Overview",
    items: [
      { title: "Dashboard", href: "/partners/portal", icon: LayoutDashboard },
      { title: "Command Center", href: "/partners/command-center", icon: Activity },
      { title: "My Clients", href: "/partners/clients", icon: Users },
    ],
  },
  {
    group: "Client Management",
    items: [
      { title: "Onboarding Checklist", href: "/partners/onboarding", icon: ClipboardCheck },
      { title: "Governance Builder", href: "/partners/governance-builder", icon: Building2 },
      { title: "Client Health", href: "/partners/client-health", icon: Activity },
      { title: "HIPAA Readiness", href: "/partners/hipaa-readiness", icon: ShieldCheck },
      { title: "Auditor Access", href: "/partners/auditor-access", icon: UserCheck },
      { title: "AI Trust Overview", href: "/partners/ai-overview", icon: Bot },
      { title: "Evidence Anchoring", href: "/partners/evidence-anchoring", icon: Anchor },
    ],
  },
  {
    group: "Sales",
    items: [
      { title: "Submit Client", href: "/partners/submit-client", icon: UserPlus },
      { title: "Deal Registration", href: "/partners/deals", icon: TrendingUp },
      { title: "Sales Battlecard", href: "/partners/battlecard", icon: Swords },
      { title: "Demo Access", href: "/partners/demo-access", icon: Link2 },
      { title: "Demo Sandbox", href: "/partners/demo-sandbox", icon: FlaskConical },
      { title: "Managed Services", href: "/partners/managed-services", icon: Building2 },
    ],
  },
  {
    group: "Enablement",
    items: [
      { title: "Training & Certification", href: "/partners/training", icon: GraduationCap },
      { title: "Certification", href: "/partners/certification", icon: Award },
      { title: "Marketing Resources", href: "/partners/resources", icon: FileText },
      { title: "Product Documentation", href: "/partners/docs", icon: BookOpen },
    ],
  },
  {
    group: "Earnings",
    items: [
      { title: "Path to Profitability", href: "/partners/profitability", icon: Target },
      { title: "Commissions", href: "/partners/commissions", icon: DollarSign },
      { title: "Tier Progress", href: "/partners/tier", icon: Award },
      { title: "MDF Requests", href: "/partners/mdf", icon: Megaphone, tierRequired: "Gold" },
      { title: "QBR Sessions", href: "/partners/qbr", icon: Calendar, tierRequired: "Gold" },
    ],
  },
  {
    group: "Support",
    items: [
      { title: "Client Support", href: "/partners/support", icon: TicketCheck },
      { title: "Escalate Issue", href: "/partners/escalations", icon: Headphones },
    ],
  },
  {
    group: "Legal",
    items: [
      { title: "Agreements & Documents", href: "/partners/legal", icon: Scale },
    ],
  },
];

const tierColors: Record<string, string> = {
  Registered: "bg-muted text-muted-foreground",
  Silver: "bg-slate-400/20 text-slate-600 dark:text-slate-300 border-slate-400/30",
  Gold: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  Platinum: "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
};

function isGoldOrHigher(tier: string): boolean {
  return tier === "Gold" || tier === "Platinum";
}

export function PartnerSidebar() {
  const [location] = useLocation();
  const { user, logout, isLoggingOut } = useAuth();
  const { selectedArchetype, showAllFeatures, setShowAllFeatures, isFeatureRelevant } = usePartnerArchetype();
  const [selectorOpen, setSelectorOpen] = useState(false);

  const { data: partnerProfile } = useQuery<PartnerProfile>({
    queryKey: ["/api/my-partner/profile"],
  });

  const currentTier = partnerProfile?.tier || "Registered";
  const canAccessGoldFeatures = isGoldOrHigher(currentTier);

  const filteredNavGroups = useMemo(() => {
    if (!selectedArchetype || showAllFeatures) return partnerNavItems;
    return partnerNavItems
      .filter((g) => isPartnerSidebarGroupRelevant(g.group, selectedArchetype))
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => isFeatureRelevant(item.href)),
      }))
      .filter((g) => g.items.length > 0);
  }, [selectedArchetype, showAllFeatures, isFeatureRelevant]);

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <Link href="/partners/portal" className="flex items-center gap-3" data-testid="link-partner-home">
          <img
            src={halogateLogoUrl}
            alt="Halogate"
            className="h-9 w-9 rounded-lg object-cover"
          />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">Halogate</span>
            <span className="text-xs text-muted-foreground">Partner Portal</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {selectedArchetype && <PartnerJourneyCompact />}

        {selectedArchetype && (
          <div className="px-3 pb-1 flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-[11px] px-2 w-full justify-start gap-1.5"
              onClick={() => setShowAllFeatures(!showAllFeatures)}
              data-testid="button-partner-toggle-all"
            >
              {showAllFeatures ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              {showAllFeatures ? "Focused view" : "Show all"}
            </Button>
          </div>
        )}

        {filteredNavGroups.map((group) => (
          <SidebarGroup key={group.group}>
            <SidebarGroupLabel>{group.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = location === item.href || 
                    (item.href !== "/partners/portal" && location.startsWith(item.href));
                  const isGated = item.tierRequired && !canAccessGoldFeatures;
                  
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={isGated ? "opacity-60" : ""}
                        data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                      ><Link href={item.href}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                          {isGated && (
                            <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0">
                              Gold+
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
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" data-testid="text-partner-name">
              {user?.firstName || "Partner"} {user?.lastName || "User"}
            </p>
            <Badge 
              variant="outline" 
              className={`text-xs ${tierColors[currentTier] || ""}`}
              data-testid="badge-partner-tier"
            >
              {currentTier} Partner
            </Badge>
          </div>
        </div>

        {isPlatformStaff(user) && (
          <div className="space-y-1 mb-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              asChild
              data-testid="button-switch-to-admin"
            ><Link href="/halogate-admin">
                <ShieldCheck className="h-4 w-4 mr-2" />
                Admin Portal
              </Link></Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              asChild
              data-testid="button-switch-to-customer"
            ><Link href="/mission-control">
                <Home className="h-4 w-4 mr-2" />
                Customer Portal
              </Link></Button>
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={() => logout()}
          disabled={isLoggingOut}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          {isLoggingOut ? "Signing out..." : "Sign Out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
