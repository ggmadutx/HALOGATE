import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Building2,
  CheckCircle,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Shield,
  ArrowRight,
  Play,
  ClipboardCheck,
  ClipboardList,
  Cog,
  Eye,
  Plus,
  Calendar,
  TrendingUp,
  AlertCircle,
  Bot,
  Database,
  Cookie,
  Scale,
  FileSearch,
  Globe,
  Key,
  Users,
  BookOpen,
  Search,
  X,
  Filter,
  Download,
} from "lucide-react";
import { format, differenceInDays, isPast, isFuture } from "date-fns";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import type { OrgProfile, LifecycleTask } from "@shared/schema";

const LIFECYCLE_STAGES = [
  { id: "onboarding", name: "Onboard", icon: Play, description: "Organization setup" },
  { id: "assessment", name: "Assess", icon: ClipboardCheck, description: "Gap analysis" },
  { id: "implementation", name: "Implement", icon: Cog, description: "Controls deployment" },
  { id: "monitoring", name: "Monitor", icon: Eye, description: "Ongoing oversight" },
  { id: "completion", name: "Assure", icon: CheckCircle, description: "Audit ready" },
];

type DashboardData = {
  orgProfile: OrgProfile;
  checkpoints: unknown[];
  taskCounts: { stage: string; total: number; completed: number }[];
  recentTasks: LifecycleTask[];
};

function StageIcon({ stageId }: { stageId: string }) {
  const stage = LIFECYCLE_STAGES.find((s) => s.id === stageId);
  if (!stage) return null;
  const Icon = stage.icon;
  return <Icon className="w-4 h-4" />;
}

function getStageIndex(stageId: string): number {
  return LIFECYCLE_STAGES.findIndex((s) => s.id === stageId);
}

function PriorityBadge({ priority }: { priority: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    critical: "destructive",
    high: "destructive",
    medium: "secondary",
    low: "outline",
  };
  return (
    <Badge variant={variants[priority] || "secondary"} data-testid={`badge-priority-${priority}`}>
      {priority}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    completed: "default",
    in_progress: "secondary",
    not_started: "outline",
    blocked: "destructive",
  };
  const labels: Record<string, string> = {
    completed: "Completed",
    in_progress: "In Progress",
    not_started: "Not Started",
    blocked: "Blocked",
  };
  return (
    <Badge variant={variants[status] || "outline"} data-testid={`badge-status-${status}`}>
      {labels[status] || status}
    </Badge>
  );
}

