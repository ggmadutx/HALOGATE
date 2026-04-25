import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Database,
  Trash2,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
  Activity,
  Layers,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

interface CacheOperation {
  timestamp: string;
  operation: "hit" | "miss" | "set" | "invalidate" | "clear";
  key: string;
  frameworkId?: string;
}

interface FrameworkStat {
  frameworkId: string;
  frameworkName: string;
  cachedEntries: number;
  avgAge: number;
}

interface CacheMonitoringStats {
  hitCount: number;
  missCount: number;
  hitRate: number;
  currentSize: number;
  maxSize: number;
  averageTTL: number;
  lastCleared: string | null;
  keys: string[];
  recentOperations: CacheOperation[];
  frameworkStats: FrameworkStat[];
}

const OPERATION_COLORS = {
  hit: "bg-green-500/20 text-green-600 dark:text-green-400",
  miss: "bg-red-500/20 text-red-600 dark:text-red-400",
  set: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  invalidate: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  clear: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
};

const OPERATION_ICONS = {
  hit: CheckCircle,
  miss: XCircle,
  set: Database,
  invalidate: AlertCircle,
  clear: Trash2,
};

export default function CacheMonitoringDashboard() {
  const { toast } = useToast();

  const {
    data: stats,
    isLoading,
    isError,
    refetch,
  } = useQuery<CacheMonitoringStats>({
    queryKey: ["/api/compliance-score/cache/stats"],
    refetchInterval: 10000,
  });

  const clearCacheMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/compliance-score/cache/clear");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance-score/cache/stats"] });
      toast({
        title: "Cache Cleared",
        description: "All cached compliance scores have been invalidated",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to clear cache. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div className="space-y-2">
            {" "}
            <Skeleton className="h-8 w-64" /> <Skeleton className="h-4 w-96" />{" "}
          </div>{" "}
          <div className="flex gap-2">
            {" "}
            <Skeleton className="h-9 w-24" /> <Skeleton className="h-9 w-32" />{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                <Skeleton className="h-10 w-20 mb-2" /> <Skeleton className="h-4 w-32" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <Skeleton className="h-6 w-48 mb-2" /> <Skeleton className="h-4 w-64" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Skeleton className="h-64 w-full" />{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <Skeleton className="h-6 w-48 mb-2" /> <Skeleton className="h-4 w-64" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Skeleton className="h-64 w-full" />{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <Skeleton className="h-6 w-48 mb-2" /> <Skeleton className="h-4 w-64" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Skeleton className="h-80 w-full" />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-muted-foreground"
        data-testid="cache-dashboard-error"
      >
        {" "}
        <AlertCircle className="h-10 w-10 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load cache statistics</p>{" "}
        <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
          Retry
        </Button>{" "}
      </div>
    );
  }

  const hitMissData = [
    { name: "Hits", value: stats?.hitCount || 0, color: "hsl(var(--chart-1))" },
    { name: "Misses", value: stats?.missCount || 0, color: "hsl(var(--chart-2))" },
  ];

  const frameworkBarData =
    stats?.frameworkStats.map((fw) => ({
      name: fw.frameworkName,
      entries: fw.cachedEntries,
      avgAge: fw.avgAge,
    })) || [];

  const hitRate = stats?.hitRate ?? 0;
  const hitRateColor =
    hitRate >= 80 ? "text-green-600" : hitRate >= 50 ? "text-yellow-600" : "text-red-600";

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-cache-dashboard-title">
            {" "}
            Cache Monitoring Dashboard
          </h1>{" "}
          <p
            className="text-muted-foreground text-sm"
            data-testid="text-cache-dashboard-description"
          >
            Real-time compliance scoring cache performance metrics
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            data-testid="button-refresh-cache-stats"
          >
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>{" "}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => clearCacheMutation.mutate()}
            disabled={clearCacheMutation.isPending}
            data-testid="button-clear-cache"
          >
            {" "}
            <Trash2 className="h-4 w-4 mr-2" />{" "}
            {clearCacheMutation.isPending ? "Clearing..." : "Clear Cache"}
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-hit-rate">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription className="flex items-center gap-2" data-testid="text-hit-rate-label">
              {" "}
              <Activity className="h-4 w-4" /> Hit Rate
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-baseline gap-2">
              {" "}
              <span
                className={`text-3xl font-bold ${hitRateColor}`}
                data-testid="text-hit-rate-value"
              >
                {" "}
                {(stats?.hitRate ?? 0).toFixed(1)}%
              </span>{" "}
              {hitRate >= 50 ? (
                <TrendingUp className="h-4 w-4 text-green-500" data-testid="icon-hit-rate-up" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" data-testid="icon-hit-rate-down" />
              )}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-hit-miss-count">
              {" "}
              {stats?.hitCount ?? 0} hits / {stats?.missCount ?? 0} misses
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-cache-size">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription
              className="flex items-center gap-2"
              data-testid="text-cache-size-label"
            >
              {" "}
              <Database className="h-4 w-4" /> Cache Size
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-baseline gap-2">
              {" "}
              <span className="text-3xl font-bold" data-testid="text-cache-size-value">
                {" "}
                {stats?.currentSize ?? 0}
              </span>{" "}
              <span className="text-muted-foreground text-sm" data-testid="text-cache-max-size">
                / {stats?.maxSize ?? 0}
              </span>{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-cache-capacity">
              {" "}
              {stats?.maxSize && stats?.currentSize
                ? ((stats.currentSize / stats.maxSize) * 100).toFixed(1)
                : 0}
              % capacity used
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-avg-ttl">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription className="flex items-center gap-2" data-testid="text-avg-ttl-label">
              {" "}
              <Clock className="h-4 w-4" /> Average TTL
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-baseline gap-2">
              {" "}
              <span className="text-3xl font-bold" data-testid="text-avg-ttl-value">
                {" "}
                {stats?.averageTTL ?? 0}
              </span>{" "}
              <span className="text-muted-foreground text-sm" data-testid="text-avg-ttl-unit">
                seconds
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-frameworks-cached">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription
              className="flex items-center gap-2"
              data-testid="text-frameworks-label"
            >
              {" "}
              <Layers className="h-4 w-4" /> Frameworks Cached
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-baseline gap-2">
              {" "}
              <span className="text-3xl font-bold" data-testid="text-frameworks-count-value">
                {" "}
                {stats?.frameworkStats.length || 0}
              </span>{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-last-cleared">
              {" "}
              {stats?.lastCleared
                ? `Last cleared: ${new Date(stats.lastCleared).toLocaleString()}`
                : "Never cleared"}
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        <Card data-testid="card-hit-miss-distribution">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg">Hit/Miss Distribution</CardTitle>{" "}
            <CardDescription>Cache performance visualization</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {stats?.hitCount === 0 && stats?.missCount === 0 ? (
              <div
                className="flex items-center justify-center h-64 text-muted-foreground"
                data-testid="empty-hit-miss-stats"
              >
                {" "}
                No performance data available
              </div>
            ) : (
              <div className="h-64" data-testid="chart-hit-miss-ratio">
                {" "}
                <ResponsiveContainer width="100%" height="100%">
                  {" "}
                  <PieChart>
                    {" "}
                    <Pie
                      data={hitMissData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {" "}
                      {hitMissData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>{" "}
                    <Tooltip /> <Legend />{" "}
                  </PieChart>{" "}
                </ResponsiveContainer>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-framework-cache-status">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg">Per-Framework Cache Status</CardTitle>{" "}
            <CardDescription>Cached entries by compliance framework</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {frameworkBarData.length === 0 ? (
              <div
                className="flex items-center justify-center h-64 text-muted-foreground"
                data-testid="empty-framework-stats"
              >
                {" "}
                No framework cache data available
              </div>
            ) : (
              <div className="h-64" data-testid="chart-framework-status">
                {" "}
                <ResponsiveContainer width="100%" height="100%">
                  {" "}
                  <BarChart data={frameworkBarData} layout="vertical">
                    {" "}
                    <XAxis type="number" />{" "}
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />{" "}
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-background border rounded-md p-2 shadow-md">
                              {" "}
                              <p className="font-medium">{data.name}</p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {" "}
                                Entries: {data.entries}
                              </p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {" "}
                                Avg Age: {data.avgAge}s
                              </p>{" "}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />{" "}
                    <Bar dataKey="entries" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />{" "}
                  </BarChart>{" "}
                </ResponsiveContainer>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-recent-operations">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Recent Cache Operations</CardTitle>{" "}
          <CardDescription>Last 50 cache operations</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <ScrollArea className="h-80" data-testid="list-cache-operations">
            {" "}
            {!stats?.recentOperations || stats.recentOperations.length === 0 ? (
              <div
                className="flex items-center justify-center h-full text-muted-foreground py-10"
                data-testid="empty-cache-operations"
              >
                {" "}
                No cache operations recorded yet
              </div>
            ) : (
              <div className="space-y-2">
                {" "}
                {stats.recentOperations.map((op, index) => {
                  const Icon = OPERATION_ICONS[op.operation];
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-2 rounded-md bg-muted/50"
                      data-testid={`row-operation-${index}`}
                    >
                      {" "}
                      <div className={`p-1.5 rounded-md ${OPERATION_COLORS[op.operation]}`}>
                        {" "}
                        <Icon className="h-3.5 w-3.5" />{" "}
                      </div>{" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <div className="flex items-center gap-2 flex-wrap">
                          {" "}
                          <Badge
                            variant="outline"
                            className="text-xs capitalize"
                            data-testid={`badge-operation-${index}`}
                          >
                            {" "}
                            {op.operation}
                          </Badge>{" "}
                          <span
                            className="text-sm font-mono truncate"
                            data-testid={`text-operation-key-${index}`}
                          >
                            {op.key}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                      <span
                        className="text-xs text-muted-foreground whitespace-nowrap"
                        data-testid={`text-operation-time-${index}`}
                      >
                        {" "}
                        {new Date(op.timestamp).toLocaleTimeString()}
                      </span>{" "}
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
