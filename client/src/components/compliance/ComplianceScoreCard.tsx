import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

interface RegulationScore {
  name: string;
  score: number;
  weight: number;
  status: "compliant" | "partial" | "non_compliant";
}

interface ScoreComponent {
  name: string;
  score: number;
  weight: number;
  description: string;
}

interface ComplianceScoreData {
  overallScore: number;
  previousScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  trend: "improving" | "declining" | "stable";
  regulations: RegulationScore[];
  components: ScoreComponent[];
  lastUpdated: string;
}

function getRiskLevelColor(level: string) {
  switch (level) {
    case "low":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
    case "medium":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "high":
      return "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30";
    case "critical":
      return "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function getScoreColor(score: number) {
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  if (score >= 40) return "text-orange-500";
  return "text-red-500";
}

function getProgressColor(score: number) {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  if (score >= 40) return "bg-orange-500";
  return "bg-red-500";
}

function getStatusIcon(status: string) {
  switch (status) {
    case "compliant":
      return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    case "partial":
      return <AlertCircle className="w-4 h-4 text-amber-500" />;
    case "non_compliant":
      return <XCircle className="w-4 h-4 text-red-500" />;
    default:
      return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
  }
}

function TrendIndicator({ trend, change }: { trend: string; change: number }) {
  const Icon = trend === "improving" ? TrendingUp : trend === "declining" ? TrendingDown : Minus;
  const color =
    trend === "improving"
      ? "text-emerald-500"
      : trend === "declining"
        ? "text-red-500"
        : "text-muted-foreground";

  return (
    <div className={`flex items-center gap-1 text-sm ${color}`}>
      <Icon className="w-4 h-4" />
      <span>
        {change > 0 ? "+" : ""}
        {change}%
      </span>
    </div>
  );
}

function CircularProgress({ score, size = 160 }: { score: number; size?: number }) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="text-muted/20"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={`${getScoreColor(score)} transition-all duration-1000 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}</span>
        <span className="text-sm text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

export function ComplianceScoreCard() {
  const { data, isLoading, error } = useQuery<ComplianceScoreData>({
    queryKey: ["/api/compliance-score"],
  });

  if (isLoading) {
    return (
      <Card data-testid="card-compliance-score-loading">
        <CardHeader className="pb-2">
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-6">
            <Skeleton className="w-40 h-40 rounded-full mx-auto lg:mx-0" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card data-testid="card-compliance-score-error">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <AlertTriangle className="w-5 h-5" />
            <span>Unable to load compliance score</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const scoreChange = data.overallScore - data.previousScore;

  return (
    <Card
      className="overflow-hidden rounded-2xl border-none shadow-sm bg-gradient-to-br from-card to-card/50"
      data-testid="card-compliance-score"
    >
      <CardHeader className="pb-2 border-b">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg font-bold flex items-center gap-2 tracking-tight">
            <Shield className="w-6 h-6 text-primary" />
            Compliance Health Score
          </CardTitle>
          <div className="flex items-center gap-3">
            <Badge
              variant="outline"
              className={`rounded-full px-4 py-0.5 font-bold uppercase tracking-widest text-[10px] ${getRiskLevelColor(data.riskLevel)}`}
            >
              {data.riskLevel.charAt(0).toUpperCase() + data.riskLevel.slice(1)} Risk
            </Badge>
            <TrendIndicator trend={data.trend} change={scoreChange} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex flex-col items-center gap-4">
            <CircularProgress score={data.overallScore} />
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter bg-muted px-3 py-1 rounded-full">
              Updated: {new Date(data.lastUpdated).toLocaleDateString()}
            </p>
          </div>

          <div className="flex-1 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                  Regulation Breakdown
                </h4>
              </div>
              <div className="grid gap-3">
                {data.regulations.map((reg) => (
                  <div
                    key={reg.name}
                    className="flex items-center justify-between gap-4 p-3 rounded-xl border border-border/50 bg-card/50 hover-elevate transition-all duration-300"
                    data-testid={`row-regulation-${reg.name.toLowerCase().replace(/[\s\/]+/g, "-")}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1 rounded-full bg-background">
                        {getStatusIcon(reg.status)}
                      </div>
                      <span className="text-sm font-bold tracking-tight">{reg.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 hidden sm:block">
                        <Progress value={reg.score} className="h-2 rounded-full" />
                      </div>
                      <Badge
                        variant="outline"
                        className={`rounded-full font-black text-xs min-w-[50px] justify-center ${getScoreColor(reg.score)}`}
                      >
                        {reg.score}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border/50">
              <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
                Score Components
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.components.map((comp) => (
                  <div
                    key={comp.name}
                    className="flex flex-col gap-1 p-3 rounded-xl bg-muted/30"
                    data-testid={`row-component-${comp.name.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {comp.name}
                      </span>
                      <span className={`text-sm font-black ${getScoreColor(comp.score)}`}>
                        {comp.score}%
                      </span>
                    </div>
                    <Progress value={comp.score} className="h-1 rounded-full" />
                    <span className="text-[10px] text-muted-foreground mt-1">
                      Weight: {comp.weight}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ComplianceScoreCard;
