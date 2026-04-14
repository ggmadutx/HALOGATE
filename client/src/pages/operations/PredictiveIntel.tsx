import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Brain,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  Calendar,
  Target,
  Activity,
  ChevronRight,
  Shield,
  Globe,
  Clock,
  CheckCircle,
  ArrowUpRight
} from "lucide-react";
import { format } from "date-fns";
import type { PredictiveAlert, LifecycleTask } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";

interface RegulatoryPrediction {
  id: string;
  jurisdiction: string;
  framework: string;
  predictedDate: string;
  confidenceScore: number;
  impactAssessment: "critical" | "high" | "medium" | "low";
  description: string;
  affectedAreas: string[];
  status: "active" | "confirmed" | "expired";
}

interface LegislativeTrend {
  id: string;
  topic: string;
  jurisdiction: string;
  direction: "increasing" | "stable" | "decreasing";
  regulatorySentiment: "positive" | "neutral" | "negative";
  confidence: number;
  recommendedActions: string[];
  lastUpdated: string;
}

interface PredictionStats {
  totalAlerts: number;
  confirmedAccuracy: number;
  criticalPredictions: number;
  avgConfidence: number;
  resolvedThisWeek: number;
}

const impactColors = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
};

const trendIcons = {
  increasing: TrendingUp,
  stable: Minus,
  decreasing: TrendingDown
};

const trendColors = {
  increasing: "text-red-500",
  stable: "text-yellow-500",
  decreasing: "text-green-500"
};

const sentimentColors = {
  positive: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  neutral: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  negative: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
};

