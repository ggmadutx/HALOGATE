import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Plus,
  Search,
  Database,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  Eye,
  UserCheck,
  AlertCircle,
  Server,
  Cloud,
  FileText,
  Settings,
  Shield,
  Upload,
  Radar,
  Pause,
  Mail,
  CreditCard,
  Phone,
  MapPin,
  User,
  Hash,
  Fingerprint,
  Activity,
  Globe,
  HardDrive,
  Layers,
  Zap,
  Info,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { z } from "zod";
import { format } from "date-fns";

interface DataSource {
  id: string;
  name: string;
  type: "database" | "cloud_storage" | "file_system" | "api" | "saas";
  connectionStatus: "connected" | "disconnected" | "error";
  lastScanned?: string;
  findingsCount: number;
  description?: string;
}

interface Scan {
  id: string;
  dataSourceId: string;
  dataSourceName: string;
  status: "queued" | "running" | "completed" | "failed";
  startedAt: string;
  completedAt?: string;
  findingsCount: number;
  progress?: number;
}

type ClassificationLevel = "public" | "internal" | "confidential" | "secret";

interface Finding {
  id: string;
  scanId: string;
  dataSourceName: string;
  dataType: string;
  location: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "assigned" | "remediated" | "accepted";
  classification: ClassificationLevel;
  assignedTo?: string;
  description: string;
  discoveredAt: string;
}

interface InventorySyncStatus {
  lastSyncAt?: string;
  syncedCount?: number;
}

type ScanPhase =
  | "idle"
  | "initializing"
  | "connecting"
  | "scanning_databases"
  | "scanning_files"
  | "scanning_cloud"
  | "scanning_apis"
  | "analyzing"
  | "completed";

interface ScanProgress {
  status: "idle" | "scanning" | "completed";
  phase: ScanPhase;
  progress: number;
  currentSource?: string;
  startedAt?: string;
  completedAt?: string;
  duration?: number;
  sourcesScanned: number;
  totalSources: number;
  findingsCount: number;
}

interface DiscoveredSource {
  id: string;
  name: string;
  type: "database" | "file_share" | "cloud_storage" | "api" | "saas";
  connectionStatus: "connected" | "failed" | "pending";
  recordsScanned: number;
  piiFound: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  lastScanned: string;
}

interface PIIPattern {
  type: string;
  icon: typeof Mail;
  count: number;
  locations: string[];
  riskLevel: "low" | "medium" | "high" | "critical";
  recommendation: string;
}

interface ScanFinding {
  id: string;
  source: string;
  dataType: string;
  location: string;
  classification: ClassificationLevel;
  riskLevel: "low" | "medium" | "high" | "critical";
  sampleCount: number;
  recommendation: string;
}

const dataSourceFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["database", "cloud_storage", "file_system", "api", "saas"]),
  description: z.string().optional(),
  connectionString: z.string().optional(),
});

type DataSourceFormValues = z.infer<typeof dataSourceFormSchema>;

const CONNECTION_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  connected: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  disconnected: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
  error: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const SCAN_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  queued: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  running: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  completed: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  failed: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const SEVERITY_COLORS: Record<string, { bg: string; text: string }> = {
  low: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  medium: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  high: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  critical: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const FINDING_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  open: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  assigned: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  remediated: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  accepted: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
};

const CLASSIFICATION_COLORS: Record<
  ClassificationLevel,
  { bg: string; text: string; label: string }
> = {
  public: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
    label: "Public",
  },
  internal: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
    label: "Internal",
  },
  confidential: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
    label: "Confidential",
  },
  secret: {
    bg: "bg-red-500/10 dark:bg-red-500/20",
    text: "text-red-700 dark:text-red-400",
    label: "Secret",
  },
};

const CLASSIFICATION_LEVELS: ClassificationLevel[] = [
  "public",
  "internal",
  "confidential",
  "secret",
];

const PII_CATEGORIES = [
  "Email",
  "Phone",
  "SSN",
  "Credit Card",
  "Address",
  "Name",
  "IP Address",
  "Health Records",
  "Financial Data",
];

const DATA_SOURCE_TYPES = [
  { value: "database", label: "Database", icon: Database },
  { value: "cloud_storage", label: "Cloud Storage", icon: Cloud },
  { value: "file_system", label: "File System", icon: FileText },
  { value: "api", label: "API", icon: Server },
  { value: "saas", label: "SaaS Application", icon: Cloud },
];

function ConnectionStatusBadge({ status }: { status: string }) {
  const colors = CONNECTION_STATUS_COLORS[status] || CONNECTION_STATUS_COLORS.disconnected;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

function ScanStatusBadge({ status }: { status: string }) {
  const colors = SCAN_STATUS_COLORS[status] || SCAN_STATUS_COLORS.queued;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const colors = SEVERITY_COLORS[severity] || SEVERITY_COLORS.medium;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {severity}
    </Badge>
  );
}

