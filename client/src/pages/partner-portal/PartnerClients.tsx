import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
  SheetDescription
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { PremiumCard, PremiumCardHeader, PremiumCardTitle, PremiumCardDescription, PremiumCardContent } from "@/components/ui/premium/PremiumCard";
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
  History
} from "lucide-react";
import { Link } from "wouter";
import { format, differenceInDays, differenceInHours } from "date-fns";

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
  onboarding: "bg-blue-500/20 text-blue-600 dark:text-blue-400"
};

const statusLabels: Record<string, string> = {
  active: "Active",
  at_risk: "At Risk",
  churned: "Churned",
  onboarding: "Onboarding"
};

const tierColors: Record<string, string> = {
  starter: "bg-muted text-muted-foreground",
  professional: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  business: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  enterprise: "bg-amber-500/20 text-amber-600 dark:text-amber-400"
};

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(cents / 100);
}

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
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-tighter font-bold shadow-sm ${color}`}>
      <ShieldCheck className="h-3 w-3" />
      <span>{label} ({score}%)</span>
    </div>
  );
}

export default function PartnerClients() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const { data: apiClients = [], isLoading, isError } = useQuery<ApiClient[]>({
    queryKey: ["/api/my-partner/clients"]
  });

  const clients: Client[] = apiClients.map(c => ({
    ...c,
    tier: c.tier as Client["tier"],
    status: c.status as Client["status"],
    renewalDate: new Date(c.renewalDate),
    contractStart: new Date(c.contractStart)
  }));

  const filteredClients = clients.filter((client) => client.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalClients = clients.filter((c) => c.status !== "churned").length;
  const totalMRR = clients
    .filter((c) => c.status !== "churned")
    .reduce((sum, c) => sum + c.mrr, 0);
  const avgDealSize = totalClients > 0 ? totalMRR / totalClients : 0;
  const atRiskClients = clients.filter((c) => c.status === "at_risk").length;

  if (isLoading) {
    return (
      <div className="space-y-6 p-8"> <Skeleton className="h-8 w-64" /> <div className="grid grid-cols-1 md:grid-cols-4 gap-4"> {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-32" /> ))}
      </div> <Skeleton className="h-96" /> </div> );
  }

  if (isError) {
    return (
      <div className="space-y-6 p-8"> <div className="flex items-center justify-between gap-4 flex-wrap"> <div> <h1 className="text-2xl font-bold tracking-tight text-foreground"> My Clients
      </h1> <p className="text-muted-foreground">Manage your client portfolio</p> </div> </div> <Card className="bg-popover border-border"> <CardContent className="p-6"> <div className="text-center py-8"> <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" /> <p className="text-lg font-medium text-destructive">Failed to load clients</p> <p className="text-muted-foreground">Please try again later or contact support.</p> </div> </CardContent> </Card> </div> );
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
              <h1 className="text-2xl font-bold tracking-tight text-foreground" data-testid="text-clients-title">
                Client Oversight
              </h1>
              <p className="text-primary font-medium flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Portfolio Management & Relationship Intelligence
              </p>
            </div>
          </div>
          <Button asChild className="bg-primary hover:bg-primary/90 text-foreground shadow-sm" data-testid="button-add-client">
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
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-clients">{totalClients}</p>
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
                  <p className="text-2xl font-bold text-foreground" data-testid="text-at-risk">{atRiskClients}</p>
                  <p className="text-sm text-muted-foreground">At Risk</p>
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>
        </div>

        <PremiumCard data-testid="card-clients-table" className="glass-atlas">
          <PremiumCardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap border-b border-border bg-muted/30">
            <div>
              <PremiumCardTitle className="text-foreground flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" /> Client Portfolio
              </PremiumCardTitle>
              <PremiumCardDescription className="text-muted-foreground">All your active and onboarding clients</PremiumCardDescription>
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
                    <TableRow key={client.id} className="border-border hover:bg-muted/30 transition-colors" data-testid={`row-client-${client.id}`}>
                      <TableCell>
                        <div className="py-1">
                          <p className="font-semibold text-foreground" data-testid={`text-company-${client.id}`}>
                            {client.companyName}
                          </p>
                          <p className="text-xs text-muted-foreground">{client.primaryContact}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${tierColors[client.tier]} border-none shadow-sm`} data-testid={`badge-tier-${client.id}`}>
                          {client.tier.charAt(0).toUpperCase() + client.tier.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-slate-200" data-testid={`text-mrr-${client.id}`}>
                        {formatCurrency(client.mrr)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${statusColors[client.status]} border-none shadow-sm`} data-testid={`badge-status-${client.id}`}>
                          {statusLabels[client.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getHealthIcon(client.healthScore)}
                          <span className={`font-bold ${getHealthColor(client.healthScore)}`} data-testid={`text-health-${client.id}`}>
                            {client.healthScore}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {renewalUrgent && <Clock className="h-4 w-4 text-[#FFD700] animate-pulse" />}
                          <span className={renewalUrgent ? "text-[#FFD700] font-medium" : "text-muted-foreground"} data-testid={`text-renewal-${client.id}`}>
                            {format(client.renewalDate, "MMM d, yyyy")}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-accent/50" data-testid={`button-actions-${client.id}`} aria-label="More actions">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-slate-900/95 border-border text-slate-200 backdrop-blur-xl">
                            <DropdownMenuItem
                              onClick={() => { setSelectedClient(client); setDetailOpen(true); }}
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
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      {searchQuery ? "No clients match your search criteria." : "No clients yet. Submit your first client to initiate oversight."}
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
            <PremiumCardDescription className="text-muted-foreground">Clients with critical renewal windows (next 60 days)</PremiumCardDescription>
          </PremiumCardHeader>
          <PremiumCardContent className="p-6">
            <div className="space-y-4">
              {clients
                .filter((c) => differenceInDays(c.renewalDate, new Date()) <= 60 && c.status !== "churned")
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
                        <Badge className={`${daysLeft <= 30 ? "bg-[#FFD700]/20 text-[#FFD700]" : "bg-muted/40 text-muted-foreground"} border-none`}>
                          {daysLeft} days remaining
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(client.renewalDate, "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              {clients.filter((c) => differenceInDays(c.renewalDate, new Date()) <= 60).length === 0 && (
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
                <SheetTitle className="text-2xl font-bold text-foreground">{selectedClient?.companyName}</SheetTitle>
                <ConfidenceBadge lastUpdated={selectedClient?.infrastructure?.lastUpdated} />
              </div>
              <SheetDescription className="text-muted-foreground italic">Client Portfolio Intelligence Summary</SheetDescription>
            </SheetHeader>
            {selectedClient && (
              <div className="mt-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Service Status</p>
                    <Badge className={`${statusColors[selectedClient.status]} border-none w-full justify-center py-1.5`}>
                      {statusLabels[selectedClient.status]}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Account Tier</p>
                    <Badge className={`${tierColors[selectedClient.tier]} border-none w-full justify-center py-1.5`}>
                      {selectedClient.tier.charAt(0).toUpperCase() + selectedClient.tier.slice(1)}
                    </Badge>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-xl p-4 space-y-3 ring-1 ring-white/5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Monthly Recurring Revenue</span>
                    <span className="font-bold text-primary">{formatCurrency(selectedClient.mrr)}</span>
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
                    <span className="font-medium text-slate-200">{format(selectedClient.contractStart, "MMM d, yyyy")}</span>
                  </div>
                  <Separator className="bg-muted/30" />
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Next Renewal Threshold</span>
                    <span className="font-bold text-[#FFD700]">{format(selectedClient.renewalDate, "MMM d, yyyy")}</span>
                  </div>
                </div>

                {selectedClient.infrastructure && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Infrastructure Utilization</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <History className="h-3 w-3" />
                        Verified {format(new Date(selectedClient.infrastructure.lastUpdated), "HH:mm")}
                      </p>
                    </div>
                    
                    <div className="grid gap-4">
                      {/* Wallets */}
                      <div className="bg-black/20 rounded-xl p-4 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-[#FFD700]" />
                            <span className="text-sm font-medium text-slate-200">Active Wallets</span>
                          </div>
                          <span className="text-xs font-bold text-muted-foreground">
                            {selectedClient.infrastructure.wallets.used} / {selectedClient.infrastructure.wallets.limit}
                          </span>
                        </div>
                        <Progress 
                          value={(selectedClient.infrastructure.wallets.used / selectedClient.infrastructure.wallets.limit) * 100} 
                          className="h-1.5 bg-muted/30"
                        />
                      </div>

                      {/* Frameworks */}
                      <div className="bg-black/20 rounded-xl p-4 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-slate-200">Compliance Frameworks</span>
                          </div>
                          <span className="text-xs font-bold text-muted-foreground">
                            {selectedClient.infrastructure.frameworks.used} / {selectedClient.infrastructure.frameworks.limit}
                          </span>
                        </div>
                        <Progress 
                          value={(selectedClient.infrastructure.frameworks.used / selectedClient.infrastructure.frameworks.limit) * 100} 
                          className="h-1.5 bg-muted/30"
                        />
                      </div>

                      {/* Nodes */}
                      <div className="bg-black/20 rounded-xl p-4 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-emerald-400" />
                            <span className="text-sm font-medium text-slate-200">Dedicated Nodes</span>
                          </div>
                          <span className="text-xs font-bold text-muted-foreground">
                            {selectedClient.infrastructure.nodes.used} / {selectedClient.infrastructure.nodes.limit}
                          </span>
                        </div>
                        <Progress 
                          value={selectedClient.infrastructure.nodes.limit > 0 ? (selectedClient.infrastructure.nodes.used / selectedClient.infrastructure.nodes.limit) * 100 : 0} 
                          className="h-1.5 bg-muted/30"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Key Stakeholder</p>
                  <div className="bg-muted/30 rounded-xl p-4 ring-1 ring-white/5">
                    <p className="font-semibold text-foreground">{selectedClient.primaryContact}</p>
                    <p className="text-sm text-muted-foreground mt-1">{selectedClient.primaryEmail}</p>
                  </div>
                </div>

                <div className="pt-6">
                  <Button
                    className="w-full bg-muted/30 hover:bg-accent/50 border-border text-slate-200"
                    variant="outline"
                    onClick={() => { setDetailOpen(false); navigate("/partners/support"); }}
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
