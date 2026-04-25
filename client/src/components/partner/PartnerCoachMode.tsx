import { useState, useEffect, useMemo, useRef } from "react";
import { useSearch } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Eye,
  Play,
  Square,
  Clock,
  Building2,
  Shield,
  FileText,
  Users,
  AlertCircle,
  CheckCircle2,
  Activity,
  Calendar,
  Lock,
  History,
  AlertTriangle,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, formatDistanceToNow } from "date-fns";

interface Client {
  id: string;
  clientCompanyName: string;
  clientIndustry: string;
  selectedTier: string;
  status: string;
  primaryContactName: string;
  primaryContactEmail: string;
}

interface CoachSession {
  id: string;
  partnerId: string;
  orgProfileId: string;
  startedAt: string;
  endedAt: string | null;
  sessionType: "shadow" | "support";
  notes: string | null;
  clientName?: string;
  clientIndustry?: string;
}

interface DashboardData {
  client: {
    id: string;
    companyName: string;
    industry: string;
    tier: string;
    status: string;
    primaryContact: {
      name: string;
      email: string;
      title: string | null;
    };
  };
  complianceMetrics: {
    overallScore: number;
    policiesCompleted: number;
    totalPolicies: number;
    dsarsThisMonth: number;
    pendingTasks: number;
    upcomingDeadlines: number;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    item: string;
    timestamp: string;
  }>;
  targetRegulations: string[];
  readOnly: boolean;
  sessionId: string;
}

