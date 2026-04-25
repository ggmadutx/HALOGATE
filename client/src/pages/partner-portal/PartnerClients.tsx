import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  PremiumCard,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
  PremiumCardContent,
} from "@/components/ui/premium/PremiumCard";
import {
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  Search,
  MoreHorizontal,
  Eye,
  Headphones,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  Calendar,
  Sparkles,
  ShieldCheck,
  Zap,
  Layers,
  History,
  FileText,
  Link2,
  Play,
  ShieldAlert,
  Briefcase,
  ClipboardList,
  Building,
} from "lucide-react";
import { Link } from "wouter";
import { format, differenceInDays, differenceInHours } from "date-fns";
import { formatCurrencyCents as formatCurrency } from "@/lib/adminUtils";

const halogateLogoUrl = "/images/halogate-logo.jpg";

interface InfrastructureMetric {
  used: number;
  limit: number;
}

interface Infrastructure {
  wallets: InfrastructureMetric;
  frameworks: InfrastructureMetric;
  nodes: InfrastructureMetric;
  lastUpdated: string;
}

interface Client {
  id: string;
  orgProfileId: string | null;
  companyName: string;
  tier: "starter" | "professional" | "business" | "enterprise";
  mrr: number;
  status: "active" | "at_risk" | "churned" | "onboarding";
  renewalDate: Date;
  healthScore: number;
  contractStart: Date;
  primaryContact: string;
  primaryEmail: string;
  infrastructure?: Infrastructure;
}

interface ApiClient {
  id: string;
  orgProfileId: string | null;
  companyName: string;
  tier: string;
  mrr: number;
  status: string;
  renewalDate: string;
  healthScore: number;
  contractStart: string;
  primaryContact: string;
  primaryEmail: string;
  infrastructure?: Infrastructure;
}

const statusColors: Record<string, string> = {
  active: "bg-green-500/20 text-green-600 dark:text-green-400",
  at_risk: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  churned: "bg-destructive/20 text-destructive",
  onboarding: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
};

const statusLabels: Record<string, string> = {
  active: "Active",
  at_risk: "At Risk",
  churned: "Churned",
  onboarding: "Onboarding",
};

const tierColors: Record<string, string> = {
  starter: "bg-muted text-muted-foreground",
  professional: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  business: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  enterprise: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
};

function getHealthIcon(score: number) {
  if (score >= 80) return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  if (score >= 50) return <AlertCircle className="h-4 w-4 text-amber-500" />;
  return <AlertTriangle className="h-4 w-4 text-destructive" />;
}

function getHealthColor(score: number) {
  if (score >= 80) return "text-green-500";
  if (score >= 50) return "text-amber-500";
  return "text-destructive";
}

