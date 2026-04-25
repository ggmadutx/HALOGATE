/**
 * Halogate Admin Operations Command Center
 *
 * Professional blue/slate themed dashboard for internal Halogate staff
 * Provides real-time monitoring of:
 * - Platform health and performance
 * - Customer success metrics
 * - Partner/reseller performance
 * - System operations
 * - Critical alerts
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import IntegrationHealthDashboard from "@/components/platform/IntegrationHealthDashboard";
import UnifiedActivityFeed from "@/components/platform/UnifiedActivityFeed";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  DollarSign,
  Server,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  Clock,
  ShieldCheck,
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  BarChart3,
  RefreshCw,
  Layers,
  RotateCw,
  FileCheck,
  FileX,
  FileSearch,
  Flame,
  Rocket,
  ClipboardCheck,
  ScrollText,
  MessageSquareWarning,
  HardDrive,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useOperationsOverview,
  usePlatformHealth,
  useCriticalAlerts,
  useFrameworks,
  useReseedFramework,
  type CriticalAlert,
  type FrameworkSummary,
} from "@/hooks/useAdminOperations";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";

// ============================================================================
// Utility Components
// ============================================================================

function StatusBadge({ status }: { status: "healthy" | "degraded" | "critical" }) {
  const config = {
    healthy: {
      label: "Healthy",
      className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: CheckCircle2,
    },
    degraded: {
      label: "Degraded",
      className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
      icon: AlertCircle,
    },
    critical: {
      label: "Critical",
      className: "bg-red-500/10 text-red-600 border-red-500/30",
      icon: AlertTriangle,
    },
  };

  const { label, className, icon: Icon } = config[status];

  return (
    <Badge variant="outline" className={cn("gap-1", className)}>
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

function MetricCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
  iconColor,
  iconBg,
  loading = false,
}: {
  title: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  loading?: boolean;
}) {
  return (
    <Card className="border-slate-200/60">
      {" "}
      <CardContent className="p-6">
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <div className="flex-1">
            {" "}
            <p className="text-sm font-medium text-muted-foreground">{title}</p>{" "}
            {loading ? (
              <Skeleton className="h-8 w-24 mt-2" />
            ) : (
              <p className="text-2xl font-bold mt-2">{value}</p>
            )}
            {change && trend && !loading && (
              <div className="flex items-center gap-1 mt-2">
                {" "}
                {trend === "up" && <TrendingUp className="h-3 w-3 text-emerald-600" />}
                {trend === "down" && <TrendingDown className="h-3 w-3 text-red-600" />}
                <span
                  className={cn(
                    "text-xs font-medium",
                    trend === "up" && "text-emerald-600",
                    trend === "down" && "text-red-600",
                    trend === "neutral" && "text-muted-foreground",
                  )}
                >
                  {" "}
                  {change}
                </span>{" "}
              </div>
            )}
          </div>{" "}
          <div className={cn("p-3 rounded-lg", iconBg)}>
            {" "}
            <Icon className={cn("h-5 w-5", iconColor)} />{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function AlertItem({ alert }: { alert: CriticalAlert }) {
  const getSeverityConfig = (severity: CriticalAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return {
          className: "border-red-500/20 bg-red-500/5",
          badgeClassName: "bg-red-500/10 text-red-600 border-red-500/30",
          icon: AlertTriangle,
        };
      case "warning":
        return {
          className: "border-amber-500/20 bg-amber-500/5",
          badgeClassName: "bg-amber-500/10 text-amber-600 border-amber-500/30",
          icon: AlertCircle,
        };
      default:
        return {
          className: "border-blue-500/20 bg-blue-500/5",
          badgeClassName: "bg-blue-500/10 text-blue-600 border-blue-500/30",
          icon: AlertCircle,
        };
    }
  };

  const config = getSeverityConfig(alert.severity);
  const Icon = config.icon;

  return (
    <div className={cn("p-3 rounded-md border", config.className)}>
      {" "}
      <div className="flex items-start gap-3">
        {" "}
        <Icon className="h-4 w-4 mt-0.5 shrink-0" />{" "}
        <div className="flex-1 min-w-0">
          {" "}
          <div className="flex items-center gap-2 mb-1">
            {" "}
            <p className="font-medium text-sm">{alert.title}</p>{" "}
            <Badge variant="outline" className={config.badgeClassName}>
              {" "}
              {alert.severity}
            </Badge>{" "}
          </div>{" "}
          <p className="text-xs text-muted-foreground">{alert.description}</p>{" "}
          <p className="text-xs text-muted-foreground mt-1">
            {" "}
            {alert.category} • {new Date(alert.triggeredAt).toLocaleString()}
          </p>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

function FrameworkStatusBadge({ status }: { status: FrameworkSummary["status"] }) {
  const config = {
    gap_analysis: {
      label: "Gap Analysis",
      className: "bg-blue-500/10 text-blue-600 border-blue-500/30",
      icon: FileSearch,
    },
    implementation: {
      label: "In Progress",
      className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
      icon: FileX,
    },
    certified: {
      label: "Certified",
      className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: FileCheck,
    },
  };

  const { label, className, icon: Icon } = config[status];

  return (
    <Badge variant="outline" className={cn("gap-1", className)}>
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

function FrameworkCard({
  framework,
  onReseed,
  isReseeding,
}: {
  framework: FrameworkSummary;
  onReseed: (id: string) => void;
  isReseeding: boolean;
}) {
  return (
    <Card className="border-slate-200/60" data-testid={`card-framework-${framework.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-start justify-between gap-3">
          {" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {" "}
              <p className="font-semibold">{framework.name}</p>{" "}
              <Badge variant="outline" className="text-[10px]">
                {" "}
                v{framework.version}
              </Badge>{" "}
              <FrameworkStatusBadge status={framework.status} />{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
              {" "}
              {framework.description}
            </p>{" "}
            <div className="grid grid-cols-3 gap-2 text-center">
              {" "}
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-800">
                {" "}
                <p className="text-lg font-bold">{framework.controlCount}</p>{" "}
                <p className="text-[10px] text-muted-foreground">Controls</p>{" "}
              </div>{" "}
              <div className="p-2 rounded bg-emerald-50 dark:bg-emerald-900/20">
                {" "}
                <p className="text-lg font-bold text-emerald-600">
                  {framework.implementedCount}
                </p>{" "}
                <p className="text-[10px] text-muted-foreground">Implemented</p>{" "}
              </div>{" "}
              <div className="p-2 rounded bg-amber-50 dark:bg-amber-900/20">
                {" "}
                <p className="text-lg font-bold text-amber-600">{framework.inProgressCount}</p>{" "}
                <p className="text-[10px] text-muted-foreground">In Progress</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="mt-3">
              {" "}
              <div className="flex items-center justify-between text-xs mb-1">
                {" "}
                <span className="text-muted-foreground">Compliance</span>{" "}
                <span className="font-medium">{framework.compliancePercentage}%</span>{" "}
              </div>{" "}
              <Progress value={framework.compliancePercentage} className="h-1.5" />{" "}
            </div>{" "}
          </div>{" "}
          <Button
            variant="outline"
            size="icon"
            onClick={() => onReseed(framework.id)}
            disabled={isReseeding}
            data-testid={`button-reseed-${framework.id}`}
          >
            {" "}
            <RotateCw className={cn("h-4 w-4", isReseeding && "animate-spin")} />{" "}
          </Button>{" "}
        </div>{" "}
        <div className="mt-3 pt-3 border-t text-[10px] text-muted-foreground flex items-center justify-between flex-wrap gap-1">
          {" "}
          <span>Seeded: {new Date(framework.seededAt).toLocaleDateString()}</span>{" "}
          <span>Updated: {new Date(framework.lastUpdated).toLocaleDateString()}</span>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function OperationsCommandCenter() {
  const { data: overview, isLoading, isError, refetch, isRefetching } = useOperationsOverview();
  const { data: health } = usePlatformHealth();
  const { data: frameworksData, isLoading: isLoadingFrameworks } = useFrameworks();
  const reseedMutation = useReseedFramework();
  const { toast } = useToast();

  const warmCacheMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/quick-actions/execute", {
        actionType: "warm_cache",
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cache Warmed",
        description: "Cache warmed successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Cache Warm Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const { data: summaryData, isLoading: isSummaryLoading } = useQuery<{
    pendingPartnerApplications: number;
    pendingCommissions: number;
    pendingMdfRequests: number;
    pendingDemoRequests: number;
  }>({
    queryKey: ["/api/admin/quick-actions/summary"],
  });

  const approvalItems = [
    {
      key: "partner-apps",
      label: "Partner Apps",
      count: summaryData?.pendingPartnerApplications ?? 0,
      href: "/halogate-admin/partners",
    },
    {
      key: "commissions",
      label: "Commissions",
      count: summaryData?.pendingCommissions ?? 0,
      href: "/halogate-admin/commissions",
    },
    {
      key: "mdf",
      label: "MDF",
      count: summaryData?.pendingMdfRequests ?? 0,
      href: "/halogate-admin/commissions",
    },
    {
      key: "demos",
      label: "Demos",
      count: summaryData?.pendingDemoRequests ?? 0,
      href: "/halogate-admin/demo-requests",
    },
  ];

  const handleReseed = (frameworkId: string) => {
    reseedMutation.mutate(frameworkId, {
      onSuccess: (data) => {
        toast({
          title: "Reseed Triggered",
          description: data.message,
        });
      },
      onError: (error) => {
        toast({
          title: "Reseed Failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Initialize tour
  const {
    isActive: isTourActive,
    currentStep: tourStep,
    currentStepData: tourStepData,
    totalSteps: tourTotalSteps,
    isCompleted: isTourCompleted,
    startTour,
    nextStep,
    prevStep,
    skipTour,
    endTour,
    restartTour,
  } = useTour({
    tourId: tourConfigs.adminOperations.id,
    steps: tourConfigs.adminOperations.steps,
    autoStart: false,
  });

  const handleRefresh = () => {
    refetch();
  };

  const handleStartTour = () => {
    startTour();
  };

  if (isError) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30">
            {" "}
            <Activity className="h-6 w-6 text-blue-600" />{" "}
          </div>{" "}
          <h1 className="text-2xl font-bold tracking-tight">Operations Command Center</h1>{" "}
        </div>{" "}
        <Card className="border-amber-500/30">
          {" "}
          <CardContent
            className="flex flex-col items-center justify-center py-12 text-muted-foreground"
            data-testid="operations-command-error"
          >
            {" "}
            <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
            <p className="text-sm font-medium">Failed to load operations data</p>{" "}
            <Button variant="outline" size="sm" className="mt-3" onClick={handleRefresh}>
              Retry
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30">
            {" "}
            <Activity className="h-6 w-6 text-blue-600" />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {" "}
              Sovereignty Hub
            </h1>{" "}
            <p className="text-muted-foreground">
              Real-time platform monitoring and customer intelligence
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30">
            {" "}
            <ShieldCheck className="h-3 w-3 mr-1" /> Halogate Staff
          </Badge>{" "}
          {health && <StatusBadge status={health.status} />}
          <Button variant="outline" size="sm" onClick={handleStartTour}>
            {" "}
            Take Tour
          </Button>{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefetching}
            data-tour-step="refresh-button"
          >
            {" "}
            <RefreshCw className={cn("h-4 w-4 mr-2", isRefetching && "animate-spin")} /> Refresh
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {/* Critical Alerts Banner */}
      {overview && overview.alerts.critical > 0 && (
        <Card className="border-red-500/30 bg-red-500/5">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <AlertTriangle className="h-5 w-5 text-red-600" />{" "}
              <div className="flex-1">
                {" "}
                <p className="font-semibold text-red-900">
                  {" "}
                  {overview.alerts.critical} Critical Alert{overview.alerts.critical > 1 ? "s" : ""}{" "}
                  Requiring Immediate Attention
                </p>{" "}
                <p className="text-sm text-red-700">
                  Review and resolve critical issues below
                </p>{" "}
              </div>{" "}
              <Button variant="outline" className="border-red-500/30" asChild>
                <a href="#alerts">View Alerts</a>
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {/* Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <MetricCard
          title="Authorized Institutions"
          value={overview?.customerSuccess.totalOrganizations || 0}
          change={`+${overview?.customerSuccess.newOrganizationsThisMonth || 0} new authorizations`}
          trend="up"
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-500/10"
          loading={isLoading}
        />{" "}
        <MetricCard
          title="Capital Under Management"
          value={
            overview
              ? `$${(overview.customerSuccess.monthlyRecurringRevenue / 1000).toFixed(1)}k`
              : "$0"
          }
          change="Institutional MRR"
          trend="up"
          icon={DollarSign}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-500/10"
          loading={isLoading}
        />{" "}
        <MetricCard
          title="Active Partners"
          value={overview?.partners.activePartners || 0}
          change={`${overview?.partners.totalClientsOnboarded || 0} clients onboarded`}
          trend="neutral"
          icon={Briefcase}
          iconColor="text-purple-600"
          iconBg="bg-purple-500/10"
          loading={isLoading}
        />{" "}
        <MetricCard
          title="Platform Uptime"
          value={overview ? `${overview.health.uptime.toFixed(2)}%` : "0%"}
          change={`${overview?.health.apiResponseTime || 0}ms avg response`}
          trend={overview && overview.health.uptime >= 99.9 ? "up" : "down"}
          icon={Server}
          iconColor="text-slate-600"
          iconBg="bg-slate-500/10"
          loading={isLoading}
        />{" "}
      </div>{" "}
      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {" "}
        {/* Platform Health */}
        <Card data-tour-step="platform-health">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Activity className="h-5 w-5 text-blue-600" /> Platform Health
                </CardTitle>{" "}
                <CardDescription>System performance and reliability</CardDescription>{" "}
              </div>{" "}
              {overview && <StatusBadge status={overview.health.status} />}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {isLoading ? (
              <>
                {" "}
                <Skeleton className="h-16 w-full" /> <Skeleton className="h-16 w-full" />{" "}
                <Skeleton className="h-16 w-full" />{" "}
              </>
            ) : (
              overview && (
                <>
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">API Response Time</span>{" "}
                      <span className="font-medium">{overview.health.apiResponseTime}ms</span>{" "}
                    </div>{" "}
                    <Progress
                      value={(200 - overview.health.apiResponseTime) / 2}
                      className="h-2"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Error Rate</span>{" "}
                      <span className="font-medium">
                        {overview.health.errorRate.toFixed(2)}%
                      </span>{" "}
                    </div>{" "}
                    <Progress value={100 - overview.health.errorRate * 10} className="h-2" />{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-xs text-muted-foreground">Active Connections</p>{" "}
                      <p className="text-xl font-bold mt-1">
                        {" "}
                        {overview.health.activeConnections}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-xs text-muted-foreground">DB Query Time</p>{" "}
                      <p className="text-xl font-bold mt-1">
                        {" "}
                        {overview.health.databasePerformance.queryTime}ms
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  {overview.health.databasePerformance.slowQueries > 0 && (
                    <div className="flex items-center gap-2 p-2 rounded bg-amber-500/10 border border-amber-500/20">
                      {" "}
                      <Clock className="h-4 w-4 text-amber-600" />{" "}
                      <span className="text-sm text-amber-900">
                        {" "}
                        {overview.health.databasePerformance.slowQueries} slow queries detected
                      </span>{" "}
                    </div>
                  )}
                </>
              )
            )}
          </CardContent>{" "}
        </Card>{" "}
        {/* Customer Success */}
        <Card data-tour-step="customer-success">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <TrendingUp className="h-5 w-5 text-emerald-600" /> Institutional Readiness
                </CardTitle>{" "}
                <CardDescription>Organization health and maturity metrics</CardDescription>{" "}
              </div>{" "}
              <Button variant="outline" size="sm" asChild>
                <Link href="/halogate-admin/customer-health">
                  {" "}
                  View All
                  <ArrowUpRight className="h-3 w-3 ml-1" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {isLoading ? (
              <>
                {" "}
                <Skeleton className="h-16 w-full" /> <Skeleton className="h-16 w-full" />{" "}
              </>
            ) : (
              overview && (
                <>
                  {" "}
                  <div className="grid grid-cols-3 gap-4">
                    {" "}
                    <div className="text-center p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                      {" "}
                      <p className="text-2xl font-bold text-blue-600">
                        {" "}
                        {overview.customerSuccess.activeOrganizations}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground mt-1">Active</p>{" "}
                    </div>{" "}
                    <div className="text-center p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                      {" "}
                      <p className="text-2xl font-bold text-emerald-600">
                        {" "}
                        {overview.customerSuccess.newOrganizationsThisMonth}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground mt-1">New (MTD)</p>{" "}
                    </div>{" "}
                    <div className="text-center p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                      {" "}
                      <p className="text-2xl font-bold text-red-600">
                        {" "}
                        {overview.customerSuccess.atRiskOrganizations}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground mt-1">At Risk</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Average Health Score</span>{" "}
                      <span className="font-semibold text-lg">
                        {" "}
                        {overview.customerSuccess.averageHealthScore}/100
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={overview.customerSuccess.averageHealthScore}
                      className="h-2"
                    />{" "}
                  </div>{" "}
                  <div className="pt-2">
                    {" "}
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      {" "}
                      Tier Distribution
                    </p>{" "}
                    <div className="space-y-1">
                      {" "}
                      {Object.entries(overview.customerSuccess.tierDistribution)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 5)
                        .map(([tier, count]) => (
                          <div key={tier} className="flex items-center justify-between text-xs">
                            {" "}
                            <span className="capitalize text-muted-foreground">
                              {" "}
                              {tier.replace(/_/g, " ")}
                            </span>{" "}
                            <span className="font-medium">{count}</span>{" "}
                          </div>
                        ))}
                    </div>{" "}
                  </div>{" "}
                </>
              )
            )}
          </CardContent>{" "}
        </Card>{" "}
        {/* Partner Performance */}
        <Card data-tour-step="partner-performance">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Briefcase className="h-5 w-5 text-purple-600" /> Partner Performance
                </CardTitle>{" "}
                <CardDescription>Reseller and partner analytics</CardDescription>{" "}
              </div>{" "}
              <Button variant="outline" size="sm" asChild>
                <Link href="/halogate-admin/partners">
                  {" "}
                  Manage
                  <ArrowUpRight className="h-3 w-3 ml-1" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {isLoading ? (
              <>
                {" "}
                <Skeleton className="h-16 w-full" /> <Skeleton className="h-16 w-full" />{" "}
              </>
            ) : (
              overview && (
                <>
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/10">
                      {" "}
                      <p className="text-sm text-muted-foreground">Total Partners</p>{" "}
                      <p className="text-2xl font-bold text-purple-600 mt-1">
                        {" "}
                        {overview.partners.totalPartners}
                      </p>{" "}
                      <p className="text-xs text-purple-700 mt-1">
                        {" "}
                        {overview.partners.activePartners} active
                      </p>{" "}
                    </div>{" "}
                    <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                      {" "}
                      <p className="text-sm text-muted-foreground">Commissions</p>{" "}
                      <p className="text-2xl font-bold text-emerald-600 mt-1">
                        {" "}
                        ${(overview.partners.monthlyCommissions / 1000).toFixed(1)}k
                      </p>{" "}
                      <p className="text-xs text-emerald-700 mt-1">This month</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium mb-3">Top Performers</p>{" "}
                    <div className="space-y-2">
                      {" "}
                      {overview.partners.topPerformers.slice(0, 3).map((partner, idx) => (
                        <div
                          key={partner.partnerId}
                          className="flex items-center justify-between p-2 rounded-md bg-slate-50"
                        >
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-500/10 text-xs font-bold text-purple-600">
                              {" "}
                              {idx + 1}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="text-sm font-medium">{partner.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {partner.clientsOnboarded} clients
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="text-right">
                            {" "}
                            <p className="text-sm font-semibold">
                              {" "}
                              ${(partner.revenue / 1000).toFixed(1)}k
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              Score: {partner.performanceScore.toFixed(0)}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </div>{" "}
                </>
              )
            )}
          </CardContent>{" "}
        </Card>{" "}
        {/* System Operations */}
        <Card data-tour-step="system-operations">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Database className="h-5 w-5 text-slate-600" /> System Operations
            </CardTitle>{" "}
            <CardDescription>API usage and infrastructure</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {isLoading ? (
              <>
                {" "}
                <Skeleton className="h-16 w-full" /> <Skeleton className="h-16 w-full" />{" "}
              </>
            ) : (
              overview && (
                <>
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-xs text-muted-foreground">API Calls Today</p>{" "}
                      <p className="text-2xl font-bold mt-1">
                        {" "}
                        {overview.system.apiCallsToday.toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-xs text-muted-foreground">API Calls (MTD)</p>{" "}
                      <p className="text-2xl font-bold mt-1">
                        {" "}
                        {overview.system.apiCallsThisMonth.toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Storage Used</span>{" "}
                      <span className="font-medium">
                        {" "}
                        {overview.system.storageUsed.toFixed(1)} / {overview.system.storageLimit} GB
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={(overview.system.storageUsed / overview.system.storageLimit) * 100}
                      className="h-2"
                    />{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {" "}
                    <div className="p-2 rounded bg-slate-50">
                      {" "}
                      <p className="text-xs text-muted-foreground">Active Jobs</p>{" "}
                      <p className="text-lg font-bold mt-1">{overview.system.activeJobs}</p>{" "}
                    </div>{" "}
                    <div className="p-2 rounded bg-slate-50">
                      {" "}
                      <p className="text-xs text-muted-foreground">Failed Today</p>{" "}
                      <p className="text-lg font-bold mt-1 text-red-600">
                        {" "}
                        {overview.system.failedJobsToday}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  {overview.system.topApiEndpoints.length > 0 && (
                    <div className="pt-2">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        {" "}
                        Top Endpoints (Today)
                      </p>{" "}
                      <div className="space-y-1">
                        {" "}
                        {overview.system.topApiEndpoints.slice(0, 3).map((endpoint) => (
                          <div
                            key={endpoint.endpoint}
                            className="flex items-center justify-between text-xs"
                          >
                            {" "}
                            <span className="font-mono text-muted-foreground truncate">
                              {" "}
                              {endpoint.endpoint}
                            </span>{" "}
                            <span className="font-medium ml-2">{endpoint.calls}</span>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </div>
                  )}
                </>
              )
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Framework Management */}
      <Card data-tour-step="framework-management">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Layers className="h-5 w-5 text-indigo-600" /> Blueprint Orchestration
              </CardTitle>{" "}
              <CardDescription>
                Strategic blueprints, safeguards, and verification status
              </CardDescription>{" "}
            </div>{" "}
            {frameworksData && (
              <div className="flex items-center gap-2">
                {" "}
                <Badge
                  variant="outline"
                  className="bg-indigo-500/10 text-indigo-600 border-indigo-500/30"
                >
                  {" "}
                  {frameworksData.frameworks.length} Frameworks
                </Badge>{" "}
                <Badge
                  variant="outline"
                  className="bg-slate-500/10 text-slate-600 border-slate-500/30"
                >
                  {" "}
                  {frameworksData.frameworks.reduce((sum, f) => sum + f.controlCount, 0)} Controls
                </Badge>{" "}
              </div>
            )}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingFrameworks ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              <Skeleton className="h-48 w-full" /> <Skeleton className="h-48 w-full" />{" "}
              <Skeleton className="h-48 w-full" /> <Skeleton className="h-48 w-full" />{" "}
              <Skeleton className="h-48 w-full" /> <Skeleton className="h-48 w-full" />{" "}
            </div>
          ) : frameworksData && frameworksData.frameworks.length > 0 ? (
            <div
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
              data-testid="table-controls-all"
            >
              {" "}
              {frameworksData.frameworks.map((framework) => (
                <FrameworkCard
                  key={framework.id}
                  framework={framework}
                  onReseed={handleReseed}
                  isReseeding={reseedMutation.isPending}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              {" "}
              <Layers className="h-12 w-12 mx-auto mb-3 text-slate-400" />{" "}
              <p className="font-medium text-slate-900">No Frameworks Seeded</p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                {" "}
                Seed compliance frameworks to get started
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Critical Alerts */}
      <Card id="alerts" data-tour-step="critical-alerts">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Zap className="h-5 w-5 text-amber-600" /> Active Threats & Exceptions
              </CardTitle>{" "}
              <CardDescription>
                High-risk events requiring immediate resolution
              </CardDescription>{" "}
            </div>{" "}
            {overview && (
              <div className="flex items-center gap-2">
                {" "}
                <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30">
                  {" "}
                  {overview.alerts.critical} Critical
                </Badge>{" "}
                <Badge
                  variant="outline"
                  className="bg-amber-500/10 text-amber-600 border-amber-500/30"
                >
                  {" "}
                  {overview.alerts.warning} Warning
                </Badge>{" "}
              </div>
            )}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              <Skeleton className="h-20 w-full" /> <Skeleton className="h-20 w-full" />{" "}
              <Skeleton className="h-20 w-full" />{" "}
            </div>
          ) : overview && overview.alerts.items.length > 0 ? (
            <div className="space-y-3">
              {" "}
              {overview.alerts.items.map((alert) => (
                <AlertItem key={alert.id} alert={alert} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              {" "}
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500" />{" "}
              <p className="font-medium text-slate-900">All systems operational</p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                No alerts requiring attention
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Quick Operations & Pending Approvals */}
      <div className="grid gap-6 lg:grid-cols-3">
        {" "}
        <Card className="lg:col-span-2">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Zap className="h-5 w-5 text-amber-600" /> Sovereignty Operations
            </CardTitle>{" "}
            <CardDescription>Automated admin actions and forensic tools</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {" "}
              <Button
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
                onClick={() => warmCacheMutation.mutate()}
                disabled={warmCacheMutation.isPending}
                data-testid="button-warm-cache"
              >
                {" "}
                {warmCacheMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin text-amber-600" />
                ) : (
                  <Flame className="h-5 w-5 text-amber-600" />
                )}
                <span className="text-xs font-medium">Warm Cache</span>
              </Button>{" "}
              <Button
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
                asChild
                data-testid="button-trigger-preflight"
              >
                <Link href="/halogate-admin/pre-flight">
                  {" "}
                  <Rocket className="h-5 w-5 text-blue-600" />{" "}
                  <span className="text-xs font-medium">Trigger Pre-Flight</span>{" "}
                </Link>
              </Button>{" "}
              <Button
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
                asChild
                data-testid="button-run-rules-check"
              >
                <Link href="/halogate-admin/mandatory-rules">
                  {" "}
                  <ClipboardCheck className="h-5 w-5 text-emerald-600" />{" "}
                  <span className="text-xs font-medium">Run Rules Check</span>{" "}
                </Link>
              </Button>{" "}
              <Button
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
                asChild
                data-testid="button-view-audit-log"
              >
                <Link href="/halogate-admin/audit-log">
                  {" "}
                  <ScrollText className="h-5 w-5 text-slate-600" />{" "}
                  <span className="text-xs font-medium">View Audit Log</span>{" "}
                </Link>
              </Button>{" "}
              <Button
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
                asChild
                data-testid="button-review-escalations"
              >
                <Link href="/halogate-admin/escalations">
                  {" "}
                  <MessageSquareWarning className="h-5 w-5 text-red-600" />{" "}
                  <span className="text-xs font-medium">Review Escalations</span>{" "}
                </Link>
              </Button>{" "}
              <Button
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
                asChild
                data-testid="button-cache-stats"
              >
                <Link href="/halogate-admin/cache-monitoring">
                  {" "}
                  <HardDrive className="h-5 w-5 text-purple-600" />{" "}
                  <span className="text-xs font-medium">Cache Stats</span>{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Clock className="h-5 w-5 text-blue-600" /> Authorization Queue
            </CardTitle>{" "}
            <CardDescription>Governance items awaiting verification</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isSummaryLoading ? (
              <div className="space-y-3">
                {" "}
                <Skeleton className="h-10 w-full" /> <Skeleton className="h-10 w-full" />{" "}
                <Skeleton className="h-10 w-full" /> <Skeleton className="h-10 w-full" />{" "}
              </div>
            ) : (
              <div className="space-y-2">
                {" "}
                {approvalItems.map((item) => (
                  <Link key={item.label} href={item.href} data-testid={`link-approval-${item.key}`}>
                    {" "}
                    <div
                      className={cn(
                        "flex items-center justify-between p-3 rounded-md border cursor-pointer hover-elevate",
                        item.count > 0
                          ? "border-amber-500/30 bg-amber-500/5"
                          : "border-emerald-500/20 bg-emerald-500/5",
                      )}
                    >
                      {" "}
                      <span className="text-sm font-medium">{item.label}</span>{" "}
                      <Badge
                        variant="outline"
                        className={cn(
                          item.count > 0
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                            : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
                        )}
                        data-testid={`badge-approval-count-${item.key}`}
                      >
                        {" "}
                        {item.count}
                      </Badge>{" "}
                    </div>{" "}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        <Card data-testid="card-integration-health">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg">Integration Health</CardTitle>{" "}
            <CardDescription>Real-time status of all external service</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <IntegrationHealthDashboard />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-cross-portal-activity">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg">Cross-Portal Activity</CardTitle>{" "}
            <CardDescription>Real-time activity feed across all portals</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <UnifiedActivityFeed compact />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Footer */}
      <div className="text-center text-xs text-muted-foreground">
        {" "}
        Last updated: {overview ? new Date(overview.lastUpdated).toLocaleString() : "Loading..."}
      </div>{" "}
      {/* Guided Tour */}
      <GuidedTour
        isActive={isTourActive}
        currentStep={tourStep}
        currentStepData={tourStepData}
        totalSteps={tourTotalSteps}
        onNext={nextStep}
        onPrev={prevStep}
        onSkip={skipTour}
        onEnd={endTour}
      />{" "}
      {isTourCompleted && (
        <RestartTourButton isCompleted={isTourCompleted} onRestart={restartTour} />
      )}
    </div>
  );
}