function FindingStatusBadge({ status }: { status: string }) {
  const colors = FINDING_STATUS_COLORS[status] || FINDING_STATUS_COLORS.open;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

function ClassificationBadge({ classification }: { classification: ClassificationLevel }) {
  const colors = CLASSIFICATION_COLORS[classification] || CLASSIFICATION_COLORS.internal;
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text}`}
      data-testid={`badge-classification-${classification}`}
    >
      {" "}
      {colors.label}
    </Badge>
  );
}

function ClassificationHeatmap({
  findings,
  dataSources,
}: {
  findings: Finding[];
  dataSources: DataSource[];
}) {
  const heatmapData: Record<string, Record<ClassificationLevel, number>> = {};

  dataSources.forEach((source) => {
    heatmapData[source.name] = {
      public: 0,
      internal: 0,
      confidential: 0,
      secret: 0,
    };
  });

  findings.forEach((finding) => {
    if (heatmapData[finding.dataSourceName]) {
      heatmapData[finding.dataSourceName][finding.classification]++;
    }
  });

  const getHeatColor = (count: number, classification: ClassificationLevel) => {
    if (count === 0) return "bg-muted";
    const intensity = Math.min(count * 20, 100);
    switch (classification) {
      case "public":
        return `bg-green-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/50 dark:bg-green-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/30`;
      case "internal":
        return `bg-blue-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/50 dark:bg-blue-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/30`;
      case "confidential":
        return `bg-yellow-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/50 dark:bg-yellow-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/30`;
      case "secret":
        return `bg-red-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/50 dark:bg-red-${Math.min(Math.ceil(intensity / 20) * 100 + 200, 600)}/30`;
      default:
        return "bg-muted";
    }
  };

  const getCellStyle = (count: number, classification: ClassificationLevel) => {
    if (count === 0) return "bg-muted/30";
    switch (classification) {
      case "public":
        return count > 2
          ? "bg-green-500/40 dark:bg-green-500/30"
          : "bg-green-500/20 dark:bg-green-500/15";
      case "internal":
        return count > 2
          ? "bg-blue-500/40 dark:bg-blue-500/30"
          : "bg-blue-500/20 dark:bg-blue-500/15";
      case "confidential":
        return count > 2
          ? "bg-yellow-500/40 dark:bg-yellow-500/30"
          : "bg-yellow-500/20 dark:bg-yellow-500/15";
      case "secret":
        return count > 2 ? "bg-red-500/40 dark:bg-red-500/30" : "bg-red-500/20 dark:bg-red-500/15";
      default:
        return "bg-muted/30";
    }
  };

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <Shield className="h-5 w-5" /> Classification Heatmap
        </CardTitle>{" "}
        <CardDescription>Data classification distribution</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full" data-testid="table-classification-heatmap">
            {" "}
            <thead>
              {" "}
              <tr>
                {" "}
                <th className="text-left text-sm font-medium text-muted-foreground p-2">
                  Data Source
                </th>{" "}
                {CLASSIFICATION_LEVELS.map((level) => (
                  <th key={level} className="text-center text-sm font-medium p-2">
                    {" "}
                    <ClassificationBadge classification={level} />{" "}
                  </th>
                ))}
              </tr>{" "}
            </thead>{" "}
            <tbody>
              {" "}
              {Object.entries(heatmapData).map(([sourceName, counts]) => (
                <tr
                  key={sourceName}
                  data-testid={`heatmap-row-${sourceName.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  {" "}
                  <td className="text-sm font-medium p-2">{sourceName}</td>{" "}
                  {CLASSIFICATION_LEVELS.map((level) => (
                    <td key={level} className="p-1">
                      {" "}
                      <div
                        className={`h-10 rounded-md flex items-center justify-center text-sm font-medium ${getCellStyle(counts[level], level)}`}
                        data-testid={`heatmap-cell-${sourceName.replace(/\s+/g, "-").toLowerCase()}-${level}`}
                      >
                        {" "}
                        {counts[level] > 0 ? counts[level] : "-"}
                      </div>{" "}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export default function DataDiscovery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [classificationFilter, setClassificationFilter] = useState<string>("all");
  const [isAddSourceDialogOpen, setIsAddSourceDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [selectedTab, setSelectedTab] = useState("scanning");
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState<ScanProgress>({
    status: "idle",
    phase: "idle",
    progress: 0,
    sourcesScanned: 0,
    totalSources: 8,
    findingsCount: 0,
  });
  const [isScanning, setIsScanning] = useState(false);
  const { toast } = useToast();

  const SCAN_PHASES: { phase: ScanPhase; label: string; progressRange: [number, number] }[] = [
    { phase: "initializing", label: "Initializing scan engine...", progressRange: [0, 10] },
    { phase: "connecting", label: "Connecting to data sources...", progressRange: [10, 25] },
    { phase: "scanning_databases", label: "Scanning databases...", progressRange: [25, 45] },
    { phase: "scanning_files", label: "Scanning file shares...", progressRange: [45, 60] },
    { phase: "scanning_cloud", label: "Scanning cloud storage...", progressRange: [60, 75] },
    { phase: "scanning_apis", label: "Scanning API endpoints...", progressRange: [75, 85] },
    { phase: "analyzing", label: "Analyzing patterns...", progressRange: [85, 95] },
    { phase: "completed", label: "Scan completed", progressRange: [95, 100] },
  ];

  const mockDiscoveredSources: DiscoveredSource[] = [
    {
      id: "ds-1",
      name: "Production PostgreSQL",
      type: "database",
      connectionStatus: "connected",
      recordsScanned: 1250000,
      piiFound: 45,
      riskLevel: "high",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-2",
      name: "AWS S3 - Customer Data",
      type: "cloud_storage",
      connectionStatus: "connected",
      recordsScanned: 890000,
      piiFound: 32,
      riskLevel: "critical",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-3",
      name: "Shared Network Drive",
      type: "file_share",
      connectionStatus: "connected",
      recordsScanned: 450000,
      piiFound: 18,
      riskLevel: "medium",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-4",
      name: "Customer API Gateway",
      type: "api",
      connectionStatus: "connected",
      recordsScanned: 320000,
      piiFound: 12,
      riskLevel: "medium",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-5",
      name: "Salesforce CRM",
      type: "saas",
      connectionStatus: "connected",
      recordsScanned: 780000,
      piiFound: 67,
      riskLevel: "high",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-6",
      name: "MongoDB Analytics",
      type: "database",
      connectionStatus: "connected",
      recordsScanned: 560000,
      piiFound: 23,
      riskLevel: "medium",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-7",
      name: "Azure Blob Storage",
      type: "cloud_storage",
      connectionStatus: "failed",
      recordsScanned: 0,
      piiFound: 0,
      riskLevel: "low",
      lastScanned: new Date().toISOString(),
    },
    {
      id: "ds-8",
      name: "Internal REST API",
      type: "api",
      connectionStatus: "connected",
      recordsScanned: 180000,
      piiFound: 8,
      riskLevel: "low",
      lastScanned: new Date().toISOString(),
    },
  ];

  const mockPIIPatterns: PIIPattern[] = [
    {
      type: "Email Addresses",
      icon: Mail,
      count: 45230,
      locations: ["users.email", "contacts.email", "logs.user_email"],
      riskLevel: "high",
      recommendation: "Implement email hashing for non-essential storage",
    },
    {
      type: "Social Security Numbers",
      icon: Hash,
      count: 12450,
      locations: ["employees.ssn", "tax_records.tax_id"],
      riskLevel: "critical",
      recommendation: "Encrypt at rest and implement strict access controls",
    },
    {
      type: "Credit Card Numbers",
      icon: CreditCard,
      count: 8920,
      locations: ["payments.card_number", "exports/transactions.csv"],
      riskLevel: "critical",
      recommendation: "Tokenize card numbers and ensure PCI-DSS compliance",
    },
    {
      type: "Full Names",
      icon: User,
      count: 156780,
      locations: ["customers.full_name", "orders.customer_name"],
      riskLevel: "medium",
      recommendation: "Consider pseudonymization for analytics use cases",
    },
    {
      type: "Physical Addresses",
      icon: MapPin,
      count: 89450,
      locations: ["shipping.address", "customers.billing_address"],
      riskLevel: "high",
      recommendation: "Implement address truncation for non-shipping purposes",
    },
    {
      type: "Phone Numbers",
      icon: Phone,
      count: 67890,
      locations: ["contacts.phone", "support_tickets.callback"],
      riskLevel: "medium",
      recommendation: "Mask phone numbers in logs and non-essential displays",
    },
    {
      type: "IP Addresses",
      icon: Globe,
      count: 2340000,
      locations: ["logs.client_ip", "sessions.source_ip"],
      riskLevel: "low",
      recommendation: "Implement IP anonymization after 30-day retention",
    },
    {
      type: "Biometric Data",
      icon: Fingerprint,
      count: 3400,
      locations: ["auth.fingerprint_hash", "security.face_encoding"],
      riskLevel: "critical",
      recommendation: "Review biometric data handling per GDPR Article 9",
    },
  ];

  const mockScanFindings: ScanFinding[] = [
    {
      id: "sf-1",
      source: "Production PostgreSQL",
      dataType: "Email",
      location: "users.email",
      classification: "confidential",
      riskLevel: "high",
      sampleCount: 15230,
      recommendation: "Apply encryption at rest",
    },
    {
      id: "sf-2",
      source: "AWS S3 - Customer Data",
      dataType: "SSN",
      location: "exports/tax_forms.csv",
      classification: "secret",
      riskLevel: "critical",
      sampleCount: 4500,
      recommendation: "Move to encrypted bucket with IAM restrictions",
    },
    {
      id: "sf-3",
      source: "Salesforce CRM",
      dataType: "Credit Card",
      location: "Opportunity.payment_info",
      classification: "secret",
      riskLevel: "critical",
      sampleCount: 2340,
      recommendation: "Integrate with tokenization service",
    },
    {
      id: "sf-4",
      source: "Shared Network Drive",
      dataType: "Names",
      location: "HR/employee_roster.xlsx",
      classification: "internal",
      riskLevel: "medium",
      sampleCount: 890,
      recommendation: "Apply folder-level access controls",
    },
    {
      id: "sf-5",
      source: "Customer API Gateway",
      dataType: "Phone",
      location: "response.customer.phone",
      classification: "confidential",
      riskLevel: "medium",
      sampleCount: 12000,
      recommendation: "Implement field-level masking",
    },
    {
      id: "sf-6",
      source: "MongoDB Analytics",
      dataType: "IP Address",
      location: "events.user_ip",
      classification: "public",
      riskLevel: "low",
      sampleCount: 890000,
      recommendation: "Apply IP anonymization policy",
    },
    {
      id: "sf-7",
      source: "Production PostgreSQL",
      dataType: "Address",
      location: "customers.shipping_address",
      classification: "confidential",
      riskLevel: "high",
      sampleCount: 34500,
      recommendation: "Truncate addresses after order fulfillment",
    },
    {
      id: "sf-8",
      source: "AWS S3 - Customer Data",
      dataType: "Health Records",
      location: "medical/claims.json",
      classification: "secret",
      riskLevel: "critical",
      sampleCount: 780,
      recommendation: "Ensure HIPAA compliance and audit logging",
    },
  ];

  const {
    data: dataSources,
    isLoading: sourcesLoading,
    isError: sourcesError,
  } = useQuery<DataSource[]>({
    queryKey: ["/api/data-discovery/sources"],
  });

  const {
    data: scans,
    isLoading: scansLoading,
    isError: scansError,
  } = useQuery<Scan[]>({
    queryKey: ["/api/data-discovery/scans"],
  });

  const {
    data: findings,
    isLoading: findingsLoading,
    isError: findingsError,
  } = useQuery<Finding[]>({
    queryKey: ["/api/data-discovery/findings"],
  });

  const { data: syncStatus } = useQuery<InventorySyncStatus>({
    queryKey: ["/api/data-discovery/sync-status"],
  });

  const form = useForm<DataSourceFormValues>({
    resolver: zodResolver(dataSourceFormSchema),
    defaultValues: {
      name: "",
      type: "database",
      connectionString: "",
    },
  });

  const createSourceMutation = useMutation({
    mutationFn: async (data: DataSourceFormValues) => {
      return apiRequest("POST", "/api/data-discovery/sources", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-discovery/sources"] });
      setIsAddSourceDialogOpen(false);
      form.reset();
      toast({ title: "Data source added successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to add data source",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const triggerScanMutation = useMutation({
    mutationFn: async (sourceId: string) => {
      return apiRequest("POST", `/api/data-discovery/sources/${sourceId}/scan`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-discovery/scans"] });
      toast({ title: "Scan started successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to start scan", description: error?.message, variant: "destructive" });
    },
  });

  const assignFindingMutation = useMutation({
    mutationFn: async ({ findingId, assignee }: { findingId: string; assignee: string }) => {
      return apiRequest("PATCH", `/api/data-discovery/findings/${findingId}`, {
        assignedTo: assignee,
        status: "assigned",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-discovery/findings"] });
      setIsAssignDialogOpen(false);
      setSelectedFinding(null);
      toast({ title: "Finding assigned successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to assign finding",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const updateClassificationMutation = useMutation({
    mutationFn: async ({
      findingId,
      classification,
    }: {
      findingId: string;
      classification: ClassificationLevel;
    }) => {
      return apiRequest("PATCH", `/api/data-discovery/findings/${findingId}`, { classification });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-discovery/findings"] });
      toast({ title: "Classification updated successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update classification",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const syncInventoryMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/data-discovery/sync-inventory");
    },
    onSuccess: () => {
      const now = new Date().toISOString();
      setLastSyncAt(now);
      queryClient.invalidateQueries({ queryKey: ["/api/data-discovery/sync-status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/data-inventory"] });
      toast({
        title: "Sync completed successfully",
        description: "Findings have been synced to Data Inventory",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to sync to Data Inventory",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const mockDataSources: DataSource[] = dataSources || [];
  const mockScans: Scan[] = scans || [];
  const mockFindings: Finding[] = findings || [];

  const classificationStats = {
    public: mockFindings.filter((f) => f.classification === "public").length,
    internal: mockFindings.filter((f) => f.classification === "internal").length,
    confidential: mockFindings.filter((f) => f.classification === "confidential").length,
    secret: mockFindings.filter((f) => f.classification === "secret").length,
  };

  const stats = {
    sources: mockDataSources.length,
    connected: mockDataSources.filter((s) => s.connectionStatus === "connected").length,
    openFindings: mockFindings.filter((f) => f.status === "open").length,
    criticalFindings: mockFindings.filter(
      (f) => f.severity === "critical" && f.status !== "remediated",
    ).length,
  };

  const filteredFindings = mockFindings.filter((finding) => {
    const matchesSearch =
      finding.dataType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      finding.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      finding.dataSourceName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === "all" || finding.severity === severityFilter;
    const matchesStatus = statusFilter === "all" || finding.status === statusFilter;
    const matchesClassification =
      classificationFilter === "all" || finding.classification === classificationFilter;
    return matchesSearch && matchesSeverity && matchesStatus && matchesClassification;
  });

  const handleTriggerScan = (sourceId: string) => {
    triggerScanMutation.mutate(sourceId);
  };

  const openAssignDialog = (finding: Finding) => {
    setSelectedFinding(finding);
    setIsAssignDialogOpen(true);
  };

  const openDetailDialog = (finding: Finding) => {
    setSelectedFinding(finding);
    setIsDetailDialogOpen(true);
  };

  const handleClassificationChange = (findingId: string, classification: ClassificationLevel) => {
    updateClassificationMutation.mutate({ findingId, classification });
  };

  const startMockScan = () => {
    if (isScanning) return;

    setIsScanning(true);
    setScanProgress({
      status: "scanning",
      phase: "initializing",
      progress: 0,
      startedAt: new Date().toISOString(),
      sourcesScanned: 0,
      totalSources: 8,
      findingsCount: 0,
    });

    toast({ title: "Scan started", description: "Scanning all configured data sources..." });

    let phaseIndex = 0;
    let currentProgress = 0;

    const interval = setInterval(() => {
      if (phaseIndex >= SCAN_PHASES.length - 1) {
        const completedAt = new Date().toISOString();
        const startedAt = scanProgress.startedAt || new Date().toISOString();
        const durationMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();

        setScanProgress((prev) => ({
          ...prev,
          status: "completed",
          phase: "completed",
          progress: 100,
          completedAt,
          duration: Math.round(durationMs / 1000),
          sourcesScanned: 8,
          findingsCount: mockScanFindings.length,
        }));
        setIsScanning(false);
        clearInterval(interval);

        toast({
          title: "Scan completed",
          description: `Found${mockScanFindings.length}sensitive data findings across 8`,
        });
        return;
      }

      const phase = SCAN_PHASES[phaseIndex];
      const nextPhase = SCAN_PHASES[phaseIndex + 1];

      if (currentProgress >= phase.progressRange[1]) {
        phaseIndex++;
        if (phaseIndex < SCAN_PHASES.length) {
          const newPhase = SCAN_PHASES[phaseIndex];
          setScanProgress((prev) => ({
            ...prev,
            phase: newPhase.phase,
            currentSource:
              mockDiscoveredSources[Math.min(phaseIndex, mockDiscoveredSources.length - 1)]?.name,
            sourcesScanned: Math.min(phaseIndex, 8),
            findingsCount: Math.floor(phaseIndex * 1.2),
          }));
        }
      }

      currentProgress = Math.min(
        currentProgress + Math.random() * 3 + 1,
        nextPhase?.progressRange[0] || 100,
      );
      setScanProgress((prev) => ({ ...prev, progress: Math.round(currentProgress) }));
    }, 300);
  };

  const stopMockScan = () => {
    setIsScanning(false);
    setScanProgress((prev) => ({
      ...prev,
      status: "idle",
      phase: "idle",
    }));
    toast({ title: "Scan stopped", description: "Data discovery scan has been stopped" });
  };

  const getSourceTypeIcon = (type: DiscoveredSource["type"]) => {
    switch (type) {
      case "database":
        return Database;
      case "file_share":
        return HardDrive;
      case "cloud_storage":
        return Cloud;
      case "api":
        return Server;
      case "saas":
        return Layers;
      default:
        return Database;
    }
  };

  const getRiskBadgeColor = (risk: "low" | "medium" | "high" | "critical") => {
    switch (risk) {
      case "low":
        return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "medium":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "high":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400";
      case "critical":
        return "bg-red-500/10 text-red-700 dark:text-red-400";
    }
  };

  const displaySyncTime = lastSyncAt || syncStatus?.lastSyncAt;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Data Discovery
          </h1>{" "}
          <p className="text-muted-foreground">Scan and discover sensitive data</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Button
            variant="outline"
            onClick={() => syncInventoryMutation.mutate()}
            disabled={syncInventoryMutation.isPending}
            data-testid="button-sync-inventory"
          >
            {" "}
            {syncInventoryMutation.isPending ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Upload className="h-4 w-4 mr-2" />
            )}
            Sync to Data Inventory
          </Button>{" "}
          <Button onClick={() => setIsAddSourceDialogOpen(true)} data-testid="button-add-source">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Data Source
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {displaySyncTime && (
        <div className="text-sm text-muted-foreground" data-testid="text-last-sync">
          {" "}
          Last synced to Data Inventory:{" "}
          {format(new Date(displaySyncTime), "MMM d, yyyy 'at' h:mm a")}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Data Sources</CardTitle>{" "}
            <Database className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-sources">
              {stats.sources}
            </div>{" "}
            <p className="text-xs text-muted-foreground">{stats.connected} connected</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Open Findings</CardTitle>{" "}
            <AlertCircle className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-open-findings">
              {stats.openFindings}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Require attention</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-critical-findings">
              {stats.criticalFindings}
            </div>{" "}
            <p className="text-xs text-muted-foreground">High priority</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Classification Distribution</CardTitle>{" "}
            <Shield className="h-4 w-4 text-blue-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="flex items-center gap-1 flex-wrap"
              data-testid="classification-distribution"
            >
              {" "}
              <Badge
                variant="outline"
                className="bg-green-500/10 text-green-700 dark:text-green-400 text-xs"
              >
                {" "}
                P: {classificationStats.public}
              </Badge>{" "}
              <Badge
                variant="outline"
                className="bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs"
              >
                {" "}
                I: {classificationStats.internal}
              </Badge>{" "}
              <Badge
                variant="outline"
                className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 text-xs"
              >
                {" "}
                C: {classificationStats.confidential}
              </Badge>{" "}
              <Badge
                variant="outline"
                className="bg-red-500/10 text-red-700 dark:text-red-400 text-xs"
              >
                {" "}
                S: {classificationStats.secret}
              </Badge>{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">By classification level</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="scanning" data-testid="tab-scanning">
            {" "}
            <Radar className="h-4 w-4 mr-1" /> Scanning
          </TabsTrigger>{" "}
          <TabsTrigger value="sources" data-testid="tab-sources">
            Data Sources
          </TabsTrigger>{" "}
          <TabsTrigger value="scans" data-testid="tab-scans">
            Scan History
          </TabsTrigger>{" "}
          <TabsTrigger value="findings" data-testid="tab-findings">
            Findings
          </TabsTrigger>{" "}
          <TabsTrigger value="heatmap" data-testid="tab-heatmap">
            Heatmap
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="scanning" className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Radar className="h-5 w-5" /> Data Discovery Scanner
                  </CardTitle>{" "}
                  <CardDescription>Scan your data sources to discover</CardDescription>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  {scanProgress.status === "scanning" ? (
                    <Button variant="outline" onClick={stopMockScan} data-testid="button-stop-scan">
                      {" "}
                      <Pause className="h-4 w-4 mr-2" /> Stop Scan
                    </Button>
                  ) : (
                    <Button onClick={startMockScan} data-testid="button-start-scan">
                      {" "}
                      <Play className="h-4 w-4 mr-2" /> Start Scan
                    </Button>
                  )}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    <Activity className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-sm font-medium">Scan Status</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2" data-testid="text-scan-status">
                    {" "}
                    {scanProgress.status === "idle" && (
                      <>
                        {" "}
                        <div className="h-3 w-3 rounded-full bg-gray-400" />{" "}
                        <span className="font-medium">Idle</span>{" "}
                      </>
                    )}
                    {scanProgress.status === "scanning" && (
                      <>
                        {" "}
                        <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse" />{" "}
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          Scanning
                        </span>{" "}
                      </>
                    )}
                    {scanProgress.status === "completed" && (
                      <>
                        {" "}
                        <div className="h-3 w-3 rounded-full bg-green-500" />{" "}
                        <span className="font-medium text-green-600 dark:text-green-400">
                          Completed
                        </span>{" "}
                      </>
                    )}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-sm font-medium">Last Scan</span>{" "}
                  </div>{" "}
                  <div data-testid="text-last-scan-date">
                    {" "}
                    {scanProgress.completedAt ? (
                      <div>
                        {" "}
                        <p className="font-medium">
                          {format(new Date(scanProgress.completedAt), "MMM d, yyyy 'at' h:mm a")}
                        </p>{" "}
                        {scanProgress.duration && (
                          <p className="text-sm text-muted-foreground">
                            Duration: {scanProgress.duration}s
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">No scans completed yet</span>
                    )}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    <Zap className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-sm font-medium">Findings</span>{" "}
                  </div>{" "}
                  <div data-testid="text-findings-count">
                    {" "}
                    <p className="text-2xl font-bold">
                      {" "}
                      {scanProgress.status === "completed"
                        ? mockScanFindings.length
                        : scanProgress.findingsCount}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Sensitive data items found</p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {scanProgress.status === "scanning" && (
                <div
                  className="space-y-3 p-4 border rounded-md bg-muted/30"
                  data-testid="scan-progress-container"
                >
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />{" "}
                      <span className="font-medium">
                        {" "}
                        {SCAN_PHASES.find((p) => p.phase === scanProgress.phase)?.label ||
                          "Scanning..."}
                      </span>{" "}
                    </div>{" "}
                    <span
                      className="text-sm text-muted-foreground"
                      data-testid="text-scan-progress"
                    >
                      {" "}
                      {scanProgress.progress}%
                    </span>{" "}
                  </div>{" "}
                  <Progress
                    value={scanProgress.progress}
                    className="h-2"
                    data-testid="progress-scan"
                  />{" "}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                    {" "}
                    <span data-testid="text-sources-scanned">
                      Sources scanned: {scanProgress.sourcesScanned}/{scanProgress.totalSources}
                    </span>{" "}
                    {scanProgress.currentSource && (
                      <span data-testid="text-current-source">
                        Currently scanning: {scanProgress.currentSource}
                      </span>
                    )}
                  </div>{" "}
                </div>
              )}
              {scanProgress.status === "completed" && (
                <Card className="border-emerald-500/20 bg-emerald-500/5">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                          <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-emerald-900 dark:text-emerald-400">
                            Discovery Affirmation Ready
                          </p>
                          <p className="text-sm text-emerald-700/70 dark:text-emerald-500/70">
                            Anchor this scan to Bitcoin to prove PII inventory integrity for
                            auditors.
                          </p>
                        </div>
                      </div>
                      <Button
                        className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                        onClick={() => {
                          toast({
                            title: "Anchoring Scan Report",
                            description: "Generating Bitcoin Merkle proof for PII inventory...",
                          });
                        }}
                      >
                        <Lock className="h-4 w-4" />
                        Anchor Report to Blockchain
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>{" "}
          </Card>{" "}
          {(scanProgress.status === "completed" || scanProgress.status === "idle") && (
            <>
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Database className="h-5 w-5" /> Discovered Data Sources
                  </CardTitle>{" "}
                  <CardDescription>
                    Data sources scanned for sensitive information
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3" data-testid="discovered-sources-list">
                    {" "}
                    {mockDiscoveredSources.map((source) => {
                      const SourceIcon = getSourceTypeIcon(source.type);
                      return (
                        <div
                          key={source.id}
                          className="flex items-center justify-between gap-4 p-4 border rounded-md"
                          data-testid={`discovered-source-${source.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                              {" "}
                              <SourceIcon className="h-5 w-5 text-muted-foreground" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{source.name}</p>{" "}
                              <p className="text-sm text-muted-foreground capitalize">
                                {source.type.replace(/_/g, " ")}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-4 flex-wrap">
                            {" "}
                            <div className="text-right">
                              {" "}
                              <p className="text-sm font-medium">
                                {source.recordsScanned.toLocaleString()} records
                              </p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {source.piiFound} PII items found
                              </p>{" "}
                            </div>{" "}
                            <Badge
                              variant="outline"
                              className={getRiskBadgeColor(source.riskLevel)}
                              data-testid={`badge-risk-${source.id}`}
                            >
                              {" "}
                              {source.riskLevel}
                            </Badge>{" "}
                            <Badge
                              variant="outline"
                              className={
                                source.connectionStatus === "connected"
                                  ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                  : source.connectionStatus === "failed"
                                    ? "bg-red-500/10 text-red-700 dark:text-red-400"
                                    : "bg-gray-500/10 text-gray-700 dark:text-gray-400"
                              }
                              data-testid={`badge-connection-${source.id}`}
                            >
                              {" "}
                              {source.connectionStatus}
                            </Badge>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Fingerprint className="h-5 w-5" /> PII Patterns Detected
                  </CardTitle>{" "}
                  <CardDescription>
                    Personal identifiable information found by category
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
                    data-testid="pii-patterns-grid"
                  >
                    {" "}
                    {mockPIIPatterns.map((pattern) => {
                      const PatternIcon = pattern.icon;
                      return (
                        <div
                          key={pattern.type}
                          className="p-4 border rounded-md space-y-3"
                          data-testid={`pii-pattern-${pattern.type.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {" "}
                          <div className="flex items-center justify-between gap-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <PatternIcon className="h-4 w-4 text-muted-foreground" />{" "}
                              <span className="font-medium text-sm">{pattern.type}</span>{" "}
                            </div>{" "}
                            <Badge
                              variant="outline"
                              className={getRiskBadgeColor(pattern.riskLevel)}
                            >
                              {" "}
                              {pattern.riskLevel}
                            </Badge>{" "}
                          </div>{" "}
                          <p className="text-2xl font-bold">{pattern.count.toLocaleString()}</p>{" "}
                          <div className="space-y-1">
                            {" "}
                            <p className="text-xs text-muted-foreground font-medium">
                              Locations:
                            </p>{" "}
                            <div className="flex flex-wrap gap-1">
                              {" "}
                              {pattern.locations.slice(0, 2).map((loc, i) => (
                                <Badge key={i} variant="secondary" className="text-xs font-mono">
                                  {" "}
                                  {loc}
                                </Badge>
                              ))}
                              {pattern.locations.length > 2 && (
                                <Badge variant="secondary" className="text-xs">
                                  {" "}
                                  +{pattern.locations.length - 2} more
                                </Badge>
                              )}
                            </div>{" "}
                          </div>{" "}
                          <div className="pt-2 border-t">
                            {" "}
                            <div className="flex items-start gap-1">
                              {" "}
                              <Info className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" />{" "}
                              <p className="text-xs text-muted-foreground">
                                {pattern.recommendation}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-5 w-5" /> Sensitive Data Findings
                  </CardTitle>{" "}
                  <CardDescription>
                    Detailed findings with location, classification
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Table data-testid="scan-findings-table">
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Source</TableHead> <TableHead>Data Type</TableHead>{" "}
                        <TableHead>Location</TableHead> <TableHead>Classification</TableHead>{" "}
                        <TableHead>Risk Level</TableHead> <TableHead>Sample Count</TableHead>{" "}
                        <TableHead>Recommendation</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {mockScanFindings.map((finding) => (
                        <TableRow key={finding.id} data-testid={`row-scan-finding-${finding.id}`}>
                          {" "}
                          <TableCell className="font-medium">{finding.source}</TableCell>{" "}
                          <TableCell>{finding.dataType}</TableCell>{" "}
                          <TableCell className="font-mono text-sm">{finding.location}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <ClassificationBadge classification={finding.classification} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="outline"
                              className={getRiskBadgeColor(finding.riskLevel)}
                            >
                              {" "}
                              {finding.riskLevel}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>{finding.sampleCount.toLocaleString()}</TableCell>{" "}
                          <TableCell className="max-w-[200px]">
                            {" "}
                            <span className="text-sm text-muted-foreground">
                              {finding.recommendation}
                            </span>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </>
          )}
        </TabsContent>{" "}
        <TabsContent value="sources" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Connected Data Sources</CardTitle>{" "}
              <CardDescription>Systems configured for data discovery scanning</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {sourcesLoading ? (
                <div className="space-y-2">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {mockDataSources.map((source) => {
                    const TypeIcon =
                      DATA_SOURCE_TYPES.find((t) => t.value === source.type)?.icon || Database;
                    return (
                      <div
                        key={source.id}
                        className="flex items-center justify-between gap-4 p-4 border rounded-md"
                        data-testid={`card-source-${source.id}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                            {" "}
                            <TypeIcon className="h-5 w-5 text-muted-foreground" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="font-medium">{source.name}</p>{" "}
                            <p className="text-sm text-muted-foreground capitalize">
                              {source.type.replace(/_/g, " ")}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4">
                          {" "}
                          <div className="text-right">
                            {" "}
                            <ConnectionStatusBadge status={source.connectionStatus} />{" "}
                            {source.lastScanned && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {" "}
                                Last scan: {format(new Date(source.lastScanned), "MMM d, yyyy")}
                              </p>
                            )}
                          </div>{" "}
                          <div className="flex items-center gap-1">
                            {" "}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleTriggerScan(source.id)}
                              disabled={
                                source.connectionStatus !== "connected" ||
                                triggerScanMutation.isPending
                              }
                              data-testid={`button-scan-${source.id}`}
                            >
                              {" "}
                              <Play className="h-4 w-4 mr-1" /> Scan
                            </Button>{" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-settings-${source.id}`}
                              aria-label="Settings"
                              onClick={() =>
                                toast({
                                  title: "Data Source Settings",
                                  description: `Configure settings for${source.name}`,
                                })
                              }
                            >
                              {" "}
                              <Settings className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="scans" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Scan History</CardTitle>{" "}
              <CardDescription>Recent and ongoing data discovery scans</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Data Source</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Started</TableHead> <TableHead>Completed</TableHead>{" "}
                    <TableHead>Findings</TableHead> <TableHead>Progress</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {mockScans.length > 0 ? (
                    mockScans.map((scan) => (
                      <TableRow key={scan.id} data-testid={`row-scan-${scan.id}`}>
                        {" "}
                        <TableCell className="font-medium">{scan.dataSourceName}</TableCell>{" "}
                        <TableCell>
                          <ScanStatusBadge status={scan.status} />
                        </TableCell>{" "}
                        <TableCell>{format(new Date(scan.startedAt), "MMM d, HH:mm")}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          {scan.completedAt
                            ? format(new Date(scan.completedAt), "MMM d, HH:mm")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell>{scan.findingsCount}</TableCell>{" "}
                        <TableCell className="w-[120px]">
                          {" "}
                          {scan.status === "running" ? (
                            <div className="flex items-center gap-2">
                              {" "}
                              <Progress value={scan.progress || 0} className="h-2 flex-1" />{" "}
                              <span className="text-xs text-muted-foreground">
                                {scan.progress}%
                              </span>{" "}
                            </div>
                          ) : scan.status === "completed" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : scan.status === "queued" ? (
                            <Clock className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No scans found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="findings" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Data Findings</CardTitle>{" "}
              <CardDescription>
                Discovered sensitive data requiring remediation
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {" "}
                <div className="relative flex-1 min-w-[200px]">
                  {" "}
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                  <Input
                    placeholder="Search findings..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search-findings"
                  />{" "}
                </div>{" "}
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  {" "}
                  <SelectTrigger className="w-[130px]" data-testid="filter-severity">
                    {" "}
                    <SelectValue placeholder="Severity" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Severity</SelectItem>{" "}
                    <SelectItem value="critical">Critical</SelectItem>{" "}
                    <SelectItem value="high">High</SelectItem>{" "}
                    <SelectItem value="medium">Medium</SelectItem>{" "}
                    <SelectItem value="low">Low</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  {" "}
                  <SelectTrigger className="w-[130px]" data-testid="filter-status">
                    {" "}
                    <SelectValue placeholder="Status" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Status</SelectItem>{" "}
                    <SelectItem value="open">Open</SelectItem>{" "}
                    <SelectItem value="assigned">Assigned</SelectItem>{" "}
                    <SelectItem value="remediated">Remediated</SelectItem>{" "}
                    <SelectItem value="accepted">Accepted</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={classificationFilter} onValueChange={setClassificationFilter}>
                  {" "}
                  <SelectTrigger className="w-[150px]" data-testid="filter-classification">
                    {" "}
                    <SelectValue placeholder="Classification" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Classifications</SelectItem>{" "}
                    <SelectItem value="public">Public</SelectItem>{" "}
                    <SelectItem value="internal">Internal</SelectItem>{" "}
                    <SelectItem value="confidential">Confidential</SelectItem>{" "}
                    <SelectItem value="secret">Secret</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Data Type</TableHead> <TableHead>Location</TableHead>{" "}
                    <TableHead>Source</TableHead> <TableHead>Classification</TableHead>{" "}
                    <TableHead>Severity</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredFindings.length > 0 ? (
                    filteredFindings.map((finding) => (
                      <TableRow key={finding.id} data-testid={`row-finding-${finding.id}`}>
                        {" "}
                        <TableCell className="font-medium">{finding.dataType}</TableCell>{" "}
                        <TableCell className="font-mono text-sm">{finding.location}</TableCell>{" "}
                        <TableCell>{finding.dataSourceName}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Select
                            value={finding.classification}
                            onValueChange={(value) =>
                              handleClassificationChange(finding.id, value as ClassificationLevel)
                            }
                          >
                            {" "}
                            <SelectTrigger
                              className="w-[130px] h-8"
                              data-testid={`select-classification-${finding.id}`}
                            >
                              {" "}
                              <SelectValue>
                                {" "}
                                <ClassificationBadge classification={finding.classification} />{" "}
                              </SelectValue>{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="public">
                                {" "}
                                <ClassificationBadge classification="public" />{" "}
                              </SelectItem>{" "}
                              <SelectItem value="internal">
                                {" "}
                                <ClassificationBadge classification="internal" />{" "}
                              </SelectItem>{" "}
                              <SelectItem value="confidential">
                                {" "}
                                <ClassificationBadge classification="confidential" />{" "}
                              </SelectItem>{" "}
                              <SelectItem value="secret">
                                {" "}
                                <ClassificationBadge classification="secret" />{" "}
                              </SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          <SeverityBadge severity={finding.severity} />
                        </TableCell>{" "}
                        <TableCell>
                          <FindingStatusBadge status={finding.status} />
                        </TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <div className="flex items-center justify-end gap-1">
                            {" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openAssignDialog(finding)}
                              disabled={finding.status === "remediated"}
                              data-testid={`button-assign-${finding.id}`}
                            >
                              {" "}
                              <UserCheck className="h-4 w-4" />{" "}
                            </Button>{" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openDetailDialog(finding)}
                              data-testid={`button-view-${finding.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No findings found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="heatmap" className="space-y-4">
          {" "}
          <ClassificationHeatmap findings={mockFindings} dataSources={mockDataSources} />{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>PII Categories Detected</CardTitle>{" "}
              <CardDescription>
                Types of personally identifiable information found
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
                data-testid="pii-categories-grid"
              >
                {" "}
                {PII_CATEGORIES.map((category) => {
                  const count = mockFindings.filter((f) => f.dataType === category).length;
                  return (
                    <div
                      key={category}
                      className="p-3 border rounded-md text-center"
                      data-testid={`pii-category-${category.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {" "}
                      <p className="text-lg font-bold">{count}</p>{" "}
                      <p className="text-sm text-muted-foreground">{category}</p>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isAddSourceDialogOpen} onOpenChange={setIsAddSourceDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Data Source</DialogTitle>{" "}
            <DialogDescription>
              Configure a new data source for discovery scanning
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form
              onSubmit={form.handleSubmit((data) => createSourceMutation.mutate(data))}
              className="space-y-4"
            >
              {" "}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Production Database"
                        {...field}
                        data-testid="input-source-name"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Connection Type</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-source-type">
                          {" "}
                          <SelectValue placeholder="Select type" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {DATA_SOURCE_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description (optional)</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Brief description of this data source..."
                        {...field}
                        data-testid="input-source-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="connectionString"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Connection String (optional)</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        type="password"
                        placeholder="Connection details..."
                        {...field}
                        data-testid="input-connection-string"
                      />{" "}
                    </FormControl>{" "}
                    <FormDescription>Credentials are encrypted at rest</FormDescription>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddSourceDialogOpen(false)}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createSourceMutation.isPending}
                  data-testid="button-submit-source"
                >
                  {" "}
                  {createSourceMutation.isPending ? "Adding..." : "Add Source"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        {" "}
        <DialogContent className="max-w-sm">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Assign Finding</DialogTitle>{" "}
            <DialogDescription>
              Assign this finding to a team member for remediation
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div>
              {" "}
              <p className="text-sm font-medium">Finding</p>{" "}
              <p className="text-sm text-muted-foreground">{selectedFinding?.description}</p>{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="text-sm font-medium">Assign To</label>{" "}
              <Select>
                {" "}
                <SelectTrigger data-testid="select-assignee">
                  {" "}
                  <SelectValue placeholder="Select team member" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="john">John Doe</SelectItem>{" "}
                  <SelectItem value="jane">Jane Smith</SelectItem>{" "}
                  <SelectItem value="bob">Bob Johnson</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={() =>
                selectedFinding &&
                assignFindingMutation.mutate({ findingId: selectedFinding.id, assignee: "john" })
              }
              disabled={assignFindingMutation.isPending}
              data-testid="button-confirm-assign"
            >
              {" "}
              {assignFindingMutation.isPending ? "Assigning..." : "Assign"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Finding Details</DialogTitle>{" "}
            <DialogDescription>Detailed information about this data finding</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedFinding && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Data Type</p>{" "}
                  <p className="font-medium">{selectedFinding.dataType}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Data Source</p>{" "}
                  <p className="font-medium">{selectedFinding.dataSourceName}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Location</p>{" "}
                  <p className="font-mono text-sm">{selectedFinding.location}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Discovered</p>{" "}
                  <p>{format(new Date(selectedFinding.discoveredAt), "MMM d, yyyy")}</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap items-center gap-2">
                {" "}
                <SeverityBadge severity={selectedFinding.severity} />{" "}
                <FindingStatusBadge status={selectedFinding.status} />{" "}
                <ClassificationBadge classification={selectedFinding.classification} />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm font-medium text-muted-foreground mb-1">Description</p>{" "}
                <p className="text-sm">{selectedFinding.description}</p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Update Classification
                </p>{" "}
                <Select
                  value={selectedFinding.classification}
                  onValueChange={(value) => {
                    handleClassificationChange(selectedFinding.id, value as ClassificationLevel);
                    setSelectedFinding({
                      ...selectedFinding,
                      classification: value as ClassificationLevel,
                    });
                  }}
                >
                  {" "}
                  <SelectTrigger className="w-full" data-testid="select-detail-classification">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="public">Public - Publicly available data</SelectItem>{" "}
                    <SelectItem value="internal">Internal - Internal use only</SelectItem>{" "}
                    <SelectItem value="confidential">Confidential - Restricted access</SelectItem>{" "}
                    <SelectItem value="secret">Secret - Highly sensitive data</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              {selectedFinding.assignedTo && (
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Assigned To</p>{" "}
                  <p>{selectedFinding.assignedTo}</p>{" "}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Close
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
