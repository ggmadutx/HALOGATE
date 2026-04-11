import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Link } from "wouter";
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
  Sparkles,
  ChevronRight,
  FileCheck,
  Globe,
} from "lucide-react";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";

interface NeuralBriefing {
  id: number;
  briefingType: string;
  headline: string;
  narrative: string;
  priority: string;
  actionItems: string[];
  eventCount: number;
  isRead: boolean;
  createdAt: string;
}

interface PredictiveTask {
  id: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string | null;
  sourceEntityType: string;
  status: string;
}

interface InsightsResponse {
  tasks: PredictiveTask[];
  summary: Record<string, number>;
}

function GriotMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2C5.8 2 4 3.8 4 6c0 1.4.7 2.6 1.8 3.4L5 14h6l-.8-4.6C11.3 8.6 12 7.4 12 6c0-2.2-1.8-4-4-4z"
        fill="currentColor"
        className="text-amber-400"
        opacity="0.9"
      />
      <path
        d="M6.5 14h3l-.3-1.5h-2.4L6.5 14z"
        fill="currentColor"
        className="text-amber-300"
        opacity="0.6"
      />
    </svg>
  );
}

const priorityConfig: Record<string, { label: string; color: string; dot: string }> = {
  critical: { label: "Critical", color: "text-red-600", dot: "bg-red-500" },
  high: { label: "High", color: "text-orange-600", dot: "bg-orange-500" },
  medium: { label: "Advisory", color: "text-amber-600", dot: "bg-amber-500" },
  low: { label: "Info", color: "text-amber-500", dot: "bg-amber-400" },
};

const CATEGORY_CONFIG: Record<string, { icon: React.ElementType; label: string; color: string; bg: string }> = {
  bcdr_failure_trend: { icon: Shield, label: "BCDR Trend", color: "text-purple-500", bg: "bg-purple-500/10" },
  evidence_expiry_warning: { icon: FileX, label: "Evidence Expiry", color: "text-orange-500", bg: "bg-orange-500/10" },
  vendor_risk_trajectory: { icon: TrendingDown, label: "Vendor Risk", color: "text-red-500", bg: "bg-red-500/10" },
  training_at_risk: { icon: GraduationCap, label: "Training", color: "text-blue-500", bg: "bg-blue-500/10" },
  incident_rate_spike: { icon: AlertTriangle, label: "Incident Spike", color: "text-amber-500", bg: "bg-amber-500/10" },
  audit_readiness_gap: { icon: ClipboardList, label: "Audit Readiness", color: "text-rose-500", bg: "bg-rose-500/10" },
};

const DEFAULT_CATEGORY = { icon: Brain, label: "Predictive Alert", color: "text-muted-foreground", bg: "bg-muted" };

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
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", styles[priority] ?? styles.low)}>
      {priority}
    </span>
  );
}

