import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Copy,
  HeartPulse,
  Shield,
  ShieldAlert,
  Sunrise,
  TrendingUp,
  Users,
  Zap,
  ZapOff,
} from "lucide-react";
import { MorningPulseContent } from "../operations/PulseAutomation";

interface TenantHealth {
  tenantId: string;
  tenantName: string;
  status: "healthy" | "warning" | "critical";
  requestVolume: number;
  errorRate: number;
  avgLatencyMs: number;
  isThrottled: boolean;
  isEnterpriseExempt: boolean;
  lastCheckedAt: string;
}

interface Anomaly {
  id: string;
  tenantId: string;
  tenantName: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  detectedAt: string;
  remediationCommand?: string;
}

interface IsolationCheck {
  id: string;
  checkType: string;
  status: "passed" | "failed" | "warning";
  tenantsChecked: number;
  violationsFound: number;
  lastRunAt: string;
}

interface HealthStats {
  total: number;
  healthy: number;
  warning: number;
  critical: number;
}

export default function TenantHealthMonitoring() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: healthResponse,
    isLoading: healthLoading,
    isError: healthError,
  } = useQuery<{ data: TenantHealth[]; pagination: any }>({
    queryKey: ["/api/platform/tenants/health-quick"],
  });

  const healthData = healthResponse?.data || [];

  const {
    data: anomalies,
    isLoading: anomaliesLoading,
    isError: anomaliesError,
  } = useQuery<Anomaly[]>({
    queryKey: ["/api/platform/tenants/anomalies"],
  });

  const {
    data: isolationChecks,
    isLoading: isolationLoading,
    isError: isolationError,
  } = useQuery<IsolationCheck[]>({
    queryKey: ["/api/platform/tenants/isolation-checks"],
  });

  const throttleMutation = useMutation({
    mutationFn: async (tenantId: string) => {
      return apiRequest("POST", `/api/platform/tenants/${tenantId}/throttle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/tenants/health-quick"] });
      toast({ title: "Tenant throttled", description: "Rate limiting has been applied" });
    },
    onError: () => {
      toast({ title: "Failed to throttle tenant", variant: "destructive" });
    },
  });

  const unthrottleMutation = useMutation({
    mutationFn: async (tenantId: string) => {
      return apiRequest("DELETE", `/api/platform/tenants/${tenantId}/throttle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/tenants/health-quick"] });
      toast({ title: "Throttle removed", description: "Rate limiting removed" });
    },
    onError: () => {
      toast({ title: "Failed to remove throttle", variant: "destructive" });
    },
  });

  const exemptMutation = useMutation({
    mutationFn: async ({ tenantId, exempt }: { tenantId: string; exempt: boolean }) => {
      return apiRequest("POST", `/api/platform/tenants/${tenantId}/exempt`, { exempt });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/tenants/health-quick"] });
      toast({ title: "Enterprise exemption updated" });
    },
    onError: () => {
      toast({ title: "Failed to update exemption", variant: "destructive" });
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard", description: "Remediation command copied" });
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "healthy":
      case "passed":
        return "default";
      case "warning":
        return "secondary";
      case "critical":
      case "failed":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case "low":
        return "outline";
      case "medium":
        return "secondary";
      case "high":
        return "default";
      case "critical":
        return "destructive";
      default:
        return "outline";
    }
  };

  const stats: HealthStats = {
    total: healthData.length || 0,
    healthy: healthData.filter((t) => t.status === "healthy").length || 0,
    warning: healthData.filter((t) => t.status === "warning").length || 0,
    critical: healthData.filter((t) => t.status === "critical").length || 0,
  };

  const topTalkers = [...(healthData || [])]
    .sort((a, b) => b.requestVolume - a.requestVolume)
    .slice(0, 5);

  const wallOfShame = (healthData || []).filter((t) => t.errorRate > 5 || t.avgLatencyMs > 2000);

  return (
    <div className="space-y-6" data-testid="tenant-health-monitoring">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            {" "}
            Tenant Health Monitoring
          </h1>{" "}
          <p className="text-muted-foreground">Monitor tenant health metrics, anomalies</p>{" "}
        </div>{" "}
        <Badge variant="outline" data-testid="badge-last-updated">
          {" "}
          <Activity className="h-3 w-3 mr-1" /> Live Monitoring
        </Badge>{" "}
      </div>{" "}
      <Tabs defaultValue="tenant-health" className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-list">
          {" "}
          <TabsTrigger value="tenant-health" data-testid="tab-tenant-health">
            {" "}
            <HeartPulse className="h-4 w-4 mr-2" /> Tenant Health
          </TabsTrigger>{" "}
          <TabsTrigger value="morning-pulse" data-testid="tab-morning-pulse">
            {" "}
            <Sunrise className="h-4 w-4 mr-2" /> Morning Pulse
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent
          value="tenant-health"
          className="space-y-6"
          data-testid="tabcontent-tenant-health"
        >
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {" "}
            <Card data-testid="card-total-tenants">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>{" "}
                <Users className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {healthLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-2xl font-bold" data-testid="text-total-tenants">
                    {" "}
                    {stats.total}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-healthy-tenants">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Healthy</CardTitle>{" "}
                <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {healthLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div
                    className="text-2xl font-bold text-green-600 dark:text-green-400"
                    data-testid="text-healthy-tenants"
                  >
                    {" "}
                    {stats.healthy}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-warning-tenants">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Warning</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-yellow-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {healthLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div
                    className="text-2xl font-bold text-yellow-600 dark:text-yellow-400"
                    data-testid="text-warning-tenants"
                  >
                    {" "}
                    {stats.warning}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-critical-tenants">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Critical</CardTitle>{" "}
                <ShieldAlert className="h-4 w-4 text-red-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {healthLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div
                    className="text-2xl font-bold text-red-600 dark:text-red-400"
                    data-testid="text-critical-tenants"
                  >
                    {" "}
                    {stats.critical}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="grid gap-6 lg:grid-cols-2">
            {" "}
            <Card data-testid="card-top-talkers">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <TrendingUp className="h-5 w-5" /> Top Talkers
                </CardTitle>{" "}
                <CardDescription>Tenants with highest request volume</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {healthLoading ? (
                  <div className="space-y-2">
                    {" "}
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Skeleton key={i} className="h-10 w-full" />
                    ))}
                  </div>
                ) : topTalkers.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No tenant activity data available</p>
                ) : (
                  <div className="space-y-3">
                    {" "}
                    {topTalkers.map((tenant, index) => (
                      <div
                        key={tenant.tenantId}
                        className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50"
                        data-testid={`row-top-talker-${tenant.tenantId}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <span className="text-sm font-medium text-muted-foreground w-4">
                            {" "}
                            #{index + 1}
                          </span>{" "}
                          <span className="font-medium">{tenant.tenantName}</span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge variant={getStatusBadgeVariant(tenant.status)}>
                            {" "}
                            {tenant.status}
                          </Badge>{" "}
                          <span className="text-sm font-mono">
                            {" "}
                            {tenant.requestVolume.toLocaleString()} req/min
                          </span>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-isolation-status">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Shield className="h-5 w-5" /> Isolation Verification Status
                </CardTitle>{" "}
                <CardDescription>Cross-tenant isolation check results</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {isolationLoading ? (
                  <div className="space-y-2">
                    {" "}
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : !isolationChecks || isolationChecks.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No isolation checks recorded</p>
                ) : (
                  <div className="space-y-3">
                    {" "}
                    {isolationChecks.map((check) => (
                      <div
                        key={check.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-md border"
                        data-testid={`row-isolation-check-${check.id}`}
                      >
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium">{check.checkType}</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {" "}
                            {check.tenantsChecked} tenants checked
                          </p>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {check.violationsFound > 0 && (
                            <span className="text-xs text-destructive">
                              {" "}
                              {check.violationsFound} violations
                            </span>
                          )}
                          <Badge variant={getStatusBadgeVariant(check.status)}>
                            {" "}
                            {check.status}
                          </Badge>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card data-testid="card-wall-of-shame">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-destructive" /> Wall of Shame
              </CardTitle>{" "}
              <CardDescription>Tenants with error rates greater than 5% or</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {healthLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : wallOfShame.length === 0 ? (
                <div className="flex items-center justify-center p-8 text-muted-foreground">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 mr-2 text-green-500" /> All tenants are
                  performing within acceptable thresholds
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Tenant</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Error Rate</TableHead> <TableHead>Avg Latency</TableHead>{" "}
                      <TableHead>Throttled</TableHead> <TableHead>Enterprise Exempt</TableHead>{" "}
                      <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {wallOfShame.map((tenant) => (
                      <TableRow key={tenant.tenantId} data-testid={`row-shame-${tenant.tenantId}`}>
                        {" "}
                        <TableCell className="font-medium">{tenant.tenantName}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={getStatusBadgeVariant(tenant.status)}>
                            {" "}
                            {tenant.status}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <span
                            className={tenant.errorRate > 5 ? "text-destructive font-medium" : ""}
                          >
                            {" "}
                            {tenant.errorRate.toFixed(1)}%
                          </span>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <span
                            className={
                              tenant.avgLatencyMs > 2000 ? "text-destructive font-medium" : ""
                            }
                          >
                            {" "}
                            {tenant.avgLatencyMs}ms
                          </span>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={tenant.isThrottled ? "destructive" : "outline"}>
                            {" "}
                            {tenant.isThrottled ? "Yes" : "No"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Switch
                            checked={tenant.isEnterpriseExempt}
                            onCheckedChange={(checked) =>
                              exemptMutation.mutate({
                                tenantId: tenant.tenantId,
                                exempt: checked,
                              })
                            }
                            disabled={exemptMutation.isPending}
                            data-testid={`switch-exempt-${tenant.tenantId}`}
                          />{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {tenant.isThrottled ? (
                            <Tooltip>
                              {" "}
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => unthrottleMutation.mutate(tenant.tenantId)}
                                  disabled={unthrottleMutation.isPending}
                                  data-testid={`button-unthrottle-${tenant.tenantId}`}
                                >
                                  {" "}
                                  <ZapOff className="h-4 w-4 mr-1" /> Unthrottle
                                </Button>
                              </TooltipTrigger>{" "}
                              <TooltipContent side="left" className="max-w-xs">
                                {" "}
                                <p>
                                  Remove rate limiting. This tenant will resume normal API access.
                                </p>{" "}
                              </TooltipContent>{" "}
                            </Tooltip>
                          ) : (
                            <Tooltip>
                              {" "}
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => throttleMutation.mutate(tenant.tenantId)}
                                  disabled={throttleMutation.isPending}
                                  data-testid={`button-throttle-${tenant.tenantId}`}
                                >
                                  {" "}
                                  <Zap className="h-4 w-4 mr-1" /> Throttle
                                </Button>
                              </TooltipTrigger>{" "}
                              <TooltipContent side="left" className="max-w-xs">
                                {" "}
                                <p>
                                  Apply rate limiting to reduce this tenant's API request rate.
                                  Protects other tenants from noisy neighbor impact.
                                </p>{" "}
                              </TooltipContent>{" "}
                            </Tooltip>
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-active-anomalies">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <HeartPulse className="h-5 w-5" /> Active Anomalies
              </CardTitle>{" "}
              <CardDescription>
                Detected issues requiring attention with remediation
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {anomaliesLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : !anomalies || anomalies.length === 0 ? (
                <div className="flex items-center justify-center p-8 text-muted-foreground">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 mr-2 text-green-500" /> No active anomalies
                  detected
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {anomalies.map((anomaly) => (
                    <div
                      key={anomaly.id}
                      className="p-4 rounded-md border"
                      data-testid={`card-anomaly-${anomaly.id}`}
                    >
                      {" "}
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        {" "}
                        <div className="space-y-1">
                          {" "}
                          <div className="flex items-center gap-2 flex-wrap">
                            {" "}
                            <span className="font-medium">{anomaly.tenantName}</span>{" "}
                            <Badge variant={getSeverityBadgeVariant(anomaly.severity)}>
                              {" "}
                              {anomaly.severity}
                            </Badge>{" "}
                            <Badge variant="outline">{anomaly.type}</Badge>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground"> {anomaly.description}</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {" "}
                            Detected: {new Date(anomaly.detectedAt).toLocaleString()}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      {anomaly.remediationCommand && (
                        <div className="mt-3 flex items-center gap-2">
                          {" "}
                          <code className="flex-1 px-3 py-2 bg-muted rounded-md text-sm font-mono overflow-x-auto">
                            {" "}
                            {anomaly.remediationCommand}
                          </code>{" "}
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => copyToClipboard(anomaly.remediationCommand!)}
                            data-testid={`button-copy-remediation-${anomaly.id}`}
                          >
                            {" "}
                            <Copy className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-all-tenants">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5" /> All Tenants
              </CardTitle>{" "}
              <CardDescription>Complete tenant health overview with controls</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {healthLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : !healthData || healthData.length === 0 ? (
                <p className="text-muted-foreground text-sm">No tenant health data available</p>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Tenant</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Requests/min</TableHead> <TableHead>Error Rate</TableHead>{" "}
                      <TableHead>Latency</TableHead> <TableHead>Throttled</TableHead>{" "}
                      <TableHead>Enterprise Exempt</TableHead> <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {healthData.map((tenant) => (
                      <TableRow key={tenant.tenantId} data-testid={`row-tenant-${tenant.tenantId}`}>
                        {" "}
                        <TableCell className="font-medium">{tenant.tenantName}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={getStatusBadgeVariant(tenant.status)}>
                            {" "}
                            {tenant.status}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="font-mono text-sm">
                          {" "}
                          {tenant.requestVolume.toLocaleString()}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <span
                            className={tenant.errorRate > 5 ? "text-destructive font-medium" : ""}
                          >
                            {" "}
                            {tenant.errorRate.toFixed(1)}%
                          </span>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <span
                            className={
                              tenant.avgLatencyMs > 2000 ? "text-destructive font-medium" : ""
                            }
                          >
                            {" "}
                            {tenant.avgLatencyMs}ms
                          </span>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={tenant.isThrottled ? "destructive" : "outline"}>
                            {" "}
                            {tenant.isThrottled ? "Yes" : "No"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Switch
                            checked={tenant.isEnterpriseExempt}
                            onCheckedChange={(checked) =>
                              exemptMutation.mutate({
                                tenantId: tenant.tenantId,
                                exempt: checked,
                              })
                            }
                            disabled={exemptMutation.isPending}
                            data-testid={`switch-all-exempt-${tenant.tenantId}`}
                          />{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {tenant.isThrottled ? (
                            <Tooltip>
                              {" "}
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => unthrottleMutation.mutate(tenant.tenantId)}
                                  disabled={unthrottleMutation.isPending}
                                  data-testid={`button-all-unthrottle-${tenant.tenantId}`}
                                >
                                  {" "}
                                  <ZapOff className="h-4 w-4 mr-1" /> Unthrottle
                                </Button>
                              </TooltipTrigger>{" "}
                              <TooltipContent side="left" className="max-w-xs">
                                {" "}
                                <p>
                                  Remove rate limiting. This tenant will resume normal API access.
                                </p>{" "}
                              </TooltipContent>{" "}
                            </Tooltip>
                          ) : (
                            <Tooltip>
                              {" "}
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => throttleMutation.mutate(tenant.tenantId)}
                                  disabled={throttleMutation.isPending}
                                  data-testid={`button-all-throttle-${tenant.tenantId}`}
                                >
                                  {" "}
                                  <Zap className="h-4 w-4 mr-1" /> Throttle
                                </Button>
                              </TooltipTrigger>{" "}
                              <TooltipContent side="left" className="max-w-xs">
                                {" "}
                                <p>
                                  Apply rate limiting to reduce this tenant's API request rate.
                                  Protects other tenants from noisy neighbor impact.
                                </p>{" "}
                              </TooltipContent>{" "}
                            </Tooltip>
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="morning-pulse" data-testid="tabcontent-morning-pulse">
          {" "}
          <MorningPulseContent />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
