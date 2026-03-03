import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Star, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Play, 
  SkipForward,
  Calendar,
  Target,
  Zap,
  Settings,
  Shield,
  Rocket,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type TaskCompletionStatus,
  getTaskCompletionBadgeVariant,
  getTaskCompletionLabel,
} from "@shared/status-enums";

interface PlaybookTask {
  id: number;
  orgProfileId: number;
  taskId: string;
  title: string;
  description: string;
  targetDay: number;
  category: "setup" | "configuration" | "compliance" | "advanced";
  isQuickWin: boolean;
  status: "not_started" | "in_progress" | "completed" | "skipped";
  order: number;
  linkUrl: string | null;
}

interface PlaybookResponse {
  tasks: PlaybookTask[];
  startDate: string;
  daysRemaining: number;
  percentComplete: number;
}

type TaskStatus = TaskCompletionStatus;

const DAY_GROUPS = [
  { day: 1, label: "Day 1", icon: Zap, description: "Quick setup essentials" },
  { day: 3, label: "Day 3", icon: Settings, description: "Core configuration" },
  { day: 7, label: "Day 7", icon: Shield, description: "Compliance foundations" },
  { day: 14, label: "Day 14", icon: Target, description: "Program maturity" },
  { day: 30, label: "Day 30", icon: Rocket, description: "Advanced capabilities" },
];

const CATEGORY_COLORS: Record<string, string> = {
  setup: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  configuration: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800",
  compliance: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800",
  advanced: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800",
};

const statusIconMap: Record<string, typeof Circle> = {
  not_started: Circle,
  in_progress: Play,
  completed: CheckCircle2,
  skipped: SkipForward,
};

function TaskCard({ 
  task, 
  onStatusChange,
  isUpdating 
}: { 
  task: PlaybookTask; 
  onStatusChange: (taskId: number, status: TaskStatus) => void;
  isUpdating: boolean;
}) {
  const StatusIcon = statusIconMap[task.status] || Circle;
  const variant = getTaskCompletionBadgeVariant(task.status);
  const isCompleted = task.status === "completed";
  const isSkipped = task.status === "skipped";

  return (
    <div
      className={cn(
        "flex items-start gap-4 p-4 rounded-lg border transition-all",
        isCompleted && "bg-green-500/5 border-green-200 dark:border-green-800",
        isSkipped && "opacity-60"
      )}
      data-testid={`task-card-${task.id}`}
    >
      <div className="flex-shrink-0 pt-0.5">
        <StatusIcon
          className="w-5 h-5"
          data-testid={`task-status-icon-${task.id}`}
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 
            className={cn(
              "font-medium",
              isCompleted && "line-through text-muted-foreground"
            )}
            data-testid={`task-title-${task.id}`}
          >
            {task.title}
          </h4>
          
          {task.isQuickWin && (
            <Badge 
              variant="outline" 
              className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700 gap-1"
              data-testid={`task-quickwin-badge-${task.id}`}
            >
              <Star className="w-3 h-3 fill-current" />
              Quick Win
            </Badge>
          )}
          
          <Badge 
            variant="outline" 
            className={CATEGORY_COLORS[task.category]}
            data-testid={`task-category-badge-${task.id}`}
          >
            {task.category}
          </Badge>
        </div>
        
        <p 
          className="text-sm text-muted-foreground mt-1"
          data-testid={`task-description-${task.id}`}
        >
          {task.description}
        </p>
        
        {task.linkUrl && (
          <a 
            href={task.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary mt-2 hover-elevate"
            data-testid={`task-resource-link-${task.id}`}
          >
            <ExternalLink className="w-3 h-3" />
            View Resource
          </a>
        )}
      </div>
      
      <div className="flex items-center gap-2 flex-shrink-0">
        {!isCompleted && !isSkipped && (
          <>
            {task.status === "not_started" ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onStatusChange(task.id, "in_progress")}
                disabled={isUpdating}
                data-testid={`task-start-button-${task.id}`}
              >
                <Play className="w-3 h-3 mr-1" />
                Start
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => onStatusChange(task.id, "completed")}
                disabled={isUpdating}
                data-testid={`task-complete-button-${task.id}`}
              >
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Complete
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onStatusChange(task.id, "skipped")}
              disabled={isUpdating}
              data-testid={`task-skip-button-${task.id}`}
            >
              <SkipForward className="w-3 h-3" />
            </Button>
          </>
        )}
        
        {(isCompleted || isSkipped) && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onStatusChange(task.id, "not_started")}
            disabled={isUpdating}
            data-testid={`task-reset-button-${task.id}`}
          >
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}