function TaskRow({ task }: { task: PredictiveTask }) {
  const cat = CATEGORY_CONFIG[task.sourceEntityType] ?? DEFAULT_CATEGORY;
  const Icon = cat.icon;
  const due = formatDue(task.dueDate);
  const isOverdue = task.dueDate ? new Date(task.dueDate) < new Date() : false;

  return (
    <Link href="/lifecycle">
      <div className="group flex items-start gap-3 rounded-lg px-3 py-2 hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`intel-task-${task.id}`}>
        <div className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md", cat.bg)}>
          <Icon className={cn("h-3 w-3", cat.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium leading-snug line-clamp-1 group-hover:text-primary transition-colors">{task.title}</p>
            <PriorityBadge priority={task.priority} />
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">{cat.label}</span>
            {due && (
              <>
                <span className="text-muted-foreground/40">·</span>
                <span className={cn("text-[10px]", isOverdue ? "text-red-500 font-medium" : "text-muted-foreground")}>{due}</span>
              </>
            )}
          </div>
        </div>
        <ArrowRight className="h-3 w-3 shrink-0 mt-1 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
      </div>
    </Link>
  );
}

const quickActions = [
  { label: "Evidence Status", href: "/audit/vault", icon: FileCheck },
  { label: "Risk Profile", href: "/risk-assessment", icon: Shield },
  { label: "Corridors", href: "/market", icon: Globe },
];

const VISIBLE_LIMIT = 4;

export function SovereignIntelligenceCenter() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const { data: briefing, isLoading: briefingLoading } = useQuery<NeuralBriefing | null>({
    queryKey: ["/api/neural-briefings/latest"],
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/neural-briefings/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/neural-briefings/latest"] });
    },
  });

  const { data: insightsData, isLoading: insightsLoading } = useQuery<InsightsResponse>({
    queryKey: ["/api/predictive/insights"],
  });

  const tasks = insightsData?.tasks ?? [];
  const criticalCount = tasks.filter(t => t.priority === "critical").length;
  const highCount = tasks.filter(t => t.priority === "high").length;
  const visible = tasks.slice(0, VISIBLE_LIMIT);
  const overflow = tasks.slice(VISIBLE_LIMIT);
  const hasMore = overflow.length > 0;

  const priority = briefing ? (priorityConfig[briefing.priority] ?? priorityConfig.medium) : null;
  const actionItems: string[] = briefing && Array.isArray(briefing.actionItems) ? briefing.actionItems : [];

  return (
    <>
      <Card
        className={cn(
          "overflow-hidden transition-all duration-300",
          briefing && !briefing.isRead
            ? "border-amber-500/30 shadow-[0_0_20px_-8px_rgba(245,158,11,0.12)]"
            : "border-border"
        )}
        data-testid="sovereign-intelligence-center"
      >
        <CardHeader className="pb-2 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                <GriotMark />
                {briefing && !briefing.isRead && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 border-2 border-card" />
                )}
              </div>
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  Sovereign Intelligence
                </CardTitle>
                <p className="text-[11px] text-muted-foreground/80 mt-0.5">
                  {briefingLoading ? "Loading..." : briefing ? "Griot has a briefing for you" : "Predictive compliance signals"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!insightsLoading && tasks.length > 0 && (
                <div className="hidden sm:flex items-center gap-1.5">
                  {criticalCount > 0 && (
                    <span className="inline-flex items-center rounded-full bg-red-500/15 border border-red-200 dark:border-red-800 px-2 py-0.5 text-[10px] font-semibold text-red-600 dark:text-red-400">
                      {criticalCount} critical
                    </span>
                  )}
                  {highCount > 0 && (
                    <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                      {highCount} high
                    </span>
                  )}
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-xs gap-1.5 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-500/5"
                onClick={() => setSheetOpen(true)}
                data-testid="button-talk-to-griot"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Talk to Griot</span>
                <ChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-0 pb-0">
          {briefing && (
            <button
              type="button"
              className={cn(
                "w-full text-left px-4 py-3 border-b cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !briefing.isRead ? "bg-amber-500/5 hover:bg-amber-500/8" : "hover:bg-muted/30"
              )}
              onClick={() => {
                if (!briefing.isRead) markReadMutation.mutate(briefing.id);
              }}
              data-testid="griot-briefing-section"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[9px] font-mono text-amber-500/70 uppercase tracking-widest">Briefing</span>
                    {priority && (
                      <>
                        <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
                        <span className="text-[10px] text-muted-foreground">{priority.label}</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground line-clamp-1" data-testid="griot-briefing-headline">
                    {briefing.headline}
                  </p>
                  {actionItems.length > 0 && !briefing.isRead && (
                    <div className="flex items-center gap-2 mt-2 overflow-x-auto hide-scrollbar">
                      {actionItems.slice(0, 3).map((item, i) => (
                        <span key={i} className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md flex-shrink-0 max-w-[180px] truncate">
                          {item}
                        </span>
                      ))}
                      {actionItems.length > 3 && (
                        <span className="text-[9px] text-muted-foreground/50 flex-shrink-0">+{actionItems.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="hidden md:flex items-center gap-2 flex-shrink-0">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link href={action.href} key={action.label}>
                        <Badge
                          variant="outline"
                          className="cursor-pointer hover:bg-accent transition-colors text-[10px] gap-1 py-0.5 border-border/60"
                          data-testid={`griot-quick-${action.label.toLowerCase().replace(/\s/g, "-")}`}
                        >
                          <Icon className="h-3 w-3" />
                          {action.label}
                        </Badge>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </button>
          )}

          {insightsLoading && (
            <div className="space-y-1 px-3 py-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <Skeleton className="h-6 w-6 rounded-md shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-5 w-14 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          )}

          {!insightsLoading && tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-6 text-center px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </div>
              <p className="text-sm font-medium">All clear</p>
              <p className="text-xs text-muted-foreground">No predictive alerts — you're ahead of potential issues</p>
            </div>
          )}

          {!insightsLoading && tasks.length > 0 && (
            <div className="pt-1 pb-2">
              <div className="px-3 pb-1">
                <span className="text-[9px] font-mono text-muted-foreground/60 uppercase tracking-widest">Predictive Signals</span>
              </div>
              <div className="space-y-0">
                {visible.map(task => (
                  <TaskRow key={task.id} task={task} />
                ))}
              </div>

              {hasMore && (
                <Collapsible open={expanded} onOpenChange={setExpanded}>
                  <CollapsibleContent>
                    <div className="space-y-0">
                      {overflow.map(task => (
                        <TaskRow key={task.id} task={task} />
                      ))}
                    </div>
                  </CollapsibleContent>
                  <CollapsibleTrigger asChild>
                    <button className="flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors" data-testid="button-toggle-intel-tasks">
                      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} />
                      {expanded ? "Show less" : `Show ${overflow.length} more`}
                    </button>
                  </CollapsibleTrigger>
                </Collapsible>
              )}

              <SummaryStrip tasks={tasks} />
            </div>
          )}
        </CardContent>
      </Card>

      <GriotSideSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}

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
          <span key={type} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", cat.bg, cat.color)}>
            <Icon className="h-3 w-3" />
            {count} {cat.label}
          </span>
        );
      })}
    </div>
  );
}
