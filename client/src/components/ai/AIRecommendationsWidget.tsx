import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, AlertTriangle, ArrowRight, X, TrendingUp, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

interface Recommendation {
  id: string;
  type: "critical" | "high" | "medium" | "low";
  category: string;
  title: string;
  description: string;
  rationale: string;
  impact: string;
  effort: "quick" | "medium" | "complex";
  estimatedTime: string;
  action: {
    label: string;
    url: string;
    method?: "navigate" | "api" | "modal";
  };
  dismissable: boolean;
  tags: string[];
}

interface RecommendationResult {
  recommendations: Recommendation[];
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    totalImpactScore: number;
    priorityRecommendations: Recommendation[];
  };
  insights: {
    auditReadinessScore: number;
    riskAreas: string[];
    strengths: string[];
    nextMilestone: string | null;
  };
}

export default function AIRecommendationsWidget() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<RecommendationResult>({
    queryKey: ["/api/ai-recommendations"],
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/ai-recommendations/dismiss/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-recommendations"] });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Recommendations
          </CardTitle>
          <CardDescription>Loading intelligent recommendations...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data || data.recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Recommendations
          </CardTitle>
          <CardDescription>You're all caught up!</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No recommendations at this time. Great work maintaining compliance!
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { recommendations, summary, insights } = data;
  const topRecommendations = summary.priorityRecommendations.slice(0, 3);

  const getSeverityColor = (type: string) => {
    switch (type) {
      case "critical":
        return "destructive";
      case "high":
        return "default";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "outline";
    }
  };

  const getSeverityIcon = (type: string) => {
    if (type === "critical" || type === "high") {
      return <AlertTriangle className="h-4 w-4" />;
    }
    return <TrendingUp className="h-4 w-4" />;
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case "quick":
        return "text-green-600";
      case "medium":
        return "text-yellow-600";
      case "complex":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              AI Recommendations
            </CardTitle>
            <CardDescription>
              {summary.critical + summary.high} high-priority actions recommended
            </CardDescription>
          </div>
          {insights.auditReadinessScore !== undefined && (
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {insights.auditReadinessScore}%
              </div>
              <div className="text-xs text-muted-foreground">Audit Ready</div>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {summary.critical > 0 && (
            <div className="text-center">
              <div className="text-lg font-bold text-red-600">{summary.critical}</div>
              <div className="text-xs text-muted-foreground">Critical</div>
            </div>
          )}
          {summary.high > 0 && (
            <div className="text-center">
              <div className="text-lg font-bold text-orange-600">{summary.high}</div>
              <div className="text-xs text-muted-foreground">High</div>
            </div>
          )}
          {summary.medium > 0 && (
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-600">{summary.medium}</div>
              <div className="text-xs text-muted-foreground">Medium</div>
            </div>
          )}
          {summary.low > 0 && (
            <div className="text-center">
              <div className="text-lg font-bold text-gray-600">{summary.low}</div>
              <div className="text-xs text-muted-foreground">Low</div>
            </div>
          )}
        </div>

        {/* Next Milestone */}
        {insights.nextMilestone && (
          <Alert className="border-purple-200 bg-purple-50">
            <TrendingUp className="h-4 w-4 text-purple-600" />
            <AlertTitle className="text-purple-900">Next Milestone</AlertTitle>
            <AlertDescription className="text-purple-700">
              {insights.nextMilestone}
            </AlertDescription>
          </Alert>
        )}

        {/* Top Recommendations */}
        <div className="space-y-3">
          {topRecommendations.map((rec) => (
            <Alert
              key={rec.id}
              variant={rec.type === "critical" ? "destructive" : "default"}
              className="relative"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getSeverityIcon(rec.type)}
                    <AlertTitle className="text-sm">{rec.title}</AlertTitle>
                  </div>
                  <AlertDescription className="text-xs">
                    {rec.description}
                  </AlertDescription>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={getSeverityColor(rec.type)} className="text-xs">
                      {rec.type}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {rec.category}
                    </Badge>
                    <span className={`text-xs ${getEffortColor(rec.effort)}`}>
                      {rec.estimatedTime}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => navigate(rec.action.url)}
                      className="h-8"
                    >
                      {rec.action.label}
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                    {rec.dismissable && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => dismissMutation.mutate(rec.id)}
                        className="h-8"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Alert>
          ))}
        </div>

        {recommendations.length > 3 && (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate("/ai-recommendations")}
          >
            View All {recommendations.length} Recommendations
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
