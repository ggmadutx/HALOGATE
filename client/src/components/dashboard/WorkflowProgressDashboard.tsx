import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Kanban,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Activity,
  Timer,
  ChevronLeft,
  ChevronRight,
  Filter,
  GripVertical,
  CalendarDays,
  LayoutGrid,
} from "lucide-react";

type InstanceStatus = "pending" | "in_progress" | "completed" | "failed" | "cancelled";

export interface WorkflowInstance {
  id: string;
  workflowId: string;
  workflowName: string;
  workflowType?: string;
  startedAt: string;
  dueDate?: string;
  status: InstanceStatus;
  currentStep: number;
  totalSteps: number;
  assignedTo: string;
  priority?: "low" | "medium" | "high" | "critical";
  slaBreached?: boolean;
}

interface WorkflowProgressDashboardProps {
  workflowInstances: WorkflowInstance[];
  onStatusChange?: (instanceId: string, newStatus: InstanceStatus) => void;
}

const statusConfig: Record<
  InstanceStatus,
  {
    color: string;
    bgColor: string;
    label: string;
    icon: typeof CheckCircle2;
  }
> = {
  pending: {
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-500/10",
    label: "Pending",
    icon: Clock,
  },
  in_progress: {
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-500/10",
    label: "In Progress",
    icon: Activity,
  },
  completed: {
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-500/10",
    label: "Completed",
    icon: CheckCircle2,
  },
  failed: {
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-500/10",
    label: "Failed",
    icon: XCircle,
  },
  cancelled: {
    color: "text-gray-600 dark:text-gray-400",
    bgColor: "bg-gray-500/10",
    label: "Cancelled",
    icon: XCircle,
  },
};

const priorityConfig: Record<string, { color: string; bgColor: string }> = {
  low: { color: "text-gray-600 dark:text-gray-400", bgColor: "bg-gray-500/10" },
  medium: { color: "text-blue-600 dark:text-blue-400", bgColor: "bg-blue-500/10" },
  high: { color: "text-orange-600 dark:text-orange-400", bgColor: "bg-orange-500/10" },
  critical: { color: "text-red-600 dark:text-red-400", bgColor: "bg-red-500/10" },
};

