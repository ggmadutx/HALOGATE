import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  ArrowRight,
  Search,
  Keyboard,
  Globe,
  TrendingUp,
  Star,
  Plus,
  Play,
  FileText,
  GraduationCap,
  Building2,
  Zap,
  UserPlus,
  Mail,
  Shield,
  BarChart3,
  Upload,
  RefreshCw,
  ClipboardList,
  Handshake,
  DollarSign,
  HeartPulse,
  Key,
  AlertTriangle,
  Bell,
  FileSearch,
  ShieldAlert,
  Users,
  Database,
  Loader2,
} from "lucide-react";
import {
  searchPages,
  detectCurrentPortal,
  getPagesByPortal,
  getPageByPath,
  type PageEntry,
  type PortalType,
} from "@/lib/pageIndex";
import {
  COMMAND_ACTIONS,
  searchCommandActions,
  isActionVisible,
  type CommandActionDef,
  type CommandRecord,
  type CommandRoleScope,
} from "@shared/command-actions";
import {
  getGriotCommandActions,
  getRuntimeCommandActions,
  workItemIcon,
  WORK_ITEM_PRIORITY_DOT,
} from "@/lib/commandRegistry";
import type { WorkItem, WorkItemsResponse } from "@shared/work-items";
import { useAuth, isPlatformStaff, isCustomerUser, isReseller } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
// queryClient is the shared singleton; no useQueryClient hook needed here.

const ICONS: Record<string, typeof Plus> = {
  Plus,
  Play,
  FileText,
  GraduationCap,
  Building2,
  Zap,
  UserPlus,
  Mail,
  Shield,
  BarChart3,
  Upload,
  RefreshCw,
  ClipboardList,
  Handshake,
  DollarSign,
  HeartPulse,
  Key,
  AlertTriangle,
  Bell,
  Search,
  Database,
};

function actionIcon(name: string): typeof Plus {
  return ICONS[name] ?? Zap;
}

const RECORD_TYPE_ICONS: Record<CommandRecord["type"], typeof Plus> = {
  policy: FileText,
  dsar: FileSearch,
  vendor: Building2,
  incident: ShieldAlert,
  control: Shield,
};

// Deterministic tenant chip palette. Hashing the tenantId (or name fallback)
// keeps the same colour for a tenant across renders / palette opens so staff
// build muscle memory ("ACME is the green one"). Light/dark variants both
// stay readable on muted backgrounds.
const TENANT_CHIP_PALETTE: { bg: string; text: string; ring: string }[] = [
  {
    bg: "bg-sky-100 dark:bg-sky-900/40",
    text: "text-sky-800 dark:text-sky-200",
    ring: "ring-sky-300/60 dark:ring-sky-700/60",
  },
  {
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
    text: "text-emerald-800 dark:text-emerald-200",
    ring: "ring-emerald-300/60 dark:ring-emerald-700/60",
  },
  {
    bg: "bg-amber-100 dark:bg-amber-900/40",
    text: "text-amber-800 dark:text-amber-200",
    ring: "ring-amber-300/60 dark:ring-amber-700/60",
  },
  {
    bg: "bg-violet-100 dark:bg-violet-900/40",
    text: "text-violet-800 dark:text-violet-200",
    ring: "ring-violet-300/60 dark:ring-violet-700/60",
  },
  {
    bg: "bg-rose-100 dark:bg-rose-900/40",
    text: "text-rose-800 dark:text-rose-200",
    ring: "ring-rose-300/60 dark:ring-rose-700/60",
  },
  {
    bg: "bg-cyan-100 dark:bg-cyan-900/40",
    text: "text-cyan-800 dark:text-cyan-200",
    ring: "ring-cyan-300/60 dark:ring-cyan-700/60",
  },
  {
    bg: "bg-orange-100 dark:bg-orange-900/40",
    text: "text-orange-800 dark:text-orange-200",
    ring: "ring-orange-300/60 dark:ring-orange-700/60",
  },
  {
    bg: "bg-lime-100 dark:bg-lime-900/40",
    text: "text-lime-800 dark:text-lime-200",
    ring: "ring-lime-300/60 dark:ring-lime-700/60",
  },
];

