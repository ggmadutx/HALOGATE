import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  Shield,
  Eye,
  FileWarning,
  Users,
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Send,
  XCircle,
  Search,
  RefreshCw,
  Link2,
  BarChart3,
  TrendingDown,
  Target,
  Layers,
  Zap,
  FileText,
  Plus,
  ExternalLink,
  Download,
} from "lucide-react";
import { format } from "date-fns";

interface Alert {
  id: string;
  alertType: "insider_trading" | "wash_trading" | "layering" | "spoofing" | "pump_dump";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  asset: string;
  detectedAt: string;
  status: "open" | "investigating" | "escalated" | "closed" | "false_positive";
  assignedTo: string | null;
  transactionHash?: string;
  volume?: number;
}

interface InsiderListEntry {
  id: string;
  personName: string;
  role: string;
  accessReason: string;
  addedAt: string;
  removedAt: string | null;
  status: "active" | "removed";
}

interface SarFiling {
  id: string;
  referenceNumber: string;
  alertId: string;
  filingType: string;
  status: "draft" | "submitted" | "acknowledged" | "closed";
  submittedAt: string | null;
  jurisdiction: string;
  narrative?: string;
}

interface Investigation {
  id: string;
  caseNumber: string;
  title: string;
  alertIds: string[];
  status: "open" | "in_progress" | "pending_review" | "closed" | "referred";
  priority: "low" | "medium" | "high" | "critical";
  assignedTo: string;
  createdAt: string;
  closedAt: string | null;
  outcome: string | null;
  findings?: string;
}

interface IntegrationProvider {
  id: string;
  name: string;
  provider: "chainalysis" | "elliptic" | "trm_labs";
  status: "connected" | "disconnected" | "error";
  lastSyncAt: string | null;
  alertsReceived: number;
  apiHealth: "healthy" | "degraded" | "down";
}

interface ComplianceMetrics {
  totalAlerts: number;
  falsePositives: number;
  truePositives: number;
  pendingReview: number;
  averageResolutionTime: number;
  falsePositiveRate: number;
  detectionAccuracy: number;
  sarFilingRate: number;
}

const SEVERITY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  low: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
    border: "border-green-500/30",
  },
  medium: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
    border: "border-yellow-500/30",
  },
  high: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
    border: "border-orange-500/30",
  },
  critical: {
    bg: "bg-red-500/10 dark:bg-red-500/20",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-500/30",
  },
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  open: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  investigating: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
  in_progress: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
  escalated: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  pending_review: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
  closed: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  referred: {
    bg: "bg-indigo-500/10 dark:bg-indigo-500/20",
    text: "text-indigo-700 dark:text-indigo-400",
  },
  false_positive: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
  draft: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  submitted: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  acknowledged: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  active: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  removed: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
};

const ALERT_TYPE_LABELS: Record<string, string> = {
  insider_trading: "Insider Trading",
  wash_trading: "Wash Trading",
  layering: "Layering",
  spoofing: "Spoofing",
  pump_dump: "Pump & Dump",
};

const ALERT_TYPE_ICONS: Record<string, typeof Activity> = {
  insider_trading: Users,
  wash_trading: RefreshCw,
  layering: Layers,
  spoofing: Zap,
  pump_dump: TrendingUp,
};

const SEED_ALERTS: Alert[] = [
  {
    id: "alert-001",
    alertType: "wash_trading",
    severity: "critical",
    title: "Circular trading pattern detected",
    description: "Repeated buy-sell transactions",
    asset: "ETH/USDC",
    detectedAt: "2026-01-04T14:32:00Z",
    status: "investigating",
    assignedTo: "Maria Compliance",
    transactionHash: "0x1234...abcd",
    volume: 2500000,
  },
  {
    id: "alert-002",
    alertType: "layering",
    severity: "high",
    title: "Order layering on BTC market",
    description: "Multiple non-bona fide orders placed to create appearance",
    asset: "BTC/EUR",
    detectedAt: "2026-01-04T12:15:00Z",
    status: "escalated",
    assignedTo: "John Analyst",
    volume: 850000,
  },
  {
    id: "alert-003",
    alertType: "pump_dump",
    severity: "high",
    title: "Coordinated price manipulation",
    description: "Social media coordination detected preceding 340% price spike",
    asset: "MEME Token",
    detectedAt: "2026-01-04T09:45:00Z",
    status: "open",
    assignedTo: null,
    volume: 1200000,
  },
  {
    id: "alert-004",
    alertType: "insider_trading",
    severity: "critical",
    title: "Pre-announcement trading activity",
    description: "Unusual trading volume 2 hours before major partnership",
    asset: "XYZ Token",
    detectedAt: "2026-01-03T16:20:00Z",
    status: "investigating",
    assignedTo: "Sarah Legal",
    volume: 5600000,
  },
  {
    id: "alert-005",
    alertType: "spoofing",
    severity: "medium",
    title: "Quote stuffing detected",
    description: "Rapid submission and cancellation of orders to slow",
    asset: "SOL/USDT",
    detectedAt: "2026-01-03T11:30:00Z",
    status: "closed",
    assignedTo: "Alex Monitor",
  },
  {
    id: "alert-006",
    alertType: "wash_trading",
    severity: "low",
    title: "Self-trading on low volume pair",
    description: "Same entity on both sides of trades detected",
    asset: "ABC/BTC",
    detectedAt: "2026-01-02T08:00:00Z",
    status: "false_positive",
    assignedTo: "Maria Compliance",
  },
];

