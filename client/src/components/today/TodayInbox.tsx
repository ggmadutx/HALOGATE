import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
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
  Clock,
  MoreHorizontal,
  BellOff,
  ExternalLink,
  Loader2,
  UserPlus,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type {
  WorkItem,
  WorkItemPortal,
  WorkItemPriority,
  WorkItemSource,
  WorkItemUrgencyBand,
  WorkItemsResponse,
} from "@shared/work-items";

const SOURCE_META: Record<
  WorkItemSource,
  { icon: React.ComponentType<{ className?: string }>; bg: string; color: string; label: string }
> = {
  incident: {
    icon: AlertTriangle,
    bg: "bg-red-500/10",
    color: "text-red-600 dark:text-red-400",
    label: "Incident",
  },
  dsar: {
    icon: Users,
    bg: "bg-blue-500/10",
    color: "text-blue-600 dark:text-blue-400",
    label: "DSAR",
  },
  evidence_review: {
    icon: FileText,
    bg: "bg-violet-500/10",
    color: "text-violet-600 dark:text-violet-400",
    label: "Evidence",
  },
  vendor_review: {
    icon: Building2,
    bg: "bg-amber-500/10",
    color: "text-amber-600 dark:text-amber-400",
    label: "Vendor",
  },
  breach_notification: {
    icon: Shield,
    bg: "bg-rose-500/10",
    color: "text-rose-600 dark:text-rose-400",
    label: "Breach",
  },
  remediation_task: {
    icon: ClipboardList,
    bg: "bg-orange-500/10",
    color: "text-orange-600 dark:text-orange-400",
    label: "Remediation",
  },
  training_overdue: {
    icon: ClipboardList,
    bg: "bg-yellow-500/10",
    color: "text-yellow-700 dark:text-yellow-400",
    label: "Training",
  },
  access_request: {
    icon: Shield,
    bg: "bg-fuchsia-500/10",
    color: "text-fuchsia-600 dark:text-fuchsia-400",
    label: "Access",
  },
  mdf_request: {
    icon: Handshake,
    bg: "bg-emerald-500/10",
    color: "text-emerald-600 dark:text-emerald-400",
    label: "MDF",
  },
  partner_application: {
    icon: Handshake,
    bg: "bg-teal-500/10",
    color: "text-teal-600 dark:text-teal-400",
    label: "Partner App",
  },
  demo_request: {
    icon: Users,
    bg: "bg-sky-500/10",
    color: "text-sky-600 dark:text-sky-400",
    label: "Demo",
  },
  commission_approval: {
    icon: ClipboardList,
    bg: "bg-emerald-500/10",
    color: "text-emerald-600 dark:text-emerald-400",
    label: "Commission",
  },
  regulatory_impact: {
    icon: FileText,
    bg: "bg-indigo-500/10",
    color: "text-indigo-600 dark:text-indigo-400",
    label: "Regulatory",
  },
  deadline: {
    icon: Clock,
    bg: "bg-amber-500/10",
    color: "text-amber-600 dark:text-amber-400",
    label: "Deadline",
  },
};

const PRIORITY_DOT: Record<WorkItemPriority, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-amber-500",
  low: "bg-blue-400",
};

const URGENCY_BANDS: Array<{ key: WorkItemUrgencyBand; label: string; tone: string }> = [
  { key: "overdue", label: "Overdue", tone: "text-red-600 dark:text-red-400" },
  { key: "today", label: "Today", tone: "text-orange-600 dark:text-orange-400" },
  { key: "thisWeek", label: "This Week", tone: "text-amber-600 dark:text-amber-400" },
  { key: "later", label: "Later", tone: "text-muted-foreground" },
];

interface DirectoryUser {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

interface TodayInboxProps {
  portal: WorkItemPortal;
  initialLimit?: number;
  className?: string;
  defaultScope?: "team" | "mine";
}

export function TodayInbox({ portal, initialLimit = 8, className, defaultScope }: TodayInboxProps) {
  const [scope, setScope] = useState<"team" | "mine">(
    defaultScope ?? (portal === "customer" ? "mine" : "team"),
  );
  const [filter, setFilter] = useState<"all" | WorkItemPriority>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);
  const [snoozeFor, setSnoozeFor] = useState<{ ids: string[]; bulk: boolean } | null>(null);
  const [snoozeHours, setSnoozeHours] = useState(24);
  const [snoozeReason, setSnoozeReason] = useState("");
  const { toast } = useToast();

