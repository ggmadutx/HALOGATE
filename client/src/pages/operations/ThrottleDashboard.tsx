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
import { Progress } from "@/components/ui/progress";
import {
  Activity,
  AlertTriangle,
  Gauge,
  CheckCircle,
  Clock,
  RefreshCw,
  Server,
  Settings,
  TrendingUp,
  Users,
  Zap,
  XCircle,
  Shield,
  Timer,
  Ban,
  Cpu,
  MemoryStick,
  ArrowUpDown,
} from "lucide-react";

interface TierLimits {
  requestsPerMinute: number;
  requestsPerHour: number;
  burstAllowance: number;
  concurrentWorkflows: number;
  blockchainQueriesPerMinute: number;
  aiCallsPerHour: number;
}

interface SystemLoadState {
  cpuUsagePercent: number;
  memoryUsagePercent: number;
  activeConnections: number;
  requestQueueDepth: number;
  isUnderPressure: boolean;
  pressureLevel: "normal" | "elevated" | "high" | "critical";
  globalThrottleMultiplier: number;
}

interface ThrottleEvent {
  id: string;
  timestamp: string;
  tenantId: string;
  tier: string;
  reason: "rate_limit" | "concurrent_limit" | "burst_exceeded" | "global_backpressure";
  endpoint: string;
  retryAfterSeconds: number;
  currentUsage: number;
  limit: number;
}

interface TenantThrottleState {
  tenantId: string;
  tier: string;
  activeWorkflows: number;
  throttledRequests: number;
  lastThrottleTime: number | null;
  totalRequests: number;
  requestsThisMinute: number;
}

interface ThrottleStats {
  enabled: boolean;
  globalOverride: boolean;
  systemState: SystemLoadState;
  activeTenants: number;
  totalThrottledRequests: number;
  recentEvents: ThrottleEvent[];
  tierLimits: Record<string, TierLimits>;
}

interface AlertSummary {
  throttledTenantsCount: number;
  totalThrottledLast5Min: number;
  systemPressure: string;
  recommendation: string;
}

