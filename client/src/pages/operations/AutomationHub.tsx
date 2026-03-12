import { Suspense } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Database,
  FileCheck,
  FileWarning,
  Gauge,
  Globe,
  GraduationCap,
  Link2,
  Minus,
  PenTool,
  Play,
  RefreshCw,
  Shield,
  ShieldAlert,
  Sparkles,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { AutomationStudioContent } from "./AutomationStudio";
import UnifiedActivityFeed from "@/components/platform/UnifiedActivityFeed";
import CascadeWorkflowPanel from "@/components/platform/CascadeWorkflowPanel";
import SmartAssignmentDashboard from "@/components/platform/SmartAssignmentDashboard";
import { AutomationRulesManagerContent } from "./AutomationRulesManager";
import { WorkflowBuilderContent } from "./WorkflowBuilder";

interface AutomationSummary {
  totalEvidence: number;
  expiringEvidence: number;
  expiredEvidence: number;
  activeAlerts: number;
  pendingRegulatoryChanges: number;
  overdueTasksCount: number;
  upcomingAudits: number;
  onChainAlertsCount: number;
  vendorAssessmentsOverdue: number;
  trainingOverdue: number;
  healthScore: number;
  automationRate: number;
}

function SummaryCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-12" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ContentSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-8 w-20" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critical":
      return <Badge variant="destructive" data-testid="badge-severity-critical">Critical</Badge>;
    case "high":
      return <Badge variant="destructive" data-testid="badge-severity-high">High</Badge>;
    case "warning":
    case "medium":
      return <Badge variant="secondary" data-testid="badge-severity-medium">Medium</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-severity-low">Low</Badge>;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "expired":
    case "overdue":
    case "failed":
    case "escalated":
      return <Badge variant="destructive" data-testid={`badge-status-${status}`}>{status.replace("_", " ")}</Badge>;
    case "expiring_soon":
    case "due":
    case "pending":
    case "reviewing":
      return <Badge variant="secondary" data-testid={`badge-status-${status}`}>{status.replace("_", " ")}</Badge>;
    case "valid":
    case "completed":
    case "passed":
    case "cleared":
      return <Badge variant="outline" className="text-green-600 border-green-600" data-testid={`badge-status-${status}`}>{status.replace("_", " ")}</Badge>;
    default:
      return <Badge variant="outline" data-testid={`badge-status-${status}`}>{status.replace("_", " ")}</Badge>;
  }
}

