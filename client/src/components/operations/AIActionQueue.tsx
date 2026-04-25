import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  Lightbulb,
  Play,
  Bot,
  Zap,
  Shield,
  FileText,
  Users,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { type ApiEnvelope, unwrapEnvelope } from "@/lib/apiUtils";
import { type WorkflowApiResponse } from "@/lib/workflowUtils";

type ActionStatus = "auto-handled" | "needs-input" | "insight-ready" | "pending" | "failed";
type ActionPriority = "critical" | "high" | "medium" | "low";

interface QueueItem {
  id: string;
  title: string;
  description: string;
  status: ActionStatus;
  priority: ActionPriority;
  category: string;
  source: "automation" | "agent" | "workflow" | "recommendation";
  timestamp: string;
  actionUrl?: string;
  actionLabel?: string;
}

interface AIActionQueueProps {
  className?: string;
  maxItems?: number;
  showHeader?: boolean;
}

const statusConfig: Record<
  ActionStatus,
  { icon: typeof CheckCircle; label: string; color: string }
> = {
  "auto-handled": { icon: CheckCircle, label: "Auto-Handled", color: "text-green-500" },
  "needs-input": { icon: AlertTriangle, label: "Needs Input", color: "text-amber-500" },
  "insight-ready": { icon: Lightbulb, label: "Insight Ready", color: "text-blue-500" },
  pending: { icon: Clock, label: "Pending", color: "text-muted-foreground" },
  failed: { icon: AlertTriangle, label: "Failed", color: "text-destructive" },
};

const priorityBadgeVariant: Record<
  ActionPriority,
  "destructive" | "default" | "secondary" | "outline"
> = {
  critical: "destructive",
  high: "destructive",
  medium: "default",
  low: "secondary",
};

const categoryIcons: Record<string, typeof Shield> = {
  compliance: Shield,
  evidence: FileText,
  vendor: Users,
  automation: Zap,
  agent: Bot,
  workflow: Zap,
};

interface AlertItem {
  id?: string;
  title?: string;
  message?: string;
  description?: string;
  details?: string;
  resolved?: boolean;
  severity?: ActionPriority;
  category?: string;
  status?: string;
  createdAt?: string;
  timestamp?: string;
}

interface HealthAlertItem {
  id?: string;
  title?: string;
  alertType?: string;
  message?: string;
  description?: string;
  acknowledged?: boolean;
  severity?: string;
  createdAt?: string;
}

interface ImpactSummaryData {
  tasksAutoCompleted: number;
  hoursEstimatedSaved: number;
  automationRate: number;
  activeRulesCount: number;
  expiringEvidence?: number;
  overdueTasksCount?: number;
  recentActivity: Array<{
    id: string;
    ruleName: string;
    action: string;
    timestamp: string;
    success: boolean;
  }>;
}

interface AutomationSummaryData {
  expiringEvidence?: number;
  overdueTasksCount?: number;
}