function tenantChipClasses(seed: string): { bg: string; text: string; ring: string } {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(h) % TENANT_CHIP_PALETTE.length;
  return TENANT_CHIP_PALETTE[idx];
}

function tenantInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Recents are scoped per-user so shared browsers don't cross-contaminate.
const RECENT_PAGES_KEY = "halogate_recent_pages";
const RECENT_ACTIONS_KEY = "halogate_recent_actions";
const RECENT_RECORDS_KEY = "halogate_recent_records";
const FRECENCY_KEY = "halogate_frecency";
const MAX_RECENT_PAGES = 12;
const MAX_RECENT_ACTIONS = 10;
const MAX_RECENT_RECORDS = 10;

function userKey(base: string, userId: string | null | undefined): string {
  return userId ? `${base}::${userId}` : `${base}::anon`;
}

interface RecentPage {
  path: string;
  title: string;
  timestamp: number;
  portal: PortalType;
}

interface RecentAction {
  id: string;
  timestamp: number;
  portal: PortalType;
}

interface RecentRecord {
  id: string;
  type: CommandRecord["type"];
  title: string;
  url: string;
  timestamp: number;
}

interface FrecencyEntry {
  path: string;
  count: number;
  lastVisit: number;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* noop */
  }
}

function getRecentPages(userId: string | null | undefined): RecentPage[] {
  return readJson<RecentPage[]>(userKey(RECENT_PAGES_KEY, userId), []);
}

function getRecentActions(userId: string | null | undefined): RecentAction[] {
  return readJson<RecentAction[]>(userKey(RECENT_ACTIONS_KEY, userId), []);
}

function getRecentRecords(userId: string | null | undefined): RecentRecord[] {
  return readJson<RecentRecord[]>(userKey(RECENT_RECORDS_KEY, userId), []);
}

function getFrecencyData(userId: string | null | undefined): Record<string, FrecencyEntry> {
  return readJson<Record<string, FrecencyEntry>>(userKey(FRECENCY_KEY, userId), {});
}

function updateFrecency(path: string, userId: string | null | undefined) {
  const data = getFrecencyData(userId);
  const existing = data[path] || { path, count: 0, lastVisit: 0 };
  existing.count++;
  existing.lastVisit = Date.now();
  data[path] = existing;
  writeJson(userKey(FRECENCY_KEY, userId), data);
}

function getFrecencyScore(entry: FrecencyEntry): number {
  const hoursSinceVisit = (Date.now() - entry.lastVisit) / (1000 * 60 * 60);
  const recencyBoost = Math.max(0, 100 - hoursSinceVisit * 2);
  const frequencyScore = Math.min(entry.count * 10, 100);
  return recencyBoost * 0.6 + frequencyScore * 0.4;
}

function saveRecentPage(
  path: string,
  title: string,
  portal: PortalType,
  userId: string | null | undefined,
) {
  const existing = getRecentPages(userId).filter((p) => p.path !== path);
  writeJson(
    userKey(RECENT_PAGES_KEY, userId),
    [{ path, title, timestamp: Date.now(), portal }, ...existing].slice(0, MAX_RECENT_PAGES),
  );
  updateFrecency(path, userId);
}

function saveRecentAction(id: string, portal: PortalType, userId: string | null | undefined) {
  const existing = getRecentActions(userId).filter((a) => a.id !== id);
  writeJson(
    userKey(RECENT_ACTIONS_KEY, userId),
    [{ id, timestamp: Date.now(), portal }, ...existing].slice(0, MAX_RECENT_ACTIONS),
  );
}

function saveRecentRecord(record: CommandRecord, userId: string | null | undefined) {
  const existing = getRecentRecords(userId).filter(
    (r) => !(r.id === record.id && r.type === record.type),
  );
  writeJson(
    userKey(RECENT_RECORDS_KEY, userId),
    [
      {
        id: record.id,
        type: record.type,
        title: record.title,
        url: record.url,
        timestamp: Date.now(),
      },
      ...existing,
    ].slice(0, MAX_RECENT_RECORDS),
  );
}