function TrendIcon({ direction }: { direction: "up" | "down" | "stable" }) {
  if (direction === "up") return <TrendingUp className="h-4 w-4 text-green-500" />;
  if (direction === "down") return <TrendingDown className="h-4 w-4 text-red-500" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

function AutomationDashboardContent() {
  const { data: summaryData, isLoading: summaryLoading } = useQuery<{ success: boolean; data: AutomationSummary }>({
    queryKey: ["/api/automation/summary"],
  });

  const { data: evidenceData, isLoading: evidenceLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/evidence-freshness"],
  });

  const { data: healthAlertsData, isLoading: healthAlertsLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/health-alerts"],
  });

  const { data: regulatoryData, isLoading: regulatoryLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/regulatory-changes"],
  });

  const { data: onChainData, isLoading: onChainLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/onchain-alerts"],
  });

  const { data: recurringData, isLoading: recurringLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/recurring-tasks"],
  });

  const { data: vendorData, isLoading: vendorLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/vendor-assessments"],
  });

  const { data: policyData, isLoading: policyLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/policy-reviews"],
  });

  const { data: trainingData, isLoading: trainingLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/training-assignments"],
  });

  const { data: incidentData, isLoading: incidentLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/incident-patterns"],
  });

  const { data: auditScheduleData, isLoading: auditScheduleLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/audit-schedules"],
  });

  const { data: riskData, isLoading: riskLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/risk-predictions"],
  });

  const { data: controlTestsData, isLoading: controlTestsLoading } = useQuery<{ success: boolean; data: any[] }>({
    queryKey: ["/api/automation/control-tests"],
  });

  const { data: impactData, isLoading: impactLoading } = useQuery<{ success: boolean; data: any }>({
    queryKey: ["/api/automation/impact-summary"],
  });

  const { toast } = useToast();

  const executeActionMutation = useMutation({
    mutationFn: async ({ actionType, targetId, context }: { actionType: string; targetId: string; context?: any }) => {
      return apiRequest("POST", "/api/automation/actions/execute", { actionType, targetId, context });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation/impact-summary"] });
    },
  });

  const seedRulesMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/automation/rules/seed");
    },
    onSuccess: async (response: any) => {
      const result = await response.json();
      queryClient.invalidateQueries({ queryKey: ["/api/automation/impact-summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/summary"] });
      toast({
        title: result.data?.seeded ? "Rules Seeded" : "Rules Already Exist",
        description: result.data?.seeded
          ? `${result.data.rulesCount} automation rules created with ${result.data.logsCount} sample logs.`
          : `${result.data?.rulesCount} rules already configured.`,
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to seed automation rules.", variant: "destructive" });
    },
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      return apiRequest("POST", `/api/automation/health-alerts/${alertId}/acknowledge`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation/health-alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/summary"] });
    },
  });

  const completeTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return apiRequest("POST", `/api/automation/recurring-tasks/${taskId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation/recurring-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/summary"] });
    },
  });

  const summary = summaryData?.data;
  const evidence = evidenceData?.data || [];
  const healthAlerts = healthAlertsData?.data || [];
  const regulatoryChanges = regulatoryData?.data || [];
  const onChainAlerts = onChainData?.data || [];
  const recurringTasks = recurringData?.data || [];
  const vendorAssessments = vendorData?.data || [];
  const policyReviews = policyData?.data || [];
  const trainingAssignments = trainingData?.data || [];
  const incidentPatterns = incidentData?.data || [];
  const auditSchedules = auditScheduleData?.data || [];
  const riskPredictions = riskData?.data || [];
  const controlTests = controlTestsData?.data || [];

  return (
    <div className="p-6 space-y-6" data-testid="page-automation-hub">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="title-automation-hub">
            Automation Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Centralized view of all compliance automation features and alerts
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => seedRulesMutation.mutate()}
          disabled={seedRulesMutation.isPending}
          data-testid="button-seed-rules"
        >
          <Database className="h-4 w-4 mr-1" />
          {seedRulesMutation.isPending ? "Seeding..." : "Seed Rules"}
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {summaryLoading ? (
          <>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SummaryCardSkeleton key={i} />
            ))}
          </>
        ) : (
          <>
            <Card data-testid="card-health-score">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-500/10">
                    <Gauge className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Health Score</p>
                    <p className="text-xl font-semibold" data-testid="text-health-score">{summary?.healthScore || 0}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-expiring-evidence">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-yellow-500/10">
                    <FileWarning className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expiring Evidence</p>
                    <p className="text-xl font-semibold" data-testid="text-expiring-evidence">{summary?.expiringEvidence || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-active-alerts">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-red-500/10">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Active Alerts</p>
                    <p className="text-xl font-semibold" data-testid="text-active-alerts">{summary?.activeAlerts || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-overdue-tasks">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-orange-500/10">
                    <Clock className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Overdue Tasks</p>
                    <p className="text-xl font-semibold" data-testid="text-overdue-tasks">{summary?.overdueTasksCount || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-upcoming-audits">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-500/10">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Upcoming Audits</p>
                    <p className="text-xl font-semibold" data-testid="text-upcoming-audits">{summary?.upcomingAudits || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-automation-rate">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-purple-500/10">
                    <Zap className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Automation Rate</p>
                    <p className="text-xl font-semibold" data-testid="text-automation-rate">{summary?.automationRate || 0}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="space-y-4" data-testid="section-impact-summary">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-500" />
          Automation Impact
        </h2>
        {impactLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <SummaryCardSkeleton key={i} />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card data-testid="card-tasks-auto-completed">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-green-500/10">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Tasks Auto-Completed</p>
                      <p className="text-xl font-semibold" data-testid="text-tasks-auto-completed">
                        {impactData?.data?.tasksAutoCompletedThisMonth || 0}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {impactData?.data?.tasksAutoCompleted || 0} total
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-hours-saved">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-blue-500/10">
                      <Timer className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Hours Saved</p>
                      <p className="text-xl font-semibold" data-testid="text-hours-saved">
                        {impactData?.data?.hoursEstimatedSavedThisMonth || 0}h
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {impactData?.data?.hoursEstimatedSaved || 0}h total
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-success-rate">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-emerald-500/10">
                      <Target className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Success Rate</p>
                      <p className="text-xl font-semibold" data-testid="text-success-rate">
                        {impactData?.data?.successRate || 0}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-active-rules">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-purple-500/10">
                      <Play className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Active Rules</p>
                      <p className="text-xl font-semibold" data-testid="text-active-rules">
                        {impactData?.data?.activeRulesCount || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card data-testid="card-top-automations">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Top Automations</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {(impactData?.data?.topAutomations || []).slice(0, 3).map((auto: any, i: number) => (
                      <div key={i} className="flex items-center justify-between gap-2" data-testid={`top-automation-${i}`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-medium text-muted-foreground w-4">{i + 1}.</span>
                          <span className="text-sm truncate">{auto.name}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs text-muted-foreground">{auto.executions} runs</span>
                          <Badge variant="outline" className="text-xs">{auto.hoursSaved}h saved</Badge>
                        </div>
                      </div>
                    ))}
                    {(!impactData?.data?.topAutomations || impactData.data.topAutomations.length === 0) && (
                      <p className="text-sm text-muted-foreground">No automation rules configured. Create a rule to begin automating compliance workflows.</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-recent-activity">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {(impactData?.data?.recentActivity || []).slice(0, 5).map((activity: any) => (
                      <div key={activity.id} className="flex items-start justify-between gap-2" data-testid={`recent-activity-${activity.id}`}>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium truncate">{activity.ruleName}</span>
                            {activity.success ? (
                              <Badge variant="outline" className="text-xs text-green-600 border-green-600" data-testid={`activity-badge-success-${activity.id}`}>Success</Badge>
                            ) : (
                              <Badge variant="destructive" className="text-xs" data-testid={`activity-badge-failed-${activity.id}`}>Failed</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{activity.action}</p>
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                        </span>
                      </div>
                    ))}
                    {(!impactData?.data?.recentActivity || impactData.data.recentActivity.length === 0) && (
                      <p className="text-sm text-muted-foreground">No recent activity. Seed rules to get started.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>

      <Tabs defaultValue="evidence" className="space-y-4">
        <TabsList className="flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="evidence" data-testid="tab-evidence">Evidence</TabsTrigger>
          <TabsTrigger value="health" data-testid="tab-health">Health Alerts</TabsTrigger>
          <TabsTrigger value="regulatory" data-testid="tab-regulatory">Regulatory</TabsTrigger>
          <TabsTrigger value="onchain" data-testid="tab-onchain">On-Chain</TabsTrigger>
          <TabsTrigger value="tasks" data-testid="tab-tasks">Tasks</TabsTrigger>
          <TabsTrigger value="vendor" data-testid="tab-vendor">Vendors</TabsTrigger>
          <TabsTrigger value="policy" data-testid="tab-policy">Policies</TabsTrigger>
          <TabsTrigger value="training" data-testid="tab-training">Training</TabsTrigger>
          <TabsTrigger value="incidents" data-testid="tab-incidents">Incidents</TabsTrigger>
          <TabsTrigger value="audits" data-testid="tab-audits">Audits</TabsTrigger>
          <TabsTrigger value="risk" data-testid="tab-risk">Risk</TabsTrigger>
          <TabsTrigger value="controls" data-testid="tab-controls">Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="evidence" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Evidence Freshness Monitoring
              </CardTitle>
              <CardDescription>Track expiring and expired compliance evidence</CardDescription>
            </CardHeader>
            <CardContent>
              {evidenceLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {evidence.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-md border"
                        data-testid={`evidence-item-${item.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate" data-testid={`evidence-name-${item.id}`}>{item.evidenceName}</span>
                            {getStatusBadge(item.status)}
                            <Badge variant="outline" data-testid={`evidence-framework-${item.id}`}>{item.framework}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {item.daysUntilExpiry > 0
                              ? `Expires in ${item.daysUntilExpiry} days`
                              : `Expired ${Math.abs(item.daysUntilExpiry)} days ago`}
                          </p>
                          {item.renewalAction && (
                            <p className="text-xs text-muted-foreground mt-1">{item.renewalAction}</p>
                          )}
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          data-testid={`button-renew-${item.id}`}
                          disabled={executeActionMutation.isPending}
                          onClick={() => {
                            executeActionMutation.mutate(
                              { actionType: "renew_evidence", targetId: item.id, context: { evidenceName: item.evidenceName } },
                              {
                                onSuccess: () => {
                                  queryClient.invalidateQueries({ queryKey: ["/api/automation/evidence-freshness"] });
                                  toast({
                                    title: "Evidence Renewed",
                                    description: `${item.evidenceName} has been marked for renewal.`,
                                  });
                                },
                              }
                            );
                          }}
                        >
                          Renew
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Health Trend Alerts
              </CardTitle>
              <CardDescription>Monitor compliance score trends across frameworks</CardDescription>
            </CardHeader>
            <CardContent>
              {healthAlertsLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {healthAlerts.map((alert: any) => (
                      <div
                        key={alert.id}
                        className="p-4 rounded-md border"
                        data-testid={`health-alert-${alert.id}`}
                      >
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          <div className="flex items-center gap-3">
                            <TrendIcon direction={alert.direction} />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium" data-testid={`health-framework-${alert.id}`}>{alert.framework}</span>
                                {getSeverityBadge(alert.severity)}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {alert.previousScore}% → {alert.currentScore}% ({alert.changePercent > 0 ? "+" : ""}{alert.changePercent.toFixed(1)}%)
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {(alert.severity === "critical" || alert.severity === "high") && (
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={executeActionMutation.isPending}
                                data-testid={`button-create-incident-health-${alert.id}`}
                                onClick={() => {
                                  executeActionMutation.mutate(
                                    { actionType: "create_incident", targetId: alert.id, context: { source: "health_alert", framework: alert.framework, severity: alert.severity } },
                                    {
                                      onSuccess: (response: any) => {
                                        toast({
                                          title: "Incident Created",
                                          description: `Incident created for ${alert.framework} health alert.`,
                                        });
                                      },
                                    }
                                  );
                                }}
                              >
                                <AlertCircle className="h-4 w-4 mr-1" />
                                Create Incident
                              </Button>
                            )}
                            {!alert.acknowledgedAt && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => acknowledgeAlertMutation.mutate(alert.id)}
                                disabled={acknowledgeAlertMutation.isPending}
                                data-testid={`button-acknowledge-${alert.id}`}
                              >
                                Acknowledge
                              </Button>
                            )}
                          </div>
                        </div>
                        {alert.rootCauses?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Root Causes:</p>
                            <ul className="text-sm list-disc list-inside text-muted-foreground">
                              {alert.rootCauses.slice(0, 3).map((cause: string, i: number) => (
                                <li key={i}>{cause}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="regulatory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Regulatory Changes
              </CardTitle>
              <CardDescription>Track new regulations and required actions</CardDescription>
            </CardHeader>
            <CardContent>
              {regulatoryLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {regulatoryChanges.map((change: any) => (
                      <div
                        key={change.id}
                        className="p-4 rounded-md border"
                        data-testid={`regulatory-change-${change.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium" data-testid={`regulatory-title-${change.id}`}>{change.title}</span>
                              {getSeverityBadge(change.severity)}
                              <Badge variant="outline">{change.framework}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{change.description}</p>
                            <p className="text-xs text-muted-foreground mt-2">
                              Effective: {format(new Date(change.effectiveDate), "MMM d, yyyy")}
                            </p>
                          </div>
                          {getStatusBadge(change.status)}
                        </div>
                        {change.requiredActions?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Required Actions:</p>
                            <ul className="text-sm list-disc list-inside text-muted-foreground">
                              {change.requiredActions.slice(0, 2).map((action: string, i: number) => (
                                <li key={i}>{action}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="onchain" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="h-5 w-5" />
                On-Chain Monitoring
              </CardTitle>
              <CardDescription>Transaction alerts and risk monitoring</CardDescription>
            </CardHeader>
            <CardContent>
              {onChainLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {onChainAlerts.map((alert: any) => (
                      <div
                        key={alert.id}
                        className="p-4 rounded-md border"
                        data-testid={`onchain-alert-${alert.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium capitalize">{alert.alertType.replace(/_/g, " ")}</span>
                              {getSeverityBadge(alert.severity)}
                              <Badge variant="outline">{alert.chain}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {alert.amount} {alert.asset}
                            </p>
                            <p className="text-xs font-mono text-muted-foreground mt-1 truncate">
                              {alert.fromAddress} → {alert.toAddress}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Risk Score: {alert.riskScore}/100
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {(alert.severity === "critical" || alert.severity === "high") && (
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={executeActionMutation.isPending}
                                data-testid={`button-create-incident-onchain-${alert.id}`}
                                onClick={() => {
                                  executeActionMutation.mutate(
                                    { actionType: "create_incident", targetId: alert.id, context: { source: "onchain_alert", chain: alert.chain, severity: alert.severity, alertType: alert.alertType } },
                                    {
                                      onSuccess: () => {
                                        toast({
                                          title: "Incident Created",
                                          description: `Incident created for ${alert.alertType.replace(/_/g, " ")} on ${alert.chain}.`,
                                        });
                                      },
                                    }
                                  );
                                }}
                              >
                                <AlertCircle className="h-4 w-4 mr-1" />
                                Create Incident
                              </Button>
                            )}
                            {getStatusBadge(alert.status)}
                          </div>
                        </div>
                        {alert.riskFactors?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Risk Factors:</p>
                            <div className="flex flex-wrap gap-1">
                              {alert.riskFactors.map((factor: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-xs">{factor}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Recurring Tasks
              </CardTitle>
              <CardDescription>Scheduled and overdue compliance tasks</CardDescription>
            </CardHeader>
            <CardContent>
              {recurringLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {recurringTasks.map((task: any) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-md border"
                        data-testid={`recurring-task-${task.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate" data-testid={`task-name-${task.id}`}>{task.taskName}</span>
                            {getStatusBadge(task.status)}
                            <Badge variant="outline">{task.frequency}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Due: {format(new Date(task.nextDueDate), "MMM d, yyyy")}
                          </p>
                        </div>
                        {task.status !== "completed" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => completeTaskMutation.mutate(task.id)}
                            disabled={completeTaskMutation.isPending}
                            data-testid={`button-complete-${task.id}`}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vendor" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Vendor Risk Assessments
              </CardTitle>
              <CardDescription>Third-party vendor assessment status</CardDescription>
            </CardHeader>
            <CardContent>
              {vendorLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {vendorAssessments.map((vendor: any) => (
                      <div
                        key={vendor.id}
                        className="p-4 rounded-md border"
                        data-testid={`vendor-assessment-${vendor.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium" data-testid={`vendor-name-${vendor.id}`}>{vendor.vendorName}</span>
                              <Badge variant={vendor.category === "critical" ? "destructive" : "outline"}>
                                {vendor.category}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Risk Score: {vendor.riskScore}/100
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Next Assessment: {format(new Date(vendor.nextAssessmentDue), "MMM d, yyyy")}
                            </p>
                          </div>
                          {getStatusBadge(vendor.questionnaireStatus)}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Policy Review Cycles
              </CardTitle>
              <CardDescription>Track policy review schedules and status</CardDescription>
            </CardHeader>
            <CardContent>
              {policyLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {policyReviews.map((policy: any) => (
                      <div
                        key={policy.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-md border"
                        data-testid={`policy-review-${policy.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate" data-testid={`policy-name-${policy.id}`}>{policy.policyName}</span>
                            {getStatusBadge(policy.status)}
                            <Badge variant="outline">v{policy.version}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Review Frequency: {policy.reviewFrequency.replace("_", " ")}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Next Review: {format(new Date(policy.nextReviewDue), "MMM d, yyyy")}
                          </p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          data-testid={`button-review-${policy.id}`}
                          onClick={() => {
                            toast({
                              title: "Policy Review Started",
                              description: `${policy.policyName} review has been initiated.`,
                            });
                          }}
                        >
                          Review
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Training Assignments
              </CardTitle>
              <CardDescription>Employee training status and compliance</CardDescription>
            </CardHeader>
            <CardContent>
              {trainingLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {trainingAssignments.map((training: any) => (
                      <div
                        key={training.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-md border"
                        data-testid={`training-assignment-${training.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate">{training.courseName}</span>
                            {getStatusBadge(training.status)}
                            {training.mandatory && <Badge variant="destructive">Mandatory</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Assignee: {training.userName}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Due: {format(new Date(training.dueDate), "MMM d, yyyy")}
                          </p>
                        </div>
                        {training.score !== undefined && (
                          <span className="text-sm font-medium">
                            {training.score}/{training.passingScore}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="incidents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5" />
                Incident Patterns
              </CardTitle>
              <CardDescription>Detected patterns and preventive recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              {incidentLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {incidentPatterns.map((pattern: any) => (
                      <div
                        key={pattern.id}
                        className="p-4 rounded-md border"
                        data-testid={`incident-pattern-${pattern.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">{pattern.patternName}</span>
                              {getSeverityBadge(pattern.estimatedRisk)}
                              {getStatusBadge(pattern.status)}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{pattern.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Occurrences: {pattern.occurrenceCount}
                            </p>
                          </div>
                        </div>
                        {pattern.preventiveRecommendations?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Recommendations:</p>
                            <ul className="text-sm list-disc list-inside text-muted-foreground">
                              {pattern.preventiveRecommendations.slice(0, 2).map((rec: string, i: number) => (
                                <li key={i}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Audit Schedules
              </CardTitle>
              <CardDescription>Upcoming audits and preparation milestones</CardDescription>
            </CardHeader>
            <CardContent>
              {auditScheduleLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {auditSchedules.map((audit: any) => (
                      <div
                        key={audit.id}
                        className="p-4 rounded-md border"
                        data-testid={`audit-schedule-${audit.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">{audit.framework}</span>
                              <Badge variant="outline">{audit.auditType}</Badge>
                              {getStatusBadge(audit.status)}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Scheduled: {format(new Date(audit.scheduledDate), "MMM d, yyyy")}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Prep Starts: {format(new Date(audit.prepStartDate), "MMM d, yyyy")}
                            </p>
                          </div>
                        </div>
                        {audit.prepMilestones?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-2">Preparation Milestones:</p>
                            <div className="space-y-1">
                              {audit.prepMilestones.slice(0, 3).map((milestone: any, i: number) => (
                                <div key={i} className="flex items-center gap-2 text-sm">
                                  {milestone.completed ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                  )}
                                  <span className={milestone.completed ? "text-muted-foreground line-through" : ""}>
                                    {milestone.name}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Risk Predictions
              </CardTitle>
              <CardDescription>AI-powered audit failure risk predictions</CardDescription>
            </CardHeader>
            <CardContent>
              {riskLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {riskPredictions.map((prediction: any) => (
                      <div
                        key={prediction.id}
                        className="p-4 rounded-md border"
                        data-testid={`risk-prediction-${prediction.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">{prediction.framework}</span>
                              <Badge
                                variant={prediction.auditFailureRisk > 50 ? "destructive" : prediction.auditFailureRisk > 25 ? "secondary" : "outline"}
                              >
                                {prediction.auditFailureRisk}% Risk
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Confidence: {prediction.confidenceLevel}%
                            </p>
                          </div>
                        </div>
                        {prediction.earlyWarnings?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Early Warnings:</p>
                            <ul className="text-sm list-disc list-inside text-muted-foreground">
                              {prediction.earlyWarnings.slice(0, 2).map((warning: string, i: number) => (
                                <li key={i}>{warning}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {prediction.recommendedActions?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Recommended Actions:</p>
                            <ul className="text-sm list-disc list-inside text-muted-foreground">
                              {prediction.recommendedActions.slice(0, 2).map((action: any, i: number) => (
                                <li key={i}>{action.action} (Impact: {action.impact}%)</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="controls" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Control Tests
              </CardTitle>
              <CardDescription>Scheduled control tests and remediation status</CardDescription>
            </CardHeader>
            <CardContent>
              {controlTestsLoading ? (
                <ContentSkeleton />
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {controlTests.map((test: any) => (
                      <div
                        key={test.id}
                        className="p-4 rounded-md border"
                        data-testid={`control-test-${test.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">{test.controlName}</span>
                              <Badge variant="outline">{test.framework}</Badge>
                              {getStatusBadge(test.status)}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Test Type: {test.testType}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Scheduled: {format(new Date(test.scheduledDate), "MMM d, yyyy")}
                            </p>
                          </div>
                        </div>
                        {test.remediationPlan && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Remediation Plan:</p>
                            <p className="text-sm text-muted-foreground">{test.remediationPlan}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function AutomationHub() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const activeTab = searchParams.get("tab") || "dashboard";
  const handleTabChange = (value: string) => {
    setLocation(value === "dashboard" ? "/automation-hub" : `/automation-hub?tab=${value}`);
  };

  return (
    <div className="space-y-6">
      <div data-testid="header-automation-hub">
        <h1 className="text-3xl font-semibold" data-testid="title-automation-hub">
          Automation Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-automation-hub">
          Centralized automation management for compliance workflows, rules, and orchestration
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-automation-hub">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <Gauge className="h-4 w-4 mr-1" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="studio" data-testid="tab-studio">
            <PenTool className="h-4 w-4 mr-1" />
            Studio
          </TabsTrigger>
          <TabsTrigger value="rules" data-testid="tab-rules">
            <Zap className="h-4 w-4 mr-1" />
            Rules
          </TabsTrigger>
          <TabsTrigger value="workflows" data-testid="tab-workflows">
            <Workflow className="h-4 w-4 mr-1" />
            Workflows
          </TabsTrigger>
          <TabsTrigger value="cascades" data-testid="tab-cascades">
            <Link2 className="h-4 w-4 mr-1" />
            Cascades
          </TabsTrigger>
          <TabsTrigger value="activity" data-testid="tab-activity">
            <Activity className="h-4 w-4 mr-1" />
            Activity Feed
          </TabsTrigger>
          <TabsTrigger value="assignment" data-testid="tab-assignment">
            <Users className="h-4 w-4 mr-1" />
            Assignment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AutomationDashboardContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="studio">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AutomationStudioContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="rules">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AutomationRulesManagerContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="workflows">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <WorkflowBuilderContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="cascades">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <CascadeWorkflowPanel />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="activity">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <UnifiedActivityFeed />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="assignment">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <SmartAssignmentDashboard />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
}
