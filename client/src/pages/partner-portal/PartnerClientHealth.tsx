import { useState } from "react";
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
  PremiumCard,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
  PremiumCardContent,
} from "@/components/ui/premium/PremiumCard";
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
  Sparkles,
  Network,
  ArrowRight,
} from "lucide-react";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const halogateLogoUrl = "/images/halogate-logo.jpg";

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
  {
    id: "1",
    date: "2026-01-02",
    eventType: "Policy Update",
    description: "Updated Key Management Policy v2.3",
    status: "Completed",
  },
  {
    id: "2",
    date: "2026-01-02",
    eventType: "Alert",
    description: "Large treasury transfer detected ($125k)",
    status: "In Progress",
  },
  {
    id: "3",
    date: "2026-01-01",
    eventType: "Control Change",
    description: "Enabled multi-sig requirement for withdrawals",
    status: "Completed",
  },
  {
    id: "4",
    date: "2025-12-31",
    eventType: "Remediation",
    description: "Fixed access control vulnerability in admin panel",
    status: "Completed",
  },
  {
    id: "5",
    date: "2025-12-30",
    eventType: "Alert",
    description: "Unusual gas spike on staking contract",
    status: "Completed",
  },
  {
    id: "6",
    date: "2025-12-29",
    eventType: "Policy Update",
    description: "Added DeFi-specific incident response procedures",
    status: "Completed",
  },
  {
    id: "7",
    date: "2025-12-28",
    eventType: "Control Change",
    description: "Updated oracle price feed monitoring",
    status: "Pending",
  },
  {
    id: "8",
    date: "2025-12-27",
    eventType: "Remediation",
    description: "Closed high-severity finding HF-2025-042",
    status: "Completed",
  },
];

