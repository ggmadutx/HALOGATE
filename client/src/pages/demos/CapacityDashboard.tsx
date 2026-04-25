import { useState, useEffect } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  Zap,
  Clock,
  Shield,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Server,
  Database,
  Network,
  Lock,
  Gauge,
  Target,
  Timer,
  BarChart3,
  CircleDot,
  ArrowLeft,
  Calendar,
} from "lucide-react";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

interface ThroughputMetrics {
  currentRps: number;
  peakRps: number;
  avgRps: number;
  totalRequests24h: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  errorRate: number;
  successRate: number;
  timestamp: string;
  trend: { time: string; rps: number; latency: number }[];
}

interface ConnectorCircuitBreaker {
  id: string;
  name: string;
  category: string;
  state: "closed" | "open" | "half-open";
  failureCount: number;
  successCount: number;
  lastFailure: string | null;
  lastSuccess: string | null;
  isAvailable: boolean;
}

interface TenantIsolation {
  totalTenants: number;
  activeTenants: number;
  isolationVerified: boolean;
  lastVerification: string;
  checks: {
    name: string;
    status: "passed" | "failed" | "warning";
    description: string;
  }[];
  resourceUtilization: {
    tenantId: string;
    cpuPercent: number;
    memoryPercent: number;
    storageGB: number;
    requestsPerMin: number;
  }[];
}

interface SlaCompliance {
  uptimeTarget: number;
  currentUptime: number;
  uptimeLast24h: number;
  uptimeLast7d: number;
  uptimeLast30d: number;
  mttrMinutes: number;
  mtbfHours: number;
  incidentCount24h: number;
  incidentCount7d: number;
  slaBreaches30d: number;
  responseTimeSlaMetPercent: number;
  lastIncident: string | null;
  status: "compliant" | "at_risk" | "breached";
}

interface LoadTestResult {
  id: string;
  name: string;
  executedAt: string;
  duration: string;
  virtualUsers: number;
  totalRequests: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  errorRate: number;
  throughput: number;
  status: "passed" | "failed";
}

