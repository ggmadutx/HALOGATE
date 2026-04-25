import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import {
  Shield,
  AlertTriangle,
  Power,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Server,
  Database,
  Bell,
  Zap,
  FileText,
  BarChart3,
  Search,
  MessageSquare,
  TrendingUp,
  Lock,
  Unlock,
  Settings,
} from "lucide-react";

interface OperationsStatus {
  readOnlyMode: { enabled: boolean; reason?: string; enabledBy?: string; enabledAt?: string };
  systemWarmed: boolean;
  knownIssuesCount: number;
  servicesDisabled: number;
}

interface ServiceInfo {
  id: string;
  name: string;
  enabled: boolean;
  criticality: string;
  disabledReason?: string;
  disabledAt?: string;
  disabledBy?: string;
}

interface KnownIssue {
  id: string;
  title: string;
  description: string;
  severity: string;
  affectedFeatures?: string[];
  workaround?: string;
  createdAt: string;
}

function OperationsCenterContent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [readOnlyReason, setReadOnlyReason] = useState("");
  const [disableServiceReason, setDisableServiceReason] = useState("");
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [newIssue, setNewIssue] = useState({
    title: "",
    severity: "low",
    workaround: "",
  });

  const {
    data: status,
    isLoading: statusLoading,
    isError: statusError,
  } = useQuery<OperationsStatus>({
    queryKey: ["/api/platform/operations/status"],
  });

  const {
    data: services,
    isLoading: servicesLoading,
    isError: servicesError,
  } = useQuery<ServiceInfo[]>({
    queryKey: ["/api/platform/operations/services"],
  });

  const {
    data: knownIssues,
    isLoading: issuesLoading,
    isError: issuesError,
  } = useQuery<KnownIssue[]>({
    queryKey: ["/api/platform/operations/known-issues"],
  });

  const enableReadOnlyMutation = useMutation({
    mutationFn: async (reason: string) => {
      return apiRequest("POST", "/api/platform/operations/read-only/enable", { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/status"] });
      toast({
        title: "Read-only mode enabled",
        description: "All write operations are now blocked",
      });
      setReadOnlyReason("");
    },
    onError: () => {
      toast({ title: "Failed to enable read-only mode", variant: "destructive" });
    },
  });

  const disableReadOnlyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/platform/operations/read-only/disable");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/status"] });
      toast({ title: "Read-only mode disabled", description: "Write operations are now allowed" });
    },
    onError: () => {
      toast({ title: "Failed to disable read-only mode", variant: "destructive" });
    },
  });

  const disableServiceMutation = useMutation({
    mutationFn: async ({ serviceId, reason }: { serviceId: string; reason: string }) => {
      return apiRequest("POST", `/api/platform/operations/services/${serviceId}/disable`, {
        reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/status"] });
      toast({ title: "Service disabled" });
      setSelectedService(null);
      setDisableServiceReason("");
    },
    onError: () => {
      toast({ title: "Failed to disable service", variant: "destructive" });
    },
  });

  const enableServiceMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      return apiRequest("POST", `/api/platform/operations/services/${serviceId}/enable`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/status"] });
      toast({ title: "Service enabled" });
    },
    onError: () => {
      toast({ title: "Failed to enable service", variant: "destructive" });
    },
  });

  const addKnownIssueMutation = useMutation({
    mutationFn: async (issue: typeof newIssue) => {
      return apiRequest("POST", "/api/platform/operations/known-issues", issue);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/known-issues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/status"] });
      toast({ title: "Known issue added" });
      setNewIssue({ title: "", severity: "low", workaround: "" });
    },
    onError: () => {
      toast({ title: "Failed to add known issue", variant: "destructive" });
    },
  });

  const resolveIssueMutation = useMutation({
    mutationFn: async (issueId: string) => {
      return apiRequest("POST", `/api/platform/operations/known-issues/${issueId}/resolve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/known-issues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/operations/status"] });
      toast({ title: "Issue resolved" });
    },
    onError: () => {
      toast({ title: "Failed to resolve issue", variant: "destructive" });
    },
  });

  const getServiceIcon = (id: string) => {
    const icons: Record<string, typeof Server> = {
      auth: Lock,
      database: Database,
      audit: FileText,
      notifications: Bell,
      webhooks: Zap,
      ai: BarChart3,
      pdf_export: FileText,
      analytics: TrendingUp,
      recommendations: Search,
      search_suggestions: Search,
      activity_feed: Activity,
      benchmarking: BarChart3,
    };
    return icons[id] || Server;
  };

  const getCriticalityColor = (criticality: string) => {
    switch (criticality) {
      case "essential":
        return "destructive";
      case "important":
        return "default";
      case "nice-to-have":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive";
      case "high":
        return "default";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "outline";
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-end gap-4 flex-wrap">
        {" "}
        <Badge
          variant={status?.readOnlyMode.enabled ? "destructive" : "default"}
          data-testid="badge-system-mode"
        >
          {" "}
          {status?.readOnlyMode.enabled ? "Read-Only Mode" : "Normal Operation"}
        </Badge>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <Card data-testid="card-read-only-status">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Read-Only Mode</CardTitle>{" "}
            {status?.readOnlyMode.enabled ? (
              <Lock className="h-4 w-4 text-destructive" />
            ) : (
              <Unlock className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {statusLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-read-only-status">
                {" "}
                {status?.readOnlyMode.enabled ? "Enabled" : "Disabled"}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-system-warmed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">System Warm-up</CardTitle>{" "}
            <Activity className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {statusLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-system-warmed">
                {" "}
                {status?.systemWarmed ? "Complete" : "Pending"}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-services-disabled">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Services Disabled</CardTitle>{" "}
            <Power className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {statusLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-services-disabled">
                {" "}
                {status?.servicesDisabled || 0}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-known-issues">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Known Issues</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {statusLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-known-issues-count">
                {" "}
                {status?.knownIssuesCount || 0}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid gap-6 lg:grid-cols-2">
        {" "}
        <Card data-testid="card-read-only-controls">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5" /> Read-Only Mode Control
            </CardTitle>{" "}
            <CardDescription>Emergency control to block all write</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {status?.readOnlyMode.enabled ? (
              <div className="space-y-4">
                {" "}
                <div className="p-4 bg-destructive/10 rounded-md space-y-2">
                  {" "}
                  <p className="font-medium text-destructive">Read-Only Mode is Active</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Reason: {status.readOnlyMode.reason || "No reason provided"}
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Enabled by: {status.readOnlyMode.enabledBy} at {status.readOnlyMode.enabledAt}
                  </p>{" "}
                </div>{" "}
                <Button
                  variant="outline"
                  onClick={() => disableReadOnlyMutation.mutate()}
                  disabled={disableReadOnlyMutation.isPending}
                  data-testid="button-disable-read-only"
                >
                  {" "}
                  <Unlock className="h-4 w-4 mr-2" /> Disable Read-Only Mode
                </Button>{" "}
              </div>
            ) : (
              <div className="space-y-4">
                {" "}
                <div>
                  {" "}
                  <Label htmlFor="read-only-reason">Reason for enabling</Label>{" "}
                  <Input
                    id="read-only-reason"
                    placeholder="e.g., Database maintenance, Emergency response"
                    value={readOnlyReason}
                    onChange={(e) => setReadOnlyReason(e.target.value)}
                    data-testid="input-read-only-reason"
                  />{" "}
                </div>{" "}
                <Button
                  variant="destructive"
                  onClick={() => enableReadOnlyMutation.mutate(readOnlyReason)}
                  disabled={enableReadOnlyMutation.isPending || !readOnlyReason}
                  data-testid="button-enable-read-only"
                >
                  {" "}
                  <Lock className="h-4 w-4 mr-2" /> Enable Read-Only Mode
                </Button>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-add-known-issue">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5" /> Add Known Issue
            </CardTitle>{" "}
            <CardDescription>Document a known issue to inform</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div>
              {" "}
              <Label htmlFor="issue-title">Title</Label>{" "}
              <Input
                id="issue-title"
                placeholder="Brief issue title"
                value={newIssue.title}
                onChange={(e) => setNewIssue({ ...newIssue, title: e.target.value })}
                data-testid="input-issue-title"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="issue-description">Description</Label>{" "}
              <Textarea
                id="issue-description"
                placeholder="Detailed description of the issue"
                value={newIssue.description}
                onChange={(e) => setNewIssue({ ...newIssue, description: e.target.value })}
                data-testid="input-issue-description"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="issue-severity">Severity</Label>{" "}
              <select
                id="issue-severity"
                className="w-full h-9 px-3 rounded-md border bg-background text-sm"
                value={newIssue.severity}
                onChange={(e) => setNewIssue({ ...newIssue, severity: e.target.value })}
                data-testid="select-issue-severity"
              >
                {" "}
                <option value="low">Low</option> <option value="medium">Medium</option>{" "}
                <option value="high">High</option> <option value="critical">Critical</option>{" "}
              </select>{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="issue-workaround">Workaround (optional)</Label>{" "}
              <Input
                id="issue-workaround"
                placeholder="Temporary workaround for users"
                value={newIssue.workaround}
                onChange={(e) => setNewIssue({ ...newIssue, workaround: e.target.value })}
                data-testid="input-issue-workaround"
              />{" "}
            </div>{" "}
            <Button
              onClick={() => addKnownIssueMutation.mutate(newIssue)}
              disabled={addKnownIssueMutation.isPending || !newIssue.title || !newIssue.description}
              data-testid="button-add-issue"
            >
              {" "}
              Add Known Issue
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-service-kill-switches">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Power className="h-5 w-5" /> Service Kill Switches
          </CardTitle>{" "}
          <CardDescription>Toggle individual services on/off</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {servicesLoading ? (
            <div className="space-y-2">
              {" "}
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={`skeleton-${i}`} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {services?.map((service) => {
                const Icon = getServiceIcon(service.id);
                return (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-4 border rounded-md"
                    data-testid={`service-${service.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Icon className="h-5 w-5 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{service.name}</p>{" "}
                        <Badge
                          variant={getCriticalityColor(service.criticality)}
                          className="text-xs"
                        >
                          {" "}
                          {service.criticality}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {service.enabled ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={service.criticality === "essential"}
                          onClick={() => {
                            if (disableServiceReason && selectedService === service.id) {
                              disableServiceMutation.mutate({
                                serviceId: service.id,
                                reason: disableServiceReason,
                              });
                            } else {
                              setSelectedService(service.id);
                            }
                          }}
                          data-testid={`button-disable-${service.id}`}
                        >
                          {" "}
                          <Power className="h-4 w-4" />{" "}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => enableServiceMutation.mutate(service.id)}
                          data-testid={`button-enable-${service.id}`}
                        >
                          {" "}
                          <Power className="h-4 w-4" />{" "}
                        </Button>
                      )}
                    </div>{" "}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {knownIssues && knownIssues.length > 0 && (
        <Card data-testid="card-active-known-issues">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <MessageSquare className="h-5 w-5" /> Active Known Issues
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-4">
              {" "}
              {knownIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="flex items-start justify-between p-4 border rounded-md"
                  data-testid={`issue-${issue.id}`}
                >
                  {" "}
                  <div className="space-y-1">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <p className="font-medium">{issue.title}</p>{" "}
                      <Badge variant={getSeverityColor(issue.severity)}>
                        {issue.severity}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">{issue.description}</p>{" "}
                    {issue.workaround && (
                      <p className="text-sm text-green-600">Workaround: {issue.workaround}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {" "}
                      <Clock className="inline h-3 w-3 mr-1" />{" "}
                      {new Date(issue.createdAt).toLocaleString()}
                    </p>{" "}
                  </div>{" "}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => resolveIssueMutation.mutate(issue.id)}
                    data-testid={`button-resolve-${issue.id}`}
                  >
                    {" "}
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Resolve
                  </Button>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}

export default function PlatformOperations() {
  return (
    <div className="space-y-6" data-testid="platform-operations">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Platform Operations Center
          </h1>{" "}
          <p className="text-muted-foreground">Go-live safety controls and system status</p>{" "}
        </div>{" "}
      </div>{" "}
      <OperationsCenterContent />{" "}
    </div>
  );
}
