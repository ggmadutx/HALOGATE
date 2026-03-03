import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle,
  Clock,
  FileCheck,
  Gauge,
  Minus,
  PlayCircle,
  Route,
  Shield,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

interface Summary {
  overallHealth: number;
  overallPathProgress: number;
  overallAuditReadiness: number;
  activePathsCount: number;
  overdueProcessesCount: number;
  criticalActionsCount: number;
  autoEvidenceCount: number;
}

interface PathProgress {
  pathId: string;
  pathName: string;
  framework: string;
  percentComplete: number;
  currentMilestone: string;
  milestonesCompleted: number;
  totalMilestones: number;
  estimatedWeeksRemaining: number;
}

interface PlaybookProgress {
  playbookId: string;
  playbookName: string;
  completedSteps: number;
  totalSteps: number;
  percentComplete: number;
}

interface ProcessStatus {
  processId: string;
  processName: string;
  frequency: string;
  status: "on_track" | "overdue";
  daysUntilDue?: number;
  daysOverdue?: number;
}

interface AuditScore {
  framework: string;
  score: number;
  trend: "up" | "down" | "stable";
  gapsCount: number;
}

interface NextAction {
  id: string;
  title: string;
  priority: "critical" | "high" | "medium" | "low";
  estimatedEffort: string;
  potentialImpact: string;
  category?: string;
}

interface EvidenceItem {
  id: string;
  title: string;
  type: string;
  capturedAt: string;
  source: string;
}

interface UnifiedProgressData {
  success: boolean;
  summary: Summary;
  pathsProgress: PathProgress[];
  playbooksProgress: PlaybookProgress[];
  processesStatus: ProcessStatus[];
  auditScores: AuditScore[];
  nextActions: NextAction[];
  recentEvidence: EvidenceItem[];
}

