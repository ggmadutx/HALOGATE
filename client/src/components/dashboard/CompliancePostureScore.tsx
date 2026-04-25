import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";

interface FrameworkBreakdown {
  id: string;
  name: string;
  score: number;
  previousScore: number;
  totalControls: number;
  implementedControls: number;
}

interface CompliancePostureData {
  overallScore: number;
  previousScore: number;
  trend: "up" | "down" | "stable";
  trendDelta: number;
  lastAssessmentDate: string;
  frameworks: FrameworkBreakdown[];
}

function getScoreColor(score: number) {
  if (score >= 70) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 40) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function getScoreStrokeColor(score: number) {
  if (score >= 70) return "#22c55e";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
}

function getScoreTrackColor(score: number) {
  if (score >= 70) return "rgba(34,197,94,0.15)";
  if (score >= 40) return "rgba(245,158,11,0.15)";
  return "rgba(239,68,68,0.15)";
}

function CircularScore({ score }: { score: number }) {
  const size = 140;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={getScoreTrackColor(score)}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={getScoreStrokeColor(score)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className={`text-3xl font-bold ${getScoreColor(score)}`}
          data-testid="text-compliance-posture-score"
        >
          {score}%
        </span>
        <span className="text-xs text-muted-foreground">Posture Score</span>
      </div>
    </div>
  );
}

export function CompliancePostureScore() {
  const { data, isLoading } = useQuery<CompliancePostureData>({
    queryKey: ["/api/compliance-posture/score"],
  });

  if (isLoading) {
    return (
      <Card data-testid="widget-compliance-posture-loading">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Compliance Posture
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <Skeleton className="h-36 w-36 rounded-full" />
          </div>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const TrendIcon = data.trend === "up" ? TrendingUp : TrendingDown;
  const trendColor =
    data.trend === "up"
      ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
      : "text-red-600 dark:text-red-400 bg-red-500/10";

  return (
    <Card data-testid="widget-compliance-posture">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Compliance Posture
          </CardTitle>
          <Badge variant="outline" className={trendColor} data-testid="badge-posture-trend">
            <TrendIcon className="w-3 h-3 mr-1" />
            {data.trend === "up" ? "+" : "-"}
            {data.trendDelta}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <CircularScore score={data.overallScore} />
        </div>

        <div className="space-y-3">
          {data.frameworks.map((fw) => {
            const delta = fw.score - fw.previousScore;
            return (
              <div key={fw.id} className="space-y-1" data-testid={`framework-posture-${fw.id}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{fw.name}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs ${delta >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                    >
                      {delta >= 0 ? "+" : ""}
                      {delta}%
                    </span>
                    <span className={`text-sm font-semibold ${getScoreColor(fw.score)}`}>
                      {fw.score}%
                    </span>
                  </div>
                </div>
                <Progress value={fw.score} className="h-1.5" />
              </div>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Last assessed: {new Date(data.lastAssessmentDate).toLocaleDateString()}
        </p>

        <Button
          variant="outline"
          className="w-full gap-2"
          asChild
          data-testid="button-view-posture-details"
        >
          <Link href="/iso-gap-analysis">
            View Details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
