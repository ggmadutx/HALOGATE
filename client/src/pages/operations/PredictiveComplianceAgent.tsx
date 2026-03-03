import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  Sparkles,
  Brain,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Eye,
  Play,
  RefreshCw,
  Shield,
  FileWarning,
  Calendar,
  Building2,
  Scale,
  Zap,
  Target,
  Activity,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  Database,
  X,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow, format } from "date-fns";

interface RecommendedAction {
  priority: "urgent" | "high" | "medium" | "low";
  action: string;
  estimatedEffort: string;
  deadline?: string;
}

interface PredictiveAlert {
  id: string;
  orgId: string | null;
  predictionType: string;
  riskCategory: string;
  severity: "low" | "medium" | "high" | "critical";
  predictionConfidence: number;
  title: string;
  description: string | null;
  affectedControls: string[] | null;
  recommendedActions: RecommendedAction[] | null;
  predictedImpactDate: string | null;
  status: "new" | "acknowledged" | "resolved" | "dismissed";
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

interface PredictionModel {
  id: string;
  name: string;
  description: string | null;
  modelType: string;
  accuracyScore: number | null;
  totalPredictions: number | null;
  correctPredictions: number | null;
  lastTrainedAt: string | null;
  isActive: boolean | null;
}

interface PredictiveStats {
  totalAlerts: number;
  alertsBySeverity: Record<string, number>;
  alertsByType: Record<string, number>;
  alertsByStatus: Record<string, number>;
  avgConfidence: number;
  resolvedThisWeek: number;
  activeModels: number;
  overallAccuracy: number;
}

function getSeverityColor(severity: string) {
  switch (severity) {
    case "critical": return "destructive";
    case "high": return "destructive";
    case "medium": return "secondary";
    case "low": return "outline";
    default: return "secondary";
  }
}

function getSeverityBgColor(severity: string) {
  switch (severity) {
    case "critical": return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
    case "high": return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20";
    case "medium": return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    case "low": return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    default: return "bg-muted text-muted-foreground";
  }
}

function getTypeIcon(type: string) {
  switch (type) {
    case "regulatory_change": return Scale;
    case "control_drift": return Activity;
    case "audit_deadline": return Calendar;
    case "evidence_expiration": return FileWarning;
    case "framework_update": return Shield;
    case "vendor_risk": return Building2;
    default: return AlertTriangle;
  }
}

function getTypeLabel(type: string) {
  switch (type) {
    case "regulatory_change": return "Regulatory Change";
    case "control_drift": return "Control Drift";
    case "audit_deadline": return "Audit Deadline";
    case "evidence_expiration": return "Evidence Expiration";
    case "framework_update": return "Framework Update";
    case "vendor_risk": return "Vendor Risk";
    default: return type;
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case "urgent": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "high": return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
    case "medium": return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    case "low": return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    default: return "bg-muted text-muted-foreground";
  }
}

/** Returns true if this alert was generated from real database signals (not demo data). */
function isLiveDataAlert(alert: PredictiveAlert): boolean {
  return !!(alert.description?.includes("[Signal:") || alert.title?.startsWith("[Signal:"));
}

function AlertCard({ alert, onAcknowledge, onResolve, isPending }: {
  alert: PredictiveAlert;
  onAcknowledge: () => void;
  onResolve: (wasCorrect?: boolean) => void;
  isPending: boolean;
}) {
  const Icon = getTypeIcon(alert.predictionType);
  const [expanded, setExpanded] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const liveData = isLiveDataAlert(alert);

  return (
    <Card 
      className={`transition-all ${alert.severity === "critical" ? "border-red-500/30" : ""}`}
      data-testid={`card-alert-${alert.id}`}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`flex items-center justify-center w-10 h-10 rounded-md ${getSeverityBgColor(alert.severity)}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={getSeverityColor(alert.severity) as any} className="uppercase text-xs">
                {alert.severity}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {getTypeLabel(alert.predictionType)}
              </Badge>
              {liveData && (
                <Badge variant="outline" className="text-xs gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                  <Database className="w-2.5 h-2.5" />
                  Live Data
                </Badge>
              )}
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Target className="w-3 h-3" />
                {alert.predictionConfidence}% confidence
              </div>
            </div>
            <h3 className="font-semibold text-sm leading-tight">{alert.title}</h3>
            {alert.predictedImpactDate && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Impact expected {formatDistanceToNow(new Date(alert.predictedImpactDate), { addSuffix: true })}
              </p>
            )}
          </div>
        </div>
        <Badge 
          variant="outline" 
          className={alert.status === "new" ? "animate-pulse" : ""}
          data-testid={`badge-status-${alert.id}`}
        >
          {alert.status}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {alert.description && (
          <p className="text-sm text-muted-foreground">{alert.description}</p>
        )}

        {alert.affectedControls && alert.affectedControls.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Affected Controls</p>
            <div className="flex flex-wrap gap-1">
              {alert.affectedControls.map((control, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {control}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {alert.recommendedActions && alert.recommendedActions.length > 0 && (
          <div className="space-y-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs font-medium text-muted-foreground uppercase tracking-wide hover:text-foreground transition-colors"
              data-testid={`button-expand-${alert.id}`}
            >
              <ChevronRight className={`w-3 h-3 transition-transform ${expanded ? "rotate-90" : ""}`} />
              Recommended Actions ({alert.recommendedActions.length})
            </button>
            {expanded && (
              <div className="space-y-2 pl-4 border-l-2 border-muted">
                {alert.recommendedActions.map((action, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm">
                    <Badge variant="outline" className={`text-xs shrink-0 ${getPriorityColor(action.priority)}`}>
                      {action.priority}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{action.action}</p>
                      <p className="text-xs text-muted-foreground">Est. effort: {action.estimatedEffort}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {(alert.status === "new" || alert.status === "acknowledged") && !showFeedback && (
          <div className="flex gap-2 pt-2">
            {alert.status === "new" && (
              <Button
                size="sm"
                variant="outline"
                onClick={onAcknowledge}
                disabled={isPending}
                className="gap-1"
                data-testid={`button-acknowledge-${alert.id}`}
              >
                <Eye className="w-3 h-3" />
                Acknowledge
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowFeedback(true)}
              disabled={isPending}
              className="gap-1"
              data-testid={`button-resolve-${alert.id}`}
            >
              <CheckCircle2 className="w-3 h-3" />
              {alert.status === "acknowledged" ? "Mark Resolved" : "Resolve"}
            </Button>
          </div>
        )}

        {(alert.status === "new" || alert.status === "acknowledged") && showFeedback && (
          <div className="pt-2 rounded-md border border-muted bg-muted/30 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium">Was this prediction accurate?</p>
              <button
                onClick={() => setShowFeedback(false)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Cancel"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Your feedback improves model accuracy over time.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setShowFeedback(false); onResolve(true); }}
                disabled={isPending}
                className="gap-1 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
                data-testid={`button-feedback-yes-${alert.id}`}
              >
                <ThumbsUp className="w-3 h-3" />
                Yes, accurate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setShowFeedback(false); onResolve(false); }}
                disabled={isPending}
                className="gap-1 text-red-600 border-red-500/30 hover:bg-red-500/10"
                data-testid={`button-feedback-no-${alert.id}`}
              >
                <ThumbsDown className="w-3 h-3" />
                No, inaccurate
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => { setShowFeedback(false); onResolve(undefined); }}
                disabled={isPending}
                className="text-xs text-muted-foreground"
                data-testid={`button-feedback-skip-${alert.id}`}
              >
                Skip
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ModelCard({ model }: { model: PredictionModel }) {
  const accuracy = model.accuracyScore || 0;
  const Icon = getTypeIcon(model.modelType);

  return (
    <Card data-testid={`card-model-${model.id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-2">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-base">{model.name}</CardTitle>
            <Badge variant={model.isActive ? "default" : "secondary"}>
              {model.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-primary">{accuracy}%</p>
          <p className="text-xs text-muted-foreground">accuracy</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {model.description && (
          <p className="text-sm text-muted-foreground">{model.description}</p>
        )}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Model Accuracy</span>
            <span>{accuracy}%</span>
          </div>
          <Progress value={accuracy} className="h-2" />
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">Total Predictions</p>
            <p className="font-medium">{(model.totalPredictions || 0).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Correct</p>
            <p className="font-medium">{(model.correctPredictions || 0).toLocaleString()}</p>
          </div>
        </div>
        {model.lastTrainedAt && (
          <p className="text-xs text-muted-foreground">
            Last trained {formatDistanceToNow(new Date(model.lastTrainedAt), { addSuffix: true })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function PredictiveComplianceAgent() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("alerts");

  const { data: alerts, isLoading: alertsLoading } = useQuery<PredictiveAlert[]>({
    queryKey: ["/api/predictive-agent/alerts"],
  });

  const { data: models, isLoading: modelsLoading } = useQuery<PredictionModel[]>({
    queryKey: ["/api/predictive-agent/models"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<PredictiveStats>({
    queryKey: ["/api/predictive-agent/stats"],
  });

  const { data: status } = useQuery<{ isRunning: boolean; lastAnalysis: string | null }>({
    queryKey: ["/api/predictive-agent/status"],
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/predictive-agent/analyze", { method: "POST" });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Analysis Complete",
        description: data.message || `Generated ${data.alertsGenerated} new predictions`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/stats"] });
    },
    onError: () => {
      toast({
        title: "Analysis Failed",
        description: "Could not run prediction analysis",
        variant: "destructive",
      });
    },
  });

  const acknowledgeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/predictive-agent/alerts/${id}/acknowledge`, { method: "POST" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/stats"] });
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async ({ id, wasCorrect }: { id: string; wasCorrect?: boolean }) => {
      return apiRequest(`/api/predictive-agent/alerts/${id}/resolve`, {
        method: "POST",
        body: JSON.stringify({ wasCorrect }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/predictive-agent/models"] });
      if (variables.wasCorrect !== undefined) {
        toast({
          title: variables.wasCorrect ? "Feedback recorded: Accurate" : "Feedback recorded: Inaccurate",
          description: "Model accuracy will be updated based on your feedback.",
        });
      }
    },
  });

  const sortedAlerts = alerts?.slice().sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const severityDiff = (severityOrder[a.severity] || 4) - (severityOrder[b.severity] || 4);
    if (severityDiff !== 0) return severityDiff;
    return b.predictionConfidence - a.predictionConfidence;
  });

  const newAlerts = sortedAlerts?.filter(a => a.status === "new") || [];
  const acknowledgedAlerts = sortedAlerts?.filter(a => a.status === "acknowledged") || [];
  const resolvedAlerts = sortedAlerts?.filter(a => a.status === "resolved") || [];

  if (alertsLoading || statsLoading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Predictive Compliance Agent</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${status?.isRunning ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
              {status?.isRunning ? "Analysis in progress..." : "AI-powered risk prediction"}
            </p>
          </div>
        </div>
        <Button
          onClick={() => analyzeMutation.mutate()}
          disabled={analyzeMutation.isPending}
          className="gap-2"
          data-testid="button-run-analysis"
        >
          {analyzeMutation.isPending ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Brain className="w-4 h-4" />
              Run Analysis
            </>
          )}
        </Button>
      </div>

      <StatGrid>
        <RoundedStatCard
          title="Active Predictions"
          value={stats?.alertsByStatus?.new || 0}
          icon={AlertTriangle}
          trend={stats?.alertsByStatus?.new ? `${stats.alertsByStatus.new} need attention` : undefined}
          data-testid="stat-active-predictions"
        />
        <RoundedStatCard
          title="Avg Confidence"
          value={`${stats?.avgConfidence || 0}%`}
          icon={Target}
          trend="Prediction accuracy"
          data-testid="stat-avg-confidence"
        />
        <RoundedStatCard
          title="Resolved This Week"
          value={stats?.resolvedThisWeek || 0}
          icon={CheckCircle2}
          trend="Addressed predictions"
          data-testid="stat-resolved"
        />
        <RoundedStatCard
          title="Model Accuracy"
          value={`${stats?.overallAccuracy || 0}%`}
          icon={TrendingUp}
          trend={`${stats?.activeModels || 0} active models`}
          data-testid="stat-accuracy"
        />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Predictions by Type
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats?.alertsByType && Object.entries(stats.alertsByType).map(([type, count]) => {
              const Icon = getTypeIcon(type);
              const total = stats.totalAlerts || 1;
              const percentage = Math.round((count / total) * 100);
              return (
                <div key={type} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      <span>{getTypeLabel(type)}</span>
                    </div>
                    <span className="font-medium">{count}</span>
                  </div>
                  <Progress value={percentage} className="h-1.5" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Upcoming Impact Timeline
            </CardTitle>
            <CardDescription>Predicted compliance events in the next 90 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted" />
              <div className="space-y-4">
                {newAlerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="relative flex gap-4 pl-8">
                    <div className={`absolute left-2.5 w-3 h-3 rounded-full border-2 bg-background ${
                      alert.severity === "critical" ? "border-red-500" :
                      alert.severity === "high" ? "border-orange-500" :
                      alert.severity === "medium" ? "border-amber-500" : "border-emerald-500"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{alert.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {alert.predictedImpactDate 
                          ? format(new Date(alert.predictedImpactDate), "MMM d, yyyy")
                          : "Date TBD"
                        } - {alert.riskCategory}
                      </p>
                    </div>
                    <Badge variant={getSeverityColor(alert.severity) as any} className="shrink-0">
                      {alert.severity}
                    </Badge>
                  </div>
                ))}
                {(!newAlerts || newAlerts.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No upcoming predictions. Run analysis to generate new predictions.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="alerts" className="gap-2" data-testid="tab-alerts">
            <AlertTriangle className="w-4 h-4" />
            Alerts ({newAlerts.length + acknowledgedAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="resolved" className="gap-2" data-testid="tab-resolved">
            <CheckCircle2 className="w-4 h-4" />
            Resolved ({resolvedAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="models" className="gap-2" data-testid="tab-models">
            <Brain className="w-4 h-4" />
            Models ({models?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-4 mt-4">
          {newAlerts.length === 0 && acknowledgedAlerts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Active Predictions</h3>
                <p className="text-sm text-muted-foreground text-center mb-4">
                  Run an analysis to generate predictive compliance alerts
                </p>
                <Button onClick={() => analyzeMutation.mutate()} disabled={analyzeMutation.isPending}>
                  <Brain className="w-4 h-4 mr-2" />
                  Run Analysis
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {[...newAlerts, ...acknowledgedAlerts].map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onAcknowledge={() => acknowledgeMutation.mutate(alert.id)}
                  onResolve={(wasCorrect) => resolveMutation.mutate({ id: alert.id, wasCorrect })}
                  isPending={acknowledgeMutation.isPending || resolveMutation.isPending}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="resolved" className="space-y-4 mt-4">
          {resolvedAlerts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle2 className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Resolved Predictions</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Resolved predictions will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {resolvedAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onAcknowledge={() => {}}
                  onResolve={() => {}}
                  isPending={false}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="models" className="space-y-4 mt-4">
          {modelsLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          ) : models && models.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {models.map((model) => (
                <ModelCard key={model.id} model={model} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Brain className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Prediction Models</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Prediction models will be initialized when you run your first analysis
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