function getHealthColor(score: number): string {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  if (score >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

function getHealthBgColor(score: number): string {
  if (score >= 80) return "bg-green-500/10";
  if (score >= 60) return "bg-yellow-500/10";
  if (score >= 40) return "bg-orange-500/10";
  return "bg-red-500/10";
}

function getPriorityBadgeVariant(priority: string): "default" | "secondary" | "destructive" | "outline" {
  switch (priority) {
    case "critical":
      return "destructive";
    case "high":
      return "default";
    case "medium":
      return "secondary";
    default:
      return "outline";
  }
}

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <ArrowUp className="h-4 w-4 text-green-500" />;
  if (trend === "down") return <ArrowDown className="h-4 w-4 text-red-500" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

function SummaryCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProgressSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-32" />
      </CardHeader>
      <CardContent className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-2 w-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default function UnifiedProgress() {
  const { data, isLoading, error } = useQuery<UnifiedProgressData>({
    queryKey: ["/api/smart-automation/unified-progress"],
  });

  if (error) {
    return (
      <div className="p-6" data-testid="error-unified-progress">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span>Failed to load unified progress data. Please try again.</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="p-6 space-y-6" data-testid="loading-unified-progress">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SummaryCardSkeleton key={i} />
          ))}
        </div>

        <ProgressSkeleton />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ProgressSkeleton />
          <ProgressSkeleton />
          <ProgressSkeleton />
        </div>
      </div>
    );
  }

  const { summary, pathsProgress, playbooksProgress, processesStatus, auditScores, nextActions, recentEvidence } = data;

  return (
    <div className="p-6 space-y-6" data-testid="page-unified-progress">
      <div>
        <h1 className="text-3xl font-semibold" data-testid="title-unified-progress">
          Unified Progress Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Single view of all compliance progress across paths, playbooks, and processes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card data-testid="card-health-score">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${getHealthBgColor(summary.overallHealth)}`}>
                <Gauge className={`h-6 w-6 ${getHealthColor(summary.overallHealth)}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Health Score</p>
                <p className={`text-2xl font-bold ${getHealthColor(summary.overallHealth)}`} data-testid="value-health-score">
                  {summary.overallHealth}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-path-progress">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10">
                <Route className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Path Progress</p>
                <p className="text-2xl font-bold" data-testid="value-path-progress">
                  {summary.overallPathProgress}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-audit-readiness">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-500/10">
                <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Audit Readiness</p>
                <p className="text-2xl font-bold" data-testid="value-audit-readiness">
                  {summary.overallAuditReadiness}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-active-paths">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-teal-500/10">
                <Target className="h-6 w-6 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Paths</p>
                <p className="text-2xl font-bold" data-testid="value-active-paths">
                  {summary.activePathsCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-overdue-processes">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${summary.overdueProcessesCount > 0 ? "bg-red-500/10" : "bg-green-500/10"}`}>
                <Clock className={`h-6 w-6 ${summary.overdueProcessesCount > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className={`text-2xl font-bold ${summary.overdueProcessesCount > 0 ? "text-red-600 dark:text-red-400" : ""}`} data-testid="value-overdue-processes">
                  {summary.overdueProcessesCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-critical-actions">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${summary.criticalActionsCount > 0 ? "bg-orange-500/10" : "bg-green-500/10"}`}>
                <Zap className={`h-6 w-6 ${summary.criticalActionsCount > 0 ? "text-orange-600 dark:text-orange-400" : "text-green-600 dark:text-green-400"}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Critical Actions</p>
                <p className={`text-2xl font-bold ${summary.criticalActionsCount > 0 ? "text-orange-600 dark:text-orange-400" : ""}`} data-testid="value-critical-actions">
                  {summary.criticalActionsCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="section-next-actions">
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-primary" />
              Next Actions
            </CardTitle>
            <CardDescription>Top 5 recommended actions to improve compliance</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {nextActions.length === 0 ? (
            <div className="flex items-center gap-3 text-muted-foreground py-4">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>No pending actions. Great job staying compliant!</span>
            </div>
          ) : (
            <div className="space-y-3">
              {nextActions.map((action, index) => (
                <div
                  key={action.id}
                  className="flex items-center gap-4 p-4 rounded-lg border hover-elevate cursor-pointer"
                  data-testid={`action-item-${action.id}`}
                >
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted text-sm font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{action.title}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
                      {action.estimatedEffort && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {action.estimatedEffort}
                        </span>
                      )}
                      {action.potentialImpact && (
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {action.potentialImpact}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant={getPriorityBadgeVariant(action.priority)} className="shrink-0">
                    {action.priority}
                  </Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card data-testid="section-readiness-paths">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Route className="h-5 w-5 text-blue-500" />
              Readiness Paths
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pathsProgress.length === 0 ? (
              <p className="text-muted-foreground text-sm">No active readiness paths</p>
            ) : (
              pathsProgress.map((path) => (
                <div key={path.pathId} className="space-y-2" data-testid={`path-item-${path.pathId}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm truncate">{path.pathName}</span>
                    <span className="text-sm text-muted-foreground shrink-0">{path.percentComplete}%</span>
                  </div>
                  <Progress value={path.percentComplete} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {path.currentMilestone} ({path.milestonesCompleted}/{path.totalMilestones} milestones)
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card data-testid="section-playbooks">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileCheck className="h-5 w-5 text-purple-500" />
              Playbooks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {playbooksProgress.length === 0 ? (
              <p className="text-muted-foreground text-sm">No active playbooks</p>
            ) : (
              playbooksProgress.map((playbook) => (
                <div key={playbook.playbookId} className="space-y-2" data-testid={`playbook-item-${playbook.playbookId}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm truncate">{playbook.playbookName}</span>
                    <span className="text-sm text-muted-foreground shrink-0">
                      {playbook.completedSteps}/{playbook.totalSteps}
                    </span>
                  </div>
                  <Progress value={playbook.percentComplete} className="h-2" />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card data-testid="section-processes">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-teal-500" />
              Processes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {processesStatus.length === 0 ? (
              <p className="text-muted-foreground text-sm">No active processes</p>
            ) : (
              processesStatus.map((process) => (
                <div
                  key={process.processId}
                  className="flex items-center justify-between gap-2 p-3 rounded-lg border"
                  data-testid={`process-item-${process.processId}`}
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{process.processName}</p>
                    <p className="text-xs text-muted-foreground capitalize">{process.frequency}</p>
                  </div>
                  <Badge
                    variant={process.status === "on_track" ? "secondary" : "destructive"}
                    className="shrink-0"
                  >
                    {process.status === "on_track" ? "On Track" : `Overdue ${process.daysOverdue || 0}d`}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="section-audit-scores">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Audit Scores by Framework
          </CardTitle>
          <CardDescription>Current readiness scores and gap analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {auditScores.map((audit) => (
              <div
                key={audit.framework}
                className="p-4 rounded-lg border space-y-3"
                data-testid={`audit-score-${audit.framework.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium truncate">{audit.framework}</span>
                  <TrendIcon trend={audit.trend} />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className={`text-3xl font-bold ${getHealthColor(audit.score)}`}>
                    {audit.score}
                  </span>
                  <span className="text-sm text-muted-foreground">/100</span>
                </div>
                <Progress value={audit.score} className="h-2" />
                <p className="text-sm text-muted-foreground">
                  {audit.gapsCount} {audit.gapsCount === 1 ? "gap" : "gaps"} identified
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="section-recent-evidence">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-green-500" />
            Recent Auto-Captured Evidence
          </CardTitle>
          <CardDescription>Latest evidence items captured automatically</CardDescription>
        </CardHeader>
        <CardContent>
          {recentEvidence.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">No recent evidence captured</p>
          ) : (
            <div className="space-y-2">
              {recentEvidence.map((evidence) => (
                <div
                  key={evidence.id}
                  className="flex items-center gap-4 p-3 rounded-lg border"
                  data-testid={`evidence-item-${evidence.id}`}
                >
                  <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{evidence.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {evidence.type} from {evidence.source}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(evidence.capturedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
