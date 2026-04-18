import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Inbox, CheckCircle2, AlertTriangle, Shield, Users, Building2, ClipboardList, FileText, Handshake,
  ChevronRight, Clock, MoreHorizontal, BellOff, ExternalLink, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type {
  WorkItem, WorkItemPortal, WorkItemPriority, WorkItemSource,
  WorkItemUrgencyBand, WorkItemsResponse,
} from "@shared/work-items";

const SOURCE_META: Record<WorkItemSource, { icon: React.ComponentType<{ className?: string }>; bg: string; color: string; label: string }> = {
  incident:               { icon: AlertTriangle, bg: "bg-red-500/10",     color: "text-red-600 dark:text-red-400",       label: "Incident" },
  dsar:                   { icon: Users,         bg: "bg-blue-500/10",    color: "text-blue-600 dark:text-blue-400",     label: "DSAR" },
  evidence_review:        { icon: FileText,      bg: "bg-violet-500/10",  color: "text-violet-600 dark:text-violet-400", label: "Evidence" },
  vendor_review:          { icon: Building2,     bg: "bg-amber-500/10",   color: "text-amber-600 dark:text-amber-400",   label: "Vendor" },
  breach_notification:    { icon: Shield,        bg: "bg-rose-500/10",    color: "text-rose-600 dark:text-rose-400",     label: "Breach" },
  remediation_task:       { icon: ClipboardList, bg: "bg-orange-500/10",  color: "text-orange-600 dark:text-orange-400", label: "Remediation" },
  mdf_request:            { icon: Handshake,     bg: "bg-emerald-500/10", color: "text-emerald-600 dark:text-emerald-400", label: "MDF" },
  partner_application:    { icon: Handshake,     bg: "bg-teal-500/10",    color: "text-teal-600 dark:text-teal-400",     label: "Partner App" },
  demo_request:           { icon: Users,         bg: "bg-sky-500/10",     color: "text-sky-600 dark:text-sky-400",       label: "Demo" },
  commission_approval:    { icon: ClipboardList, bg: "bg-emerald-500/10", color: "text-emerald-600 dark:text-emerald-400", label: "Commission" },
  regulatory_impact:      { icon: FileText,      bg: "bg-indigo-500/10",  color: "text-indigo-600 dark:text-indigo-400", label: "Regulatory" },
  deadline:               { icon: Clock,         bg: "bg-amber-500/10",   color: "text-amber-600 dark:text-amber-400",   label: "Deadline" },
};

const PRIORITY_DOT: Record<WorkItemPriority, string> = {
  critical: "bg-red-500",
  high:     "bg-orange-500",
  medium:   "bg-amber-500",
  low:      "bg-blue-400",
};

const URGENCY_BANDS: Array<{ key: WorkItemUrgencyBand; label: string; tone: string }> = [
  { key: "overdue",  label: "Overdue",   tone: "text-red-600 dark:text-red-400" },
  { key: "today",    label: "Today",     tone: "text-orange-600 dark:text-orange-400" },
  { key: "thisWeek", label: "This Week", tone: "text-amber-600 dark:text-amber-400" },
  { key: "later",    label: "Later",     tone: "text-muted-foreground" },
];

interface TodayInboxProps {
  portal: WorkItemPortal;
  initialLimit?: number;
  className?: string;
}

