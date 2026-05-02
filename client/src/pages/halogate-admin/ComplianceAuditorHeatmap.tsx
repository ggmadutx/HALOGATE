import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  Users, 
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Info,
  Layers,
  Search,
  Filter
} from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface PhaseMetric {
  phase: string;
  total: number;
  completed: number;
  completionRate: number;
}

interface TenantHealthStat {
  orgProfileId: string;
  orgName: string;
  totalTasks: number;
  completedTasks: number;
  criticalTasks: number;
  highPriorityTasks: number;
  acknowledgedTasks: number;
  completionRate: number;
  healthScore: number;
  phaseMetrics: PhaseMetric[];
}

interface GlobalHeatmapStats {
  tenants: TenantHealthStat[];
  platformTotals: {
    totalTenants: number;
    totalTasks: number;
    totalCritical: number;
    avgCompletionRate: number;
  };
}

const PHASES = ["discovery", "assessment", "implementation", "verification", "audit"];

export default function ComplianceAuditorHeatmap() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTenant, setSelectedTenant] = useState<TenantHealthStat | null>(null);
  
  const { data: stats, isLoading, error } = useQuery<GlobalHeatmapStats>({
    queryKey: ["/api/admin/compliance/heatmap"],
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-48" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[500px] w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center">
        <div className="bg-destructive/10 p-6 rounded-full mb-6">
          <AlertTriangle className="h-12 w-12 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Platform Health Data Unavailable</h2>
        <p className="text-muted-foreground max-w-md mb-6">
          We encountered an error while aggregating cross-tenant compliance metrics. This may be due to insufficient permissions or a temporary database connectivity issue.
        </p>
        <Button onClick={() => window.location.reload()}>Retry Connection</Button>
      </div>
    );
  }

  const filteredTenants = stats.tenants.filter(t => 
    t.orgName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.orgProfileId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getHealthColor = (score: number) => {
    if (score >= 90) return "text-emerald-500";
    if (score >= 75) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-destructive";
  };

  const getHeatmapColor = (rate: number) => {
    if (rate >= 100) return "bg-emerald-500/80";
    if (rate >= 75) return "bg-emerald-500/40";
    if (rate >= 50) return "bg-amber-500/40";
    if (rate > 0) return "bg-destructive/40";
    return "bg-muted/50";
  };

  const getProgressColor = (rate: number) => {
    if (rate >= 90) return "bg-emerald-500";
    if (rate >= 75) return "bg-blue-500";
    if (rate >= 50) return "bg-amber-500";
    return "bg-destructive";
  };

  return (
    <TooltipProvider>
      <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Global Compliance Heatmap
            </h1>
            <p className="text-muted-foreground text-lg">
              Cross-tenant remediation observability and platform-wide risk orchestration.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search organizations..." 
                className="pl-9 bg-background/50 border-primary/10 focus:ring-primary/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="gap-2 border-primary/10 bg-background/50">
              <Filter className="h-4 w-4" /> Filter
            </Button>
          </div>
        </div>

        {/* Platform Totals - Glassmorphism style */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-primary/20 shadow-lg group hover:shadow-primary/5 transition-all">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <Users className="h-12 w-12" />
            </div>
            <CardHeader className="pb-2">
              <CardDescription className="font-semibold uppercase tracking-wider text-[10px]">Active Tenants</CardDescription>
              <CardTitle className="text-3xl font-bold">{stats.platformTotals.totalTenants}</CardTitle>
            </CardHeader>
            <div className="px-6 pb-4">
              <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-full" />
              </div>
            </div>
          </Card>
          
          <Card className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-primary/20 shadow-lg group hover:shadow-primary/5 transition-all">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <Layers className="h-12 w-12" />
            </div>
            <CardHeader className="pb-2">
              <CardDescription className="font-semibold uppercase tracking-wider text-[10px]">Remediation Pipeline</CardDescription>
              <CardTitle className="text-3xl font-bold">{stats.platformTotals.totalTasks}</CardTitle>
            </CardHeader>
            <div className="px-6 pb-4 text-[10px] text-muted-foreground font-mono">
              Tasks synchronized across all jurisdictions
            </div>
          </Card>

          <Card className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-destructive/20 shadow-lg group hover:shadow-destructive/5 transition-all">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity text-destructive">
              <AlertTriangle className="h-12 w-12" />
            </div>
            <CardHeader className="pb-2">
              <CardDescription className="font-semibold uppercase tracking-wider text-[10px] text-destructive">Critical Drift</CardDescription>
              <CardTitle className="text-3xl font-bold text-destructive">{stats.platformTotals.totalCritical}</CardTitle>
            </CardHeader>
            <div className="px-6 pb-4">
              <div className="h-1 w-full bg-destructive/10 rounded-full overflow-hidden">
                <div className="h-full bg-destructive w-1/3 animate-pulse" />
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-emerald-500/20 shadow-lg group hover:shadow-emerald-500/5 transition-all">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity text-emerald-500">
              <Activity className="h-12 w-12" />
            </div>
            <CardHeader className="pb-2">
              <CardDescription className="font-semibold uppercase tracking-wider text-[10px] text-emerald-500">Avg Compliance Health</CardDescription>
              <CardTitle className="text-3xl font-bold text-emerald-500">{stats.platformTotals.avgCompletionRate}%</CardTitle>
            </CardHeader>
            <div className="px-6 pb-4">
              <Progress value={stats.platformTotals.avgCompletionRate} className="h-1 bg-emerald-500/10" indicatorClassName="bg-emerald-500" />
            </div>
          </Card>
        </div>

        {/* Heatmap Matrix Grid */}
        <Card className="border-primary/10 shadow-2xl overflow-hidden bg-background/20 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-primary/10 to-transparent border-b border-primary/10">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Compliance Remediation Matrix
                </CardTitle>
                <CardDescription>Visualizing regulatory drift remediation phases across all organizations.</CardDescription>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  Legend:
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-muted/50" /> 0%
                    <div className="h-2 w-2 rounded-full bg-emerald-500/40" /> 50%
                    <div className="h-2 w-2 rounded-full bg-emerald-500" /> 100%
                  </div>
                </div>
                <Badge variant="outline" className="font-mono bg-background/50 border-primary/20">
                  <Clock className="h-3 w-3 mr-1" /> Real-time Sync
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent bg-muted/20 border-primary/5">
                    <TableHead className="w-[280px] pl-8">Organization</TableHead>
                    <TableHead className="text-center font-bold">Score</TableHead>
                    {PHASES.map(phase => (
                      <TableHead key={phase} className="text-center capitalize font-mono text-[10px] tracking-tighter">
                        {phase}
                      </TableHead>
                    ))}
                    <TableHead className="text-right pr-8">Detail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTenants.map((tenant) => (
                    <TableRow key={tenant.orgProfileId} className="group hover:bg-primary/5 transition-all border-primary/5">
                      <TableCell className="pl-8 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-sm group-hover:text-primary transition-colors">{tenant.orgName}</span>
                          <span className="text-[10px] text-muted-foreground font-mono truncate max-w-[200px]">
                            {tenant.orgProfileId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className={`text-xl font-black ${getHealthColor(tenant.healthScore)}`}>
                          {tenant.healthScore}
                        </div>
                      </TableCell>
                      {PHASES.map(phase => {
                        const metric = tenant.phaseMetrics.find(p => p.phase === phase);
                        const rate = metric?.completionRate || 0;
                        const total = metric?.total || 0;
                        
                        return (
                          <TableCell key={phase} className="p-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div 
                                  className={`h-12 w-full rounded-md flex items-center justify-center transition-all cursor-help hover:ring-2 hover:ring-primary/20 ${getHeatmapColor(rate)}`}
                                >
                                  {total > 0 && (
                                    <span className="text-[10px] font-bold opacity-60">
                                      {rate}%
                                    </span>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="p-2 space-y-1">
                                  <p className="font-bold capitalize">{phase}</p>
                                  <p className="text-xs">{metric?.completed || 0} / {total} Tasks Completed</p>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-right pr-8">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => setSelectedTenant(tenant)}
                          className="hover:bg-primary hover:text-primary-foreground transition-all rounded-full"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Assurance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
          <Card className="bg-primary/5 border-primary/20 shadow-xl">
            <CardHeader>
              <CardTitle className="text-md flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" /> 
                Platform Governance Statement
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed space-y-4">
              <p>
                The Global Compliance Heatmap provides a unified control plane for cross-tenant regulatory orchestration. 
                This view aggregates strictly defined <strong>remediation metrics</strong> from the Roadmap layer, 
                bypassing individual tenant Row-Level Security (RLS) to provide necessary platform-level oversight.
              </p>
              <div className="flex items-center gap-4 p-3 bg-background/50 rounded-lg border border-primary/10">
                <div className="bg-primary/20 p-2 rounded-full">
                  <Info className="h-4 w-4 text-primary" />
                </div>
                <p className="text-[11px] leading-tight">
                  No Personally Identifiable Information (PII) or sensitive tenant-private metadata is exposed in this aggregate view.
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-amber-500/5 border-amber-500/20 shadow-xl">
            <CardHeader>
              <CardTitle className="text-md flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> 
                Drift Remediation Escallation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed space-y-4">
              <p>
                Organizations exhibiting a <strong>Health Score below 60</strong> or <strong>Critical Drift count &gt; 5</strong> 
                are automatically flagged for platform intervention.
              </p>
              <ul className="space-y-2 text-xs list-disc pl-4">
                <li>Automated Pulse notifications triggered for secondary reviewers</li>
                <li>Temporary restriction of non-essential API endpoints if drift exceeds thresholds</li>
                <li>Forced legal review of pending regulatory acknowledgments</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Tenant Drill-down Modal */}
        <Dialog open={!!selectedTenant} onOpenChange={() => setSelectedTenant(null)}>
          <DialogContent className="max-w-4xl bg-background/95 backdrop-blur-2xl border-primary/20">
            <DialogHeader>
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-4 rounded-2xl bg-muted/50 text-3xl font-black ${getHealthColor(selectedTenant?.healthScore || 0)}`}>
                  {selectedTenant?.healthScore}
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold">{selectedTenant?.orgName}</DialogTitle>
                  <DialogDescription className="font-mono text-[10px]">
                    ID: {selectedTenant?.orgProfileId}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid grid-cols-3 gap-4 py-6">
              <div className="space-y-2 p-4 bg-muted/30 rounded-xl border border-primary/5">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Overall Progress</p>
                <div className="text-2xl font-bold">{selectedTenant?.completionRate}%</div>
                <Progress value={selectedTenant?.completionRate} className="h-1" indicatorClassName={getProgressColor(selectedTenant?.completionRate || 0)} />
              </div>
              <div className="space-y-2 p-4 bg-muted/30 rounded-xl border border-primary/5">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Critical Tasks</p>
                <div className={`text-2xl font-bold ${selectedTenant?.criticalTasks ? 'text-destructive' : 'text-emerald-500'}`}>
                  {selectedTenant?.criticalTasks}
                </div>
                <div className="text-[10px] text-muted-foreground">Open remediation items</div>
              </div>
              <div className="space-y-2 p-4 bg-muted/30 rounded-xl border border-primary/5">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Acknowledgment Rate</p>
                <div className="text-2xl font-bold">
                  {Math.round(((selectedTenant?.acknowledgedTasks || 0) / (selectedTenant?.totalTasks || 1)) * 100)}%
                </div>
                <div className="text-[10px] text-muted-foreground">Admin awareness threshold</div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" /> Phase Breakdown
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedTenant?.phaseMetrics.map(phase => (
                  <div key={phase.phase} className="p-3 bg-muted/20 rounded-lg flex items-center justify-between">
                    <span className="capitalize text-sm font-medium">{phase.phase}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono">{phase.completed} / {phase.total}</span>
                      <Badge variant="secondary" className="text-[10px]">{phase.completionRate}%</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <Button variant="outline" onClick={() => setSelectedTenant(null)}>Close Overview</Button>
              <Button asChild>
                <Link href={`/halogate-admin/organizations?id=${selectedTenant?.orgProfileId}`}>
                  Full Management View <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

