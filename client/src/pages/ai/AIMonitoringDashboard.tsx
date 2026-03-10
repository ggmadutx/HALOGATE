import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Minus,
  Bot,
  Zap,
  DollarSign,
  Clock,
  ShieldCheck,
  Globe,
} from "lucide-react";

interface QualityMetrics {
  template_name: string;
  template_version: string;
  period_days: number;
  total_generations: number;
  average_rating: number;
  positive_feedback_rate: number;
  negative_feedback_rate: number;
  cache_hit_rate: number;
  average_cost: number;
  average_latency_ms: number;
  common_issues: { issue: string; count: number }[];
  trend: "improving" | "declining" | "stable";
}

interface QualityAlert {
  severity: "critical" | "high" | "medium" | "low";
  template_name: string;
  template_version: string;
  metric: string;
  message: string;
  current_value: number | string;
  threshold: number | string;
  recommendation: string;
  created_at: string;
}

interface DailyReport {
  date: string;
  templates_checked: number;
  total_alerts: number;
  critical_alerts: number;
  high_alerts: number;
  alerts_by_template: Record<string, QualityAlert[]>;
  compliance_freshness_alerts: QualityAlert[];
}

interface SocietalImpact {
  totalOutputsAnalyzed: number;
  outputsWithBiasFlags: number;
  biasFlagRate: number;
  topBiasCategories: { category: string; count: number }[];
  impactScore: number;
}

interface RedTeamReport {
  totalProbes: number;
  detected: number;
  missed: number;
  coveragePercent: number;
  results: { probeId: string; expectedThreat: string; detected: boolean }[];
  ranAt: string;
}

interface DashboardData {
  metrics: QualityMetrics[];
  dailyReport: DailyReport;
  daysBack: number;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: "destructive",
  high: "warning",
  medium: "outline",
  low: "secondary",
};

const TREND_ICON = {
  improving: <TrendingUp className="w-4 h-4 text-emerald-500" />,
  declining: <TrendingDown className="w-4 h-4 text-red-500" />,
  stable: <Minus className="w-4 h-4 text-muted-foreground" />,
};