function CompliancePipeline({
  currentStage,
  taskCounts,
  onStageChange,
  isChangingStage,
}: {
  currentStage: string;
  taskCounts: { stage: string; total: number; completed: number }[];
  onStageChange: (stageId: string) => void;
  isChangingStage: boolean;
}) {
  const currentIndex = getStageIndex(currentStage);

  return (
    <Card data-testid="card-compliance-pipeline">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Compliance Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {LIFECYCLE_STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const stageCounts = taskCounts.find((tc) => tc.stage === stage.id);
            const completed = stageCounts?.completed || 0;
            const total = stageCounts?.total || 0;
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <div key={stage.id} className="flex items-center flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => onStageChange(stage.id)}
                  disabled={isChangingStage || isCurrent}
                  className={`flex flex-col items-center p-3 rounded-lg flex-1 min-w-[90px] transition-all cursor-pointer hover-elevate disabled:cursor-default ${
                    isCurrent
                      ? "bg-primary/10 border border-primary"
                      : isCompleted
                      ? "bg-muted/30"
                      : "bg-background border border-border"
                  }`}
                  data-testid={`stage-${stage.id}`}
                >
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full mb-1 ${
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className="text-xs font-medium">{stage.name}</span>
                  <span className="text-xs text-muted-foreground">{completed}/{total}</span>
                </button>
                {index < LIFECYCLE_STAGES.length - 1 && (
                  <div className={`w-4 h-0.5 mx-0.5 ${index < currentIndex ? "bg-primary" : "bg-border"}`} />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function AlertsSection({ tasks }: { tasks: LifecycleTask[] }) {
  const now = new Date();
  const overdueTasks = tasks.filter(t => t.dueDate && isPast(new Date(t.dueDate)) && t.status !== "completed");
  const upcomingTasks = tasks.filter(t => {
    if (!t.dueDate || t.status === "completed") return false;
    const dueDate = new Date(t.dueDate);
    return isFuture(dueDate) && differenceInDays(dueDate, now) <= 7;
  });
  const inProgressTasks = tasks.filter(t => t.status === "in_progress");

  if (overdueTasks.length === 0 && upcomingTasks.length === 0 && inProgressTasks.length === 0) {
    return null;
  }

  return (
    <Card data-testid="card-alerts">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-500" />
          Attention Required
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {overdueTasks.length > 0 && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">{overdueTasks.length} overdue task{overdueTasks.length > 1 ? "s" : ""}</p>
                <p className="text-sm text-muted-foreground">{overdueTasks[0]?.title}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild data-testid="link-view-overdue">
              <Link href="/lifecycle">
                View
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        )}
        {upcomingTasks.length > 0 && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-amber-500" />
              <div>
                <p className="font-medium text-amber-600 dark:text-amber-400">{upcomingTasks.length} due within 7 days</p>
                <p className="text-sm text-muted-foreground">{upcomingTasks[0]?.title}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild data-testid="link-view-upcoming">
              <Link href="/lifecycle">
                View
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        )}
        {inProgressTasks.length > 0 && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">{inProgressTasks.length} in progress</p>
                <p className="text-sm text-muted-foreground">{inProgressTasks[0]?.title}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild data-testid="link-view-in-progress">
              <Link href="/lifecycle">
                View
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const MODULE_TILES = [
  { id: "dsar", label: "DSAR Requests", href: "/dsar", icon: Users, description: "Subject access requests" },
  { id: "policies", label: "Policies", href: "/policies", icon: FileText, description: "Privacy policies" },
  { id: "data-inventory", label: "Data Inventory", href: "/data-inventory", icon: Database, description: "Data mapping" },
  { id: "consent", label: "Consent", href: "/consent", icon: Cookie, description: "Consent orchestration" },
  { id: "dpia", label: "Privacy Impact", href: "/dpia", icon: FileSearch, description: "DPIA assessments" },
  { id: "controls", label: "Controls", href: "/enterprise-controls", icon: Shield, description: "Privacy controls" },
  { id: "tia", label: "Data Transfers", href: "/transfer-impact-assessment", icon: Globe, description: "Transfer assessments" },
  { id: "training", label: "Training", href: "/training", icon: BookOpen, description: "Staff training" },
];

function ModuleNavigationGrid() {
  return (
    <Card data-testid="card-module-navigation">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Privacy Program Modules</CardTitle>
        <CardDescription>Quick access to key compliance features</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MODULE_TILES.map((module) => (
            <Link key={module.id} href={module.href}>
              <div 
                className="flex flex-col items-center gap-2 p-4 rounded-lg border bg-card hover-elevate cursor-pointer text-center transition-colors"
                data-testid={`module-tile-${module.id}`}
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <module.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{module.label}</p>
                  <p className="text-xs text-muted-foreground">{module.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActions({ currentStage }: { currentStage: string }) {
  const stageActions: Record<string, { label: string; href: string; icon: typeof FileText }[]> = {
    onboarding: [
      { label: "Complete Onboarding", href: "/lifecycle/onboarding", icon: Play },
      { label: "Generate Program", href: "/generate-program", icon: FileText },
    ],
    assessment: [
      { label: "Run Gap Analysis", href: "/lifecycle/tasks?stage=assessment", icon: ClipboardCheck },
      { label: "View Policies", href: "/policies", icon: FileText },
    ],
    implementation: [
      { label: "Deploy Controls", href: "/privacy-controls", icon: Shield },
      { label: "View Playbooks", href: "/playbooks", icon: FileText },
    ],
    monitoring: [
      { label: "Review Incidents", href: "/incident-hub", icon: AlertTriangle },
      { label: "DSAR Requests", href: "/dsar-requests", icon: FileText },
    ],
    completion: [
      { label: "Audit Preparation", href: "/lifecycle/tasks?stage=completion", icon: CheckCircle },
      { label: "Export Reports", href: "/policies", icon: FileText },
    ],
  };

  const actions = stageActions[currentStage] || stageActions.onboarding;

  return (
    <Card data-testid="card-quick-actions">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Quick Actions</CardTitle>
        <CardDescription>Common tasks for your current stage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((action) => (
            <Button key={action.href} variant="outline" className="w-full justify-start gap-2" asChild data-testid={`action-${action.label.toLowerCase().replace(/\s+/g, '-')}`}>
              <Link href={action.href}>
                <action.icon className="w-4 h-4" />
                {action.label}
              </Link>
            </Button>
          ))}
          <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="action-view-all-tasks">
            <Link href="/lifecycle">
              <Clock className="w-4 h-4" />
              View All Tasks
            </Link>
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="action-data-inventory">
            <Link href="/data-inventory">
              <Eye className="w-4 h-4" />
              Data Inventory
            </Link>
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="action-automation">
            <Link href="/automation-hub">
              <Bot className="w-4 h-4" />
              Automation Rules
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TaskListSection({
  allTasks,
  onComplete,
  isCompleting,
}: {
  allTasks: LifecycleTask[];
  onComplete: (id: string) => void;
  isCompleting: string | null;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return allTasks.filter((t) => {
      const matchesSearch = !search ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.lifecycleStage || "").toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [allTasks, search, statusFilter]);

  return (
    <Card data-testid="card-task-list">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Lifecycle Tasks</CardTitle>
            <CardDescription>{filtered.length} task{filtered.length !== 1 ? "s" : ""}</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            data-testid="button-export-lifecycle-tasks"
            onClick={() => {
              const url = "/api/lifecycle/tasks/export";
              const a = document.createElement("a");
              a.href = url;
              a.download = `lifecycle_tasks_${new Date().toISOString().split("T")[0]}.csv`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
        <div className="flex gap-2 mt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-8 text-sm"
              data-testid="input-search-tasks"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                data-testid="button-clear-task-search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 h-8 text-sm" data-testid="select-task-status-filter">
              <Filter className="h-3 w-3 mr-1" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-8 gap-2 text-muted-foreground">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            <p className="text-sm">No tasks match your filters</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.slice(0, 10).map((task) => {
              const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== "completed";
              return (
                <div
                  key={task.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-lg border ${isOverdue ? "bg-destructive/5 border-destructive/20" : ""}`}
                  data-testid={`task-row-${task.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <StageIcon stageId={task.lifecycleStage} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate text-sm">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground capitalize">{task.lifecycleStage}</span>
                        {task.dueDate && (
                          <span className={`text-xs ${isOverdue ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                            · {isOverdue ? `${Math.abs(differenceInDays(new Date(task.dueDate), new Date()))}d overdue` : format(new Date(task.dueDate), "MMM d")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <StatusBadge status={task.status || "not_started"} />
                    {task.status !== "completed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs px-2"
                        disabled={isCompleting === task.id}
                        onClick={() => onComplete(task.id)}
                        data-testid={`button-complete-task-${task.id}`}
                      >
                        {isCompleting === task.id ? (
                          <Clock className="h-3 w-3 animate-spin" />
                        ) : (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        )}
                        Done
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
            {filtered.length > 10 && (
              <p className="text-xs text-muted-foreground text-center pt-2">
                +{filtered.length - 10} more tasks — use filters to narrow results
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function NoOrgProfileState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
      <div className="text-center space-y-4">
        <Building2 className="w-16 h-16 mx-auto text-muted-foreground" />
        <h2 className="text-2xl font-semibold">No Organization Profile</h2>
        <p className="text-muted-foreground max-w-md">
          Start your privacy compliance journey by creating an organization profile.
        </p>
      </div>
      <Button size="lg" asChild data-testid="button-start-onboarding">
        <Link href="/lifecycle/onboarding">
          <Plus className="w-5 h-5 mr-2" />
          Start Onboarding
        </Link>
      </Button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

interface QuestionnaireStatus {
  id?: number;
  status?: string;
  overallScore?: number;
  maturityLevel?: string;
}

export default function LifecycleDashboard() {
  const { toast } = useToast();
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  const { data: profiles = [], isLoading: profilesLoading } = useQuery<OrgProfile[]>({
    queryKey: ["/api/lifecycle/org-profiles"],
  });

  const selectedProfileId = profiles.length > 0 ? profiles[0].id : null;

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<DashboardData>({
    queryKey: ["/api/lifecycle/dashboard", selectedProfileId],
    enabled: !!selectedProfileId,
  });

  const { data: questionnaireStatus } = useQuery<QuestionnaireStatus | null>({
    queryKey: ["/api/security-questionnaires/current"],
  });

  const { data: allLifecycleTasks = [] } = useQuery<LifecycleTask[]>({
    queryKey: ["/api/lifecycle/tasks"],
    enabled: !!selectedProfileId,
  });

  const completeTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await apiRequest("POST", `/api/lifecycle/tasks/${taskId}/complete`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/dashboard", selectedProfileId] });
      toast({ title: "Task Completed", description: "Lifecycle task marked as complete." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete task.", variant: "destructive" });
    },
    onSettled: () => setCompletingTaskId(null),
  });

  const stageMutation = useMutation({
    mutationFn: async ({ profileId, stageId }: { profileId: string; stageId: string }) => {
      const response = await apiRequest("PATCH", `/api/lifecycle/org-profiles/${profileId}`, {
        currentStage: stageId,
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/org-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/dashboard", variables.profileId] });
      toast({
        title: "Stage Updated",
        description: `Moved to ${LIFECYCLE_STAGES.find(s => s.id === variables.stageId)?.name || variables.stageId} stage`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStageChange = (stageId: string) => {
    if (selectedProfileId) {
      stageMutation.mutate({ profileId: selectedProfileId, stageId });
    }
  };

  const handleCompleteTask = (taskId: string) => {
    setCompletingTaskId(taskId);
    completeTaskMutation.mutate(taskId);
  };

  const isLoading = profilesLoading || (selectedProfileId && dashboardLoading);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto" data-testid="page-lifecycle-dashboard">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!selectedProfileId) {
    return (
      <div className="max-w-6xl mx-auto" data-testid="page-lifecycle-dashboard">
        <NoOrgProfileState />
      </div>
    );
  }

  const { orgProfile, taskCounts, recentTasks } = dashboardData || {
    orgProfile: profiles[0],
    taskCounts: [],
    recentTasks: [],
  };

  const totalTasks = taskCounts.reduce((sum, tc) => sum + tc.total, 0);
  const completedTasks = taskCounts.reduce((sum, tc) => sum + tc.completed, 0);
  const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const currentStage = orgProfile.currentStage || "onboarding";
  const currentStageName = LIFECYCLE_STAGES.find(s => s.id === currentStage)?.name || "Onboard";

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="page-lifecycle-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 border border-primary/20">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-org-name">{orgProfile.name}</h1>
            <p className="text-sm text-muted-foreground">Privacy Compliance Program</p>
          </div>
        </div>
        <Button variant="outline" asChild data-testid="button-new-org">
          <Link href="/lifecycle/onboarding">
            <Plus className="w-4 h-4 mr-2" />
            New Organization
          </Link>
        </Button>
      </div>

      {/* Key Metrics */}
      <StatGrid columns={4} data-testid="metrics-grid">
        <RoundedStatCard
          label="Overall Progress"
          value={`${overallProgress}%`}
          icon={TrendingUp}
          color={overallProgress >= 80 ? "text-emerald-500" : overallProgress >= 40 ? "text-blue-500" : "text-amber-500"}
          bgColor={overallProgress >= 80 ? "bg-emerald-500/10" : overallProgress >= 40 ? "bg-blue-500/10" : "bg-amber-500/10"}
          testId="metric-overall-progress"
        />
        <RoundedStatCard
          label="Tasks Completed"
          value={`${completedTasks}/${totalTasks}`}
          icon={CheckCircle}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="metric-tasks-completed"
        />
        <RoundedStatCard
          label="Current Stage"
          value={currentStageName}
          subtitle={LIFECYCLE_STAGES.find(s => s.id === currentStage)?.description}
          icon={Play}
          testId="metric-current-stage"
        />
        <RoundedStatCard
          label="Stage Progress"
          value={`${taskCounts.find(tc => tc.stage === currentStage)?.completed || 0}/${taskCounts.find(tc => tc.stage === currentStage)?.total || 0}`}
          subtitle="current stage tasks"
          icon={Shield}
          testId="metric-stage-progress"
        />
      </StatGrid>

      {/* Security Questionnaire Prompt */}
      {(!questionnaireStatus || questionnaireStatus.status !== "completed") && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                <ClipboardList className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Complete Your Security Assessment</h3>
                <p className="text-sm text-muted-foreground">
                  Answer a few questions to evaluate your security posture and get personalized recommendations.
                </p>
              </div>
            </div>
            <Button asChild data-testid="button-start-questionnaire">
              <Link href="/security-questionnaire">
                {questionnaireStatus?.status === "in_progress" ? "Continue" : "Start Assessment"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Completed Questionnaire Summary */}
      {questionnaireStatus?.status === "completed" && questionnaireStatus.overallScore !== undefined && (
        <Card className="border-green-500/20 bg-green-500/5">
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500/10">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">Security Assessment Complete</h3>
                <p className="text-sm text-muted-foreground">
                  Score: {questionnaireStatus.overallScore}/100 - {questionnaireStatus.maturityLevel?.charAt(0).toUpperCase()}{questionnaireStatus.maturityLevel?.slice(1)} Maturity
                </p>
              </div>
            </div>
            <Button variant="outline" asChild data-testid="button-view-questionnaire">
              <Link href="/security-questionnaire">
                View Results
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pipeline */}
      <CompliancePipeline
        currentStage={currentStage}
        taskCounts={taskCounts}
        onStageChange={handleStageChange}
        isChangingStage={stageMutation.isPending}
      />

      {/* Alerts */}
      <AlertsSection tasks={recentTasks} />

      {/* Module Navigation */}
      <ModuleNavigationGrid />

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickActions currentStage={currentStage} />
        <TaskListSection
          allTasks={allLifecycleTasks}
          onComplete={handleCompleteTask}
          isCompleting={completingTaskId}
        />
      </div>
    </div>
  );
}
