import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle,
  Clock,
  Database,
  HardDrive,
  Play,
  RefreshCw,
  Server,
  Settings,
  TrendingUp,
  Users,
  Zap,
  XCircle,
  CircleDot,
} from "lucide-react";
import { SiSlack } from "react-icons/si";

interface TenantHealth {
  id: string;
  name: string;
  rps: number;
  errorRate: string;
  avgResponseTime: number;
  status: "healthy" | "warning" | "critical";
}

interface InfrastructureStatus {
  diskUsage: string;
  diskUsagePercent: number;
  dlqSize: number;
  activeAlerts: number;
  databaseConnections: number;
  maxDatabaseConnections: number;
  cacheHitRate: string;
  uptimeHours: number;
}

interface PulseAlert {
  id: string;
  severity: "info" | "warning" | "critical";
  source: string;
  message: string;
  tenantId?: string;
  timestamp: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

interface PulseReport {
  id: string;
  generatedAt: string;
  generatedBy: "automated" | "manual";
  overallStatus: "green" | "yellow" | "red";
  statusEmoji: string;
  topTenants: TenantHealth[];
  infrastructure: InfrastructureStatus;
  alerts: PulseAlert[];
  exceptions: string[];
  notificationsSent: boolean;
}

interface PulseStats {
  totalReports: number;
  greenDays: number;
  yellowDays: number;
  redDays: number;
  avgErrorRate: string;
  avgResponseTime: string;
  alertsToday: number;
  automationEnabled: boolean;
}

interface PulseConfig {
  enabled: boolean;
  scheduleHour: number;
  scheduleMinute: number;
  slackWebhookUrl: string | null;
  slackChannel: string;
  errorRateThreshold: number;
  responseTimeThreshold: number;
  diskUsageThreshold: number;
  dlqSizeThreshold: number;
  notifyOnGreen: boolean;
  primaryOnCallEmail: string;
  secondaryOnCallEmail: string;
}

function getStatusColor(status: "green" | "yellow" | "red") {
  switch (status) {
    case "green":
      return "bg-green-500";
    case "yellow":
      return "bg-yellow-500";
    case "red":
      return "bg-red-500";
  }
}

function getStatusIcon(status: "green" | "yellow" | "red") {
  switch (status) {
    case "green":
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case "yellow":
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    case "red":
      return <XCircle className="h-5 w-5 text-red-500" />;
  }
}

function getTenantStatusBadge(status: "healthy" | "warning" | "critical") {
  switch (status) {
    case "healthy":
      return (
        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
          Healthy
        </Badge>
      );
    case "warning":
      return (
        <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
          Warning
        </Badge>
      );
    case "critical":
      return (
        <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30">
          Critical
        </Badge>
      );
  }
}

export function MorningPulseContent() {
  const { toast } = useToast();

  const {
    data: latestReport,
    isLoading: reportLoading,
    isError: reportError,
  } = useQuery<PulseReport>({
    queryKey: ["/api/platform/pulse/latest"],
  });

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<PulseStats>({
    queryKey: ["/api/platform/pulse/stats"],
  });

  const {
    data: history,
    isLoading: historyLoading,
    isError: historyError,
  } = useQuery<PulseReport[]>({
    queryKey: ["/api/platform/pulse/history"],
  });

  const {
    data: alerts,
    isLoading: alertsLoading,
    isError: alertsError,
  } = useQuery<PulseAlert[]>({
    queryKey: ["/api/platform/pulse/alerts"],
  });

  const {
    data: config,
    isLoading: configLoading,
    isError: configError,
  } = useQuery<PulseConfig>({
    queryKey: ["/api/platform/pulse/config"],
  });

  const triggerPulseMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/platform/pulse/trigger"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse/latest"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse/alerts"] });
      toast({ title: "Pulse check triggered", description: "Report generated successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to trigger pulse check",
        variant: "destructive",
      });
    },
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: (alertId: string) =>
      apiRequest("POST", `/api/platform/pulse/alerts/${alertId}/acknowledge`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse/alerts"] });
      toast({ title: "Alert acknowledged" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to acknowledge alert",
        variant: "destructive",
      });
    },
  });

  const updateConfigMutation = useMutation({
    mutationFn: (updates: Partial<PulseConfig>) =>
      apiRequest("PATCH", "/api/platform/pulse/config", updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse/config"] });
      toast({ title: "Configuration updated" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update configuration",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6" data-testid="morning-pulse-content">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h2 className="text-xl font-semibold" data-testid="text-pulse-subtitle">
            Morning Pulse Automation
          </h2>{" "}
          <p className="text-muted-foreground text-sm">Automated tenant health monitoring</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Button
            variant="outline"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["/api/platform/pulse"] });
            }}
            data-testid="button-pulse-refresh"
          >
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>{" "}
          <Button
            onClick={() => triggerPulseMutation.mutate()}
            disabled={triggerPulseMutation.isPending}
            data-testid="button-trigger-pulse"
          >
            {" "}
            <Play className="h-4 w-4 mr-2" />{" "}
            {triggerPulseMutation.isPending ? "Running..." : "Run Pulse Check"}
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        {statsLoading ? (
          <>
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <Skeleton className="h-4 w-24" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Skeleton className="h-8 w-16" />{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </>
        ) : (
          <>
            {" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Green Days</CardTitle>{" "}
                <CheckCircle className="h-4 w-4 text-green-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-green-days">
                  {stats?.greenDays || 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground">
                  out of {stats?.totalReports || 0} reports
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Yellow Days</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-yellow-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-yellow-days">
                  {stats?.yellowDays || 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground">requiring attention</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Red Days</CardTitle>{" "}
                <XCircle className="h-4 w-4 text-red-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-red-days">
                  {stats?.redDays || 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground">critical incidents</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Alerts Today</CardTitle>{" "}
                <Bell className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-alerts-today">
                  {stats?.alertsToday || 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground">active alerts</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </>
        )}
      </div>{" "}
      <Tabs defaultValue="dashboard" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            {" "}
            <Activity className="h-4 w-4 mr-2" /> Dashboard
          </TabsTrigger>{" "}
          <TabsTrigger value="history" data-testid="tab-history">
            {" "}
            <Clock className="h-4 w-4 mr-2" /> History
          </TabsTrigger>{" "}
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            {" "}
            <Bell className="h-4 w-4 mr-2" /> Alerts
            {alerts && alerts.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {alerts.length}
              </Badge>
            )}
          </TabsTrigger>{" "}
          <TabsTrigger value="config" data-testid="tab-config">
            {" "}
            <Settings className="h-4 w-4 mr-2" /> Configuration
          </TabsTrigger>{" "}
        </TabsList>{" "}
        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-4">
          {" "}
          {reportLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {" "}
              <Skeleton className="h-64" /> <Skeleton className="h-64" />{" "}
            </div>
          ) : latestReport ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {" "}
              {/* Current Status Card */}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div
                        className={`w-4 h-4 rounded-full ${getStatusColor(latestReport.overallStatus)}`}
                      />{" "}
                      <CardTitle data-testid="text-current-status">Current Status</CardTitle>{" "}
                    </div>{" "}
                    {getStatusIcon(latestReport.overallStatus)}
                  </div>{" "}
                  <CardDescription>
                    {" "}
                    Generated {new Date(latestReport.generatedAt).toLocaleString()} (
                    {latestReport.generatedBy})
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <HardDrive className="h-4 w-4 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium">Disk Usage</p>{" "}
                        <p className="text-lg" data-testid="text-disk-usage">
                          {latestReport.infrastructure.diskUsage}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Server className="h-4 w-4 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium">DLQ Size</p>{" "}
                        <p className="text-lg" data-testid="text-dlq-size">
                          {latestReport.infrastructure.dlqSize}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Database className="h-4 w-4 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium">DB Connections</p>{" "}
                        <p className="text-lg" data-testid="text-db-connections">
                          {" "}
                          {latestReport.infrastructure.databaseConnections}/
                          {latestReport.infrastructure.maxDatabaseConnections}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Zap className="h-4 w-4 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium">Cache Hit Rate</p>{" "}
                        <p className="text-lg" data-testid="text-cache-hit">
                          {latestReport.infrastructure.cacheHitRate}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  {latestReport.exceptions.length > 0 && (
                    <Alert>
                      {" "}
                      <AlertTriangle className="h-4 w-4" />{" "}
                      <AlertDescription>
                        {" "}
                        <ul className="list-disc list-inside space-y-1">
                          {" "}
                          {latestReport.exceptions.map((ex, idx) => (
                            <li key={idx} className="text-sm">
                              {ex}
                            </li>
                          ))}
                        </ul>{" "}
                      </AlertDescription>{" "}
                    </Alert>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              {/* Top Tenants Card */}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle
                    className="flex items-center gap-2"
                    data-testid="text-top-tenants-title"
                  >
                    {" "}
                    <Users className="h-5 w-5" /> Top Tenants by Volume
                  </CardTitle>{" "}
                  <CardDescription>
                    Top 5 tenants sorted by requests per second
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ScrollArea className="h-[200px]">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      {latestReport.topTenants.map((tenant, idx) => (
                        <div
                          key={tenant.id}
                          className="flex items-center justify-between gap-4 p-3 rounded-lg border"
                          data-testid={`card-tenant-${tenant.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <span className="text-sm font-medium text-muted-foreground w-6">
                              #{idx + 1}
                            </span>{" "}
                            <div>
                              {" "}
                              <p
                                className="font-medium"
                                data-testid={`text-tenant-name-${tenant.id}`}
                              >
                                {tenant.name}
                              </p>{" "}
                              <p className="text-xs text-muted-foreground">{tenant.id}</p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-4">
                            {" "}
                            <div className="text-right">
                              {" "}
                              <p className="text-sm font-medium">{tenant.rps} RPS</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {tenant.errorRate} err | {tenant.avgResponseTime}ms
                              </p>{" "}
                            </div>{" "}
                            {getTenantStatusBadge(tenant.status)}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </ScrollArea>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>
          ) : (
            <Alert>
              {" "}
              <AlertTriangle className="h-4 w-4" />{" "}
              <AlertDescription>
                No pulse report available. Click "Run Pulse Check" to generate one.
              </AlertDescription>{" "}
            </Alert>
          )}
        </TabsContent>{" "}
        {/* History Tab */}
        <TabsContent value="history" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle data-testid="text-history-title">Pulse Report History</CardTitle>{" "}
              <CardDescription>Last 7 days of automated pulse checks</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {historyLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : history && history.length > 0 ? (
                <div className="space-y-3">
                  {" "}
                  {history.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between gap-4 p-4 rounded-lg border"
                      data-testid={`card-history-${report.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div
                          className={`w-3 h-3 rounded-full ${getStatusColor(report.overallStatus)}`}
                        />{" "}
                        <div>
                          {" "}
                          <p className="font-medium">
                            {" "}
                            {new Date(report.generatedAt).toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {new Date(report.generatedAt).toLocaleTimeString()} -{" "}
                            {report.generatedBy}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div className="text-right">
                          {" "}
                          <p className="text-sm">{report.alerts.length} alerts</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {" "}
                            {report.topTenants.filter((t) => t.status === "critical").length}{" "}
                            critical tenants
                          </p>{" "}
                        </div>{" "}
                        <Badge
                          variant="outline"
                          className={
                            report.overallStatus === "green"
                              ? "bg-green-500/10 text-green-600 border-green-500/30"
                              : report.overallStatus === "yellow"
                                ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
                                : "bg-red-500/10 text-red-600 border-red-500/30"
                          }
                        >
                          {" "}
                          {report.overallStatus.toUpperCase()}
                        </Badge>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No execution history recorded
                </p>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle data-testid="text-alerts-title">Active Alerts</CardTitle>{" "}
              <CardDescription>Unacknowledged alerts requiring attention</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {alertsLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : alerts && alerts.length > 0 ? (
                <div className="space-y-3">
                  {" "}
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start justify-between gap-4 p-4 rounded-lg border"
                      data-testid={`card-alert-${alert.id}`}
                    >
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <div className="pt-1">
                          {" "}
                          {alert.severity === "critical" ? (
                            <XCircle className="h-5 w-5 text-red-500" />
                          ) : alert.severity === "warning" ? (
                            <AlertTriangle className="h-5 w-5 text-yellow-500" />
                          ) : (
                            <CircleDot className="h-5 w-5 text-blue-500" />
                          )}
                        </div>{" "}
                        <div>
                          {" "}
                          <p className="font-medium">{alert.message}</p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {alert.source} - {new Date(alert.timestamp).toLocaleString()}
                          </p>{" "}
                          {alert.tenantId && (
                            <Badge variant="outline" className="mt-2">
                              {alert.tenantId}
                            </Badge>
                          )}
                        </div>{" "}
                      </div>{" "}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => acknowledgeAlertMutation.mutate(alert.id)}
                        disabled={acknowledgeAlertMutation.isPending}
                        data-testid={`button-ack-${alert.id}`}
                      >
                        {" "}
                        <CheckCircle className="h-4 w-4 mr-2" /> Acknowledge
                      </Button>{" "}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  {" "}
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />{" "}
                  <p className="text-lg font-medium">No Active Alerts</p>{" "}
                  <p className="text-muted-foreground">All systems operating normally</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* Configuration Tab */}
        <TabsContent value="config" className="space-y-4">
          {" "}
          {configLoading ? (
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ) : config ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-schedule-title">Automation Schedule</CardTitle>{" "}
                  <CardDescription>
                    Configure when pulse checks run automatically
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div>
                      {" "}
                      <Label>Automation Enabled</Label>{" "}
                      <p className="text-sm text-muted-foreground">
                        Run pulse checks automatically
                      </p>{" "}
                    </div>{" "}
                    <Switch
                      checked={config.enabled}
                      onCheckedChange={(enabled) => updateConfigMutation.mutate({ enabled })}
                      data-testid="switch-automation-enabled"
                    />{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="schedule-hour">Hour (24h)</Label>{" "}
                      <Input
                        id="schedule-hour"
                        type="number"
                        min={0}
                        max={23}
                        value={config.scheduleHour}
                        onChange={(e) =>
                          updateConfigMutation.mutate({ scheduleHour: parseInt(e.target.value) })
                        }
                        data-testid="input-schedule-hour"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="schedule-minute">Minute</Label>{" "}
                      <Input
                        id="schedule-minute"
                        type="number"
                        min={0}
                        max={59}
                        value={config.scheduleMinute}
                        onChange={(e) =>
                          updateConfigMutation.mutate({ scheduleMinute: parseInt(e.target.value) })
                        }
                        data-testid="input-schedule-minute"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div>
                      {" "}
                      <Label>Notify on Green</Label>{" "}
                      <p className="text-sm text-muted-foreground">
                        Send Slack message even when all systems green
                      </p>{" "}
                    </div>{" "}
                    <Switch
                      checked={config.notifyOnGreen}
                      onCheckedChange={(notifyOnGreen) =>
                        updateConfigMutation.mutate({ notifyOnGreen })
                      }
                      data-testid="switch-notify-green"
                    />{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2" data-testid="text-slack-title">
                    {" "}
                    <SiSlack className="h-5 w-5" /> Slack Integration
                  </CardTitle>{" "}
                  <CardDescription>
                    Configure Slack notifications for pulse reports
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="slack-channel">Slack Channel</Label>{" "}
                    <Input
                      id="slack-channel"
                      value={config.slackChannel}
                      onChange={(e) =>
                        updateConfigMutation.mutate({ slackChannel: e.target.value })
                      }
                      placeholder="#halogate-ops"
                      data-testid="input-slack-channel"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="primary-oncall">Primary On-Call Email</Label>{" "}
                    <Input
                      id="primary-oncall"
                      value={config.primaryOnCallEmail}
                      onChange={(e) =>
                        updateConfigMutation.mutate({ primaryOnCallEmail: e.target.value })
                      }
                      placeholder="oncall@halogate.io"
                      data-testid="input-primary-oncall"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="secondary-oncall">Secondary On-Call Email</Label>{" "}
                    <Input
                      id="secondary-oncall"
                      value={config.secondaryOnCallEmail}
                      onChange={(e) =>
                        updateConfigMutation.mutate({ secondaryOnCallEmail: e.target.value })
                      }
                      placeholder="backup@halogate.io"
                      data-testid="input-secondary-oncall"
                    />{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="lg:col-span-2">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-thresholds-title">Alert Thresholds</CardTitle>{" "}
                  <CardDescription>Configure when alerts are triggered</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="error-threshold">Error Rate Threshold (%)</Label>{" "}
                      <Input
                        id="error-threshold"
                        type="number"
                        step="0.1"
                        min={0}
                        value={config.errorRateThreshold}
                        onChange={(e) =>
                          updateConfigMutation.mutate({
                            errorRateThreshold: parseFloat(e.target.value),
                          })
                        }
                        data-testid="input-error-threshold"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="response-threshold">Response Time Threshold (ms)</Label>{" "}
                      <Input
                        id="response-threshold"
                        type="number"
                        min={0}
                        value={config.responseTimeThreshold}
                        onChange={(e) =>
                          updateConfigMutation.mutate({
                            responseTimeThreshold: parseInt(e.target.value),
                          })
                        }
                        data-testid="input-response-threshold"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="disk-threshold">Disk Usage Threshold (%)</Label>{" "}
                      <Input
                        id="disk-threshold"
                        type="number"
                        min={0}
                        max={100}
                        value={config.diskUsageThreshold}
                        onChange={(e) =>
                          updateConfigMutation.mutate({
                            diskUsageThreshold: parseInt(e.target.value),
                          })
                        }
                        data-testid="input-disk-threshold"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="dlq-threshold">DLQ Size Threshold</Label>{" "}
                      <Input
                        id="dlq-threshold"
                        type="number"
                        min={0}
                        value={config.dlqSizeThreshold}
                        onChange={(e) =>
                          updateConfigMutation.mutate({
                            dlqSizeThreshold: parseInt(e.target.value),
                          })
                        }
                        data-testid="input-dlq-threshold"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>
          ) : (
            <Alert>
              {" "}
              <AlertTriangle className="h-4 w-4" />{" "}
              <AlertDescription>Failed to load configuration</AlertDescription>{" "}
            </Alert>
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export default function PulseAutomation() {
  return (
    <div className="space-y-6" data-testid="pulse-automation-page">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Morning Pulse Automation
        </h1>{" "}
        <p className="text-muted-foreground">Automated tenant health monitoring</p>{" "}
      </div>{" "}
      <MorningPulseContent />{" "}
    </div>
  );
}