const eventTypeColors: Record<string, string> = {
  "Policy Update": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "Control Change": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Alert: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Remediation: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

const statusIcons: Record<string, typeof CheckCircle2> = {
  Completed: CheckCircle2,
  Pending: Clock,
  "In Progress": Activity,
};

const statusColors: Record<string, string> = {
  Completed: "text-green-600 dark:text-green-400",
  Pending: "text-yellow-600 dark:text-yellow-400",
  "In Progress": "text-blue-600 dark:text-blue-400",
};

export default function PartnerClientHealth({
  clients,
  clientsLoading,
  clientsError,
}: {
  clients: ResellerClientSubmission[];
  clientsLoading: boolean;
  clientsError: boolean;
}) {
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState<string>("2026-01");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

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

  const healthData = selectedClient
    ? mockHealthData[selectedClient] || mockHealthData["client-1"]
    : null;

  const filteredEvents = mockActivityEvents.filter(
    (event) => eventTypeFilter === "all" || event.eventType === eventTypeFilter,
  );

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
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
        lines.push(
          `Findings: Critical ${healthData.findings.critical}, High ${healthData.findings.high}, Medium ${healthData.findings.medium}, Low ${healthData.findings.low}`,
        );
        lines.push("");
      }
      if (selectedSections.includes("frameworks")) {
        lines.push("--- Frameworks ---");
        healthData.frameworks.forEach((f) => lines.push(`${f.name}: ${f.score}%`));
        lines.push("");
      }
      if (selectedSections.includes("policies")) {
        lines.push("--- Policies ---");
        lines.push(
          `Active: ${healthData.policiesActive}, Expired: ${healthData.policiesExpired}, Draft: ${healthData.policiesDraft}`,
        );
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
      description: `${exportFormat.toUpperCase()}report with${selectedSections.length}sections saved`,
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
    <div className="flex-1 overflow-auto bg-background relative">
      <div className="absolute inset-0 atlas-mesh-gradient opacity-20 pointer-events-none" />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-muted/30 p-6 rounded-2xl border border-border backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-primary/10 ring-1 ring-primary/20">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1
                className="text-2xl font-bold text-foreground flex items-center gap-2"
                data-testid="text-page-title"
              >
                Atlas Health Center <Sparkles className="h-5 w-5 text-[#FFD700] animate-pulse" />
              </h1>
              <p className="text-muted-foreground" data-testid="text-page-subtitle">
                Premium compliance monitoring & forensic audit logs
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={selectedClient}
              onValueChange={setSelectedClient}
              data-testid="select-client"
            >
              <SelectTrigger
                className="w-[240px] bg-muted/30 border-border text-foreground h-11"
                data-testid="select-client-trigger"
              >
                <SelectValue
                  placeholder={
                    clientsLoading
                      ? "Loading..."
                      : clientsError
                        ? "Failed to load clients"
                        : "Select Client Unit"
                  }
                />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-foreground">
                {clients.map((client) => (
                  <SelectItem
                    key={client.id}
                    value={String(client.id)}
                    data-testid={`select-client-${client.id}`}
                  >
                    {client.clientCompanyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedMonth}
              onValueChange={setSelectedMonth}
              data-testid="select-month"
            >
              <SelectTrigger
                className="w-[180px] bg-muted/30 border-border text-foreground h-11"
                data-testid="select-month-trigger"
              >
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-foreground">
                {months.map((month) => (
                  <SelectItem
                    key={month.value}
                    value={month.value}
                    data-testid={`select-month-${month.value}`}
                  >
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>{" "}
        {!selectedClient ? (
          <PremiumCard data-testid="card-no-client" variant="glass">
            <PremiumCardContent className="flex flex-col items-center justify-center py-24 text-center">
              <div className="p-6 rounded-full bg-muted/30 mb-6 ring-1 ring-white/10">
                <Shield className="h-16 w-16 text-primary/50" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">
                Initialize Health Analytics
              </h3>
              <p className="text-muted-foreground max-w-md">
                Select a client unit from the command center header to begin real-time compliance
                health analysis.
              </p>
            </PremiumCardContent>
          </PremiumCard>
        ) : (
          <div className="space-y-6">
            <PremiumCard data-testid="card-governance-scorecard" variant="glass">
              <PremiumCardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <PremiumCardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" /> Governance Scorecard
                  </PremiumCardTitle>
                  <PremiumCardDescription>
                    Overall compliance health and framework breakdown
                  </PremiumCardDescription>
                </div>
                <div
                  className="text-sm text-muted-foreground font-mono"
                  data-testid="text-last-updated"
                >
                  Last synced:{" "}
                  {healthData ? new Date(healthData.lastUpdated).toLocaleTimeString() : "OFFLINE"}
                </div>
              </PremiumCardHeader>
              <PremiumCardContent>
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="flex flex-col items-center justify-center bg-muted/30 p-6 rounded-2xl border border-border">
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
                            stroke="none"
                          >
                            <Cell fill={getScoreColor(healthData?.overallScore || 0)} />
                            <Cell fill="rgba(255,255,255,0.05)" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span
                          className="text-4xl font-bold text-foreground"
                          data-testid="text-overall-score"
                        >
                          {healthData?.overallScore || 0}%
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                          Health Index
                        </span>
                      </div>
                    </div>
                    <div
                      className="mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-muted/30 border border-border"
                      data-testid="text-score-trend"
                    >
                      {scoreChange >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-400" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-400" />
                      )}
                      <span
                        className={`text-sm font-bold ${scoreChange >= 0 ? "text-green-400" : "text-red-400"}`}
                      >
                        {scoreChange >= 0 ? "+" : ""}
                        {scoreChange}% DELTA
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-6">
                    <h4 className="font-bold text-xs uppercase tracking-widest text-primary">
                      Framework Saturation
                    </h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {healthData?.frameworks.map((framework) => (
                        <div
                          key={framework.name}
                          className="space-y-2 p-4 rounded-xl bg-muted/30 border border-border hover:bg-accent/50 transition-colors"
                          data-testid={`framework-${framework.name}`}
                        >
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-foreground/80 font-medium">{framework.name}</span>
                            <span className="font-mono text-primary">{framework.score}%</span>
                          </div>
                          <Progress value={framework.score} className="h-1.5 bg-muted/40" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </PremiumCardContent>
            </PremiumCard>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Controls Implemented",
                  icon: FileCheck,
                  val: `${healthData?.controlsImplemented}/${healthData?.controlsTotal}`,
                  sub: `${Math.round(((healthData?.controlsImplemented || 0) / (healthData?.controlsTotal || 1)) * 100)}% coverage`,
                  testId: "controls",
                },
                {
                  title: "Strategic Findings",
                  icon: AlertTriangle,
                  val:
                    (healthData?.findings.critical || 0) +
                    (healthData?.findings.high || 0) +
                    (healthData?.findings.medium || 0) +
                    (healthData?.findings.low || 0),
                  sub: "Requires attention",
                  testId: "findings",
                },
                {
                  title: "Policy Integrity",
                  icon: FileText,
                  val: healthData?.policiesActive,
                  sub: `${healthData?.policiesExpired} expired tags`,
                  testId: "policies",
                },
                {
                  title: "Monitoring Entropy",
                  icon: Activity,
                  val: healthData?.alertsThisMonth,
                  sub: `${Math.round(((healthData?.alertsResolved || 0) / (healthData?.alertsThisMonth || 1)) * 100)}% resolution`,
                  testId: "alerts",
                },
              ].map((m) => (
                <PremiumCard
                  key={m.title}
                  variant="glass"
                  className="group hover:border-primary/50 transition-all"
                >
                  <PremiumCardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {m.title}
                      </p>
                      <m.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <p
                      className="text-3xl font-bold text-foreground mb-1"
                      data-testid={`text-${m.testId}-val`}
                    >
                      {m.val}
                    </p>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-tighter">
                      {m.sub}
                    </p>
                  </PremiumCardContent>
                </PremiumCard>
              ))}
            </div>

            <PremiumCard data-testid="card-activity-log" variant="glass">
              <PremiumCardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <PremiumCardTitle>Advanced Activity Forensic</PremiumCardTitle>
                  <PremiumCardDescription>
                    Immutable record of compliance state transitions
                  </PremiumCardDescription>
                </div>
                <Select
                  value={eventTypeFilter}
                  onValueChange={setEventTypeFilter}
                  data-testid="select-event-filter"
                >
                  <SelectTrigger className="w-[180px] bg-muted/30 border-border text-foreground">
                    <Filter className="h-4 w-4 mr-2 text-primary" />
                    <SelectValue placeholder="All Signals" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border text-foreground">
                    <SelectItem value="all">All Signals</SelectItem>
                    <SelectItem value="Policy Update">Policy Updates</SelectItem>
                    <SelectItem value="Control Change">Control Changes</SelectItem>
                    <SelectItem value="Alert">Alerts</SelectItem>
                    <SelectItem value="Remediation">Remediations</SelectItem>
                  </SelectContent>
                </Select>
              </PremiumCardHeader>
              <PremiumCardContent>
                <div className="rounded-xl border border-border overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow className="border-border">
                        <TableHead className="text-muted-foreground uppercase text-[10px] tracking-widest font-bold">
                          Timestamp
                        </TableHead>
                        <TableHead className="text-muted-foreground uppercase text-[10px] tracking-widest font-bold">
                          Signal Type
                        </TableHead>
                        <TableHead className="text-muted-foreground uppercase text-[10px] tracking-widest font-bold hidden md:table-cell">
                          Forensic Detail
                        </TableHead>
                        <TableHead className="text-muted-foreground uppercase text-[10px] tracking-widest font-bold">
                          Status
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedEvents.map((event) => {
                        const StatusIcon = statusIcons[event.status];
                        return (
                          <TableRow
                            key={event.id}
                            className="border-border hover:bg-muted/30"
                            data-testid={`row-event-${event.id}`}
                          >
                            <TableCell className="text-muted-foreground font-mono text-xs">
                              {event.date}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={`border-none ${eventTypeColors[event.eventType]} font-bold text-[10px] uppercase tracking-tighter`}
                              >
                                {event.eventType}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-foreground/80 text-sm hidden md:table-cell">
                              {event.description}
                            </TableCell>
                            <TableCell>
                              <div
                                className={`flex items-center gap-2 ${statusColors[event.status]}`}
                              >
                                <StatusIcon className="h-4 w-4" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">
                                  {event.status}
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex items-center justify-between mt-6">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                    SIGNAL {(currentPage - 1) * itemsPerPage + 1} -{" "}
                    {Math.min(currentPage * itemsPerPage, filteredEvents.length)} OF{" "}
                    {filteredEvents.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="text-muted-foreground hover:text-foreground hover:bg-muted/30"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-xs font-mono text-foreground">
                      PAGE {currentPage} / {totalPages}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="text-muted-foreground hover:text-foreground hover:bg-muted/30"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </PremiumCardContent>
            </PremiumCard>

            <div className="grid gap-6 md:grid-cols-2">
              <PremiumCard variant="glass">
                <PremiumCardHeader>
                  <PremiumCardTitle className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-primary" /> Continuous Chain Audit
                  </PremiumCardTitle>
                  <PremiumCardDescription>
                    On-chain monitoring and alert response metrics
                  </PremiumCardDescription>
                </PremiumCardHeader>
                <PremiumCardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { l: "Addresses Tracked", v: healthData?.addressesTracked },
                      { l: "Treasury Deviations", v: healthData?.treasuryDeviations },
                      { l: "State Transitions", v: healthData?.contractStateChanges },
                      { l: "Mean Response", v: healthData?.avgResponseTime },
                    ].map((idx) => (
                      <div key={idx.l} className="p-4 rounded-xl bg-muted/30 border border-border">
                        <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">
                          {idx.l}
                        </p>
                        <p className="text-xl font-bold text-foreground">{idx.v}</p>
                      </div>
                    ))}
                  </div>
                </PremiumCardContent>
              </PremiumCard>

              <PremiumCard variant="glass">
                <PremiumCardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <PremiumCardTitle className="flex items-center gap-2">
                      <Download className="h-5 w-5 text-[#FFD700]" /> forensic export
                    </PremiumCardTitle>
                    <PremiumCardDescription>
                      Generate cryptographically signed compliance reports
                    </PremiumCardDescription>
                  </div>
                  <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary hover:bg-primary/80 text-foreground border-none h-10 px-6 font-bold shadow-lg shadow-primary/20">
                        GENERATE AUDIT REPORT
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-popover border-border text-foreground sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-foreground">
                          Audit-Ready Export Genesis
                        </DialogTitle>
                        <DialogDescription className="text-muted-foreground">
                          Configure cryptographic parameters for the forensic report
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-6 py-6">
                        <div className="space-y-3">
                          <Label className="text-xs font-bold uppercase tracking-widest text-primary">
                            Module Selection
                          </Label>
                          <div className="grid grid-cols-2 gap-3">
                            {["scorecard", "controlsStatus", "findings", "policies"].map((key) => (
                              <div
                                key={key}
                                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border"
                              >
                                <Checkbox
                                  id={key}
                                  checked={exportSections[key as keyof typeof exportSections]}
                                  onCheckedChange={(checked) =>
                                    setExportSections((prev) => ({ ...prev, [key]: !!checked }))
                                  }
                                  className="border-border data-[state=checked]:bg-primary"
                                />
                                <Label
                                  htmlFor={key}
                                  className="text-xs text-foreground/80 font-medium capitalize cursor-pointer"
                                >
                                  {key}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-[#FFD700]/5 border border-[#FFD700]/10">
                          <div className="space-y-1">
                            <Label className="text-sm font-bold text-foreground">
                              Cryptographic Signature
                            </Label>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">
                              Chain-of-custody fingerprint (SHA-256)
                            </p>
                          </div>
                          <Switch
                            checked={includeCryptoHash}
                            onCheckedChange={setIncludeCryptoHash}
                            className="data-[state=checked]:bg-[#FFD700]"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={handleExport}
                          className="w-full bg-primary hover:bg-primary/80 font-bold uppercase tracking-widest h-11"
                        >
                          EXECUTE SECURE DOWNLOAD
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </PremiumCardHeader>
              </PremiumCard>
            </div>

            <PremiumCard variant="glass" data-testid="card-corridor-health">
              <PremiumCardHeader>
                <PremiumCardTitle className="flex items-center gap-2">
                  <Network className="h-5 w-5 text-primary" /> Cross-Border Corridor Health
                </PremiumCardTitle>
                <PremiumCardDescription>
                  Regulatory corridor status across Africa-EU-US mesh for this client
                </PremiumCardDescription>
              </PremiumCardHeader>
              <PremiumCardContent>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {[
                    {
                      label: "Active Corridors",
                      value: BRIDGE_CORRIDORS.length,
                      color: "text-primary",
                    },
                    {
                      label: "Avg. Overlap",
                      value: `${Math.round(BRIDGE_CORRIDORS.reduce((s, c) => s + c.overlapPercent, 0) / BRIDGE_CORRIDORS.length)}%`,
                      color: "text-green-400",
                    },
                    {
                      label: "Critical Gaps",
                      value: BRIDGE_CORRIDORS.reduce(
                        (s, c) =>
                          s + c.criticalGaps.filter((g) => g.severity === "critical").length,
                        0,
                      ),
                      color: "text-red-400",
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-4 rounded-xl bg-muted/30 border border-border text-center"
                    >
                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">
                        {stat.label}
                      </p>
                      <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {BRIDGE_CORRIDORS.map((corridor) => {
                    const criticalCount = corridor.criticalGaps.filter(
                      (g) => g.severity === "critical",
                    ).length;
                    const statusColor =
                      criticalCount >= 3
                        ? "bg-red-500"
                        : criticalCount >= 1
                          ? "bg-amber-500"
                          : "bg-emerald-500";
                    const statusLabel =
                      criticalCount >= 3
                        ? "Action Required"
                        : criticalCount >= 1
                          ? "Attention"
                          : "On Track";
                    const regionFlags: Record<string, string> = {
                      Africa: "\u{1F30D}",
                      EU: "\u{1F1EA}\u{1F1FA}",
                      US: "\u{1F1FA}\u{1F1F8}",
                      International: "\u{1F310}",
                    };
                    return (
                      <div
                        key={corridor.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border hover:bg-accent/50 transition-colors"
                        data-testid={`partner-corridor-${corridor.id}`}
                      >
                        <div className="flex items-center gap-1.5 min-w-[60px]">
                          <span className="text-sm">{regionFlags[corridor.sourceRegion]}</span>
                          <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{regionFlags[corridor.targetRegion]}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-slate-200 truncate">
                            {corridor.label}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="h-1 flex-1 max-w-[100px] bg-muted/40 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${corridor.overlapPercent}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              {corridor.overlapPercent}% overlap
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[9px] gap-1 border-none ${criticalCount >= 3 ? "bg-red-500/20 text-red-400" : criticalCount >= 1 ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}
                        >
                          <div className={`h-1.5 w-1.5 rounded-full ${statusColor}`} />
                          {statusLabel}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {corridor.estimatedWeeks}w
                        </span>
                      </div>
                    );
                  })}
                </div>
              </PremiumCardContent>
            </PremiumCard>

            <Alert className="bg-primary/5 border-primary/10 text-primary p-6 rounded-2xl">
              <div className="flex gap-4">
                <Lightbulb className="h-6 w-6 shrink-0" />
                <div>
                  <AlertTitle className="font-bold text-lg mb-1">
                    Atlas Compliance Strategy
                  </AlertTitle>
                  <AlertDescription className="text-muted-foreground">
                    Your client's trajectory shows a{" "}
                    <strong className="text-green-400">
                      {scoreChange >= 0 ? `+${scoreChange}` : scoreChange}%
                    </strong>{" "}
                    delta index. Recommended Action: Archive the latest forensic log to the
                    immutable audit vault for total transparency.
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          </div>
        )}
      </div>
    </div>
  );
}
