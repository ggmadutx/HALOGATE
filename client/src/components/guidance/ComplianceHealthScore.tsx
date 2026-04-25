import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Info,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface ComplianceHealthSnapshot {
  id: string;
  orgProfileId: string;
  overallScore: number;
  policyScore: number;
  dataInventoryScore: number;
  dsarScore: number;
  trainingScore: number;
  controlsScore: number;
  totalPolicies: number;
  publishedPolicies: number;
  dataElementsCount: number;
  openDsars: number;
  overdueDsars: number;
  trainingCompletionRate: number;
  complianceGaps: string[];
  snapshotDate: string;
  createdAt: string;
}

interface ScoreCategory {
  name: string;
  score: number;
  icon: React.ReactNode;
  path: string;
  description: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-500 dark:text-green-400";
  if (score >= 60) return "text-yellow-500 dark:text-yellow-400";
  return "text-red-500 dark:text-red-400";
}

function getProgressColor(score: number): string {
  if (score >= 80) return "bg-green-500 dark:bg-green-400";
  if (score >= 60) return "bg-yellow-500 dark:bg-yellow-400";
  return "bg-red-500 dark:bg-red-400";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Good";
  if (score >= 60) return "Fair";
  if (score >= 40) return "Needs Improvement";
  return "Critical";
}

function ScoreRing({ score, size = "lg" }: { score: number; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: { container: "w-16 h-16", text: "text-lg", stroke: 6 },
    md: { container: "w-24 h-24", text: "text-2xl", stroke: 8 },
    lg: { container: "w-32 h-32", text: "text-3xl", stroke: 10 },
  };

  const { container, text, stroke } = sizes[size];
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className={cn("relative", container)}>
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-muted/20"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={getScoreColor(score)}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn("font-bold", text, getScoreColor(score))}>{score}</span>
      </div>
    </div>
  );
}

export function ComplianceHealthScore() {
  const { data: health, isLoading } = useQuery<ComplianceHealthSnapshot>({
    queryKey: ["/api/guidance/health"],
  });

  const { data: history } = useQuery<ComplianceHealthSnapshot[]>({
    queryKey: ["/api/guidance/health/history"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <Skeleton className="w-32 h-32 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const scoreCategories: ScoreCategory[] = health
    ? [
        {
          name: "Policies",
          score: health.policyScore,
          icon: <Shield className="w-4 h-4" />,
          path: "/policies",
          description: "Policy completeness and review status",
        },
        {
          name: "DSARs",
          score: health.dsarScore,
          icon: <CheckCircle2 className="w-4 h-4" />,
          path: "/dsar",
          description: "DSAR response times and completion rates",
        },
        {
          name: "Training",
          score: health.trainingScore,
          icon: <CheckCircle2 className="w-4 h-4" />,
          path: "/training",
          description: "Staff training completion rates",
        },
        {
          name: "Controls",
          score: health.controlsScore,
          icon: <Shield className="w-4 h-4" />,
          path: "/controls",
          description: "Privacy control implementation status",
        },
      ]
    : [];

  const trend =
    history && history.length > 1
      ? (health?.overallScore || 0) - (history[1]?.overallScore || 0)
      : 0;

  return (
    <Card data-testid="card-compliance-health">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <CardTitle>Compliance Health</CardTitle>
          </div>
          {health && (
            <Badge
              variant={
                health.overallScore >= 80
                  ? "default"
                  : health.overallScore >= 60
                    ? "secondary"
                    : "destructive"
              }
              data-testid="badge-health-status"
            >
              {getScoreLabel(health.overallScore)}
            </Badge>
          )}
        </div>
        <CardDescription>Real-time compliance posture assessment</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!health ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No compliance data available yet</p>
            <p className="text-sm mt-2">Complete your onboarding to generate health scores</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-4">
              <ScoreRing score={health.overallScore} size="lg" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {trend > 0 ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-green-500">+{trend} from last check</span>
                  </>
                ) : trend < 0 ? (
                  <>
                    <TrendingDown className="w-4 h-4 text-red-500" />
                    <span className="text-red-500">{trend} from last check</span>
                  </>
                ) : (
                  <>
                    <Minus className="w-4 h-4" />
                    <span>No change</span>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {scoreCategories.map((category) => (
                <Button
                  key={category.name}
                  asChild
                  variant="ghost"
                  className="h-auto p-0 justify-start"
                >
                  <Link href={category.path}>
                    <div
                      className="p-3 rounded-md border hover-elevate cursor-pointer w-full"
                      data-testid={`link-health-${category.name.toLowerCase()}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          {category.icon}
                          <span className="text-sm font-medium">{category.name}</span>
                        </div>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-3 h-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{category.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={category.score} className="h-2 flex-1" />
                        <span className={cn("text-sm font-bold", getScoreColor(category.score))}>
                          {category.score}
                        </span>
                      </div>
                    </div>
                  </Link>
                </Button>
              ))}
            </div>

            {health.complianceGaps && health.complianceGaps.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  Compliance Gaps
                </h4>
                <ul className="space-y-1">
                  {health.complianceGaps.slice(0, 3).map((gap, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                      data-testid={`text-gap-${i}`}
                    >
                      <ArrowRight className="w-3 h-3 mt-1 flex-shrink-0" />
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button asChild variant="outline" className="w-full" data-testid="button-view-details">
              <Link href="/dashboard">
                View Detailed Analysis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function ComplianceHealthWidget() {
  const { data: health, isLoading } = useQuery<ComplianceHealthSnapshot>({
    queryKey: ["/api/guidance/health"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-full" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <div className="w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium">No Score Yet</p>
          <p className="text-xs">Complete onboarding</p>
        </div>
      </div>
    );
  }

  return (
    <Button asChild variant="ghost" className="h-auto p-2 justify-start">
      <Link href="/dashboard">
        <div
          className="flex items-center gap-3 cursor-pointer rounded-md"
          data-testid="widget-compliance-health"
        >
          <ScoreRing score={health.overallScore} size="sm" />
          <div>
            <p className="text-sm font-medium">Health Score</p>
            <Badge variant="outline" className="text-xs">
              {getScoreLabel(health.overallScore)}
            </Badge>
          </div>
        </div>
      </Link>
    </Button>
  );
}
