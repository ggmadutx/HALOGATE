import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  OnboardingChecklist,
  ComplianceHealthScore,
  SmartRecommendations,
} from "@/components/guidance";
import {
  CheckCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  Shield,
  Globe,
  AlertTriangle,
  Target,
  Compass,
  Gauge,
  Timer,
  Sparkles,
  Play,
  ChevronDown,
  ChevronUp,
  Zap,
  FileWarning,
  RotateCcw,
} from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState, useMemo } from "react";

const STAGE_CONFIG: Record<string, { label: string; color: string; badge: string; order: number }> =
  {
    not_started: {
      label: "Not Started",
      color: "text-gray-400",
      badge: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
      order: 0,
    },
    assessment: {
      label: "Assessment",
      color: "text-blue-500",
      badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      order: 1,
    },
    in_progress: {
      label: "In Progress",
      color: "text-amber-500",
      badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      order: 2,
    },
    review: {
      label: "Review",
      color: "text-purple-500",
      badge: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      order: 3,
    },
    ready: {
      label: "Ready",
      color: "text-green-500",
      badge: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      order: 4,
    },
  };

const STAGE_OPTIONS = ["not_started", "assessment", "in_progress", "review", "ready"] as const;

const PRIORITY_BADGE: Record<string, string> = {
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

interface ReadinessPath {
  id: string;
  orgProfileId: string;
  frameworkId: string;
  name: string;
  jurisdiction: string;
  jurisdictionCode: string | null;
  stage: string;
  requiredControls: number;
  completedControls: number;
  requiredDocuments: number;
  completedDocuments: number;
  estimatedWeeks: number | null;
  nextAction: string | null;
  nextActionUrl: string | null;
  description: string | null;
  priority: string | null;
}

interface RecurringTask {
  id: string;
  taskName: string;
  description: string;
  frequency: string;
  framework?: string;
  controlId?: string;
  ownerRole: string;
  nextDueDate: string;
  lastCompletedAt?: string;
  status: string;
  autoCreateEvidence: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  due: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  overdue: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  escalated: "bg-red-200 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

function StatCardSkeleton() {
  return (
    <Card className="bg-white/50 dark:bg-white/[0.02]">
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

export default function ComplianceAutopilotPage() {
  const { toast } = useToast();
  const [onboardingOpen, setOnboardingOpen] = useState(true);

  useEffect(() => {
    document.title = "Compliance Autopilot | Halogate";
  }, []);

  const {
    data: pathsData,
    isLoading: pathsLoading,
    isError: pathsError,
  } = useQuery<{ paths: ReadinessPath[] }>({
    queryKey: ["/api/readiness-paths"],
  });

  const {
    data: impactData,
    isLoading: impactLoading,
    isError: impactError,
  } = useQuery<{ success: boolean; data: any }>({
    queryKey: ["/api/automation/impact-summary"],
  });

  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery<{ success: boolean; data: any }>({
    queryKey: ["/api/automation/summary"],
  });

  const {
    data: recurringData,
    isLoading: recurringLoading,
    isError: recurringError,
  } = useQuery<{ success: boolean; data: RecurringTask[] }>({
    queryKey: ["/api/automation/recurring-tasks"],
  });

  const { data: checklistsData } = useQuery<any[]>({
    queryKey: ["/api/guidance/checklists"],
  });

  const { data: progressData } = useQuery<any[]>({
    queryKey: ["/api/guidance/progress"],
  });

  const { data: recommendationsData } = useQuery<any[]>({
    queryKey: ["/api/guidance/recommendations"],
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      return apiRequest("PATCH", `/api/readiness-paths/${id}`, { stage });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/readiness-paths"] });
      queryClient.invalidateQueries({ queryKey: ["/api/readiness-paths/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mission-control/focus"] });
      toast({ title: "Stage updated", description: "Readiness path stage has been updated." });
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message || "Could not update readiness path stage.",
        variant: "destructive",
      });
    },
  });

  const completeTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return apiRequest("POST", `/api/automation/recurring-tasks/${taskId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation/recurring-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/impact-summary"] });
      toast({ title: "Task completed", description: "Recurring task marked as completed." });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to complete task",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const paths = pathsData?.paths ?? [];
  const recurringTasks = recurringData?.data ?? [];
  const totalControls = paths.reduce((s, p) => s + p.requiredControls, 0);
  const completedControls = paths.reduce((s, p) => s + p.completedControls, 0);
  const readyPaths = paths.filter((p) => p.stage === "ready").length;
  const overallProgress =
    totalControls > 0 ? Math.round((completedControls / totalControls) * 100) : 0;
  const summary = summaryData?.data;
  const impact = impactData?.data;

  const checklistTotal = (checklistsData || []).length;
  const checklistCompleted = (progressData || []).filter(
    (p: any) => p.status === "completed",
  ).length;
  const onboardingComplete = checklistTotal > 0 && checklistCompleted >= checklistTotal;

  const [expandedPaths, setExpandedPaths] = useState<Record<string, boolean>>({});

  const togglePath = (pathId: string) => {
    setExpandedPaths((prev) => ({ ...prev, [pathId]: !prev[pathId] }));
  };

  const tasksByFramework = useMemo(() => {
    const map: Record<string, RecurringTask[]> = {};
    for (const task of recurringTasks) {
      const key = task.framework || "__unassigned__";
      if (!map[key]) map[key] = [];
      map[key].push(task);
    }
    return map;
  }, [recurringTasks]);

  const activeRecommendations = useMemo(() => {
    return (recommendationsData ?? []).filter(
      (r: any) => r.isActive && !r.isDismissed && !r.isCompleted,
    );
  }, [recommendationsData]);

  return (
    <div
      className="space-y-6 animate-in fade-in-0 duration-500"
      data-testid="page-compliance-autopilot"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Zap className="h-6 w-6 text-violet-500" />
            Compliance Autopilot
          </h1>
          <p className="text-muted-foreground mt-1">
            Your Africa–EU readiness map — see exactly what transfers from your existing frameworks
            and what still needs work before you expand.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm" data-testid="badge-path-count">
            {paths.length} frameworks
          </Badge>
        </div>
      </div>

      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
        data-testid="section-autopilot-stats"
      >
        {pathsLoading || summaryLoading || impactLoading ? (
          <>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <StatCardSkeleton key={i} />
            ))}
          </>
        ) : (
          <>
            <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-overall-progress">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-500/10">
                    <Target className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Controls Done</p>
                    <p className="text-xl font-semibold" data-testid="stat-overall-progress">
                      {overallProgress}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-frameworks-ready">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-500/10">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Frameworks Ready</p>
                    <p className="text-xl font-semibold" data-testid="stat-ready-paths">
                      {readyPaths}/{paths.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-health-score">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-emerald-500/10">
                    <Gauge className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Health Score</p>
                    <p className="text-xl font-semibold" data-testid="text-health-score">
                      {summary?.healthScore || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card
              className="bg-white/50 dark:bg-white/[0.02]"
              data-testid="card-tasks-auto-completed"
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-violet-500/10">
                    <CheckCircle className="h-5 w-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Auto-Completed</p>
                    <p className="text-xl font-semibold" data-testid="text-tasks-auto-completed">
                      {impact?.tasksAutoCompletedThisMonth || 0}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {impact?.tasksAutoCompleted || 0} total
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-hours-saved">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-amber-500/10">
                    <Timer className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Hours Saved</p>
                    <p className="text-xl font-semibold" data-testid="text-hours-saved">
                      {impact?.hoursEstimatedSavedThisMonth || 0}h
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {impact?.hoursEstimatedSaved || 0}h total
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-active-rules">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-purple-500/10">
                    <Play className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Active Rules</p>
                    <p className="text-xl font-semibold" data-testid="text-active-rules">
                      {impact?.activeRulesCount || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {!onboardingComplete && (
        <Collapsible open={onboardingOpen} onOpenChange={setOnboardingOpen}>
          <Card className="bg-white/50 dark:bg-white/[0.02] border-violet-500/20">
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors rounded-t-lg pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-violet-500" />
                    Getting Started & Recommendations
                  </CardTitle>
                  {onboardingOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0">
                <div className="grid gap-6 lg:grid-cols-2">
                  <OnboardingChecklist />
                  <SmartRecommendations />
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Compass className="h-5 w-5 text-violet-500" />
          Frameworks
        </h2>

        {pathsLoading || recurringLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : paths.length === 0 ? (
          <Card className="bg-white/50 dark:bg-white/[0.02] border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <div className="flex items-center justify-center w-14 h-14 rounded-full bg-muted mb-4">
                <Compass className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2" data-testid="text-empty-readiness-title">
                No Readiness Paths Yet
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mb-1">
                Readiness paths are your personalized compliance roadmaps — each one maps controls,
                documents, and milestones required for a specific framework certification in your
                jurisdiction.
              </p>
              <p className="text-xs text-muted-foreground/70 italic mb-4">
                Start by running the Cross-Border Bridge to see which of your existing controls
                transfer to MiCA and GDPR — your first paths will be generated from those gaps.
              </p>
              <div className="flex gap-3">
                <Link href="/cross-border-bridge">
                  <Button data-testid="button-empty-start-bridge">
                    <Zap className="h-4 w-4 mr-2" />
                    Run the Africa–EU Bridge
                  </Button>
                </Link>
                <Link href="/market/mesh">
                  <Button variant="outline" data-testid="button-empty-select-jurisdictions">
                    Select My Jurisdictions
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4" data-testid="section-readiness-cards">
            {paths.map((path) => {
              const cfg = STAGE_CONFIG[path.stage] || STAGE_CONFIG.not_started;
              const controlPct =
                path.requiredControls > 0
                  ? Math.round((path.completedControls / path.requiredControls) * 100)
                  : 0;
              const docPct =
                path.requiredDocuments > 0
                  ? Math.round((path.completedDocuments / path.requiredDocuments) * 100)
                  : 0;
              const frameworkTasks = tasksByFramework[path.frameworkId] || [];
              const pendingTasks = frameworkTasks.filter((t) => t.status !== "completed");
              const completedTasks = frameworkTasks.filter((t) => t.status === "completed");
              const isExpanded = expandedPaths[path.id] ?? false;

              return (
                <Collapsible
                  key={path.id}
                  open={isExpanded}
                  onOpenChange={() => togglePath(path.id)}
                >
                  <Card
                    className="bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 hover:border-violet-500/30 transition-all"
                    data-testid={`card-readiness-path-${path.frameworkId}`}
                  >
                    <CollapsibleTrigger asChild>
                      <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors rounded-t-lg pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-wrap">
                            <Badge
                              variant="outline"
                              className="text-xs font-mono"
                              data-testid={`badge-framework-${path.frameworkId}`}
                            >
                              {path.frameworkId}
                            </Badge>
                            <CardTitle className="text-lg">{path.name}</CardTitle>
                            <Badge
                              className={`text-xs ${cfg.badge}`}
                              data-testid={`badge-stage-${path.id}`}
                            >
                              {cfg.label}
                            </Badge>
                            <Badge
                              className={`text-xs ${PRIORITY_BADGE[path.priority || "medium"]}`}
                            >
                              {path.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{controlPct}% controls</span>
                              {frameworkTasks.length > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                  <RotateCcw className="h-3 w-3 mr-1" />
                                  {pendingTasks.length} tasks
                                </Badge>
                              )}
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                        <CardDescription className="text-sm mt-1">
                          <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {path.jurisdiction}
                            {path.jurisdictionCode && (
                              <span className="font-mono text-xs">({path.jurisdictionCode})</span>
                            )}
                          </span>
                        </CardDescription>
                      </CardHeader>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <CardContent className="space-y-5 pt-0">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-3">
                            {path.description && (
                              <p className="text-xs text-muted-foreground">{path.description}</p>
                            )}

                            <div className="space-y-2">
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Shield className="h-3 w-3" /> Controls
                                </span>
                                <span>
                                  {path.completedControls}/{path.requiredControls} ({controlPct}%)
                                </span>
                              </div>
                              <Progress value={controlPct} className="h-1.5" />
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <FileText className="h-3 w-3" /> Documents
                                </span>
                                <span>
                                  {path.completedDocuments}/{path.requiredDocuments} ({docPct}%)
                                </span>
                              </div>
                              <Progress value={docPct} className="h-1.5" />
                            </div>

                            {path.estimatedWeeks && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />~{path.estimatedWeeks} weeks estimated
                              </div>
                            )}

                            <div className="pt-2 border-t border-gray-100 dark:border-white/5">
                              <label
                                htmlFor={`autopilot-stage-${path.id}`}
                                className="text-xs text-muted-foreground mb-1 block"
                              >
                                Update Stage
                              </label>
                              <Select
                                value={path.stage}
                                onValueChange={(val) =>
                                  updateStageMutation.mutate({ id: path.id, stage: val })
                                }
                                disabled={updateStageMutation.isPending}
                              >
                                <SelectTrigger
                                  id={`autopilot-stage-${path.id}`}
                                  className="h-8 text-xs"
                                  data-testid={`trigger-stage-${path.id}`}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {STAGE_OPTIONS.map((s) => (
                                    <SelectItem key={s} value={s}>
                                      {STAGE_CONFIG[s].label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <h4 className="text-sm font-medium flex items-center gap-1.5 mb-2">
                                <RotateCcw className="h-3.5 w-3.5 text-violet-500" />
                                Automation Tasks
                                {frameworkTasks.length > 0 && (
                                  <Badge variant="secondary" className="text-xs ml-1">
                                    {frameworkTasks.length}
                                  </Badge>
                                )}
                              </h4>
                              {frameworkTasks.length === 0 ? (
                                <p className="text-xs text-muted-foreground italic">
                                  No automated tasks for this framework yet.
                                </p>
                              ) : (
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                  {pendingTasks.map((task) => (
                                    <div
                                      key={task.id}
                                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/40"
                                      data-testid={`task-${task.id}`}
                                    >
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium truncate">
                                          {task.taskName}
                                        </p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                          <Badge
                                            className={`text-[10px] px-1 py-0 ${STATUS_COLORS[task.status] || ""}`}
                                          >
                                            {task.status}
                                          </Badge>
                                          <span className="text-[10px] text-muted-foreground">
                                            {task.frequency}
                                          </span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 text-xs px-2"
                                        onClick={() => completeTaskMutation.mutate(task.id)}
                                        disabled={completeTaskMutation.isPending}
                                        data-testid={`button-complete-task-${task.id}`}
                                      >
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Done
                                      </Button>
                                    </div>
                                  ))}
                                  {completedTasks.length > 0 && (
                                    <p className="text-[10px] text-muted-foreground pt-1">
                                      {completedTasks.length} completed task
                                      {completedTasks.length > 1 ? "s" : ""}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            <div>
                              <h4 className="text-sm font-medium flex items-center gap-1.5 mb-2">
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                Manual Actions
                                {(activeRecommendations.length > 0 || path.nextAction) && (
                                  <Badge variant="secondary" className="text-xs ml-1">
                                    {activeRecommendations.length + (path.nextAction ? 1 : 0)}
                                  </Badge>
                                )}
                              </h4>
                              <div className="space-y-1.5">
                                {path.nextAction && (
                                  <div
                                    className="flex items-center gap-2 p-2 rounded-md bg-amber-50/50 dark:bg-amber-900/10"
                                    data-testid={`manual-action-next-${path.id}`}
                                  >
                                    <Target className="h-3 w-3 text-amber-500 shrink-0" />
                                    <p className="text-xs truncate flex-1">{path.nextAction}</p>
                                    {path.nextActionUrl && (
                                      <Link href={path.nextActionUrl}>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-5 text-[10px] px-1 shrink-0"
                                        >
                                          <ArrowRight className="h-3 w-3" />
                                        </Button>
                                      </Link>
                                    )}
                                  </div>
                                )}
                                {activeRecommendations.length > 0 && (
                                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide mt-1">
                                    General Recommendations
                                  </p>
                                )}
                                {activeRecommendations.slice(0, 3).map((rec: any) => (
                                  <div
                                    key={rec.id}
                                    className="flex items-center gap-2 p-2 rounded-md bg-amber-50/50 dark:bg-amber-900/10"
                                    data-testid={`manual-rec-${rec.id}`}
                                  >
                                    <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0" />
                                    <p className="text-xs truncate flex-1">{rec.title}</p>
                                    {rec.actionUrl && (
                                      <Link href={rec.actionUrl}>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-5 text-[10px] px-1 shrink-0"
                                        >
                                          <ArrowRight className="h-3 w-3" />
                                        </Button>
                                      </Link>
                                    )}
                                  </div>
                                ))}
                                {activeRecommendations.length === 0 && !path.nextAction && (
                                  <p className="text-xs text-muted-foreground italic">
                                    No pending manual actions.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ComplianceHealthScore />
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Attention Required
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {summaryLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <>
                <div
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                  data-testid="alert-expiring-evidence"
                >
                  <div className="flex items-center gap-2">
                    <FileWarning className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm">Expiring Evidence</span>
                  </div>
                  <Badge variant="secondary">{summary?.expiringEvidence || 0}</Badge>
                </div>
                <div
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                  data-testid="alert-active-alerts"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-sm">Active Alerts</span>
                  </div>
                  <Badge variant="secondary">{summary?.activeAlerts || 0}</Badge>
                </div>
                <div
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                  data-testid="alert-overdue-tasks"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span className="text-sm">Overdue Tasks</span>
                  </div>
                  <Badge variant="secondary">{summary?.overdueTasksCount || 0}</Badge>
                </div>
                <div
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                  data-testid="alert-regulatory-changes"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">Pending Regulatory Changes</span>
                  </div>
                  <Badge variant="secondary">{summary?.pendingRegulatoryChanges || 0}</Badge>
                </div>
                <div
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                  data-testid="alert-vendor-overdue"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-purple-600" />
                    <span className="text-sm">Vendor Assessments Overdue</span>
                  </div>
                  <Badge variant="secondary">{summary?.vendorAssessmentsOverdue || 0}</Badge>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {!impactLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-top-automations">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Top Automations</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {(impact?.topAutomations || []).slice(0, 5).map((auto: any, i: number) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2"
                    data-testid={`top-automation-${i}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-medium text-muted-foreground w-4">
                        {i + 1}.
                      </span>
                      <span className="text-sm truncate">{auto.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-muted-foreground">{auto.executions} runs</span>
                      <Badge variant="outline" className="text-xs">
                        {auto.hoursSaved}h saved
                      </Badge>
                    </div>
                  </div>
                ))}
                {(!impact?.topAutomations || impact.topAutomations.length === 0) && (
                  <p className="text-sm text-muted-foreground">
                    No automation rules configured yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-recent-activity">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Recent Automation Activity</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {(impact?.recentActivity || []).slice(0, 5).map((activity: any) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between gap-2"
                    data-testid={`recent-activity-${activity.id}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium truncate">{activity.ruleName}</span>
                        {activity.success ? (
                          <Badge
                            variant="outline"
                            className="text-xs text-green-600 border-green-600"
                          >
                            Success
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">
                            Failed
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{activity.action}</p>
                    </div>
                  </div>
                ))}
                {(!impact?.recentActivity || impact.recentActivity.length === 0) && (
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