function ClientLifecycleTracker({
  status,
  healthScore,
}: {
  status: Client["status"];
  healthScore: number;
}) {
  const stages = [
    { id: "intake", label: "Intake", icon: FileText },
    { id: "architecture", label: "Architecture", icon: Layers },
    { id: "verification", label: "Verification", icon: ShieldCheck },
    { id: "resilience", label: "Resilience", icon: Zap },
  ];

  let currentStageIndex = 0;
  if (status === "onboarding") currentStageIndex = 0;
  else if (status === "active" && healthScore < 50) currentStageIndex = 1;
  else if (status === "active" && healthScore < 80) currentStageIndex = 2;
  else if (status === "active" || status === "at_risk") currentStageIndex = 3;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Lifecycle Maturity
        </p>
        <Badge
          variant="outline"
          className="text-[10px] border-primary/20 bg-primary/5 text-primary"
        >
          Stage {currentStageIndex + 1}: {stages[currentStageIndex].label}
        </Badge>
      </div>
      <div className="relative flex justify-between items-center px-2">
        <div className="absolute left-8 right-8 h-0.5 bg-muted/30 top-1/2 -translate-y-1/2 z-0" />
        <div
          className="absolute left-8 h-0.5 bg-primary top-1/2 -translate-y-1/2 z-0 transition-all duration-1000"
          style={{ width: `${(currentStageIndex / (stages.length - 1)) * 100}%` }}
        />
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isCompleted = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;

          return (
            <div key={stage.id} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all duration-500",
                  isCompleted
                    ? "bg-primary border-primary text-foreground"
                    : isCurrent
                      ? "bg-background border-primary text-primary shadow-[0_0_15px_rgba(var(--primary),0.3)]"
                      : "bg-muted border-muted-foreground/20 text-muted-foreground",
                )}
              >
                {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <span
                className={cn(
                  "text-[10px] font-bold uppercase tracking-tight",
                  isCurrent ? "text-primary" : "text-muted-foreground",
                )}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ConfidenceBadge({ lastUpdated }: { lastUpdated?: string }) {
  if (!lastUpdated) return null;

  const hoursAgo = differenceInHours(new Date(), new Date(lastUpdated));
  let score = 100;
  let color = "text-green-400 border-green-500/30 bg-green-500/10";
  let label = "High Confidence";

  if (hoursAgo > 48) {
    score = 45;
    color = "text-destructive border-destructive/30 bg-destructive/10";
    label = "Stale Data";
  } else if (hoursAgo > 24) {
    score = 75;
    color = "text-amber-400 border-amber-500/30 bg-amber-500/10";
    label = "Verifying...";
  } else if (hoursAgo > 1) {
    score = 95;
    color = "text-blue-400 border-blue-500/30 bg-blue-500/10";
    label = "Solid";
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-tighter font-bold shadow-sm ${color}`}
    >
      <ShieldCheck className="h-3 w-3" />
      <span>
        {label} ({score}%)
      </span>
    </div>
  );
}

const recordTypeMeta: Record<string, { label: string; icon: typeof FileText; tone: string }> = {
  policy: { label: "Policy", icon: FileText, tone: "text-primary" },
  dsar: { label: "DSAR Request", icon: ClipboardList, tone: "text-blue-400" },
  vendor: { label: "Vendor", icon: Briefcase, tone: "text-emerald-400" },
  incident: { label: "Incident", icon: ShieldAlert, tone: "text-destructive" },
  control: { label: "Control", icon: ShieldCheck, tone: "text-[#FFD700]" },
};

interface ActiveCoachSession {
  id: string;
  orgProfileId: string;
  sessionType: "shadow" | "support";
  startedAt: string;
}

interface RecordLabelResponse {
  recordType: string;
  recordId: string;
  label: string;
  subLabel: string | null;
}

export default function PartnerClients() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const searchString = useSearch();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [autoOpenedFor, setAutoOpenedFor] = useState<string | null>(null);

  const urlParams = useMemo(() => {
    const params = new URLSearchParams(searchString);
    const clientId = params.get("clientId");
    const recordType = params.get("recordType");
    const recordId = params.get("recordId");
    return { clientId, recordType, recordId };
  }, [searchString]);

  const {
    data: apiClients = [],
    isLoading,
    isError,
  } = useQuery<ApiClient[]>({
    queryKey: ["/api/my-partner/clients"],
  });

  type ActiveSessionResponse =
    | { activeSession: ActiveCoachSession | null }
    | ActiveCoachSession
    | null;

  // Only fetch active session info when we actually arrived from a palette
  // deep-link, since this endpoint is partner-scoped and we don't want to
  // produce noisy 403s for non-partner viewers (e.g. admin previews).
  const { data: activeSessionData } = useQuery<ActiveSessionResponse>({
    queryKey: ["/api/partner/coach/active-session"],
    enabled: !!urlParams.clientId,
  });

  // Resolve a friendly label for the referenced record (policy title, DSAR
  // ticket, vendor name, incident title, control id+name) instead of just
  // showing the raw UUID.
  const recordLabelOrgId = useMemo(() => {
    if (!urlParams.recordType || !urlParams.recordId) return null;
    if (!selectedClient || !detailOpen) return null;
    return selectedClient.orgProfileId;
  }, [urlParams.recordType, urlParams.recordId, selectedClient, detailOpen]);

  const { data: recordLabel, isLoading: recordLabelLoading } = useQuery<RecordLabelResponse>({
    queryKey: [
      "/api/my-partner/record-label",
      urlParams.recordType,
      urlParams.recordId,
      recordLabelOrgId,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        recordType: urlParams.recordType!,
        recordId: urlParams.recordId!,
        orgProfileId: recordLabelOrgId!,
      });
      const res = await fetch(`/api/my-partner/record-label?${params.toString()}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to resolve record label");
      return res.json();
    },
    enabled: !!urlParams.recordType && !!urlParams.recordId && !!recordLabelOrgId,
    retry: false,
  });

  function isWrappedActiveSession(
    value: ActiveSessionResponse,
  ): value is { activeSession: ActiveCoachSession | null } {
    return typeof value === "object" && value !== null && "activeSession" in value;
  }

  const activeSession: ActiveCoachSession | null = activeSessionData
    ? isWrappedActiveSession(activeSessionData)
      ? activeSessionData.activeSession
      : activeSessionData
    : null;

  const startCoachSession = useMutation({
    mutationFn: async (orgProfileId: string) => {
      return apiRequest("POST", "/api/partner/coach/start-session", {
        orgProfileId,
        sessionType: "support",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/coach/active-session"] });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/coach/sessions"] });
      toast({
        title: "Coach Session Started",
        description: "You are now coaching this client. Visit Coach Mode to view their dashboard.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Start Coach Session",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    },
  });

  const clients: Client[] = apiClients.map((c) => ({
    ...c,
    orgProfileId: c.orgProfileId ?? null,
    tier: c.tier as Client["tier"],
    status: c.status as Client["status"],
    renewalDate: new Date(c.renewalDate),
    contractStart: new Date(c.contractStart),
  }));

  // Auto-open the targeted client when arriving from the command palette.
  useEffect(() => {
    if (!urlParams.clientId) return;
    if (autoOpenedFor === urlParams.clientId) return;
    if (clients.length === 0) return;
    const match = clients.find(
      (c) => c.orgProfileId === urlParams.clientId || c.id === urlParams.clientId,
    );
    if (match) {
      setSelectedClient(match);
      setDetailOpen(true);
      setAutoOpenedFor(urlParams.clientId);
    }
  }, [urlParams.clientId, clients, autoOpenedFor]);

  const filteredClients = clients.filter((client) =>
    client.companyName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalClients = clients.filter((c) => c.status !== "churned").length;
  const totalMRR = clients.filter((c) => c.status !== "churned").reduce((sum, c) => sum + c.mrr, 0);
  const avgDealSize = totalClients > 0 ? totalMRR / totalClients : 0;
  const atRiskClients = clients.filter((c) => c.status === "at_risk").length;

  if (isLoading) {
    return (
      <div className="min-h-screen p-8 space-y-8 atlas-mesh-gradient">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[500px] w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen atlas-mesh-gradient flex items-center justify-center p-8">
        <EmptyState
          variant="forensic"
          icon={AlertTriangle}
          title="Data Synchronization Failure"
          description="We encountered a critical exception while reconciling your client portfolio. Our forensic intelligence layer is investigating."
          actions={[
            {
              label: "Attempt Re-Sync",
              onClick: () => window.location.reload(),
              variant: "premium",
            },
          ]}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen atlas-mesh-gradient p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-[#FFD700] rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="relative h-12 w-12 rounded-lg object-cover ring-1 ring-white/10 shadow-2xl"
                data-testid="img-halogate-logo"
              />
            </div>
            <div>
              <h1
                className="text-2xl font-bold tracking-tight text-foreground"
                data-testid="text-clients-title"
              >
                Client Oversight
              </h1>
              <p className="text-primary font-medium flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Portfolio Management & Relationship Intelligence
              </p>
            </div>
          </div>
          <Button
            asChild
            className="bg-primary hover:bg-primary/90 text-foreground shadow-sm"
            data-testid="button-add-client"
          >
            <Link href="/partners/submit-client">
              <Users className="h-4 w-4 mr-2" /> Submit New Client
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <PremiumCard data-testid="card-total-clients">
            <PremiumCardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p
                    className="text-2xl font-bold text-foreground"
                    data-testid="text-total-clients"
                  >
                    {totalClients}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Clients</p>
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard data-testid="card-total-mrr">
            <PremiumCardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10 ring-1 ring-green-500/20">
                  <DollarSign className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-mrr">
                    {formatCurrency(totalMRR)}
                  </p>
                  <p className="text-sm text-muted-foreground">Total MRR</p>
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard data-testid="card-avg-deal">
            <PremiumCardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[#FFD700]/10 ring-1 ring-[#FFD700]/20">
                  <TrendingUp className="h-5 w-5 text-[#FFD700]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-avg-deal">
                    {formatCurrency(avgDealSize)}
                  </p>
                  <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard data-testid="card-at-risk" variant="glass">
            <PremiumCardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-at-risk">
                    {atRiskClients}
                  </p>
                  <p className="text-sm text-muted-foreground">At Risk</p>
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PremiumCard className="glass-atlas">
            <PremiumCardHeader>
              <PremiumCardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Portfolio Maturity
              </PremiumCardTitle>
              <PremiumCardDescription className="text-xs text-muted-foreground">
                Distribution of clients across relationship lifecycle stages
              </PremiumCardDescription>
            </PremiumCardHeader>
            <PremiumCardContent className="p-6">
              <div className="grid grid-cols-4 gap-2">
                {[
                  {
                    label: "Intake",
                    count: clients.filter((c) => c.status === "onboarding").length,
                    color: "bg-blue-500",
                  },
                  {
                    label: "Arch.",
                    count: clients.filter((c) => c.status === "active" && c.healthScore < 50)
                      .length,
                    color: "bg-indigo-500",
                  },
                  {
                    label: "Verif.",
                    count: clients.filter(
                      (c) => c.status === "active" && c.healthScore >= 50 && c.healthScore < 80,
                    ).length,
                    color: "bg-primary",
                  },
                  {
                    label: "Resil.",
                    count: clients.filter(
                      (c) =>
                        (c.status === "active" || c.status === "at_risk") && c.healthScore >= 80,
                    ).length,
                    color: "bg-emerald-500",
                  },
                ].map((stage) => (
                  <div key={stage.label} className="text-center space-y-2">
                    <div className="h-16 flex flex-col items-center justify-end">
                      <div
                        className={cn(
                          "w-full rounded-t-sm transition-all duration-1000",
                          stage.color,
                        )}
                        style={{
                          height: `${totalClients > 0 ? (stage.count / totalClients) * 100 : 0}%`,
                          minHeight: stage.count > 0 ? "4px" : "0",
                        }}
                      />
                    </div>
                    <div>
                      <p className="text-lg font-bold">{stage.count}</p>
                      <p className="text-[10px] uppercase font-bold text-muted-foreground">
                        {stage.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <div className="space-y-4">
            {/* We can add another summary here or leave it for later features */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Sparkles className="h-5 w-5" /> Relationship Intelligence
                </h3>
                <p className="text-sm text-muted-foreground max-w-[280px]">
                  Your portfolio is currently{" "}
                  <b>
                    {Math.round(
                      clients.reduce((acc, c) => acc + c.healthScore, 0) / (totalClients || 1),
                    )}
                    %
                  </b>{" "}
                  ready for forensic-grade institutional audit.
                </p>
              </div>
              <div className="p-4 rounded-full bg-primary/10 border border-primary/20">
                <ShieldCheck className="h-8 w-8 text-primary shadow-glow" />
              </div>
            </div>
          </div>
        </div>

        <PremiumCard data-testid="card-clients-table" className="glass-atlas">
          <PremiumCardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap border-b border-border bg-muted/30">
            <div>
              <PremiumCardTitle className="text-foreground flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" /> Client Portfolio
              </PremiumCardTitle>
              <PremiumCardDescription className="text-muted-foreground">
                All your active and onboarding clients
              </PremiumCardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                className="pl-9 bg-black/20 border-border text-foreground placeholder:text-muted-foreground focus:ring-primary/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-clients"
              />
            </div>
          </PremiumCardHeader>
          <PremiumCardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-medium pt-4">Company</TableHead>
                  <TableHead className="text-muted-foreground font-medium pt-4">Tier</TableHead>
                  <TableHead className="text-muted-foreground font-medium pt-4">MRR</TableHead>
                  <TableHead className="text-muted-foreground font-medium pt-4">Status</TableHead>
                  <TableHead className="text-muted-foreground font-medium pt-4">Health</TableHead>
                  <TableHead className="text-muted-foreground font-medium pt-4">Renewal</TableHead>
                  <TableHead className="w-12 pt-4"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => {
                  const daysToRenewal = differenceInDays(client.renewalDate, new Date());
                  const renewalUrgent = daysToRenewal <= 30;

                  return (
                    <TableRow
                      key={client.id}
                      className="border-border hover:bg-muted/30 transition-colors"
                      data-testid={`row-client-${client.id}`}
                    >
                      <TableCell>
                        <div className="py-1">
                          <p
                            className="font-semibold text-foreground"
                            data-testid={`text-company-${client.id}`}
                          >
                            {client.companyName}
                          </p>
                          <p className="text-xs text-muted-foreground">{client.primaryContact}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${tierColors[client.tier]} border-none shadow-sm`}
                          data-testid={`badge-tier-${client.id}`}
                        >
                          {client.tier.charAt(0).toUpperCase() + client.tier.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className="font-medium text-slate-200"
                        data-testid={`text-mrr-${client.id}`}
                      >
                        {formatCurrency(client.mrr)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${statusColors[client.status]} border-none shadow-sm`}
                          data-testid={`badge-status-${client.id}`}
                        >
                          {statusLabels[client.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getHealthIcon(client.healthScore)}
                          <span
                            className={`font-bold ${getHealthColor(client.healthScore)}`}
                            data-testid={`text-health-${client.id}`}
                          >
                            {client.healthScore}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {renewalUrgent && (
                            <Clock className="h-4 w-4 text-[#FFD700] animate-pulse" />
                          )}
                          <span
                            className={
                              renewalUrgent ? "text-[#FFD700] font-medium" : "text-muted-foreground"
                            }
                            data-testid={`text-renewal-${client.id}`}
                          >
                            {format(client.renewalDate, "MMM d, yyyy")}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:text-foreground hover:bg-accent/50"
                              data-testid={`button-actions-${client.id}`}
                              aria-label="More actions"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="bg-slate-900/95 border-border text-slate-200 backdrop-blur-xl"
                          >
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedClient(client);
                                setDetailOpen(true);
                              }}
                              className="focus:bg-muted/40 focus:text-foreground cursor-pointer"
                              data-testid={`menu-view-${client.id}`}
                            >
                              <Eye className="h-4 w-4 mr-2 text-primary" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => navigate("/partners/support")}
                              className="focus:bg-muted/40 focus:text-foreground cursor-pointer"
                              data-testid={`menu-support-${client.id}`}
                            >
                              <Headphones className="h-4 w-4 mr-2 text-[#FFD700]" /> Support Request
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredClients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="p-0">
                      <EmptyState
                        variant="inline"
                        icon={Building2}
                        title={searchQuery ? "No Matching Portfolio" : "Portfolio Dormant"}
                        description={
                          searchQuery
                            ? `Zero clients found for "${searchQuery}". Review your search parameters.`
                            : "You have no active or onboarding clients. Deploy your first client to initiate relationship intelligence."
                        }
                        actions={
                          !searchQuery
                            ? [
                                {
                                  label: "Deploy New Client",
                                  onClick: () => navigate("/partners/submit-client"),
                                  variant: "premium",
                                },
                              ]
                            : undefined
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </PremiumCardContent>
        </PremiumCard>

        <PremiumCard data-testid="card-upcoming-renewals" className="glass-atlas">
          <PremiumCardHeader className="border-b border-border">
            <PremiumCardTitle className="text-foreground flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#FFD700]" /> Upcoming Renewals
            </PremiumCardTitle>
            <PremiumCardDescription className="text-muted-foreground">
              Clients with critical renewal windows (next 60 days)
            </PremiumCardDescription>
          </PremiumCardHeader>
          <PremiumCardContent className="p-6">
            <div className="space-y-4">
              {clients
                .filter(
                  (c) =>
                    differenceInDays(c.renewalDate, new Date()) <= 60 && c.status !== "churned",
                )
                .sort((a, b) => a.renewalDate.getTime() - b.renewalDate.getTime())
                .map((client) => {
                  const daysLeft = differenceInDays(client.renewalDate, new Date());
                  return (
                    <div
                      key={client.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border hover:border-border transition-all group"
                      data-testid={`renewal-${client.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-black/40 text-foreground/80">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{client.companyName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(client.mrr)}/mo recurring
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={`${daysLeft <= 30 ? "bg-[#FFD700]/20 text-[#FFD700]" : "bg-muted/40 text-muted-foreground"} border-none`}
                        >
                          {daysLeft} days remaining
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(client.renewalDate, "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              {clients.filter((c) => differenceInDays(c.renewalDate, new Date()) <= 60).length ===
                0 && (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-8 w-8 text-green-500/50 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm italic">
                    No critical renewals detected in the next 60 days.
                  </p>
                </div>
              )}
            </div>
          </PremiumCardContent>
        </PremiumCard>

        <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
          <SheetContent className="w-full sm:max-w-md bg-popover border-border text-foreground backdrop-blur-2xl overflow-y-auto">
            <SheetHeader className="pb-6 border-b border-border">
              <div className="flex items-center justify-between mb-2">
                <SheetTitle className="text-2xl font-bold text-foreground">
                  {selectedClient?.companyName}
                </SheetTitle>
                <ConfidenceBadge lastUpdated={selectedClient?.infrastructure?.lastUpdated} />
              </div>
              <SheetDescription className="text-muted-foreground italic">
                Client Portfolio Intelligence Summary
              </SheetDescription>
            </SheetHeader>
            {selectedClient && (
              <div className="mt-8 space-y-8">
                {urlParams.recordType &&
                  urlParams.recordId &&
                  autoOpenedFor &&
                  selectedClient.orgProfileId === autoOpenedFor &&
                  (() => {
                    const meta = recordTypeMeta[urlParams.recordType] ?? {
                      label: urlParams.recordType,
                      icon: Link2,
                      tone: "text-primary",
                    };
                    const RecordIcon = meta.icon;
                    return (
                      <div
                        className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3"
                        data-testid="panel-referenced-record"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "p-2 rounded-lg bg-black/30 ring-1 ring-white/10",
                              meta.tone,
                            )}
                          >
                            <RecordIcon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                              <Link2 className="h-3 w-3" />
                              From Command Palette
                            </p>
                            <p
                              className="text-sm font-semibold text-foreground mt-0.5"
                              data-testid="text-referenced-record-label"
                            >
                              {recordLabel?.label ??
                                (recordLabelLoading ? "Resolving…" : meta.label)}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {meta.label}
                              {recordLabel?.subLabel && recordLabel.subLabel !== recordLabel.label
                                ? ` · ${recordLabel.subLabel}`
                                : ""}
                            </p>
                            <p
                              className="text-[10px] text-muted-foreground/70 font-mono break-all mt-1"
                              data-testid="text-referenced-record-id"
                            >
                              {urlParams.recordId}
                            </p>
                          </div>
                        </div>
                        {selectedClient.orgProfileId ? (
                          (() => {
                            // Build the deep-link into Coach Mode that also tells
                            // the coach surface which record (and which module
                            // card) the partner came from.
                            const coachUrl = `/partners/portal?tab=coach&coachClientId=${encodeURIComponent(
                              selectedClient.id,
                            )}&focusRecordType=${encodeURIComponent(
                              urlParams.recordType!,
                            )}&focusRecordId=${encodeURIComponent(urlParams.recordId!)}`;
                            const sessionForThisClient =
                              activeSession && activeSession.orgProfileId === selectedClient.id;
                            const sessionForOtherClient =
                              activeSession && activeSession.orgProfileId !== selectedClient.id;

                            if (sessionForThisClient) {
                              return (
                                <Button
                                  size="sm"
                                  className="w-full bg-primary hover:bg-primary/90 text-foreground"
                                  onClick={() => navigate(coachUrl)}
                                  data-testid="button-open-in-coach"
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  Open this {meta.label} in Coach Mode
                                </Button>
                              );
                            }
                            if (sessionForOtherClient) {
                              return (
                                <div className="space-y-2">
                                  <p className="text-[11px] text-amber-500/90 italic">
                                    You're already coaching another client. End that session first
                                    to jump to this {meta.label.toLowerCase()}.
                                  </p>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full"
                                    disabled
                                    data-testid="button-start-coach-session"
                                  >
                                    <Play className="h-4 w-4 mr-2" />
                                    End current session first
                                  </Button>
                                </div>
                              );
                            }
                            return (
                              <Button
                                size="sm"
                                className="w-full bg-primary hover:bg-primary/90 text-foreground"
                                disabled={startCoachSession.isPending}
                                onClick={() =>
                                  startCoachSession.mutate(selectedClient.id, {
                                    onSuccess: () => navigate(coachUrl),
                                  })
                                }
                                data-testid="button-start-coach-session"
                              >
                                <Play className="h-4 w-4 mr-2" />
                                {startCoachSession.isPending
                                  ? "Starting…"
                                  : `Start coach session & open this ${meta.label.toLowerCase()}`}
                              </Button>
                            );
                          })()
                        ) : (
                          <p className="text-[11px] text-muted-foreground italic">
                            This client hasn't been provisioned yet, so coach mode is unavailable.
                          </p>
                        )}
                      </div>
                    );
                  })()}

                <ClientLifecycleTracker
                  status={selectedClient.status}
                  healthScore={selectedClient.healthScore}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Service Status
                    </p>
                    <Badge
                      className={`${statusColors[selectedClient.status]} border-none w-full justify-center py-1.5`}
                    >
                      {statusLabels[selectedClient.status]}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Account Tier
                    </p>
                    <Badge
                      className={`${tierColors[selectedClient.tier]} border-none w-full justify-center py-1.5`}
                    >
                      {selectedClient.tier.charAt(0).toUpperCase() + selectedClient.tier.slice(1)}
                    </Badge>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-xl p-4 space-y-3 ring-1 ring-white/5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Monthly Recurring Revenue</span>
                    <span className="font-bold text-primary">
                      {formatCurrency(selectedClient.mrr)}
                    </span>
                  </div>
                  <Separator className="bg-muted/30" />
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Health Index</span>
                    <span className={`font-bold ${getHealthColor(selectedClient.healthScore)}`}>
                      {selectedClient.healthScore}% Adequate
                    </span>
                  </div>
                  <Separator className="bg-muted/30" />
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Inception Date</span>
                    <span className="font-medium text-slate-200">
                      {format(selectedClient.contractStart, "MMM d, yyyy")}
                    </span>
                  </div>
                  <Separator className="bg-muted/30" />
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Next Renewal Threshold</span>
                    <span className="font-bold text-[#FFD700]">
                      {format(selectedClient.renewalDate, "MMM d, yyyy")}
                    </span>
                  </div>
                </div>

                {selectedClient.infrastructure && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Sovereignty Deployment
                      </p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <History className="h-3 w-3" />
                        Verified{" "}
                        {format(new Date(selectedClient.infrastructure.lastUpdated), "HH:mm")}
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {/* Wallets */}
                      <div className="bg-black/20 rounded-xl p-4 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-[#FFD700]" />
                            <span className="text-sm font-medium text-slate-200">
                              Active Wallets
                            </span>
                          </div>
                          <span className="text-xs font-bold text-muted-foreground">
                            {selectedClient.infrastructure.wallets.used} /{" "}
                            {selectedClient.infrastructure.wallets.limit}
                          </span>
                        </div>
                        <Progress
                          value={
                            (selectedClient.infrastructure.wallets.used /
                              selectedClient.infrastructure.wallets.limit) *
                            100
                          }
                          className="h-1.5 bg-muted/30"
                        />
                      </div>

                      {/* Frameworks */}
                      <div className="bg-black/20 rounded-xl p-4 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-slate-200">
                              Governance Blueprints
                            </span>
                          </div>
                          <span className="text-xs font-bold text-muted-foreground">
                            {selectedClient.infrastructure.frameworks.used} /{" "}
                            {selectedClient.infrastructure.frameworks.limit}
                          </span>
                        </div>
                        <Progress
                          value={
                            (selectedClient.infrastructure.frameworks.used /
                              selectedClient.infrastructure.frameworks.limit) *
                            100
                          }
                          className="h-1.5 bg-muted/30"
                        />
                      </div>

                      {/* Nodes */}
                      <div className="bg-black/20 rounded-xl p-4 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-emerald-400" />
                            <span className="text-sm font-medium text-slate-200">
                              Dedicated Nodes
                            </span>
                          </div>
                          <span className="text-xs font-bold text-muted-foreground">
                            {selectedClient.infrastructure.nodes.used} /{" "}
                            {selectedClient.infrastructure.nodes.limit}
                          </span>
                        </div>
                        <Progress
                          value={
                            selectedClient.infrastructure.nodes.limit > 0
                              ? (selectedClient.infrastructure.nodes.used /
                                  selectedClient.infrastructure.nodes.limit) *
                                100
                              : 0
                          }
                          className="h-1.5 bg-muted/30"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Key Stakeholder
                  </p>
                  <div className="bg-muted/30 rounded-xl p-4 ring-1 ring-white/5">
                    <p className="font-semibold text-foreground">{selectedClient.primaryContact}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedClient.primaryEmail}
                    </p>
                  </div>
                </div>

                <div className="pt-6">
                  <Button
                    className="w-full bg-muted/30 hover:bg-accent/50 border-border text-slate-200"
                    variant="outline"
                    onClick={() => {
                      setDetailOpen(false);
                      navigate("/partners/support");
                    }}
                  >
                    <Headphones className="h-4 w-4 mr-2 text-[#FFD700]" /> Deploy Support Resource
                  </Button>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