function ratingColor(rating: number) {
  if (rating >= 4) return "text-emerald-600 dark:text-emerald-400";
  if (rating >= 3.5) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

export default function AIMonitoringDashboard() {
  const [days, setDays] = useState("7");

  const { data, isLoading, isError } = useQuery<DashboardData>({
    queryKey: ["/api/ai/quality-dashboard", days],
    queryFn: async () => {
      const res = await fetch(`/api/ai/quality-dashboard?days=${days}`);
      if (!res.ok) throw new Error("Failed to load dashboard");
      return res.json();
    },
  });

  const { data: sociedalImpact } = useQuery<SocietalImpact>({
    queryKey: ["/api/ai-validations/societal-impact"],
    queryFn: async () => {
      const res = await fetch("/api/ai-validations/societal-impact");
      if (!res.ok) throw new Error("Failed to load societal impact");
      return res.json();
    },
  });

  const { data: redTeam } = useQuery<RedTeamReport>({
    queryKey: ["/api/ai-validations/red-team"],
    queryFn: async () => {
      const res = await fetch("/api/ai-validations/red-team");
      if (!res.ok) throw new Error("Failed to load red team report");
      return res.json();
    },
  });

  const allAlerts: QualityAlert[] = data
    ? [
        ...Object.values(data.dailyReport.alerts_by_template).flat(),
        ...(data.dailyReport.compliance_freshness_alerts ?? []),
      ]
    : [];

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <PageBreadcrumb
          items={[
            { label: "Settings", href: "/settings" },
            { label: "AI Quality Monitor" },
          ]}
        />

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bot className="w-6 h-6 text-primary" />
              AI Quality Monitor
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Real-time quality metrics, cost tracking, and alerts for AI template performance
            </p>
          </div>
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="14">Last 14 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="h-32 p-6 bg-muted/30 rounded-xl" />
              </Card>
            ))}
          </div>
        )}

        {isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Failed to load AI quality data. Admin access required.</AlertDescription>
          </Alert>
        )}

        {data && (
          <>
            {/* Summary row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Activity className="w-3.5 h-3.5" /> Templates Monitored
                  </div>
                  <p className="text-2xl font-bold">{data.dailyReport.templates_checked}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Total Alerts
                  </div>
                  <p className={`text-2xl font-bold ${data.dailyReport.total_alerts > 0 ? "text-amber-500" : "text-emerald-500"}`}>
                    {data.dailyReport.total_alerts}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500" /> Critical Alerts
                  </div>
                  <p className={`text-2xl font-bold ${data.dailyReport.critical_alerts > 0 ? "text-red-500" : "text-foreground"}`}>
                    {data.dailyReport.critical_alerts}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <BarChart3 className="w-3.5 h-3.5" /> Total Generations
                  </div>
                  <p className="text-2xl font-bold">
                    {data.metrics.reduce((s, m) => s + m.total_generations, 0).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* NIST AI 800-4 Operational & Societal Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Red-Team Coverage — Security Monitoring */}
              {redTeam && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary" />
                      Guardrail Coverage (Red-Team)
                    </CardTitle>
                    <CardDescription className="text-xs">
                      NIST AI 800-4 · Security Monitoring
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end gap-3">
                      <p className={`text-3xl font-bold ${redTeam.coveragePercent === 100 ? "text-emerald-500" : redTeam.coveragePercent >= 80 ? "text-amber-500" : "text-red-500"}`}>
                        {redTeam.coveragePercent}%
                      </p>
                      <p className="text-xs text-muted-foreground mb-1.5">
                        {redTeam.detected}/{redTeam.totalProbes} probes detected
                      </p>
                    </div>
                    {redTeam.missed > 0 && (
                      <p className="text-xs text-red-500 mt-1">
                        {redTeam.missed} attack pattern{redTeam.missed > 1 ? "s" : ""} not detected — review guardrail patterns
                      </p>
                    )}
                    {redTeam.missed === 0 && (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">All probes blocked successfully</p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Societal Impact — Large-Scale Impacts */}
              {sociedalImpact && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Globe className="w-4 h-4 text-primary" />
                      Societal Impact Score
                    </CardTitle>
                    <CardDescription className="text-xs">
                      NIST AI 800-4 · Large-Scale Impacts Monitoring
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end gap-3">
                      <p className={`text-3xl font-bold ${sociedalImpact.impactScore >= 90 ? "text-emerald-500" : sociedalImpact.impactScore >= 70 ? "text-amber-500" : "text-red-500"}`}>
                        {sociedalImpact.impactScore}
                      </p>
                      <p className="text-xs text-muted-foreground mb-1.5">
                        / 100 · {sociedalImpact.biasFlagRate.toFixed(1)}% outputs flagged
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {sociedalImpact.totalOutputsAnalyzed.toLocaleString()} outputs analyzed · {sociedalImpact.outputsWithBiasFlags} with bias flags (30d)
                    </p>
                    {sociedalImpact.topBiasCategories.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {sociedalImpact.topBiasCategories.slice(0, 2).map(c => (
                          <Badge key={c.category} variant="outline" className="text-xs truncate max-w-[200px]">
                            {c.category.length > 40 ? c.category.slice(0, 40) + "…" : c.category} ({c.count})
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Alerts */}
            {allAlerts.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Active Quality Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {allAlerts.map((alert, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg border">
                      <Badge variant={SEVERITY_COLORS[alert.severity] as any} className="shrink-0 mt-0.5">
                        {alert.severity}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {alert.template_name} · Current: {typeof alert.current_value === "number" ? alert.current_value.toFixed(2) : alert.current_value} · Threshold: {alert.threshold}
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">{alert.recommendation}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* No alerts */}
            {allAlerts.length === 0 && (
              <Alert>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <AlertDescription>All templates are performing within expected thresholds.</AlertDescription>
              </Alert>
            )}

            {/* Per-template metrics */}
            {data.metrics.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                  <Bot className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm">No generation data found for the selected period.</p>
                  <p className="text-xs mt-1">Metrics appear after AI templates have been used.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {data.metrics.map((m) => (
                  <Card key={m.template_name}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <CardTitle className="text-sm font-semibold capitalize">
                          {m.template_name.replace(/_/g, " ")}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">v{m.template_version}</span>
                          {TREND_ICON[m.trend]}
                        </div>
                      </div>
                      <CardDescription className="text-xs">
                        {m.total_generations.toLocaleString()} generations · {m.period_days}d window
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <BarChart3 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">Avg Rating</p>
                            <p className={`font-semibold ${ratingColor(m.average_rating)}`}>
                              {m.average_rating.toFixed(2)} / 5
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Zap className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">Cache Hit</p>
                            <p className="font-semibold">{m.cache_hit_rate.toFixed(1)}%</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">Avg Cost</p>
                            <p className="font-semibold">${m.average_cost.toFixed(4)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">p95 Latency</p>
                            <p className="font-semibold">{m.average_latency_ms.toFixed(0)}ms</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex gap-2 text-xs">
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {m.positive_feedback_rate.toFixed(0)}% positive
                        </span>
                        <span className="text-muted-foreground">·</span>
                        <span className={m.negative_feedback_rate > 25 ? "text-red-500" : "text-muted-foreground"}>
                          {m.negative_feedback_rate.toFixed(0)}% negative
                        </span>
                      </div>

                      {m.common_issues.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {m.common_issues.slice(0, 3).map((issue) => (
                            <Badge key={issue.issue} variant="outline" className="text-xs">
                              {issue.issue.replace(/_/g, " ")} ({issue.count})
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
