import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Incident, InsertIncident, BreachIncident } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  AlertTriangle,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle,
  Target,
  Activity,
  Users,
  FileWarning,
  TrendingUp,
  Timer,
  Eye,
  MessageSquare,
  FileText,
  Search,
  ChevronRight,
  Globe,
  Zap,
} from "lucide-react";
import { format, formatDistanceToNow, addHours } from "date-fns";
import { Link } from "wouter";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import {
  type SeverityLevel,
  type IncidentStatus,
  getSeverityBadgeVariant,
  getIncidentBadgeVariant,
  getSeverityLabel,
  getIncidentLabel,
} from "@shared/status-enums";

function getSeverityBadge(severity: string) {
  const variant = getSeverityBadgeVariant(severity as SeverityLevel);
  const label = getSeverityLabel(severity as SeverityLevel);
  return <Badge variant={variant}>{label}</Badge>;
}

function getStatusBadge(status: string) {
  const variant = getIncidentBadgeVariant(status as IncidentStatus);
  const label = getIncidentLabel(status as IncidentStatus);
  return <Badge variant={variant}>{label}</Badge>;
}

function getSLAStatus(createdAt: Date | string | null) {
  if (!createdAt) return { label: "N/A", className: "text-muted-foreground" };
  const created = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  const deadline = addHours(created, 24);
  const now = new Date();
  const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursRemaining < 0) {
    return { label: "Breached", className: "text-red-600 dark:text-red-400" };
  } else if (hoursRemaining < 2) {
    return {
      label: `${Math.round(hoursRemaining * 60)}m left`,
      className: "text-red-600 dark:text-red-400",
    };
  } else if (hoursRemaining < 8) {
    return {
      label: `${Math.round(hoursRemaining)}h left`,
      className: "text-amber-600 dark:text-amber-400",
    };
  }
  return {
    label: `${Math.round(hoursRemaining)}h left`,
    className: "text-green-600 dark:text-green-400",
  };
}

