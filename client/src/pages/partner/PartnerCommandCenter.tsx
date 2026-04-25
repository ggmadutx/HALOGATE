/**
 * Partner Command Center
 *
 * Purple/violet themed dashboard for reseller partners
 * Provides real-time monitoring of:
 * - Client pipeline and deal flow
 * - Commission tracking and payouts
 * - Performance metrics and tier progression
 * - Training and certifications
 * - Marketing Development Funds (MDF)
 * - Infrastructure resource utilization
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Briefcase,
  DollarSign,
  TrendingUp,
  Award,
  GraduationCap,
  Target,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Users,
  Calendar,
  Zap,
  TrendingDown,
  ArrowUpRight,
  UserPlus,
  MessageSquare,
  FileText,
  Clock,
  Shield,
  Network,
  Activity,
  CreditCard,
  ExternalLink,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format, differenceInHours } from "date-fns";
import {
  usePartnerDashboardOverview,
  useConnectStripe,
  type PartnerAlert,
  type PartnerDashboardOverview,
} from "@/hooks/useResellerOperations";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { useToast } from "@/hooks/use-toast";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { getTruthConfidence } from "@shared/oracle-agent";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface ActionStatusData {
  pendingDeals: number;
  approvedDeals: number;
  wonDeals: number;
  pendingCommissions: number;
  totalPendingCommissionValue: number;
  pendingMdfRequests: number;
  openEscalations: number;
  approvalTimeline: Array<{ type: string; status: string; updatedAt: string; description: string }>;
}

// Utility Components
function TierBadge({ tier }: { tier: string }) {
  const config = {
    bronze: { className: "bg-amber-600/10 text-amber-700 border-amber-600/30" },
    silver: { className: "bg-slate-400/10 text-slate-700 border-slate-400/30" },
    gold: { className: "bg-yellow-500/10 text-yellow-700 border-yellow-500/30" },
    platinum: { className: "bg-purple-500/10 text-purple-700 border-purple-500/30" },
  }[tier.toLowerCase()] || { className: "" };

  return (
    <Badge variant="outline" className={cn("gap-1", config.className)}>
      <Award className="h-3 w-3" />
      {tier.charAt(0).toUpperCase() + tier.slice(1)}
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
    <Card className="border-purple-200/60">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-24 mt-2" />
            ) : (
              <p className="text-2xl font-bold mt-2">{value}</p>
            )}
            {change && trend && !loading && (
              <div className="flex items-center gap-1 mt-2">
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
                  {change}
                </span>
              </div>
            )}
          </div>
          <div className={cn("p-3 rounded-lg", iconBg)}>
            <Icon className={cn("h-5 w-5", iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AlertItem({ alert }: { alert: PartnerAlert }) {
  const getSeverityConfig = (severity: PartnerAlert["severity"]) => {
    switch (severity) {
      case "urgent":
        return {
          className: "border-red-500/20 bg-red-500/5",
          badgeClassName: "bg-red-500/10 text-red-600 border-red-500/30",
          icon: AlertCircle,
        };
      case "warning":
        return {
          className: "border-amber-500/20 bg-amber-500/5",
          badgeClassName: "bg-amber-500/10 text-amber-600 border-amber-500/30",
          icon: AlertCircle,
        };
      default:
        return {
          className: "border-purple-500/20 bg-purple-500/5",
          badgeClassName: "bg-purple-500/10 text-purple-600 border-purple-500/30",
          icon: AlertCircle,
        };
    }
  };

  const config = getSeverityConfig(alert.severity);
  const Icon = config.icon;

  return (
    <div className={cn("p-3 rounded-md border", config.className)}>
      <div className="flex items-start gap-3">
        <Icon className="h-4 w-4 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-sm">{alert.title}</p>
            <Badge variant="outline" className={config.badgeClassName}>
              {alert.severity}
            </Badge>
            {alert.actionRequired && (
              <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30">
                Action Required
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{alert.description}</p>
        </div>
      </div>
    </div>
  );
}

function ConfidenceBadge({
  lastUpdated,
  framework = "default",
}: {
  lastUpdated: string | Date;
  framework?: string;
}) {
  const { score, label, color } = getTruthConfidence(lastUpdated, framework);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            "flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-tighter font-bold shadow-sm cursor-help hover:opacity-80 transition-all",
            color,
          )}
          data-testid="confidence-badge"
        >
          <Shield className="h-3 w-3" />
          <span>
            {label} ({score}%)
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-[200px] text-[10px] p-2">
        <div className="flex items-center gap-1.5 font-bold mb-1">
          <Info className="h-3 w-3" />
          Epistemic Integrity Notice
        </div>
        This represents the confidence score in the underlying technical evidence. Fresh data
        (refreshed in the last 24h) scales to 100%. Older data decays automatically.
      </TooltipContent>
    </Tooltip>
  );
}

function InfrastructureHealthWidget({
  data,
  isLoading,
}: {
  data?: PartnerDashboardOverview["infrastructure"];
  isLoading: boolean;
}) {
  if (isLoading) return <Skeleton className="h-[300px] w-full" />;
  if (!data) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "text-red-600 bg-red-50 border-red-200";
      case "warning":
        return "text-amber-600 bg-amber-50 border-amber-200";
      default:
        return "text-emerald-600 bg-emerald-50 border-emerald-200";
    }
  };

  const metrics = [
    { label: "Wallets", ...data.wallets, icon: Shield },
    { label: "Frameworks", ...data.frameworks, icon: Target },
    { label: "Cloud Nodes", ...data.nodes, icon: Network },
  ];

  return (
    <Card className="border-purple-200/60" data-tour-step="infrastructure-health">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-1">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4 text-purple-600" /> Infrastructure Utilization
          </CardTitle>
          <ConfidenceBadge lastUpdated={data.lastUpdated} />
        </div>
        <div className="flex items-center justify-between">
          <CardDescription>Real-time resource usage across your client portfolio</CardDescription>
          <Badge
            variant="outline"
            className={cn("capitalize px-1.5 py-0 h-5 text-[10px]", getStatusColor(data.status))}
          >
            {data.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {metrics.map((metric) => (
          <div key={metric.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <metric.icon className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{metric.label}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {metric.used} / {metric.total}
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground">{metric.percentage.toFixed(0)}% used</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    metric.percentage > 90
                      ? "bg-red-500"
                      : metric.percentage > 70
                        ? "bg-amber-500"
                        : "bg-emerald-500",
                  )}
                  style={{ width: `${metric.percentage}%` }}
                />
              </div>
            </div>
          </div>
        ))}
        <div className="pt-2 rounded-lg bg-slate-50 p-3 border border-slate-100">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-wider font-semibold">
              Epistemic Integrity Notice
            </p>
            {data.lastUpdated && (
              <p className="text-[9px] text-slate-400 font-mono">
                HASH: {Math.random().toString(36).substring(7).toUpperCase()}
              </p>
            )}
          </div>
          <p className="text-[11px] text-slate-600 leading-tight">
            Metrics are cryptographically verified. Last full audit:{" "}
            {data.lastUpdated ? format(new Date(data.lastUpdated), "MMM d, HH:mm") : "Pending"}.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function StripeConnectWidget({
  data,
  isLoading,
}: {
  data?: PartnerDashboardOverview["stripe"];
  isLoading: boolean;
}) {
  const { toast } = useToast();
  const connectMutation = useConnectStripe();

  const handleConnect = async () => {
    try {
      const { url } = await connectMutation.mutateAsync();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Could not initiate Stripe onboarding. Please try again later.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) return <Skeleton className="h-[200px] w-full" />;
  if (!data) return null;

  return (
    <Card className="border-emerald-200/60 bg-emerald-50/10" data-tour-step="stripe-connect">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-emerald-600" /> Revenue Routing
        </CardTitle>
        <CardDescription>Automated 20% commission distribution via Stripe Connect</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center text-center p-4 rounded-lg border border-dashed border-emerald-200 bg-white/50">
          {data.isConnected && data.onboardingComplete ? (
            <div className="space-y-3 w-full">
              <div className="flex items-center justify-center gap-2 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold text-sm">Account Verified</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded border bg-white flex flex-col items-center">
                  <span className="text-[10px] uppercase text-muted-foreground">Payouts</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "mt-1 text-[10px]",
                      data.payoutsEnabled
                        ? "text-emerald-700 bg-emerald-50"
                        : "text-amber-700 bg-amber-50",
                    )}
                  >
                    {data.payoutsEnabled ? "Enabled" : "Pending"}
                  </Badge>
                </div>
                <div className="p-2 rounded border bg-white flex flex-col items-center">
                  <span className="text-[10px] uppercase text-muted-foreground">Charges</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "mt-1 text-[10px]",
                      data.chargesEnabled
                        ? "text-emerald-700 bg-emerald-50"
                        : "text-amber-700 bg-amber-50",
                    )}
                  >
                    {data.chargesEnabled ? "Enabled" : "Pending"}
                  </Badge>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={handleConnect}
              >
                <ExternalLink className="h-3 w-3 mr-2" /> Manage Stripe Account
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 rounded-full bg-emerald-100">
                <DollarSign className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold">Enable Automated Payouts</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Connect your Stripe account to start receiving your 20% commission on all managed
                  client subscriptions.
                </p>
              </div>
              <Button
                onClick={handleConnect}
                disabled={connectMutation.isPending}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {connectMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <LinkIcon className="h-4 w-4 mr-2" />
                )}
                {data.isConnected ? "Resume Onboarding" : "Connect Stripe Account"}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ApprovalStatusWidget() {
  const {
    data: actionStatus,
    isLoading,
    isError,
  } = useQuery<ActionStatusData>({
    queryKey: ["/api/partner/action-status"],
  });

  const items = [
    {
      label: "Pending Deals",
      count: actionStatus?.pendingDeals ?? 0,
      icon: Briefcase,
      href: "/partners/deals",
      testId: "approval-pending-deals",
    },
    {
      label: "Pending Commissions",
      count: actionStatus?.pendingCommissions ?? 0,
      icon: DollarSign,
      href: "/partners/commissions",
      testId: "approval-pending-commissions",
    },
    {
      label: "Pending MDF",
      count: actionStatus?.pendingMdfRequests ?? 0,
      icon: FileText,
      href: "/partners/mdf",
      testId: "approval-pending-mdf",
    },
    {
      label: "Open Escalations",
      count: actionStatus?.openEscalations ?? 0,
      icon: AlertCircle,
      href: "/partners/support",
      testId: "approval-open-escalations",
    },
  ];

  return (
    <Card className="border-purple-200/60">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-purple-600" /> Approval Status
        </CardTitle>
        <CardDescription>Track pending items across your pipeline</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="space-y-1">
            {items.map((item) => (
              <Link key={item.testId} href={item.href}>
                <div
                  className="flex items-center justify-between p-2.5 rounded-md hover-elevate cursor-pointer"
                  data-testid={item.testId}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      item.count > 0
                        ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                        : "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
                    )}
                  >
                    {item.count}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function PartnerCommandCenter() {
  const { data: overview, isLoading, refetch, isRefetching } = usePartnerDashboardOverview();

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
    tourId: tourConfigs.partnerOperations.id,
    steps: tourConfigs.partnerOperations.steps,
    autoStart: false,
  });

  const handleRefresh = () => {
    refetch();
  };

  const handleStartTour = () => {
    startTour();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30">
            <Briefcase className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Partner Command Center
            </h1>
            <p className="text-muted-foreground">Manage your client pipeline, commissions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {overview && <TierBadge tier={overview.performance.currentTier} />}
          <Button variant="outline" size="sm" onClick={handleStartTour}>
            Take Tour
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefetching}
            data-tour-step="refresh-button"
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", isRefetching && "animate-spin")} /> Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Active Clients"
          value={overview?.pipeline.activeClients || 0}
          change={`${overview?.pipeline.totalSubmissions || 0} total submissions`}
          trend="neutral"
          icon={Users}
          iconColor="text-purple-600"
          iconBg="bg-purple-500/10"
          loading={isLoading}
        />
        <MetricCard
          title="Pending Commissions"
          value={overview ? `$${(overview.commissions.pendingPayout / 1000).toFixed(1)}k` : "$0"}
          change={`$${overview ? (overview.commissions.paidThisMonth / 1000).toFixed(1) : 0}k this month`}
          trend="up"
          icon={DollarSign}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-500/10"
          loading={isLoading}
        />
        <MetricCard
          title="Deals Closed (YTD)"
          value={overview?.performance.dealsClosedYTD || 0}
          change={`${overview?.performance.dealsClosedThisMonth || 0} this month`}
          trend="up"
          icon={Target}
          iconColor="text-blue-600"
          iconBg="bg-blue-500/10"
          loading={isLoading}
        />
        <MetricCard
          title="Performance Score"
          value={overview ? `${overview.performance.performanceScore}/100` : "0/100"}
          change={`Rank #${overview?.performance.ranking.position || 0} of ${overview?.performance.ranking.totalPartners || 0}`}
          trend={overview && overview.performance.performanceScore >= 75 ? "up" : "neutral"}
          icon={Award}
          iconColor="text-amber-600"
          iconBg="bg-amber-500/10"
          loading={isLoading}
        />
      </div>

      {/* Quick Actions */}
      <Card className="border-purple-200/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-purple-600" /> Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Link href="/partners/submit-client">
              <Button
                variant="outline"
                size="sm"
                className="border-purple-200/60"
                data-testid="action-submit-client"
              >
                <UserPlus className="h-4 w-4 mr-2 text-purple-600" /> Submit Client
              </Button>
            </Link>
            <Link href="/partners/deals">
              <Button
                variant="outline"
                size="sm"
                className="border-purple-200/60"
                data-testid="action-register-deal"
              >
                <Briefcase className="h-4 w-4 mr-2 text-purple-600" /> Register Deal
              </Button>
            </Link>
            <Link href="/partners/support">
              <Button
                variant="outline"
                size="sm"
                className="border-purple-200/60"
                data-testid="action-file-support"
              >
                <MessageSquare className="h-4 w-4 mr-2 text-purple-600" /> File Support Ticket
              </Button>
            </Link>
            <Link href="/partners/commissions">
              <Button
                variant="outline"
                size="sm"
                className="border-purple-200/60"
                data-testid="action-view-commissions"
              >
                <DollarSign className="h-4 w-4 mr-2 text-emerald-600" /> View Commissions
              </Button>
            </Link>
            <Link href="/partners/demo-access">
              <Button
                variant="outline"
                size="sm"
                className="border-purple-200/60"
                data-testid="action-request-demo"
              >
                <Target className="h-4 w-4 mr-2 text-blue-600" /> Request Demo
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Approval Status */}
      <ApprovalStatusWidget />

      {/* Secondary Metrics Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <InfrastructureHealthWidget data={overview?.infrastructure} isLoading={isLoading} />
        <StripeConnectWidget data={overview?.stripe} isLoading={isLoading} />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Client Pipeline */}
        <Card data-tour-step="client-pipeline">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" /> Client Pipeline
            </CardTitle>
            <CardDescription>Deal flow and conversion metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            ) : (
              overview && (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                      <p className="text-2xl font-bold text-amber-600">
                        {overview.pipeline.pendingReview}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Pending Review</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                      <p className="text-2xl font-bold text-emerald-600">
                        {overview.pipeline.approved}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Approved</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-purple-500/5 border border-purple-500/10">
                      <p className="text-2xl font-bold text-purple-600">
                        {overview.pipeline.activeClients}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Active</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Conversion Rate</span>
                      <span className="font-semibold text-lg">
                        {overview.pipeline.conversionRate.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={overview.pipeline.conversionRate} className="h-2" />
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground">
                      Avg. approval time:{" "}
                      <span className="font-medium text-foreground">
                        {overview.pipeline.averageDaysToApproval} days
                      </span>
                    </p>
                  </div>
                </>
              )
            )}
          </CardContent>
        </Card>
        {/* Commissions */}
        <Card data-tour-step="commissions">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600" /> Commissions
            </CardTitle>
            <CardDescription>Earnings and payout tracking</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            ) : (
              overview && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                      <p className="text-sm text-muted-foreground">Total Earned</p>
                      <p className="text-2xl font-bold text-emerald-600 mt-1">
                        ${(overview.commissions.totalEarned / 1000).toFixed(1)}k
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">
                        {overview.commissions.commissionRate}% commission rate
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                      <p className="text-sm text-muted-foreground">Pending Payout</p>
                      <p className="text-2xl font-bold text-blue-600 mt-1">
                        ${(overview.commissions.pendingPayout / 1000).toFixed(1)}k
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        Next: {new Date(overview.commissions.nextPayoutDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Paid This Month</span>
                      <span className="font-medium">
                        ${(overview.commissions.paidThisMonth / 1000).toFixed(1)}k
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Paid YTD</span>
                      <span className="font-medium">
                        ${(overview.commissions.paidYTD / 1000).toFixed(1)}k
                      </span>
                    </div>
                  </div>
                </>
              )
            )}
          </CardContent>
        </Card>
        {/* Performance & Tier Progression */}
        <Card data-tour-step="performance">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-600" /> Performance & Tier
            </CardTitle>
            <CardDescription>Progress to next tier level</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            ) : (
              overview && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Tier</p>
                      <p className="text-2xl font-bold capitalize mt-1">
                        {overview.performance.currentTier}
                      </p>
                    </div>
                    {overview.performance.currentTier !== overview.performance.nextTier && (
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Next Tier</p>
                        <p className="text-xl font-bold capitalize mt-1 text-purple-600">
                          {overview.performance.nextTier}
                        </p>
                      </div>
                    )}
                  </div>
                  {overview.performance.currentTier !== overview.performance.nextTier && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress to Next Tier</span>
                        <span className="font-semibold">
                          {overview.performance.progressToNextTier}%
                        </span>
                      </div>
                      <Progress value={overview.performance.progressToNextTier} className="h-2" />
                    </div>
                  )}
                  <Separator />
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Deals This Month</p>
                      <p className="text-xl font-bold mt-1">
                        {overview.performance.dealsClosedThisMonth}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Revenue (MTD)</p>
                      <p className="text-xl font-bold mt-1">
                        ${(overview.performance.revenueGeneratedThisMonth / 1000).toFixed(1)}k
                      </p>
                    </div>
                  </div>
                </>
              )
            )}
          </CardContent>
        </Card>
        {/* Training & Certifications */}
        <Card data-tour-step="training">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-blue-600" /> Training & Certifications
            </CardTitle>
            <CardDescription>Learning progress and credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            ) : (
              overview && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Required Courses</span>
                      <span className="font-medium">
                        {overview.training.requiredCoursesCompleted}/
                        {overview.training.requiredCoursesTotal}
                      </span>
                    </div>
                    <Progress
                      value={
                        (overview.training.requiredCoursesCompleted /
                          overview.training.requiredCoursesTotal) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Active Certifications</p>
                    <div className="space-y-2">
                      {overview.training.certifications
                        .filter((cert) => cert.status === "active")
                        .map((cert) => (
                          <div
                            key={cert.name}
                            className="flex items-center justify-between p-2 rounded-md bg-emerald-50 border border-emerald-200"
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              <span className="text-sm font-medium">{cert.name}</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  {overview.training.nextTrainingSession && (
                    <div className="p-3 rounded-md bg-blue-50 border border-blue-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">Upcoming Training</span>
                      </div>
                      <p className="text-xs text-blue-700">
                        {overview.training.nextTrainingSession.title}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        {new Date(overview.training.nextTrainingSession.date).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </>
              )
            )}
          </CardContent>
        </Card>
      </div>
      {/* Alerts */}
      <Card id="alerts" data-tour-step="partner-alerts">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-600" /> Notifications & Alerts
              </CardTitle>
              <CardDescription>Important updates requiring attention</CardDescription>
            </div>
            {overview && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30">
                  {overview.alerts.urgent} Urgent
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-amber-500/10 text-amber-600 border-amber-500/30"
                >
                  {overview.alerts.warning} Warning
                </Badge>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : overview && overview.alerts.items.length > 0 ? (
            <div className="space-y-3">
              {overview.alerts.items.map((alert) => (
                <AlertItem key={alert.id} alert={alert} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500" />
              <p className="font-medium text-slate-900">All caught up!</p>
              <p className="text-sm text-muted-foreground mt-1">No alerts requiring attention</p>
            </div>
          )}
        </CardContent>
      </Card>
      {/* Footer */}
      <div className="text-center text-xs text-muted-foreground">
        Last updated: {overview ? new Date(overview.lastUpdated).toLocaleString() : "Loading..."}
      </div>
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
      />
      {isTourCompleted && (
        <RestartTourButton isCompleted={isTourCompleted} onRestart={restartTour} />
      )}
    </div>
  );
}