function CircuitBreakerGrid({ breakers }: { breakers: ConnectorCircuitBreaker[] }) {
  const categories = [...new Set(breakers.map((b) => b.category))];

  const getStateColor = (state: string) => {
    switch (state) {
      case "closed":
        return "bg-emerald-500";
      case "open":
        return "bg-red-500";
      case "half-open":
        return "bg-amber-500";
      default:
        return "bg-zinc-500";
    }
  };

  const getStateBadge = (state: string) => {
    switch (state) {
      case "closed":
        return (
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
          >
            Closed
          </Badge>
        );
      case "open":
        return (
          <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30">
            Open
          </Badge>
        );
      case "half-open":
        return (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/30">
            Half-Open
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const closedCount = breakers.filter((b) => b.state === "closed").length;
  const openCount = breakers.filter((b) => b.state === "open").length;
  const halfOpenCount = breakers.filter((b) => b.state === "half-open").length;

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex flex-wrap items-center gap-4">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <div className="h-3 w-3 rounded-full bg-emerald-500" />{" "}
          <span className="text-sm">Closed: {closedCount}</span>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <div className="h-3 w-3 rounded-full bg-red-500" />{" "}
          <span className="text-sm">Open: {openCount}</span>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <div className="h-3 w-3 rounded-full bg-amber-500" />{" "}
          <span className="text-sm">Half-Open: {halfOpenCount}</span>{" "}
        </div>{" "}
      </div>{" "}
      {categories.map((category) => (
        <div key={category} className="space-y-2">
          {" "}
          <h4 className="text-sm font-medium capitalize text-muted-foreground">
            {" "}
            {category.replace(/_/g, " ")}
          </h4>{" "}
          <div className="flex flex-wrap gap-2">
            {" "}
            {breakers
              .filter((b) => b.category === category)
              .map((breaker) => (
                <div
                  key={breaker.id}
                  className="group relative flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"
                  data-testid={`breaker-${breaker.id}`}
                >
                  {" "}
                  <div className={`h-2 w-2 rounded-full ${getStateColor(breaker.state)}`} />{" "}
                  <span>{breaker.name}</span>{" "}
                  <div className="invisible absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 rounded-md border bg-popover p-2 text-xs shadow-md group-hover:visible">
                    {" "}
                    <div className="flex flex-col gap-1 whitespace-nowrap">
                      {" "}
                      {getStateBadge(breaker.state)}
                      <span>Failures: {breaker.failureCount}</span>{" "}
                      <span>Successes: {breaker.successCount}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
          </div>{" "}
        </div>
      ))}
    </div>
  );
}

function TenantIsolationPanel({ isolation }: { isolation: TenantIsolation }) {
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center gap-4">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Users className="h-4 w-4 text-muted-foreground" />{" "}
          <span className="text-sm">
            {" "}
            Active Tenants: <span className="font-semibold">{isolation.activeTenants}</span> /{" "}
            {isolation.totalTenants}
          </span>{" "}
        </div>{" "}
        {isolation.isolationVerified ? (
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
          >
            {" "}
            <CheckCircle className="mr-1 h-3 w-3" /> Isolation Verified
          </Badge>
        ) : (
          <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30">
            {" "}
            <AlertCircle className="mr-1 h-3 w-3" /> Verification Failed
          </Badge>
        )}
      </div>{" "}
      <div className="space-y-3">
        {" "}
        <h4 className="text-sm font-medium">Isolation Checks</h4>{" "}
        <div className="grid gap-2 sm:grid-cols-2">
          {" "}
          {isolation.checks.map((check) => (
            <div
              key={check.name}
              className="flex items-start gap-2 rounded-md border p-3"
              data-testid={`check-${check.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {" "}
              {check.status === "passed" ? (
                <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : check.status === "warning" ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              )}
              <div>
                {" "}
                <p className="text-sm font-medium">{check.name}</p>{" "}
                <p className="text-xs text-muted-foreground">{check.description}</p>{" "}
              </div>{" "}
            </div>
          ))}
        </div>{" "}
      </div>{" "}
      <div className="space-y-3">
        {" "}
        <h4 className="text-sm font-medium">Top Tenants by Resource Usage</h4>{" "}
        <div className="space-y-2">
          {" "}
          {isolation.resourceUtilization.slice(0, 5).map((tenant) => (
            <div key={tenant.tenantId} className="flex items-center gap-4 text-sm">
              {" "}
              <span className="w-24 font-mono text-xs">{tenant.tenantId}</span>{" "}
              <div className="flex-1">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <span className="w-12 text-xs text-muted-foreground">CPU</span>{" "}
                  <Progress value={tenant.cpuPercent} className="h-1.5 flex-1" />{" "}
                  <span className="w-10 text-right text-xs">
                    {tenant.cpuPercent.toFixed(0)}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <span className="text-xs text-muted-foreground">
                {tenant.requestsPerMin} req/min
              </span>{" "}
            </div>
          ))}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

function SlaCompliancePanel({ sla }: { sla: SlaCompliance }) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return (
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
          >
            Compliant
          </Badge>
        );
      case "at_risk":
        return (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/30">
            At Risk
          </Badge>
        );
      case "breached":
        return (
          <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30">
            Breached
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <Target className="h-5 w-5 text-muted-foreground" />{" "}
          <div>
            {" "}
            <p className="text-sm font-medium">SLA Target: {sla.uptimeTarget}%</p>{" "}
            <p className="text-xs text-muted-foreground">Enterprise-grade availability</p>{" "}
          </div>{" "}
        </div>{" "}
        {getStatusBadge(sla.status)}
      </div>{" "}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {" "}
        <div className="rounded-md border p-4 text-center">
          {" "}
          <p className="text-3xl font-bold text-emerald-500">{sla.currentUptime}%</p>{" "}
          <p className="text-xs text-muted-foreground">Current Uptime</p>{" "}
        </div>{" "}
        <div className="rounded-md border p-4 text-center">
          {" "}
          <p className="text-3xl font-bold">{sla.uptimeLast24h}%</p>{" "}
          <p className="text-xs text-muted-foreground">Last 24 Hours</p>{" "}
        </div>{" "}
        <div className="rounded-md border p-4 text-center">
          {" "}
          <p className="text-3xl font-bold">{sla.uptimeLast7d}%</p>{" "}
          <p className="text-xs text-muted-foreground">Last 7 Days</p>{" "}
        </div>{" "}
        <div className="rounded-md border p-4 text-center">
          {" "}
          <p className="text-3xl font-bold">{sla.uptimeLast30d}%</p>{" "}
          <p className="text-xs text-muted-foreground">Last 30 Days</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {" "}
        <div className="flex items-center gap-3 rounded-md border p-3">
          {" "}
          <Timer className="h-8 w-8 text-muted-foreground" />{" "}
          <div>
            {" "}
            <p className="text-lg font-semibold">{sla.mttrMinutes.toFixed(1)} min</p>{" "}
            <p className="text-xs text-muted-foreground">Mean Time to Recovery</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-3 rounded-md border p-3">
          {" "}
          <Clock className="h-8 w-8 text-muted-foreground" />{" "}
          <div>
            {" "}
            <p className="text-lg font-semibold">{sla.mtbfHours.toFixed(0)} hrs</p>{" "}
            <p className="text-xs text-muted-foreground">Mean Time Between Failures</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-3 rounded-md border p-3">
          {" "}
          <AlertCircle className="h-8 w-8 text-muted-foreground" />{" "}
          <div>
            {" "}
            <p className="text-lg font-semibold">{sla.incidentCount7d}</p>{" "}
            <p className="text-xs text-muted-foreground">Incidents (7 days)</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-3 rounded-md border p-3">
          {" "}
          <Gauge className="h-8 w-8 text-muted-foreground" />{" "}
          <div>
            {" "}
            <p className="text-lg font-semibold">
              {sla.responseTimeSlaMetPercent.toFixed(1)}%
            </p>{" "}
            <p className="text-xs text-muted-foreground">Response Time SLA Met</p>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

function LoadTestResultsPanel({ results }: { results: LoadTestResult[] }) {
  return (
    <div className="space-y-4">
      {" "}
      {results.map((result) => (
        <div
          key={result.id}
          className="flex flex-col gap-4 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between"
          data-testid={`load-test-${result.id}`}
        >
          {" "}
          <div className="space-y-1">
            {" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <h4 className="font-medium">{result.name}</h4>{" "}
              {result.status === "passed" ? (
                <Badge
                  variant="outline"
                  className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                >
                  Passed
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30">
                  Failed
                </Badge>
              )}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {new Date(result.executedAt).toLocaleDateString()} | Duration: {result.duration} |{" "}
              {result.virtualUsers.toLocaleString()} VUs
            </p>{" "}
          </div>{" "}
          <div className="flex flex-wrap gap-4 text-sm">
            {" "}
            <div className="text-center">
              {" "}
              <p className="font-semibold">{result.throughput.toLocaleString()}</p>{" "}
              <p className="text-xs text-muted-foreground">RPS</p>{" "}
            </div>{" "}
            <div className="text-center">
              {" "}
              <p className="font-semibold">{result.avgResponseTime}ms</p>{" "}
              <p className="text-xs text-muted-foreground">Avg RT</p>{" "}
            </div>{" "}
            <div className="text-center">
              {" "}
              <p className="font-semibold">{result.p95ResponseTime}ms</p>{" "}
              <p className="text-xs text-muted-foreground">P95</p>{" "}
            </div>{" "}
            <div className="text-center">
              {" "}
              <p
                className={`font-semibold ${result.errorRate > 0.1 ? "text-amber-500" : "text-emerald-500"}`}
              >
                {" "}
                {result.errorRate.toFixed(2)}%
              </p>{" "}
              <p className="text-xs text-muted-foreground">Error Rate</p>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      ))}
    </div>
  );
}

export default function CapacityDashboard() {
  const [refreshKey, setRefreshKey] = useState(0);

  const {
    data: metrics,
    isLoading: metricsLoading,
    isError: metricsError,
  } = useQuery<ThroughputMetrics>({
    queryKey: ["/api/capacity/metrics", refreshKey],
    refetchInterval: 30000,
  });

  const {
    data: breakers,
    isLoading: breakersLoading,
    isError: breakersError,
  } = useQuery<ConnectorCircuitBreaker[]>({
    queryKey: ["/api/capacity/circuit-breakers", refreshKey],
    refetchInterval: 30000,
  });

  const {
    data: isolation,
    isLoading: isolationLoading,
    isError: isolationError,
  } = useQuery<TenantIsolation>({
    queryKey: ["/api/capacity/tenant-isolation", refreshKey],
    refetchInterval: 60000,
  });

  const {
    data: sla,
    isLoading: slaLoading,
    isError: slaError,
  } = useQuery<SlaCompliance>({
    queryKey: ["/api/capacity/sla-compliance", refreshKey],
    refetchInterval: 60000,
  });

  const {
    data: loadTests,
    isLoading: loadTestsLoading,
    isError: loadTestsError,
  } = useQuery<LoadTestResult[]>({
    queryKey: ["/api/capacity/load-tests", refreshKey],
  });

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  const chartData = metrics?.trend.map((t) => ({
    time: new Date(t.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    rps: t.rps,
    latency: t.latency,
  }));

  const openBreakers = breakers?.filter((b) => b.state === "open").length || 0;
  const halfOpenBreakers = breakers?.filter((b) => b.state === "half-open").length || 0;

  return (
    <div className="flex-1 space-y-6">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mb-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-back-to-demos"
            asChild
            aria-label="Go back"
          >
            <Link href="/demos">
              {" "}
              <ArrowLeft className="h-5 w-5" />{" "}
            </Link>
          </Button>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              Capacity Dashboard
            </h1>{" "}
            <p className="text-muted-foreground">Enterprise resilience metrics</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Button onClick={handleRefresh} variant="outline" size="sm" data-testid="button-refresh">
            {" "}
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>{" "}
          <Button size="sm" data-testid="button-schedule-demo" asChild>
            <Link href="/request-demo">
              {" "}
              <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
            </Link>
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        {metricsLoading ? (
          <>
            {" "}
            <Skeleton className="h-28" /> <Skeleton className="h-28" />{" "}
            <Skeleton className="h-28" /> <Skeleton className="h-28" />{" "}
          </>
        ) : metrics ? (
          <StatGrid columns={4} className="w-full">
            {" "}
            <RoundedStatCard
              label="Current RPS"
              value={metrics.currentRps.toLocaleString()}
              subtitle={`Peak: ${metrics.peakRps.toLocaleString()} | Avg: ${metrics.avgRps.toLocaleString()}`}
              icon={Zap}
              color="text-amber-500"
              bgColor="bg-amber-500/10"
              testId="metric-current-rps"
            />{" "}
            <RoundedStatCard
              label="P95 Latency"
              value={`${metrics.p95LatencyMs}ms`}
              subtitle={`P50: ${metrics.p50LatencyMs}ms | P99: ${metrics.p99LatencyMs}ms`}
              icon={Clock}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
              testId="metric-p95-latency"
            />{" "}
            <RoundedStatCard
              label="Success Rate"
              value={`${metrics.successRate.toFixed(2)}%`}
              subtitle={`Error Rate: ${metrics.errorRate.toFixed(2)}%`}
              icon={CheckCircle}
              color="text-emerald-500"
              bgColor="bg-emerald-500/10"
              testId="metric-success-rate"
            />{" "}
            <RoundedStatCard
              label="Circuit Breakers"
              value={`${openBreakers + halfOpenBreakers} Issues`}
              subtitle={`${breakers?.length || 0} total connectors monitored`}
              icon={Shield}
              color={openBreakers > 0 ? "text-red-500" : "text-emerald-500"}
              bgColor={openBreakers > 0 ? "bg-red-500/10" : "bg-emerald-500/10"}
              testId="metric-circuit-breakers"
            />{" "}
          </StatGrid>
        ) : null}
      </div>{" "}
      <div className="grid gap-6 lg:grid-cols-2">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <TrendingUp className="h-5 w-5" /> Throughput (24h)
            </CardTitle>{" "}
            <CardDescription>Requests per second over the last 24 hours</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {metricsLoading ? (
              <Skeleton className="h-64" />
            ) : chartData ? (
              <ResponsiveContainer width="100%" height={256}>
                {" "}
                <AreaChart data={chartData}>
                  {" "}
                  <defs>
                    {" "}
                    <linearGradient id="rpsGradient" x1="0" y1="0" x2="0" y2="1">
                      {" "}
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />{" "}
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />{" "}
                    </linearGradient>{" "}
                  </defs>{" "}
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />{" "}
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />{" "}
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />{" "}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />{" "}
                  <Area
                    type="monotone"
                    dataKey="rps"
                    stroke="hsl(var(--primary))"
                    fill="url(#rpsGradient)"
                    strokeWidth={2}
                  />{" "}
                </AreaChart>{" "}
              </ResponsiveContainer>
            ) : null}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Activity className="h-5 w-5" /> Latency (24h)
            </CardTitle>{" "}
            <CardDescription>Response time trends over the last 24 hours</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {metricsLoading ? (
              <Skeleton className="h-64" />
            ) : chartData ? (
              <ResponsiveContainer width="100%" height={256}>
                {" "}
                <LineChart data={chartData}>
                  {" "}
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />{" "}
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />{" "}
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} unit="ms" />{" "}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />{" "}
                  <Line
                    type="monotone"
                    dataKey="latency"
                    stroke="hsl(166, 100%, 70%)"
                    strokeWidth={2}
                    dot={false}
                  />{" "}
                </LineChart>{" "}
              </ResponsiveContainer>
            ) : null}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="circuit-breakers" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="circuit-breakers" data-testid="tab-circuit-breakers">
            {" "}
            <CircleDot className="mr-2 h-4 w-4" /> Circuit Breakers
          </TabsTrigger>{" "}
          <TabsTrigger value="tenant-isolation" data-testid="tab-tenant-isolation">
            {" "}
            <Lock className="mr-2 h-4 w-4" /> Tenant Isolation
          </TabsTrigger>{" "}
          <TabsTrigger value="sla-compliance" data-testid="tab-sla-compliance">
            {" "}
            <Target className="mr-2 h-4 w-4" /> SLA Compliance
          </TabsTrigger>{" "}
          <TabsTrigger value="load-tests" data-testid="tab-load-tests">
            {" "}
            <BarChart3 className="mr-2 h-4 w-4" /> Load Tests
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="circuit-breakers">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Circuit Breaker Status</CardTitle>{" "}
              <CardDescription>Real-time status of all 54 integration</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {breakersLoading ? (
                <Skeleton className="h-64" />
              ) : breakers ? (
                <CircuitBreakerGrid breakers={breakers} />
              ) : null}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="tenant-isolation">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Multi-Tenant Isolation</CardTitle>{" "}
              <CardDescription>Verification of tenant boundary enforcement</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isolationLoading ? (
                <Skeleton className="h-64" />
              ) : isolation ? (
                <TenantIsolationPanel isolation={isolation} />
              ) : null}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="sla-compliance">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>SLA Compliance</CardTitle>{" "}
              <CardDescription>Service Level Agreement metrics</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {slaLoading ? (
                <Skeleton className="h-64" />
              ) : sla ? (
                <SlaCompliancePanel sla={sla} />
              ) : null}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="load-tests">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Load Test Results</CardTitle>{" "}
              <CardDescription>Historical evidence of capacity testing</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {loadTestsLoading ? (
                <Skeleton className="h-64" />
              ) : loadTests ? (
                <LoadTestResultsPanel results={loadTests} />
              ) : null}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
