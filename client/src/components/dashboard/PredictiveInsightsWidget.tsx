import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  Shield,
  TrendingDown,
  AlertTriangle,
  GraduationCap,
  ClipboardList,
  FileX,
  Brain,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PredictiveTask {
  id: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string | null;
  sourceEntityType: string;
  status: string;
}

// ─── Category config ──────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<
  string,
  { icon: React.ElementType; label: string; color: string; bg: string }
> = {
  bcdr_failure_trend: {
    icon: Shield,
    label: "BCDR Trend",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  evidence_expiry_warning: {
    icon: FileX,
    label: "Evidence Expiry",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
  },
  vendor_risk_trajectory: {
    icon: TrendingDown,
    label: "Vendor Risk",
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
  training_at_risk: {
    icon: GraduationCap,
    label: "Training",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  incident_rate_spike: {
    icon: AlertTriangle,
    label: "Incident Spike",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  audit_readiness_gap: {
    icon: ClipboardList,
    label: "Audit Readiness",
    color: "text-rose-500",
    bg: "bg-rose-500/10",
  },
};

const DEFAULT_CATEGORY = {
  icon: Brain,
  label: "Predictive Alert",
  color: "text-muted-foreground",
  bg: "bg-muted",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDue(dueDate: string | null): string {
  if (!dueDate) return "";
  const days = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days}d`;
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    critical: "bg-red-500/15 text-red-600 border-red-200 dark:text-red-400 dark:border-red-800",
    high: "bg-amber-500/15 text-amber-600 border-amber-200 dark:text-amber-400 dark:border-amber-800",
    medium: "bg-blue-500/15 text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-800",
    low: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        styles[priority] ?? styles.low,
      )}
    >
      {priority}
    </span>
  );
}

// ─── Task row ─────────────────────────────────────────────────────────────────

function TaskRow({ task }: { task: PredictiveTask }) {
  const cat = CATEGORY_CONFIG[task.sourceEntityType] ?? DEFAULT_CATEGORY;
  const Icon = cat.icon;
  const due = formatDue(task.dueDate);
  const isOverdue = task.dueDate ? new Date(task.dueDate) < new Date() : false;

  return (
    <Link href="/lifecycle">
      <div className="group flex items-start gap-3 rounded-lg px-3 py-2.5 hover:bg-muted/50 transition-colors cursor-pointer">
        <div
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
            cat.bg,
          )}
        >
          <Icon className={cn("h-3.5 w-3.5", cat.color)} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium leading-snug line-clamp-1 group-hover:text-primary transition-colors">
              {task.title}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              <PriorityBadge priority={task.priority} />
            </div>
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground">{cat.label}</span>
            {due && (
              <>
                <span className="text-muted-foreground/40">·</span>
                <span
                  className={cn(
                    "text-[11px]",
                    isOverdue ? "text-red-500 font-medium" : "text-muted-foreground",
                  )}
                >
                  {due}
                </span>
              </>
            )}
          </div>
        </div>

        <ArrowRight className="h-3.5 w-3.5 shrink-0 mt-1 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
      </div>
    </Link>
  );
}

// ─── Summary strip ────────────────────────────────────────────────────────────

function SummaryStrip({ tasks }: { tasks: PredictiveTask[] }) {
  const counts: Record<string, number> = {};
  for (const task of tasks) {
    counts[task.sourceEntityType] = (counts[task.sourceEntityType] ?? 0) + 1;
  }

  const entries = Object.entries(counts).filter(([, n]) => n > 0);
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-3 pt-2 pb-1 border-t">
      {entries.map(([type, count]) => {
        const cat = CATEGORY_CONFIG[type] ?? DEFAULT_CATEGORY;
        const Icon = cat.icon;
        return (
          <span
            key={type}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
              cat.bg,
              cat.color,
            )}
          >
            <Icon className="h-3 w-3" />
            {count} {cat.label}
          </span>
        );
      })}
    </div>
  );
}

// ─── Main widget ──────────────────────────────────────────────────────────────

const VISIBLE_LIMIT = 6;

interface InsightsResponse {
  tasks: PredictiveTask[];
  summary: Record<string, number>;
}

export function PredictiveInsightsWidget() {
  const [expanded, setExpanded] = useState(false);

  const { data, isLoading } = useQuery<InsightsResponse>({
    queryKey: ["/api/predictive/insights"],
  });

  const tasks = data?.tasks ?? [];

  const criticalCount = tasks.filter((t) => t.priority === "critical").length;
  const highCount = tasks.filter((t) => t.priority === "high").length;

  const visible = tasks.slice(0, VISIBLE_LIMIT);
  const overflow = tasks.slice(VISIBLE_LIMIT);
  const hasMore = overflow.length > 0;

  return (
    <Card className="glass-spatial border-white/20 elevate-3d-1 overflow-hidden">
      <CardHeader className="pb-2 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl glass-spatial elevate-3d-1 bg-primary/5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-primary"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="3.5"
                  fill="currentColor"
                  fillOpacity="0.2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                <g className="orbit-rotate origin-center">
                  <circle cx="12" cy="5" r="1.2" fill="currentColor" />
                  <circle cx="12" cy="19" r="1.2" fill="currentColor" />
                  <circle cx="5" cy="12" r="1.2" fill="currentColor" />
                  <circle cx="19" cy="12" r="1.2" fill="currentColor" />
                  <ellipse
                    cx="12"
                    cy="12"
                    rx="7"
                    ry="7"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                    opacity="0.3"
                  />
                </g>
              </svg>
            </div>
            <div>
              <CardTitle className="text-base font-bold">Predictive Intelligence</CardTitle>
              <p className="text-[11px] text-muted-foreground/80 mt-0.5 font-medium">
                Forecasts where compliance gaps are most likely to emerge next
              </p>
            </div>
          </div>

          {!isLoading && tasks.length > 0 && (
            <div className="flex items-center gap-1.5">
              {criticalCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-red-500/15 border border-red-200 dark:border-red-800 px-2 py-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400">
                  {criticalCount} critical
                </span>
              )}
              {highCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  {highCount} high
                </span>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-0 pb-3">
        {/* Loading */}
        {isLoading && (
          <div className="space-y-1 px-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 py-2.5">
                <Skeleton className="h-7 w-7 rounded-md shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-5 w-14 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <p className="text-sm font-medium">All clear</p>
            <p className="text-xs text-muted-foreground">
              No predictive alerts — you're ahead of potential issues
            </p>
          </div>
        )}

        {/* Task list */}
        {!isLoading && tasks.length > 0 && (
          <>
            <div className="space-y-0.5">
              {visible.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </div>

            {hasMore && (
              <Collapsible open={expanded} onOpenChange={setExpanded}>
                <CollapsibleContent>
                  <div className="space-y-0.5">
                    {overflow.map((task) => (
                      <TaskRow key={task.id} task={task} />
                    ))}
                  </div>
                </CollapsibleContent>
                <CollapsibleTrigger asChild>
                  <button className="flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")}
                    />
                    {expanded ? "Show less" : `Show ${overflow.length} more`}
                  </button>
                </CollapsibleTrigger>
              </Collapsible>
            )}

            <SummaryStrip tasks={tasks} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
