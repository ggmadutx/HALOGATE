import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Target,
  TrendingUp,
  Users,
  Building2,
  FileText,
  Wrench,
  Lock,
  Eye,
  Settings,
  Globe,
  ClipboardList,
  ArrowRight,
  Filter,
  Info,
  Minus,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ISO27701Control {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryName: string;
  status: "implemented" | "partial" | "not_implemented" | "not_applicable";
  evidenceCount: number;
  priority: "high" | "medium" | "low";
  recommendedActions: string;
}

interface CategorySummary {
  category: string;
  categoryName: string;
  total: number;
  implemented: number;
  partial: number;
  notImplemented: number;
  notApplicable: number;
  readinessScore: number;
}

interface OverallSummary {
  total: number;
  implemented: number;
  partial: number;
  notImplemented: number;
  notApplicable: number;
  readinessScore: number;
}

interface SummaryResponse {
  categories: CategorySummary[];
  overall: OverallSummary;
}

interface CategoryWithControls {
  category: string;
  categoryName: string;
  controls: ISO27701Control[];
}

type StatusFilter = "all" | "implemented" | "partial" | "not_implemented" | "not_applicable";

const categoryIconMap: Record<string, typeof Shield> = {
  "A.7.2": ClipboardList,
  "A.7.3": Users,
  "A.7.4": Lock,
  "A.7.5": Globe,
  "B.8.2": Building2,
  "B.8.3": Users,
  "B.8.4": Lock,
  "B.8.5": Globe,
  "6.1": Settings,
  "6.2": Users,
  "6.3": FileText,
  "6.4": Eye,
  "6.5": Shield,
  "6.6": Target,
};

function getStatusBadge(status: string) {
  switch (status) {
    case "implemented":
      return (
        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 no-default-hover-elevate no-default-active-elevate">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Implemented
        </Badge>
      );
    case "partial":
      return (
        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20 no-default-hover-elevate no-default-active-elevate">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Partial
        </Badge>
      );
    case "not_implemented":
      return (
        <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20 no-default-hover-elevate no-default-active-elevate">
          <XCircle className="w-3 h-3 mr-1" />
          Not Implemented
        </Badge>
      );
    case "not_applicable":
      return (
        <Badge variant="secondary" className="no-default-hover-elevate no-default-active-elevate">
          <Minus className="w-3 h-3 mr-1" />
          N/A
        </Badge>
      );
    default:
      return null;
  }
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "high":
      return (
        <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20 no-default-hover-elevate no-default-active-elevate">
          High
        </Badge>
      );
    case "medium":
      return (
        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20 no-default-hover-elevate no-default-active-elevate">
          Medium
        </Badge>
      );
    case "low":
      return (
        <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/20 no-default-hover-elevate no-default-active-elevate">
          Low
        </Badge>
      );
    default:
      return null;
  }
}

function getProgressColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function CircularProgress({ value, size = 140 }: { value: number; size?: number }) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  let color = "text-red-500";
  if (value >= 80) color = "text-emerald-500";
  else if (value >= 60) color = "text-amber-500";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${color} transition-all duration-700`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold" data-testid="text-overall-readiness-score">{value}%</span>
        <span className="text-xs text-muted-foreground">Ready</span>
      </div>
    </div>
  );
}

function CategorySummaryCard({ category }: { category: CategorySummary }) {
  const Icon = categoryIconMap[category.category] || Shield;
  const progressColor = getProgressColor(category.readinessScore);

  return (
    <Card data-testid={`card-category-summary-${category.category}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3 flex-wrap">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 shrink-0">
            <Icon className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{category.categoryName}</p>
            <p className="text-xs text-muted-foreground">{category.category}</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">Readiness</span>
            <span className="text-sm font-semibold" data-testid={`text-category-score-${category.category}`}>
              {category.readinessScore}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
              style={{ width: `${category.readinessScore}%` }}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
            <span className="text-emerald-600 dark:text-emerald-400">{category.implemented} met</span>
            <span className="text-amber-600 dark:text-amber-400">{category.partial} partial</span>
            <span className="text-red-600 dark:text-red-400">{category.notImplemented} gaps</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ControlTable({
  controls,
  statusFilter,
  onViewDetails,
}: {
  controls: ISO27701Control[];
  statusFilter: StatusFilter;
  onViewDetails: (control: ISO27701Control) => void;
}) {
  const filtered = statusFilter === "all"
    ? controls
    : controls.filter((c) => c.status === statusFilter);

  if (filtered.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Info className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No controls match the selected filter</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Control ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[130px]">Status</TableHead>
              <TableHead className="w-[80px] text-center">Evidence</TableHead>
              <TableHead className="w-[90px]">Priority</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((control) => (
              <TableRow key={control.id} data-testid={`row-control-${control.id}`}>
                <TableCell className="font-mono text-sm font-medium">{control.id}</TableCell>
                <TableCell className="text-sm">{control.name}</TableCell>
                <TableCell>{getStatusBadge(control.status)}</TableCell>
                <TableCell className="text-center">
                  {control.evidenceCount > 0 ? (
                    <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">
                      <FileText className="w-3 h-3 mr-1" />
                      {control.evidenceCount}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell>{getPriorityBadge(control.priority)}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewDetails(control)}
                    data-testid={`button-view-control-${control.id}`}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

function ControlDetailDialog({
  control,
  open,
  onOpenChange,
}: {
  control: ISO27701Control | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/iso-27701/controls/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/iso-27701/controls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/iso-27701/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/iso-27701/categories"] });
      toast({ title: "Control Updated", description: "Status has been updated successfully." });
      onOpenChange(false);
      setSelectedStatus("");
    },
    onError: () => {
      toast({ title: "Update Failed", description: "Failed to update control status.", variant: "destructive" });
    },
  });

  if (!control) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm text-muted-foreground">{control.id}</span>
            {control.name}
          </DialogTitle>
          <DialogDescription>
            {control.categoryName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">Description</p>
            <p className="text-sm text-muted-foreground" data-testid="text-control-description">
              {control.description}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Current Status</p>
              {getStatusBadge(control.status)}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Priority</p>
              {getPriorityBadge(control.priority)}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Evidence</p>
              <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">
                <FileText className="w-3 h-3 mr-1" />
                {control.evidenceCount} item{control.evidenceCount !== 1 ? "s" : ""}
              </Badge>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium mb-1 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-muted-foreground" />
              Recommended Actions
            </p>
            <p className="text-sm text-muted-foreground" data-testid="text-recommended-actions">
              {control.recommendedActions}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Update Status</p>
            <Select
              value={selectedStatus}
              onValueChange={setSelectedStatus}
            >
              <SelectTrigger data-testid="select-update-status">
                <SelectValue placeholder="Select new status..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="implemented" data-testid="option-status-implemented">Implemented</SelectItem>
                <SelectItem value="partial" data-testid="option-status-partial">Partial</SelectItem>
                <SelectItem value="not_implemented" data-testid="option-status-not-implemented">Not Implemented</SelectItem>
                <SelectItem value="not_applicable" data-testid="option-status-not-applicable">Not Applicable</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => { onOpenChange(false); setSelectedStatus(""); }}
            data-testid="button-cancel-update"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (selectedStatus && control) {
                updateMutation.mutate({ id: control.id, status: selectedStatus });
              }
            }}
            disabled={!selectedStatus || updateMutation.isPending}
            data-testid="button-save-status"
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StatusFilterSelect({
  value,
  onChange,
}: {
  value: StatusFilter;
  onChange: (val: StatusFilter) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Filter className="w-4 h-4 text-muted-foreground" />
      <Select value={value} onValueChange={(v) => onChange(v as StatusFilter)}>
        <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
          <SelectValue placeholder="Filter by status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all" data-testid="option-filter-all">All Statuses</SelectItem>
          <SelectItem value="implemented" data-testid="option-filter-implemented">Implemented</SelectItem>
          <SelectItem value="partial" data-testid="option-filter-partial">Partial</SelectItem>
          <SelectItem value="not_implemented" data-testid="option-filter-not-implemented">Not Implemented</SelectItem>
          <SelectItem value="not_applicable" data-testid="option-filter-not-applicable">Not Applicable</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function RemediationTab({ controls }: { controls: ISO27701Control[] }) {
  const { toast } = useToast();
  const gaps = controls
    .filter((c) => c.status === "not_implemented" || c.status === "partial")
    .sort((a, b) => {
      const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
      const statusOrder: Record<string, number> = { not_implemented: 0, partial: 1 };
      const pDiff = (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2);
      if (pDiff !== 0) return pDiff;
      return (statusOrder[a.status] ?? 1) - (statusOrder[b.status] ?? 1);
    });

  const highPriority = gaps.filter((g) => g.priority === "high");
  const mediumPriority = gaps.filter((g) => g.priority === "medium");
  const lowPriority = gaps.filter((g) => g.priority === "low");

  if (gaps.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <p className="font-medium mb-1">Full Compliance Achieved</p>
          <p className="text-sm text-muted-foreground">All privacy controls are fully implemented</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-remediation-high">
                  {highPriority.length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-500/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Medium Priority</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400" data-testid="text-remediation-medium">
                  {mediumPriority.length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-amber-500/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Low Priority</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-remediation-low">
                  {lowPriority.length}
                </p>
              </div>
              <Info className="w-8 h-8 text-blue-500/40" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        {gaps.map((gap) => (
          <Card key={gap.id} data-testid={`card-remediation-${gap.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="font-mono text-sm font-medium">{gap.id}</span>
                    {getStatusBadge(gap.status)}
                    {getPriorityBadge(gap.priority)}
                  </div>
                  <p className="text-sm font-medium mb-1">{gap.name}</p>
                  <p className="text-xs text-muted-foreground mb-2">{gap.description}</p>
                  <div className="flex items-start gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                    <p className="text-xs text-muted-foreground">{gap.recommendedActions}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  data-testid={`button-start-remediation-${gap.id}`}
                  onClick={() => toast({ title: "Remediation Started", description: `${gap.id} remediation plan initiated.` })}
                >
                  <ArrowRight className="w-3.5 h-3.5 mr-1" />
                  Remediate
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function OverviewTab({
  summary,
  categorySummaries,
}: {
  summary: OverallSummary;
  categorySummaries: CategorySummary[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Controls</p>
                <p className="text-2xl font-bold" data-testid="text-total-controls">{summary.total}</p>
              </div>
              <Target className="w-8 h-8 text-primary/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Implemented</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="text-implemented-count">
                  {summary.implemented}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-500/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Partial</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400" data-testid="text-partial-count">
                  {summary.partial}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-amber-500/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Not Implemented</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-not-implemented-count">
                  {summary.notImplemented}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-500/40" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Category Readiness</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categorySummaries.map((cat) => (
            <CategorySummaryCard key={cat.category} category={cat} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ControlsTabContent({
  controls,
  statusFilter,
  onStatusFilterChange,
  onViewDetails,
  tabLabel,
}: {
  controls: ISO27701Control[];
  statusFilter: StatusFilter;
  onStatusFilterChange: (val: StatusFilter) => void;
  onViewDetails: (control: ISO27701Control) => void;
  tabLabel: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-muted-foreground">
          {tabLabel}: {controls.length} control{controls.length !== 1 ? "s" : ""}
        </p>
        <StatusFilterSelect value={statusFilter} onChange={onStatusFilterChange} />
      </div>
      <ControlTable
        controls={controls}
        statusFilter={statusFilter}
        onViewDetails={onViewDetails}
      />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-6 flex-wrap">
        <Skeleton className="w-[140px] h-[140px] rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-80" />
          <Skeleton className="h-4 w-96" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Skeleton className="h-10 w-full max-w-xl" />
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function ISO27701GapAnalysis() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedControl, setSelectedControl] = useState<ISO27701Control | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const { data: summaryData, isLoading: summaryLoading } = useQuery<SummaryResponse>({
    queryKey: ["/api/iso-27701/summary"],
  });

  const { data: controlsData, isLoading: controlsLoading } = useQuery<ISO27701Control[]>({
    queryKey: ["/api/iso-27701/controls"],
  });

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery<CategoryWithControls[]>({
    queryKey: ["/api/iso-27701/categories"],
  });

  const isLoading = summaryLoading || controlsLoading || categoriesLoading;

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  const summary = summaryData?.overall ?? {
    total: 0,
    implemented: 0,
    partial: 0,
    notImplemented: 0,
    notApplicable: 0,
    readinessScore: 0,
  };

  const categorySummaries = summaryData?.categories ?? [];
  const allControls = controlsData ?? [];
  const categories = categoriesData ?? [];

  const controllerControls = allControls.filter((c) => c.category.startsWith("A."));
  const processorControls = allControls.filter((c) => c.category.startsWith("B."));
  const extendedControls = allControls.filter((c) => c.category.startsWith("6."));

  const handleViewDetails = (control: ISO27701Control) => {
    setSelectedControl(control);
    setDetailDialogOpen(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-start gap-6 flex-wrap">
        <CircularProgress value={summary.readinessScore} />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold flex items-center gap-2 flex-wrap" data-testid="text-page-title">
            <Shield className="w-6 h-6 text-primary" />
            ISO 27701:2019 Privacy Gap Analysis
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Privacy Information Management System (PIMS) readiness assessment. Evaluate your organization's
            compliance with ISO 27701 Annex A (PII Controllers), Annex B (PII Processors), and extended
            privacy controls built on the ISO 27001 foundation.
          </p>
          <div className="flex items-center gap-4 mt-3 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-muted-foreground">Implemented ({summary.implemented})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-xs text-muted-foreground">Partial ({summary.partial})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-xs text-muted-foreground">Not Implemented ({summary.notImplemented})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
              <span className="text-xs text-muted-foreground">N/A ({summary.notApplicable})</span>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <div className="overflow-x-auto">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <TrendingUp className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="controllers" data-testid="tab-controllers">
              <Building2 className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">PII Controllers (A)</span>
              <span className="sm:hidden">Annex A</span>
            </TabsTrigger>
            <TabsTrigger value="processors" data-testid="tab-processors">
              <Settings className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">PII Processors (B)</span>
              <span className="sm:hidden">Annex B</span>
            </TabsTrigger>
            <TabsTrigger value="extended" data-testid="tab-extended">
              <Shield className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">Extended Controls (6)</span>
              <span className="sm:hidden">Section 6</span>
            </TabsTrigger>
            <TabsTrigger value="remediation" data-testid="tab-remediation">
              <Wrench className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">Remediation Plan</span>
              <span className="sm:hidden">Remediation</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="mt-4">
          <OverviewTab summary={summary} categorySummaries={categorySummaries} />
        </TabsContent>

        <TabsContent value="controllers" className="mt-4">
          <ControlsTabContent
            controls={controllerControls}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onViewDetails={handleViewDetails}
            tabLabel="Annex A - PII Controller Controls"
          />
        </TabsContent>

        <TabsContent value="processors" className="mt-4">
          <ControlsTabContent
            controls={processorControls}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onViewDetails={handleViewDetails}
            tabLabel="Annex B - PII Processor Controls"
          />
        </TabsContent>

        <TabsContent value="extended" className="mt-4">
          <ControlsTabContent
            controls={extendedControls}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onViewDetails={handleViewDetails}
            tabLabel="Section 6 - Extended ISO 27001 Privacy Controls"
          />
        </TabsContent>

        <TabsContent value="remediation" className="mt-4">
          <RemediationTab controls={allControls} />
        </TabsContent>
      </Tabs>

      <ControlDetailDialog
        control={selectedControl}
        open={detailDialogOpen}
        onOpenChange={(open) => {
          setDetailDialogOpen(open);
          if (!open) setSelectedControl(null);
        }}
      />
    </div>
  );
}
