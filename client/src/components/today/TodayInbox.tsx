import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Inbox,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Users,
  Building2,
  ClipboardList,
  FileText,
  Handshake,
  ChevronRight,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkItem, WorkItemPortal, WorkItemPriority, WorkItemSource, WorkItemsResponse } from "@shared/work-items";

const SOURCE_META: Record<WorkItemSource, { icon: React.ComponentType<{ className?: string }>; bg: string; color: string }> = {
  incident:               { icon: AlertTriangle, bg: "bg-red-500/10",     color: "text-red-600 dark:text-red-400" },
  dsar:                   { icon: Users,         bg: "bg-blue-500/10",    color: "text-blue-600 dark:text-blue-400" },
  evidence_review:        { icon: FileText,      bg: "bg-violet-500/10",  color: "text-violet-600 dark:text-violet-400" },
  vendor_review:          { icon: Building2,     bg: "bg-amber-500/10",   color: "text-amber-600 dark:text-amber-400" },
  breach_notification:    { icon: Shield,        bg: "bg-rose-500/10",    color: "text-rose-600 dark:text-rose-400" },
  remediation_task:       { icon: ClipboardList, bg: "bg-orange-500/10",  color: "text-orange-600 dark:text-orange-400" },
  mdf_request:            { icon: Handshake,     bg: "bg-emerald-500/10", color: "text-emerald-600 dark:text-emerald-400" },
  partner_application:    { icon: Handshake,     bg: "bg-teal-500/10",    color: "text-teal-600 dark:text-teal-400" },
  demo_request:           { icon: Users,         bg: "bg-sky-500/10",     color: "text-sky-600 dark:text-sky-400" },
  commission_approval:    { icon: ClipboardList, bg: "bg-emerald-500/10", color: "text-emerald-600 dark:text-emerald-400" },
  regulatory_impact:      { icon: FileText,      bg: "bg-indigo-500/10",  color: "text-indigo-600 dark:text-indigo-400" },
  deadline:               { icon: Clock,         bg: "bg-amber-500/10",   color: "text-amber-600 dark:text-amber-400" },
};

const PRIORITY_DOT: Record<WorkItemPriority, string> = {
  critical: "bg-red-500",
  high:     "bg-orange-500",
  medium:   "bg-amber-500",
  low:      "bg-blue-400",
};

interface TodayInboxProps {
  portal: WorkItemPortal;
  initialLimit?: number;
  className?: string;
}

export function TodayInbox({ portal, initialLimit = 7, className }: TodayInboxProps) {
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState<"all" | WorkItemPriority>("all");

  const { data, isLoading, isError } = useQuery<WorkItemsResponse>({
    queryKey: ["/api/work-items", { portal }],
    refetchInterval: 60_000,
  });

  const items = useMemo(() => {
    const list = data?.items ?? [];
    return filter === "all" ? list : list.filter(i => i.priority === filter);
  }, [data, filter]);

  const visible = showAll ? items : items.slice(0, initialLimit);

  if (isLoading) {
    return (
      <Card className={className} data-testid="card-today-inbox-loading">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" />
            Today
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className={className} data-testid="card-today-inbox-error">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" />
            Today
          </CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Could not load your work items. Try refreshing.
        </CardContent>
      </Card>
    );
  }

  if (!data || data.counts.total === 0) {
    return (
      <Card className={className} data-testid="card-today-inbox-empty">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" />
            Today
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 mb-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="text-sm font-medium">All clear</p>
          <p className="text-xs text-muted-foreground mt-1">Nothing needs your attention right now</p>
        </CardContent>
      </Card>
    );
  }

  const { counts } = data;

  return (
    <Card className={className} data-testid="card-today-inbox">
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Inbox className="h-4 w-4 text-primary" />
              Today
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {counts.total} item{counts.total !== 1 ? "s" : ""} need your attention
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(["all", "critical", "high", "medium"] as const).map(f => {
              const count = f === "all" ? counts.total : counts[f];
              if (f !== "all" && count === 0) return null;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  data-testid={`filter-priority-${f}`}
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded-md border transition-colors",
                    filter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted/30 text-muted-foreground border-border hover:bg-muted",
                  )}
                >
                  {f} {count > 0 && <span className="ml-0.5 tabular-nums">{count}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {visible.length === 0 ? (
          <p className="px-4 py-8 text-sm text-center text-muted-foreground">
            No items match this filter.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {visible.map((item: WorkItem) => {
              const meta = SOURCE_META[item.source] ?? SOURCE_META.deadline;
              const Icon = meta.icon;
              return (
                <Link href={item.href} key={item.id}>
                  <div
                    className="flex items-start gap-3 px-4 py-3 hover:bg-accent/50 transition-colors group cursor-pointer"
                    data-testid={`workitem-${item.id}`}
                  >
                    <div className={cn("flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5", meta.bg)}>
                      <Icon className={cn("h-4 w-4", meta.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", PRIORITY_DOT[item.priority])} />
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        {item.badge && (
                          <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-px rounded bg-primary/10 text-primary border border-primary/20 shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {item.meta ? `${item.meta} · ` : ""}{item.description}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 mt-2" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        {items.length > initialLimit && (
          <div className="p-3 border-t border-border bg-muted/10 text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll(s => !s)}
              data-testid="button-toggle-show-all"
              className="h-7 text-xs"
            >
              {showAll ? "Show less" : `Show ${items.length - initialLimit} more`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