const KANBAN_COLUMNS: InstanceStatus[] = [
  "pending",
  "in_progress",
  "completed",
  "failed",
  "cancelled",
];

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  gradient = "from-cyan-500/10 to-cyan-600/5",
  testId,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: typeof Activity;
  trend?: string;
  gradient?: string;
  testId?: string;
}) {
  return (
    <Card
      className={`relative overflow-visible bg-gradient-to-br ${gradient} border-border/50`}
      data-testid={testId}
    >
      <div className="absolute top-3 right-3 opacity-10">
        <Icon className="w-10 h-10" />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Icon className="h-4 w-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2 flex-wrap">
          <span className="text-3xl font-bold" data-testid={testId ? `${testId}-value` : undefined}>
            {value}
          </span>
          {trend && (
            <Badge
              variant="secondary"
              className="mb-1 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            >
              <TrendingUp className="h-3 w-3 mr-1" />
              {trend}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      </CardContent>
    </Card>
  );
}

function KanbanCard({
  instance,
  onClick,
  onDragStart,
}: {
  instance: WorkflowInstance;
  onClick: () => void;
  onDragStart: () => void;
}) {
  const progressPercent =
    instance.totalSteps > 0 ? Math.round((instance.currentStep / instance.totalSteps) * 100) : 0;
  const priorityStyle = instance.priority ? priorityConfig[instance.priority] : null;
  const dueDate = instance.dueDate ? new Date(instance.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && instance.status !== "completed";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      draggable
      onDragStart={onDragStart}
      className="cursor-grab active:cursor-grabbing"
      data-testid={`card-workflow-${instance.id}`}
    >
      <Card
        className={`hover-elevate ${instance.slaBreached || isOverdue ? "border-red-500/50" : ""}`}
        onClick={onClick}
      >
        <CardContent className="p-3 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0">
              <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="font-medium text-sm truncate">{instance.workflowName}</span>
            </div>
            {instance.priority && (
              <Badge
                variant="outline"
                className={`text-xs shrink-0 ${priorityStyle?.color} ${priorityStyle?.bgColor}`}
                data-testid={`badge-priority-${instance.id}`}
              >
                {instance.priority}
              </Badge>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span data-testid={`text-progress-${instance.id}`}>
                {instance.currentStep} of {instance.totalSteps} steps
              </span>
            </div>
            <Progress
              value={progressPercent}
              className="h-1.5"
              data-testid={`progress-bar-${instance.id}`}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="h-3 w-3" />
              <span className="truncate" data-testid={`text-assignee-${instance.id}`}>
                {instance.assignedTo}
              </span>
            </div>
            {dueDate && (
              <div
                className={`flex items-center gap-1 ${isOverdue ? "text-red-500" : "text-muted-foreground"}`}
              >
                <Calendar className="h-3 w-3" />
                <span data-testid={`text-duedate-${instance.id}`}>
                  {dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>
            )}
          </div>

          {(instance.slaBreached || isOverdue) && (
            <div className="flex items-center gap-1 text-xs text-red-500">
              <AlertTriangle className="h-3 w-3" />
              <span>{instance.slaBreached ? "SLA Breached" : "Overdue"}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function KanbanColumn({
  status,
  instances,
  onCardClick,
  onDrop,
  draggedInstanceId,
}: {
  status: InstanceStatus;
  instances: WorkflowInstance[];
  onCardClick: (instance: WorkflowInstance) => void;
  onDrop: (instanceId: string, newStatus: InstanceStatus) => void;
  draggedInstanceId: string | null;
}) {
  const config = statusConfig[status];
  const StatusIcon = config.icon;
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (draggedInstanceId) {
      onDrop(draggedInstanceId, status);
    }
  };

  return (
    <div
      className={`flex flex-col min-w-[280px] max-w-[320px] rounded-lg border ${isDragOver ? "border-primary bg-primary/5" : "border-border/50 bg-muted/30"}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid={`column-${status}`}
    >
      <div className={`flex items-center gap-2 p-3 border-b border-border/50 ${config.bgColor}`}>
        <StatusIcon className={`h-4 w-4 ${config.color}`} />
        <span className="font-medium text-sm">{config.label}</span>
        <Badge
          variant="secondary"
          className="ml-auto text-xs"
          data-testid={`badge-count-${status}`}
        >
          {instances.length}
        </Badge>
      </div>
      <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[500px]">
        <AnimatePresence mode="popLayout">
          {instances.map((instance) => (
            <KanbanCard
              key={instance.id}
              instance={instance}
              onClick={() => onCardClick(instance)}
              onDragStart={() => {}}
            />
          ))}
        </AnimatePresence>
        {instances.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">No workflows</div>
        )}
      </div>
    </div>
  );
}

function CalendarView({
  instances,
  onEventClick,
}: {
  instances: WorkflowInstance[];
  onEventClick: (instance: WorkflowInstance) => void;
}) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const instancesByDate = useMemo(() => {
    const map: Record<string, WorkflowInstance[]> = {};
    instances.forEach((instance) => {
      if (instance.dueDate) {
        const dateKey = new Date(instance.dueDate).toISOString().split("T")[0];
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push(instance);
      }
    });
    return map;
  }, [instances]);

  const days = [];
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(<div key={`empty-${i}`} className="h-24 border border-border/30 bg-muted/20" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateKey = date.toISOString().split("T")[0];
    const dayInstances = instancesByDate[dateKey] || [];
    const isToday = new Date().toDateString() === date.toDateString();
    const hasSLABreach = dayInstances.some(
      (i) =>
        i.slaBreached ||
        (i.dueDate && new Date(i.dueDate) < new Date() && i.status !== "completed"),
    );

    days.push(
      <div
        key={day}
        className={`h-24 border border-border/30 p-1 overflow-hidden ${isToday ? "bg-primary/5 border-primary/30" : ""}`}
        data-testid={`calendar-day-${dateKey}`}
      >
        <div
          className={`text-xs font-medium mb-1 ${isToday ? "text-primary" : "text-muted-foreground"}`}
        >
          {day}
        </div>
        <div className="space-y-0.5">
          {dayInstances.slice(0, 3).map((instance) => {
            const config = statusConfig[instance.status];
            const isOverdue =
              instance.dueDate &&
              new Date(instance.dueDate) < new Date() &&
              instance.status !== "completed";
            return (
              <div
                key={instance.id}
                onClick={() => onEventClick(instance)}
                className={`text-xs px-1 py-0.5 rounded truncate cursor-pointer hover-elevate ${
                  instance.slaBreached || isOverdue
                    ? "bg-red-500/20 text-red-600 dark:text-red-400"
                    : `${config.bgColor} ${config.color}`
                }`}
                data-testid={`calendar-event-${instance.id}`}
              >
                {instance.workflowName}
              </div>
            );
          })}
          {dayInstances.length > 3 && (
            <div className="text-xs text-muted-foreground pl-1">
              +{dayInstances.length - 3} more
            </div>
          )}
        </div>
      </div>,
    );
  }

  const monthName = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="space-y-4" data-testid="calendar-view">
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={prevMonth}
          data-testid="button-prev-month"
          aria-label="Previous"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-lg font-semibold" data-testid="text-current-month">
          {monthName}
        </h3>
        <Button
          variant="outline"
          size="icon"
          onClick={nextMonth}
          data-testid="button-next-month"
          aria-label="Next"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-0">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-muted-foreground py-2 border-b border-border/50"
          >
            {day}
          </div>
        ))}
        {days}
      </div>
    </div>
  );
}

function WorkflowDetailDialog({
  instance,
  open,
  onOpenChange,
}: {
  instance: WorkflowInstance | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!instance) return null;

  const config = statusConfig[instance.status];
  const StatusIcon = config.icon;
  const progressPercent =
    instance.totalSteps > 0 ? Math.round((instance.currentStep / instance.totalSteps) * 100) : 0;
  const priorityStyle = instance.priority ? priorityConfig[instance.priority] : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-workflow-detail">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StatusIcon className={`h-5 w-5 ${config.color}`} />
            {instance.workflowName}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Status</span>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={`${config.color} ${config.bgColor}`}>
                  {config.label}
                </Badge>
              </div>
            </div>
            {instance.priority && (
              <div>
                <span className="text-muted-foreground">Priority</span>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant="outline"
                    className={`${priorityStyle?.color} ${priorityStyle?.bgColor}`}
                  >
                    {instance.priority}
                  </Badge>
                </div>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Assignee</span>
              <div className="flex items-center gap-2 mt-1">
                <Users className="h-4 w-4" />
                {instance.assignedTo}
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Started</span>
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="h-4 w-4" />
                {new Date(instance.startedAt).toLocaleDateString()}
              </div>
            </div>
            {instance.dueDate && (
              <div>
                <span className="text-muted-foreground">Due Date</span>
                <div className="flex items-center gap-2 mt-1">
                  <CalendarDays className="h-4 w-4" />
                  {new Date(instance.dueDate).toLocaleDateString()}
                </div>
              </div>
            )}
            {instance.workflowType && (
              <div>
                <span className="text-muted-foreground">Type</span>
                <div className="mt-1">{instance.workflowType}</div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span>
                {instance.currentStep} of {instance.totalSteps} steps ({progressPercent}%)
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {instance.slaBreached && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
              <AlertTriangle className="h-4 w-4" />
              SLA has been breached for this workflow
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FilterSection({
  statusFilter,
  setStatusFilter,
  assigneeFilter,
  setAssigneeFilter,
  typeFilter,
  setTypeFilter,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  assignees,
  workflowTypes,
}: {
  statusFilter: InstanceStatus[];
  setStatusFilter: (statuses: InstanceStatus[]) => void;
  assigneeFilter: string;
  setAssigneeFilter: (assignee: string) => void;
  typeFilter: string;
  setTypeFilter: (type: string) => void;
  dateFrom: string;
  setDateFrom: (date: string) => void;
  dateTo: string;
  setDateTo: (date: string) => void;
  assignees: string[];
  workflowTypes: string[];
}) {
  const toggleStatus = (status: InstanceStatus) => {
    if (statusFilter.includes(status)) {
      setStatusFilter(statusFilter.filter((s) => s !== status));
    } else {
      setStatusFilter([...statusFilter, status]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3" data-testid="filter-section">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2" data-testid="button-status-filter">
            <Filter className="h-4 w-4" />
            Status
            {statusFilter.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {statusFilter.length}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-48" align="start">
          <div className="space-y-2">
            {KANBAN_COLUMNS.map((status) => (
              <div key={status} className="flex items-center gap-2">
                <Checkbox
                  id={`status-${status}`}
                  checked={statusFilter.includes(status)}
                  onCheckedChange={() => toggleStatus(status)}
                  data-testid={`checkbox-status-${status}`}
                />
                <Label htmlFor={`status-${status}`} className="text-sm cursor-pointer">
                  {statusConfig[status].label}
                </Label>
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
        <SelectTrigger className="w-40" data-testid="select-assignee-filter">
          <SelectValue placeholder="Assignee" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Assignees</SelectItem>
          {assignees.map((assignee) => (
            <SelectItem key={assignee} value={assignee}>
              {assignee}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={typeFilter} onValueChange={setTypeFilter}>
        <SelectTrigger className="w-40" data-testid="select-type-filter">
          <SelectValue placeholder="Workflow Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          {workflowTypes.map((type) => (
            <SelectItem key={type} value={type}>
              {type}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="w-36"
          placeholder="From"
          data-testid="input-date-from"
        />
        <span className="text-muted-foreground">to</span>
        <Input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="w-36"
          placeholder="To"
          data-testid="input-date-to"
        />
      </div>
    </div>
  );
}

export function WorkflowProgressDashboard({
  workflowInstances,
  onStatusChange,
}: WorkflowProgressDashboardProps) {
  const [activeView, setActiveView] = useState<"kanban" | "calendar">("kanban");
  const [selectedInstance, setSelectedInstance] = useState<WorkflowInstance | null>(null);
  const [draggedInstanceId, setDraggedInstanceId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<InstanceStatus[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const assignees = useMemo(() => {
    const set = new Set(workflowInstances.map((i) => i.assignedTo));
    return Array.from(set).sort();
  }, [workflowInstances]);

  const workflowTypes = useMemo(() => {
    const set = new Set(
      workflowInstances.filter((i) => i.workflowType).map((i) => i.workflowType!),
    );
    return Array.from(set).sort();
  }, [workflowInstances]);

  const filteredInstances = useMemo(() => {
    return workflowInstances.filter((instance) => {
      if (statusFilter.length > 0 && !statusFilter.includes(instance.status)) {
        return false;
      }
      if (assigneeFilter !== "all" && instance.assignedTo !== assigneeFilter) {
        return false;
      }
      if (typeFilter !== "all" && instance.workflowType !== typeFilter) {
        return false;
      }
      if (dateFrom) {
        const instanceDate = new Date(instance.startedAt);
        if (instanceDate < new Date(dateFrom)) return false;
      }
      if (dateTo) {
        const instanceDate = new Date(instance.startedAt);
        if (instanceDate > new Date(dateTo)) return false;
      }
      return true;
    });
  }, [workflowInstances, statusFilter, assigneeFilter, typeFilter, dateFrom, dateTo]);

  const stats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const activeWorkflows = workflowInstances.filter(
      (i) => i.status === "pending" || i.status === "in_progress",
    ).length;

    const stepsCompletedToday = workflowInstances
      .filter((i) => new Date(i.startedAt) >= today)
      .reduce((sum, i) => sum + i.currentStep, 0);

    const completedThisWeek = workflowInstances.filter(
      (i) => i.status === "completed" && new Date(i.startedAt) >= weekAgo,
    ).length;

    const slaBreaches = workflowInstances.filter((i) => i.slaBreached).length;

    const completedInstances = workflowInstances.filter((i) => i.status === "completed");
    const avgCompletionTime =
      completedInstances.length > 0
        ? Math.round(
            completedInstances.reduce((sum, i) => {
              const start = new Date(i.startedAt).getTime();
              const due = i.dueDate ? new Date(i.dueDate).getTime() : start;
              return sum + (due - start) / (1000 * 60 * 60);
            }, 0) / completedInstances.length,
          )
        : 0;

    return {
      activeWorkflows,
      stepsCompletedToday,
      completedThisWeek,
      slaBreaches,
      avgCompletionTime,
    };
  }, [workflowInstances]);

  const instancesByStatus = useMemo(() => {
    const map: Record<InstanceStatus, WorkflowInstance[]> = {
      pending: [],
      in_progress: [],
      completed: [],
      failed: [],
      cancelled: [],
    };
    filteredInstances.forEach((instance) => {
      map[instance.status].push(instance);
    });
    return map;
  }, [filteredInstances]);

  const handleDrop = (instanceId: string, newStatus: InstanceStatus) => {
    if (onStatusChange) {
      onStatusChange(instanceId, newStatus);
    }
    setDraggedInstanceId(null);
  };

  return (
    <div className="space-y-6" data-testid="workflow-progress-dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Active Workflows"
          value={stats.activeWorkflows}
          subtitle="Currently in progress"
          icon={Activity}
          gradient="from-blue-500/10 to-blue-600/5"
          testId="stat-active-workflows"
        />
        <StatCard
          title="Steps Today"
          value={stats.stepsCompletedToday}
          subtitle="Completed today"
          icon={CheckCircle2}
          gradient="from-green-500/10 to-green-600/5"
          testId="stat-steps-today"
        />
        <StatCard
          title="Completed This Week"
          value={stats.completedThisWeek}
          subtitle="Workflows finished"
          icon={TrendingUp}
          gradient="from-emerald-500/10 to-emerald-600/5"
          testId="stat-completed-week"
        />
        <StatCard
          title="SLA Breaches"
          value={stats.slaBreaches}
          subtitle="Require attention"
          icon={AlertTriangle}
          gradient="from-red-500/10 to-red-600/5"
          testId="stat-sla-breaches"
        />
        <StatCard
          title="Avg Completion"
          value={`${stats.avgCompletionTime}h`}
          subtitle="Average time to complete"
          icon={Timer}
          gradient="from-purple-500/10 to-purple-600/5"
          testId="stat-avg-completion"
        />
      </div>

      <Card data-testid="card-main-dashboard">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-lg">Workflow Progress</CardTitle>
            <Tabs
              value={activeView}
              onValueChange={(v) => setActiveView(v as "kanban" | "calendar")}
            >
              <TabsList>
                <TabsTrigger value="kanban" className="gap-2" data-testid="tab-kanban">
                  <Kanban className="h-4 w-4" />
                  Kanban
                </TabsTrigger>
                <TabsTrigger value="calendar" className="gap-2" data-testid="tab-calendar">
                  <CalendarDays className="h-4 w-4" />
                  Calendar
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <FilterSection
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            assigneeFilter={assigneeFilter}
            setAssigneeFilter={setAssigneeFilter}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
            dateFrom={dateFrom}
            setDateFrom={setDateFrom}
            dateTo={dateTo}
            setDateTo={setDateTo}
            assignees={assignees}
            workflowTypes={workflowTypes}
          />

          {activeView === "kanban" ? (
            <div className="flex gap-4 overflow-x-auto pb-4" data-testid="kanban-view">
              {KANBAN_COLUMNS.map((status) => (
                <KanbanColumn
                  key={status}
                  status={status}
                  instances={instancesByStatus[status]}
                  onCardClick={setSelectedInstance}
                  onDrop={handleDrop}
                  draggedInstanceId={draggedInstanceId}
                />
              ))}
            </div>
          ) : (
            <CalendarView instances={filteredInstances} onEventClick={setSelectedInstance} />
          )}
        </CardContent>
      </Card>

      <WorkflowDetailDialog
        instance={selectedInstance}
        open={!!selectedInstance}
        onOpenChange={(open) => !open && setSelectedInstance(null)}
      />
    </div>
  );
}
