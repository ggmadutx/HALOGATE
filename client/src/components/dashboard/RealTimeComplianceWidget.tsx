import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Shield,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  TrendingUp,
  FileCheck,
  Zap,
  Info,
} from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface ScoreBreakdown {
  baseScore: number;
  evidenceBonus: number;
  automationBonus: number;
}

interface ControlsByStatus {
  verified: number;
  implemented: number;
  in_progress: number;
  not_implemented: number;
  failed: number;
}

interface FrameworkScore {
  frameworkId: string;
  frameworkName: string;
  score: {
    score: number;
    controlsTotal: number;
    controlsImplemented: number;
    evidenceComplete: number;
    automationCoverage: number;
    lastCalculated: string;
    breakdown: ScoreBreakdown;
    controlsByStatus: ControlsByStatus;
    riskFactors: string[];
  };
}

interface OrgComplianceScores {
  orgId: string;
  overallScore: number;
  frameworks: FrameworkScore[];
  lastCalculated: string;
}

const FRAMEWORK_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  gdpr: {
    bg: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-500/20",
  },
  ccpa: {
    bg: "bg-violet-500/10",
    text: "text-violet-600 dark:text-violet-400",
    border: "border-violet-500/20",
  },
  soc2: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/20",
  },
  iso27001: {
    bg: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500/20",
  },
  iso27701: {
    bg: "bg-cyan-500/10",
    text: "text-cyan-600 dark:text-cyan-400",
    border: "border-cyan-500/20",
  },
  hipaa: {
    bg: "bg-red-500/10",
    text: "text-red-600 dark:text-red-400",
    border: "border-red-500/20",
  },
  mica: {
    bg: "bg-orange-500/10",
    text: "text-orange-600 dark:text-orange-400",
    border: "border-orange-500/20",
  },
  dora: {
    bg: "bg-pink-500/10",
    text: "text-pink-600 dark:text-pink-400",
    border: "border-pink-500/20",
  },
};

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 60) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function getScoreBgColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Good";
  if (score >= 60) return "Fair";
  return "Needs Work";
}

function OverallScoreGauge({ score }: { score: number }) {
  const size = 120;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ width: size, height: size / 2 + 32 }}
    >
      <svg
        className="transform"
        width={size}
        height={size / 2 + 8}
        viewBox={`0 0 ${size} ${size / 2 + 8}`}
      >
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
        <span className={`text-2xl font-bold ${getScoreColor(score)}`}>{Math.round(score)}</span>
        <span className="text-xs text-muted-foreground">Overall Score</span>
      </div>
    </div>
  );
}

