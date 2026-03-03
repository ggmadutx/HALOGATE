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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  usePartnerDashboardOverview,
  type PartnerAlert,
} from "@/hooks/useResellerOperations";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";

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
                    trend === "neutral" && "text-muted-foreground"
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

function ApprovalStatusWidget() {
  const { data: actionStatus, isLoading } = useQuery<ActionStatusData>({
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
          <Clock className="h-4 w-4 text-purple-600" />
          Approval Status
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
                        : "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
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
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Partner Command Center
            </h1>
            <p className="text-muted-foreground">
              Manage your client pipeline, commissions, and performance
            </p>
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
            <RefreshCw className={cn("h-4 w-4 mr-2", isRefetching && "animate-spin")} />
            Refresh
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
          value={
            overview
              ? `$${(overview.commissions.pendingPayout / 1000).toFixed(1)}k`
              : "$0"
          }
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
            <Zap className="h-4 w-4 text-purple-600" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Link href="/partners/submit-client">
              <Button variant="outline" size="sm" className="border-purple-200/60" data-testid="action-submit-client">
                <UserPlus className="h-4 w-4 mr-2 text-purple-600" />
                Submit Client
              </Button>
            </Link>
            <Link href="/partners/deals">
              <Button variant="outline" size="sm" className="border-purple-200/60" data-testid="action-register-deal">
                <Briefcase className="h-4 w-4 mr-2 text-purple-600" />
                Register Deal
              </Button>
            </Link>
            <Link href="/partners/support">
              <Button variant="outline" size="sm" className="border-purple-200/60" data-testid="action-file-support">
                <MessageSquare className="h-4 w-4 mr-2 text-purple-600" />
                File Support Ticket
              </Button>
            </Link>
            <Link href="/partners/commissions">
              <Button variant="outline" size="sm" className="border-purple-200/60" data-testid="action-view-commissions">
                <DollarSign className="h-4 w-4 mr-2 text-emerald-600" />
                View Commissions
              </Button>
            </Link>
            <Link href="/partners/demo-access">
              <Button variant="outline" size="sm" className="border-purple-200/60" data-testid="action-request-demo">
                <Target className="h-4 w-4 mr-2 text-blue-600" />
                Request Demo
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Approval Status */}
      <ApprovalStatusWidget />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Client Pipeline */}
        <Card data-tour-step="client-pipeline">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" />
              Client Pipeline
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
              <DollarSign className="h-5 w-5 text-emerald-600" />
              Commissions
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
              <Award className="h-5 w-5 text-amber-600" />
              Performance & Tier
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
                      <Progress
                        value={overview.performance.progressToNextTier}
                        className="h-2"
                      />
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
              <GraduationCap className="h-5 w-5 text-blue-600" />
              Training & Certifications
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
                        <span className="text-sm font-medium text-blue-900">
                          Upcoming Training
                        </span>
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
                <Zap className="h-5 w-5 text-amber-600" />
                Notifications & Alerts
              </CardTitle>
              <CardDescription>Important updates requiring attention</CardDescription>
            </div>
            {overview && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30">
                  {overview.alerts.urgent} Urgent
                </Badge>
                <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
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
        <RestartTourButton
          isCompleted={isTourCompleted}
          onRestart={restartTour}
        />
      )}
    </div>
  );
}
