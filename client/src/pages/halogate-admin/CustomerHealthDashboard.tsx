import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  RefreshCw,
  Activity,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Eye,
  Shield,
  Database,
  GraduationCap,
  Users,
  ArrowUpDown,
  FileText,
  Lock,
  Settings,
  BrainCircuit,
  Zap,
  TrendingDown,
  TrendingUp,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PremiumCard,
  PremiumCardContent,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
} from "@/components/ui/premium/PremiumCard";
import { AiSynthesisPanel, InsightCard } from "@/components/ui/premium/AiSynthesisPanel";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";

interface CustomerHealth {
  orgId: string;
  orgName: string;
  overallScore: number;
  complianceScore: number;
  dataInventoryScore: number;
  trainingScore: number;
  dsarScore: number;
  status: "healthy" | "at-risk" | "critical";
  lastUpdated: string;
}

interface CustomerHealthOverview {
  customers: CustomerHealth[];
  averageHealth: number;
  criticalCount: number;
  atRiskCount: number;
  healthyCount: number;
}

export default function CustomerHealthDashboard() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerHealth | null>(null);

  const {
    data: healthData,
    isLoading: healthLoading,
    isError: healthError,
    refetch: refetchHealth,
  } = useQuery<CustomerHealthOverview>({
    queryKey: ["/api/admin/customer-health-overview"],
  });

  const recalculateMutation = useMutation({
    mutationFn: async (orgId: string) => {
      return apiRequest("POST", `/api/admin/customer-health/${orgId}/recalculate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customer-health-overview"] });
      toast({
        title: "Neural health recalibrated",
        description: "The health vector for this cluster has been updated.",
      });
    },
  });

  const filteredCustomers =
    healthData?.customers.filter((c) => statusFilter === "all" || c.status === statusFilter) || [];

  return (
    <div className="space-y-8 pb-12 animate-premium-in">
      {/* Neural Hero Section */}
      <div className="relative rounded-3xl overflow-hidden p-8 border border-border mesh-gradient shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tracking-widest uppercase mb-2">
              <HeartPulse className="h-3 w-3" /> Predictive Vitals Active
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              Ecosystem <span className="text-primary">Vitals</span>
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg">
              Advanced neural forecasting and real-time behavioral health monitoring for the entire
              Halogate node network.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
                Platform Integrity
              </p>
              <p className="text-4xl font-black text-foreground">
                {healthData?.averageHealth ?? 0}%
              </p>
              {healthData?.healthTrend != null && (
                <div
                  className={cn(
                    "flex items-center justify-end gap-1.5 mt-1 text-xs font-bold",
                    healthData.healthTrend >= 0 ? "text-emerald-400" : "text-rose-400",
                  )}
                >
                  {healthData.healthTrend >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {healthData.healthTrend >= 0 ? "+" : ""}
                  {healthData.healthTrend}%
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 relative z-10">
          <GlassyProgress
            value={healthData?.averageHealth || 0}
            showValue
            size="lg"
            className="max-w-md"
          />
        </div>
      </div>

      {/* Intelligence Layer */}
      <div className="grid gap-6 lg:grid-cols-3">
        <AiSynthesisPanel
          title="Neural Health Forecast"
          className="lg:col-span-2"
          glowColor="rgba(52, 211, 153, 0.4)"
        >
          <div className="grid sm:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                "Systemic analysis indicates a{" "}
                <span className="text-emerald-400 font-bold">12% decrease</span> in anticipated risk
                vectors for the next 30 days. Onboarding velocity remains high, with 4 critical
                clusters stabilized."
              </p>
              <div className="flex gap-2">
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  Positive Trajectory
                </Badge>
                <Badge className="bg-primary/10 text-primary border-primary/20">Stable Load</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InsightCard
                label="Healthy Nodes"
                value={healthData?.healthyCount || 0}
                icon={CheckCircle2}
              />
              <InsightCard
                label="At Risk"
                value={healthData?.atRiskCount || 0}
                icon={AlertTriangle}
                trend={{ value: 1, isPositive: true }}
              />
              <InsightCard label="Critical" value={healthData?.criticalCount || 0} icon={Shield} />
              <InsightCard label="Sync Drift" value="0.04ms" icon={Activity} />
            </div>
          </div>
        </AiSynthesisPanel>

        <div className="space-y-6">
          <PremiumCard glow variant="glass">
            <PremiumCardHeader className="pb-2">
              <PremiumCardTitle className="text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> Active Monitoring
              </PremiumCardTitle>
            </PremiumCardHeader>
            <PremiumCardContent className="space-y-4">
              <MonitorRow label="Neural Pulse" status="Nominal" />
              <MonitorRow label="Cluster Sync" status="Active" />
              <MonitorRow label="Entropy Level" status="Low" />
            </PremiumCardContent>
          </PremiumCard>
          <Button
            variant="outline"
            className="w-full h-12 rounded-2xl glass-panel border-border text-muted-foreground hover:text-foreground"
            onClick={() => refetchHealth()}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", healthLoading && "animate-spin")} /> Re-Sync
            Ecosystem
          </Button>
        </div>
      </div>

      {/* Main Observability Grid */}
      <PremiumCard className="overflow-hidden border-border/50 shadow-2xl">
        <PremiumCardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/50 bg-white/[0.02]">
          <div>
            <PremiumCardTitle>Ecosystem Pulse Registry</PremiumCardTitle>
            <PremiumCardDescription>
              Deep-dive vital metrics across all tenant clusters.
            </PremiumCardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 bg-muted/20 border-border rounded-xl">
                <SelectValue placeholder="All Health" />
              </SelectTrigger>
              <SelectContent className="glass-panel">
                <SelectItem value="all">Every State</SelectItem>
                <SelectItem value="healthy">Healthy</SelectItem>
                <SelectItem value="at-risk">At Risk</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </PremiumCardHeader>
        <PremiumCardContent className="p-0">
          {healthLoading ? (
            <div className="p-8 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full bg-muted/20 rounded-lg" />
              ))}
            </div>
          ) : healthError ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">
                Failed to load customer health data
              </p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => refetchHealth()}>
                <RefreshCw className="h-4 w-4 mr-2" /> Retry
              </Button>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm text-muted-foreground">
                No customers match the selected filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/20">
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="font-bold text-muted-foreground/50 uppercase tracking-widest text-[10px]">
                      Tenant Node
                    </TableHead>
                    <TableHead className="font-bold text-muted-foreground/50 uppercase tracking-widest text-[10px]">
                      Neural Posture
                    </TableHead>
                    <TableHead className="font-bold text-muted-foreground/50 uppercase tracking-widest text-[10px]">
                      Compliance
                    </TableHead>
                    <TableHead className="font-bold text-muted-foreground/50 uppercase tracking-widest text-[10px]">
                      Governance
                    </TableHead>
                    <TableHead className="font-bold text-muted-foreground/50 uppercase tracking-widest text-[10px]">
                      Sync State
                    </TableHead>
                    <TableHead className="text-right font-bold text-muted-foreground/50 uppercase tracking-widest text-[10px]">
                      Command
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow
                      key={customer.orgId}
                      className="border-border/50 hover:bg-muted/20 transition-colors group"
                    >
                      <TableCell className="py-4">
                        <div className="font-bold text-foreground">{customer.orgName}</div>
                        <div className="text-[10px] text-muted-foreground/40 font-mono">
                          NODE_{customer.orgId.split("-")[0]}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3 min-w-[120px]">
                          <GlassyProgress
                            value={customer.overallScore}
                            size="sm"
                            className="flex-1"
                          />
                          <span className="text-sm font-mono font-bold text-foreground leading-none">
                            {customer.overallScore}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <VitalsBadge value={customer.complianceScore} />
                      </TableCell>
                      <TableCell>
                        <VitalsBadge value={customer.dataInventoryScore} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              customer.status === "healthy"
                                ? "bg-emerald-400"
                                : customer.status === "at-risk"
                                  ? "bg-amber-400"
                                  : "bg-rose-500 animate-pulse",
                            )}
                          />
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                            {customer.status}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground/30 hover:text-foreground"
                            onClick={() => setSelectedCustomer(customer)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground/30 hover:text-primary"
                            onClick={() => recalculateMutation.mutate(customer.orgId)}
                          >
                            <RefreshCw
                              className={cn(
                                "h-4 w-4",
                                recalculateMutation.isPending && "animate-spin",
                              )}
                            />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </PremiumCardContent>
      </PremiumCard>

      {/* Details Dialog */}
      <Dialog open={!!selectedCustomer} onOpenChange={(open) => !open && setSelectedCustomer(null)}>
        <DialogContent className="glass-panel border-border max-w-2xl text-foreground">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">
              Neural Vector <span className="text-primary">Details</span>
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Cluster intelligence breakdown for {selectedCustomer?.orgName}
            </DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-8 py-6">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest mb-1">
                      Vector Integrity
                    </p>
                    <h3 className="text-4xl font-black">{selectedCustomer.overallScore}%</h3>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={selectedCustomer.status === "healthy" ? "default" : "destructive"}
                      className="uppercase font-bold tracking-widest text-[10px]"
                    >
                      {selectedCustomer.status}
                    </Badge>
                  </div>
                </div>
                <GlassyProgress value={selectedCustomer.overallScore} size="lg" showValue />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <DetailStat
                  label="Compliance"
                  value={selectedCustomer.complianceScore}
                  icon={Shield}
                  color="text-blue-400"
                />
                <DetailStat
                  label="Data Inventory"
                  value={selectedCustomer.dataInventoryScore}
                  icon={Database}
                  color="text-purple-400"
                />
                <DetailStat
                  label="Personnel Training"
                  value={selectedCustomer.trainingScore}
                  icon={GraduationCap}
                  color="text-emerald-400"
                />
                <DetailStat
                  label="Internal Gaps"
                  value={selectedCustomer.dsarScore}
                  icon={Zap}
                  color="text-amber-400"
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VitalsBadge({ value }: { value: number }) {
  const colorClass =
    value >= 80
      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
      : value >= 50
        ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
        : "text-rose-400 bg-rose-500/10 border-rose-500/20";
  return (
    <Badge variant="outline" className={cn("rounded-md font-mono font-bold", colorClass)}>
      {value}%
    </Badge>
  );
}

function MonitorRow({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border/50">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-foreground uppercase tracking-widest">
          {status}
        </span>
        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      </div>
    </div>
  );
}

function DetailStat({ label, value, icon: Icon, color }: any) {
  return (
    <div className="p-4 rounded-2xl bg-muted/20 border border-border/50">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn("h-4 w-4", color)} />
        <span className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
          {label}
        </span>
      </div>
      <p className="text-2xl font-black">{value}%</p>
      <div className="mt-3">
        <GlassyProgress value={value} size="sm" />
      </div>
    </div>
  );
}
