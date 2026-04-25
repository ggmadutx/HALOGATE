import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Activity,
  Cloud,
  Brain,
  Link2,
  CreditCard,
  Fingerprint,
  Mail,
  Database,
  RefreshCw,
} from "lucide-react";

interface IntegrationService {
  id: number | string;
  serviceName: string;
  displayName: string;
  category: string;
  status: string;
  latencyMs?: number | null;
  lastCheckedAt?: string | null;
  errorMessage?: string | null;
}

interface HealthSummary {
  overallScore: number;
  totalServices: number;
  healthy: number;
  degraded: number;
  down: number;
  unknown: number;
}

const categoryIcons: Record<string, typeof Cloud> = {
  Cloud: Cloud,
  AI: Brain,
  Blockchain: Link2,
  Payments: CreditCard,
  Identity: Fingerprint,
  Monitoring: Activity,
  Email: Mail,
  Database: Database,
};

const statusStyles: Record<
  string,
  { badge: "success" | "warning" | "destructive" | "secondary"; label: string }
> = {
  healthy: { badge: "success", label: "Healthy" },
  degraded: { badge: "warning", label: "Degraded" },
  down: { badge: "destructive", label: "Down" },
  unknown: { badge: "secondary", label: "Unknown" },
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function IntegrationHealthDashboard() {
  const { data: services = [], isLoading: servicesLoading } = useQuery<IntegrationService[]>({
    queryKey: ["/api/integration-health"],
  });

  const { data: summary, isLoading: summaryLoading } = useQuery<HealthSummary>({
    queryKey: ["/api/integration-health/summary"],
  });

  const checkAllMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/integration-health/check"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration-health"] });
    },
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/integration-health/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration-health"] });
    },
  });

  const isLoading = servicesLoading || summaryLoading;

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="integration-health-loading">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-muted animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-48 bg-muted animate-pulse rounded" />
                <div className="h-4 w-32 bg-muted animate-pulse rounded" />
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="h-20 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const grouped = services.reduce<Record<string, IntegrationService[]>>((acc, svc) => {
    const cat = svc.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(svc);
    return acc;
  }, {});

  const healthScore = summary?.overallScore ?? 0;

  return (
    <div className="space-y-4" data-testid="integration-health-dashboard">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <div>
            <CardTitle className="text-lg">Integration Health</CardTitle>
            <CardDescription>External service status overview</CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => checkAllMutation.mutate()}
              disabled={checkAllMutation.isPending}
              data-testid="button-check-all"
            >
              <RefreshCw
                className={`h-4 w-4 ${checkAllMutation.isPending ? "animate-spin" : ""}`}
              />
              {checkAllMutation.isPending ? "Checking..." : "Check All Now"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 flex-wrap">
            <div className="text-center">
              <div className="text-4xl font-bold" data-testid="text-health-score">
                {healthScore}%
              </div>
              <p className="text-sm text-muted-foreground">Overall Health</p>
            </div>
            <div className="flex-1 max-w-xs">
              <Progress value={healthScore} className="h-3" />
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="text-center">
                <div
                  className="text-lg font-semibold text-green-600 dark:text-green-400"
                  data-testid="text-healthy-count"
                >
                  {summary?.healthy ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">Healthy</p>
              </div>
              <div className="text-center">
                <div
                  className="text-lg font-semibold text-yellow-600 dark:text-yellow-400"
                  data-testid="text-degraded-count"
                >
                  {summary?.degraded ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">Degraded</p>
              </div>
              <div className="text-center">
                <div
                  className="text-lg font-semibold text-red-600 dark:text-red-400"
                  data-testid="text-down-count"
                >
                  {summary?.down ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">Down</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {services.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8 gap-3">
            <Cloud className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No integration health records found</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              data-testid="button-seed-health"
            >
              {seedMutation.isPending ? "Seeding..." : "Seed Health Data"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([category, categoryServices]) => {
          const Icon = categoryIcons[category] || Cloud;
          return (
            <div key={category} className="space-y-2">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  {category}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {categoryServices.map((svc) => {
                  const style = statusStyles[svc.status] || statusStyles.unknown;
                  return (
                    <Card key={svc.id} data-testid={`card-service-${svc.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                          <span className="text-sm font-medium">
                            {svc.displayName || svc.serviceName}
                          </span>
                          <Badge variant={style.badge} className="no-default-hover-elevate">
                            {style.label}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          {svc.latencyMs != null && (
                            <p className="text-xs text-muted-foreground">
                              Latency: {svc.latencyMs}ms
                            </p>
                          )}
                          {svc.lastCheckedAt && (
                            <p className="text-xs text-muted-foreground">
                              Checked {timeAgo(svc.lastCheckedAt)}
                            </p>
                          )}
                          {svc.errorMessage && (
                            <p className="text-xs text-red-500 dark:text-red-400 truncate">
                              {svc.errorMessage}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