function buildQueueItems(
  rawAlerts: unknown,
  rawSummary: unknown,
  rawHealth: unknown,
  rawImpact: unknown,
  rawWorkflows: unknown,
): QueueItem[] {
  const items: QueueItem[] = [];

  const alerts = unwrapEnvelope<AlertItem[]>(rawAlerts);
  const summary = unwrapEnvelope<AutomationSummaryData>(rawSummary);
  const healthAlerts = unwrapEnvelope<HealthAlertItem[]>(rawHealth);
  const impact = unwrapEnvelope<ImpactSummaryData>(rawImpact);
  const workflowResponse = rawWorkflows as WorkflowApiResponse | undefined;
  const workflows = workflowResponse?.instances || [];

  if (alerts && Array.isArray(alerts)) {
    for (const alert of alerts.slice(0, 20)) {
      items.push({
        id: `alert-${alert.id || `idx-${items.length}`}`,
        title: alert.title || alert.message || "Agent Alert",
        description: alert.description || alert.details || "",
        status: alert.resolved
          ? "auto-handled"
          : alert.severity === "critical"
            ? "needs-input"
            : "pending",
        priority: alert.severity || "medium",
        category: alert.category || "agent",
        source: "agent",
        timestamp: alert.createdAt || alert.timestamp || new Date().toISOString(),
        actionLabel: alert.resolved ? "View" : "Review",
        actionUrl: "/autonomous-agents",
      });
    }
  }

  if (healthAlerts && Array.isArray(healthAlerts)) {
    for (const ha of healthAlerts.slice(0, 10)) {
      items.push({
        id: `health-${ha.id || `idx-${items.length}`}`,
        title: ha.title || ha.alertType || "Health Alert",
        description: ha.message || ha.description || "",
        status: ha.acknowledged ? "auto-handled" : "needs-input",
        priority:
          ha.severity === "critical" ? "critical" : ha.severity === "warning" ? "high" : "medium",
        category: "compliance",
        source: "automation",
        timestamp: ha.createdAt || new Date().toISOString(),
        actionLabel: "Investigate",
        actionUrl: "/automation-hub",
      });
    }
  }

  if (impact?.recentActivity && Array.isArray(impact.recentActivity)) {
    for (const log of impact.recentActivity.slice(0, 10)) {
      items.push({
        id: `autolog-${log.id}`,
        title: `${log.ruleName}: ${log.action}`,
        description: log.action,
        status: log.success ? "auto-handled" : "failed",
        priority: log.success ? "low" : "high",
        category: "automation",
        source: "automation",
        timestamp: log.timestamp,
        actionLabel: log.success ? "View" : "Review",
        actionUrl: "/automation-hub?tab=activity",
      });
    }
  }

  if (workflows && Array.isArray(workflows)) {
    for (const wf of workflows.slice(0, 10)) {
      const steps = wf.stepExecutions || [];
      const completedSteps = steps.filter((s) => s.status === "completed").length;
      const wfStatus: ActionStatus =
        wf.status === "completed"
          ? "auto-handled"
          : wf.status === "failed"
            ? "failed"
            : wf.status === "in_progress"
              ? "pending"
              : "pending";
      items.push({
        id: `wf-${wf.id}`,
        title: `Workflow: ${wf.name || "Unnamed"}`,
        description: `Status: ${wf.status} — Step ${completedSteps}/${Math.max(steps.length, 1)}`,
        status: wfStatus,
        priority: wf.status === "failed" ? "high" : "medium",
        category: "workflow",
        source: "workflow",
        timestamp: wf.startedAt || new Date().toISOString(),
        actionLabel: wf.status === "failed" ? "Review" : "View Progress",
        actionUrl: "/automation-hub?tab=progress",
      });
    }
  }

  if (summary) {
    if ((summary.expiringEvidence || 0) > 0) {
      items.push({
        id: "insight-expiring-evidence",
        title: `${summary.expiringEvidence} evidence items expiring soon`,
        description: "Review and refresh evidence before expiration to maintain compliance posture",
        status: "insight-ready",
        priority: "high",
        category: "evidence",
        source: "recommendation",
        timestamp: new Date().toISOString(),
        actionUrl: "/evidence-library",
        actionLabel: "Review Evidence",
      });
    }
    if ((summary.overdueTasksCount || 0) > 0) {
      items.push({
        id: "insight-overdue-tasks",
        title: `${summary.overdueTasksCount} overdue compliance tasks`,
        description: "Address overdue tasks to avoid audit findings and maintain SLA compliance",
        status: "needs-input",
        priority: "critical",
        category: "compliance",
        source: "recommendation",
        timestamp: new Date().toISOString(),
        actionUrl: "/automation-hub",
        actionLabel: "View Tasks",
      });
    }
  }

  items.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const statusOrder: Record<ActionStatus, number> = {
      "needs-input": 0,
      failed: 1,
      "insight-ready": 2,
      pending: 3,
      "auto-handled": 4,
    };
    const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (pDiff !== 0) return pDiff;
    return statusOrder[a.status] - statusOrder[b.status];
  });

  return items;
}

