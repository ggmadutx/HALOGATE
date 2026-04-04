import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTodaysFocus, type FocusMetricData } from "@/hooks/useMissionControlData";
import { getRolePersona, getFocusMetricsForRole, FOCUS_METRICS, type FocusMetricConfig } from "@/lib/roleConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type UrgencyLevel = "normal" | "warning" | "urgent";

function getUrgencyLevel(config: FocusMetricConfig, count: number): UrgencyLevel {
  if (count >= config.urgencyThreshold) return "urgent";
  if (count >= config.warningThreshold) return "warning";
  return "normal";
}

interface FocusMetricCardProps {
  config: FocusMetricConfig;
  data: FocusMetricData | undefined;
  isLoading: boolean;
}

function FocusMetricCard({ config, data, isLoading }: FocusMetricCardProps) {
  const count = data?.count ?? 0;
  const urgency = getUrgencyLevel(config, count);
  const Icon = config.icon;

  const bgStyles: Record<UrgencyLevel, string> = {
    normal: "bg-card border-border",
    warning: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800",
    urgent: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 animate-pulse",
  };

  const textStyles: Record<UrgencyLevel, string> = {
    normal: "text-foreground",
    warning: "text-amber-700 dark:text-amber-400",
    urgent: "text-red-700 dark:text-red-400",
  };

  const iconStyles: Record<UrgencyLevel, string> = {
    normal: "text-muted-foreground",
    warning: "text-amber-600 dark:text-amber-500",
    urgent: "text-red-600 dark:text-red-500",
  };

  if (isLoading) {
    return (
      <Card className="flex-1 min-w-[140px]">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-16 mb-1" />
              <Skeleton className="h-6 w-8" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Link href={config.link}>
      <Card
        className={cn(
          "flex-1 min-w-[140px] cursor-pointer transition-all hover-elevate border",
          bgStyles[urgency]
        )}
        data-testid={`focus-metric-${config.id}`}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-full bg-muted/50", iconStyles[urgency])}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">
                {config.shortLabel}
              </p>
              <div className="flex items-baseline gap-1">
                <span className={cn("text-xl font-bold", textStyles[urgency])}>
                  {count}
                </span>
                {config.unit !== "%" && (
                  <span className="text-xs text-muted-foreground">
                    {config.unit}
                  </span>
                )}
                {config.unit === "%" && (
                  <span className={cn("text-xs", textStyles[urgency])}>%</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function TodaysFocusWidget() {
  const { user } = useAuth();
  const { data, isLoading } = useTodaysFocus();

  const persona = getRolePersona(user?.role);
  const focusMetricTypes = getFocusMetricsForRole(user?.role);
  const PersonaIcon = persona.icon;

  const metricsToShow = focusMetricTypes.slice(0, 5);

  return (
    <Card data-testid="todays-focus-widget" className="w-full overflow-hidden border-none shadow-lg bg-gradient-to-br from-background to-muted/30">
      <CardHeader className="pb-2 border-b bg-background/50 backdrop-blur-sm">
        <CardTitle className="flex items-center gap-3 text-lg font-bold tracking-tight">
          <div className="p-2 rounded-lg bg-primary/10 shadow-inner">
            <PersonaIcon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex flex-col">
            <span>Today's Focus</span>
            <span className="text-xs font-normal text-muted-foreground uppercase tracking-widest">
              {persona.label} Mode
            </span>
          </div>
          
          <div className="ml-auto flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-muted-foreground uppercase font-semibold">Overall Health</span>
              <span className={cn(
                "text-sm font-bold",
                (data?.summary?.overallHealth ?? 0) > 70 ? "text-emerald-500" : "text-amber-500"
              )}>
                {data?.summary?.overallHealth ?? 0}%
              </span>
            </div>
            <div className="h-8 w-[1px] bg-border hidden sm:block" />
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[10px] text-muted-foreground uppercase font-semibold">Active Paths</span>
              <span className="text-sm font-bold">
                {data?.summary?.activePathsCount ?? 0}
              </span>
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {metricsToShow.map((metricType) => {
            const config = FOCUS_METRICS[metricType];
            const metricData = data?.metrics?.[metricType];

            return (
              <FocusMetricCard
                key={metricType}
                config={config}
                data={metricData}
                isLoading={isLoading}
              />
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
