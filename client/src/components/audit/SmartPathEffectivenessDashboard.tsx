import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle,
  XCircle,
  Clock,
  SkipForward,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

interface EffectivenessStats {
  totalItems: number;
  itemsWithFeedback: number;
  effectiveCount: number;
  ineffectiveCount: number;
  skippedCount: number;
  notApplicableCount: number;
  pendingCount: number;
  successRate: number;
  averageEffortVariance: number;
  itemsWithEffortData: number;
  totalEstimatedHours: number;
  totalActualHours: number;
}

interface SmartPathEffectivenessDashboardProps {
  planId: number;
  className?: string;
}

const feedbackStatusConfig = {
  effective: {
    label: "Effective",
    icon: CheckCircle,
    className: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  },
  ineffective: {
    label: "Ineffective",
    icon: XCircle,
    className: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  },
  skipped: {
    label: "Skipped",
    icon: SkipForward,
    className: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
  },
  not_applicable: {
    label: "N/A",
    icon: HelpCircle,
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
};

export function SmartPathEffectivenessDashboard({
  planId,
  className,
}: SmartPathEffectivenessDashboardProps) {
  const { data, isLoading, error } = useQuery<{ success: boolean; data: EffectivenessStats }>({
    queryKey: ["/api/smart-path/plans", planId, "effectiveness"],
    enabled: !!planId,
  });

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Remediation Effectiveness</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error || !data?.success) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Remediation Effectiveness</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Unable to load effectiveness data</p>
        </CardContent>
      </Card>
    );
  }

  const stats = data.data;
  const hasData = stats.totalItems > 0;

  const getEffortVarianceIndicator = (variance: number) => {
    if (variance > 10) {
      return { icon: TrendingUp, label: "Over estimate", className: "text-red-500" };
    } else if (variance < -10) {
      return { icon: TrendingDown, label: "Under estimate", className: "text-green-500" };
    }
    return { icon: Minus, label: "On target", className: "text-muted-foreground" };
  };

  const effortIndicator = getEffortVarianceIndicator(stats.averageEffortVariance);
  const EffortIcon = effortIndicator.icon;

  return (
    <Card className={className} data-testid="card-effectiveness-dashboard">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Remediation Effectiveness</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!hasData ? (
          <p className="text-muted-foreground text-sm">No remediation items in this plan yet.</p>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium">Success Rate</span>
                <span className="text-2xl font-semibold" data-testid="text-success-rate">
                  {stats.itemsWithFeedback > 0 ? `${Math.round(stats.successRate)}%` : "N/A"}
                </span>
              </div>
              <Progress
                value={stats.successRate}
                className="h-2"
                data-testid="progress-success-rate"
              />
              <p className="text-xs text-muted-foreground">
                Based on {stats.itemsWithFeedback} items with feedback out of {stats.totalItems}{" "}
                total
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium">Items by Status</h4>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(feedbackStatusConfig).map(([status, config]) => {
                  const count =
                    status === "effective"
                      ? stats.effectiveCount
                      : status === "ineffective"
                        ? stats.ineffectiveCount
                        : status === "pending"
                          ? stats.pendingCount
                          : status === "skipped"
                            ? stats.skippedCount
                            : stats.notApplicableCount;
                  const Icon = config.icon;

                  return (
                    <div
                      key={status}
                      className="flex items-center gap-2 rounded-md border p-2"
                      data-testid={`status-count-${status}`}
                    >
                      <Icon
                        className={`h-4 w-4 ${config.className.split(" ").find((c) => c.startsWith("text-"))}`}
                      />
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">{config.label}</span>
                        <span className="text-sm font-medium">{count}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {stats.itemsWithEffortData > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Effort Analysis</h4>
                <div className="rounded-md border p-3 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">Estimated Hours</span>
                    <span className="text-sm font-medium" data-testid="text-estimated-hours">
                      {stats.totalEstimatedHours}h
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">Actual Hours</span>
                    <span className="text-sm font-medium" data-testid="text-actual-hours">
                      {stats.totalActualHours}h
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-2 border-t">
                    <div className="flex items-center gap-1.5">
                      <EffortIcon className={`h-4 w-4 ${effortIndicator.className}`} />
                      <span className="text-sm text-muted-foreground">{effortIndicator.label}</span>
                    </div>
                    <Badge
                      variant="secondary"
                      className="text-xs"
                      data-testid="badge-effort-variance"
                    >
                      {stats.averageEffortVariance > 0 ? "+" : ""}
                      {Math.round(stats.averageEffortVariance)}% variance
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Based on {stats.itemsWithEffortData} items with actual effort recorded
                </p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default SmartPathEffectivenessDashboard;
