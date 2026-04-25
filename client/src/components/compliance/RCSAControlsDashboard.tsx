import { useState, useMemo, Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Eye,
  FileWarning,
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Filter,
  Edit,
  Download,
  Settings,
  CheckCircle2,
  Clock,
  Circle,
  Network,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import RCSAControlEditDialog from "./RCSAControlEditDialog";
import RCSAControlExportDialog from "./RCSAControlExportDialog";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import { EmptyState } from "@/components/ui/EmptyState";

interface RCSARiskScoring {
  inherentLikelihood: number;
  inherentImpact: number;
  controlEffectiveness: number;
  residualLikelihood: number;
  residualImpact: number;
}

interface RCSAControlStatement {
  who: string;
  what: string;
  when: string;
  how: string;
  evidence: string[];
}

interface RCSAControl {
  controlId: string;
  framework: string;
  frameworkVersion: string;
  category: string;
  subcategory: string;
  title: string;
  description?: string;
  controlType: "preventive" | "detective" | "corrective" | "directive";
  riskScoring: RCSARiskScoring;
  priority: "critical" | "high" | "medium" | "low";
  controlOwner: string;
  frequency: string;
  automationLevel: string;
  maturityLevel: string;
  controlStatement: RCSAControlStatement;
}

interface OrgRCSAControl {
  id: string;
  orgProfileId: string;
  baseControlId: string;
  controlStatement?: RCSAControlStatement;
  riskScoring?: RCSARiskScoring;
  controlOwner?: string;
  frequency?: string;
  testProcedures?: string[];
  implementationStatus?: "not_started" | "in_progress" | "implemented" | "tested";
  notes?: string;
}

interface RCSAStats {
  byFramework: Record<string, number>;
  byType: Record<string, number>;
  byPriority: Record<string, number>;
  riskLevels: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
}

interface FrameworkItem {
  name: string;
  count: number;
}

interface ControlsResponse {
  controls: RCSAControl[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface OrgControlsResponse {
  controls: OrgRCSAControl[];
  total: number;
}

interface RCSAControlsDashboardProps {
  orgProfileId: string;
}

const CHART_COLORS = [
  "hsl(166, 100%, 70%)",
  "hsl(200, 80%, 60%)",
  "hsl(45, 85%, 72%)",
  "hsl(280, 60%, 65%)",
  "hsl(120, 50%, 55%)",
  "hsl(340, 70%, 60%)",
  "hsl(30, 80%, 60%)",
  "hsl(190, 70%, 55%)",
  "hsl(260, 55%, 60%)",
  "hsl(160, 60%, 50%)",
  "hsl(20, 75%, 58%)",
  "hsl(220, 65%, 58%)",
  "hsl(100, 55%, 52%)",
  "hsl(310, 60%, 58%)",
];

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: typeof Shield;
  variant?: "default" | "critical" | "high" | "medium" | "low";
}) {
  const variantStyles = {
    default: "text-foreground",
    critical: "text-red-500 dark:text-red-400",
    high: "text-orange-500 dark:text-orange-400",
    medium: "text-yellow-500 dark:text-yellow-400",
    low: "text-green-500 dark:text-green-400",
  };

  return (
    <Card data-testid={`stat-card-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${variantStyles[variant]}`} />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${variantStyles[variant]}`}>{value}</div>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
}

function ControlTypeBadge({ type }: { type: RCSAControl["controlType"] }) {
  const styles = {
    preventive: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    detective: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    corrective: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    directive: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  };

  return (
    <Badge variant="outline" className={styles[type]} data-testid={`badge-type-${type}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: RCSAControl["priority"] }) {
  const styles = {
    critical: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    high: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    low: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  };

  return (
    <Badge
      variant="outline"
      className={styles[priority]}
      data-testid={`badge-priority-${priority}`}
    >
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  );
}

function ImplementationStatusBadge({ status }: { status: OrgRCSAControl["implementationStatus"] }) {
  const config = {
    not_started: {
      label: "Not Started",
      icon: Circle,
      className: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
    },
    in_progress: {
      label: "In Progress",
      icon: Clock,
      className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    implemented: {
      label: "Implemented",
      icon: CheckCircle2,
      className: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    },
    tested: {
      label: "Tested",
      icon: FlaskConical,
      className: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    },
  };

  const { label, icon: StatusIcon, className } = config[status || "not_started"];

  return (
    <Badge variant="outline" className={className} data-testid={`badge-status-${status}`}>
      <StatusIcon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
}

function RiskScoreBadge({ score, label }: { score: number; label: string }) {
  const getColor = (s: number) => {
    if (s <= 5) return "bg-green-500/10 text-green-600 dark:text-green-400";
    if (s <= 10) return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400";
    if (s <= 15) return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
    return "bg-red-500/10 text-red-600 dark:text-red-400";
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getColor(score)}`}
      data-testid={`risk-score-${label}`}
    >
      {score}
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6" data-testid="loading-skeleton">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="border-destructive/50" data-testid="error-state">
      <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <div className="text-center">
          <h3 className="font-semibold text-lg">Failed to Load Controls</h3>
          <p className="text-muted-foreground text-sm">{message}</p>
        </div>
        <Button onClick={onRetry} variant="outline" data-testid="button-retry">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </CardContent>
    </Card>
  );
}

export default function RCSAControlsDashboard({ orgProfileId }: RCSAControlsDashboardProps) {
  const [framework, setFramework] = useState<string>("all");
  const [controlType, setControlType] = useState<string>("all");
  const [priority, setPriority] = useState<string>("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [selectedControls, setSelectedControls] = useState<Set<string>>(new Set());
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [selectedControl, setSelectedControl] = useState<RCSAControl | null>(null);
  const [selectedOrgControl, setSelectedOrgControl] = useState<OrgRCSAControl | null>(null);
  const [bulkExportOpen, setBulkExportOpen] = useState(false);
  const [expandedControlId, setExpandedControlId] = useState<string | null>(null);

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery<RCSAStats>({
    queryKey: ["/api/rcsa/stats"],
  });

  const { data: frameworks, isLoading: frameworksLoading } = useQuery<FrameworkItem[]>({
    queryKey: ["/api/rcsa/frameworks"],
  });

  const { data: orgControlsData, refetch: refetchOrgControls } = useQuery<OrgControlsResponse>({
    queryKey: ["/api/orgs", orgProfileId, "rcsa-controls"],
    queryFn: async () => {
      const res = await fetch(`/api/orgs/${orgProfileId}/rcsa-controls`, {
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 404) return { controls: [], total: 0 };
        throw new Error("Failed to fetch org controls");
      }
      return res.json();
    },
  });

  const orgControlsMap = useMemo(() => {
    const map = new Map<string, OrgRCSAControl>();
    orgControlsData?.controls?.forEach((oc) => {
      map.set(oc.baseControlId, oc);
    });
    return map;
  }, [orgControlsData]);

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (framework !== "all") params.append("framework", framework);
    if (controlType !== "all") params.append("controlType", controlType);
    if (priority !== "all") params.append("priority", priority);
    params.append("page", page.toString());
    params.append("limit", limit.toString());
    return params.toString();
  };

  const {
    data: controlsData,
    isLoading: controlsLoading,
    error: controlsError,
    refetch: refetchControls,
  } = useQuery<ControlsResponse>({
    queryKey: ["/api/rcsa/controls", framework, controlType, priority, page],
    queryFn: async () => {
      const res = await fetch(`/api/rcsa/controls?${buildQueryString()}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch controls");
      return res.json();
    },
  });

  const handleRefresh = () => {
    refetchStats();
    refetchControls();
    refetchOrgControls();
  };

  const handleFilterChange = () => {
    setPage(1);
    setSelectedControls(new Set());
  };

  const handleSelectControl = (controlId: string, checked: boolean) => {
    const newSelected = new Set(selectedControls);
    if (checked) {
      newSelected.add(controlId);
    } else {
      newSelected.delete(controlId);
    }
    setSelectedControls(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked && controlsData?.controls) {
      const allIds = new Set(controlsData.controls.map((c) => c.controlId));
      setSelectedControls(allIds);
    } else {
      setSelectedControls(new Set());
    }
  };

  const handleEditControl = (control: RCSAControl) => {
    const orgControl = orgControlsMap.get(control.controlId) || null;
    setSelectedControl(control);
    setSelectedOrgControl(orgControl);
    setEditDialogOpen(true);
  };

  const handleExportControl = (control: RCSAControl) => {
    const orgControl = orgControlsMap.get(control.controlId);
    if (orgControl) {
      setSelectedControl(control);
      setSelectedOrgControl(orgControl);
      setExportDialogOpen(true);
    } else {
      setSelectedControl(control);
      setSelectedOrgControl(null);
      setEditDialogOpen(true);
    }
  };

  const handleBulkExport = () => {
    setBulkExportOpen(true);
  };

  const handleEditSuccess = () => {
    refetchOrgControls();
  };

  const allSelected =
    controlsData?.controls &&
    controlsData.controls.length > 0 &&
    controlsData.controls.every((c) => selectedControls.has(c.controlId));

  const someSelected = selectedControls.size > 0;

  const selectedOrgControlIds = Array.from(selectedControls)
    .map((controlId) => orgControlsMap.get(controlId)?.id)
    .filter(Boolean) as string[];

  if (statsLoading || frameworksLoading) {
    return <LoadingSkeleton />;
  }

  if (statsError) {
    return <ErrorState message={(statsError as Error).message} onRetry={handleRefresh} />;
  }

  const totalControls = stats ? Object.values(stats.byFramework).reduce((a, b) => a + b, 0) : 0;
  const frameworkCount = stats ? Object.keys(stats.byFramework).length : 0;

  const chartData = stats
    ? Object.entries(stats.byFramework)
        .map(([name, count]) => ({ name: name.split(" ")[0], fullName: name, count }))
        .sort((a, b) => b.count - a.count)
    : [];

  return (
    <div className="space-y-6" data-testid="rcsa-controls-dashboard">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">RCSA Controls Dashboard</h1>
          <p className="text-muted-foreground">
            Risk Control Self-Assessment overview and management
          </p>
        </div>
        <Button variant="outline" onClick={handleRefresh} data-testid="button-refresh">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <StatGrid columns={4}>
        <RoundedStatCard
          title="Total Controls"
          label="Total Controls"
          value={totalControls}
          subtitle="Across all frameworks"
          icon={Shield}
          testId="stat-card-total-controls"
        />
        <RoundedStatCard
          title="Frameworks"
          label="Frameworks"
          value={frameworkCount}
          subtitle="Compliance frameworks"
          icon={Layers}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          testId="stat-card-frameworks"
        />
        <RoundedStatCard
          title="Critical Priority"
          label="Critical Priority"
          value={stats?.byPriority?.critical || 0}
          subtitle="Requires immediate attention"
          icon={AlertTriangle}
          color="text-red-500"
          bgColor="bg-red-500/10"
          testId="stat-card-critical-priority"
        />
        <RoundedStatCard
          title="High Risk"
          label="High Risk"
          value={stats?.riskLevels?.critical || 0}
          subtitle="Controls with high residual risk"
          icon={FileWarning}
          color="text-orange-500"
          bgColor="bg-orange-500/10"
          testId="stat-card-high-risk"
        />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" data-testid="chart-framework-distribution">
          <CardHeader>
            <CardTitle className="text-lg">Control Distribution by Framework</CardTitle>
            <CardDescription>
              Number of controls mapped to each compliance framework
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div className="bg-popover border rounded-md p-2 shadow-md text-sm">
                          <p className="font-medium">{data.fullName}</p>
                          <p className="text-muted-foreground">{data.count} controls</p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-risk-summary">
          <CardHeader>
            <CardTitle className="text-lg">Risk Level Summary</CardTitle>
            <CardDescription>Distribution by residual risk score</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats?.riskLevels && (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm">Low Risk</span>
                  </div>
                  <span className="font-semibold">{stats.riskLevels.low}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span className="text-sm">Medium Risk</span>
                  </div>
                  <span className="font-semibold">{stats.riskLevels.medium}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500" />
                    <span className="text-sm">High Risk</span>
                  </div>
                  <span className="font-semibold">{stats.riskLevels.high}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-sm">Critical Risk</span>
                  </div>
                  <span className="font-semibold">{stats.riskLevels.critical}</span>
                </div>
              </>
            )}

            <div className="pt-4 border-t space-y-3">
              <h4 className="text-sm font-medium">Control Types</h4>
              {stats?.byType && (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(stats.byType).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between text-sm">
                      <span className="capitalize">{type}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t space-y-3">
              <h4 className="text-sm font-medium">Priority Breakdown</h4>
              {stats?.byPriority && (
                <div className="space-y-2">
                  {Object.entries(stats.byPriority).map(([p, count]) => (
                    <div key={p} className="flex items-center justify-between text-sm">
                      <span className="capitalize">{p}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-controls-table">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Controls Library</CardTitle>
              <CardDescription>Browse and filter RCSA controls</CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {someSelected && (
                <>
                  <Badge variant="secondary" data-testid="badge-selected-count">
                    {selectedControls.size} selected
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBulkExport}
                    disabled={selectedOrgControlIds.length === 0}
                    data-testid="button-bulk-export"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Selected
                  </Button>
                </>
              )}
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select
                value={framework}
                onValueChange={(v) => {
                  setFramework(v);
                  handleFilterChange();
                }}
              >
                <SelectTrigger className="w-[180px]" data-testid="select-framework">
                  <SelectValue placeholder="Framework" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Frameworks</SelectItem>
                  {frameworks?.map((f) => (
                    <SelectItem key={f.name} value={f.name}>
                      {f.name} ({f.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={controlType}
                onValueChange={(v) => {
                  setControlType(v);
                  handleFilterChange();
                }}
              >
                <SelectTrigger className="w-[140px]" data-testid="select-control-type">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="preventive">Preventive</SelectItem>
                  <SelectItem value="detective">Detective</SelectItem>
                  <SelectItem value="corrective">Corrective</SelectItem>
                  <SelectItem value="directive">Directive</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={priority}
                onValueChange={(v) => {
                  setPriority(v);
                  handleFilterChange();
                }}
              >
                <SelectTrigger className="w-[130px]" data-testid="select-priority">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {controlsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : controlsError ? (
            <ErrorState message={(controlsError as Error).message} onRetry={refetchControls} />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={handleSelectAll}
                        aria-label="Select all"
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead>Control ID</TableHead>
                    <TableHead className="min-w-[200px]">Title</TableHead>
                    <TableHead>Framework</TableHead>
                    <TableHead>Trace</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Inherent</TableHead>
                    <TableHead className="text-center">Residual</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {controlsData?.controls?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="p-0 border-none">
                        <EmptyState
                          variant="inline"
                          icon={Shield}
                          title="No Controls Found"
                          description="No RCSA controls match your current filter criteria."
                          className="border-none shadow-none bg-transparent"
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    controlsData?.controls?.map((control) => {
                      const orgControl = orgControlsMap.get(control.controlId);
                      const isCustomized = !!orgControl;
                      const scoring = orgControl?.riskScoring || control.riskScoring;
                      const inherentScore = scoring.inherentLikelihood * scoring.inherentImpact;
                      const residualScore = scoring.residualLikelihood * scoring.residualImpact;

                      const isExpanded = expandedControlId === control.controlId;
                      // Mapping heuristics based on title/category for Bridge Trace demo mapping
                      const getCrossBorderMapping = (c: RCSAControl) => {
                        const baseTitle = c.title.toLowerCase();
                        let afr = "NDPR Art 2.1";
                        let eu = "GDPR Art 32";
                        let us = "NIST 800-53 SC-8";
                        if (baseTitle.includes("access") || baseTitle.includes("auth")) {
                          afr = "NDPR Art 4.1 (Access)";
                          eu = "GDPR Art 15";
                          us = "CCPA 1798.100";
                        } else if (baseTitle.includes("encrypt")) {
                          afr = "PoPIA Cond 7 (19)";
                          eu = "GDPR Art 32(1)(a)";
                          us = "NIST AC-2";
                        }
                        return { afr, eu, us };
                      };
                      const traceMaps = getCrossBorderMapping(control);

                      return (
                        <Fragment key={control.controlId}>
                          <TableRow
                            data-testid={`row-control-${control.controlId}`}
                            className={isCustomized ? "bg-muted/30" : ""}
                          >
                            <TableCell>
                              <Checkbox
                                checked={selectedControls.has(control.controlId)}
                                onCheckedChange={(checked) =>
                                  handleSelectControl(control.controlId, !!checked)
                                }
                                aria-label={`Select ${control.controlId}`}
                                data-testid={`checkbox-control-${control.controlId}`}
                              />
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              <div className="flex items-center gap-2">
                                {control.controlId}
                                {isCustomized && (
                                  <Settings className="h-3 w-3 text-muted-foreground" />
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{control.title}</div>
                              <div className="text-xs text-muted-foreground truncate max-w-[300px]">
                                {control.subcategory}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm">{control.framework}</span>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 items-center gap-1 group"
                                onClick={() =>
                                  setExpandedControlId(isExpanded ? null : control.controlId)
                                }
                              >
                                <Network className="h-4 w-4 text-primary" />
                                <span className="text-xs">Trace</span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <ControlTypeBadge type={control.controlType} />
                            </TableCell>
                            <TableCell>
                              <PriorityBadge priority={control.priority} />
                            </TableCell>
                            <TableCell>
                              {isCustomized ? (
                                <ImplementationStatusBadge
                                  status={orgControl.implementationStatus}
                                />
                              ) : (
                                <span className="text-xs text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <RiskScoreBadge
                                score={inherentScore}
                                label={`inherent-${control.controlId}`}
                              />
                            </TableCell>
                            <TableCell className="text-center">
                              <RiskScoreBadge
                                score={residualScore}
                                label={`residual-${control.controlId}`}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditControl(control)}
                                  data-testid={`button-edit-${control.controlId}`}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleExportControl(control)}
                                  disabled={!isCustomized}
                                  data-testid={`button-export-${control.controlId}`}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                          {isExpanded && (
                            <TableRow className="bg-muted/10">
                              <TableCell colSpan={11} className="p-0 border-b">
                                <div className="p-4 flex flex-col gap-3 animate-in slide-in-from-top-2">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Network className="h-4 w-4 text-primary" />
                                    <span className="font-medium text-sm">
                                      Cross-Border Compliance Trace
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-1 p-3 rounded-md bg-background border">
                                      <Badge className="bg-blue-500/15 text-blue-600 hover:bg-blue-500/20">
                                        EU Trace
                                      </Badge>
                                      <p className="text-sm font-medium mt-2">{traceMaps.eu}</p>
                                      <p className="text-xs text-muted-foreground">
                                        Mapped via Data Protection Core
                                      </p>
                                    </div>
                                    <div className="space-y-1 p-3 rounded-md bg-background border">
                                      <Badge className="bg-orange-500/15 text-orange-600 hover:bg-orange-500/20">
                                        Africa Trace
                                      </Badge>
                                      <p className="text-sm font-medium mt-2">{traceMaps.afr}</p>
                                      <p className="text-xs text-muted-foreground">
                                        Mapped via Continental Harmonization
                                      </p>
                                    </div>
                                    <div className="space-y-1 p-3 rounded-md bg-background border">
                                      <Badge className="bg-purple-500/15 text-purple-600 hover:bg-purple-500/20">
                                        US Trace
                                      </Badge>
                                      <p className="text-sm font-medium mt-2">{traceMaps.us}</p>
                                      <p className="text-xs text-muted-foreground">
                                        Mapped via Federal/State Matrix
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </Fragment>
                      );
                    })
                  )}
                </TableBody>
              </Table>

              {controlsData && controlsData.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {(page - 1) * limit + 1} to {Math.min(page * limit, controlsData.total)}{" "}
                    of {controlsData.total} controls
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <span className="text-sm px-2">
                      Page {page} of {controlsData.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(controlsData.totalPages, p + 1))}
                      disabled={page >= controlsData.totalPages}
                      data-testid="button-next-page"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {selectedControl && (
        <RCSAControlEditDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          control={selectedControl}
          orgControl={selectedOrgControl}
          orgProfileId={orgProfileId}
          onSuccess={handleEditSuccess}
        />
      )}

      {selectedControl && selectedOrgControl && (
        <RCSAControlExportDialog
          open={exportDialogOpen}
          onOpenChange={setExportDialogOpen}
          orgProfileId={orgProfileId}
          controlId={selectedOrgControl.id}
          controlTitle={selectedControl.title}
        />
      )}

      <RCSAControlExportDialog
        open={bulkExportOpen}
        onOpenChange={setBulkExportOpen}
        orgProfileId={orgProfileId}
        controlIds={selectedOrgControlIds}
        isBulk
      />
    </div>
  );
}
