import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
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
  Target
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Link } from "wouter";

export default function GlobalComplianceHub() {
  const { data: stats, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ["/api/admin/compliance/global-stats"],
  });

  const { data: gapTrends, isLoading: trendsLoading, isError: trendsError } = useQuery({
    queryKey: ["/api/admin/compliance/gap-trends"],
  });

  const { data: benchmarks, isLoading: benchmarksLoading, isError: benchmarksError } = useQuery({
    queryKey: ["/api/admin/compliance/tenant-benchmarks"],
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
          <Button variant="outline" className="gap-2">
            <ExternalLink className="h-4 w-4" />
            Export Global Report
          </Button>
          <Button className="bg-primary hover:bg-primary/90">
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
                    <span className={`flex items-center ${stats.readinessDelta >= 0 ? "text-green-500" : "text-destructive"}`}>
                      {stats.readinessDelta >= 0
                        ? <ArrowUpRight className="h-3 w-3" />
                        : <ArrowDownRight className="h-3 w-3" />}
                      {stats.readinessDelta >= 0 ? "+" : ""}{stats.readinessDelta}%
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
            <CardTitle className="text-sm font-medium">Total Gaps Identified</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : statsError ? (
              <div className="text-2xl font-bold text-muted-foreground">—</div>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.totalGapsIdentified ?? "—"}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across {stats?.totalAssessments ?? "—"} active organizations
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
                <p className="text-xs text-muted-foreground mt-1 text-blue-500 font-medium">
                  Heritage reports parsed (AI)
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-gradient-to-br from-destructive/10 via-background to-background">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Findings</CardTitle>
            <Target className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : statsError ? (
              <div className="text-2xl font-bold text-muted-foreground">—</div>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.criticalFindingsCount ?? "—"}</div>
                {stats?.criticalFindingsDelta != null && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <span className={`flex items-center font-medium ${stats.criticalFindingsDelta > 0 ? "text-destructive" : "text-green-500"}`}>
                      {stats.criticalFindingsDelta > 0
                        ? <TrendingUp className="h-3 w-3" />
                        : <ArrowDownRight className="h-3 w-3" />}
                      {stats.criticalFindingsDelta > 0 ? "+" : ""}{stats.criticalFindingsDelta}
                    </span>{" "}
                    requires immediate attention
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Gap Trends Heatmap */}
        <Card className="col-span-4 border-none shadow-sm h-full">
          <CardHeader>
            <CardTitle>Systemic Security Gaps</CardTitle>
            <CardDescription>
              Most common control failures identified by Oversight AI across all customers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trendsLoading ? (
                Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
              ) : trendsError ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <AlertTriangle className="h-8 w-8 mb-2 text-amber-500" />
                  <p className="text-sm">Failed to load gap trends. Please refresh.</p>
                </div>
              ) : !gapTrends?.length ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <p className="text-sm">No systemic gaps detected across active tenants.</p>
                </div>
              ) : (
                gapTrends?.map((trend: any) => (
                  <div key={trend.controlId} className="flex items-center justify-between p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">{trend.controlId}</span>
                        <span className="text-sm font-medium line-clamp-1">{trend.sampleReasoning}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <Progress value={(trend.occurrenceCount / stats?.totalAssessments) * 100} className="h-1.5 w-32" />
                        <span className="text-xs text-muted-foreground">Affected: {trend.occurrenceCount} tenants</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="ml-4 border-amber-500/20 bg-amber-500/10 text-amber-600">
                      High Priority
                    </Badge>
                  </div>
                ))
              )}
            </div>
            <Button variant="ghost" className="w-full mt-6 text-primary hover:text-primary/80">
              View All Gap Trends <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Tenant Readiness Leaderboard */}
        <Card className="col-span-3 border-none shadow-sm h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Tenant Readiness
            </CardTitle>
            <CardDescription>
              Benchmarking individual customer progress.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Organization</TableHead>
                  <TableHead className="text-right">Readiness</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {benchmarksLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : benchmarksError ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-6 text-muted-foreground">
                      <div className="flex flex-col items-center gap-1">
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                        <span className="text-sm">Failed to load tenant data</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : !benchmarks?.length ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-6 text-muted-foreground text-sm">
                      No tenant data available
                    </TableCell>
                  </TableRow>
                ) : (
                  benchmarks?.map((tenant: any) => (
                    <TableRow key={tenant.orgId} className="group cursor-pointer">
                      <TableCell>
                        <div className="font-medium">{tenant.orgName}</div>
                        <div className="text-xs text-muted-foreground font-mono">{tenant.framework}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2 text-sm font-bold">
                          {tenant.readinessScore}%
                          <div className={`h-2 w-2 rounded-full ${
                            tenant.readinessScore > 80 ? 'bg-green-500' : 
                            tenant.readinessScore > 50 ? 'bg-amber-500' : 'bg-destructive'
                          }`} />
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          Parsed {format(new Date(tenant.lastAnalysis), "MMM d")}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <Button variant="ghost" className="w-full mt-6 text-primary hover:text-primary/80">
              Go to Organizations <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* AI Platform Suggestion — derived from top gap trend */}
      {!trendsLoading && !trendsError && gapTrends?.length > 0 && (() => {
        const topGap = gapTrends[0];
        return (
          <Card className="border-none bg-primary/5 shadow-inner">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="mt-1 p-2 bg-primary/10 rounded-full">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-primary">AI Strategy Suggestion</h4>
                  <p className="text-sm text-muted-foreground">
                    Systemic gap detected in{" "}
                    <span className="font-bold text-foreground font-mono">{topGap.controlId}</span>
                    {" "}— affecting {topGap.occurrenceCount} tenant{topGap.occurrenceCount !== 1 ? "s" : ""}.{" "}
                    {topGap.sampleReasoning
                      ? `${topGap.sampleReasoning} `
                      : ""}
                    Consider triggering a platform-wide remediation template update for this control.
                  </p>
                  <div className="pt-2 flex gap-2">
                    <Button size="sm" variant="outline" className="text-xs h-8">Dismiss</Button>
                    <Button size="sm" className="text-xs h-8">Generate Platform Template</Button>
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