export function AIActionQueue({ className, maxItems = 20, showHeader = true }: AIActionQueueProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [filter, setFilter] = useState<"all" | "needs-input" | "auto-handled" | "insight-ready">(
    "all",
  );

  const { data: alertsRaw, isLoading: alertsLoading } = useQuery<
    ApiEnvelope<AlertItem[]> | AlertItem[]
  >({
    queryKey: ["/api/agents/alerts/all"],
  });

  const { data: summaryRaw, isLoading: summaryLoading } = useQuery<
    ApiEnvelope<AutomationSummaryData> | AutomationSummaryData
  >({
    queryKey: ["/api/automation/summary"],
  });

  const { data: healthRaw, isLoading: healthLoading } = useQuery<
    ApiEnvelope<HealthAlertItem[]> | HealthAlertItem[]
  >({
    queryKey: ["/api/automation/health-alerts"],
  });

  const { data: impactRaw, isLoading: impactLoading } = useQuery<
    ApiEnvelope<ImpactSummaryData> | ImpactSummaryData
  >({
    queryKey: ["/api/automation/impact-summary"],
  });

  const { data: workflowsRaw, isLoading: workflowsLoading } = useQuery<WorkflowApiResponse>({
    queryKey: ["/api/workflows/instances"],
  });

  const isLoading =
    alertsLoading || summaryLoading || healthLoading || impactLoading || workflowsLoading;

  const queueItems = useMemo(
    () => buildQueueItems(alertsRaw, summaryRaw, healthRaw, impactRaw, workflowsRaw),
    [alertsRaw, summaryRaw, healthRaw, impactRaw, workflowsRaw],
  );

  const filteredItems = useMemo(() => {
    let items = queueItems;
    if (filter !== "all") {
      items = items.filter((i) => i.status === filter);
    }
    return items.slice(0, maxItems);
  }, [queueItems, filter, maxItems]);

  const counts = useMemo(
    () => ({
      all: queueItems.length,
      "needs-input": queueItems.filter((i) => i.status === "needs-input").length,
      "auto-handled": queueItems.filter((i) => i.status === "auto-handled").length,
      "insight-ready": queueItems.filter((i) => i.status === "insight-ready").length,
    }),
    [queueItems],
  );

  const executeMutation = useMutation({
    mutationFn: async ({ actionType, targetId }: { actionType: string; targetId: string }) => {
      return apiRequest("POST", "/api/automation/actions/execute", { actionType, targetId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agents/alerts/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/health-alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/impact-summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] });
      toast({ title: "Action executed", description: "The action has been processed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to execute action.", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <Card className={className}>
        {showHeader && (
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Action Queue
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className} data-testid="ai-action-queue">
      {showHeader && (
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Action Queue
            {counts["needs-input"] > 0 && (
              <Badge variant="destructive" className="ml-auto" data-testid="badge-needs-attention">
                {counts["needs-input"]} need attention
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="mb-3">
          <TabsList className="h-8">
            <TabsTrigger value="all" className="text-xs" data-testid="filter-all">
              All ({counts.all})
            </TabsTrigger>
            <TabsTrigger value="needs-input" className="text-xs" data-testid="filter-needs-input">
              Needs Input ({counts["needs-input"]})
            </TabsTrigger>
            <TabsTrigger
              value="insight-ready"
              className="text-xs"
              data-testid="filter-insight-ready"
            >
              Insights ({counts["insight-ready"]})
            </TabsTrigger>
            <TabsTrigger value="auto-handled" className="text-xs" data-testid="filter-auto-handled">
              Handled ({counts["auto-handled"]})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <ScrollArea className="h-[400px]">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle className="h-10 w-10 text-green-500 mb-3" />
              <p className="text-sm font-medium">All clear</p>
              <p className="text-xs text-muted-foreground mt-1">
                No items require your attention right now
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredItems.map((item) => {
                const StatusIcon = statusConfig[item.status].icon;
                const statusColor = statusConfig[item.status].color;
                const CategoryIcon = categoryIcons[item.category] || Bot;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-lg border transition-colors hover:bg-accent/50",
                      item.status === "needs-input" && "border-amber-500/30 bg-amber-500/5",
                      item.status === "failed" && "border-destructive/30 bg-destructive/5",
                    )}
                    data-testid={`queue-item-${item.id}`}
                  >
                    <div className={cn("mt-0.5 shrink-0", statusColor)}>
                      <StatusIcon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant={priorityBadgeVariant[item.priority]}
                          className="text-[10px] px-1.5 py-0"
                        >
                          {item.priority}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <CategoryIcon className="h-3 w-3" />
                          {item.source}
                        </span>
                      </div>
                      <p
                        className="text-sm font-medium mt-1 truncate"
                        data-testid={`queue-title-${item.id}`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {item.actionLabel && item.status !== "auto-handled" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => {
                              if (item.actionUrl) {
                                navigate(item.actionUrl);
                              } else {
                                executeMutation.mutate({
                                  actionType: "create_task",
                                  targetId: item.id,
                                });
                              }
                            }}
                            disabled={executeMutation.isPending}
                            data-testid={`action-${item.id}`}
                          >
                            {executeMutation.isPending ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Play className="h-3 w-3 mr-1" />
                            )}
                            {item.actionLabel}
                          </Button>
                        )}
                        <span className="text-[10px] text-muted-foreground ml-auto">
                          {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