const SEED_INSIDER_LIST: InsiderListEntry[] = [
  {
    id: "ins-001",
    personName: "Michael Chen",
    role: "CEO",
    accessReason: "Merger negotiations with Protocol X",
    addedAt: "2026-01-01T09:00:00Z",
    removedAt: null,
    status: "active",
  },
  {
    id: "ins-002",
    personName: "Sarah Thompson",
    role: "CFO",
    accessReason: "Q4 financial results",
    addedAt: "2025-12-15T10:00:00Z",
    removedAt: "2025-12-28T09:00:00Z",
    status: "removed",
  },
  {
    id: "ins-003",
    personName: "James Wilson",
    role: "Legal Counsel",
    accessReason: "Regulatory approval pending",
    addedAt: "2026-01-02T14:00:00Z",
    removedAt: null,
    status: "active",
  },
];

const SEED_SAR_FILINGS: SarFiling[] = [
  {
    id: "sar-001",
    referenceNumber: "SAR-2026-00142",
    alertId: "alert-001",
    filingType: "STR",
    status: "submitted",
    submittedAt: "2026-01-04T16:00:00Z",
    jurisdiction: "EU - MiCA",
    narrative: "Circular trading pattern identified involving 5 related wallets...",
  },
  {
    id: "sar-002",
    referenceNumber: "SAR-2026-00138",
    alertId: "alert-004",
    filingType: "STOR",
    status: "acknowledged",
    submittedAt: "2026-01-03T18:30:00Z",
    jurisdiction: "EU - MAR",
  },
  {
    id: "sar-003",
    referenceNumber: "SAR-2026-00145",
    alertId: "alert-002",
    filingType: "STR",
    status: "draft",
    submittedAt: null,
    jurisdiction: "EU - MiCA",
  },
  {
    id: "sar-004",
    referenceNumber: "SAR-2026-00148",
    alertId: "alert-003",
    filingType: "STR",
    status: "submitted",
    submittedAt: "2026-01-06T09:00:00Z",
    jurisdiction: "NG - SEC/NFIU",
    narrative:
      "Suspicious layered transactions through unregistered VASP originating from high-risk wallet cluster...",
  },
  {
    id: "sar-005",
    referenceNumber: "SAR-2026-00151",
    alertId: "alert-005",
    filingType: "STR",
    status: "draft",
    submittedAt: null,
    jurisdiction: "ZA - FIC/FSCA",
    narrative:
      "Unusual cross-border transfer pattern exceeding ZAR 25K threshold without travel rule data...",
  },
  {
    id: "sar-006",
    referenceNumber: "SAR-2026-00155",
    alertId: "alert-002",
    filingType: "STR",
    status: "submitted",
    submittedAt: "2026-01-08T11:00:00Z",
    jurisdiction: "KE - FRC/CMA",
    narrative:
      "Suspicious high-frequency trading activity on Kenyan-licensed exchange exceeding normal volume thresholds by 400%...",
  },
  {
    id: "sar-007",
    referenceNumber: "SAR-2026-00158",
    alertId: "alert-004",
    filingType: "STR",
    status: "draft",
    submittedAt: null,
    jurisdiction: "GH - FIC/SEC",
    narrative:
      "Potential wash trading pattern detected on Ghana-registered digital asset platform involving linked wallets...",
  },
];

const SEED_INVESTIGATIONS: Investigation[] = [
  {
    id: "inv-001",
    caseNumber: "INV-2026-0042",
    title: "Coordinated wash trading ring investigation",
    alertIds: ["alert-001", "alert-006"],
    status: "in_progress",
    priority: "critical",
    assignedTo: "Maria Compliance",
    createdAt: "2026-01-03T10:00:00Z",
    closedAt: null,
    outcome: null,
    findings: "Initial analysis shows 5 wallets controlled by same entity",
  },
  {
    id: "inv-002",
    caseNumber: "INV-2026-0039",
    title: "Insider trading - XYZ Token launch",
    alertIds: ["alert-004"],
    status: "pending_review",
    priority: "high",
    assignedTo: "Sarah Legal",
    createdAt: "2026-01-02T14:00:00Z",
    closedAt: null,
    outcome: null,
  },
  {
    id: "inv-003",
    caseNumber: "INV-2025-0421",
    title: "Market manipulation on DEX",
    alertIds: [],
    status: "closed",
    priority: "medium",
    assignedTo: "John Analyst",
    createdAt: "2025-12-20T09:00:00Z",
    closedAt: "2025-12-28T16:00:00Z",
    outcome: "Referred to regulator",
  },
  {
    id: "inv-004",
    caseNumber: "INV-2025-0415",
    title: "Spoofing patterns on BTC/EUR",
    alertIds: [],
    status: "closed",
    priority: "low",
    assignedTo: "Alex Monitor",
    createdAt: "2025-12-15T11:00:00Z",
    closedAt: "2025-12-22T14:00:00Z",
    outcome: "False positive - legitimate market making",
  },
];