export function TodayInbox({ portal, initialLimit = 8, className }: TodayInboxProps) {
  const [scope, setScope] = useState<"team" | "mine">("team");
  const [filter, setFilter] = useState<"all" | WorkItemPriority>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);
  const { toast } = useToast();

  const queryKey = ["/api/work-items", { portal, scope }] as const;
  const { data, isLoading, isError } = useQuery<WorkItemsResponse>({
    queryKey,
    queryFn: async () => {
      const res = await fetch(`/api/work-items?portal=${portal}&scope=${scope}`, { credentials: "include" });
      if (!res.ok) throw new Error("failed");
      return res.json();
    },
    refetchInterval: 60_000,
  });

  const items = useMemo(() => {
    const list = data?.items ?? [];
    return filter === "all" ? list : list.filter(i => i.priority === filter);
  }, [data, filter]);

  const grouped = useMemo(() => {
    const groups: Record<WorkItemUrgencyBand, WorkItem[]> = {
      overdue: [], today: [], thisWeek: [], later: [],
    };
    for (const it of items) groups[it.urgencyBand].push(it);
    return groups;
  }, [items]);

  const completeMutation = useMutation({
    mutationFn: async (itemId: string) =>
      apiRequest("POST", `/api/work-items/${encodeURIComponent(itemId)}/actions/complete`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-items"] });
    },
    onError: (e: any) => toast({ title: "Could not complete", description: e?.message || "Try again", variant: "destructive" }),
  });

  const snoozeMutation = useMutation({
    mutationFn: async ({ itemId, hours }: { itemId: string; hours: number }) => {
      const snoozeUntil = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
      return apiRequest("POST", `/api/work-items/${encodeURIComponent(itemId)}/actions/snooze`, { snoozeUntil });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-items"] });
    },
    onError: (e: any) => toast({ title: "Could not snooze", description: e?.message || "Try again", variant: "destructive" }),
  });

  const bulkMutation = useMutation({
    mutationFn: async ({ itemIds, action, snoozeUntil }: { itemIds: string[]; action: "complete" | "snooze"; snoozeUntil?: string }) =>
      apiRequest("POST", "/api/work-items/bulk", { itemIds, action, snoozeUntil }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-items"] });
      setSelected(new Set());
      toast({ title: `${variables.itemIds.length} item${variables.itemIds.length !== 1 ? "s" : ""} ${variables.action === "complete" ? "completed" : "snoozed"}` });
    },
    onError: (e: any) => toast({ title: "Bulk action failed", description: e?.message || "Try again", variant: "destructive" }),
  });

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // ----- loading / error / empty -----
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
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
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
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Inbox className="h-4 w-4 text-primary" />
              Today
            </CardTitle>
            <ScopeToggle scope={scope} setScope={setScope} />
          </div>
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
  const allFilteredIds = items.map(i => i.id);
  const allSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const visibleBands = URGENCY_BANDS.map(b => ({ ...b, list: grouped[b.key] }))
    .filter(b => b.list.length > 0);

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
              {counts.total} item{counts.total !== 1 ? "s" : ""} · {counts.overdue} overdue · {counts.today} today
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <ScopeToggle scope={scope} setScope={setScope} />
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
        </div>

        {/* Bulk action bar */}
        {selected.size > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2" data-testid="bar-bulk-actions">
            <Checkbox
              checked={allSelected}
              onCheckedChange={() => setSelected(allSelected ? new Set() : new Set(allFilteredIds))}
              data-testid="checkbox-bulk-all"
            />
            <span className="text-xs font-medium">{selected.size} selected</span>
            <div className="flex-1" />
            <Button
              size="sm" variant="outline" className="h-7 text-xs"
              disabled={bulkMutation.isPending}
              onClick={() => bulkMutation.mutate({ itemIds: Array.from(selected), action: "complete" })}
              data-testid="button-bulk-complete"
            >
              {bulkMutation.isPending ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
              Complete
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm" variant="outline" className="h-7 text-xs"
                  disabled={bulkMutation.isPending}
                  data-testid="button-bulk-snooze"
                >
                  <BellOff className="h-3 w-3 mr-1" /> Snooze
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {[
                  { label: "4 hours", hours: 4 },
                  { label: "1 day", hours: 24 },
                  { label: "3 days", hours: 24 * 3 },
                  { label: "1 week", hours: 24 * 7 },
                ].map(opt => (
                  <DropdownMenuItem
                    key={opt.hours}
                    onClick={() => bulkMutation.mutate({
                      itemIds: Array.from(selected),
                      action: "snooze",
                      snoozeUntil: new Date(Date.now() + opt.hours * 60 * 60 * 1000).toISOString(),
                    })}
                    data-testid={`menu-bulk-snooze-${opt.hours}h`}
                  >
                    {opt.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size="sm" variant="ghost" className="h-7 text-xs"
              onClick={() => setSelected(new Set())}
              data-testid="button-bulk-clear"
            >
              Clear
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-0">
        {items.length === 0 ? (
          <p className="px-4 py-8 text-sm text-center text-muted-foreground">
            No items match this filter.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {visibleBands.map(band => {
              const list = showAll ? band.list : band.list.slice(0, initialLimit);
              return (
                <div key={band.key} data-testid={`band-${band.key}`}>
                  <div className="flex items-center gap-2 px-4 py-2 bg-muted/20 border-b border-border/50">
                    <span className={cn("text-[10px] font-bold uppercase tracking-wider", band.tone)}>
                      {band.label}
                    </span>
                    <span className="text-[10px] tabular-nums text-muted-foreground">{band.list.length}</span>
                  </div>
                  {list.map(item => (
                    <WorkItemRow
                      key={item.id}
                      item={item}
                      selected={selected.has(item.id)}
                      onSelect={() => toggleSelect(item.id)}
                      onComplete={() => completeMutation.mutate(item.id)}
                      onSnooze={(hours) => snoozeMutation.mutate({ itemId: item.id, hours })}
                      isPending={completeMutation.isPending || snoozeMutation.isPending}
                    />
                  ))}
                  {!showAll && band.list.length > initialLimit && (
                    <div className="px-4 py-2 text-center bg-muted/10">
                      <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setShowAll(true)} data-testid="button-show-all-band">
                        + {band.list.length - initialLimit} more in {band.label}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {showAll && items.length > initialLimit && (
          <div className="p-3 border-t border-border bg-muted/10 text-center">
            <Button variant="ghost" size="sm" onClick={() => setShowAll(false)} className="h-7 text-xs" data-testid="button-show-less">
              Show less
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ----- subcomponents -----

function ScopeToggle({ scope, setScope }: { scope: "team" | "mine"; setScope: (s: "team" | "mine") => void }) {
  return (
    <div className="flex items-center rounded-md border border-border bg-muted/20 p-0.5" data-testid="toggle-scope">
      {(["team", "mine"] as const).map(s => (
        <button
          key={s}
          onClick={() => setScope(s)}
          data-testid={`scope-${s}`}
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded transition-colors",
            scope === s ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {s === "team" ? "Team" : "Mine"}
        </button>
      ))}
    </div>
  );
}

function WorkItemRow({
  item, selected, onSelect, onComplete, onSnooze, isPending,
}: {
  item: WorkItem;
  selected: boolean;
  onSelect: () => void;
  onComplete: () => void;
  onSnooze: (hours: number) => void;
  isPending: boolean;
}) {
  const meta = SOURCE_META[item.source] ?? SOURCE_META.deadline;
  const Icon = meta.icon;
  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3 transition-colors group",
        selected ? "bg-primary/5" : "hover:bg-accent/50",
      )}
      data-testid={`workitem-${item.id}`}
    >
      <div className="pt-1 shrink-0">
        <Checkbox checked={selected} onCheckedChange={onSelect} data-testid={`checkbox-${item.id}`} />
      </div>
      <div className={cn("flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5", meta.bg)}>
        <Icon className={cn("h-4 w-4", meta.color)} />
      </div>
      <Link href={item.href} className="flex-1 min-w-0 cursor-pointer">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", PRIORITY_DOT[item.priority])} />
          <p className="text-sm font-medium truncate">{item.title}</p>
          <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-px rounded bg-muted text-muted-foreground border border-border shrink-0">
            {meta.label}
          </span>
          {item.badge && (
            <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-px rounded bg-primary/10 text-primary border border-primary/20 shrink-0">
              {item.badge}
            </span>
          )}
        </div>
        {item.description && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {item.dueAt ? `Due ${new Date(item.dueAt).toLocaleDateString()} · ` : ""}
            {item.description}
          </p>
        )}
      </Link>
      <div className="flex items-center gap-1 shrink-0">
        <Link href={item.href}>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" data-testid={`button-open-${item.id}`} title="Open">
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </Link>
        <Button
          size="sm" variant="ghost" className="h-7 w-7 p-0 text-emerald-600 hover:text-emerald-700"
          disabled={isPending}
          onClick={onComplete}
          data-testid={`button-complete-${item.id}`}
          title="Mark complete"
        >
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" data-testid={`button-more-${item.id}`}>
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={onComplete} data-testid={`menu-complete-${item.id}`}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark complete
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onSnooze(4)}><BellOff className="h-3.5 w-3.5 mr-2" /> Snooze 4 hours</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSnooze(24)}><BellOff className="h-3.5 w-3.5 mr-2" /> Snooze 1 day</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSnooze(24 * 3)}><BellOff className="h-3.5 w-3.5 mr-2" /> Snooze 3 days</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSnooze(24 * 7)}><BellOff className="h-3.5 w-3.5 mr-2" /> Snooze 1 week</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
