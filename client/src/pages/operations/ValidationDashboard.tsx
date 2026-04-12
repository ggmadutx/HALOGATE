import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Database,
  FileCheck,
  Building2,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DataQualityCategory {
  name: string;
  completeness: number;
  consistency: number;
  accuracy: number;
  overallScore: number;
  grade: string;
  issues: DataQualityIssue[];
  totalRecords: number;
  validRecords: number;
}

interface DataQualityIssue {
  id: string;
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  affectedCount: number;
  recommendation: string;
}

interface HealthReport {
  orgId: string;
  overallHealth: number;
  healthGrade: string;
  maturityLevel: string;
  dataQuality: {
    score: number;
    grade: string;
    categories: DataQualityCategory[];
  };
  compliance: {
    score: number;
    frameworks: number;
    maturityLevel?: string;
    trendDelta?: number;
  };
  maturityFactors: {
    dataQuality: string;
    complianceScore: number;
    frameworkCoverage: number;
    criticalIssues: number;
  };
  topIssues: DataQualityIssue[];
  recommendations: string[];
  generatedAt: string;
}

function getGradeColor(grade: string) {
  switch (grade) {
    case "A": return "text-green-600 dark:text-green-400";
    case "B": return "text-blue-600 dark:text-blue-400";
    case "C": return "text-yellow-600 dark:text-yellow-400";
    case "D": return "text-orange-600 dark:text-orange-400";
    case "F": return "text-red-600 dark:text-red-400";
    default: return "text-muted-foreground";
  }
}

function getGradeBg(grade: string) {
  switch (grade) {
    case "A": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
    case "B": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
    case "C": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
    case "D": return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300";
    case "F": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
    default: return "bg-muted";
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critical": return <Badge variant="destructive" data-testid={`badge-severity-${severity}`}>Critical</Badge>;
    case "high": return <Badge className="bg-orange-500 text-white" data-testid={`badge-severity-${severity}`}>High</Badge>;
    case "medium": return <Badge className="bg-yellow-500 text-white" data-testid={`badge-severity-${severity}`}>Medium</Badge>;
    case "low": return <Badge variant="secondary" data-testid={`badge-severity-${severity}`}>Low</Badge>;
    default: return <Badge variant="outline" data-testid={`badge-severity-${severity}`}>{severity}</Badge>;
  }
}

function getMaturityIcon(level: string) {
  switch (level) {
    case "Optimizing": return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case "Managed": return <Shield className="h-5 w-5 text-blue-500" />;
    case "Defined": return <BarChart3 className="h-5 w-5 text-yellow-500" />;
    case "Developing": return <Activity className="h-5 w-5 text-orange-500" />;
    default: return <AlertTriangle className="h-5 w-5 text-red-500" />;
  }
}

function getCategoryIcon(name: string) {
  switch (name.toLowerCase()) {
    case "controls": return <Shield className="h-4 w-4" />;
    case "evidence": return <FileCheck className="h-4 w-4" />;
    case "policies": return <Database className="h-4 w-4" />;
    case "vendors": return <Building2 className="h-4 w-4" />;
    case "incidents": return <AlertCircle className="h-4 w-4" />;
    default: return <BarChart3 className="h-4 w-4" />;
  }
}

function ScoreRing({ score, size = 120, label }: { score: number; size?: number; label: string }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : score >= 40 ? "#f97316" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-1" data-testid={`score-ring-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="text-2xl font-bold">{score}</span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
      </div>
    </div>
  );
}

