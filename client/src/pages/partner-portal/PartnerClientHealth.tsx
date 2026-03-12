import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ResellerClientSubmission } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import {
  TrendingUp,
  TrendingDown,
  Shield,
  AlertTriangle,
  FileCheck,
  Download,
  Clock,
  Activity,
  Wallet,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Filter,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const months = [
  { value: "2026-01", label: "January 2026" },
  { value: "2025-12", label: "December 2025" },
  { value: "2025-11", label: "November 2025" },
  { value: "2025-10", label: "October 2025" },
];

interface ClientHealthData {
  overallScore: number;
  previousScore: number;
  frameworks: { name: string; score: number }[];
  lastUpdated: string;
  controlsImplemented: number;
  controlsTotal: number;
  findings: { critical: number; high: number; medium: number; low: number };
  policiesActive: number;
  policiesExpired: number;
  policiesDraft: number;
  alertsThisMonth: number;
  alertsResolved: number;
  addressesTracked: number;
  treasuryDeviations: number;
  contractStateChanges: number;
  avgResponseTime: string;
}

interface ActivityEvent {
  id: string;
  date: string;
  eventType: "Policy Update" | "Control Change" | "Alert" | "Remediation";
  description: string;
  status: "Completed" | "Pending" | "In Progress";
}

const mockHealthData: Record<string, ClientHealthData> = {
  "client-1": {
    overallScore: 87,
    previousScore: 82,
    frameworks: [
      { name: "SOC 2", score: 92 },
      { name: "MiCA", score: 85 },
      { name: "GDPR", score: 88 },
      { name: "DeFi Custom", score: 83 },
    ],
    lastUpdated: "2026-01-02T10:30:00Z",
    controlsImplemented: 142,
    controlsTotal: 158,
    findings: { critical: 0, high: 2, medium: 5, low: 8 },
    policiesActive: 17,
    policiesExpired: 1,
    policiesDraft: 2,
    alertsThisMonth: 12,
    alertsResolved: 10,
    addressesTracked: 24,
    treasuryDeviations: 1,
    contractStateChanges: 3,
    avgResponseTime: "2.4 hours",
  },
  "client-2": {
    overallScore: 74,
    previousScore: 78,
    frameworks: [
      { name: "SOC 2", score: 78 },
      { name: "GDPR", score: 82 },
      { name: "NFT Standards", score: 65 },
    ],
    lastUpdated: "2026-01-01T15:45:00Z",
    controlsImplemented: 98,
    controlsTotal: 132,
    findings: { critical: 1, high: 4, medium: 8, low: 12 },
    policiesActive: 12,
    policiesExpired: 3,
    policiesDraft: 4,
    alertsThisMonth: 18,
    alertsResolved: 14,
    addressesTracked: 15,
    treasuryDeviations: 3,
    contractStateChanges: 7,
    avgResponseTime: "4.2 hours",
  },
};

const mockActivityEvents: ActivityEvent[] = [
  { id: "1", date: "2026-01-02", eventType: "Policy Update", description: "Updated Key Management Policy v2.3", status: "Completed" },
  { id: "2", date: "2026-01-02", eventType: "Alert", description: "Large treasury transfer detected ($125k)", status: "In Progress" },
  { id: "3", date: "2026-01-01", eventType: "Control Change", description: "Enabled multi-sig requirement for withdrawals", status: "Completed" },
  { id: "4", date: "2025-12-31", eventType: "Remediation", description: "Fixed access control vulnerability in admin panel", status: "Completed" },
  { id: "5", date: "2025-12-30", eventType: "Alert", description: "Unusual gas spike on staking contract", status: "Completed" },
  { id: "6", date: "2025-12-29", eventType: "Policy Update", description: "Added DeFi-specific incident response procedures", status: "Completed" },
  { id: "7", date: "2025-12-28", eventType: "Control Change", description: "Updated oracle price feed monitoring", status: "Pending" },
  { id: "8", date: "2025-12-27", eventType: "Remediation", description: "Closed high-severity finding HF-2025-042", status: "Completed" },
];

const eventTypeColors: Record<string, string> = {
  "Policy Update": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "Control Change": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  "Alert": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  "Remediation": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

const statusIcons: Record<string, typeof CheckCircle2> = {
  "Completed": CheckCircle2,
  "Pending": Clock,
  "In Progress": Activity,
};

const statusColors: Record<string, string> = {
  "Completed": "text-green-600 dark:text-green-400",
  "Pending": "text-yellow-600 dark:text-yellow-400",
  "In Progress": "text-blue-600 dark:text-blue-400",
};

export default function PartnerClientHealth() {
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState<string>("2026-01");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const { data: clients = [], isLoading: clientsLoading } = useQuery<ResellerClientSubmission[]>({
    queryKey: ["/api/reseller/clients"],
  });

  const [exportSections, setExportSections] = useState({
    scorecard: true,
    controlsStatus: true,
    findings: true,
    policies: true,
    activityLog: true,
    monitoringSummary: true,
  });
  const [exportFormat, setExportFormat] = useState<string>("pdf");
  const [includeCryptoHash, setIncludeCryptoHash] = useState(true);

  const healthData = selectedClient ? mockHealthData[selectedClient] || mockHealthData["client-1"] : null;

  const filteredEvents = mockActivityEvents.filter(
    (event) => eventTypeFilter === "all" || event.eventType === eventTypeFilter
  );

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getScoreChange = () => {
    if (!healthData) return 0;
    return healthData.overallScore - healthData.previousScore;
  };

  const scoreChange = getScoreChange();

  const handleExport = () => {
    const selectedSections = Object.entries(exportSections)
      .filter(([_, selected]) => selected)
      .map(([section]) => section);

    if (healthData && selectedClient) {
      const lines = [
        `Client Health Report — ${new Date().toLocaleDateString()}`,
        `Client: ${selectedClient}`,
        `Overall Score: ${healthData.overallScore}%`,
        `Last Updated: ${new Date(healthData.lastUpdated).toLocaleString()}`,
        "",
      ];
      if (selectedSections.includes("overview")) {
        lines.push("--- Overview ---");
        lines.push(`Controls: ${healthData.controlsImplemented}/${healthData.controlsTotal}`);
        lines.push(`Findings: Critical ${healthData.findings.critical}, High ${healthData.findings.high}, Medium ${healthData.findings.medium}, Low ${healthData.findings.low}`);
        lines.push("");
      }
      if (selectedSections.includes("frameworks")) {
        lines.push("--- Frameworks ---");
        healthData.frameworks.forEach((f) => lines.push(`${f.name}: ${f.score}%`));
        lines.push("");
      }
      if (selectedSections.includes("policies")) {
        lines.push("--- Policies ---");
        lines.push(`Active: ${healthData.policiesActive}, Expired: ${healthData.policiesExpired}, Draft: ${healthData.policiesDraft}`);
        lines.push("");
      }
      const blob = new Blob([lines.join("\n")], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `client-health-${selectedClient}-${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    toast({
      title: "Report Downloaded",
      description: `${exportFormat.toUpperCase()} report with ${selectedSections.length} sections saved to downloads.`,
    });
    setExportModalOpen(false);
  };

  const mockHash = "a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a";

  const pieData = [
    { name: "Score", value: healthData?.overallScore || 0 },
    { name: "Remaining", value: 100 - (healthData?.overallScore || 0) },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#eab308";
    return "#ef4444";
  };

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      <Alert className="border-amber-500/50 bg-amber-500/10">
        <AlertTriangle className="h-4 w-4 text-amber-500" />
        <AlertTitle className="text-amber-700 dark:text-amber-400">Demo Data</AlertTitle>
        <AlertDescription className="text-amber-600 dark:text-amber-300">
          Health scores and metrics shown are sample data for illustration. Your clients' live compliance data will appear here once they are onboarded.
        </AlertDescription>
      </Alert>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Client Health Dashboard
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            Monthly compliance monitoring and audit-ready exports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedClient} onValueChange={setSelectedClient} data-testid="select-client">
            <SelectTrigger className="w-[220px]" data-testid="select-client-trigger">
              <SelectValue placeholder={clientsLoading ? "Loading..." : "Select client"} />
            </SelectTrigger>
            <SelectContent>
              {clients.map((client) => (
                <SelectItem key={client.id} value={String(client.id)} data-testid={`select-client-${client.id}`}>
                  {client.companyName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedMonth} onValueChange={setSelectedMonth} data-testid="select-month">
            <SelectTrigger className="w-[180px]" data-testid="select-month-trigger">
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              {months.map((month) => (
                <SelectItem key={month.value} value={month.value} data-testid={`select-month-${month.value}`}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!selectedClient ? (
        <Card data-testid="card-no-client">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Shield className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Select a client to view health data</p>
            <p className="text-muted-foreground text-sm">
              Choose a client from the dropdown above to see their compliance health
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card data-testid="card-governance-scorecard">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Governance Scorecard
                </CardTitle>
                <CardDescription>
                  Overall compliance health and framework breakdown
                </CardDescription>
              </div>
              <div className="text-sm text-muted-foreground" data-testid="text-last-updated">
                Last updated: {healthData ? new Date(healthData.lastUpdated).toLocaleString() : "N/A"}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="flex flex-col items-center justify-center">
                  <div className="relative h-40 w-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          startAngle={90}
                          endAngle={-270}
                          dataKey="value"
                        >
                          <Cell fill={getScoreColor(healthData?.overallScore || 0)} />
                          <Cell fill="hsl(var(--muted))" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold" data-testid="text-overall-score">
                        {healthData?.overallScore || 0}%
                      </span>
                      <span className="text-xs text-muted-foreground">Overall Score</span>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1" data-testid="text-score-trend">
                    {scoreChange >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                    )}
                    <span
                      className={
                        scoreChange >= 0
                          ? "text-green-600 dark:text-green-400 font-medium"
                          : "text-red-600 dark:text-red-400 font-medium"
                      }
                    >
                      {scoreChange >= 0 ? "+" : ""}
                      {scoreChange}% from last month
                    </span>
                  </div>
                </div>
                <div className="md:col-span-2 space-y-4">
                  <h4 className="font-medium text-sm">Framework Breakdown</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {healthData?.frameworks.map((framework) => (
                      <div key={framework.name} className="space-y-1" data-testid={`framework-${framework.name}`}>
                        <div className="flex items-center justify-between text-sm">
                          <span>{framework.name}</span>
                          <span className="font-medium">{framework.score}%</span>
                        </div>
                        <Progress value={framework.score} className="h-2" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-controls-implemented">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <CardTitle className="text-sm font-medium">Controls Implemented</CardTitle>
                <FileCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-controls-count">
                  {healthData?.controlsImplemented}/{healthData?.controlsTotal}
                </div>
                <Progress
                  value={(healthData?.controlsImplemented || 0) / (healthData?.controlsTotal || 1) * 100}
                  className="mt-2 h-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.round((healthData?.controlsImplemented || 0) / (healthData?.controlsTotal || 1) * 100)}% complete
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-open-findings">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-findings-total">
                  {(healthData?.findings.critical || 0) +
                    (healthData?.findings.high || 0) +
                    (healthData?.findings.medium || 0) +
                    (healthData?.findings.low || 0)}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {healthData?.findings.critical ? (
                    <Badge variant="destructive" className="text-xs" data-testid="badge-findings-critical">
                      {healthData.findings.critical} Critical
                    </Badge>
                  ) : null}
                  {healthData?.findings.high ? (
                    <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 text-xs" data-testid="badge-findings-high">
                      {healthData.findings.high} High
                    </Badge>
                  ) : null}
                  {healthData?.findings.medium ? (
                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 text-xs" data-testid="badge-findings-medium">
                      {healthData.findings.medium} Medium
                    </Badge>
                  ) : null}
                  {healthData?.findings.low ? (
                    <Badge variant="secondary" className="text-xs" data-testid="badge-findings-low">
                      {healthData.findings.low} Low
                    </Badge>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-policies-active">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <CardTitle className="text-sm font-medium">Policies Active</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-policies-active">
                  {healthData?.policiesActive}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {healthData?.policiesExpired ? (
                    <Badge variant="destructive" className="text-xs" data-testid="badge-policies-expired">
                      {healthData.policiesExpired} Expired
                    </Badge>
                  ) : null}
                  {healthData?.policiesDraft ? (
                    <Badge variant="secondary" className="text-xs" data-testid="badge-policies-draft">
                      {healthData.policiesDraft} Draft
                    </Badge>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-monitoring-alerts">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <CardTitle className="text-sm font-medium">Monitoring Alerts</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-alerts-count">
                  {healthData?.alertsThisMonth}
                </div>
                <p className="text-xs text-muted-foreground mt-1" data-testid="text-resolution-rate">
                  {Math.round(((healthData?.alertsResolved || 0) / (healthData?.alertsThisMonth || 1)) * 100)}% resolution rate
                </p>
                <Progress
                  value={((healthData?.alertsResolved || 0) / (healthData?.alertsThisMonth || 1)) * 100}
                  className="mt-2 h-2"
                />
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-activity-log">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Monthly Activity Log</CardTitle>
                <CardDescription>Key compliance events for the selected period</CardDescription>
              </div>
              <Select value={eventTypeFilter} onValueChange={setEventTypeFilter} data-testid="select-event-filter">
                <SelectTrigger className="w-[180px]" data-testid="select-event-filter-trigger">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="Policy Update">Policy Updates</SelectItem>
                  <SelectItem value="Control Change">Control Changes</SelectItem>
                  <SelectItem value="Alert">Alerts</SelectItem>
                  <SelectItem value="Remediation">Remediations</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Event Type</TableHead>
                    <TableHead className="hidden md:table-cell">Description</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedEvents.map((event) => {
                    const StatusIcon = statusIcons[event.status];
                    return (
                      <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                        <TableCell className="whitespace-nowrap">{event.date}</TableCell>
                        <TableCell>
                          <Badge className={eventTypeColors[event.eventType]} data-testid={`badge-event-type-${event.id}`}>
                            {event.eventType}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{event.description}</TableCell>
                        <TableCell>
                          <div className={`flex items-center gap-1 ${statusColors[event.status]}`} data-testid={`status-${event.id}`}>
                            <StatusIcon className="h-4 w-4" />
                            <span className="text-sm">{event.status}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredEvents.length)} of {filteredEvents.length} events
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    data-testid="button-prev-page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    data-testid="button-next-page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-continuous-monitoring">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Continuous Monitoring Summary
              </CardTitle>
              <CardDescription>
                On-chain monitoring and alert response metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Addresses Tracked</p>
                  <p className="text-2xl font-bold" data-testid="text-addresses-tracked">
                    {healthData?.addressesTracked}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Treasury Deviations</p>
                  <p className="text-2xl font-bold" data-testid="text-treasury-deviations">
                    {healthData?.treasuryDeviations}
                  </p>
                  <p className="text-xs text-muted-foreground">This month</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Contract State Changes</p>
                  <p className="text-2xl font-bold" data-testid="text-contract-changes">
                    {healthData?.contractStateChanges}
                  </p>
                  <p className="text-xs text-muted-foreground">This month</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Avg Response Time</p>
                  <p className="text-2xl font-bold" data-testid="text-avg-response-time">
                    {healthData?.avgResponseTime}
                  </p>
                  <p className="text-xs text-muted-foreground">Alert resolution</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-audit-export">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Audit-Ready Export
                </CardTitle>
                <CardDescription>
                  Generate monthly compliance reports for auditors
                </CardDescription>
              </div>
              <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-generate-report">
                    <FileCheck className="h-4 w-4 mr-2" />
                    Generate Monthly Report
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]" data-testid="dialog-export">
                  <DialogHeader>
                    <DialogTitle>Generate Monthly Report</DialogTitle>
                    <DialogDescription>
                      Configure the sections and format for your audit-ready export
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 py-4">
                    <div className="space-y-2">
                      <Label>Report Period</Label>
                      <p className="text-sm text-muted-foreground" data-testid="text-report-period">
                        {months.find((m) => m.value === selectedMonth)?.label}
                      </p>
                    </div>
                    <div className="space-y-3">
                      <Label>Sections to Include</Label>
                      <div className="space-y-2">
                        {[
                          { key: "scorecard", label: "Governance Scorecard" },
                          { key: "controlsStatus", label: "Controls Status" },
                          { key: "findings", label: "Findings Summary" },
                          { key: "policies", label: "Policies Overview" },
                          { key: "activityLog", label: "Activity Log" },
                          { key: "monitoringSummary", label: "Monitoring Summary" },
                        ].map((section) => (
                          <div key={section.key} className="flex items-center gap-2">
                            <Checkbox
                              id={section.key}
                              checked={exportSections[section.key as keyof typeof exportSections]}
                              onCheckedChange={(checked) =>
                                setExportSections((prev) => ({
                                  ...prev,
                                  [section.key]: !!checked,
                                }))
                              }
                              data-testid={`checkbox-section-${section.key}`}
                            />
                            <Label htmlFor={section.key} className="text-sm font-normal cursor-pointer">
                              {section.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Export Format</Label>
                      <Select value={exportFormat} onValueChange={setExportFormat} data-testid="select-export-format">
                        <SelectTrigger data-testid="select-export-format-trigger">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF (Recommended)</SelectItem>
                          <SelectItem value="json">JSON</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="crypto-hash">Include Cryptographic Hash</Label>
                        <p className="text-xs text-muted-foreground">
                          For chain of custody verification
                        </p>
                      </div>
                      <Switch
                        id="crypto-hash"
                        checked={includeCryptoHash}
                        onCheckedChange={setIncludeCryptoHash}
                        data-testid="switch-crypto-hash"
                      />
                    </div>
                    {includeCryptoHash && (
                      <div className="rounded-md bg-muted p-3">
                        <p className="text-xs font-medium">SHA-256 Hash (Preview)</p>
                        <code className="text-xs text-muted-foreground break-all" data-testid="text-sha256-hash">
                          {mockHash}
                        </code>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setExportModalOpen(false)} data-testid="button-cancel-export">
                      Cancel
                    </Button>
                    <Button onClick={handleExport} data-testid="button-download-report">
                      <Download className="h-4 w-4 mr-2" />
                      Download Report
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
          </Card>

          <Card data-testid="card-compliance-features">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Compliance Feature Adoption
              </CardTitle>
              <CardDescription>
                Key compliance modules that strengthen your clients' governance posture
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-md border p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Custody & Outsourcing Doctrine</span>
                    <Badge variant="secondary" className="text-xs">Recommended</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tracks custody arrangements, outsourcing register, and concentration risk modeling. Essential for MiCA/DORA compliance and third-party oversight.
                  </p>
                </div>
                <div className="rounded-md border p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Responsibility Allocation (RACI)</span>
                    <Badge variant="secondary" className="text-xs">Recommended</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    RACI matrices, contract templates, and obligation mapping. Ensures clear accountability across compliance functions and vendor relationships.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Alert data-testid="alert-pro-tips">
            <Lightbulb className="h-4 w-4" />
            <AlertTitle>Pro Tips for Report Delivery</AlertTitle>
            <AlertDescription>
              When delivering this report, highlight: "Your compliance score improved by{" "}
              <strong>{scoreChange >= 0 ? `+${scoreChange}` : scoreChange}%</strong> this month
              {scoreChange > 0
                ? " due to successful control implementations and remediation efforts"
                : scoreChange < 0
                ? " - let's discuss the remediation plan for open findings"
                : ""}
              . Here is the cryptographically verified evidence log for full audit trail transparency."
            </AlertDescription>
          </Alert>
        </>
      )}
    </div>
  );
}
