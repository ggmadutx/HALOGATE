import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Route,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  Shield,
  Globe,
  AlertTriangle,
  TrendingUp,
  Layers,
  Target,
  Compass
} from "lucide-react";
import { Link } from "wouter";
import { useEffect } from "react";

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

export default function ReadinessPathsPage() {
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Readiness Paths | Halogate";
  }, []);

  const { data, isLoading, isError } = useQuery<{ paths: ReadinessPath[] }>({
    queryKey: ["/api/readiness-paths"],
  });

  const updateMutation = useMutation({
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

  const paths = data?.paths ?? [];
  const totalControls = paths.reduce((s, p) => s + p.requiredControls, 0);
  const completedControls = paths.reduce((s, p) => s + p.completedControls, 0);
  const readyPaths = paths.filter(p => p.stage === "ready").length;
  const activePaths = paths.filter(p => p.stage !== "not_started").length;
  const overallProgress = totalControls > 0 ? Math.round((completedControls / totalControls) * 100) : 0;

  const stageProgress = (stage: string) => {
    const cfg = STAGE_CONFIG[stage];
    return cfg ? (cfg.order / 4) * 100 : 0;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="readiness-paths-loading">
        <div className="h-8 bg-muted rounded w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted rounded-lg" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-muted rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6" data-testid="readiness-paths-error">
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardContent className="py-12 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to Load Readiness Paths</h3>
            <p className="text-muted-foreground">Something went wrong. Please try refreshing the page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-in fade-in-0 duration-500" data-testid="readiness-paths-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Compass className="h-6 w-6 text-teal-500" />
            Readiness Paths
          </h1>
          <p className="text-muted-foreground mt-1">Your personalized compliance roadmaps across jurisdictions and frameworks</p>
        </div>
        <Badge variant="outline" className="text-sm" data-testid="badge-path-count">
          {paths.length} paths
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="section-summary-stats">
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-teal-500/10">
                <Route className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-total-paths">{paths.length}</p>
                <p className="text-sm text-muted-foreground">Total Paths</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <TrendingUp className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-active-paths">{activePaths}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-ready-paths">{readyPaths}</p>
                <p className="text-sm text-muted-foreground">Ready</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Target className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-overall-progress">{overallProgress}%</p>
                <p className="text-sm text-muted-foreground">Controls Done</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="section-readiness-cards">
        {paths.map((path) => {
          const cfg = STAGE_CONFIG[path.stage] || STAGE_CONFIG.not_started;
          const controlPct = path.requiredControls > 0 ? Math.round((path.completedControls / path.requiredControls) * 100) : 0;
          const docPct = path.requiredDocuments > 0 ? Math.round((path.completedDocuments / path.requiredDocuments) * 100) : 0;

          return (
            <Card key={path.id} className="group overflow-visible bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 hover:border-teal-500/30 transition-all" data-testid={`card-readiness-path-${path.frameworkId}`}>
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

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Layers className="h-3 w-3" /> Stage Progress</span>
                  <span>{Math.round(stageProgress(path.stage))}%</span>
                </div>
                <Progress value={stageProgress(path.stage)} className="h-1.5" />

                {path.estimatedWeeks && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    ~{path.estimatedWeeks} weeks estimated
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100 dark:border-white/5">
                  <label htmlFor={`stage-select-${path.id}`} className="text-xs text-muted-foreground mb-1 block">Update Stage</label>
                  <Select
                    value={path.stage}
                    onValueChange={(val) => updateMutation.mutate({ id: path.id, stage: val })}
                    disabled={updateMutation.isPending}
                    data-testid={`select-stage-${path.id}`}
                  >
                    <SelectTrigger id={`stage-select-${path.id}`} className="h-8 text-xs" data-testid={`trigger-stage-${path.id}`}>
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
                    <Button variant="ghost" size="sm" className="w-full text-xs text-teal-600 hover:text-teal-700 justify-between" data-testid={`button-next-action-${path.id}`}>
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

      {paths.length === 0 && (
        <Card className="bg-white/50 dark:bg-white/[0.02]">
          <CardContent className="py-12 text-center">
            <Compass className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Readiness Paths Yet</h3>
            <p className="text-muted-foreground">Your personalized compliance roadmaps will appear here based on your jurisdiction selections.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
