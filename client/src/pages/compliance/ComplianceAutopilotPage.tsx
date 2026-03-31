import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  OnboardingChecklist,
  ComplianceHealthScore,
  SmartRecommendations,
} from "@/components/guidance";
import {
  Route, CheckCircle, CheckCircle2, Clock, ArrowRight, FileText,
  Shield, Globe, AlertTriangle, TrendingUp, Target, Compass,
  Gauge, Timer, Sparkles, Play, ChevronDown, ChevronUp,
  Zap, FileWarning, Activity,
} from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";

const STAGE_CONFIG: Record<string, { label: string; color: string; badge: string; order: number }> = {
  not_started: { label: "Not Started", color: "text-gray-400", badge: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400", order: 0 },
  assessment: { label: "Assessment", color: "text-blue-500", badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", order: 1 },
  in_progress: { label: "In Progress", color: "text-amber-500", badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", order: 2 },
  review: { label: "Review", color: "text-purple-500", badge: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400", order: 3 },
  ready: { label: "Ready", color: "text-green-500", badge: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", order: 4 },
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

  const { data: pathsData, isLoading: pathsLoading } = useQuery<{ paths: ReadinessPath[] }>({
    queryKey: ["/api/readiness-paths"],
  });

  const { data: impactData, isLoading: impactLoading } = useQuery<{ success: boolean; data: any }>({
    queryKey: ["/api/automation/impact-summary"],
  });

  const { data: summaryData, isLoading: summaryLoading } = useQuery<{ success: boolean; data: any }>({
    queryKey: ["/api/automation/summary"],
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
      toast({ title: "Update failed", description: error.message || "Could not update readiness path stage.", variant: "destructive" });
    },
  });

  const paths = pathsData?.paths ?? [];
  const totalControls = paths.reduce((s, p) => s + p.requiredControls, 0);
  const completedControls = paths.reduce((s, p) => s + p.completedControls, 0);
  const readyPaths = paths.filter(p => p.stage === "ready").length;
  const overallProgress = totalControls > 0 ? Math.round((completedControls / totalControls) * 100) : 0;
  const summary = summaryData?.data;
  const impact = impactData?.data;

  const stageProgress = (stage: string) => {
    const cfg = STAGE_CONFIG[stage];
    return cfg ? (cfg.order / 4) * 100 : 0;
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in-0 duration-500" data-testid="page-compliance-autopilot">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Zap className="h-6 w-6 text-violet-500" />
            Compliance Autopilot
          </h1>
          <p className="text-muted-foreground mt-1">
            Your unified compliance cockpit — readiness, automation, and recommendations in one view
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm" data-testid="badge-path-count">
            {paths.length} frameworks
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" data-testid="section-autopilot-stats">
        {(pathsLoading || summaryLoading || impactLoading) ? (
          <>
            {[1, 2, 3, 4, 5, 6].map(i => <StatCardSkeleton key={i} />)}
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
                    <p className="text-xl font-semibold" data-testid="stat-overall-progress">{overallProgress}%</p>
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
                    <p className="text-xl font-semibold" data-testid="stat-ready-paths">{readyPaths}/{paths.length}</p>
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
                    <p className="text-xl font-semibold" data-testid="text-health-score">{summary?.healthScore || 0}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-tasks-auto-completed">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-violet-500/10">
                    <CheckCircle className="h-5 w-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Auto-Completed</p>
                    <p className="text-xl font-semibold" data-testid="text-tasks-auto-completed">{impact?.tasksAutoCompletedThisMonth || 0}</p>
                    <p className="text-[10px] text-muted-foreground">{impact?.tasksAutoCompleted || 0} total</p>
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
                    <p className="text-xl font-semibold" data-testid="text-hours-saved">{impact?.hoursEstimatedSavedThisMonth || 0}h</p>
                    <p className="text-[10px] text-muted-foreground">{impact?.hoursEstimatedSaved || 0}h total</p>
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
                    <p className="text-xl font-semibold" data-testid="text-active-rules">{impact?.activeRulesCount || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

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

      <Tabs defaultValue="readiness" className="space-y-4">
        <TabsList className="flex flex-wrap gap-1 h-auto" data-testid="tabs-autopilot">
          <TabsTrigger value="readiness" data-testid="tab-readiness">
            <Compass className="h-4 w-4 mr-1" /> Framework Readiness
          </TabsTrigger>
          <TabsTrigger value="health" data-testid="tab-health-overview">
            <Activity className="h-4 w-4 mr-1" /> Health Overview
          </TabsTrigger>
          <TabsTrigger value="automation" data-testid="tab-automation-impact">
            <Sparkles className="h-4 w-4 mr-1" /> Automation Impact
          </TabsTrigger>
        </TabsList>

        <TabsContent value="readiness" className="space-y-6">
          {pathsLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : paths.length === 0 ? (
            <Card className="bg-white/50 dark:bg-white/[0.02] border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-muted mb-4">
                  <Compass className="w-7 h-7 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2" data-testid="text-empty-readiness-title">No Readiness Paths Yet</h3>
                <p className="text-sm text-muted-foreground max-w-md mb-1">Readiness paths are your personalized compliance roadmaps — each one maps controls, documents, and milestones required for a specific framework certification in your jurisdiction.</p>
                <p className="text-xs text-muted-foreground/70 italic mb-4">Select your operating jurisdictions to auto-generate paths for applicable frameworks (GDPR, MiCA, NDPA, DORA, SOC 2, etc.).</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="section-readiness-cards">
              {paths.map((path) => {
                const cfg = STAGE_CONFIG[path.stage] || STAGE_CONFIG.not_started;
                const controlPct = path.requiredControls > 0 ? Math.round((path.completedControls / path.requiredControls) * 100) : 0;
                const docPct = path.requiredDocuments > 0 ? Math.round((path.completedDocuments / path.requiredDocuments) * 100) : 0;

                return (
                  <Card key={path.id} className="group overflow-visible bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 hover:border-violet-500/30 transition-all" data-testid={`card-readiness-path-${path.frameworkId}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs font-mono" data-testid={`badge-framework-${path.frameworkId}`}>{path.frameworkId}</Badge>
                          <Badge className={`text-xs ${PRIORITY_BADGE[path.priority || 'medium']}`}>{path.priority}</Badge>
                        </div>
                        <Badge className={`text-xs ${cfg.badge}`} data-testid={`badge-stage-${path.id}`}>{cfg.label}</Badge>
                      </div>
                      <CardTitle className="text-lg">{path.name}</CardTitle>
                      <CardDescription className="text-sm">
                        <span className="flex items-center gap-1">
                          <Globe className="h-3 w-3" />
                          {path.jurisdiction}
                          {path.jurisdictionCode && <span className="font-mono text-xs">({path.jurisdictionCode})</span>}
                        </span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {path.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{path.description}</p>
                      )}

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> Controls</span>
                          <span>{path.completedControls}/{path.requiredControls} ({controlPct}%)</span>
                        </div>
                        <Progress value={controlPct} className="h-1.5" />
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><FileText className="h-3 w-3" /> Documents</span>
                          <span>{path.completedDocuments}/{path.requiredDocuments} ({docPct}%)</span>
                        </div>
                        <Progress value={docPct} className="h-1.5" />
                      </div>

                      {path.estimatedWeeks && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          ~{path.estimatedWeeks} weeks estimated
                        </div>
                      )}

                      <div className="pt-2 border-t border-gray-100 dark:border-white/5">
                        <label htmlFor={`autopilot-stage-${path.id}`} className="text-xs text-muted-foreground mb-1 block">Update Stage</label>
                        <Select
                          value={path.stage}
                          onValueChange={(val) => updateStageMutation.mutate({ id: path.id, stage: val })}
                          disabled={updateStageMutation.isPending}
                        >
                          <SelectTrigger id={`autopilot-stage-${path.id}`} className="h-8 text-xs" data-testid={`trigger-stage-${path.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STAGE_OPTIONS.map((s) => (
                              <SelectItem key={s} value={s}>{STAGE_CONFIG[s].label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {path.nextAction && path.nextActionUrl && (
                        <Link href={path.nextActionUrl}>
                          <Button variant="ghost" size="sm" className="w-full text-xs text-violet-600 hover:text-violet-700 justify-between" data-testid={`button-next-action-${path.id}`}>
                            <span className="flex items-center gap-1 truncate">
                              <AlertTriangle className="h-3 w-3 shrink-0" />
                              {path.nextAction}
                            </span>
                            <ArrowRight className="h-3 w-3 shrink-0" />
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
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
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid="alert-expiring-evidence">
                      <div className="flex items-center gap-2">
                        <FileWarning className="h-4 w-4 text-yellow-600" />
                        <span className="text-sm">Expiring Evidence</span>
                      </div>
                      <Badge variant="secondary">{summary?.expiringEvidence || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid="alert-active-alerts">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span className="text-sm">Active Alerts</span>
                      </div>
                      <Badge variant="secondary">{summary?.activeAlerts || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid="alert-overdue-tasks">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-orange-600" />
                        <span className="text-sm">Overdue Tasks</span>
                      </div>
                      <Badge variant="secondary">{summary?.overdueTasksCount || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid="alert-regulatory-changes">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">Pending Regulatory Changes</span>
                      </div>
                      <Badge variant="secondary">{summary?.pendingRegulatoryChanges || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted/50" data-testid="alert-vendor-overdue">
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
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          {impactLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => <StatCardSkeleton key={i} />)}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-success-rate">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-emerald-500/10">
                        <Target className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Success Rate</p>
                        <p className="text-xl font-semibold" data-testid="text-success-rate">{impact?.successRate || 0}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-automation-rate">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-violet-500/10">
                        <Zap className="h-5 w-5 text-violet-600" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Automation Rate</p>
                        <p className="text-xl font-semibold" data-testid="text-automation-rate">{summary?.automationRate || 0}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white/50 dark:bg-white/[0.02]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-amber-500/10">
                        <Timer className="h-5 w-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total Hours Saved</p>
                        <p className="text-xl font-semibold">{impact?.hoursEstimatedSaved || 0}h</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white/50 dark:bg-white/[0.02]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-green-500/10">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total Auto-Completed</p>
                        <p className="text-xl font-semibold">{impact?.tasksAutoCompleted || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-white/50 dark:bg-white/[0.02]" data-testid="card-top-automations">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Top Automations</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {(impact?.topAutomations || []).slice(0, 5).map((auto: any, i: number) => (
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
                      {(!impact?.topAutomations || impact.topAutomations.length === 0) && (
                        <p className="text-sm text-muted-foreground">No automation rules configured yet</p>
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
                        <div key={activity.id} className="flex items-start justify-between gap-2" data-testid={`recent-activity-${activity.id}`}>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium truncate">{activity.ruleName}</span>
                              {activity.success ? (
                                <Badge variant="outline" className="text-xs text-green-600 border-green-600">Success</Badge>
                              ) : (
                                <Badge variant="destructive" className="text-xs">Failed</Badge>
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

              <div className="flex justify-center pt-2">
                <Link href="/operations-center">
                  <Button variant="outline" size="sm" data-testid="button-view-operations-center">
                    <Sparkles className="h-4 w-4 mr-1" />
                    View Operations Center
                  </Button>
                </Link>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
