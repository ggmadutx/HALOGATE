import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  Bot,
  Play,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Eye,
  XCircle,
  AlertCircle,
  Activity,
  Zap,
  Target,
  RefreshCw,
  Brain,
  Database,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { AIActivityBanner } from "@/components/operations/AIActivityBanner";

interface AgentMetrics {
  totalRuns: number;
  issuesDetected: number;
  actionsRecommended: number;
  autoRemediations: number;
  avgExecutionTimeMs: number;
}

interface ComplianceAgent {
  id: string;
  name: string;
  description: string;
  type: string;
  status: "active" | "paused" | "error";
  schedule: string;
  lastRun: string | null;
  nextRun: string | null;
  config: Record<string, unknown>;
  metrics: AgentMetrics;
  hostedRegion?: string;
  sovereigntyComplianceStatus?: "compliant" | "warning" | "prohibited";
}

interface AgentAlert {
  id: string;
  agentId: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  detectedAt: string;
  status: "new" | "acknowledged" | "resolved" | "dismissed";
  recommendedActions: string[];
  autoRemediationAvailable: boolean;
}

interface AggregateMetrics {
  totalAgents: number;
  activeAgents: number;
  pausedAgents: number;
  errorAgents: number;
  totalRuns: number;
  totalIssuesDetected: number;
  totalActionsRecommended: number;
  totalAutoRemediations: number;
  avgExecutionTimeMs: number;
  alertsByServerity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  alertsByStatus: {
    new: number;
    acknowledged: number;
    resolved: number;
    dismissed: number;
  };
}

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "paused":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    case "error":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function getSovereigntyColor(status: string) {
  switch (status) {
    case "compliant":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200/50";
    case "warning":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/50";
    case "prohibited":
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-200/50";
    default:
      return "bg-sky-500/10 text-sky-600 dark:text-sky-400";
  }
}

function getSeverityColor(severity: string) {
  switch (severity) {
    case "critical":
      return "destructive";
    case "high":
      return "destructive";
    case "medium":
      return "secondary";
    case "low":
      return "outline";
    default:
      return "secondary";
  }
}

function getAgentIcon(type: string) {
  switch (type) {
    case "breach_sentinel":
      return Shield;
    case "risk_assessment":
      return Target;
    case "control_drift":
      return Activity;
    case "policy_monitor":
      return Eye;
    case "vendor_risk":
      return AlertTriangle;
    default:
      return Bot;
  }
}