function deriveRoleScope(user: ReturnType<typeof useAuth>["user"]): CommandRoleScope | null {
  if (isPlatformStaff(user)) return "platform-staff";
  if (isReseller(user)) return "reseller";
  if (isCustomerUser(user)) return "customer";
  return null;
}

function postAudit(payload: Record<string, unknown>) {
  // Fire-and-forget; failures must never block UX.
  fetch("/api/audit/command-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  }).catch(() => undefined);
}

export const OPEN_COMMAND_EVENT = "open-command-palette";

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT));
}

export function CommandInterface() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [location, setLocation] = useLocation();
  const [searchScope, setSearchScope] = useState<PortalType | "all" | "auto">("auto");
  const [executingId, setExecutingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const currentPortal = detectCurrentPortal(location);
  const role = useMemo(() => deriveRoleScope(user), [user]);
  const userId = user?.id ?? null;

  const effectiveScope: PortalType | undefined = useMemo(() => {
    if (searchScope === "all") return undefined;
    if (searchScope === "auto") return currentPortal;
    return searchScope;
  }, [searchScope, currentPortal]);

  // Track recents on navigation (per-user).
  useEffect(() => {
    const page = getPageByPath(location);
    if (page) saveRecentPage(page.path, page.title, page.portal, userId);
  }, [location, userId]);

  // ⌘K open / close + Tab cycles search scope between auto and all.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
        return;
      }
      if (open && e.key === "Tab" && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSearchScope((s) => (s === "auto" ? "all" : "auto"));
      }
    };
    const onOpenEvent = () => setOpen(true);
    document.addEventListener("keydown", down);
    window.addEventListener(OPEN_COMMAND_EVENT, onOpenEvent);
    return () => {
      document.removeEventListener("keydown", down);
      window.removeEventListener(OPEN_COMMAND_EVENT, onOpenEvent);
    };
  }, [open]);

  // Debounce query for record search.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 220);
    return () => clearTimeout(t);
  }, [query]);

  const handleOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery("");
      setSearchScope("auto");
    }
  }, []);

  const closePalette = useCallback(() => handleOpenChange(false), [handleOpenChange]);

  const navigateTo = useCallback(
    (path: string) => {
      setLocation(path);
      closePalette();
    },
    [setLocation, closePalette],
  );

  // -------- Records (server search) --------
  // Server is the source of truth for what records the caller may see —
  // it enforces role + tenant scoping. Customers see only their own tenant,
  // platform staff see records across every tenant, and resellers see
  // records belonging to the customers they manage.
  const recordsEnabled = open && debouncedQuery.length >= 2;

  const { data: recordsData, isLoading: recordsLoading } = useQuery<{ results: CommandRecord[] }>({
    queryKey: ["/api/search/records", { q: debouncedQuery, portal: effectiveScope ?? "all" }],
    queryFn: async () => {
      const params = new URLSearchParams({ q: debouncedQuery, limit: "12" });
      if (effectiveScope) params.set("portal", effectiveScope);
      const res = await fetch(`/api/search/records?${params.toString()}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Record search failed (${res.status})`);
      return res.json();
    },
    enabled: recordsEnabled,
    staleTime: 15_000,
  });

  const records = recordsData?.results ?? [];

  // When the server returned tenant attribution for >1 distinct tenant we
  // render one CommandGroup per tenant so a partner / staff member can scan
  // by customer instead of by record type. Records keep their server-side
  // ordering inside each group (the API already sorts by tenantName when
  // cross-tenant), so this is a cheap O(n) walk.
  const recordsByTenant = useMemo(() => {
    const groups = new Map<
      string,
      { tenantId?: string; tenantName?: string; items: CommandRecord[] }
    >();
    for (const r of records) {
      const key = r.tenantId ?? r.tenantName ?? "__self__";
      const bucket = groups.get(key);
      if (bucket) bucket.items.push(r);
      else groups.set(key, { tenantId: r.tenantId, tenantName: r.tenantName, items: [r] });
    }
    return Array.from(groups.values());
  }, [records]);

  const isCrossTenantResults =
    recordsByTenant.some((g) => !!g.tenantName) && recordsByTenant.length > 1;

  // -------- Actions (registry) --------
  // We merge three registries: the static `COMMAND_ACTIONS`, the Griot
  // adapter (so users can fire AI actions from ⌘K), and any runtime items
  // modules registered via `registerCommandItems()`.
  // When scope is "all" (effectiveScope === undefined) we deliberately pass
  // `undefined` so action matching spans every portal the role can access,
  // not just the current portal.
  // Recompute on every render while open: runtime registrations may happen
  // mid-session (e.g. a feature mounts after the palette is first opened),
  // and the underlying lists are tiny so this stays cheap.
  const runtimeSnapshot = open ? getRuntimeCommandActions() : [];
  const allActions = useMemo<CommandActionDef[]>(
    () => [...COMMAND_ACTIONS, ...getGriotCommandActions(), ...runtimeSnapshot],
    [runtimeSnapshot],
  );

  const visibleActions = useMemo(
    () =>
      allActions.filter((a) =>
        isActionVisible(
          a,
          effectiveScope ?? (searchScope === "all" ? undefined : currentPortal),
          role,
        ),
      ),
    [allActions, effectiveScope, currentPortal, role, searchScope],
  );

  const matchingActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const portal = effectiveScope ?? (searchScope === "all" ? undefined : currentPortal);
    if (!q) return [];
    // Reuse `searchCommandActions` for static entries (richer ranking) and
    // do a simple substring scan over the merged list for Griot/runtime so
    // we don't lose them.
    const staticMatches = searchCommandActions(query, portal, role, 10);
    const dynamicMatches = allActions
      .filter((a) => !COMMAND_ACTIONS.includes(a))
      .filter((a) => isActionVisible(a, portal, role))
      .filter(
        (a) =>
          a.label.toLowerCase().includes(q) ||
          (a.description ?? "").toLowerCase().includes(q) ||
          a.keywords.some((k) => k.toLowerCase().includes(q)),
      )
      .slice(0, 6);
    // De-dup by id, static first.
    const seen = new Set(staticMatches.map((a) => a.id));
    return [...staticMatches, ...dynamicMatches.filter((a) => !seen.has(a.id))];
  }, [query, effectiveScope, currentPortal, role, searchScope, allActions]);

  // -------- Work items (live, tenant-scoped) --------
  // Surfaces open inbox items so ⌘K can jump straight to e.g. an overdue
  // DSAR or a partner application without going through the Today inbox.
  // We query the same endpoint the inbox uses, so caching is shared.
  const workItemsPortal = effectiveScope ?? currentPortal;
  const { data: workItemsData } = useQuery<WorkItemsResponse>({
    queryKey: ["/api/work-items", { portal: workItemsPortal, scope: "team" }],
    queryFn: async () => {
      const res = await fetch(`/api/work-items?portal=${workItemsPortal}&scope=team`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(`work items failed (${res.status})`);
      return res.json();
    },
    enabled: open,
    staleTime: 30_000,
  });

  const workItems = workItemsData?.items ?? [];

  const matchingWorkItems = useMemo<WorkItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return workItems.slice(0, 5);
    return workItems
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          (it.description ?? "").toLowerCase().includes(q) ||
          it.source.toLowerCase().includes(q) ||
          (it.badge ?? "").toLowerCase().includes(q) ||
          (it.ownerName ?? "").toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [workItems, query]);

  // -------- Recents (per-user) --------
  const recentActions = useMemo(() => {
    if (!open) return [];
    const all = getRecentActions(userId);
    const portalFilter = effectiveScope ?? currentPortal;
    return all
      .filter((r) => r.portal === portalFilter)
      .slice(0, 5)
      .map((r) => COMMAND_ACTIONS.find((a) => a.id === r.id))
      .filter((a): a is CommandActionDef => !!a && isActionVisible(a, portalFilter, role));
  }, [open, effectiveScope, currentPortal, role, userId]);

  const recentRecords = useMemo(() => {
    if (!open) return [];
    return getRecentRecords(userId).slice(0, 5);
  }, [open, userId]);

  const recentPages = useMemo(() => {
    const all = getRecentPages(userId);
    if (effectiveScope) return all.filter((p) => p.portal === effectiveScope);
    return all;
  }, [open, effectiveScope, userId]);

  // -------- Navigation search --------
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const results = searchPages(query, effectiveScope, 12);
    const frecency = getFrecencyData(userId);
    return results.sort((a, b) => {
      const aScore = frecency[a.path] ? getFrecencyScore(frecency[a.path]) : 0;
      const bScore = frecency[b.path] ? getFrecencyScore(frecency[b.path]) : 0;
      if (aScore > 0 && bScore > 0) return bScore - aScore;
      if (aScore > 0) return -1;
      if (bScore > 0) return 1;
      return 0;
    });
  }, [query, effectiveScope]);

  // -------- Action execution --------
  const runAction = useCallback(
    async (action: CommandActionDef) => {
      const portal = effectiveScope ?? currentPortal;
      saveRecentAction(action.id, portal, userId);

      const auditBase = {
        actionId: action.id,
        actionLabel: action.label,
        kind: action.kind,
        navigateTo: action.navigateTo,
        invokePath: action.invoke?.path,
        portal,
      };

      // Pure navigate.
      if (action.navigateTo && !action.invoke) {
        postAudit({ ...auditBase, status: "succeeded" });
        navigateTo(action.navigateTo);
        return;
      }

      // Inline API invocation.
      if (action.invoke) {
        setExecutingId(action.id);
        postAudit({ ...auditBase, status: "initiated" });
        try {
          await apiRequest(action.invoke.method, action.invoke.path, action.invoke.body);
          // Targeted invalidation per registry — never invalidate everything.
          if (action.invalidateKeys?.length) {
            for (const key of action.invalidateKeys) {
              queryClient.invalidateQueries({ queryKey: [key] });
            }
          }
          postAudit({ ...auditBase, status: "succeeded" });
          toast({
            title: action.successMessage ?? `${action.label} done`,
            duration: 2500,
          });
          if (action.navigateTo) navigateTo(action.navigateTo);
          else closePalette();
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          postAudit({ ...auditBase, status: "failed", error: msg });
          toast({
            title: `${action.label} failed`,
            description: msg,
            variant: "destructive",
          });
        } finally {
          setExecutingId(null);
        }
        return;
      }

      // Event-only action.
      if (action.emitEvent) {
        window.dispatchEvent(
          new CustomEvent(action.emitEvent.name, { detail: action.emitEvent.detail }),
        );
        postAudit({ ...auditBase, status: "succeeded" });
        closePalette();
      }
    },
    [effectiveScope, currentPortal, navigateTo, toast, closePalette],
  );

  const openRecord = useCallback(
    (record: CommandRecord) => {
      saveRecentRecord(record, userId);
      postAudit({
        actionId: `record.open.${record.type}`,
        actionLabel: record.title,
        kind: "navigate",
        navigateTo: record.url,
        recordType: record.type,
        recordId: record.id,
        portal: effectiveScope ?? currentPortal,
        status: "succeeded",
      });
      navigateTo(record.url);
    },
    [effectiveScope, currentPortal, navigateTo],
  );

  const portalLabel =
    currentPortal === "admin"
      ? "Admin Portal"
      : currentPortal === "partner"
        ? "Partner Portal"
        : "Mission Control";

  const scopeLabel =
    searchScope === "all"
      ? "All Portals"
      : searchScope === "auto"
        ? portalLabel
        : searchScope === "admin"
          ? "Admin Portal"
          : searchScope === "partner"
            ? "Partner Portal"
            : "Mission Control";

  const hasQuery = query.trim().length > 0;

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange}>
      <div className="flex items-center border-b px-3 gap-2" data-testid="command-interface-header">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search actions, records, pages in ${scopeLabel.toLowerCase()}...`}
          className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          data-testid="input-command-search"
        />
        <button
          onClick={() => setSearchScope((s) => (s === "auto" ? "all" : "auto"))}
          className="shrink-0 flex items-center gap-1 text-xs px-2 py-1 rounded-md border hover:bg-muted transition-colors"
          data-testid="button-search-scope"
        >
          <Globe className="h-3 w-3" />
          {searchScope === "all" ? "All" : "Current"}
        </button>
      </div>

      <CommandList className="max-h-[460px]" data-testid="command-interface-list">
        {hasQuery ? (
          <>
            {/* ACTIONS */}
            {matchingActions.length > 0 && (
              <>
                <CommandGroup heading="Actions">
                  {matchingActions.map((action) => {
                    const Icon = actionIcon(action.iconName);
                    const isRunning = executingId === action.id;
                    return (
                      <CommandItem
                        key={`action-${action.id}`}
                        value={`action ${action.label} ${action.keywords.join(" ")}`}
                        onSelect={() => runAction(action)}
                        disabled={isRunning}
                        className="gap-3"
                        data-testid={`command-action-${action.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 border border-primary/20 shrink-0">
                          {isRunning ? (
                            <Loader2 className="h-4 w-4 text-primary animate-spin" />
                          ) : (
                            <Icon className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{action.label}</span>
                          {action.description && (
                            <p className="text-xs text-muted-foreground truncate">
                              {action.description}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 shrink-0 capitalize"
                        >
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          {action.kind}
                        </Badge>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* WORK ITEMS */}
            {matchingWorkItems.length > 0 && (
              <>
                <CommandGroup heading="Work items">
                  {matchingWorkItems.map((item) => {
                    const Icon = workItemIcon(item.source);
                    return (
                      <CommandItem
                        key={`workitem-${item.id}`}
                        value={`workitem ${item.title} ${item.source} ${item.badge ?? ""} ${item.description ?? ""}`}
                        onSelect={() => navigateTo(item.href)}
                        className="gap-3"
                        data-testid={`command-workitem-${item.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted border shrink-0 relative">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span
                            className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-background ${WORK_ITEM_PRIORITY_DOT[item.priority]}`}
                            aria-hidden
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{item.title}</span>
                          {(item.badge || item.description) && (
                            <p className="text-xs text-muted-foreground truncate">
                              {item.badge ? `${item.badge}` : ""}
                              {item.badge && item.description ? " · " : ""}
                              {item.description ?? ""}
                            </p>
                          )}
                        </div>
                        {item.urgencyBand === "overdue" && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0 shrink-0">
                            Overdue
                          </Badge>
                        )}
                        {item.urgencyBand === "today" && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 shrink-0 border-orange-500/40 text-orange-600 dark:text-orange-400"
                          >
                            Today
                          </Badge>
                        )}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* RECORDS */}
            {recordsEnabled && (
              <>
                {recordsLoading && (
                  <CommandGroup heading="Records">
                    <div className="flex items-center gap-2 px-2 py-3 text-xs text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" /> Searching records…
                    </div>
                  </CommandGroup>
                )}
                {!recordsLoading && records.length === 0 && (
                  <CommandGroup heading="Records">
                    <div className="px-2 py-3 text-xs text-muted-foreground">
                      No matching records found.
                    </div>
                  </CommandGroup>
                )}
                {!recordsLoading &&
                  recordsByTenant.map((group, groupIdx) => {
                    // When the caller can see multiple tenants, give each tenant
                    // its own group heading so cross-tenant scanning is fast.
                    // Otherwise (single tenant or own tenant) keep the generic
                    // "Records" heading for backwards-compatible UX.
                    const heading =
                      isCrossTenantResults && group.tenantName
                        ? group.tenantName
                        : groupIdx === 0
                          ? "Records"
                          : undefined;
                    const chip = group.tenantName
                      ? tenantChipClasses(group.tenantId ?? group.tenantName)
                      : null;
                    return (
                      <CommandGroup
                        key={`records-group-${group.tenantId ?? group.tenantName ?? "self"}`}
                        heading={
                          heading ? (
                            <span className="flex items-center gap-2">
                              {chip && isCrossTenantResults && (
                                <span
                                  className={`inline-flex items-center justify-center h-4 w-4 rounded text-[9px] font-semibold ${chip.bg} ${chip.text}`}
                                  aria-hidden
                                  data-testid={`tenant-chip-heading-${group.tenantId ?? group.tenantName}`}
                                >
                                  {tenantInitials(group.tenantName ?? "?")}
                                </span>
                              )}
                              <span>{heading}</span>
                            </span>
                          ) : undefined
                        }
                      >
                        {group.items.map((record) => {
                          const Icon = RECORD_TYPE_ICONS[record.type] ?? Database;
                          const itemChip = record.tenantName
                            ? tenantChipClasses(record.tenantId ?? record.tenantName)
                            : null;
                          return (
                            <CommandItem
                              key={`record-${record.type}-${record.id}`}
                              value={`record ${record.type} ${record.title} ${record.subtitle ?? ""} ${record.tenantName ?? ""}`}
                              onSelect={() => openRecord(record)}
                              className="gap-3"
                              data-testid={`command-record-${record.type}-${record.id}`}
                            >
                              <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted border shrink-0">
                                <Icon className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="font-medium truncate">{record.title}</span>
                                {record.subtitle && (
                                  <p className="text-xs text-muted-foreground truncate">
                                    {record.subtitle}
                                  </p>
                                )}
                              </div>
                              {itemChip && record.tenantName && (
                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md shrink-0 max-w-[140px] ring-1 ${itemChip.bg} ${itemChip.text} ${itemChip.ring}`}
                                  title={record.tenantName}
                                  data-testid={`tenant-chip-${record.tenantId ?? record.tenantName}-${record.id}`}
                                >
                                  <span className="font-semibold">
                                    {tenantInitials(record.tenantName)}
                                  </span>
                                  <span className="truncate">{record.tenantName}</span>
                                </span>
                              )}
                              {record.status && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 shrink-0"
                                >
                                  {record.status}
                                </Badge>
                              )}
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    );
                  })}
                <CommandSeparator />
              </>
            )}

            {/* NAVIGATE */}
            {searchResults.length > 0 ? (
              <CommandGroup heading="Navigate">
                {searchResults.map((page) => {
                  const Icon = page.icon;
                  const frecency = getFrecencyData(userId)[page.path];
                  return (
                    <CommandItem
                      key={page.path}
                      value={`navigate ${page.title} ${page.shortTitle} ${page.keywords.join(" ")}`}
                      onSelect={() => navigateTo(page.path)}
                      className="gap-3"
                      data-testid={`command-navigate-${page.path.replace(/\//g, "-")}`}
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted border shrink-0">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">{page.title}</span>
                          {frecency && frecency.count > 2 && (
                            <Star className="h-3 w-3 text-amber-500 shrink-0" />
                          )}
                          {page.portal !== currentPortal && (
                            <Badge variant="outline" className="text-[10px] px-1 py-0 shrink-0">
                              {page.portal === "admin"
                                ? "Admin"
                                : page.portal === "partner"
                                  ? "Partner"
                                  : "App"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{page.description}</p>
                      </div>
                      <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ) : (
              matchingActions.length === 0 &&
              matchingWorkItems.length === 0 &&
              records.length === 0 &&
              !recordsLoading && (
                <CommandEmpty>
                  <div className="text-center py-6">
                    <Search className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium">No results for "{query}"</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Try different keywords or{" "}
                      <button
                        className="text-primary underline"
                        onClick={() => setSearchScope("all")}
                      >
                        search all portals
                      </button>
                    </p>
                  </div>
                </CommandEmpty>
              )
            )}
          </>
        ) : (
          <>
            {/* TOP WORK ITEMS (no query) */}
            {matchingWorkItems.length > 0 && (
              <>
                <CommandGroup heading="Top work items">
                  {matchingWorkItems.map((item) => {
                    const Icon = workItemIcon(item.source);
                    return (
                      <CommandItem
                        key={`top-workitem-${item.id}`}
                        value={`top workitem ${item.title} ${item.source}`}
                        onSelect={() => navigateTo(item.href)}
                        className="gap-3"
                        data-testid={`command-top-workitem-${item.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted border shrink-0 relative">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span
                            className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-background ${WORK_ITEM_PRIORITY_DOT[item.priority]}`}
                            aria-hidden
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{item.title}</span>
                          {item.badge && (
                            <p className="text-xs text-muted-foreground truncate">{item.badge}</p>
                          )}
                        </div>
                        {item.urgencyBand === "overdue" && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0 shrink-0">
                            Overdue
                          </Badge>
                        )}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* RECENT ACTIONS */}
            {recentActions.length > 0 && (
              <>
                <CommandGroup heading="Recent actions">
                  {recentActions.map((action) => {
                    const Icon = actionIcon(action.iconName);
                    return (
                      <CommandItem
                        key={`recent-action-${action.id}`}
                        value={`recent action ${action.label}`}
                        onSelect={() => runAction(action)}
                        className="gap-3"
                        data-testid={`command-recent-action-${action.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 border border-primary/20 shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium truncate">{action.label}</span>
                        <Clock className="h-3 w-3 text-muted-foreground shrink-0 ml-auto" />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* QUICK ACTIONS */}
            {visibleActions.length > 0 && (
              <>
                <CommandGroup heading="Quick actions">
                  {visibleActions.slice(0, 6).map((action) => {
                    const Icon = actionIcon(action.iconName);
                    return (
                      <CommandItem
                        key={`qa-${action.id}`}
                        value={`quick ${action.label} ${action.keywords.join(" ")}`}
                        onSelect={() => runAction(action)}
                        className="gap-3"
                        data-testid={`command-quick-action-${action.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 border border-primary/20 shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{action.label}</span>
                          {action.description && (
                            <p className="text-xs text-muted-foreground truncate">
                              {action.description}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 shrink-0 capitalize"
                        >
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          {action.kind}
                        </Badge>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* RECENT RECORDS */}
            {recentRecords.length > 0 && (
              <>
                <CommandGroup heading="Recent records">
                  {recentRecords.map((record) => {
                    const Icon = RECORD_TYPE_ICONS[record.type] ?? Database;
                    return (
                      <CommandItem
                        key={`recent-record-${record.type}-${record.id}`}
                        value={`recent record ${record.title}`}
                        onSelect={() =>
                          openRecord({
                            id: record.id,
                            type: record.type,
                            title: record.title,
                            url: record.url,
                          })
                        }
                        className="gap-3"
                        data-testid={`command-recent-record-${record.type}-${record.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted border shrink-0">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span className="font-medium truncate">{record.title}</span>
                        <span className="text-[10px] text-muted-foreground shrink-0 ml-auto">
                          {formatTimeAgo(record.timestamp)}
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* RECENT PAGES */}
            {recentPages.length > 0 && (
              <>
                <CommandGroup heading="Recent pages">
                  {recentPages.slice(0, 5).map((recent) => {
                    const page = getPageByPath(recent.path);
                    const Icon = page?.icon || Clock;
                    return (
                      <CommandItem
                        key={recent.path}
                        value={`recent page ${recent.title} ${recent.path}`}
                        onSelect={() => navigateTo(recent.path)}
                        className="gap-3"
                        data-testid={`command-recent-page-${recent.path.replace(/\//g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted/50 border shrink-0">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="truncate">{recent.title}</span>
                          {recent.portal !== currentPortal && (
                            <Badge variant="outline" className="ml-2 text-[10px] px-1 py-0">
                              {recent.portal === "admin"
                                ? "Admin"
                                : recent.portal === "partner"
                                  ? "Partner"
                                  : "App"}
                            </Badge>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {formatTimeAgo(recent.timestamp)}
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            <div className="px-3 py-2 flex items-center justify-between text-[10px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Keyboard className="h-3 w-3" />
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">↑↓</kbd>{" "}
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">↵</kbd> run
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">esc</kbd>{" "}
                  close
                </span>
              </div>
              <span>{scopeLabel}</span>
            </div>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
