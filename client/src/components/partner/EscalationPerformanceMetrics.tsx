import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  Clock,
  TrendingUp,
  AlertCircle,
  Users,
  CheckCircle2,
  ShieldCheck,
  Puzzle,
  CreditCard,
  Scale,
  Lock,
  GraduationCap,
} from "lucide-react";

interface EscalationMetrics {
  avgResolutionTimeByIssueType: { issueType: string; avgMinutes: number; count: number }[];
  escalationVolumeTrends: { date: string; count: number; issueType: string }[];
  topRecurringIssues: { subject: string; count: number; issueType: string }[];
  handlerPerformance: {
    handler: string;
    escalationsHandled: number;
    avgResolutionMinutes: number;
  }[];
  slaCompliance: { total: number; withinSla: number; breached: number; complianceRate: number };
  summary: {
    totalEscalations: number;
    openEscalations: number;
    resolvedThisMonth: number;
    avgResolutionMinutes: number;
  };
}

const issueTypeConfig: Record<string, { label: string; icon: typeof Puzzle; color: string }> = {
  technical: {
    label: "Technical",
    icon: Puzzle,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  billing: {
    label: "Billing",
    icon: CreditCard,
    color: "bg-green-500/10 text-green-600 dark:text-green-400",
  },
  compliance: {
    label: "Compliance",
    icon: Scale,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  security: {
    label: "Security",
    icon: Lock,
    color: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  integration: {
    label: "Integration",
    icon: Puzzle,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  training: {
    label: "Training",
    icon: GraduationCap,
    color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
};

const chartColors = {
  technical: "hsl(220, 70%, 50%)",
  billing: "hsl(142, 70%, 45%)",
  compliance: "hsl(270, 70%, 50%)",
  security: "hsl(0, 70%, 50%)",
  integration: "hsl(38, 92%, 50%)",
  training: "hsl(172, 70%, 40%)",
};

function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export default function EscalationPerformanceMetrics() {
  const {
    data: metrics,
    isLoading,
    error,
  } = useQuery<EscalationMetrics>({
    queryKey: ["/api/partner-escalations/metrics"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="metrics-loading">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <Card data-testid="metrics-error">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <AlertCircle className="h-5 w-5" />
            <p>Unable to load performance metrics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const resolutionChartData = metrics.avgResolutionTimeByIssueType.map((item) => ({
    name: issueTypeConfig[item.issueType]?.label || item.issueType,
    avgMinutes: Math.round(item.avgMinutes),
    count: item.count,
  }));

  const volumeByDate = new Map<string, Record<string, number>>();
  for (const trend of metrics.escalationVolumeTrends) {
    if (!volumeByDate.has(trend.date)) {
      volumeByDate.set(trend.date, {});
    }
    volumeByDate.get(trend.date)![trend.issueType] = trend.count;
  }

  const volumeTrendData = Array.from(volumeByDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, counts]) => ({
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      ...counts,
    }));

  const issueTypesInTrends = Array.from(
    new Set(metrics.escalationVolumeTrends.map((t) => t.issueType)),
  );

  return (
    <div className="space-y-6" data-testid="escalation-performance-metrics">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="metric-total-escalations">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-escalations">
                  {metrics.summary.totalEscalations}
                </p>
                <p className="text-sm text-muted-foreground">Total Escalations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-open-escalations">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <AlertCircle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-open-escalations">
                  {metrics.summary.openEscalations}
                </p>
                <p className="text-sm text-muted-foreground">Open Escalations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-resolved-month">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-resolved-month">
                  {metrics.summary.resolvedThisMonth}
                </p>
                <p className="text-sm text-muted-foreground">Resolved This Month</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-sla-compliance">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-sla-compliance">
                  {metrics.slaCompliance.complianceRate}%
                </p>
                <p className="text-sm text-muted-foreground">SLA Compliance</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-resolution-time-chart">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Avg Resolution Time by Issue Type
            </CardTitle>
            <CardDescription>Average time to resolve escalations by category</CardDescription>
          </CardHeader>
          <CardContent>
            {resolutionChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={resolutionChartData}
                  layout="vertical"
                  margin={{ left: 20, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value: number) => [formatMinutes(value), "Avg Time"]}
                  />
                  <Bar dataKey="avgMinutes" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-muted-foreground">
                No resolution data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-volume-trends-chart">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Escalation Volume Trends
            </CardTitle>
            <CardDescription>Daily escalation volume over the past 14 days</CardDescription>
          </CardHeader>
          <CardContent>
            {volumeTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={volumeTrendData} margin={{ left: 0, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Legend />
                  {issueTypesInTrends.map((type) => (
                    <Line
                      key={type}
                      type="monotone"
                      dataKey={type}
                      name={issueTypeConfig[type]?.label || type}
                      stroke={
                        chartColors[type as keyof typeof chartColors] || "hsl(var(--primary))"
                      }
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-muted-foreground">
                No trend data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-top-recurring-issues">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Top Recurring Issues
            </CardTitle>
            <CardDescription>Most frequently reported escalation topics</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.topRecurringIssues.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Issue</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metrics.topRecurringIssues.slice(0, 5).map((issue, index) => {
                    const config = issueTypeConfig[issue.issueType];
                    return (
                      <TableRow key={index} data-testid={`row-recurring-issue-${index}`}>
                        <TableCell
                          className="max-w-[200px] truncate"
                          title={issue.subject}
                          data-testid={`text-issue-subject-${index}`}
                        >
                          {issue.subject}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={config?.color}
                            data-testid={`badge-issue-type-${index}`}
                          >
                            {config?.label || issue.issueType}
                          </Badge>
                        </TableCell>
                        <TableCell
                          className="text-right font-medium"
                          data-testid={`text-issue-count-${index}`}
                        >
                          {issue.count}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                No recurring issues found
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-handler-performance">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Handler Performance
            </CardTitle>
            <CardDescription>
              Escalations handled and average resolution time per handler
            </CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.handlerPerformance.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Handler</TableHead>
                    <TableHead className="text-right">Handled</TableHead>
                    <TableHead className="text-right">Avg Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metrics.handlerPerformance.slice(0, 5).map((handler, index) => (
                    <TableRow key={index} data-testid={`row-handler-${index}`}>
                      <TableCell className="font-medium" data-testid={`text-handler-name-${index}`}>
                        {handler.handler}
                      </TableCell>
                      <TableCell className="text-right" data-testid={`text-handler-count-${index}`}>
                        {handler.escalationsHandled}
                      </TableCell>
                      <TableCell className="text-right" data-testid={`text-handler-time-${index}`}>
                        {handler.avgResolutionMinutes > 0
                          ? formatMinutes(handler.avgResolutionMinutes)
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                No handler data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-sla-breakdown">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            SLA Compliance Summary
          </CardTitle>
          <CardDescription>Overall SLA performance across all escalations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-3xl font-bold text-primary" data-testid="text-sla-total">
                {metrics.slaCompliance.total}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Total Escalations</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-green-500/10">
              <p
                className="text-3xl font-bold text-green-600 dark:text-green-400"
                data-testid="text-sla-within"
              >
                {metrics.slaCompliance.withinSla}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Within SLA</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-red-500/10">
              <p
                className="text-3xl font-bold text-red-600 dark:text-red-400"
                data-testid="text-sla-breached"
              >
                {metrics.slaCompliance.breached}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Breached</p>
            </div>
          </div>
          {metrics.summary.avgResolutionMinutes > 0 && (
            <div className="mt-6 p-4 rounded-lg border text-center">
              <p className="text-sm text-muted-foreground">Average Resolution Time</p>
              <p className="text-2xl font-bold mt-1" data-testid="text-avg-resolution-time">
                {formatMinutes(metrics.summary.avgResolutionMinutes)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
