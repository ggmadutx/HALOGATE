import { useEffect, useState, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  Settings,
  Activity,
  Cog,
  BookOpen,
  HeartPulse,
  Key,
  FileText,
  UserPlus,
  Mail,
  Building2,
  MessageSquare,
  Handshake,
  AlertTriangle,
  Target,
  Users,
  TrendingUp,
  DollarSign,
  Plus,
  Play,
  GraduationCap,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  featureRegistry,
  domainMeta,
  getFeaturesByDomain,
  getNewFeatures,
  searchFeatures,
  type FeatureDomain,
} from "@/lib/featureRegistry";

const quickActions = [
  { title: "Create New Policy", url: "/policies", icon: Plus, keywords: ["create", "new", "policy", "add"] },
  { title: "New DSAR Request", url: "/dsars", icon: Plus, keywords: ["new", "dsar", "request", "create"] },
  { title: "Run Compliance Scan", url: "/maturity-assessment", icon: Play, keywords: ["run", "scan", "compliance", "assessment"] },
  { title: "Generate Report", url: "/reports", icon: FileText, keywords: ["generate", "report", "export"] },
  { title: "Start Training", url: "/training", icon: GraduationCap, keywords: ["start", "training", "learn"] },
  { title: "Add Vendor", url: "/vendor-management", icon: Building2, keywords: ["add", "vendor", "supplier"] },
];

const recentItems = [
  { title: "Dashboard", url: "/dashboard", icon: Clock, keywords: ["recent", "dashboard"] },
  { title: "Data Inventory", url: "/data-inventory", icon: Clock, keywords: ["recent", "data"] },
  { title: "Policies", url: "/policies", icon: Clock, keywords: ["recent", "policies"] },
];

const adminNavigationItems = [
  { title: "Operations Dashboard", url: "/halogate-admin", icon: Command, keywords: ["admin", "command", "center", "mission", "control", "operations", "dashboard"] },
  { title: "Operations Center", url: "/halogate-admin/operations", icon: Settings, keywords: ["admin", "operations", "center", "ops"] },
  { title: "Tenant Health", url: "/halogate-admin/tenant-health", icon: Activity, keywords: ["admin", "tenant", "health", "monitoring"] },
  { title: "Platform Operations (Internal)", url: "/halogate-admin/day2-ops", icon: Cog, keywords: ["admin", "day2", "ops", "operations", "internal", "database", "sla", "deployment"] },
  { title: "Operations Manual", url: "/halogate-admin/ops-manual", icon: BookOpen, keywords: ["admin", "ops", "manual", "runbook"] },
  { title: "Morning Pulse", url: "/halogate-admin/pulse", icon: HeartPulse, keywords: ["admin", "pulse", "morning", "health", "automation"] },
  { title: "Cloud KMS", url: "/halogate-admin/kms", icon: Key, keywords: ["admin", "kms", "keys", "encryption", "cloud"] },
  { title: "Legal Documents", url: "/halogate-admin/legal", icon: FileText, keywords: ["admin", "legal", "documents", "policies"] },
  { title: "Client Onboarding", url: "/halogate-admin/onboarding", icon: UserPlus, keywords: ["admin", "onboarding", "client", "new"] },
  { title: "Client Communications", url: "/halogate-admin/communications", icon: Mail, keywords: ["admin", "communications", "email", "messages"] },
  { title: "Organizations", url: "/halogate-admin/organizations", icon: Building2, keywords: ["admin", "organizations", "tenants", "customers"] },
  { title: "Demo Requests", url: "/halogate-admin/demo-requests", icon: MessageSquare, keywords: ["admin", "demo", "requests", "sales"] },
  { title: "Resellers", url: "/halogate-admin/resellers", icon: Handshake, keywords: ["admin", "resellers", "partners", "channel"] },
  { title: "Support Escalations", url: "/halogate-admin/escalations", icon: AlertTriangle, keywords: ["admin", "escalations", "support", "tickets", "tier1", "reseller"] },
  { title: "Sales Battlecard", url: "/halogate-admin/battlecard", icon: Target, keywords: ["admin", "battlecard", "sales", "competitive", "positioning"] },
  { title: "Partner Submissions", url: "/halogate-admin/partner-submissions", icon: Users, keywords: ["admin", "partners", "submissions", "applications"] },
  { title: "Partner Analytics", url: "/halogate-admin/partner-analytics", icon: TrendingUp, keywords: ["admin", "partner", "analytics", "metrics"] },
  { title: "Commissions", url: "/halogate-admin/commissions", icon: DollarSign, keywords: ["admin", "commissions", "payments", "revenue"] },
];

interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CommandPalette({ open: controlledOpen, onOpenChange }: CommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const isAdminContext = location.startsWith("/halogate-admin");

  // Support both controlled and uncontrolled modes
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? (onOpenChange || (() => {})) : setInternalOpen;

  // Get new features
  const newFeatures = useMemo(() => getNewFeatures(), []);

  // Group features by domain for navigation
  const domains: FeatureDomain[] = useMemo(() => 
    ["program_core", "automation_intelligence", "governance_evidence"],
    []
  );

  useEffect(() => {
    if (isControlled) return; // Don't add listener in controlled mode

    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setInternalOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [isControlled]);

  const runCommand = useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, [setOpen]);

  const navigateTo = useCallback((url: string) => {
    runCommand(() => setLocation(url));
  }, [runCommand, setLocation]);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput 
        placeholder="Search all features, actions, or commands..." 
        data-testid="input-command-search"
      />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>No results found.</CommandEmpty>
        
        {isAdminContext && (
          <>
            <CommandGroup heading="Operations Hub">
              {adminNavigationItems.map((item) => (
                <CommandItem
                  key={item.url}
                  value={`${item.title} ${item.keywords.join(" ")}`}
                  onSelect={() => navigateTo(item.url)}
                  data-testid={`command-admin-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  <span>{item.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}
        
        <CommandGroup heading="Quick Actions">
          {quickActions.map((item) => (
            <CommandItem
              key={item.title}
              value={`${item.title} ${item.keywords.join(" ")}`}
              onSelect={() => navigateTo(item.url)}
              data-testid={`command-action-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <item.icon className="mr-2 h-4 w-4" />
              <span>{item.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        
        <CommandSeparator />

        {/* New Features */}
        {newFeatures.length > 0 && (
          <>
            <CommandGroup heading="New Features">
              {newFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <CommandItem
                    key={feature.id}
                    value={`${feature.title} ${feature.keywords.join(" ")} new`}
                    onSelect={() => navigateTo(feature.url)}
                    data-testid={`command-new-${feature.id}`}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <span className="flex-1">{feature.title}</span>
                    <Badge variant="secondary" className="text-[10px] ml-2">
                      <Sparkles className="h-2.5 w-2.5 mr-0.5" />
                      NEW
                    </Badge>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* All Features by Domain */}
        {domains.map((domain) => {
          const features = getFeaturesByDomain(domain);
          const meta = domainMeta[domain];
          const DomainIcon = meta.icon;

          return (
            <CommandGroup key={domain} heading={meta.title}>
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <CommandItem
                    key={feature.id}
                    value={`${feature.title} ${feature.shortTitle} ${feature.description} ${feature.keywords.join(" ")}`}
                    onSelect={() => navigateTo(feature.url)}
                    data-testid={`command-feature-${feature.id}`}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <span className="flex-1">{feature.title}</span>
                    {feature.new && (
                      <Badge variant="secondary" className="text-[10px] ml-2">NEW</Badge>
                    )}
                    {feature.premium && (
                      <Badge variant="outline" className="text-[10px] ml-2">PRO</Badge>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          );
        })}
        
        <CommandSeparator />
        
        <CommandGroup heading="Recent">
          {recentItems.map((item) => (
            <CommandItem
              key={`recent-${item.url}`}
              value={`recent ${item.title} ${item.keywords.join(" ")}`}
              onSelect={() => navigateTo(item.url)}
              data-testid={`command-recent-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <item.icon className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>{item.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