function AgentCard({
  agent,
  onRun,
  onToggle,
  isRunning,
  isToggling,
}: {
  agent: ComplianceAgent;
  onRun: () => void;
  onToggle: () => void;
  isRunning: boolean;
  isToggling: boolean;
}) {
  const Icon = getAgentIcon(agent.type);

  return (
    <Card data-testid={`card-agent-${agent.id}`}>
      {" "}
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-2">
        {" "}
        <div className="flex items-start gap-3">
          {" "}
          <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
            {" "}
            <Icon className="w-5 h-5 text-primary" />{" "}
          </div>{" "}
          <div className="space-y-1">
            {" "}
            <CardTitle className="text-base">{agent.name}</CardTitle>{" "}
            <div className="flex flex-wrap gap-1">
              {" "}
              <Badge
                variant="outline"
                className={getStatusColor(agent.status)}
                data-testid={`badge-status-${agent.id}`}
              >
                {" "}
                {agent.status}
              </Badge>{" "}
              {agent.sovereigntyComplianceStatus && (
                <Badge
                  variant="outline"
                  className={getSovereigntyColor(agent.sovereigntyComplianceStatus)}
                  data-testid={`badge-sovereignty-${agent.id}`}
                >
                  {" "}
                  {agent.sovereigntyComplianceStatus}
                </Badge>
              )}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Switch
            checked={agent.status === "active"}
            onCheckedChange={onToggle}
            disabled={isToggling}
            data-testid={`switch-toggle-${agent.id}`}
          />{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <CardDescription className="text-sm">{agent.description}</CardDescription>{" "}
        <div className="grid grid-cols-2 gap-4 text-sm">
          {" "}
          <div className="space-y-1">
            {" "}
            <p className="text-muted-foreground">Last Run</p>{" "}
            <p className="font-medium" data-testid={`text-lastrun-${agent.id}`}>
              {" "}
              {agent.lastRun
                ? formatDistanceToNow(new Date(agent.lastRun), { addSuffix: true })
                : "Never"}
            </p>{" "}
          </div>{" "}
          <div className="space-y-1">
            {" "}
            <p className="text-muted-foreground">Findings</p>{" "}
            <p className="font-medium" data-testid={`text-findings-${agent.id}`}>
              {" "}
              {agent.metrics.issuesDetected}
            </p>{" "}
          </div>{" "}
          <div className="space-y-1">
            {" "}
            <p className="text-muted-foreground">Region</p>{" "}
            <p className="font-medium text-xs font-mono">{agent.hostedRegion || "Global"}</p>{" "}
          </div>{" "}
          <div className="space-y-1">
            {" "}
            <p className="text-muted-foreground">Auto Remediations</p>{" "}
            <p className="font-medium">{agent.metrics.autoRemediations}</p>{" "}
          </div>{" "}
        </div>{" "}
        <Button
          onClick={onRun}
          disabled={isRunning || agent.status !== "active"}
          className="w-full gap-2"
          data-testid={`button-run-${agent.id}`}
        >
          {" "}
          {isRunning ? (
            <>
              {" "}
              <RefreshCw className="w-4 h-4 animate-spin" /> Running...
            </>
          ) : (
            <>
              {" "}
              <Play className="w-4 h-4" /> Run Now
            </>
          )}
        </Button>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function AlertRow({
  alert,
  onAcknowledge,
  onResolve,
  onDismiss,
  isPending,
}: {
  alert: AgentAlert;
  onAcknowledge: () => void;
  onResolve: () => void;
  onDismiss: () => void;
  isPending: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-3 p-4 border rounded-md"
      data-testid={`alert-row-${alert.id}`}
    >
      {" "}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Badge
            variant={getSeverityColor(alert.severity) as any}
            data-testid={`badge-severity-${alert.id}`}
          >
            {" "}
            {alert.severity}
          </Badge>{" "}
          <Badge variant="outline" data-testid={`badge-alert-status-${alert.id}`}>
            {" "}
            {alert.status}
          </Badge>{" "}
          <span
            className="text-xs text-muted-foreground"
            data-testid={`text-timestamp-${alert.id}`}
          >
            {" "}
            {formatDistanceToNow(new Date(alert.detectedAt), { addSuffix: true })}
          </span>{" "}
        </div>{" "}
        {alert.autoRemediationAvailable && (
          <Badge variant="secondary" className="gap-1">
            {" "}
            <Zap className="w-3 h-3" /> Auto-fix available
          </Badge>
        )}
      </div>{" "}
      <div>
        {" "}
        <h4 className="font-medium text-sm">{alert.title}</h4>{" "}
        <p
          className="text-sm text-muted-foreground mt-1"
          data-testid={`text-description-${alert.id}`}
        >
          {" "}
          {alert.description}
        </p>{" "}
      </div>{" "}
      {alert.status === "new" && (
        <div className="flex flex-wrap gap-2">
          {" "}
          <Button
            size="sm"
            variant="outline"
            onClick={onAcknowledge}
            disabled={isPending}
            className="gap-1"
            data-testid={`button-acknowledge-${alert.id}`}
          >
            {" "}
            <Eye className="w-3 h-3" /> Acknowledge
          </Button>{" "}
          <Button
            size="sm"
            variant="outline"
            onClick={onResolve}
            disabled={isPending}
            className="gap-1"
            data-testid={`button-resolve-${alert.id}`}
          >
            {" "}
            <CheckCircle2 className="w-3 h-3" /> Resolve
          </Button>{" "}
          <Button
            size="sm"
            variant="ghost"
            onClick={onDismiss}
            disabled={isPending}
            className="gap-1"
            data-testid={`button-dismiss-${alert.id}`}
          >
            {" "}
            <XCircle className="w-3 h-3" /> Dismiss
          </Button>{" "}
        </div>
      )}
      {alert.status === "acknowledged" && (
        <div className="flex flex-wrap gap-2">
          {" "}
          <Button
            size="sm"
            variant="outline"
            onClick={onResolve}
            disabled={isPending}
            className="gap-1"
            data-testid={`button-resolve-${alert.id}`}
          >
            {" "}
            <CheckCircle2 className="w-3 h-3" /> Resolve
          </Button>{" "}
        </div>
      )}
    </div>
  );
}

export default function AutonomousAgents() {
  const { toast } = useToast();
  const [runningAgents, setRunningAgents] = useState<Set<string>>(new Set());
  const [togglingAgents, setTogglingAgents] = useState<Set<string>>(new Set());
  const [pendingAlerts, setPendingAlerts] = useState<Set<string>>(new Set());

  const {
    data: agentsData,
    isLoading: agentsLoading,
    isError: agentsError,
  } = useQuery<{ success: boolean; data: ComplianceAgent[] }>({
    queryKey: ["/api/agents"],
  });

  const {
    data: alertsData,
    isLoading: alertsLoading,
    isError: alertsError,
  } = useQuery<{ success: boolean; data: AgentAlert[] }>({
    queryKey: ["/api/agents/alerts/all"],
  });

  const {
    data: metricsData,
    isLoading: metricsLoading,
    isError: metricsError,
  } = useQuery<{ success: boolean; data: AggregateMetrics }>({
    queryKey: ["/api/agents/metrics/aggregate"],
  });

  const { data: llmStatsData } = useQuery<{
    success: boolean;
    data: {
      totalCalls: number;
      llmCalls: number;
      cacheHits: number;
      rateLimited: number;
      fallbacks: number;
      lastCallAt: string | null;
      cacheSize: number;
      bucketCapacity: number;
      tokensRemaining: number;
    };
  }>({
    queryKey: ["/api/agents/llm/usage-stats"],
    refetchInterval: 30000,
  });

  const runAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      setRunningAgents((prev) => new Set(prev).add(agentId));
      const res = await apiRequest("POST", `/api/agents/${agentId}/run`);
      return res.json();
    },
    onSuccess: (_, agentId) => {
      setRunningAgents((prev) => {
        const next = new Set(prev);
        next.delete(agentId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/alerts/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/metrics/aggregate"] });
      toast({ title: "Agent run completed", description: "The agent has finished executing." });
    },
    onError: async (error: any, agentId) => {
      let errorMessage = "Failed to run agent.";
      let title = "Error";

      try {
        const data = await error.json();
        if (data.error === "SOVEREIGNTY_VIOLATION") {
          title = "Sovereignty Violation";
          errorMessage = data.message || "Regional compliance block prevented this action.";
        }
      } catch (e) {}

      setRunningAgents((prev) => {
        const next = new Set(prev);
        next.delete(agentId);
        return next;
      });

      toast({
        title,
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const toggleAgentMutation = useMutation({
    mutationFn: async ({ agentId, status }: { agentId: string; status: "active" | "paused" }) => {
      setTogglingAgents((prev) => new Set(prev).add(agentId));
      const res = await apiRequest("PATCH", `/api/agents/${agentId}/status`, { status });
      return res.json();
    },
    onSuccess: (_, { agentId }) => {
      setTogglingAgents((prev) => {
        const next = new Set(prev);
        next.delete(agentId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      toast({ title: "Agent status updated" });
    },
    onError: (error, { agentId }) => {
      setTogglingAgents((prev) => {
        const next = new Set(prev);
        next.delete(agentId);
        return next;
      });
      toast({
        title: "Error",
        description: "Failed to update agent status.",
        variant: "destructive",
      });
    },
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      setPendingAlerts((prev) => new Set(prev).add(alertId));
      const res = await apiRequest("POST", `/api/agents/alerts/${alertId}/acknowledge`);
      return res.json();
    },
    onSuccess: (_, alertId) => {
      setPendingAlerts((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/alerts/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/metrics/aggregate"] });
      toast({ title: "Alert acknowledged" });
    },
    onError: (_, alertId) => {
      setPendingAlerts((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
      toast({
        title: "Error",
        description: "Failed to acknowledge alert.",
        variant: "destructive",
      });
    },
  });

  const resolveAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      setPendingAlerts((prev) => new Set(prev).add(alertId));
      const res = await apiRequest("POST", `/api/agents/alerts/${alertId}/resolve`);
      return res.json();
    },
    onSuccess: (_, alertId) => {
      setPendingAlerts((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/alerts/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/metrics/aggregate"] });
      toast({ title: "Alert resolved" });
    },
    onError: (_, alertId) => {
      setPendingAlerts((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
      toast({ title: "Error", description: "Failed to resolve alert.", variant: "destructive" });
    },
  });

  const dismissAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      setPendingAlerts((prev) => new Set(prev).add(alertId));
      const res = await apiRequest("POST", `/api/agents/alerts/${alertId}/dismiss`);
      return res.json();
    },
    onSuccess: (_, alertId) => {
      setPendingAlerts((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/alerts/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/agents/metrics/aggregate"] });
      toast({ title: "Alert dismissed" });
    },
    onError: (_, alertId) => {
      setPendingAlerts((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
      toast({ title: "Error", description: "Failed to dismiss alert.", variant: "destructive" });
    },
  });

  const agents = agentsData?.data || [];
  const alerts = alertsData?.data || [];
  const metrics = metricsData?.data;

  const openAlerts = alerts.filter((a) => a.status === "new" || a.status === "acknowledged").length;
  const resolvedAlerts = alerts.filter((a) => a.status === "resolved").length;
  const complianceImprovement = metrics
    ? Math.round((metrics.totalAutoRemediations / Math.max(metrics.totalIssuesDetected, 1)) * 100)
    : 0;

  return (
    <div className="space-y-6" data-testid="page-autonomous-agents">
      {" "}
      <div className="flex flex-col gap-2">
        {" "}
        <h1 className="text-2xl font-bold">Autonomous Compliance Agents</h1>{" "}
        <p className="text-muted-foreground">
          Intelligent agents continuously monitor your compliance
        </p>{" "}
      </div>{" "}
      <AIActivityBanner />{" "}
      <section className="space-y-4" data-testid="section-metrics">
        {" "}
        <h2 className="text-lg font-semibold">Metrics Overview</h2>{" "}
        {metricsLoading ? (
          <StatGrid>
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </StatGrid>
        ) : metrics ? (
          <StatGrid>
            {" "}
            <RoundedStatCard
              label="Total Findings"
              value={metrics.totalIssuesDetected.toLocaleString()}
              icon={AlertTriangle}
              subtitle="Issues detected by all agents"
              testId="stat-total-findings"
            />{" "}
            <RoundedStatCard
              label="Open Alerts"
              value={`${openAlerts} / ${resolvedAlerts} resolved`}
              icon={AlertCircle}
              subtitle="Active vs resolved alerts"
              testId="stat-open-alerts"
            />{" "}
            <RoundedStatCard
              label="Avg Detection Time"
              value={`${Math.round(metrics.avgExecutionTimeMs / 1000)}s`}
              icon={Clock}
              subtitle="Average agent execution time"
              testId="stat-detection-time"
            />{" "}
            <RoundedStatCard
              label="Compliance Improvement"
              value={`${complianceImprovement}%`}
              icon={TrendingUp}
              subtitle="Auto-remediation rate"
              testId="stat-compliance-improvement"
            />{" "}
          </StatGrid>
        ) : null}
      </section>{" "}
      {llmStatsData?.data && (
        <section className="space-y-4" data-testid="section-llm-stats">
          {" "}
          <h2 className="text-lg font-semibold">AI Analysis Engine</h2>{" "}
          <StatGrid>
            {" "}
            <RoundedStatCard
              label="LLM Calls"
              value={llmStatsData.data.llmCalls.toString()}
              icon={Brain}
              subtitle={`${llmStatsData.data.totalCalls} total analysis requests`}
              testId="stat-llm-calls"
            />{" "}
            <RoundedStatCard
              label="Cache Hits"
              value={llmStatsData.data.cacheHits.toString()}
              icon={Database}
              subtitle={`${llmStatsData.data.cacheSize} cached entries`}
              testId="stat-cache-hits"
            />{" "}
            <RoundedStatCard
              label="Rate Limited"
              value={llmStatsData.data.rateLimited.toString()}
              icon={Clock}
              subtitle={`${llmStatsData.data.tokensRemaining}/${llmStatsData.data.bucketCapacity} tokens remaining`}
              testId="stat-rate-limited"
            />{" "}
            <RoundedStatCard
              label="Fallbacks"
              value={llmStatsData.data.fallbacks.toString()}
              icon={AlertCircle}
              subtitle={
                llmStatsData.data.lastCallAt
                  ? `Last call: ${formatDistanceToNow(new Date(llmStatsData.data.lastCallAt), { addSuffix: true })}`
                  : "No calls yet"
              }
              testId="stat-fallbacks"
            />{" "}
          </StatGrid>{" "}
        </section>
      )}
      <section className="space-y-4" data-testid="section-agents">
        {" "}
        <h2 className="text-lg font-semibold">Agent Cards</h2>{" "}
        {agentsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {agents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onRun={() => runAgentMutation.mutate(agent.id)}
                onToggle={() =>
                  toggleAgentMutation.mutate({
                    agentId: agent.id,
                    status: agent.status === "active" ? "paused" : "active",
                  })
                }
                isRunning={runningAgents.has(agent.id)}
                isToggling={togglingAgents.has(agent.id)}
              />
            ))}
          </div>
        )}
      </section>{" "}
      <section className="space-y-4" data-testid="section-alerts">
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {" "}
          <h2 className="text-lg font-semibold">Recent Alerts</h2>{" "}
          {metrics && (
            <div className="flex flex-wrap gap-2">
              {" "}
              <Badge variant="destructive" className="gap-1">
                {" "}
                <AlertCircle className="w-3 h-3" /> {metrics.alertsByServerity.critical} Critical
              </Badge>{" "}
              <Badge variant="destructive" className="gap-1">
                {" "}
                {metrics.alertsByServerity.high} High
              </Badge>{" "}
              <Badge variant="secondary" className="gap-1">
                {" "}
                {metrics.alertsByServerity.medium} Medium
              </Badge>{" "}
              <Badge variant="outline" className="gap-1">
                {" "}
                {metrics.alertsByServerity.low} Low
              </Badge>{" "}
            </div>
          )}
        </div>{" "}
        {alertsLoading ? (
          <div className="space-y-3">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <Card>
            {" "}
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              {" "}
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-4" />{" "}
              <h3 className="text-lg font-medium">No Active Alerts</h3>{" "}
              <p className="text-muted-foreground">All systems are operating normally.</p>{" "}
            </CardContent>{" "}
          </Card>
        ) : (
          <div className="space-y-3">
            {" "}
            {alerts.slice(0, 10).map((alert) => (
              <AlertRow
                key={alert.id}
                alert={alert}
                onAcknowledge={() => acknowledgeAlertMutation.mutate(alert.id)}
                onResolve={() => resolveAlertMutation.mutate(alert.id)}
                onDismiss={() => dismissAlertMutation.mutate(alert.id)}
                isPending={pendingAlerts.has(alert.id)}
              />
            ))}
          </div>
        )}
      </section>{" "}
    </div>
  );
}