function computeMetrics(incidents: Incident[]) {
  const openIncidents = incidents.filter(
    (i) => i.status !== "closed" && i.status !== "resolved",
  ).length;
  const criticalIncidents = incidents.filter((i) => i.severity === "critical").length;
  const pendingEscalations = incidents.filter(
    (i) => i.status === "escalated" || i.severity === "critical",
  ).length;

  const resolvedIncidents = incidents.filter((i) => i.resolvedAt);
  let avgResolutionHours = 0;
  if (resolvedIncidents.length > 0) {
    const totalHours = resolvedIncidents.reduce((acc, i) => {
      if (i.createdAt && i.resolvedAt) {
        const created = new Date(i.createdAt);
        const resolved = new Date(i.resolvedAt);
        return acc + (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
      }
      return acc;
    }, 0);
    avgResolutionHours = totalHours / resolvedIncidents.length;
  }

  return {
    openIncidents,
    avgResolutionTime: avgResolutionHours > 0 ? `${avgResolutionHours.toFixed(1)}h` : "N/A",
    slaCompliance:
      openIncidents > 0
        ? Math.round((1 - criticalIncidents / Math.max(openIncidents, 1)) * 100)
        : 100,
    criticalIncidents,
    pendingEscalations,
    mttr: avgResolutionHours > 0 ? `${(avgResolutionHours / 4).toFixed(1)}h` : "N/A",
  };
}

function computeSeverityDistribution(incidents: Incident[]) {
  return {
    critical: incidents.filter((i) => i.severity === "critical").length,
    high: incidents.filter((i) => i.severity === "high").length,
    medium: incidents.filter((i) => i.severity === "medium").length,
    low: incidents.filter((i) => i.severity === "low").length,
  };
}

function generateRecentActivity(incidents: Incident[]) {
  const sorted = [...incidents]
    .sort((a, b) => {
      const aDate = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const bDate = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return bDate - aDate;
    })
    .slice(0, 5);

  return sorted.map((incident, index) => {
    let action = "Incident updated";
    let type = "update";
    if (incident.status === "resolved" || incident.status === "closed") {
      action = "Incident resolved";
      type = "resolve";
    } else if (incident.status === "escalated") {
      action = "Incident escalated";
      type = "escalation";
    } else if (incident.status === "open") {
      action = "New incident reported";
      type = "create";
    }

    return {
      id: index + 1,
      action,
      incident: incident.id,
      time: incident.updatedAt
        ? formatDistanceToNow(new Date(incident.updatedAt), { addSuffix: true })
        : "Unknown",
      type,
    };
  });
}

// Derive notification deadline from breach deadlines JSONB or fall back to discoveryDate + regulation window
function getBreachDeadline(breach: BreachIncident): Date {
  const deadlines = (breach.deadlines || []) as {
    jurisdiction: string;
    authorityDeadline: string;
    status: string;
  }[];
  const pending = deadlines.filter((d) => d.authorityDeadline && d.status !== "completed");
  if (pending.length > 0) {
    const earliest = pending.reduce((a, b) =>
      new Date(a.authorityDeadline) < new Date(b.authorityDeadline) ? a : b,
    );
    return new Date(earliest.authorityDeadline);
  }
  // Fall back: HIPAA orgs get 60-day window; all others get 72-hour GDPR window
  const jurisdictions = (breach.jurisdictionsAffected || []) as string[];
  const hasHipaa = jurisdictions.some((j) => j.toUpperCase().includes("HIPAA"));
  const windowHours = hasHipaa ? 1440 : 72;
  return addHours(new Date(breach.discoveryDate), windowHours);
}

export default function IncidentCommand({ showHeader = true }: { showHeader?: boolean }) {
  const [activeTab, setActiveTab] = useState("command-center");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedPostMortem, setSelectedPostMortem] = useState<string | null>(null);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showPostMortemForm, setShowPostMortemForm] = useState(false);
  const { toast } = useToast();

  const {
    data: incidents = [],
    isLoading,
    isError,
  } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const {
    data: breachIncidentsRaw = [],
    isLoading: breachLoading,
    isError: breachError,
  } = useQuery<BreachIncident[]>({
    queryKey: ["/api/enterprise/breach-incidents"],
  });

  const createIncidentMutation = useMutation({
    mutationFn: async (data: Omit<InsertIncident, "id" | "createdAt" | "updatedAt">) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true, data };
    },
  });

  const updateIncidentMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<InsertIncident>) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true, id, data };
    },
  });

  const activeIncidents = incidents.filter((i) => i.status !== "closed" && i.status !== "resolved");
  const commandCenterMetrics = computeMetrics(incidents);
  const severityDistribution = computeSeverityDistribution(incidents);
  const recentActivity = generateRecentActivity(incidents);

  // Map real BreachIncident records to the shape the table expects
  const breachIncidents = breachIncidentsRaw.map((b) => ({
    id: b.incidentNumber,
    title: b.incidentTitle,
    severity: b.severity || "medium",
    status: b.status || "open",
    discoveredAt: new Date(b.discoveryDate),
    affectedRecords: b.dataSubjectsAffected || 0,
    jurisdictions: (b.jurisdictionsAffected || []) as string[],
    notificationDeadline: getBreachDeadline(b),
    authorityNotified: !!b.authorityNotifiedAt,
    individualsNotified: !!b.individualsNotifiedAt,
  }));

  const whistleblowerReports = [
    {
      id: "WB-2024-001",
      reportId: "ANO-X7K9M2",
      category: "Data Misuse",
      severity: "high",
      anonymous: true,
      status: "investigating",
      submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      assignee: "Ethics Committee",
    },
    {
      id: "WB-2024-002",
      reportId: "ANO-P3L8N5",
      category: "Policy Violation",
      severity: "medium",
      anonymous: true,
      status: "received",
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      assignee: "Unassigned",
    },
    {
      id: "WB-2024-003",
      reportId: "ANO-Q9R2T4",
      category: "Unauthorized Access",
      severity: "critical",
      anonymous: false,
      status: "escalated",
      submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      assignee: "Legal Team",
    },
    {
      id: "WB-2024-004",
      reportId: "ANO-W5V8J1",
      category: "Regulatory Concern",
      severity: "medium",
      anonymous: true,
      status: "resolved",
      submittedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      assignee: "Compliance Team",
    },
  ];

  const postMortems = [
    {
      id: "PM-2024-001",
      incidentId: "INC-2023-089",
      title: "Q4 Database Exposure Incident",
      severity: "critical",
      resolvedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      resolutionTime: "6h 23m",
      rootCause: "Misconfigured cloud storage permissions",
      lessonsLearned: [
        "Implement automated permission audits",
        "Add real-time monitoring for public bucket access",
        "Update change management procedures",
      ],
      actionItems: 5,
      completedActions: 4,
    },
    {
      id: "PM-2024-002",
      incidentId: "INC-2023-076",
      title: "Phishing Campaign Targeting Employees",
      severity: "high",
      resolvedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      resolutionTime: "12h 45m",
      rootCause: "Lack of email authentication protocols",
      lessonsLearned: [
        "Deploy DMARC, DKIM, and SPF records",
        "Enhanced phishing awareness training",
        "Implement suspicious email reporting button",
      ],
      actionItems: 4,
      completedActions: 4,
    },
    {
      id: "PM-2024-003",
      incidentId: "INC-2023-054",
      title: "Smart Contract Privacy Vulnerability",
      severity: "high",
      resolvedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      resolutionTime: "48h 12m",
      rootCause: "Insufficient input validation in contract logic",
      lessonsLearned: [
        "Mandatory security audits before deployment",
        "Implement formal verification process",
        "Create privacy-focused code review checklist",
      ],
      actionItems: 6,
      completedActions: 5,
    },
  ];

  const MetricSkeleton = () => (
    <Card>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        {" "}
        <Skeleton className="h-4 w-24" /> <Skeleton className="h-4 w-4" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <Skeleton className="h-8 w-16 mb-1" /> <Skeleton className="h-3 w-20" />{" "}
      </CardContent>{" "}
    </Card>
  );

  const TableSkeleton = () => (
    <div className="space-y-3">
      {" "}
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );

  return (
    <div className={showHeader ? "flex flex-col h-full" : "space-y-6"}>
      {" "}
      {showHeader && (
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          {" "}
          <PageBreadcrumb className="px-6 pt-4" />{" "}
          <div className="flex items-center justify-between gap-4 px-6 py-4">
            {" "}
            <div>
              {" "}
              <h1
                className="text-2xl font-semibold flex items-center gap-2"
                data-testid="text-page-title"
              >
                {" "}
                <Target className="h-6 w-6 text-primary" /> Incident Command
              </h1>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                Unified incident management, breach response,
              </p>{" "}
            </div>{" "}
            <div className="flex items-center gap-3">
              {" "}
              <Button
                variant="outline"
                size="sm"
                data-testid="button-export-report"
                onClick={() => {
                  const blob = new Blob(
                    [
                      JSON.stringify(
                        {
                          incidents,
                          metrics: commandCenterMetrics,
                          exportedAt: new Date().toISOString(),
                        },
                        null,
                        2,
                      ),
                    ],
                    { type: "application/json" },
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `incident_report_${new Date().toISOString().split("T")[0]}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> Export Report
              </Button>{" "}
              <Button
                data-testid="button-report-incident"
                disabled={createIncidentMutation.isPending}
                onClick={() => setShowCreateDialog(true)}
              >
                {" "}
                <AlertTriangle className="h-4 w-4 mr-2" /> Report Incident
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      )}
      <div className={showHeader ? "p-6 space-y-6 flex-1 overflow-auto" : "space-y-6"}>
        {" "}
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {" "}
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <MetricSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {" "}
            <Card data-testid="metric-open-incidents">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Open Incidents</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-amber-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{commandCenterMetrics.openIncidents}</div>{" "}
                <p className="text-xs text-muted-foreground">
                  {commandCenterMetrics.criticalIncidents} critical
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="metric-avg-resolution">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Avg Resolution</CardTitle>{" "}
                <Clock className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">
                  {commandCenterMetrics.avgResolutionTime}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Last 30 days</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="metric-sla-compliance">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>{" "}
                <CheckCircle className="h-4 w-4 text-green-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{commandCenterMetrics.slaCompliance}%</div>{" "}
                <Progress value={commandCenterMetrics.slaCompliance} className="h-1 mt-1" />{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="metric-mttr">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">MTTR</CardTitle>{" "}
                <Timer className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{commandCenterMetrics.mttr}</div>{" "}
                <p className="text-xs text-muted-foreground">Mean time to resolve</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="metric-escalations">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Escalations</CardTitle>{" "}
                <TrendingUp className="h-4 w-4 text-orange-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">
                  {commandCenterMetrics.pendingEscalations}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Pending review</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="metric-breaches">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Active Breaches</CardTitle>{" "}
                <Shield className="h-4 w-4 text-red-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {breachLoading ? (
                  <Skeleton className="h-8 w-8" />
                ) : (
                  <div className="text-2xl font-bold">
                    {
                      breachIncidents.filter(
                        (b) =>
                          b.status !== "contained" &&
                          b.status !== "resolved" &&
                          b.status !== "closed",
                      ).length
                    }
                  </div>
                )}
                <p className="text-xs text-muted-foreground">Requiring action</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <TabsList
            className="grid w-full max-w-3xl grid-cols-5"
            data-testid="incident-command-tabs"
          >
            {" "}
            <TabsTrigger value="command-center" data-testid="tab-command-center" className="gap-2">
              {" "}
              <Target className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Command Center</span>{" "}
            </TabsTrigger>{" "}
            <TabsTrigger
              value="active-incidents"
              data-testid="tab-active-incidents"
              className="gap-2"
            >
              {" "}
              <AlertTriangle className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Active Incidents</span>{" "}
            </TabsTrigger>{" "}
            <TabsTrigger
              value="breach-management"
              data-testid="tab-breach-management"
              className="gap-2"
            >
              {" "}
              <Shield className="h-4 w-4" /> <span className="hidden sm:inline">Breaches</span>{" "}
            </TabsTrigger>{" "}
            <TabsTrigger value="whistleblower" data-testid="tab-whistleblower" className="gap-2">
              {" "}
              <MessageSquare className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Whistleblower</span>{" "}
            </TabsTrigger>{" "}
            <TabsTrigger value="post-mortems" data-testid="tab-post-mortems" className="gap-2">
              {" "}
              <FileText className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Post-Mortems</span>{" "}
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="command-center" className="space-y-6">
            {" "}
            <div className="grid gap-6 lg:grid-cols-3">
              {" "}
              <Card data-testid="card-severity-distribution">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Activity className="h-4 w-4" /> Severity Distribution
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  {isLoading ? (
                    <div className="space-y-3">
                      {" "}
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-6 w-full" />
                      ))}
                    </div>
                  ) : (
                    Object.entries(severityDistribution).map(([severity, count]) => (
                      <div key={severity} className="flex items-center justify-between gap-4">
                        {" "}
                        <div className="flex items-center gap-2 flex-1">
                          {" "}
                          {getSeverityBadge(severity)}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Progress
                            value={incidents.length > 0 ? (count / incidents.length) * 100 : 0}
                            className="w-20 h-2"
                          />{" "}
                          <span className="text-sm font-medium w-6">{count}</span>{" "}
                        </div>{" "}
                      </div>
                    ))
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-escalation-status">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Zap className="h-4 w-4" /> Escalation Status
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between p-3 rounded-md bg-red-50 dark:bg-red-950/20">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <div className="h-2 w-2 rounded-full bg-red-500" />{" "}
                      <span className="text-sm">Executive Level</span>{" "}
                    </div>{" "}
                    <Badge variant="outline" className="text-red-600">
                      {" "}
                      {
                        incidents.filter(
                          (i) => i.severity === "critical" && i.status === "escalated",
                        ).length
                      }
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-3 rounded-md bg-orange-50 dark:bg-orange-950/20">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <div className="h-2 w-2 rounded-full bg-orange-500" />{" "}
                      <span className="text-sm">Management Level</span>{" "}
                    </div>{" "}
                    <Badge variant="outline" className="text-orange-600">
                      {" "}
                      {
                        incidents.filter((i) => i.severity === "high" && i.status === "escalated")
                          .length
                      }
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-3 rounded-md bg-amber-50 dark:bg-amber-950/20">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <div className="h-2 w-2 rounded-full bg-amber-500" />{" "}
                      <span className="text-sm">Team Lead Level</span>{" "}
                    </div>{" "}
                    <Badge variant="outline" className="text-amber-600">
                      {" "}
                      {incidents.filter((i) => i.status === "investigating").length}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-3 rounded-md bg-green-50 dark:bg-green-950/20">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <div className="h-2 w-2 rounded-full bg-green-500" />{" "}
                      <span className="text-sm">Initial Response</span>{" "}
                    </div>{" "}
                    <Badge variant="outline" className="text-green-600">
                      {" "}
                      {incidents.filter((i) => i.status === "open").length}
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-recent-activity">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Clock className="h-4 w-4" /> Recent Activity
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ScrollArea className="h-[220px]">
                    {" "}
                    {isLoading ? (
                      <div className="space-y-4">
                        {" "}
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Skeleton key={i} className="h-10 w-full" />
                        ))}
                      </div>
                    ) : recentActivity.length > 0 ? (
                      <div className="space-y-4">
                        {" "}
                        {recentActivity.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex items-start gap-3"
                            data-testid={`activity-${activity.id}`}
                          >
                            {" "}
                            <div
                              className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${
                                activity.type === "escalation"
                                  ? "bg-red-500"
                                  : activity.type === "resolve"
                                    ? "bg-green-500"
                                    : activity.type === "create"
                                      ? "bg-blue-500"
                                      : activity.type === "notification"
                                        ? "bg-purple-500"
                                        : "bg-gray-400"
                              }`}
                            />{" "}
                            <div className="flex-1 min-w-0">
                              {" "}
                              <p className="text-sm">{activity.action}</p>{" "}
                              <p className="text-xs text-muted-foreground flex items-center gap-2">
                                {" "}
                                <span className="font-mono">
                                  {activity.incident.slice(0, 8)}
                                </span>{" "}
                                <span>{activity.time}</span>{" "}
                              </p>{" "}
                            </div>{" "}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No recent activity
                      </p>
                    )}
                  </ScrollArea>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Card data-testid="card-critical-incidents">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <AlertCircle className="h-4 w-4 text-red-500" /> Critical Incidents Requiring
                  Attention
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {isLoading ? (
                  <TableSkeleton />
                ) : activeIncidents.filter(
                    (i) => i.severity === "critical" || i.severity === "high",
                  ).length > 0 ? (
                  <div className="space-y-3">
                    {" "}
                    {activeIncidents
                      .filter((i) => i.severity === "critical" || i.severity === "high")
                      .map((incident) => (
                        <div
                          key={incident.id}
                          className="flex items-center justify-between p-4 rounded-md border hover-elevate cursor-pointer"
                          data-testid={`critical-incident-${incident.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-4">
                            {" "}
                            {getSeverityBadge(incident.severity || "low")}
                            <div>
                              {" "}
                              <p className="font-medium">{incident.title}</p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {incident.id.slice(0, 8)} - {incident.affectedSystems || "Unknown"}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-4">
                            {" "}
                            <div className="text-right">
                              {" "}
                              <p
                                className={`text-sm font-medium ${getSLAStatus(incident.createdAt).className}`}
                              >
                                {" "}
                                {getSLAStatus(incident.createdAt).label}
                              </p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {incident.reportedBy || "Unassigned"}
                              </p>{" "}
                            </div>{" "}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                          </div>{" "}
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No critical incidents
                  </p>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="active-incidents" className="space-y-6">
            {" "}
            <Card data-testid="card-active-incidents-table">
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle>Active Incidents</CardTitle>{" "}
                    <CardDescription>All open and in-progress incidents</CardDescription>{" "}
                  </div>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    data-testid="button-filter-incidents"
                    onClick={() => setShowFilterPanel(!showFilterPanel)}
                  >
                    {" "}
                    <Search className="h-4 w-4 mr-2" />{" "}
                    {showFilterPanel ? "Hide Filters" : "Filter"}
                  </Button>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {isLoading ? (
                  <TableSkeleton />
                ) : activeIncidents.length > 0 ? (
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>ID</TableHead> <TableHead>Title</TableHead>{" "}
                        <TableHead>Severity</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>Assignee</TableHead> <TableHead>SLA</TableHead>{" "}
                        <TableHead>Created</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {activeIncidents.map((incident) => (
                        <TableRow
                          key={incident.id}
                          className="cursor-pointer"
                          data-testid={`row-incident-${incident.id}`}
                        >
                          {" "}
                          <TableCell className="font-mono text-sm">
                            {incident.id.slice(0, 8)}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <p className="font-medium">{incident.title}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {incident.affectedSystems || "N/A"}
                              </p>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>{getSeverityBadge(incident.severity || "low")}</TableCell>{" "}
                          <TableCell>{getStatusBadge(incident.status || "open")}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Users className="h-4 w-4 text-muted-foreground" />{" "}
                              <span className="text-sm">
                                {incident.reportedBy || "Unassigned"}
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <span
                              className={`text-sm font-medium ${getSLAStatus(incident.createdAt).className}`}
                            >
                              {" "}
                              {getSLAStatus(incident.createdAt).label}
                            </span>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-sm text-muted-foreground">
                            {" "}
                            {incident.createdAt
                              ? formatDistanceToNow(new Date(incident.createdAt), {
                                  addSuffix: true,
                                })
                              : "Unknown"}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No active incidents
                  </p>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="breach-management" className="space-y-6">
            {" "}
            <Card data-testid="card-breach-management">
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Shield className="h-5 w-5" /> Data Breach Tracker
                    </CardTitle>{" "}
                    <CardDescription>
                      Active breaches with regulatory notification deadlines
                    </CardDescription>{" "}
                  </div>{" "}
                  <Button
                    data-testid="button-report-breach"
                    onClick={() => setShowCreateDialog(true)}
                  >
                    {" "}
                    <FileWarning className="h-4 w-4 mr-2" /> Report Breach
                  </Button>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {breachLoading ? (
                  <div className="space-y-3">
                    {" "}
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : breachIncidents.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No active breach incidents requiring notification
                  </p>
                ) : (
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>ID</TableHead> <TableHead>Title</TableHead>{" "}
                        <TableHead>Severity</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>Affected Records</TableHead> <TableHead>Jurisdictions</TableHead>{" "}
                        <TableHead>Notification Deadline</TableHead>{" "}
                        <TableHead>Authority</TableHead> <TableHead>Individuals</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {breachIncidents.map((breach) => {
                        const now = new Date();
                        const deadlinePassed = breach.notificationDeadline < now;
                        const hoursUntilDeadline =
                          (breach.notificationDeadline.getTime() - now.getTime()) /
                          (1000 * 60 * 60);

                        return (
                          <TableRow key={breach.id} data-testid={`row-breach-${breach.id}`}>
                            {" "}
                            <TableCell className="font-mono text-sm">{breach.id}</TableCell>{" "}
                            <TableCell className="font-medium">{breach.title}</TableCell>{" "}
                            <TableCell>{getSeverityBadge(breach.severity)}</TableCell>{" "}
                            <TableCell>{getStatusBadge(breach.status)}</TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <Users className="h-4 w-4 text-muted-foreground" />{" "}
                                <span>{breach.affectedRecords.toLocaleString()}</span>{" "}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div className="flex flex-wrap gap-1">
                                {" "}
                                {breach.jurisdictions.length > 0 ? (
                                  breach.jurisdictions.map((j) => (
                                    <Badge key={j} variant="outline" className="text-xs">
                                      {" "}
                                      <Globe className="h-3 w-3 mr-1" /> {j}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-xs text-muted-foreground">Unspecified</span>
                                )}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div
                                className={`text-sm font-medium ${
                                  deadlinePassed
                                    ? "text-red-600 dark:text-red-400"
                                    : hoursUntilDeadline < 24
                                      ? "text-amber-600 dark:text-amber-400"
                                      : "text-green-600 dark:text-green-400"
                                }`}
                              >
                                {" "}
                                {format(breach.notificationDeadline, "MMM d, h:mm a")}
                                {deadlinePassed && <span className="ml-1">(Overdue)</span>}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              {breach.authorityNotified ? (
                                <CheckCircle className="h-5 w-5 text-green-500" />
                              ) : (
                                <AlertCircle className="h-5 w-5 text-amber-500" />
                              )}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              {breach.individualsNotified ? (
                                <CheckCircle className="h-5 w-5 text-green-500" />
                              ) : (
                                <AlertCircle className="h-5 w-5 text-amber-500" />
                              )}
                            </TableCell>{" "}
                          </TableRow>
                        );
                      })}
                    </TableBody>{" "}
                  </Table>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-notification-requirements">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">
                  Regulatory Notification Requirements
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {" "}
                  <div className="p-4 rounded-md border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Globe className="h-4 w-4 text-blue-500" />{" "}
                      <span className="font-medium">GDPR (EU)</span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      72 hours to notify supervisory authority
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Undue delay for individuals
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-md border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Globe className="h-4 w-4 text-red-500" />{" "}
                      <span className="font-medium">HIPAA (US)</span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      60 days to notify individuals &amp; HHS
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Media notice if &gt;500 in a state
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-md border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Globe className="h-4 w-4 text-blue-500" />{" "}
                      <span className="font-medium">CCPA (California)</span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      No specific timeline for authority
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Most expedient time for individuals
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-md border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Globe className="h-4 w-4 text-blue-500" />{" "}
                      <span className="font-medium">UK GDPR</span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">72 hours to notify ICO</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Without undue delay for individuals
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="whistleblower" className="space-y-6">
            {" "}
            <div className="grid gap-4 md:grid-cols-4">
              {" "}
              <Card data-testid="wb-stat-total">
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Total Reports</CardTitle>{" "}
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-2xl font-bold">{whistleblowerReports.length}</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="wb-stat-investigating">
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Investigating</CardTitle>{" "}
                  <Search className="h-4 w-4 text-amber-500" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-2xl font-bold text-amber-600">
                    {" "}
                    {whistleblowerReports.filter((r) => r.status === "investigating").length}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="wb-stat-escalated">
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Escalated</CardTitle>{" "}
                  <TrendingUp className="h-4 w-4 text-red-500" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-2xl font-bold text-red-600">
                    {" "}
                    {whistleblowerReports.filter((r) => r.status === "escalated").length}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="wb-stat-resolved">
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Resolved</CardTitle>{" "}
                  <CheckCircle className="h-4 w-4 text-green-500" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-2xl font-bold text-green-600">
                    {" "}
                    {whistleblowerReports.filter((r) => r.status === "resolved").length}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Card data-testid="card-whistleblower-reports">
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle>Anonymous Report Queue</CardTitle>{" "}
                    <CardDescription>
                      Whistleblower reports with investigation status
                    </CardDescription>{" "}
                  </div>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Report ID</TableHead> <TableHead>Category</TableHead>{" "}
                      <TableHead>Severity</TableHead> <TableHead>Anonymous</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Assignee</TableHead>{" "}
                      <TableHead>Submitted</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {whistleblowerReports.map((report) => (
                      <TableRow key={report.id} data-testid={`row-wb-${report.id}`}>
                        {" "}
                        <TableCell className="font-mono text-sm">{report.reportId}</TableCell>{" "}
                        <TableCell>{report.category}</TableCell>{" "}
                        <TableCell>{getSeverityBadge(report.severity)}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          {report.anonymous ? (
                            <Badge variant="outline" className="gap-1">
                              {" "}
                              <Eye className="h-3 w-3" /> Anonymous
                            </Badge>
                          ) : (
                            <Badge variant="outline">Identified</Badge>
                          )}
                        </TableCell>{" "}
                        <TableCell>{getStatusBadge(report.status)}</TableCell>{" "}
                        <TableCell>{report.assignee}</TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">
                          {" "}
                          {format(report.submittedAt, "MMM d, yyyy")}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="post-mortems" className="space-y-6">
            {" "}
            <Card data-testid="card-post-mortems">
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <FileText className="h-5 w-5" /> Incident Post-Mortems
                    </CardTitle>{" "}
                    <CardDescription>
                      Completed incident reviews with lessons learned
                    </CardDescription>{" "}
                  </div>{" "}
                  <Button
                    variant="outline"
                    data-testid="button-create-postmortem"
                    onClick={() => setShowPostMortemForm(!showPostMortemForm)}
                  >
                    {" "}
                    {showPostMortemForm ? "Cancel" : "Create Post-Mortem"}
                  </Button>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-6">
                {" "}
                {postMortems.map((pm) => (
                  <div
                    key={pm.id}
                    className="border rounded-lg p-4 space-y-4"
                    data-testid={`postmortem-${pm.id}`}
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div>
                        {" "}
                        <div className="flex items-center gap-2 mb-1">
                          {" "}
                          <h3 className="font-semibold">{pm.title}</h3>{" "}
                          {getSeverityBadge(pm.severity)}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          {pm.incidentId} - Resolved {format(pm.resolvedAt, "MMM d, yyyy")} -
                          Resolution time: {pm.resolutionTime}
                        </p>{" "}
                      </div>{" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        data-testid={`button-view-pm-${pm.id}`}
                        onClick={() =>
                          setSelectedPostMortem(selectedPostMortem === pm.id ? null : pm.id)
                        }
                      >
                        {" "}
                        <Eye className="h-4 w-4 mr-1" /> View Details
                      </Button>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium mb-2">Root Cause:</p>{" "}
                      <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                        {pm.rootCause}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium mb-2">Lessons Learned:</p>{" "}
                      <ul className="space-y-1">
                        {" "}
                        {pm.lessonsLearned.map((lesson, index) => (
                          <li
                            key={index}
                            className="text-sm text-muted-foreground flex items-start gap-2"
                          >
                            {" "}
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />{" "}
                            {lesson}
                          </li>
                        ))}
                      </ul>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4 pt-2 border-t">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Action Items:</span>{" "}
                        <Badge variant="outline" className="gap-1">
                          {" "}
                          <CheckCircle className="h-3 w-3 text-green-500" /> {pm.completedActions}/
                          {pm.actionItems}
                        </Badge>{" "}
                      </div>{" "}
                      <Progress
                        value={(pm.completedActions / pm.actionItems) * 100}
                        className="w-24 h-2"
                      />{" "}
                    </div>{" "}
                  </div>
                ))}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
        {/* Related Tools */}
        <Card className="mt-6">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
            <CardDescription>Navigate to related incident and security tools</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {" "}
              <Link href="/incident-hub?tab=breach">
                {" "}
                <div
                  className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                  data-testid="link-related-breach-management"
                >
                  {" "}
                  <div>
                    <p className="font-medium">Breach Management</p>
                    <p className="text-sm text-muted-foreground">
                      Handle data breaches and notifications
                    </p>
                  </div>{" "}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                </div>{" "}
              </Link>{" "}
              <Link href="/vulnerability-management">
                {" "}
                <div
                  className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                  data-testid="link-related-vulnerability-management"
                >
                  {" "}
                  <div>
                    <p className="font-medium">Vulnerability Management</p>
                    <p className="text-sm text-muted-foreground">
                      Track and remediate security vulnerabilities
                    </p>
                  </div>{" "}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                </div>{" "}
              </Link>{" "}
              <Link href="/bcdr-testing">
                {" "}
                <div
                  className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                  data-testid="link-related-bcdr-testing"
                >
                  {" "}
                  <div>
                    <p className="font-medium">BCDR Testing</p>
                    <p className="text-sm text-muted-foreground">
                      Business continuity and disaster recovery
                    </p>
                  </div>{" "}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                </div>{" "}
              </Link>{" "}
              <Link href="/cyber-insurance">
                {" "}
                <div
                  className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                  data-testid="link-related-cyber-insurance"
                >
                  {" "}
                  <div>
                    <p className="font-medium">Cyber Insurance</p>
                    <p className="text-sm text-muted-foreground">
                      Insurance readiness and documentation
                    </p>
                  </div>{" "}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                </div>{" "}
              </Link>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}

export function IncidentCommandContent() {
  return <IncidentCommand showHeader={false} />;
}