  const queryKey = ["/api/work-items", { portal, scope }] as const;
  const { data, isLoading, isError } = useQuery<WorkItemsResponse>({
    queryKey,
    queryFn: async () => {
      const res = await fetch(`/api/work-items?portal=${portal}&scope=${scope}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("failed");
      return res.json();
    },
    refetchInterval: 60_000,
  });

  // Directory of assignable users (loaded lazily when first needed).
  // Preload the directory once on mount so per-row Assign menus are populated
  // immediately (per-row dropdowns don't re-trigger the bulk popover's onOpen).
  const [directoryWanted, setDirectoryWanted] = useState(true);
  const { data: directory } = useQuery<DirectoryUser[]>({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await fetch("/api/users", { credentials: "include" });
      if (!res.ok) return [];
      const json = await res.json();
      return Array.isArray(json) ? json : (json.users ?? []);
    },
    enabled: directoryWanted,
    staleTime: 60_000,
  });

  const items = useMemo(() => {
    const list = data?.items ?? [];
    return filter === "all" ? list : list.filter((i) => i.priority === filter);
  }, [data, filter]);

  const grouped = useMemo(() => {
    const groups: Record<WorkItemUrgencyBand, WorkItem[]> = {
      overdue: [],
      today: [],
      thisWeek: [],
      later: [],
    };
    for (const it of items) groups[it.urgencyBand].push(it);
    return groups;
  }, [items]);

  const completeMutation = useMutation({
    mutationFn: async (itemId: string) =>
      apiRequest("POST", `/api/work-items/${encodeURIComponent(itemId)}/actions/complete`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/work-items"] }),
    onError: (e: Error) =>
      toast({
        title: "Could not complete",
        description: e?.message || "Try again",
        variant: "destructive",
      }),
  });

  const snoozeMutation = useMutation({
    mutationFn: async (vars: { ids: string[]; hours: number; reason?: string; bulk: boolean }) => {
      const snoozeUntil = new Date(Date.now() + vars.hours * 60 * 60 * 1000).toISOString();
      if (vars.bulk) {
        return apiRequest("POST", "/api/work-items/bulk", {
          itemIds: vars.ids,
          action: "snooze",
          snoozeUntil,
          reason: vars.reason,
        });
      }
      return apiRequest(
        "POST",
        `/api/work-items/${encodeURIComponent(vars.ids[0])}/actions/snooze`,
        {
          snoozeUntil,
          reason: vars.reason,
        },
      );
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-items"] });
      setSnoozeFor(null);
      setSnoozeReason("");
      if (vars.bulk) setSelected(new Set());
      toast({ title: `Snoozed ${vars.ids.length} item${vars.ids.length !== 1 ? "s" : ""}` });
    },
    onError: (e: Error) =>
      toast({
        title: "Could not snooze",
        description: e?.message || "Try again",
        variant: "destructive",
      }),
  });

  const assignMutation = useMutation({
    mutationFn: async ({
      ids,
      assignTo,
      bulk,
    }: {
      ids: string[];
      assignTo: string;
      bulk: boolean;
    }) => {
      if (bulk) {
        return apiRequest("POST", "/api/work-items/bulk", {
          itemIds: ids,
          action: "assign",
          assignTo,
        });
      }
      return apiRequest("POST", `/api/work-items/${encodeURIComponent(ids[0])}/actions/assign`, {
        assignTo,
      });
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-items"] });
      if (vars.bulk) setSelected(new Set());
      toast({ title: `Assigned ${vars.ids.length} item${vars.ids.length !== 1 ? "s" : ""}` });
    },
    onError: (e: Error) =>
      toast({
        title: "Could not assign",
        description: e?.message || "Try again",
        variant: "destructive",
      }),
  });

  const bulkCompleteMutation = useMutation({
    mutationFn: async (ids: string[]) =>
      apiRequest("POST", "/api/work-items/bulk", { itemIds: ids, action: "complete" }),
    onSuccess: (_d, ids) => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-items"] });
      setSelected(new Set());
      toast({ title: `${ids.length} item${ids.length !== 1 ? "s" : ""} completed` });
    },
    onError: (e: Error) =>
      toast({
        title: "Bulk complete failed",
        description: e?.message || "Try again",
        variant: "destructive",
      }),
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExport = (selectedIds?: string[]) => {
    const params = new URLSearchParams({ portal, scope });
    if (selectedIds && selectedIds.length > 0) {
      params.set("ids", selectedIds.join(","));
    }
    window.location.href = `/api/work-items/export.csv?${params.toString()}`;
  };

  // ----- loading / error / empty -----
  if (isLoading) {
    return (
      <Card className={className} data-testid="card-today-inbox-loading">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" /> Today
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className={className} data-testid="card-today-inbox-error">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" /> Today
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
              <Inbox className="h-4 w-4 text-primary" /> Today
            </CardTitle>
            <div className="flex items-center gap-2">
              <ScopeToggle scope={scope} setScope={setScope} />
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={handleExport}
                data-testid="button-export-csv"
              >
                <Download className="h-3 w-3 mr-1" /> Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 mb-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="text-sm font-medium">All clear</p>
          <p className="text-xs text-muted-foreground mt-1">
            Nothing needs your attention right now
          </p>
        </CardContent>
      </Card>
    );
  }

  const { counts } = data;
  const allFilteredIds = items.map((i) => i.id);
  const allSelected = allFilteredIds.length > 0 && allFilteredIds.every((id) => selected.has(id));
  const visibleBands = URGENCY_BANDS.map((b) => ({ ...b, list: grouped[b.key] })).filter(
    (b) => b.list.length > 0,
  );

  return (
    <>
      <Card className={className} data-testid="card-today-inbox">
        <CardHeader className="pb-3 border-b">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Inbox className="h-4 w-4 text-primary" /> Today
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {counts.total} item{counts.total !== 1 ? "s" : ""} · {counts.overdue} overdue ·{" "}
                {counts.today} today
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ScopeToggle scope={scope} setScope={setScope} />
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={handleExport}
                data-testid="button-export-csv"
              >
                <Download className="h-3 w-3 mr-1" /> Export
              </Button>
              <div className="flex items-center gap-1.5">
                {(["all", "critical", "high", "medium"] as const).map((f) => {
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

          {selected.size > 0 && (
            <div
              className="mt-3 flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 flex-wrap"
              data-testid="bar-bulk-actions"
            >
              <Checkbox
                checked={allSelected}
                onCheckedChange={() =>
                  setSelected(allSelected ? new Set() : new Set(allFilteredIds))
                }
                data-testid="checkbox-bulk-all"
              />
              <span className="text-xs font-medium">{selected.size} selected</span>
              <div className="flex-1" />
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                disabled={bulkCompleteMutation.isPending}
                onClick={() => bulkCompleteMutation.mutate(Array.from(selected))}
                data-testid="button-bulk-complete"
              >
                {bulkCompleteMutation.isPending ? (
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                )}
                Complete
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => {
                  setSnoozeFor({ ids: Array.from(selected), bulk: true });
                  setSnoozeHours(24);
                }}
                data-testid="button-bulk-snooze"
              >
                <BellOff className="h-3 w-3 mr-1" /> Snooze
              </Button>
              <AssignPopover
                directory={directory ?? []}
                disabled={assignMutation.isPending}
                onOpen={() => setDirectoryWanted(true)}
                onAssign={(assignTo) =>
                  assignMutation.mutate({ ids: Array.from(selected), assignTo, bulk: true })
                }
                triggerTestId="button-bulk-assign"
              />
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => handleExport(Array.from(selected))}
                data-testid="button-bulk-export"
              >
                <Download className="h-3 w-3 mr-1" /> Export selected
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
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
              {visibleBands.map((band) => {
                const list = showAll ? band.list : band.list.slice(0, initialLimit);
                return (
                  <div key={band.key} data-testid={`band-${band.key}`}>
                    <div className="flex items-center gap-2 px-4 py-2 bg-muted/20 border-b border-border/50">
                      <span
                        className={cn("text-[10px] font-bold uppercase tracking-wider", band.tone)}
                      >
                        {band.label}
                      </span>
                      <span className="text-[10px] tabular-nums text-muted-foreground">
                        {band.list.length}
                      </span>
                    </div>
                    {list.map((item) => (
                      <WorkItemRow
                        key={item.id}
                        item={item}
                        directory={directory ?? []}
                        selected={selected.has(item.id)}
                        onSelect={() => toggleSelect(item.id)}
                        onComplete={() => completeMutation.mutate(item.id)}
                        onSnoozeWithReason={() => {
                          setSnoozeFor({ ids: [item.id], bulk: false });
                          setSnoozeHours(24);
                        }}
                        onAssign={(assignTo) =>
                          assignMutation.mutate({ ids: [item.id], assignTo, bulk: false })
                        }
                        isPending={completeMutation.isPending || assignMutation.isPending}
                      />
                    ))}
                    {!showAll && band.list.length > initialLimit && (
                      <div className="px-4 py-2 text-center bg-muted/10">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs"
                          onClick={() => setShowAll(true)}
                          data-testid="button-show-all-band"
                        >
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
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAll(false)}
                className="h-7 text-xs"
                data-testid="button-show-less"
              >
                Show less
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!snoozeFor}
        onOpenChange={(o) => {
          if (!o) {
            setSnoozeFor(null);
            setSnoozeReason("");
          }
        }}
      >
        <DialogContent data-testid="dialog-snooze">
          <DialogHeader>
            <DialogTitle>
              Snooze {snoozeFor?.ids.length ?? 0} item
              {(snoozeFor?.ids.length ?? 0) !== 1 ? "s" : ""}
            </DialogTitle>
            <DialogDescription>
              Choose how long to hide this from your inbox. A reason is recorded in the audit log.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Snooze for</Label>
              <div className="mt-1 flex gap-1">
                {[
                  { label: "4h", h: 4 },
                  { label: "1d", h: 24 },
                  { label: "3d", h: 72 },
                  { label: "1w", h: 168 },
                ].map((opt) => (
                  <button
                    key={opt.h}
                    onClick={() => setSnoozeHours(opt.h)}
                    data-testid={`snooze-duration-${opt.h}`}
                    className={cn(
                      "text-xs px-3 py-1.5 rounded-md border transition-colors",
                      snoozeHours === opt.h
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/30 border-border hover:bg-muted",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="snooze-reason" className="text-xs">
                Reason (optional but recommended)
              </Label>
              <Textarea
                id="snooze-reason"
                value={snoozeReason}
                onChange={(e) => setSnoozeReason(e.target.value)}
                placeholder="e.g. waiting on vendor response"
                className="mt-1 text-sm"
                rows={3}
                data-testid="input-snooze-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setSnoozeFor(null);
                setSnoozeReason("");
              }}
              data-testid="button-snooze-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                snoozeFor &&
                snoozeMutation.mutate({
                  ids: snoozeFor.ids,
                  hours: snoozeHours,
                  reason: snoozeReason.trim() || undefined,
                  bulk: snoozeFor.bulk,
                })
              }
              disabled={snoozeMutation.isPending}
              data-testid="button-snooze-confirm"
            >
              {snoozeMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              Snooze
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ----- subcomponents -----

function ScopeToggle({
  scope,
  setScope,
}: {
  scope: "team" | "mine";
  setScope: (s: "team" | "mine") => void;
}) {
  return (
    <div
      className="flex items-center rounded-md border border-border bg-muted/20 p-0.5"
      data-testid="toggle-scope"
    >
      {(["mine", "team"] as const).map((s) => (
        <button
          key={s}
          onClick={() => setScope(s)}
          data-testid={`scope-${s}`}
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded transition-colors",
            scope === s
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {s === "team" ? "Team" : "Mine"}
        </button>
      ))}
    </div>
  );
}

function userLabel(u: DirectoryUser): string {
  const name = [u.firstName, u.lastName].filter(Boolean).join(" ").trim();
  return name || u.email || u.id;
}

function AssignPopover({
  directory,
  disabled,
  onAssign,
  onOpen,
  triggerTestId,
}: {
  directory: DirectoryUser[];
  disabled?: boolean;
  onAssign: (userId: string) => void;
  onOpen?: () => void;
  triggerTestId: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) onOpen?.();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs"
          disabled={disabled}
          data-testid={triggerTestId}
        >
          <UserPlus className="h-3 w-3 mr-1" /> Assign
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="end">
        <Command>
          <CommandInput placeholder="Search teammates…" data-testid="input-assign-search" />
          <CommandList>
            <CommandEmpty>No teammates found.</CommandEmpty>
            <CommandGroup>
              {directory.slice(0, 100).map((u) => (
                <CommandItem
                  key={u.id}
                  value={`${userLabel(u)} ${u.email ?? ""}`}
                  onSelect={() => {
                    onAssign(u.id);
                    setOpen(false);
                  }}
                  data-testid={`assign-option-${u.id}`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm">{userLabel(u)}</span>
                    {u.email && <span className="text-xs text-muted-foreground">{u.email}</span>}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function WorkItemRow({
  item,
  directory,
  selected,
  onSelect,
  onComplete,
  onSnoozeWithReason,
  onAssign,
  isPending,
}: {
  item: WorkItem;
  directory: DirectoryUser[];
  selected: boolean;
  onSelect: () => void;
  onComplete: () => void;
  onSnoozeWithReason: () => void;
  onAssign: (userId: string) => void;
  isPending: boolean;
}) {
  const meta = SOURCE_META[item.source] ?? SOURCE_META.deadline;
  const Icon = meta.icon;
  const assignedUser = item.assignedTo
    ? directory.find((u) => u.id === item.assignedTo)
    : undefined;
  const ownerUser = item.ownerUserId ? directory.find((u) => u.id === item.ownerUserId) : undefined;
  // Owner display: prefer owner from source record, fall back to short id so
  // every row satisfies the "show owner" requirement even when the directory
  // hasn't loaded yet.
  const ownerLabel =
    item.ownerName ||
    (ownerUser
      ? userLabel(ownerUser)
      : item.ownerUserId
        ? `${item.ownerUserId.slice(0, 6)}…`
        : null);
  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3 transition-colors group",
        selected ? "bg-primary/5" : "hover:bg-accent/50",
      )}
      data-testid={`workitem-${item.id}`}
    >
      <div className="pt-1 shrink-0">
        <Checkbox
          checked={selected}
          onCheckedChange={onSelect}
          data-testid={`checkbox-${item.id}`}
        />
      </div>
      <div
        className={cn(
          "flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5",
          meta.bg,
        )}
      >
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
          {assignedUser && (
            <span
              className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-px rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 shrink-0"
              data-testid={`assigned-${item.id}`}
            >
              {userLabel(assignedUser)}
            </span>
          )}
          {ownerLabel && !assignedUser && (
            <span
              className="text-[9px] font-medium uppercase tracking-wide px-1.5 py-px rounded bg-muted text-muted-foreground border border-border shrink-0"
              data-testid={`owner-${item.id}`}
            >
              Owner: {ownerLabel}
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
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            data-testid={`button-open-${item.id}`}
            title="Open"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </Link>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 text-emerald-600 hover:text-emerald-700"
          disabled={isPending}
          onClick={onComplete}
          data-testid={`button-complete-${item.id}`}
          title="Mark complete"
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              data-testid={`button-more-${item.id}`}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={onComplete} data-testid={`menu-complete-${item.id}`}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark complete
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onSnoozeWithReason} data-testid={`menu-snooze-${item.id}`}>
              <BellOff className="h-3.5 w-3.5 mr-2" /> Snooze with reason…
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Assign to
            </div>
            <div className="max-h-44 overflow-auto">
              {directory.slice(0, 20).map((u) => (
                <DropdownMenuItem
                  key={u.id}
                  onClick={() => onAssign(u.id)}
                  data-testid={`menu-assign-${item.id}-${u.id}`}
                >
                  <UserPlus className="h-3.5 w-3.5 mr-2" /> {userLabel(u)}
                </DropdownMenuItem>
              ))}
              {directory.length === 0 && (
                <div className="px-2 py-1.5 text-xs text-muted-foreground">
                  No teammates available.
                </div>
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
