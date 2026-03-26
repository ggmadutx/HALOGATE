import { Suspense } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { AIActivityBanner } from "@/components/operations/AIActivityBanner";
import { AIActionQueue } from "@/components/operations/AIActionQueue";
import { WorkflowProgressDashboard } from "@/components/dashboard/WorkflowProgressDashboard";
import type { WorkflowInstance } from "@/components/dashboard/WorkflowProgressDashboard";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import {
  Activity,
  Bot,
  CheckCircle,
  Clock,
  FileText,
  Gauge,
  Loader2,
  Play,
  RefreshCw,
  Shield,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

interface AutomationSummaryData {
  totalEvidence: number;
  expiringEvidence: number;
  expiredEvidence: number;
  activeAlerts: number;
  overdueTasksCount: number;
  healthScore: number;
  automationRate: number;
}

interface AgentMetricsData {
  totalAgents: number;
  activeAgents: number;
  tasksCompleted: number;
  avgResponseTime: number;
}

function unwrap<T>(raw: ApiEnvelope<T> | T | undefined): T | undefined {
  if (!raw) return undefined;
  if (typeof raw === "object" && "success" in raw && "data" in raw) {
    return (raw as ApiEnvelope<T>).data;
  }
  return raw as T;
}

function QuickActionButton({
  icon: Icon,
  label,
  description,
  onClick,
  isPending,
  variant = "outline",
}: {
  icon: typeof Shield;
  label: string;
  description: string;
  onClick: () => void;
  isPending?: boolean;
  variant?: "outline" | "default";
}) {
  return (
    <Button
      variant={variant}
      className="h-auto py-3 px-4 flex flex-col items-start gap-1 w-full text-left"
      onClick={onClick}
      disabled={isPending}
      data-testid={`quick-action-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="flex items-center gap-2 w-full">
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <span className="text-xs text-muted-foreground font-normal">{description}</span>
    </Button>
  );
}

function StatusCards() {
  const { data: summaryRaw, isLoading: summaryLoading } = useQuery<ApiEnvelope<AutomationSummaryData> | AutomationSummaryData>({
    queryKey: ["/api/automation/summary"],
  });

  const { data: agentMetricsRaw, isLoading: agentsLoading } = useQuery<ApiEnvelope<AgentMetricsData> | AgentMetricsData>({
    queryKey: ["/api/agents/metrics/aggregate"],
  });

  if (summaryLoading || agentsLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const summary = unwrap<AutomationSummaryData>(summaryRaw);
  const agentMetrics = unwrap<AgentMetricsData>(agentMetricsRaw);
  const healthScore = summary?.healthScore ?? 0;
  const automationRate = summary?.automationRate ?? 0;
  const activeAgents = agentMetrics?.activeAgents ?? 0;
  const activeAlerts = summary?.activeAlerts ?? 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="status-cards">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Gauge className="h-4 w-4" />
            <span className="text-xs font-medium">Health Score</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{healthScore}%</span>
            <TrendingUp className="h-4 w-4 text-green-500 mb-1" />
          </div>
          <Progress value={healthScore} className="mt-2 h-1.5" />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Zap className="h-4 w-4" />
            <span className="text-xs font-medium">Automation Rate</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{automationRate}%</span>
          </div>
          <Progress value={automationRate} className="mt-2 h-1.5" />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Bot className="h-4 w-4" />
            <span className="text-xs font-medium">Active Agents</span>
          </div>
          <span className="text-2xl font-bold">{activeAgents}</span>
          <p className="text-xs text-muted-foreground mt-1">
            of {agentMetrics?.totalAgents ?? 0} total
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Activity className="h-4 w-4" />
            <span className="text-xs font-medium">Active Alerts</span>
          </div>
          <span className={cn("text-2xl font-bold", activeAlerts > 0 ? "text-amber-500" : "text-green-500")}>
            {activeAlerts}
          </span>
          <p className="text-xs text-muted-foreground mt-1">
            {activeAlerts === 0 ? "All clear" : "need attention"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickActionsPanel() {
  const { toast } = useToast();

  const scanMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/automation/actions/execute", {
        actionType: "create_task",
        targetId: "compliance-scan-all",
        context: { scope: "full_assessment" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation/summary"] });
      toast({ title: "Compliance scan initiated", description: "Running full compliance assessment..." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start compliance scan.", variant: "destructive" });
    },
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/automation/actions/execute", {
        actionType: "renew_evidence",
        targetId: "expiring-evidence-batch",
        context: { scope: "expiring" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation/summary"] });
      toast({ title: "Evidence refresh started", description: "Refreshing expiring evidence items..." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to refresh evidence.", variant: "destructive" });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reports/generate", {
        reportType: "compliance_summary",
        format: "pdf",
        filters: [],
        columns: [],
      });
    },
    onSuccess: () => {
      toast({ title: "Report generation started", description: "Your executive summary is being prepared." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate report.", variant: "destructive" });
    },
  });

  return (
    <Card data-testid="quick-actions-panel">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Quick Actions
        </CardTitle>
        <CardDescription>One-click operations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <QuickActionButton
          icon={Shield}
          label="Run Compliance Scan"
          description="Full assessment across all frameworks"
          onClick={() => scanMutation.mutate()}
          isPending={scanMutation.isPending}
        />
        <QuickActionButton
          icon={RefreshCw}
          label="Refresh Evidence"
          description="Update expiring evidence items"
          onClick={() => refreshMutation.mutate()}
          isPending={refreshMutation.isPending}
        />
        <QuickActionButton
          icon={FileText}
          label="Executive Summary"
          description="Generate compliance status report"
          onClick={() => reportMutation.mutate()}
          isPending={reportMutation.isPending}
        />
        <div className="pt-2 border-t">
          <Link href="/automation-hub">
            <Button variant="ghost" className="w-full justify-start text-sm gap-2" data-testid="link-automation-hub">
              <Zap className="h-4 w-4" />
              Open Automation Hub
            </Button>
          </Link>
          <Link href="/autonomous-agents">
            <Button variant="ghost" className="w-full justify-start text-sm gap-2" data-testid="link-autonomous-agents">
              <Bot className="h-4 w-4" />
              Manage Agents
            </Button>
          </Link>
          <Link href="/ai-assistant">
            <Button variant="ghost" className="w-full justify-start text-sm gap-2" data-testid="link-ai-assistant">
              <Sparkles className="h-4 w-4" />
              AI Assistant
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

interface DbWorkflowInstance {
  id: number;
  workflowDefinitionId: number;
  name: string;
  status: string;
  currentStepId: string | null;
  startedBy: string | null;
  startedAt: string | null;
  completedAt: string | null;
  stepExecutions?: Array<{ assignedTo?: string; status?: string }>;
}

function mapDbToUiInstance(inst: DbWorkflowInstance): WorkflowInstance {
  const steps = inst.stepExecutions || [];
  const completedSteps = steps.filter(s => s.status === "completed").length;
  return {
    id: String(inst.id),
    workflowId: String(inst.workflowDefinitionId || inst.id),
    workflowName: inst.name || "Unnamed Workflow",
    status: (inst.status === "in_progress" || inst.status === "pending" || inst.status === "completed" || inst.status === "failed" || inst.status === "cancelled") ? inst.status as WorkflowInstance["status"] : "pending",
    currentStep: completedSteps,
    totalSteps: Math.max(steps.length, 1),
    assignedTo: steps[0]?.assignedTo || inst.startedBy || "Unassigned",
    startedAt: inst.startedAt || new Date().toISOString(),
    dueDate: undefined,
    priority: "medium",
    slaBreached: false,
  };
}

function WorkflowProgressSection() {
  const { data: response, isLoading } = useQuery<{ instances: DbWorkflowInstance[]; total: number }>({
    queryKey: ["/api/workflows/instances"],
  });

  if (isLoading) {
    return <TabLoadingFallback />;
  }

  const instances = Array.isArray(response?.instances) ? response.instances : [];
  const mapped = instances.map(mapDbToUiInstance);
  return (
    <WorkflowProgressDashboard workflowInstances={mapped} />
  );
}

export default function OperationsCommandCenter() {
  return (
    <div className="space-y-6" data-testid="page-operations-command-center">
      <div>
        <PageBreadcrumb
          items={[
            { label: "Dashboard", href: "/" },
            { label: "Operations Command Center" },
          ]}
        />
        <h1 className="text-3xl font-semibold mt-2" data-testid="title-operations-center">
          Operations Command Center
        </h1>
        <p className="text-muted-foreground mt-1">
          Unified view of AI agents, automations, and compliance workflows
        </p>
      </div>

      <AIActivityBanner variant="full" />

      <StatusCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AIActionQueue showHeader />
            </Suspense>
          </ErrorBoundary>

          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Workflow Progress
                  </CardTitle>
                  <CardDescription>Active compliance and operational workflows</CardDescription>
                </CardHeader>
                <CardContent>
                  <WorkflowProgressSection />
                </CardContent>
              </Card>
            </Suspense>
          </ErrorBoundary>
        </div>

        <div>
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <QuickActionsPanel />
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}
