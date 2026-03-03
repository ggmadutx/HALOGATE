import { useQuery } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Badge } from "@/components/ui/badge";
import { Shield, RefreshCw, TrendingUp, BookOpen, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";

interface ComplianceScoreData {
  overallScore: number;
  controlScore: number;
  trainingScore: number;
  breakdown: {
    controls: {
      total: number;
      verified: number;
      implemented: number;
      inProgress: number;
      notImplemented: number;
      failed: number;
    };
    training: {
      totalModules: number;
      requiredModules: number;
      completedModules: number;
      inProgressModules: number;
    };
    weights: {
      controls: number;
      training: number;
    };
  };
  calculatedAt: string;
}

function ComplianceGauge({ score, size = 160 }: { score: number; size?: number }) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  
  const getScoreColor = (s: number) => {
    if (s >= 80) return "text-emerald-500";
    if (s >= 60) return "text-amber-500";
    return "text-red-500";
  };

  return (
    <div className="relative flex flex-col items-center" style={{ width: size, height: size / 2 + 36 }}>
      <svg className="transform" width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`}>
        <path
          className="text-muted/20"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          strokeLinecap="round"
          d={`M ${strokeWidth / 2}, ${size / 2} A ${radius}, ${radius} 0 0 1 ${size - strokeWidth / 2}, ${size / 2}`}
        />
        <path
          className={`${getScoreColor(score)} transition-all duration-1000 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          stroke="currentColor"
          fill="transparent"
          strokeLinecap="round"
          d={`M ${strokeWidth / 2}, ${size / 2} A ${radius}, ${radius} 0 0 1 ${size - strokeWidth / 2}, ${size / 2}`}
        />
      </svg>
      <div className="absolute bottom-0 flex flex-col items-center">
        <span className={`text-3xl font-bold ${getScoreColor(score)}`}>{score}</span>
        <span className="text-xs text-muted-foreground">Compliance Score</span>
      </div>
    </div>
  );
}

function RegulationBadge({ regulation, score, gap }: { regulation: string; score: number; gap: number }) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    if (s >= 60) return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
  };

  return (
    <div className="flex items-center justify-between gap-2 p-2 rounded-lg border">
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-sm font-medium">{regulation}</span>
        {gap > 0 && (
          <Badge variant="outline" className="text-xs">
            {gap} gaps
          </Badge>
        )}
      </div>
      <Badge className={`${getScoreColor(score)} border text-xs`}>
        {score}%
      </Badge>
    </div>
  );
}

export function ComplianceScoreWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "compliance-score");

  const { data: scoreData, isLoading } = useQuery<ComplianceScoreData>({
    queryKey: ["/api/compliance-score/current"],
    refetchInterval: 60000,
  });

  const recalculateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/compliance-score/recalculate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance-score/current"] });
    },
  });

  if (!widgetConfig?.visible) return null;

  const overallScore = scoreData?.overallScore ?? 0;
  const controlScore = scoreData?.controlScore ?? 0;
  const trainingScore = scoreData?.trainingScore ?? 0;
  const breakdown = scoreData?.breakdown;

  const controlGaps = breakdown?.controls?.notImplemented ?? 0;
  const trainingGaps = breakdown?.training 
    ? Math.max(0, (breakdown.training.requiredModules || 0) - (breakdown.training.completedModules || 0))
    : 0;

  const scoreBreakdown = [
    { 
      regulation: "Controls", 
      score: controlScore, 
      gap: controlGaps,
      icon: <ShieldCheck className="h-3 w-3" />,
      description: `${breakdown?.controls?.implemented ?? 0}/${breakdown?.controls?.total ?? 0} implemented`
    },
    { 
      regulation: "Training", 
      score: trainingScore, 
      gap: trainingGaps,
      icon: <BookOpen className="h-3 w-3" />,
      description: `${breakdown?.training?.completedModules ?? 0}/${breakdown?.training?.requiredModules ?? 0} completed`
    },
  ];

  return (
    <div className={getWidgetGridClass(widgetConfig.size)}>
      <WidgetWrapper
        id="compliance-score"
        title="Compliance Score"
        icon={<Shield className="w-4 h-4 text-primary" />}
        testId="widget-compliance-score"
        headerActions={
          <Button
            size="icon"
            variant="ghost"
            onClick={() => recalculateMutation.mutate()}
            disabled={recalculateMutation.isPending}
            data-testid="button-recalculate-score"
          >
            <RefreshCw className={`h-4 w-4 ${recalculateMutation.isPending ? 'animate-spin' : ''}`} />
          </Button>
        }
      >
        <div className="flex flex-col items-center space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <ComplianceGauge score={overallScore} />
              <div className="w-full space-y-2">
                {scoreBreakdown.map((item) => (
                  <div key={item.regulation} className="flex items-center justify-between gap-2 p-2 rounded-lg border">
                    <div className="flex items-center gap-2">
                      {item.icon}
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{item.regulation}</span>
                        <span className="text-xs text-muted-foreground">{item.description}</span>
                      </div>
                    </div>
                    <Badge className={`${item.score >= 80 ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : item.score >= 60 ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-red-500/10 text-red-600 border-red-500/20'} border text-xs`}>
                      {item.score}%
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {controlGaps + trainingGaps > 0 ? (
                  <Badge variant="outline" className="text-amber-500 border-amber-500/30">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {controlGaps + trainingGaps} items need attention
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
                    All up to date
                  </Badge>
                )}
              </div>
              {scoreData?.calculatedAt && (
                <p className="text-xs text-muted-foreground">
                  Updated {new Date(scoreData.calculatedAt).toLocaleString()}
                </p>
              )}
            </>
          )}
        </div>
      </WidgetWrapper>
    </div>
  );
}