const SEED_INTEGRATIONS: IntegrationProvider[] = [
  {
    id: "int-001",
    name: "Chainalysis KYT",
    provider: "chainalysis",
    status: "connected",
    lastSyncAt: "2026-01-04T15:45:00Z",
    alertsReceived: 1247,
    apiHealth: "healthy",
  },
  {
    id: "int-002",
    name: "Elliptic Lens",
    provider: "elliptic",
    status: "connected",
    lastSyncAt: "2026-01-04T15:42:00Z",
    alertsReceived: 892,
    apiHealth: "healthy",
  },
  {
    id: "int-003",
    name: "TRM Labs",
    provider: "trm_labs",
    status: "connected",
    lastSyncAt: "2026-01-04T15:30:00Z",
    alertsReceived: 634,
    apiHealth: "degraded",
  },
];

const SEED_METRICS: ComplianceMetrics = {
  totalAlerts: 1847,
  falsePositives: 312,
  truePositives: 1423,
  pendingReview: 112,
  averageResolutionTime: 4.2,
  falsePositiveRate: 16.9,
  detectionAccuracy: 83.1,
  sarFilingRate: 8.4,
};

function SeverityBadge({ severity }: { severity: string }) {
  const colors = SEVERITY_COLORS[severity] || SEVERITY_COLORS.low;
  const getIcon = () => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-3 w-3 mr-1" />;
      case "high":
        return <AlertCircle className="h-3 w-3 mr-1" />;
      case "medium":
        return <Activity className="h-3 w-3 mr-1" />;
      default:
        return <Eye className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border} capitalize`}
      data-testid={`badge-severity-${severity}`}
    >
      {" "}
      {getIcon()}
      {severity}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.open;
  const getIcon = () => {
    switch (status) {
      case "closed":
      case "acknowledged":
      case "active":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "investigating":
      case "in_progress":
        return <Search className="h-3 w-3 mr-1" />;
      case "escalated":
      case "referred":
        return <AlertTriangle className="h-3 w-3 mr-1" />;
      case "pending_review":
        return <Clock className="h-3 w-3 mr-1" />;
      case "submitted":
        return <Send className="h-3 w-3 mr-1" />;
      case "false_positive":
      case "removed":
        return <XCircle className="h-3 w-3 mr-1" />;
      default:
        return <Clock className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} capitalize`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {getIcon()}
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

function AlertTypeBadge({ type }: { type: string }) {
  const Icon = ALERT_TYPE_ICONS[type] || Activity;
  return (
    <Badge variant="secondary" data-testid={`badge-type-${type}`}>
      {" "}
      <Icon className="h-3 w-3 mr-1" /> {ALERT_TYPE_LABELS[type] || type}
    </Badge>
  );
}