function FrameworkScoreBar({ framework }: { framework: FrameworkScore }) {
  const colors = FRAMEWORK_COLORS[framework.frameworkId] || FRAMEWORK_COLORS.gdpr;
  const score = framework.score.score;
  const hasRisks = framework.score.riskFactors.length > 0;

  return (
    <div
      className="flex items-center gap-3 p-2 rounded-lg border"
      data-testid={`framework-score-${framework.frameworkId}`}
    >
      <div className="w-20 shrink-0">
        <Badge
          variant="outline"
          className={`${colors.bg} ${colors.text} ${colors.border} border text-xs w-full justify-center`}
        >
          {framework.frameworkName}
        </Badge>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Progress value={score} className="h-2 flex-1" />
          <span className={`text-sm font-semibold w-10 text-right ${getScoreColor(score)}`}>
            {Math.round(score)}%
          </span>
        </div>
      </div>
      {hasRisks && score < 60 && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/enterprise-controls"
                className="inline-flex items-center justify-center h-9 w-9 rounded-md shrink-0 hover:bg-accent hover:text-accent-foreground"
                data-testid={`remediate-${framework.frameworkId}`}
                aria-label="View remediation actions"
              >
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              <p>View remediation actions</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
}

function ScoreBreakdownSection({ breakdown }: { breakdown: ScoreBreakdown }) {
  const items = [
    {
      label: "Base Score",
      value: breakdown.baseScore,
      max: 60,
      icon: Shield,
      description: "Control implementation status",
    },
    {
      label: "Evidence",
      value: breakdown.evidenceBonus,
      max: 25,
      icon: FileCheck,
      description: "Documentation completeness",
    },
    {
      label: "Automation",
      value: breakdown.automationBonus,
      max: 15,
      icon: Zap,
      description: "Automated monitoring coverage",
    },
  ];

  return (
    <div className="space-y-2 pt-3 border-t">
      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
        <Info className="h-3 w-3" />
        Score Breakdown
      </div>
      {items.map((item) => {
        const percentage = (item.value / item.max) * 100;
        const ItemIcon = item.icon;
        return (
          <div key={item.label} className="flex items-center gap-2">
            <ItemIcon className="h-3 w-3 text-muted-foreground shrink-0" />
            <span className="text-xs w-20 shrink-0">{item.label}</span>
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${getScoreBgColor(percentage)} transition-all duration-500`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground w-16 text-right">
              {item.value.toFixed(1)}/{item.max}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface RealTimeComplianceWidgetProps {
  orgId?: string;
}

export function RealTimeComplianceWidget({ orgId }: RealTimeComplianceWidgetProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: orgProfile } = useQuery<{ id: string }>({
    queryKey: ["/api/org-profile"],
    enabled: !orgId,
  });

  const effectiveOrgId = orgId || orgProfile?.id;

  const {
    data: scores,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery<OrgComplianceScores>({
    queryKey: ["/api/compliance-score", effectiveOrgId],
    enabled: !!effectiveOrgId,
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <Card data-testid="widget-realtime-compliance-loading">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Real-Time Compliance Scores</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-center py-4">
            <Skeleton className="h-20 w-32 rounded-lg" />
          </div>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error || !scores) {
    return (
      <Card data-testid="widget-realtime-compliance-error">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Real-Time Compliance Scores</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-muted-foreground">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
            <p className="text-sm">Unable to load compliance scores</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => refetch()}
              data-testid="button-retry-compliance"
            >
              <RefreshCw className="h-3 w-3 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const lowScoreFrameworks = scores.frameworks.filter((f) => f.score.score < 60);
  const avgBreakdown: ScoreBreakdown =
    scores.frameworks.length > 0
      ? {
          baseScore:
            scores.frameworks.reduce((sum, f) => sum + f.score.breakdown.baseScore, 0) /
            scores.frameworks.length,
          evidenceBonus:
            scores.frameworks.reduce((sum, f) => sum + f.score.breakdown.evidenceBonus, 0) /
            scores.frameworks.length,
          automationBonus:
            scores.frameworks.reduce((sum, f) => sum + f.score.breakdown.automationBonus, 0) /
            scores.frameworks.length,
        }
      : { baseScore: 0, evidenceBonus: 0, automationBonus: 0 };

  return (
    <Card data-testid="widget-realtime-compliance">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <div>
              <CardTitle className="text-lg">Real-Time Compliance Scores</CardTitle>
              <CardDescription className="text-xs">All 8 supported frameworks</CardDescription>
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => refetch()}
            disabled={isFetching}
            data-testid="button-refresh-compliance"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-4">
          <OverallScoreGauge score={scores.overallScore} />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={`${scores.overallScore >= 80 ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : scores.overallScore >= 60 ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"} border`}
              >
                {getScoreLabel(scores.overallScore)}
              </Badge>
              {lowScoreFrameworks.length > 0 && (
                <Badge variant="outline" className="text-amber-500 border-amber-500/30">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {lowScoreFrameworks.length} need attention
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Calculated across {scores.frameworks.length} frameworks with weighted scoring
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {scores.frameworks.map((framework) => (
            <FrameworkScoreBar key={framework.frameworkId} framework={framework} />
          ))}
        </div>

        <ScoreBreakdownSection breakdown={avgBreakdown} />

        {lowScoreFrameworks.length > 0 && (
          <div className="pt-2">
            <Button
              variant="outline"
              className="w-full gap-2"
              data-testid="button-view-remediation"
              onClick={() => {
                toast({
                  title: "Opening remediation actions",
                  description: "View compliance remediation tasks for your organization.",
                });
                navigate("/enterprise-controls");
              }}
            >
              <TrendingUp className="h-4 w-4" />
              View Remediation Actions
              <ChevronRight className="h-4 w-4 ml-auto" />
            </Button>
          </div>
        )}

        {scores.lastCalculated && (
          <p className="text-xs text-center text-muted-foreground">
            Last updated: {new Date(scores.lastCalculated).toLocaleString()}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