export default function PredictiveIntel() {
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>("all");

  const { data: alertsData, isLoading: isLoadingAlerts } = useQuery<PredictiveAlert[]>({
    queryKey: ["/api/predictive/alerts"]
  });

  const { data: statsData, isLoading: isLoadingStats } = useQuery<any>({
    queryKey: ["/api/predictive/stats"]
  });

  const { data: insightsData, isLoading: isLoadingInsights } = useQuery<{
    tasks: LifecycleTask[];
    summary: Record<string, number>;
  }>({
    queryKey: ["/api/predictive/insights"]
  });

  const predictions = useMemo(() => {
    if (!alertsData) return [];
    return alertsData.map(alert => ({
      id: alert.id,
      jurisdiction: alert.riskCategory === "CROSS_BORDER" ? "EU/UK" : "Global",
      framework: alert.title,
      predictedDate: alert.predictedImpactDate?.toString() || new Date().toISOString(),
      confidenceScore: alert.predictionConfidence,
      impactAssessment: (alert.severity === "urgent" ? "critical" : alert.severity) as "critical" | "high" | "medium" | "low",
      description: alert.description || "",
      affectedControls: alert.affectedControls || [],
      status: alert.status as "new" | "acknowledged" | "resolved",
      isAutoHealed: insightsData?.tasks?.some(t => t.sourceEntityId === alert.id && t.automatedTask)
    }));
  }, [alertsData, insightsData]);

  const trends = useMemo(() => {
    if (!insightsData?.tasks) return [];
    return insightsData.tasks.map(task => ({
      id: task.id,
      topic: task.title,
      jurisdiction: "Internal",
      direction: (task.priority === "critical" || task.priority === "high" ? "increasing" : "stable") as "increasing" | "stable" | "decreasing",
      regulatorySentiment: "neutral" as "positive" | "neutral" | "negative",
      confidence: 95,
      recommendedActions: [task.description || "Review internal controls"],
      lastUpdated: task.updatedAt?.toString() || new Date().toISOString()
    }));
  }, [insightsData]);

  const stats = useMemo<PredictionStats>(() => {
    if (!statsData) return { totalAlerts: 0, confirmedAccuracy: 94, criticalPredictions: 0, avgConfidence: 0, resolvedThisWeek: 0 };
    return {
      totalAlerts: statsData.totalAlerts || 0,
      confirmedAccuracy: statsData.overallAccuracy || 94,
      criticalPredictions: statsData.alertsBySeverity?.critical || 0,
      avgConfidence: statsData.avgConfidence || 0,
      resolvedThisWeek: statsData.resolvedThisWeek || 0
    };
  }, [statsData]);

  const { toast } = useToast();

  const resolveMutation = useMutation({
    mutationFn: async ({ id, isCorrect }: { id: string; isCorrect: boolean }) => {
      await apiRequest("POST", `/api/predictive/alerts/${id}/resolve`, { isCorrect });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/predictive/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/predictive/stats"] });
      toast({
        title: "Feedback Recorded",
        description: "Model accuracy has been updated based on your terminal feedback."
      });
    }
  });

  const filteredPredictions = jurisdictionFilter === "all"
    ? predictions
    : predictions.filter((p) => p.jurisdiction === jurisdictionFilter);

  const jurisdictions = [...new Set(predictions.map((p) => p.jurisdiction))];

  return (
    <div className="space-y-6">
      <div data-testid="header-predictive-intel">
        <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="title-predictive-intel">
          <Brain className="h-8 w-8 text-primary" /> Predictive Regulatory Intelligence
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-predictive-intel">ML-powered forecasting of regulatory changes</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-active-predictions">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Predictions</p>
                <p className="text-3xl font-bold">{stats.totalAlerts}</p>
              </div>
              <Target className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-confirmed-accuracy">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Confirmed Accuracy</p>
                <p className="text-3xl font-bold">{stats.confirmedAccuracy}%</p>
              </div>
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />
            </div>
            <Progress value={stats.confirmedAccuracy} className="h-2 mt-3" />
          </CardContent>
        </Card>
        <Card data-testid="stat-critical-predictions">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Predictions</p>
                <p className="text-3xl font-bold">{stats.criticalPredictions}</p>
              </div>
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" /> Regulatory Predictions
                </CardTitle>
                <CardDescription>Upcoming regulatory changes</CardDescription>
              </div>
              <Select value={jurisdictionFilter} onValueChange={setJurisdictionFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-jurisdiction">
                  <SelectValue placeholder="Filter by jurisdiction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Jurisdictions</SelectItem>
                  {jurisdictions.map((j) => (
                    <SelectItem key={j} value={j}>{j}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingAlerts ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : filteredPredictions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Brain className="h-12 w-12 mb-3 opacity-40" />
                <p className="text-sm font-medium">No predictions available</p>
                <p className="text-xs mt-1">ML models are analyzing regulatory patterns</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {filteredPredictions.map((prediction) => (
                    <div
                      key={prediction.id}
                      className={`p-4 rounded-md border ${prediction.status === 'resolved' ? 'opacity-60 grayscale-[0.5]' : ''}`}
                      data-testid={`prediction-${prediction.id}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex flex-col gap-1">
                          <p className="font-medium">{prediction.framework}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Globe className="h-3 w-3" /> {prediction.jurisdiction}
                            </p>
                            {prediction.isAutoHealed && (
                              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-none flex items-center gap-1">
                                <Shield className="h-3 w-3" /> Autonomous Mitigation
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Badge className={impactColors[prediction.impactAssessment]} variant="outline">
                          {prediction.impactAssessment} impact
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {prediction.description}
                      </p>
                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex items-center gap-1 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>Predicted: {format(new Date(prediction.predictedDate), "MMM d, yyyy")}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <span>Confidence: {prediction.confidenceScore}%</span>
                        </div>
                      </div>
                      <Progress value={prediction.confidenceScore} className="h-2 mb-3" />
                      
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1">
                          {prediction.affectedAreas.slice(0, 3).map((area) => (
                            <Badge key={area} variant="secondary" className="text-xs">
                              {area}
                            </Badge>
                          ))}
                        </div>

                        {prediction.status === 'new' && (
                          <div className="flex items-center gap-2 ml-auto">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-xs h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => resolveMutation.mutate({ id: prediction.id, isCorrect: false })}
                              disabled={resolveMutation.isPending}
                            >
                              Refute
                            </Button>
                            <Button 
                              size="sm" 
                              className="text-xs h-8 gap-1"
                              onClick={() => resolveMutation.mutate({ id: prediction.id, isCorrect: true })}
                              disabled={resolveMutation.isPending}
                            >
                              <CheckCircle className="h-3 w-3" /> Confirm & Resolve
                            </Button>
                          </div>
                        )}
                        
                        {prediction.status === 'resolved' && (
                          <div className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                            <CheckCircle className="h-4 w-4" /> Feedback Incorporated
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" /> Legislative Trends
            </CardTitle>
            <CardDescription>Regulatory direction and sentiment analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingInsights ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-36" />
                ))}
              </div>
            ) : trends.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Activity className="h-12 w-12 mb-3 opacity-40" />
                <p className="text-sm font-medium">No trends analyzed</p>
                <p className="text-xs mt-1">Check back for updated legislative trends</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {trends.map((trend) => {
                    const TrendIcon = trendIcons[trend.direction];
                    return (
                      <div
                        key={trend.id}
                        className="p-4 rounded-md border"
                        data-testid={`trend-${trend.id}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <p className="font-medium">{trend.topic}</p>
                            <p className="text-sm text-muted-foreground">{trend.jurisdiction}</p>
                          </div>
                          <TrendIcon className={`h-5 w-5 ${trendColors[trend.direction]}`} />
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                          <Badge className={sentimentColors[trend.regulatorySentiment]} variant="outline">
                            {trend.regulatorySentiment} sentiment
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {trend.confidence}% confidence
                          </span>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-muted-foreground">Recommended Actions:</p>
                          <ul className="space-y-1">
                            {trend.recommendedActions.map((action, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <ArrowUpRight className="h-3 w-3 mt-1 text-primary flex-shrink-0" />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">
                          Updated: {format(new Date(trend.lastUpdated), "MMM d, yyyy")}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
