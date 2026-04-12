import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Rss, Globe, CheckCircle2, Clock, RefreshCw, AlertTriangle, FileText, Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface PendingRegulation {
  id: string;
  title: string;
  jurisdiction: string;
  source: string;
  summary?: string;
  analyzedAt?: string;
  riskLevel?: "low" | "medium" | "high";
}

interface ActiveAlert {
  id: string;
  title: string;
  jurisdiction: string;
  source: string;
  alertType: string;
  issuedAt?: string;
  severity?: "low" | "medium" | "high" | "critical";
}

export default function RegulatoryIngestionDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingRegs, isLoading: loadingPending, isError: pendingError, refetch: refetchPending } = useQuery<PendingRegulation[]>({
    queryKey: ["/api/regulatory-ingestion/pending"],
  });

  const { data: activeAlerts, isLoading: loadingAlerts, isError: alertsError, refetch: refetchAlerts } = useQuery<ActiveAlert[]>({
    queryKey: ["/api/regulatory-ingestion/active-alerts"],
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/regulatory-ingestion/approve/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-ingestion/pending"] });
      toast({ title: "Regulation approved", description: "The regulation has been approved and alerts enacted." });
    },
    onError: () => {
      toast({ title: "Approval failed", description: "Could not approve the regulation.", variant: "destructive" });
    },
  });

  const reAnalyzeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/regulatory-ingestion/re-analyze/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-ingestion/pending"] });
      toast({ title: "Re-analysis triggered", description: "Griot is re-analyzing this regulation." });
    },
    onError: () => {
      toast({ title: "Re-analysis failed", description: "Could not trigger re-analysis.", variant: "destructive" });
    },
  });

  const handleRefresh = () => {
    refetchPending();
    refetchAlerts();
  };

  const allItems = [...(activeAlerts ?? []), ...(pendingRegs ?? [])];
  const jurisdictions = new Set(allItems.map((i) => i.jurisdiction).filter(Boolean));
  const alertCount = activeAlerts?.length ?? 0;

  const getSeverityBadge = (severity?: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>;
      case "high":
        return <Badge variant="destructive" className="bg-orange-600">High</Badge>;
      case "medium":
        return <Badge variant="secondary">Medium</Badge>;
      default:
        return <Badge variant="outline">Low</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="heading-regulatory-ingestion">
            Regulatory Intelligence Ingestion
          </h1>
          <p className="text-muted-foreground mt-1">
            Live feed management and ingestion status for all regulatory intelligence sources.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingAlerts ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-3xl font-bold" data-testid="stat-active-alerts">{alertCount}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Jurisdictions Covered
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingAlerts && loadingPending ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-3xl font-bold" data-testid="stat-jurisdictions">
                {jurisdictions.size || "—"}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending Approval
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingPending ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-3xl font-bold" data-testid="stat-pending">{pendingRegs?.length ?? 0}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rss className="h-5 w-5" />
            Active Regulatory Alerts
          </CardTitle>
          <CardDescription>Early-warning alerts from regulatory intelligence feeds.</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingAlerts ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : alertsError ? (
            <div className="text-center py-10 text-muted-foreground">
              <AlertTriangle className="h-8 w-8 mx-auto mb-3 text-amber-500" />
              <p className="text-sm">Failed to load regulatory alerts.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => refetchAlerts()}>
                <RefreshCw className="h-3 w-3 mr-1" /> Retry
              </Button>
            </div>
          ) : !activeAlerts?.length ? (
            <div className="text-center py-10 text-muted-foreground">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No active alerts at this time.</p>
            </div>
          ) : (
            <div className="divide-y">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between py-3 gap-4"
                  data-testid={`row-alert-${alert.id}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <AlertTriangle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{alert.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {alert.jurisdiction} · {alert.source}
                        {alert.issuedAt && ` · ${format(new Date(alert.issuedAt), "MMM d, yyyy")}`}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">{getSeverityBadge(alert.severity)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Regulations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Pending Approval
          </CardTitle>
          <CardDescription>Regulations analyzed by Griot awaiting admin approval.</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingPending ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : pendingError ? (
            <div className="text-center py-10 text-muted-foreground">
              <AlertTriangle className="h-8 w-8 mx-auto mb-3 text-amber-500" />
              <p className="text-sm">Failed to load pending regulations.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => refetchPending()}>
                <RefreshCw className="h-3 w-3 mr-1" /> Retry
              </Button>
            </div>
          ) : !pendingRegs?.length ? (
            <div className="text-center py-10 text-muted-foreground">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No regulations pending approval.</p>
            </div>
          ) : (
            <div className="divide-y">
              {pendingRegs.map((reg) => (
                <div
                  key={reg.id}
                  className="flex items-start justify-between py-3 gap-4"
                  data-testid={`row-pending-${reg.id}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{reg.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {reg.jurisdiction} · {reg.source}
                        {reg.analyzedAt && ` · Analyzed ${format(new Date(reg.analyzedAt), "MMM d, yyyy")}`}
                      </p>
                      {reg.summary && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{reg.summary}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => reAnalyzeMutation.mutate(reg.id)}
                      disabled={reAnalyzeMutation.isPending}
                      className="gap-1.5"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Re-analyze
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => approveMutation.mutate(reg.id)}
                      disabled={approveMutation.isPending}
                      className="gap-1.5"
                    >
                      <Check className="h-3 w-3" />
                      Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
