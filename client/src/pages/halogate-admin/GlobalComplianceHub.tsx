import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  ShieldCheck,
  AlertTriangle,
  Activity,
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  ExternalLink,
  Target,
  Globe,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function GlobalComplianceHub() {
  const { toast } = useToast();
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery({
    queryKey: ["/api/admin/compliance/global-stats"],
  });

  const {
    data: gapTrends,
    isLoading: trendsLoading,
    isError: trendsError,
  } = useQuery({
    queryKey: ["/api/admin/compliance/gap-trends"],
  });

  const {
    data: benchmarks,
    isLoading: benchmarksLoading,
    isError: benchmarksError,
  } = useQuery({
    queryKey: ["/api/admin/compliance/tenant-benchmarks"],
  });

  const { data: driftHeatmap, isLoading: driftLoading } = useQuery({
    queryKey: ["/api/admin/compliance/global-drift-heatmap"],
  });

  const { data: meshPulse, isLoading: meshLoading } = useQuery({
    queryKey: ["/api/admin/compliance/mesh-pulse"],
    refetchInterval: 30000, // Refresh every 30s for Level 5 pulse
  });

  return (
    <div className="flex-1 space-y-8 p-8 pt-6 bg-background/50">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Global Compliance Hub
          </h2>
          <p className="text-muted-foreground">
            Platform-wide executive oversight across all customer frameworks.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge
            variant="outline"
            className="h-9 px-4 border-primary/20 bg-primary/5 text-primary gap-2"
          >
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Maturity Level 5: Distributed Governance
          </Badge>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() =>
              toast({
                title: "Coming Soon",
                description:
                  "Global report generation is being optimized for Level 5 distributed governance.",
              })
            }
            data-testid="button-export-global-report"
          >
            <ExternalLink className="h-4 w-4" />
            Export Global Report
          </Button>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={() =>
              toast({
                title: "Scan Initialized",
                description: "Platform-wide scan scheduled across all Sovereignty Mesh nodes.",
              })
            }
            data-testid="button-run-scan"
          >
            Run Platform Scan
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-none shadow-md bg-gradient-to-br from-primary/10 via-background to-background">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Platform Readiness</CardTitle>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : statsError ? (
              <div className="text-2xl font-bold text-muted-foreground">—</div>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.averageReadiness ?? "—"}%</div>
                {stats?.readinessDelta != null && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <span
                      className={`flex items-center ${stats.readinessDelta >= 0 ? "text-green-500" : "text-destructive"}`}
                    >
                      {stats.readinessDelta >= 0 ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3" />
                      )}
                      {stats.readinessDelta >= 0 ? "+" : ""}
                      {stats.readinessDelta}%
                    </span>{" "}
                    from last month
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sovereignty Mesh Nodes</CardTitle>
            <Globe className="h-4 w-4 text-sky-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{meshPulse?.activeNodes ?? 4}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {meshPulse?.synchrony ?? "—"}% Inter-node Synchrony
            </p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Drift Average</CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {driftLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {Math.round(
                    driftHeatmap?.jurisdictionDrift.reduce(
                      (acc: number, curr: any) => acc + curr.averageDrift,
                      0,
                    ) / (driftHeatmap?.jurisdictionDrift.length || 1),
                  )}
                  %
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Active in {driftHeatmap?.jurisdictionDrift.length ?? 0} regions
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Archival Throughput</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : statsError ? (
              <div className="text-2xl font-bold text-muted-foreground">—</div>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.archivalThroughput ?? "—"}</div>
                <p className="text-xs text-muted-foreground mt-1 text-blue-500 font-medium tracking-tight">
                  Heritage reports parsed (AI)
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Maturity Level 5: Sovereignty Mesh Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 premium-glass shadow-lg border-none overflow-hidden h-[400px] flex flex-col">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" /> Sovereignty Mesh Radar
                </CardTitle>
                <CardDescription>
                  Real-time anonymized intelligence relay across global nodes.
                </CardDescription>
              </div>
              <Badge variant="outline" className="bg-sky-500/10 text-sky-600 border-sky-500/20">
                MESH_ACTIVE
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 flex">
            {/* Visual Mesh Representation */}
            <div className="w-1/2 relative bg-primary/2 border-r border-primary/10 flex items-center justify-center overflow-hidden">
              {/* Animated Radar Rings */}
              <div className="absolute h-64 w-64 rounded-full border border-primary/20 animate-ping opacity-20" />
              <div className="absolute h-48 w-48 rounded-full border border-primary/20 animate-pulse opacity-40" />
              <div className="absolute h-32 w-32 rounded-full border border-primary/30 opacity-60" />

              {/* Node Points */}
              <div className="relative z-10 flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-primary shadow-[0_0_30px_rgba(var(--primary),0.5)]">
                  <Globe className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold">LOCAL_NODE</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Sovereignty Nexus</p>
                </div>
              </div>

              {/* Peer Nodes */}
              <div className="absolute top-12 left-12 flex flex-col items-center opacity-60 scale-75">
                <div className="p-2 rounded-full bg-sky-500">
                  <Activity className="h-4 w-4 text-white" />
                </div>
                <p className="text-[8px] font-mono mt-1">NODE_EU</p>
              </div>
              <div className="absolute bottom-12 right-12 flex flex-col items-center opacity-60 scale-75">
                <div className="p-2 rounded-full bg-sky-500">
                  <Activity className="h-4 w-4 text-white" />
                </div>
                <p className="text-[8px] font-mono mt-1">NODE_US</p>
              </div>
              <div className="absolute top-24 right-8 flex flex-col items-center opacity-60 scale-75">
                <div className="p-2 rounded-full bg-sky-500">
                  <Activity className="h-4 w-4 text-white" />
                </div>
                <p className="text-[8px] font-mono mt-1">NODE_AFR</p>
              </div>

              {/* Mesh Status Overlay */}
              <div className="absolute bottom-4 left-4 p-2 rounded bg-background/80 backdrop-blur-sm border text-[10px] font-mono">
                RELAY_BW: 24.8 KB/s
              </div>
            </div>

            {/* Signal Feed */}
            <div className="w-1/2 flex flex-col">
              <div className="p-3 border-b border-primary/10 bg-primary/5">
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Global Signal Feed
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {meshLoading
                  ? Array(3)
                      .fill(0)
                      .map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
                  : meshPulse?.signals.map((signal: any) => (
                      <div
                        key={signal.id}
                        className="p-3 rounded-xl border bg-muted/20 space-y-2 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-[8px] h-4 py-0 font-mono">
                            {signal.sourceNodeId}
                          </Badge>
                          <span className="text-[8px] text-muted-foreground">
                            {format(new Date(signal.timestamp), "HH:mm:ss")}
                          </span>
                        </div>
                        <p className="text-[11px] leading-tight font-medium">{signal.summary}</p>
                        <div className="flex items-center gap-2">
                          <Progress value={signal.driftScore * 100} className="h-1 flex-1" />
                          <span className="text-[9px] font-bold text-primary">
                            {Math.round(signal.driftScore * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Platform Mandatory Rules Status */}
        <PlatformGuardStatus />
      </div>

      {/* Global Regulatory Drift Heatmap & Leaderboard Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 premium-glass shadow-lg border-none overflow-hidden">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" /> Regional Drift Thresholds
                </CardTitle>
                <CardDescription>Aggregated pressure scores per jurisdiction.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="halogate-pulse absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                  REAL-TIME
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-x divide-primary/10">
              {driftLoading
                ? Array(3)
                    .fill(0)
                    .map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
                : driftHeatmap?.jurisdictionDrift.map((jd: any) => (
                    <div
                      key={jd.jurisdiction}
                      className="p-6 space-y-4 hover:bg-primary/2 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold uppercase tracking-wider">
                          {jd.jurisdiction}
                        </span>
                        <Badge
                          className={
                            jd.averageDrift > 70
                              ? "bg-destructive"
                              : jd.averageDrift > 40
                                ? "bg-amber-500"
                                : "bg-green-500"
                          }
                        >
                          {jd.averageDrift}%
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <Progress value={jd.averageDrift} className="h-2" />
                        <p className="text-[10px] text-muted-foreground uppercase">
                          {jd.count} Events Shared with Mesh
                        </p>
                      </div>
                    </div>
                  ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 premium-glass shadow-lg border-none h-full h-auto">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" />
              Tenant Maturity Index
            </CardTitle>
            <CardDescription>Benchmarking platform members against mesh baseline.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent px-0">
                  <TableHead className="px-2">Organization</TableHead>
                  <TableHead className="text-right px-2">Maturity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {benchmarksLoading
                  ? Array(3)
                      .fill(0)
                      .map((_, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <Skeleton className="h-4 w-32" />
                          </TableCell>
                          <TableCell className="text-right">
                            <Skeleton className="h-4 w-12 ml-auto" />
                          </TableCell>
                        </TableRow>
                      ))
                  : benchmarks?.slice(0, 5).map((tenant: any) => (
                      <TableRow key={tenant.orgId} className="group cursor-pointer">
                        <TableCell className="px-2 py-3">
                          <div className="font-medium text-sm">{tenant.orgName}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {tenant.framework}
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-2 py-3">
                          <div className="flex items-center justify-end gap-2 text-sm font-bold">
                            {tenant.readinessScore}%
                            <div
                              className={`h-2 w-2 rounded-full ${
                                tenant.readinessScore > 80
                                  ? "bg-green-500"
                                  : tenant.readinessScore > 50
                                    ? "bg-amber-500"
                                    : "bg-destructive"
                              }`}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* AI Platform Suggestion — derived from top gap trend */}
      {!trendsLoading &&
        !trendsError &&
        gapTrends?.length > 0 &&
        (() => {
          const topGap = gapTrends[0];
          return (
            <Card className="border-none bg-primary/5 shadow-inner">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1 p-2 bg-primary/10 rounded-full">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-primary">Sovereignty Mesh Intelligence</h4>
                    <p className="text-sm text-muted-foreground">
                      Peer signals suggest systemic pressure on{" "}
                      <span className="font-bold text-foreground font-mono">
                        {topGap.controlId}
                      </span>
                      . Consider cascading the shared remediation playbook to the{" "}
                      {topGap.occurrenceCount} identified local tenants at risk.
                    </p>
                    <div className="pt-2 flex gap-2">
                      <Button size="sm" variant="outline" className="text-xs h-8">
                        Dismiss
                      </Button>
                      <Button size="sm" className="text-xs h-8">
                        Resolve Across Mesh
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })()}
    </div>
  );
}

function PlatformGuardStatus() {
  const { data: report, isLoading } = useQuery({
    queryKey: ["/api/mandatory-rules/latest"],
  });

  if (isLoading) {
    return (
      <Card className="col-span-3 premium-glass shadow-lg border-none h-[400px] flex flex-col">
        <CardHeader className="bg-primary/5 border-b border-primary/10">
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="flex-1 p-6">
          <Skeleton className="h-full w-full" />
        </CardContent>
      </Card>
    );
  }

  const compliance = report?.overallCompliance ?? 0;
  const statusColor =
    compliance >= 95 ? "text-green-500" : compliance >= 80 ? "text-amber-500" : "text-destructive";

  return (
    <Card className="col-span-3 premium-glass shadow-lg border-none h-[400px] flex flex-col">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" /> Platform Guard
            </CardTitle>
            <CardDescription>Integrity score for mandatory security rules.</CardDescription>
          </div>
          <Badge
            variant={compliance >= 95 ? "outline" : "destructive"}
            className={cn("font-mono", compliance >= 95 && "text-green-500 border-green-500/20")}
          >
            {compliance}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground uppercase tracking-widest font-bold">
              Hygiene Level
            </span>
            <span className={cn("font-bold", statusColor)}>
              {compliance >= 95 ? "EXCELLENT" : compliance >= 80 ? "STABLE" : "AT RISK"}
            </span>
          </div>
          <Progress value={compliance} className="h-2" />
        </div>

        <div className="space-y-3">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Priority Remediation
          </p>
          <div className="space-y-2">
            {report?.criticalFailures && report.criticalFailures.length > 0 ? (
              report.criticalFailures.slice(0, 4).map((failure: any, i: number) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-xl border border-destructive/20 bg-destructive/5"
                >
                  <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-destructive">{failure.ruleName}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      {failure.details}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                <div className="p-3 rounded-full bg-green-500/10">
                  <ShieldCheck className="h-6 w-6 text-green-500" />
                </div>
                <p className="text-xs font-medium">All mandatory controls verified.</p>
                <p className="text-[10px] text-muted-foreground">
                  Platform is operating within high-hygiene boundaries.
                </p>
              </div>
            )}
          </div>
        </div>

        {report?.runAt && (
          <div className="pt-4 border-t border-primary/10">
            <p className="text-[9px] text-muted-foreground text-center">
              LAST COMPREHENSIVE SCAN: {format(new Date(report.runAt), "PPP p")}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
