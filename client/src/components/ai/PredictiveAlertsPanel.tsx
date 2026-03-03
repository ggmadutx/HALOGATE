import { Link } from "wouter";
import { usePredictiveAlerts, type PredictiveAlert, type AlertUrgency } from "@/hooks/usePredictiveAlerts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  Shield,
  FileText,
  AlertTriangle,
  Calendar,
  GraduationCap,
  X,
  ChevronRight,
  Sparkles,
  Eye,
} from "lucide-react";

const ALERT_ICONS: Record<PredictiveAlert["type"], typeof TrendingUp> = {
  dsar: TrendingUp,
  audit: Shield,
  policy: FileText,
  incident: AlertTriangle,
  training: GraduationCap,
  calendar: Calendar,
};

const URGENCY_STYLES: Record<AlertUrgency, { bg: string; border: string; icon: string; badge: string }> = {
  info: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-800",
    icon: "text-blue-600 dark:text-blue-400",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  warning: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    icon: "text-amber-600 dark:text-amber-400",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  urgent: {
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-800",
    icon: "text-red-600 dark:text-red-400",
    badge: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

function ConfidenceBadge({ confidence }: { confidence: number }) {
  const label = confidence >= 85 ? "High" : confidence >= 65 ? "Medium" : "Low";
  const color = confidence >= 85 
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
    : confidence >= 65
    ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
    : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";

  return (
    <Badge variant="secondary" className={cn("text-xs font-medium", color)}>
      {confidence}% {label}
    </Badge>
  );
}

interface AlertCardProps {
  alert: PredictiveAlert;
  onDismiss: (id: string) => void;
}

function AlertCard({ alert, onDismiss }: AlertCardProps) {
  const Icon = ALERT_ICONS[alert.type];
  const styles = URGENCY_STYLES[alert.urgency];

  return (
    <Card
      className={cn(
        "relative group transition-all hover-elevate border",
        styles.bg,
        styles.border
      )}
      data-testid={`predictive-alert-${alert.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn("p-2 rounded-full bg-background/50", styles.icon)}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h4 className="text-sm font-semibold text-foreground">{alert.title}</h4>
              <ConfidenceBadge confidence={alert.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-2">{alert.message}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="outline" className="text-xs">
                <Calendar className="h-3 w-3 mr-1" />
                {alert.timeframe}
              </Badge>
              {alert.actionUrl && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  data-testid={`alert-action-${alert.id}`}
                >
                  <Link href={alert.actionUrl}>
                    {alert.actionLabel || "View Details"}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => onDismiss(alert.id)}
            data-testid={`dismiss-alert-${alert.id}`}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-6 w-24" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="p-3 rounded-full bg-muted mb-3">
        <Sparkles className="h-6 w-6 text-muted-foreground" />
      </div>
      <h4 className="text-sm font-medium text-foreground mb-1">No Predictions</h4>
      <p className="text-xs text-muted-foreground max-w-[200px]">
        Predictions will appear as patterns emerge from your compliance data
      </p>
    </div>
  );
}

interface PredictiveAlertsPanelProps {
  maxAlerts?: number;
  showHeader?: boolean;
  className?: string;
}

export function PredictiveAlertsPanel({
  maxAlerts = 4,
  showHeader = true,
  className,
}: PredictiveAlertsPanelProps) {
  const { alerts, dismissedAlerts, isLoading, dismissAlert, restoreAllAlerts } = usePredictiveAlerts();

  const displayedAlerts = alerts.slice(0, maxAlerts);
  const hasMore = alerts.length > maxAlerts;
  const hasDismissed = dismissedAlerts.length > 0;

  if (isLoading) {
    return (
      <Card className={className} data-testid="predictive-alerts-panel">
        {showHeader && (
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <div className="p-1.5 rounded-md bg-primary/10">
                <Eye className="h-4 w-4 text-primary" />
              </div>
              <span>Predictive Alerts</span>
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={showHeader ? "pt-0" : ""}>
          <LoadingSkeleton />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className} data-testid="predictive-alerts-panel">
      {showHeader && (
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <div className="p-1.5 rounded-md bg-primary/10">
              <Eye className="h-4 w-4 text-primary" />
            </div>
            <span>Predictive Alerts</span>
            {alerts.length > 0 && (
              <Badge variant="secondary" className="ml-auto text-xs">
                {alerts.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent className={showHeader ? "pt-0" : ""}>
        {displayedAlerts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {displayedAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} onDismiss={dismissAlert} />
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-4 pt-3 border-t gap-2 flex-wrap">
          {hasMore ? (
            <Button asChild variant="ghost" size="sm" className="text-xs" data-testid="see-all-predictions">
              <Link href="/predictive-intel">
                See All ({alerts.length})
                <ChevronRight className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          ) : (
            <div />
          )}
          {hasDismissed && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={restoreAllAlerts}
              data-testid="restore-dismissed-alerts"
            >
              Restore {dismissedAlerts.length} dismissed
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
