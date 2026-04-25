import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  Zap,
  Target,
  AlertTriangle,
  CheckCircle2,
  Info,
  BarChart3,
  Activity,
  Lightbulb,
} from "lucide-react";

interface ModeStats {
  mode: string;
  totalSessions: number;
  totalMinutes: number;
  clientsUsing: number;
  adoptionRate: number;
}

interface ClientUsage {
  orgId: string;
  usageByMode: Record<string, { count: number; totalMinutes: number; activeUsers: number }>;
}

interface WorkflowUsageData {
  period: { days: number; from: string; to: string };
  totalClients: number;
  aggregatedByMode: ModeStats[];
  clientUsage: ClientUsage[];
}

interface AdoptionSummary {
  overallStats: {
    totalClients: number;
    activeClients: number;
    avgUtilizationScore: number;
    topMode: string;
    underutilizedMode: string;
  };
  trends: {
    last30Days: Array<{
      mode: string;
      adoptionRate: number;
      avgSessionsPerClient: number;
      avgMinutesPerSession: number;
    }>;
    last60Days: Array<{
      mode: string;
      adoptionRate: number;
      avgSessionsPerClient: number;
      avgMinutesPerSession: number;
    }>;
    last90Days: Array<{
      mode: string;
      adoptionRate: number;
      avgSessionsPerClient: number;
      avgMinutesPerSession: number;
    }>;
  };
  featureRecommendations: Array<{ mode: string; message: string; priority: string }>;
}

const modeLabels: Record<string, string> = {
  automated: "Automated",
  manual: "Manual",
  quick_start: "Quick Start",
  guided: "Guided",
  advanced: "Advanced",
};

const modeColors: Record<string, string> = {
  automated: "#10B981",
  manual: "#3B82F6",
  quick_start: "#F59E0B",
  guided: "#8B5CF6",
  advanced: "#EC4899",
};

const CHART_COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6", "#EC4899"];

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "high":
      return (
        <Badge className="bg-destructive/20 text-destructive" data-testid="badge-priority-high">
          <AlertTriangle className="h-3 w-3 mr-1" />
          High Priority
        </Badge>
      );
    case "medium":
      return (
        <Badge
          className="bg-amber-500/20 text-amber-600 dark:text-amber-400"
          data-testid="badge-priority-medium"
        >
          <Info className="h-3 w-3 mr-1" />
          Medium
        </Badge>
      );
    default:
      return (
        <Badge
          className="bg-blue-500/20 text-blue-600 dark:text-blue-400"
          data-testid="badge-priority-info"
        >
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Info
        </Badge>
      );
  }
}

