import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, TrendingUp, Clock, Zap, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface ImpactApiResponse {
  success: boolean;
  data: {
    tasksAutoCompleted: number;
    hoursEstimatedSaved: number;
    automationRate: number;
    activeRulesCount: number;
    successRate: number;
  };
}

interface AIActivityBannerProps {
  className?: string;
  variant?: "compact" | "full";
  drillDownUrl?: string;
}

export function AIActivityBanner({
  className,
  variant = "compact",
  drillDownUrl = "/automation-hub",
}: AIActivityBannerProps) {
  const { data: response, isLoading } = useQuery<ImpactApiResponse>({
    queryKey: ["/api/automation/impact-summary"],
  });
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <Card className={cn("border-primary/20 bg-primary/5", className)}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const impact = response?.data;
  const tasksHandled = impact?.tasksAutoCompleted ?? 0;
  const hoursSaved = impact?.hoursEstimatedSaved ?? 0;
  const automationRate = impact?.automationRate ?? 0;
  const activeRules = impact?.activeRulesCount ?? 0;

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "flex items-center gap-4 px-4 py-2.5 rounded-lg border border-primary/20 bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors",
          className,
        )}
        onClick={() => navigate(drillDownUrl)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") navigate(drillDownUrl);
        }}
        data-testid="ai-activity-banner"
      >
        <Bot className="h-4 w-4 text-primary shrink-0" />
        <div className="flex items-center gap-4 text-sm overflow-x-auto flex-1">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
            <span className="font-medium" data-testid="banner-tasks-handled">
              {tasksHandled}
            </span>
            <span className="text-muted-foreground">tasks auto-handled</span>
          </span>
          <span className="h-3 w-px bg-border shrink-0" />
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            <span className="font-medium" data-testid="banner-hours-saved">
              {hoursSaved}h
            </span>
            <span className="text-muted-foreground">saved</span>
          </span>
          <span className="h-3 w-px bg-border shrink-0" />
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span className="font-medium" data-testid="banner-automation-rate">
              {automationRate}%
            </span>
            <span className="text-muted-foreground">automation rate</span>
          </span>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
      </div>
    );
  }

  return (
    <Card
      className={cn("border-primary/20 bg-primary/5", className)}
      data-testid="ai-activity-banner-full"
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">AI Activity Summary</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Your AI agents and automations are actively working
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
              <div>
                <p className="text-lg font-bold" data-testid="banner-full-tasks">
                  {tasksHandled}
                </p>
                <p className="text-xs text-muted-foreground">Tasks Handled</p>
              </div>
              <div>
                <p className="text-lg font-bold" data-testid="banner-full-hours">
                  {hoursSaved}h
                </p>
                <p className="text-xs text-muted-foreground">Hours Saved</p>
              </div>
              <div>
                <p className="text-lg font-bold" data-testid="banner-full-rate">
                  {automationRate}%
                </p>
                <p className="text-xs text-muted-foreground">Automation Rate</p>
              </div>
              <div>
                <p className="text-lg font-bold" data-testid="banner-full-rules">
                  {activeRules}
                </p>
                <p className="text-xs text-muted-foreground">Active Rules</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 h-7 text-xs"
              onClick={() => navigate(drillDownUrl)}
              data-testid="banner-drill-down"
            >
              View Details <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <TrendingUp className="h-4 w-4 text-green-500 shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}