function IntegrationStatusBadge({ status, health }: { status: string; health: string }) {
  if (status === "connected" && health === "healthy") {
    return (
      <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400">
        {" "}
        <CheckCircle className="h-3 w-3 mr-1" /> Connected
      </Badge>
    );
  }
  if (status === "connected" && health === "degraded") {
    return (
      <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400">
        {" "}
        <AlertCircle className="h-3 w-3 mr-1" /> Degraded
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400">
      {" "}
      <XCircle className="h-3 w-3 mr-1" /> {status === "error" ? "Error" : "Disconnected"}
    </Badge>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  testId,
}: {
  title: string;
  value: string | number;
  icon: typeof Activity;
  description?: string;
  trend?: { value: number; positive: boolean };
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
        {" "}
        <CardTitle className="text-sm font-medium">{title}</CardTitle>{" "}
        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="flex items-baseline gap-2">
          {" "}
          <div className="text-2xl font-bold" data-testid={`text-${testId}-value`}>
            {value}
          </div>{" "}
          {trend && (
            <span
              className={`text-xs flex items-center ${trend.positive ? "text-green-600" : "text-red-600"}`}
            >
              {" "}
              {trend.positive ? (
                <TrendingDown className="h-3 w-3 mr-0.5" />
              ) : (
                <TrendingUp className="h-3 w-3 mr-0.5" />
              )}
              {trend.value}%
            </span>
          )}
        </div>{" "}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>{" "}
    </Card>
  );
}

function DetectionCategoryCard({
  title,
  icon: Icon,
  count,
  trend,
  description,
  testId,
}: {
  title: string;
  icon: typeof Activity;
  count: number;
  trend: number;
  description: string;
  testId: string;
}) {
  return (
    <Card className="hover-elevate cursor-pointer" data-testid={testId}>
      {" "}
      <CardContent className="pt-6">
        {" "}
        <div className="flex items-start gap-4">
          {" "}
          <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            {" "}
            <Icon className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <h3 className="font-medium">{title}</h3>{" "}
              <Badge variant="secondary">{count}</Badge>{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">{description}</p>{" "}
            <div className="flex items-center gap-1 mt-2 text-xs">
              {" "}
              {trend > 0 ? (
                <span className="text-red-600 flex items-center">
                  {" "}
                  <TrendingUp className="h-3 w-3 mr-0.5" />+{trend}% this week
                </span>
              ) : (
                <span className="text-green-600 flex items-center">
                  {" "}
                  <TrendingDown className="h-3 w-3 mr-0.5" />
                  {trend}% this week
                </span>
              )}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export default function MarketAbuseSurveillance() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showSarDialog, setShowSarDialog] = useState(false);
  const [showInvestigationDialog, setShowInvestigationDialog] = useState(false);
  const [showInsiderDialog, setShowInsiderDialog] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedSAR, setSelectedSAR] = useState<SARFiling | null>(null);
  const [isSARDetailOpen, setIsSARDetailOpen] = useState(false);
  const [syncingProvider, setSyncingProvider] = useState<string | null>(null);
  const [configProvider, setConfigProvider] = useState<Integration | null>(null);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const { toast } = useToast();

  const alerts = SEED_ALERTS;
  const insiderList = SEED_INSIDER_LIST;
  const sarFilings = SEED_SAR_FILINGS;
  const investigations = SEED_INVESTIGATIONS;
  const integrations = SEED_INTEGRATIONS;
  const metrics = SEED_METRICS;

  const filteredAlerts = alerts.filter((a) => {
    if (severityFilter !== "all" && a.severity !== severityFilter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    return true;
  });

  const stats = {
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === "critical").length,
    openInvestigations: investigations.filter((i) => i.status !== "closed").length,
    sarsFiled: sarFilings.filter((s) => s.status !== "draft").length,
    suspiciousPatterns: alerts.filter((a) => a.status === "open" || a.status === "investigating")
      .length,
  };

  const detectionCategories = [
    {
      title: "Wash Trading",
      icon: RefreshCw,
      count: alerts.filter((a) => a.alertType === "wash_trading").length,
      trend: 12,
      description: "Circular trades creating artificial volume",
      testId: "card-detection-wash-trading",
    },
    {
      title: "Layering / Spoofing",
      icon: Layers,
      count: alerts.filter((a) => a.alertType === "layering" || a.alertType === "spoofing").length,
      trend: -8,
      description: "Non-bona fide orders and quote stuffing",
      testId: "card-detection-layering",
    },
    {
      title: "Pump & Dump",
      icon: TrendingUp,
      count: alerts.filter((a) => a.alertType === "pump_dump").length,
      trend: 25,
      description: "Coordinated price manipulation schemes",
      testId: "card-detection-pump-dump",
    },
    {
      title: "Insider Trading",
      icon: Users,
      count: alerts.filter((a) => a.alertType === "insider_trading").length,
      trend: 5,
      description: "Trading on material non-public information",
      testId: "card-detection-insider",
    },
  ];

  const handleFileSar = (alert: Alert) => {
    setSelectedAlert(alert);
    setShowSarDialog(true);
  };

  const handleSubmitSar = () => {
    toast({
      title: "SAR Filed Successfully",
      description: "Suspicious Activity Report submitted to the",
    });
    setShowSarDialog(false);
    setSelectedAlert(null);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          Market Abuse Surveillance
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="text-page-description">
          Detection and investigation of market manipulation
        </p>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {" "}
        <StatCard
          title="Active Alerts"
          value={stats.total}
          icon={AlertTriangle}
          description="Total detected anomalies"
          testId="card-stat-total"
        />{" "}
        <StatCard
          title="Critical Alerts"
          value={stats.critical}
          icon={AlertCircle}
          description="Requiring immediate action"
          testId="card-stat-critical"
        />{" "}
        <StatCard
          title="Suspicious Patterns"
          value={stats.suspiciousPatterns}
          icon={Target}
          description="Pending investigation"
          testId="card-stat-patterns"
        />{" "}
        <StatCard
          title="Investigation Queue"
          value={stats.openInvestigations}
          icon={Search}
          description="Active cases"
          testId="card-stat-investigations"
        />{" "}
        <StatCard
          title="SARs Filed"
          value={stats.sarsFiled}
          icon={FileWarning}
          description="Regulatory reports"
          testId="card-stat-sars"
        />{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList className="flex-wrap">
          {" "}
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            {" "}
            <BarChart3 className="h-4 w-4 mr-2" /> Dashboard
          </TabsTrigger>{" "}
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Alerts
          </TabsTrigger>{" "}
          <TabsTrigger value="investigations" data-testid="tab-investigations">
            {" "}
            <Search className="h-4 w-4 mr-2" /> Investigations
          </TabsTrigger>{" "}
          <TabsTrigger value="insider-list" data-testid="tab-insider-list">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Insider List
          </TabsTrigger>{" "}
          <TabsTrigger value="sar" data-testid="tab-sar">
            {" "}
            <FileWarning className="h-4 w-4 mr-2" /> SAR Filings
          </TabsTrigger>{" "}
          <TabsTrigger value="integrations" data-testid="tab-integrations">
            {" "}
            <Link2 className="h-4 w-4 mr-2" /> Integrations
          </TabsTrigger>{" "}
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            {" "}
            <TrendingUp className="h-4 w-4 mr-2" /> Metrics
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="dashboard" className="mt-6 space-y-6">
          {" "}
          <div>
            {" "}
            <h2 className="text-lg font-semibold mb-4">Detection Categories</h2>{" "}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {" "}
              {detectionCategories.map((cat) => (
                <DetectionCategoryCard key={cat.title} {...cat} />
              ))}
            </div>{" "}
          </div>{" "}
          <div className="grid gap-6 lg:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Link2 className="h-5 w-5" /> Blockchain Analytics Integration
                </CardTitle>{" "}
                <CardDescription>Connected providers and sync status</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {integrations.map((int) => (
                  <div
                    key={int.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                    data-testid={`integration-${int.provider}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="h-10 w-10 rounded-md bg-background flex items-center justify-center">
                        {" "}
                        <Shield className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{int.name}</p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          {int.lastSyncAt
                            ? `Last sync: ${format(new Date(int.lastSyncAt), "HH:mm")}`
                            : "Not synced"}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="text-right">
                        {" "}
                        <p className="text-sm font-medium">
                          {int.alertsReceived.toLocaleString()}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">alerts</p>{" "}
                      </div>{" "}
                      <IntegrationStatusBadge status={int.status} health={int.apiHealth} />{" "}
                    </div>{" "}
                  </div>
                ))}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <BarChart3 className="h-5 w-5" /> Compliance Metrics
                </CardTitle>{" "}
                <CardDescription>Detection accuracy and performance</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm">Detection Accuracy</span>{" "}
                    <span className="text-sm font-medium">{metrics.detectionAccuracy}%</span>{" "}
                  </div>{" "}
                  <Progress value={metrics.detectionAccuracy} className="h-2" />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm">False Positive Rate</span>{" "}
                    <span className="text-sm font-medium text-yellow-600">
                      {metrics.falsePositiveRate}%
                    </span>{" "}
                  </div>{" "}
                  <Progress value={metrics.falsePositiveRate} className="h-2" />{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <p className="text-2xl font-bold">{metrics.averageResolutionTime}h</p>{" "}
                    <p className="text-xs text-muted-foreground">Avg resolution time</p>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <p className="text-2xl font-bold">{metrics.sarFilingRate}%</p>{" "}
                    <p className="text-xs text-muted-foreground">SAR filing rate</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="alerts" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>Surveillance Alerts</CardTitle>{" "}
                <CardDescription>
                  Market abuse detection alerts requiring review
                </CardDescription>{" "}
              </div>{" "}
              <div className="flex items-center gap-2 flex-wrap">
                {" "}
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  {" "}
                  <SelectTrigger className="w-32" data-testid="select-severity-filter">
                    {" "}
                    <SelectValue placeholder="Severity" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Severity</SelectItem>{" "}
                    <SelectItem value="low">Low</SelectItem>{" "}
                    <SelectItem value="medium">Medium</SelectItem>{" "}
                    <SelectItem value="high">High</SelectItem>{" "}
                    <SelectItem value="critical">Critical</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  {" "}
                  <SelectTrigger className="w-32" data-testid="select-status-filter">
                    {" "}
                    <SelectValue placeholder="Status" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Status</SelectItem>{" "}
                    <SelectItem value="open">Open</SelectItem>{" "}
                    <SelectItem value="investigating">Investigating</SelectItem>{" "}
                    <SelectItem value="escalated">Escalated</SelectItem>{" "}
                    <SelectItem value="closed">Closed</SelectItem>{" "}
                    <SelectItem value="false_positive">False Positive</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {filteredAlerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No alerts found</p>{" "}
                  <p className="text-sm">Market surveillance alerts will appear here</p>{" "}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  {filteredAlerts.map((alert) => (
                    <Card
                      key={alert.id}
                      className="overflow-visible"
                      data-testid={`card-alert-${alert.id}`}
                    >
                      {" "}
                      <CardHeader className="pb-3">
                        {" "}
                        <div className="flex items-start justify-between gap-2">
                          {" "}
                          <div className="flex-1 min-w-0">
                            {" "}
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              {" "}
                              <SeverityBadge severity={alert.severity} />{" "}
                              <AlertTypeBadge type={alert.alertType} />{" "}
                            </div>{" "}
                            <CardTitle className="text-base">{alert.title}</CardTitle>{" "}
                          </div>{" "}
                          <StatusBadge status={alert.status} />{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent className="space-y-3">
                        {" "}
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {alert.description}
                        </p>{" "}
                        <div className="flex items-center justify-between text-sm">
                          {" "}
                          <span className="text-muted-foreground">Asset</span>{" "}
                          <Badge variant="outline">{alert.asset}</Badge>{" "}
                        </div>{" "}
                        {alert.volume && (
                          <div className="flex items-center justify-between text-sm">
                            {" "}
                            <span className="text-muted-foreground">Volume</span>{" "}
                            <span className="font-medium">
                              ${alert.volume.toLocaleString()}
                            </span>{" "}
                          </div>
                        )}
                        <div className="flex items-center justify-between text-sm">
                          {" "}
                          <span className="text-muted-foreground">Assigned</span>{" "}
                          <span>{alert.assignedTo || "Unassigned"}</span>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t">
                          {" "}
                          <span className="text-xs text-muted-foreground">
                            {" "}
                            Detected {format(new Date(alert.detectedAt), "MMM d, yyyy HH:mm")}
                          </span>{" "}
                          {alert.status !== "closed" && alert.status !== "false_positive" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleFileSar(alert)}
                              data-testid={`button-file-sar-${alert.id}`}
                            >
                              {" "}
                              <FileText className="h-3 w-3 mr-1" /> File SAR
                            </Button>
                          )}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="investigations" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Search className="h-5 w-5" /> Historical Investigations
                </CardTitle>{" "}
                <CardDescription>
                  Case management for market abuse investigations
                </CardDescription>{" "}
              </div>{" "}
              <Button
                data-testid="button-new-investigation"
                onClick={() => setShowInvestigationDialog(true)}
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Investigation
              </Button>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Case Number</TableHead> <TableHead>Title</TableHead>{" "}
                    <TableHead>Priority</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Assigned To</TableHead> <TableHead>Created</TableHead>{" "}
                    <TableHead>Outcome</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {investigations.map((inv) => (
                    <TableRow key={inv.id} data-testid={`row-investigation-${inv.id}`}>
                      {" "}
                      <TableCell className="font-mono text-sm">{inv.caseNumber}</TableCell>{" "}
                      <TableCell className="max-w-[200px]">
                        {" "}
                        <span className="font-medium truncate block">{inv.title}</span>{" "}
                        {inv.findings && (
                          <span className="text-xs text-muted-foreground truncate block">
                            {inv.findings}
                          </span>
                        )}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <SeverityBadge severity={inv.priority} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <StatusBadge status={inv.status} />{" "}
                      </TableCell>{" "}
                      <TableCell>{inv.assignedTo}</TableCell>{" "}
                      <TableCell className="text-muted-foreground">
                        {" "}
                        {format(new Date(inv.createdAt), "MMM d, yyyy")}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {inv.outcome ? (
                          <Badge variant="outline">{inv.outcome}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="insider-list" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Users className="h-5 w-5" /> Insider List Management
                </CardTitle>{" "}
                <CardDescription>Persons with access to inside information</CardDescription>{" "}
              </div>{" "}
              <Button data-testid="button-add-insider" onClick={() => setShowInsiderDialog(true)}>
                {" "}
                <Plus className="h-4 w-4 mr-2" /> Add Person
              </Button>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {insiderList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No insider list entries</p>{" "}
                  <p className="text-sm">Insider list entries will appear here</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Name</TableHead> <TableHead>Role</TableHead>{" "}
                      <TableHead>Access Reason</TableHead> <TableHead>Added</TableHead>{" "}
                      <TableHead>Removed</TableHead> <TableHead>Status</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {insiderList.map((entry) => (
                      <TableRow key={entry.id} data-testid={`row-insider-${entry.id}`}>
                        {" "}
                        <TableCell className="font-medium">{entry.personName}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">{entry.role}</Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="max-w-[200px] truncate" title={entry.accessReason}>
                          {" "}
                          {entry.accessReason}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {format(new Date(entry.addedAt), "MMM d, yyyy")}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {entry.removedAt ? format(new Date(entry.removedAt), "MMM d, yyyy") : "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <StatusBadge status={entry.status} />{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="sar" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <FileWarning className="h-5 w-5" /> SAR Filings
                </CardTitle>{" "}
                <CardDescription>
                  Suspicious Activity Reports submitted to regulatory
                </CardDescription>{" "}
              </div>{" "}
              <Button data-testid="button-new-sar" onClick={() => setShowSarDialog(true)}>
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New SAR
              </Button>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {sarFilings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <FileWarning className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No SAR filings</p>{" "}
                  <p className="text-sm">Suspicious activity reports will appear here</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Reference</TableHead> <TableHead>Filing Type</TableHead>{" "}
                      <TableHead>Jurisdiction</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Submitted</TableHead> <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {sarFilings.map((filing) => (
                      <TableRow key={filing.id} data-testid={`row-sar-${filing.id}`}>
                        {" "}
                        <TableCell className="font-mono text-sm">
                          {filing.referenceNumber}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">{filing.filingType}</Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>{filing.jurisdiction}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <StatusBadge status={filing.status} />{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {filing.submittedAt
                            ? format(new Date(filing.submittedAt), "MMM d, yyyy")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Button
                            size="sm"
                            variant="ghost"
                            data-testid={`button-view-sar-${filing.id}`}
                            onClick={() => {
                              setSelectedSAR(filing);
                              setIsSARDetailOpen(true);
                            }}
                          >
                            {" "}
                            <ExternalLink className="h-3 w-3" />{" "}
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="integrations" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Link2 className="h-5 w-5" /> Blockchain Analytics Integrations
              </CardTitle>{" "}
              <CardDescription>Connected providers for transaction monitoring</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-4 md:grid-cols-3">
                {" "}
                {integrations.map((int) => (
                  <Card key={int.id} data-testid={`card-integration-${int.provider}`}>
                    {" "}
                    <CardContent className="pt-6">
                      {" "}
                      <div className="flex items-center justify-between gap-4 mb-4">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                            {" "}
                            <Shield className="h-6 w-6 text-primary" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h3 className="font-semibold">{int.name}</h3>{" "}
                            <p className="text-xs text-muted-foreground capitalize">
                              {int.provider.replace("_", " ")}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-3">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">Status</span>{" "}
                          <IntegrationStatusBadge status={int.status} health={int.apiHealth} />{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">
                            Alerts Received
                          </span>{" "}
                          <span className="font-medium">
                            {int.alertsReceived.toLocaleString()}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">Last Sync</span>{" "}
                          <span className="text-sm">
                            {" "}
                            {int.lastSyncAt
                              ? format(new Date(int.lastSyncAt), "HH:mm:ss")
                              : "Never"}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex gap-2 mt-4 pt-4 border-t">
                        {" "}
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          data-testid={`button-sync-${int.provider}`}
                          onClick={() => {
                            setSyncingProvider(int.provider);
                            setTimeout(() => {
                              setSyncingProvider(null);
                              toast({
                                title: "Sync Complete",
                                description: `synchronized data from${int.name}`,
                              });
                            }, 1500);
                          }}
                        >
                          {" "}
                          <RefreshCw
                            className={`h-3 w-3 mr-1 ${syncingProvider === int.provider ? "animate-spin" : ""}`}
                          />{" "}
                          {syncingProvider === int.provider ? "Syncing..." : "Sync"}
                        </Button>{" "}
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          data-testid={`button-configure-${int.provider}`}
                          onClick={() => {
                            setConfigProvider(int);
                            setIsConfigDialogOpen(true);
                          }}
                        >
                          {" "}
                          Configure
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="metrics" className="mt-6">
          {" "}
          <div className="grid gap-6 md:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Detection Performance</CardTitle>{" "}
                <CardDescription>Accuracy and efficiency metrics</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-6">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm font-medium">Detection Accuracy</span>{" "}
                    <span
                      className="text-lg font-bold text-green-600"
                      data-testid="text-detection-accuracy"
                    >
                      {metrics.detectionAccuracy}%
                    </span>{" "}
                  </div>{" "}
                  <Progress value={metrics.detectionAccuracy} className="h-3" />{" "}
                  <p className="text-xs text-muted-foreground">
                    True positives as percentage of total alerts
                  </p>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm font-medium">False Positive Rate</span>{" "}
                    <span
                      className="text-lg font-bold text-yellow-600"
                      data-testid="text-false-positive-rate"
                    >
                      {metrics.falsePositiveRate}%
                    </span>{" "}
                  </div>{" "}
                  <Progress value={metrics.falsePositiveRate} className="h-3" />{" "}
                  <p className="text-xs text-muted-foreground">Target: Below 20%</p>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm font-medium">SAR Filing Rate</span>{" "}
                    <span className="text-lg font-bold" data-testid="text-sar-filing-rate">
                      {metrics.sarFilingRate}%
                    </span>{" "}
                  </div>{" "}
                  <Progress value={metrics.sarFilingRate} className="h-3" />{" "}
                  <p className="text-xs text-muted-foreground">
                    Alerts escalated to regulatory filing
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Alert Statistics</CardTitle>{" "}
                <CardDescription>Volume and resolution metrics</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <div
                    className="p-4 rounded-md bg-muted/50"
                    data-testid="card-metric-total-alerts"
                  >
                    {" "}
                    <p className="text-3xl font-bold">
                      {metrics.totalAlerts.toLocaleString()}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Total Alerts (YTD)</p>{" "}
                  </div>{" "}
                  <div
                    className="p-4 rounded-md bg-muted/50"
                    data-testid="card-metric-true-positives"
                  >
                    {" "}
                    <p className="text-3xl font-bold text-green-600">
                      {metrics.truePositives.toLocaleString()}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">True Positives</p>{" "}
                  </div>{" "}
                  <div
                    className="p-4 rounded-md bg-muted/50"
                    data-testid="card-metric-false-positives"
                  >
                    {" "}
                    <p className="text-3xl font-bold text-yellow-600">
                      {metrics.falsePositives.toLocaleString()}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">False Positives</p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-md bg-muted/50" data-testid="card-metric-pending">
                    {" "}
                    <p className="text-3xl font-bold text-blue-600">{metrics.pendingReview}</p>{" "}
                    <p className="text-sm text-muted-foreground">Pending Review</p>{" "}
                  </div>{" "}
                </div>{" "}
                <div
                  className="mt-4 p-4 rounded-md bg-muted/50"
                  data-testid="card-metric-resolution-time"
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-2xl font-bold">{metrics.averageResolutionTime}h</p>{" "}
                      <p className="text-sm text-muted-foreground">Average Resolution Time</p>{" "}
                    </div>{" "}
                    <div className="text-right">
                      {" "}
                      <Badge variant="outline" className="bg-green-500/10 text-green-700">
                        {" "}
                        <TrendingDown className="h-3 w-3 mr-1" /> 12% improvement
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={showSarDialog} onOpenChange={setShowSarDialog}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>File Suspicious Activity Report</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Submit a SAR to the regulatory authority for the selected alert
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedAlert && (
            <div className="space-y-4">
              {" "}
              <div className="p-3 rounded-md bg-muted/50">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <AlertTypeBadge type={selectedAlert.alertType} />{" "}
                  <SeverityBadge severity={selectedAlert.severity} />{" "}
                </div>{" "}
                <p className="font-medium">{selectedAlert.title}</p>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedAlert.description}
                </p>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Filing Type</Label>{" "}
                <Select defaultValue="str">
                  {" "}
                  <SelectTrigger data-testid="select-sar-type">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="str">STR - Suspicious Transaction Report</SelectItem>{" "}
                    <SelectItem value="stor">STOR - Suspicious Order/Trade Report</SelectItem>{" "}
                    <SelectItem value="other">Other</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Jurisdiction</Label>{" "}
                <Select defaultValue="eu_mica">
                  {" "}
                  <SelectTrigger data-testid="select-sar-jurisdiction">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="eu_mica">EU - MiCA</SelectItem>{" "}
                    <SelectItem value="eu_mar">EU - MAR</SelectItem>{" "}
                    <SelectItem value="uk_fca">UK - FCA</SelectItem>{" "}
                    <SelectItem value="us_fincen">US - FinCEN</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Narrative</Label>{" "}
                <Textarea
                  placeholder="Describe the suspicious activity"
                  className="min-h-[100px]"
                  data-testid="textarea-sar-narrative"
                />{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter className="gap-2">
            {" "}
            <Button
              variant="outline"
              onClick={() => setShowSarDialog(false)}
              data-testid="button-cancel-sar"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button onClick={handleSubmitSar} data-testid="button-submit-sar">
              {" "}
              <Send className="h-4 w-4 mr-2" /> Submit SAR
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={showInvestigationDialog} onOpenChange={setShowInvestigationDialog}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>New Investigation</DialogTitle>{" "}
            <DialogDescription>Open a market abuse investigation case</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Investigation Title</Label>{" "}
              <Input
                placeholder="e.g., Unusual pre-announcement trading pattern"
                data-testid="input-investigation-title"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Priority</Label>{" "}
              <Select defaultValue="medium">
                {" "}
                <SelectTrigger data-testid="select-investigation-priority">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="critical">Critical</SelectItem>{" "}
                  <SelectItem value="high">High</SelectItem>{" "}
                  <SelectItem value="medium">Medium</SelectItem>{" "}
                  <SelectItem value="low">Low</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Description</Label>{" "}
              <Textarea
                placeholder="Describe the suspected market abuse..."
                className="min-h-[80px]"
                data-testid="textarea-investigation-desc"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter className="gap-2">
            {" "}
            <Button variant="outline" onClick={() => setShowInvestigationDialog(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={() => {
                toast({
                  title: "Investigation Created",
                  description: "New investigation case opened.",
                });
                setShowInvestigationDialog(false);
              }}
              data-testid="button-submit-investigation"
            >
              Create Case
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={showInsiderDialog} onOpenChange={setShowInsiderDialog}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Insider List Entry</DialogTitle>{" "}
            <DialogDescription>
              Add a person with access to inside information per MAR Article 18
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Full Name</Label>{" "}
              <Input placeholder="Full legal name" data-testid="input-insider-name" />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Role / Position</Label>{" "}
              <Input
                placeholder="e.g., Chief Financial Officer"
                data-testid="input-insider-role"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Reason for Access</Label>{" "}
              <Textarea
                placeholder="Why this person has access to inside information..."
                data-testid="textarea-insider-reason"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter className="gap-2">
            {" "}
            <Button variant="outline" onClick={() => setShowInsiderDialog(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={() => {
                toast({ title: "Insider Added", description: "Person added to insider list." });
                setShowInsiderDialog(false);
              }}
              data-testid="button-submit-insider"
            >
              Add to List
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isSARDetailOpen} onOpenChange={setIsSARDetailOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <FileWarning className="h-5 w-5" /> SAR Detail — {selectedSAR?.referenceNumber}
            </DialogTitle>{" "}
            <DialogDescription>Suspicious Activity Report filing details</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedSAR && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Filing Type</span>{" "}
                  <p className="font-medium">{selectedSAR.filingType}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Jurisdiction</span>{" "}
                  <p className="font-medium">{selectedSAR.jurisdiction}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Status</span>{" "}
                  <StatusBadge status={selectedSAR.status} />{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Submitted</span>{" "}
                  <p className="font-medium">
                    {selectedSAR.submittedAt
                      ? format(new Date(selectedSAR.submittedAt), "MMM d, yyyy")
                      : "Not submitted"}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              {selectedSAR.narrative && (
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Narrative</span>{" "}
                  <p className="text-sm p-3 rounded-md bg-muted/50">{selectedSAR.narrative}</p>{" "}
                </div>
              )}
              <div className="space-y-1">
                {" "}
                <span className="text-sm text-muted-foreground">Alert Reference</span>{" "}
                <p className="font-mono text-sm">{selectedSAR.alertId}</p>{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsSARDetailOpen(false)}
              data-testid="button-close-sar-detail"
            >
              Close
            </Button>{" "}
            <Button
              onClick={() => {
                if (selectedSAR) {
                  const blob = new Blob([JSON.stringify(selectedSAR, null, 2)], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `SAR_${selectedSAR.referenceNumber}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }
              }}
              data-testid="button-export-sar"
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Configure {configProvider?.name}</DialogTitle>{" "}
            <DialogDescription>API connection settings and alert thresholds</DialogDescription>{" "}
          </DialogHeader>{" "}
          {configProvider && (
            <div className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>API Endpoint</Label>{" "}
                <Input
                  defaultValue={`https://api.${configProvider.provider.replace("_", "")}.com/v2`}
                  data-testid="input-config-endpoint"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Alert Threshold</Label>{" "}
                <Select defaultValue="medium">
                  {" "}
                  <SelectTrigger data-testid="select-config-threshold">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="low">Low — All alerts</SelectItem>{" "}
                    <SelectItem value="medium">Medium — Medium+ severity</SelectItem>{" "}
                    <SelectItem value="high">High — High+ severity only</SelectItem>{" "}
                    <SelectItem value="critical">Critical only</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Sync Frequency</Label>{" "}
                <Select defaultValue="15">
                  {" "}
                  <SelectTrigger data-testid="select-config-frequency">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="5">Every 5 minutes</SelectItem>{" "}
                    <SelectItem value="15">Every 15 minutes</SelectItem>{" "}
                    <SelectItem value="60">Every hour</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter className="gap-2">
            {" "}
            <Button variant="outline" onClick={() => setIsConfigDialogOpen(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={() => {
                toast({
                  title: "Configuration Saved",
                  description: `${configProvider?.name}settings updated`,
                });
                setIsConfigDialogOpen(false);
              }}
              data-testid="button-save-config"
            >
              Save Configuration
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