function getUtilizationColor(score: number): string {
  if (score >= 75) return "text-green-600 dark:text-green-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function getUtilizationBg(score: number): string {
  if (score >= 75) return "bg-green-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

export function WorkflowAdoptionReport() {
  const [timePeriod, setTimePeriod] = useState<"30" | "60" | "90">("30");
  const [selectedClient, setSelectedClient] = useState<string | null>(null);

  const { data: usageData, isLoading: usageLoading } = useQuery<WorkflowUsageData>({
    queryKey: ["/api/partner/analytics/workflow-usage", { days: timePeriod }],
  });

  const { data: summaryData, isLoading: summaryLoading } = useQuery<AdoptionSummary>({
    queryKey: ["/api/partner/analytics/adoption-summary"],
  });

  const { data: clientData, isLoading: clientLoading } = useQuery({
    queryKey: ["/api/partner/analytics/workflow-usage", selectedClient, { days: timePeriod }],
    enabled: !!selectedClient,
  });

  const isLoading = usageLoading || summaryLoading;

  const trendData =
    summaryData?.trends?.[`last${timePeriod}Days` as keyof typeof summaryData.trends] || [];

  const chartData = (usageData?.aggregatedByMode ?? []).map((m) => ({
    mode: modeLabels[m.mode] || m.mode,
    sessions: m.totalSessions,
    clients: m.clientsUsing,
    adoptionRate: m.adoptionRate,
    fill: modeColors[m.mode] || "#6B7280",
  }));

  const pieData = (usageData?.aggregatedByMode ?? []).map((m) => ({
    name: modeLabels[m.mode] || m.mode,
    value: m.clientsUsing,
  }));

  const clientTableData =
    (usageData?.clientUsage ?? []).map((client) => {
      const totalSessions = Object.values(client.usageByMode).reduce((sum, m) => sum + m.count, 0);
      const totalMinutes = Object.values(client.usageByMode).reduce(
        (sum, m) => sum + m.totalMinutes,
        0,
      );
      const modesUsed = Object.values(client.usageByMode).filter((m) => m.count > 0).length;
      const utilizationScore = Math.round(
        (modesUsed / 5) * 40 + Math.min(totalMinutes / 1000, 1) * 60,
      );
      return {
        orgId: client.orgId,
        totalSessions,
        totalMinutes,
        modesUsed,
        utilizationScore,
        topMode:
          Object.entries(client.usageByMode).sort((a, b) => b[1].count - a[1].count)[0]?.[0] ||
          "none",
      };
    }) || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="pt-6">
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold">Workflow Adoption Analytics</h2>
          <p className="text-muted-foreground">Track which workflow modes your clients are using</p>
        </div>
        <Select value={timePeriod} onValueChange={(v) => setTimePeriod(v as "30" | "60" | "90")}>
          <SelectTrigger className="w-[180px]" data-testid="select-time-period">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="30">Last 30 Days</SelectItem>
            <SelectItem value="60">Last 60 Days</SelectItem>
            <SelectItem value="90">Last 90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-clients">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summaryData?.overallStats.totalClients || 0}</p>
                <p className="text-sm text-muted-foreground">Total Clients</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-active-clients">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Activity className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summaryData?.overallStats.activeClients || 0}</p>
                <p className="text-sm text-muted-foreground">Active Clients</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-utilization">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Target className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p
                  className={`text-2xl font-bold ${getUtilizationColor(summaryData?.overallStats.avgUtilizationScore || 0)}`}
                >
                  {summaryData?.overallStats.avgUtilizationScore || 0}%
                </p>
                <p className="text-sm text-muted-foreground">Avg Utilization</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-top-mode">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Zap className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold capitalize">
                  {summaryData?.overallStats.topMode || "N/A"}
                </p>
                <p className="text-sm text-muted-foreground">Most Used Mode</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-adoption-by-mode">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Adoption by Workflow Mode
            </CardTitle>
            <CardDescription>Number of clients using each workflow mode</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" />
                  <YAxis dataKey="mode" type="category" width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number, name: string) => [
                      value,
                      name === "clients" ? "Clients" : "Sessions",
                    ]}
                  />
                  <Bar dataKey="clients" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-adoption-distribution">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Mode Distribution
            </CardTitle>
            <CardDescription>How clients are distributed across workflow modes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {pieData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-adoption-trends">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Adoption Rate Trends
          </CardTitle>
          <CardDescription>Adoption percentage by mode over the selected period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="mode" tickFormatter={(v) => modeLabels[v] || v} />
                <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`${value}%`, "Adoption Rate"]}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="adoptionRate"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))" }}
                  name="Adoption Rate"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-recommendations">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Recommendations
          </CardTitle>
          <CardDescription>Actionable insights to improve client adoption</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {summaryData?.featureRecommendations.map((rec, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                data-testid={`recommendation-${i}`}
              >
                {getPriorityBadge(rec.priority)}
                <div className="flex-1">
                  <p className="font-medium capitalize">{modeLabels[rec.mode] || rec.mode} Mode</p>
                  <p className="text-sm text-muted-foreground">{rec.message}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-client-breakdown">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Per-Client Breakdown
          </CardTitle>
          <CardDescription>Feature utilization score and mode usage by client</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Sessions</TableHead>
                  <TableHead>Total Time</TableHead>
                  <TableHead>Modes Used</TableHead>
                  <TableHead>Top Mode</TableHead>
                  <TableHead>Utilization Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientTableData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No client data available
                    </TableCell>
                  </TableRow>
                ) : (
                  clientTableData.slice(0, 10).map((client) => (
                    <TableRow key={client.orgId} data-testid={`row-client-${client.orgId}`}>
                      <TableCell className="font-medium">
                        <Button
                          variant="link"
                          className="p-0 h-auto"
                          onClick={() => setSelectedClient(client.orgId)}
                          data-testid={`button-view-client-${client.orgId}`}
                        >
                          {client.orgId.slice(0, 8)}...
                        </Button>
                      </TableCell>
                      <TableCell>{client.totalSessions}</TableCell>
                      <TableCell>{formatDuration(client.totalMinutes)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-modes-${client.orgId}`}>
                          {client.modesUsed}/5
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          style={{
                            backgroundColor: `${modeColors[client.topMode] || "#6B7280"}20`,
                            color: modeColors[client.topMode] || "#6B7280",
                          }}
                          data-testid={`badge-top-mode-${client.orgId}`}
                        >
                          {modeLabels[client.topMode] || client.topMode}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={client.utilizationScore} className="w-16 h-2" />
                          <span
                            className={`text-sm font-medium ${getUtilizationColor(client.utilizationScore)}`}
                          >
                            {client.utilizationScore}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {clientTableData.length > 10 && (
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Showing 10 of {clientTableData.length} clients
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default WorkflowAdoptionReport;