export default function ThrottleDashboard() {
  const { toast } = useToast();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useQuery<ThrottleStats>({
    queryKey: ["/api/platform/throttle/stats"],
    refetchInterval: 5000,
  });

  const {
    data: tenants,
    isLoading: tenantsLoading,
    isError: tenantsError,
  } = useQuery<TenantThrottleState[]>({
    queryKey: ["/api/platform/throttle/tenants"],
    refetchInterval: 5000,
  });

  const { data: alertSummary } = useQuery<AlertSummary>({
    queryKey: ["/api/platform/throttle/alert-summary"],
    refetchInterval: 10000,
  });

  const toggleEnabledMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      return apiRequest("PATCH", "/api/platform/throttle/enabled", { enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/throttle/stats"] });
      toast({
        title: "Throttling Updated",
        description: `Auto-throttling${stats?.enabled ? "disabled" : "enabled"}`,
      });
    },
  });

  const toggleOverrideMutation = useMutation({
    mutationFn: async (override: boolean) => {
      return apiRequest("PATCH", "/api/platform/throttle/global-override", { override });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/throttle/stats"] });
      toast({
        title: "Global Override Updated",
        description: `Emergency throttle${stats?.globalOverride ? "disabled" : "enabled"}`,
        variant: stats?.globalOverride ? "default" : "destructive",
      });
    },
  });

  const getPressureBadge = (level: string) => {
    switch (level) {
      case "critical":
        return (
          <Badge variant="destructive" data-testid="badge-pressure-critical">
            Critical
          </Badge>
        );
      case "high":
        return (
          <Badge className="bg-orange-500 hover:bg-orange-600" data-testid="badge-pressure-high">
            High
          </Badge>
        );
      case "elevated":
        return (
          <Badge
            className="bg-yellow-500 hover:bg-yellow-600"
            data-testid="badge-pressure-elevated"
          >
            Elevated
          </Badge>
        );
      default:
        return (
          <Badge className="bg-green-500 hover:bg-green-600" data-testid="badge-pressure-normal">
            Normal
          </Badge>
        );
    }
  };

  const getReasonBadge = (reason: string) => {
    switch (reason) {
      case "rate_limit":
        return <Badge variant="outline">Rate Limit</Badge>;
      case "concurrent_limit":
        return (
          <Badge variant="outline" className="border-orange-500 text-orange-500">
            Concurrent
          </Badge>
        );
      case "burst_exceeded":
        return (
          <Badge variant="outline" className="border-yellow-500 text-yellow-500">
            Burst
          </Badge>
        );
      case "global_backpressure":
        return <Badge variant="destructive">Backpressure</Badge>;
      default:
        return <Badge variant="outline">{reason}</Badge>;
    }
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case "enterprise":
        return <Badge className="bg-purple-500 hover:bg-purple-600">Enterprise</Badge>;
      case "growth":
        return <Badge className="bg-blue-500 hover:bg-blue-600">Growth</Badge>;
      case "core":
        return <Badge variant="secondary">Core</Badge>;
      case "internal":
        return <Badge className="bg-green-500 hover:bg-green-600">Internal</Badge>;
      default:
        return <Badge variant="outline">{tier}</Badge>;
    }
  };

  if (statsLoading) {
    return (
      <div className="container mx-auto space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="container mx-auto space-y-6">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            Auto-Throttle Dashboard
          </h1>{" "}
          <p className="text-muted-foreground">Rate limiting and backpressure management</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchStats()}
            data-testid="button-refresh"
          >
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {alertSummary?.recommendation && alertSummary.systemPressure !== "normal" && (
        <Alert variant="destructive" data-testid="alert-recommendation">
          {" "}
          <AlertTriangle className="h-4 w-4" />{" "}
          <AlertDescription>{alertSummary.recommendation}</AlertDescription>{" "}
        </Alert>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-throttle-status">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            {" "}
            <CardTitle className="text-sm font-medium">Throttling Status</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-2xl font-bold" data-testid="text-throttle-enabled">
                {" "}
                {stats?.enabled ? "Active" : "Disabled"}
              </span>{" "}
              <Switch
                checked={stats?.enabled}
                onCheckedChange={(checked) => toggleEnabledMutation.mutate(checked)}
                data-testid="switch-throttle-enabled"
              />{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              {" "}
              Rate limiting {stats?.enabled ? "protecting" : "not protecting"} API endpoints
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-system-pressure">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            {" "}
            <CardTitle className="text-sm font-medium">System Pressure</CardTitle>{" "}
            <Gauge className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-2xl font-bold" data-testid="text-multiplier">
                {" "}
                {((stats?.systemState.globalThrottleMultiplier || 1) * 100).toFixed(0)}%
              </span>{" "}
              {getPressureBadge(stats?.systemState.pressureLevel || "normal")}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1"> Current throughput capacity</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-active-tenants">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>{" "}
            <Users className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-tenant-count">
              {" "}
              {stats?.activeTenants || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              {" "}
              Tenants with rate limit state
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-throttled-requests">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            {" "}
            <CardTitle className="text-sm font-medium">Throttled Requests</CardTitle>{" "}
            <Ban className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-throttled-count">
              {" "}
              {stats?.totalThrottledRequests || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1"> Total 429 responses sent</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {" "}
        <Card data-testid="card-resource-usage">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <Server className="h-5 w-5" /> Resource Usage
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <div className="flex items-center justify-between text-sm">
                {" "}
                <span className="flex items-center gap-2">
                  {" "}
                  <Cpu className="h-4 w-4" /> CPU Usage
                </span>{" "}
                <span data-testid="text-cpu-usage">
                  {stats?.systemState.cpuUsagePercent || 0}%
                </span>{" "}
              </div>{" "}
              <Progress value={stats?.systemState.cpuUsagePercent || 0} className="h-2" />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <div className="flex items-center justify-between text-sm">
                {" "}
                <span className="flex items-center gap-2">
                  {" "}
                  <MemoryStick className="h-4 w-4" /> Memory Usage
                </span>{" "}
                <span data-testid="text-memory-usage">
                  {stats?.systemState.memoryUsagePercent || 0}%
                </span>{" "}
              </div>{" "}
              <Progress value={stats?.systemState.memoryUsagePercent || 0} className="h-2" />{" "}
            </div>{" "}
            <Separator />{" "}
            <div className="grid grid-cols-2 gap-4 text-sm">
              {" "}
              <div>
                {" "}
                <span className="text-muted-foreground">Active Connections</span>{" "}
                <p className="font-medium" data-testid="text-connections">
                  {stats?.systemState.activeConnections || 0}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <span className="text-muted-foreground">Queue Depth</span>{" "}
                <p className="font-medium" data-testid="text-queue-depth">
                  {stats?.systemState.requestQueueDepth || 0}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-emergency-controls">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5" /> Emergency Controls
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              {" "}
              <div>
                {" "}
                <Label className="text-base font-medium">Global Override</Label>{" "}
                <p className="text-sm text-muted-foreground">
                  {" "}
                  Reduce all rate limits to 10% capacity
                </p>{" "}
              </div>{" "}
              <Switch
                checked={stats?.globalOverride}
                onCheckedChange={(checked) => toggleOverrideMutation.mutate(checked)}
                data-testid="switch-global-override"
              />{" "}
            </div>{" "}
            {stats?.globalOverride && (
              <Alert variant="destructive">
                {" "}
                <AlertTriangle className="h-4 w-4" />{" "}
                <AlertDescription>
                  {" "}
                  Emergency throttle is active. All API limits reduced to 10%.
                </AlertDescription>{" "}
              </Alert>
            )}
            <div className="text-sm text-muted-foreground">
              {" "}
              <p>Use global override during:</p>{" "}
              <ul className="list-disc list-inside mt-1 space-y-1">
                {" "}
                <li>Database incidents</li> <li>DDoS mitigation</li>{" "}
                <li>Critical maintenance</li>{" "}
              </ul>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="events" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="events" data-testid="tab-events">
            Recent Events
          </TabsTrigger>{" "}
          <TabsTrigger value="tenants" data-testid="tab-tenants">
            Tenant States
          </TabsTrigger>{" "}
          <TabsTrigger value="limits" data-testid="tab-limits">
            Tier Limits
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="events">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Recent Throttle Events</CardTitle>{" "}
              <CardDescription>Last 50 rate limit events across all tenants</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <ScrollArea className="h-[400px]">
                {" "}
                {stats?.recentEvents && stats.recentEvents.length > 0 ? (
                  <div className="space-y-2">
                    {" "}
                    {stats.recentEvents
                      .slice()
                      .reverse()
                      .map((event) => (
                        <div
                          key={event.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                          data-testid={`event-${event.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-4">
                            {" "}
                            <div className="flex flex-col">
                              {" "}
                              <span className="font-mono text-sm">{event.tenantId}</span>{" "}
                              <span className="text-xs text-muted-foreground">
                                {event.endpoint}
                              </span>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            {getReasonBadge(event.reason)}
                            {getTierBadge(event.tier)}
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {new Date(event.timestamp).toLocaleTimeString()}
                            </span>{" "}
                          </div>{" "}
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    {" "}
                    <div className="text-center">
                      {" "}
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />{" "}
                      <p>No throttle events recorded</p>{" "}
                    </div>{" "}
                  </div>
                )}
              </ScrollArea>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="tenants">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Tenant Rate Limit States</CardTitle>{" "}
              <CardDescription>Current rate limit state for each</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <ScrollArea className="h-[400px]">
                {" "}
                {tenants && tenants.length > 0 ? (
                  <div className="space-y-2">
                    {" "}
                    {tenants.map((tenant) => (
                      <div
                        key={tenant.tenantId}
                        className="flex items-center justify-between p-3 border rounded-lg"
                        data-testid={`tenant-${tenant.tenantId}`}
                      >
                        {" "}
                        <div className="flex items-center gap-4">
                          {" "}
                          <div className="flex flex-col">
                            {" "}
                            <span className="font-medium">{tenant.tenantId}</span>{" "}
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {tenant.requestsThisMinute} req/min | {tenant.activeWorkflows} active
                              workflows
                            </span>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          {getTierBadge(tenant.tier)}
                          <div className="text-right">
                            {" "}
                            <div className="text-sm font-medium">
                              {tenant.totalRequests} total
                            </div>{" "}
                            {tenant.throttledRequests > 0 && (
                              <div className="text-xs text-destructive">
                                {" "}
                                {tenant.throttledRequests} throttled
                              </div>
                            )}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    {" "}
                    <div className="text-center">
                      {" "}
                      <Users className="h-8 w-8 mx-auto mb-2" /> <p>No active tenants</p>{" "}
                    </div>{" "}
                  </div>
                )}
              </ScrollArea>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="limits">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            {stats?.tierLimits &&
              Object.entries(stats.tierLimits).map(([tier, limits]) => (
                <Card key={tier} data-testid={`tier-${tier}`}>
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      {getTierBadge(tier)}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-2 text-sm">
                    {" "}
                    <div className="flex justify-between">
                      {" "}
                      <span className="text-muted-foreground">Requests/min</span>{" "}
                      <span className="font-medium">{limits.requestsPerMinute}</span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span className="text-muted-foreground">Requests/hour</span>{" "}
                      <span className="font-medium">
                        {limits.requestsPerHour.toLocaleString()}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span className="text-muted-foreground">Burst allowance</span>{" "}
                      <span className="font-medium">+{limits.burstAllowance}</span>{" "}
                    </div>{" "}
                    <Separator />{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span className="text-muted-foreground">Concurrent workflows</span>{" "}
                      <span className="font-medium">{limits.concurrentWorkflows}</span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span className="text-muted-foreground">Blockchain/min</span>{" "}
                      <span className="font-medium">{limits.blockchainQueriesPerMinute}</span>{" "}
                    </div>{" "}
                    <div className="flex justify-between">
                      {" "}
                      <span className="text-muted-foreground">AI calls/hour</span>{" "}
                      <span className="font-medium">{limits.aiCallsPerHour}</span>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