function DayGroup({ 
  day, 
  label, 
  icon: Icon, 
  description, 
  tasks, 
  onStatusChange,
  updatingTaskId 
}: { 
  day: number;
  label: string;
  icon: typeof Zap;
  description: string;
  tasks: PlaybookTask[];
  onStatusChange: (taskId: number, status: TaskStatus) => void;
  updatingTaskId: number | null;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const completedCount = tasks.filter(t => t.status === "completed").length;
  const quickWinCount = tasks.filter(t => t.isQuickWin && t.status !== "completed").length;
  const allCompleted = completedCount === tasks.length;

  if (tasks.length === 0) return null;

  return (
    <Card 
      className={cn(allCompleted && "border-green-200 dark:border-green-800")}
      data-testid={`day-group-${day}`}
    >
      <CardHeader 
        className="cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid={`day-group-header-${day}`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg",
              allCompleted 
                ? "bg-green-500/10 text-green-600 dark:text-green-400"
                : "bg-primary/10 text-primary"
            )}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                {label}
                {allCompleted && (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                )}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {quickWinCount > 0 && (
              <Badge 
                variant="outline" 
                className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700"
              >
                <Star className="w-3 h-3 mr-1 fill-current" />
                {quickWinCount} Quick Win{quickWinCount > 1 ? "s" : ""}
              </Badge>
            )}
            <span 
              className="text-sm text-muted-foreground"
              data-testid={`day-group-progress-${day}`}
            >
              {completedCount}/{tasks.length} complete
            </span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="space-y-3">
          {tasks
            .sort((a, b) => a.order - b.order)
            .map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={onStatusChange}
                isUpdating={updatingTaskId === task.id}
              />
            ))}
        </CardContent>
      )}
    </Card>
  );
}

function ProgressHeader({ 
  percentComplete, 
  daysRemaining,
  totalTasks,
  completedTasks
}: { 
  percentComplete: number; 
  daysRemaining: number;
  totalTasks: number;
  completedTasks: number;
}) {
  return (
    <Card data-testid="progress-header">
      <CardHeader>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              First 30 Days Playbook
            </CardTitle>
            <CardDescription>
              Your guided path to privacy compliance success
            </CardDescription>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div 
                className="text-3xl font-bold text-primary"
                data-testid="progress-percent"
              >
                {Math.round(percentComplete)}%
              </div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
            
            <div className="text-center">
              <div 
                className={cn(
                  "text-3xl font-bold",
                  daysRemaining <= 7 ? "text-amber-500" : "text-muted-foreground"
                )}
                data-testid="days-remaining"
              >
                {daysRemaining}
              </div>
              <div className="text-sm text-muted-foreground">Days Left</div>
            </div>
            
            <div className="text-center">
              <div 
                className="text-3xl font-bold text-green-500"
                data-testid="tasks-completed"
              >
                {completedTasks}
              </div>
              <div className="text-sm text-muted-foreground">of {totalTasks} Tasks</div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <Progress 
          value={percentComplete} 
          className="h-3"
          data-testid="progress-bar"
        />
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>Getting Started</span>
          <span>Compliance Ready</span>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-64" />
            <div className="flex gap-6">
              <Skeleton className="h-12 w-20" />
              <Skeleton className="h-12 w-20" />
              <Skeleton className="h-12 w-20" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-3 w-full" />
        </CardContent>
      </Card>
      
      {[1, 2, 3].map(i => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2].map(j => (
              <Skeleton key={j} className="h-20 w-full" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function First30Days() {
  const { toast } = useToast();
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  
  const { data, isLoading, error } = useQuery<{ success: boolean; data: PlaybookResponse }>({
    queryKey: ["/api/customer-success/my-playbook"],
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: number; status: TaskStatus }) => {
      setUpdatingTaskId(taskId);
      const res = await apiRequest("PATCH", `/api/customer-success/playbook/task/${taskId}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer-success/my-playbook"] });
      toast({
        title: "Task Updated",
        description: "Your progress has been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setUpdatingTaskId(null);
    },
  });

  const handleStatusChange = (taskId: number, status: TaskStatus) => {
    updateTaskMutation.mutate({ taskId, status });
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto" data-testid="first30days-loading">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 max-w-5xl mx-auto" data-testid="first30days-error">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              Unable to load your playbook. Please try again later.
            </p>
            <Button 
              className="mt-4"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/customer-success/my-playbook"] })}
              data-testid="retry-button"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { tasks, daysRemaining, percentComplete } = data.data;
  const completedTasks = tasks.filter(t => t.status === "completed").length;

  const groupedTasks = DAY_GROUPS.map(group => ({
    ...group,
    tasks: tasks.filter(t => t.targetDay === group.day),
  }));

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6" data-testid="first30days-page">
      <ProgressHeader 
        percentComplete={percentComplete}
        daysRemaining={daysRemaining}
        totalTasks={tasks.length}
        completedTasks={completedTasks}
      />
      
      <div className="space-y-4">
        {groupedTasks.map(group => (
          <DayGroup
            key={group.day}
            day={group.day}
            label={group.label}
            icon={group.icon}
            description={group.description}
            tasks={group.tasks}
            onStatusChange={handleStatusChange}
            updatingTaskId={updatingTaskId}
          />
        ))}
      </div>
      
      {percentComplete === 100 && (
        <Card 
          className="bg-green-500/10 border-green-200 dark:border-green-800"
          data-testid="completion-card"
        >
          <CardContent className="py-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Congratulations!</h3>
            <p className="text-muted-foreground">
              You've completed your First 30 Days playbook. Your privacy program is off to a great start!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