function SessionTimer({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    const updateElapsed = () => {
      const start = new Date(startedAt);
      const now = new Date();
      const diff = now.getTime() - start.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setElapsed(
        `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
      );
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <div className="flex items-center gap-2 text-lg font-mono" data-testid="text-session-timer">
      <Clock className="h-5 w-5 text-primary" />
      {elapsed}
    </div>
  );
}

// Read-only detail panel showing the key fields of a focused record fetched
// from /api/partner/coach/record/:type/:id. Each supported record type renders
// its own compact label/value list — partners can read what the conversation
// is referring to without leaving Coach Mode.
function FocusRecordDetailPanel({
  type,
  record,
}: {
  type: string;
  record: Record<string, unknown>;
}) {
  const fmtDate = (v: unknown): string => {
    if (!v) return "—";
    try {
      const d = new Date(v as string);
      if (Number.isNaN(d.getTime())) return "—";
      return format(d, "MMM d, yyyy");
    } catch {
      return "—";
    }
  };
  const txt = (v: unknown): string => {
    if (v === null || v === undefined || v === "") return "—";
    return String(v);
  };

  type Field = { label: string; value: React.ReactNode; testId: string };
  let title = "Record";
  let icon = <FileText className="h-4 w-4 text-primary" />;
  let fields: Field[] = [];

  if (type === "policy") {
    title = txt(record.title);
    icon = <FileText className="h-4 w-4 text-primary" />;
    fields = [
      { label: "Type", value: txt(record.type), testId: "field-policy-type" },
      {
        label: "Status",
        value: <Badge variant="outline">{txt(record.status)}</Badge>,
        testId: "field-policy-status",
      },
      { label: "Version", value: txt(record.version), testId: "field-policy-version" },
      { label: "Category", value: txt(record.category), testId: "field-policy-category" },
      { label: "Owner", value: txt(record.owner), testId: "field-policy-owner" },
      { label: "Last updated", value: fmtDate(record.updatedAt), testId: "field-policy-updated" },
      {
        label: "Next review",
        value: fmtDate(record.nextReviewDate),
        testId: "field-policy-next-review",
      },
    ];
  } else if (type === "dsar") {
    title = `DSAR · ${txt(record.ticketNumber)}`;
    icon = <Users className="h-4 w-4 text-primary" />;
    fields = [
      { label: "Type", value: txt(record.type), testId: "field-dsar-type" },
      {
        label: "Status",
        value: <Badge variant="outline">{txt(record.status)}</Badge>,
        testId: "field-dsar-status",
      },
      { label: "Requester", value: txt(record.requesterEmail), testId: "field-dsar-requester" },
      { label: "Deadline", value: fmtDate(record.deadlineDate), testId: "field-dsar-deadline" },
      { label: "SLA", value: txt(record.slaStatus), testId: "field-dsar-sla" },
      { label: "Opened", value: fmtDate(record.createdAt), testId: "field-dsar-created" },
    ];
  } else if (type === "vendor") {
    title = txt(record.name);
    icon = <Building2 className="h-4 w-4 text-primary" />;
    fields = [
      { label: "Type", value: txt(record.vendorType), testId: "field-vendor-type" },
      { label: "Category", value: txt(record.category), testId: "field-vendor-category" },
      {
        label: "Risk",
        value: <Badge variant="outline">{txt(record.riskLevel)}</Badge>,
        testId: "field-vendor-risk",
      },
      { label: "Status", value: txt(record.status), testId: "field-vendor-status" },
      { label: "HQ country", value: txt(record.headquartersCountry), testId: "field-vendor-hq" },
      {
        label: "Next review",
        value: fmtDate(record.nextReviewDate),
        testId: "field-vendor-next-review",
      },
      { label: "Contact", value: txt(record.contactEmail), testId: "field-vendor-contact" },
    ];
  } else if (type === "incident") {
    title = txt(record.title);
    icon = <AlertCircle className="h-4 w-4 text-primary" />;
    fields = [
      {
        label: "Severity",
        value: <Badge variant="outline">{txt(record.severity)}</Badge>,
        testId: "field-incident-severity",
      },
      { label: "Status", value: txt(record.status), testId: "field-incident-status" },
      { label: "Opened", value: fmtDate(record.createdAt), testId: "field-incident-created" },
      { label: "Resolved", value: fmtDate(record.resolvedAt), testId: "field-incident-resolved" },
    ];
  } else if (type === "control") {
    title = `${txt(record.targetFramework)} · ${txt(record.targetControlId)}`;
    icon = <Shield className="h-4 w-4 text-primary" />;
    fields = [
      {
        label: "Source control",
        value: txt(record.sourceControlName),
        testId: "field-control-source",
      },
      {
        label: "Target control",
        value: txt(record.targetControlName),
        testId: "field-control-target",
      },
      { label: "Coverage", value: txt(record.coverageLevel), testId: "field-control-coverage" },
      {
        label: "Confidence",
        value: `${txt(record.confidenceScore)}%`,
        testId: "field-control-confidence",
      },
      {
        label: "Status",
        value: <Badge variant="outline">{txt(record.status)}</Badge>,
        testId: "field-control-status",
      },
      { label: "Last updated", value: fmtDate(record.updatedAt), testId: "field-control-updated" },
    ];
  }

  const description =
    typeof record.description === "string" && record.description.trim().length > 0
      ? record.description
      : null;

  return (
    <div
      className="rounded-md border bg-background p-3 space-y-2"
      data-testid="coach-focus-record-panel"
    >
      <div className="flex items-center gap-2">
        {icon}
        <p className="text-sm font-semibold truncate" data-testid="text-coach-focus-record-title">
          {title}
        </p>
      </div>
      {description && (
        <p
          className="text-xs text-muted-foreground line-clamp-3"
          data-testid="text-coach-focus-record-description"
        >
          {description}
        </p>
      )}
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-1">
        {fields.map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{f.label}</dt>
            <dd className="text-xs font-medium truncate" data-testid={f.testId}>
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Map a referenced record type (from the command palette) to the data-testid
// of the dashboard card that's the most relevant "module" surface for it
// inside coach mode. Coach mode is a fixed dashboard (no per-record drilldowns
// yet), so the closest we can do is land the partner on the right card and
// flag it visually.
const recordTypeFocusTarget: Record<string, { testId: string; label: string }> = {
  policy: { testId: "card-metric-policies", label: "Policies module" },
  dsar: { testId: "card-metric-dsars", label: "DSARs module" },
  vendor: { testId: "card-client-info", label: "Client / Vendor profile" },
  incident: { testId: "card-metric-tasks", label: "Pending tasks & incidents" },
  control: { testId: "card-metric-score", label: "Compliance score & controls" },
};

export function PartnerCoachMode() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const search = useSearch();
  const focus = useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      coachClientId: params.get("coachClientId") ?? undefined,
      recordType: params.get("focusRecordType") ?? undefined,
      recordId: params.get("focusRecordId") ?? undefined,
    };
  }, [search]);
  const focusTarget = focus.recordType ? recordTypeFocusTarget[focus.recordType] : undefined;
  const focusedCardRef = useRef<HTMLDivElement | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [sessionType, setSessionType] = useState<"shadow" | "support">("shadow");
  const [endSessionNotes, setEndSessionNotes] = useState("");
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [showHistoryTab, setShowHistoryTab] = useState(false);

  const { data: clientsData, isLoading: clientsLoading } = useQuery<{ clients: Client[] }>({
    queryKey: ["/api/partner/coach/clients"],
  });

  const { data: activeSessionData, isLoading: activeSessionLoading } = useQuery<{
    activeSession: CoachSession | null;
  }>({
    queryKey: ["/api/partner/coach/active-session"],
    refetchInterval: 30000,
  });

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery<{
    sessions: CoachSession[];
    total: number;
  }>({
    queryKey: ["/api/partner/coach/sessions"],
  });

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<DashboardData>({
    queryKey: [
      "/api/partner/coach/client",
      activeSessionData?.activeSession?.orgProfileId,
      "dashboard",
    ],
    enabled: !!activeSessionData?.activeSession,
  });

  // Fetch the focused record whenever the partner arrived via a command-palette
  // deep link with focusRecordType + focusRecordId in the URL. The endpoint is
  // scoped to the partner's active coaching session on the server side, so we
  // do not require the URL's optional coachClientId hint to enable the query.
  const focusRecordEnabled =
    !!activeSessionData?.activeSession && !!focus.recordType && !!focus.recordId;
  const focusClientMismatch =
    !!focus.coachClientId &&
    !!activeSessionData?.activeSession &&
    activeSessionData.activeSession.orgProfileId !== focus.coachClientId;
  const {
    data: focusRecordData,
    isLoading: focusRecordLoading,
    error: focusRecordError,
  } = useQuery<{ type: string; record: Record<string, unknown> }>({
    // Scope cache by active session orgProfileId so a session switch can never
    // surface stale cross-session record data under the same type/id key.
    queryKey: [
      "/api/partner/coach/record",
      activeSessionData?.activeSession?.orgProfileId,
      focus.recordType,
      focus.recordId,
    ],
    enabled: focusRecordEnabled,
    retry: false,
  });

  const startSessionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/partner/coach/start-session", {
        orgProfileId: selectedClientId,
        sessionType,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/coach/active-session"] });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/coach/sessions"] });
      toast({
        title: "Session Started",
        description: "You are now shadowing the client dashboard.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Start Session",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    },
  });

  const endSessionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/partner/coach/end-session", {
        sessionId: activeSessionData?.activeSession?.id,
        notes: endSessionNotes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/coach/active-session"] });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/coach/sessions"] });
      setEndSessionNotes("");
      setShowEndDialog(false);
      toast({
        title: "Session Ended",
        description: "Your coaching session has been logged.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to End Session",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    },
  });

  const clients = clientsData?.clients || [];
  const activeSession = activeSessionData?.activeSession;
  const sessions = sessionsData?.sessions || [];

  // When the partner arrives from the Partner Clients sheet with a target
  // client and no active session, pre-select that client in the picker.
  useEffect(() => {
    if (!focus.coachClientId) return;
    if (activeSession) return;
    if (selectedClientId) return;
    const match = clients.find((c) => c.id === focus.coachClientId);
    if (match) setSelectedClientId(match.id);
  }, [focus.coachClientId, activeSession, selectedClientId, clients]);

  // When the dashboard renders for the focused record type, scroll the
  // matching module card into view and pulse it briefly so the partner sees
  // exactly which surface the palette pointed them at.
  useEffect(() => {
    if (!focusTarget) return;
    if (!activeSession) return;
    if (!dashboardData) return;
    const handle = window.setTimeout(() => {
      const node = focusedCardRef.current;
      if (!node) return;
      node.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    return () => window.clearTimeout(handle);
  }, [focusTarget, activeSession, dashboardData]);

  if (clientsLoading || activeSessionLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" data-testid="text-coach-mode-title">
            Partner Coach Mode
          </h2>
          <p className="text-muted-foreground">
            Shadow client dashboards for support and training purposes
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={showHistoryTab ? "default" : "outline"}
            onClick={() => setShowHistoryTab(!showHistoryTab)}
            data-testid="button-toggle-history"
          >
            <History className="h-4 w-4 mr-2" />
            Session History
          </Button>
        </div>
      </div>

      {activeSession ? (
        <Card className="border-primary" data-testid="card-active-session">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Eye className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Active Session
                  <Badge
                    className="bg-green-500/20 text-green-600"
                    data-testid="badge-session-type"
                  >
                    {activeSession.sessionType === "shadow" ? "Shadowing" : "Support"}
                  </Badge>
                </CardTitle>
                <CardDescription data-testid="text-client-name">
                  {(activeSession as any).clientName || "Client"}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <SessionTimer startedAt={activeSession.startedAt} />
              <Button
                variant="destructive"
                onClick={() => setShowEndDialog(true)}
                data-testid="button-end-session"
              >
                <Square className="h-4 w-4 mr-2" />
                End Session
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-4 p-3 bg-amber-500/10 rounded-lg">
              <Lock className="h-4 w-4 text-amber-600" />
              <span className="text-sm text-amber-600 font-medium">
                Read-only access - All actions are logged for audit purposes
              </span>
            </div>

            {dashboardLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            ) : dashboardData ? (
              <div className="space-y-6">
                {focusTarget && focus.recordId && (
                  <div
                    className="space-y-3 p-3 rounded-lg border border-primary/30 bg-primary/5"
                    data-testid="banner-coach-focus"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <Eye className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-primary">
                          Referenced from Command Palette
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Highlighting the {focusTarget.label} for this client. Record id:{" "}
                          <span
                            className="font-mono break-all"
                            data-testid="text-coach-focus-record-id"
                          >
                            {focus.recordId}
                          </span>
                        </p>
                      </div>
                    </div>

                    {focusClientMismatch && (
                      <div
                        className="flex items-start gap-2 p-2 rounded-md border border-amber-500/30 bg-amber-500/5 text-xs"
                        data-testid="coach-focus-client-mismatch"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                        <span className="text-amber-700 dark:text-amber-400">
                          Heads up: this deep link references a different client than your current
                          coaching session. Showing the record from your active session.
                        </span>
                      </div>
                    )}

                    {focusRecordLoading ? (
                      <div className="space-y-2 pt-1" data-testid="coach-focus-record-loading">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    ) : focusRecordError ? (
                      <div
                        className="flex items-start gap-2 p-2 rounded-md border border-amber-500/30 bg-amber-500/5 text-xs"
                        data-testid="coach-focus-record-error"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                        <span className="text-amber-700 dark:text-amber-400">
                          {(focusRecordError as Error)?.message?.includes("404") ||
                          (focusRecordError as Error)?.message?.toLowerCase().includes("not found")
                            ? "Record not found in this client's workspace — it may have been deleted, or the client hasn't been provisioned yet."
                            : (focusRecordError as Error)?.message?.includes("403")
                              ? "Access denied for this record."
                              : "Could not load record details."}
                        </span>
                      </div>
                    ) : focusRecordData ? (
                      <FocusRecordDetailPanel
                        type={focusRecordData.type}
                        record={focusRecordData.record}
                      />
                    ) : null}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card
                    data-testid="card-metric-score"
                    ref={focusTarget?.testId === "card-metric-score" ? focusedCardRef : undefined}
                    className={cn(
                      focusTarget?.testId === "card-metric-score" &&
                        "ring-2 ring-primary/60 shadow-[0_0_25px_rgba(255,215,0,0.25)] transition-shadow",
                    )}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Compliance Score</p>
                          <p className="text-2xl font-bold text-primary">
                            {dashboardData.complianceMetrics.overallScore}%
                          </p>
                        </div>
                        <Shield className="h-8 w-8 text-primary/30" />
                      </div>
                      <Progress
                        value={dashboardData.complianceMetrics.overallScore}
                        className="mt-2"
                      />
                    </CardContent>
                  </Card>

                  <Card
                    data-testid="card-metric-policies"
                    ref={
                      focusTarget?.testId === "card-metric-policies" ? focusedCardRef : undefined
                    }
                    className={cn(
                      focusTarget?.testId === "card-metric-policies" &&
                        "ring-2 ring-primary/60 shadow-[0_0_25px_rgba(255,215,0,0.25)] transition-shadow",
                    )}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Policies</p>
                          <p className="text-2xl font-bold">
                            {dashboardData.complianceMetrics.policiesCompleted}/
                            {dashboardData.complianceMetrics.totalPolicies}
                          </p>
                        </div>
                        <FileText className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    data-testid="card-metric-dsars"
                    ref={focusTarget?.testId === "card-metric-dsars" ? focusedCardRef : undefined}
                    className={cn(
                      focusTarget?.testId === "card-metric-dsars" &&
                        "ring-2 ring-primary/60 shadow-[0_0_25px_rgba(255,215,0,0.25)] transition-shadow",
                    )}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">DSARs This Month</p>
                          <p className="text-2xl font-bold">
                            {dashboardData.complianceMetrics.dsarsThisMonth}
                          </p>
                        </div>
                        <Users className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    data-testid="card-metric-tasks"
                    ref={focusTarget?.testId === "card-metric-tasks" ? focusedCardRef : undefined}
                    className={cn(
                      focusTarget?.testId === "card-metric-tasks" &&
                        "ring-2 ring-primary/60 shadow-[0_0_25px_rgba(255,215,0,0.25)] transition-shadow",
                    )}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Pending Tasks</p>
                          <p className="text-2xl font-bold">
                            {dashboardData.complianceMetrics.pendingTasks}
                          </p>
                        </div>
                        <AlertCircle className="h-8 w-8 text-amber-500/30" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card
                    data-testid="card-client-info"
                    ref={focusTarget?.testId === "card-client-info" ? focusedCardRef : undefined}
                    className={cn(
                      focusTarget?.testId === "card-client-info" &&
                        "ring-2 ring-primary/60 shadow-[0_0_25px_rgba(255,215,0,0.25)] transition-shadow",
                    )}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        Client Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Company</span>
                        <span className="font-medium">{dashboardData.client.companyName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Industry</span>
                        <span className="font-medium">{dashboardData.client.industry}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tier</span>
                        <Badge>{dashboardData.client.tier}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Primary Contact</span>
                        <span className="font-medium">
                          {dashboardData.client.primaryContact.name}
                        </span>
                      </div>
                      {dashboardData.targetRegulations.length > 0 && (
                        <div className="pt-2">
                          <p className="text-sm text-muted-foreground mb-2">Target Regulations</p>
                          <div className="flex flex-wrap gap-1">
                            {dashboardData.targetRegulations.map((reg, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {reg}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card data-testid="card-recent-activity">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        Recent Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {dashboardData.recentActivity.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex items-start gap-3 p-2 rounded-lg bg-muted/50"
                          >
                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{activity.action}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {activity.item}
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatDistanceToNow(new Date(activity.timestamp), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <Card data-testid="card-start-session">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Start Coach Session
            </CardTitle>
            <CardDescription>
              Select a client to shadow their Mission Control dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {clients.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active clients available to shadow.</p>
                <p className="text-sm">Clients must have an "active" status to be shadowed.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Select Client</label>
                    <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                      <SelectTrigger data-testid="select-client">
                        <SelectValue placeholder="Choose a client..." />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4" />
                              <span>{client.clientCompanyName}</span>
                              <Badge variant="outline" className="ml-2 text-xs">
                                {client.selectedTier}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Session Type</label>
                    <Select
                      value={sessionType}
                      onValueChange={(v) => setSessionType(v as "shadow" | "support")}
                    >
                      <SelectTrigger data-testid="select-session-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="shadow">
                          <div className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            <span>Shadow (Observation)</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="support">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>Support (Active Assistance)</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  className="w-full"
                  disabled={!selectedClientId || startSessionMutation.isPending}
                  onClick={() => startSessionMutation.mutate()}
                  data-testid="button-start-session"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {startSessionMutation.isPending ? "Starting..." : "Start Shadow Session"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {showHistoryTab && (
        <Card data-testid="card-session-history">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Session History
            </CardTitle>
            <CardDescription>View your past coaching sessions and notes</CardDescription>
          </CardHeader>
          <CardContent>
            {sessionsLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : sessions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No session history yet.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((session) => {
                    const startTime = new Date(session.startedAt);
                    const endTime = session.endedAt ? new Date(session.endedAt) : null;
                    const duration = endTime
                      ? Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60))
                      : null;

                    return (
                      <TableRow key={session.id} data-testid={`row-session-${session.id}`}>
                        <TableCell className="font-medium">{session.clientName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {session.sessionType}
                          </Badge>
                        </TableCell>
                        <TableCell>{format(startTime, "MMM d, yyyy h:mm a")}</TableCell>
                        <TableCell>
                          {duration !== null ? (
                            `${duration} min`
                          ) : (
                            <Badge className="bg-green-500/20 text-green-600">Active</Badge>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{session.notes || "-"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      <AlertDialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End Coaching Session</AlertDialogTitle>
            <AlertDialogDescription>
              Please provide notes about this session. Notes are required for audit purposes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Describe what was covered in this session, any issues addressed, or follow-up items..."
              value={endSessionNotes}
              onChange={(e) => setEndSessionNotes(e.target.value)}
              className="min-h-[120px]"
              data-testid="input-session-notes"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-end">Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={!endSessionNotes.trim() || endSessionMutation.isPending}
              onClick={() => endSessionMutation.mutate()}
              data-testid="button-confirm-end"
            >
              {endSessionMutation.isPending ? "Ending..." : "End Session"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