export default function ValidationDashboard() {
  const { user } = useAuth();
  const orgId = user?.orgProfileId || "org_default";

  const { data: health, isLoading, isError, refetch } = useQuery<HealthReport>({
    queryKey: ["/api/validation/health", orgId],
  });

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-destructive" data-testid="error-state">
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground" data-testid="text-no-data">Unable to load validation data. Please try again.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const trendDelta = health.compliance.trendDelta ?? 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Validation & Scoring</h1>
          <p className="text-sm text-muted-foreground mt-1">Compliance health, data quality analysis, and maturity assessment</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-overall-health">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Health</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-6">
            <div className="relative">
              <ScoreRing score={health.overallHealth} label="Health" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className={`text-3xl font-bold ${getGradeColor(health.healthGrade)}`} data-testid="text-health-grade">
                  {health.healthGrade}
                </span>
                <span className="text-sm text-muted-foreground">Grade</span>
              </div>
              <div className="flex items-center gap-1.5">
                {getMaturityIcon(health.maturityLevel)}
                <span className="text-sm font-medium" data-testid="text-maturity-level">{health.maturityLevel}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-compliance-score">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Compliance Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl font-bold" data-testid="text-compliance-score">{health.compliance.score}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
              {trendDelta !== 0 && (
                <span className={`flex items-center text-sm ${trendDelta > 0 ? "text-green-600" : "text-red-600"}`} data-testid="text-trend-delta">
                  {trendDelta > 0 ? <TrendingUp className="h-4 w-4 mr-0.5" /> : <TrendingDown className="h-4 w-4 mr-0.5" />}
                  {trendDelta > 0 ? "+" : ""}{trendDelta.toFixed(1)}
                </span>
              )}
              {trendDelta === 0 && (
                <span className="flex items-center text-sm text-muted-foreground" data-testid="text-trend-delta">
                  <Minus className="h-4 w-4 mr-0.5" /> Stable
                </span>
              )}
            </div>
            <Progress value={health.compliance.score} className="h-2 mb-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{health.compliance.frameworks} frameworks</span>
              {health.compliance.maturityLevel && (
                <Badge variant="outline" className="text-[10px]" data-testid="badge-compliance-maturity">
                  {health.compliance.maturityLevel}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-data-quality">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Data Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl font-bold" data-testid="text-dq-score">{health.dataQuality.score}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
              <Badge className={getGradeBg(health.dataQuality.grade)} data-testid="badge-dq-grade">
                {health.dataQuality.grade}
              </Badge>
            </div>
            <Progress value={health.dataQuality.score} className="h-2 mb-2" />
            <p className="text-xs text-muted-foreground">
              {health.maturityFactors.criticalIssues === 0
                ? "No critical issues detected"
                : `${health.maturityFactors.criticalIssues} critical issue${health.maturityFactors.criticalIssues > 1 ? "s" : ""} found`}
            </p>
          </CardContent>
        </Card>
      </div>

      {health.dataQuality.categories && health.dataQuality.categories.length > 0 && (
        <Card data-testid="card-category-breakdown">
          <CardHeader>
            <CardTitle className="text-base">Data Quality by Category</CardTitle>
            <CardDescription>Completeness, consistency, and accuracy scores per data domain</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {health.dataQuality.categories.map((cat) => (
                <div key={cat.name} className="rounded-lg border p-4 space-y-3" data-testid={`card-category-${cat.name.toLowerCase()}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(cat.name)}
                      <span className="font-medium text-sm">{cat.name}</span>
                    </div>
                    <span className={`text-lg font-bold ${getGradeColor(cat.grade)}`}>{cat.grade}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Completeness</span>
                      <span>{cat.completeness}%</span>
                    </div>
                    <Progress value={cat.completeness} className="h-1" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Consistency</span>
                      <span>{cat.consistency}%</span>
                    </div>
                    <Progress value={cat.consistency} className="h-1" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Accuracy</span>
                      <span>{cat.accuracy}%</span>
                    </div>
                    <Progress value={cat.accuracy} className="h-1" />
                  </div>
                  <div className="text-[10px] text-muted-foreground text-center">
                    {cat.validRecords}/{cat.totalRecords} valid records
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-top-issues">
          <CardHeader>
            <CardTitle className="text-base">Top Issues</CardTitle>
            <CardDescription>Critical and high-priority data quality issues requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            {health.topIssues.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 py-4">
                <CheckCircle2 className="h-5 w-5" />
                No critical issues detected
              </div>
            ) : (
              <div className="space-y-3">
                {health.topIssues.map((issue) => (
                  <div key={issue.id} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30" data-testid={`issue-${issue.id}`}>
                    <div className="mt-0.5">{getSeverityBadge(issue.severity)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{issue.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{issue.description}</p>
                      <p className="text-xs text-primary mt-1">{issue.recommendation}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{issue.affectedCount} affected</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-recommendations">
          <CardHeader>
            <CardTitle className="text-base">Recommendations</CardTitle>
            <CardDescription>Actionable steps to improve your compliance posture</CardDescription>
          </CardHeader>
          <CardContent>
            {health.recommendations.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 py-4">
                <CheckCircle2 className="h-5 w-5" />
                All systems performing well
              </div>
            ) : (
              <div className="space-y-2">
                {health.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30" data-testid={`recommendation-${i}`}>
                    <span className="flex items-center justify-center h-5 w-5 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="text-xs text-muted-foreground text-center" data-testid="text-generated-at">
        Report generated at {new Date(health.generatedAt).toLocaleString()}
      </div>
    </div>
  );
}
