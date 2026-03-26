import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useLocation } from "wouter";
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
  Clock, ArrowRight, Search, Keyboard, Globe, TrendingUp, Star,
  Plus, Play, FileText, GraduationCap, Building2, Zap, UserPlus,
  Mail, Shield, BarChart3, Upload, RefreshCw, ClipboardList,
  Handshake, DollarSign, HeartPulse, Key, AlertTriangle,
} from "lucide-react";
import {
  searchPages, detectCurrentPortal, getPagesByPortal,
  getPageByPath, type PageEntry, type PortalType,
} from "@/lib/pageIndex";

interface QuickAction {
  title: string;
  url: string;
  icon: typeof Plus;
  keywords: string[];
  portal: PortalType | "all";
}

const quickActions: QuickAction[] = [
  { title: "Create New Policy", url: "/policies", icon: Plus, keywords: ["create", "new", "policy", "add"], portal: "customer" },
  { title: "New DSAR Request", url: "/dsar", icon: Plus, keywords: ["new", "dsar", "request", "create", "subject access"], portal: "customer" },
  { title: "Run Compliance Scan", url: "/maturity-assessment", icon: Play, keywords: ["run", "scan", "compliance", "assessment", "maturity"], portal: "customer" },
  { title: "Generate Report", url: "/reports", icon: FileText, keywords: ["generate", "report", "export", "pdf"], portal: "customer" },
  { title: "Start Training", url: "/training", icon: GraduationCap, keywords: ["start", "training", "learn", "course"], portal: "customer" },
  { title: "Add Vendor", url: "/vendor-management", icon: Building2, keywords: ["add", "vendor", "supplier", "third party"], portal: "customer" },
  { title: "Submit Evidence", url: "/evidence-hub", icon: Upload, keywords: ["submit", "evidence", "upload", "proof"], portal: "customer" },
  { title: "Report Incident", url: "/incident-hub", icon: AlertTriangle, keywords: ["report", "incident", "breach", "security"], portal: "customer" },
  { title: "Run PIA", url: "/pia", icon: Shield, keywords: ["run", "pia", "impact", "assessment", "privacy"], portal: "customer" },
  { title: "Onboard Client", url: "/halogate-admin/onboarding", icon: UserPlus, keywords: ["onboard", "client", "new", "customer", "setup"], portal: "admin" },
  { title: "View Morning Pulse", url: "/halogate-admin/pulse", icon: HeartPulse, keywords: ["pulse", "morning", "health", "status"], portal: "admin" },
  { title: "Manage KMS Keys", url: "/halogate-admin/kms", icon: Key, keywords: ["kms", "keys", "encryption", "rotate"], portal: "admin" },
  { title: "Client Communications", url: "/halogate-admin/communications", icon: Mail, keywords: ["communications", "email", "messages", "broadcast"], portal: "admin" },
  { title: "Review Escalations", url: "/halogate-admin/escalations", icon: AlertTriangle, keywords: ["escalations", "support", "tickets", "urgent"], portal: "admin" },
  { title: "View Commissions", url: "/halogate-admin/commissions", icon: DollarSign, keywords: ["commissions", "payments", "revenue"], portal: "admin" },
  { title: "Partner Analytics", url: "/halogate-admin/partner-analytics", icon: BarChart3, keywords: ["partner", "analytics", "metrics", "performance"], portal: "admin" },
  { title: "Register Deal", url: "/partners/deals", icon: Handshake, keywords: ["register", "deal", "opportunity", "pipeline"], portal: "partner" },
  { title: "Onboard Partner Client", url: "/partners/onboarding", icon: UserPlus, keywords: ["onboard", "client", "new", "setup"], portal: "partner" },
  { title: "View Client Health", url: "/partners/client-health", icon: HeartPulse, keywords: ["client", "health", "status", "monitoring"], portal: "partner" },
  { title: "Request MDF", url: "/partners/mdf", icon: DollarSign, keywords: ["mdf", "marketing", "funds", "claim"], portal: "partner" },
  { title: "Submit Escalation", url: "/partners/escalations", icon: AlertTriangle, keywords: ["escalation", "support", "help", "urgent"], portal: "partner" },
  { title: "View Commissions", url: "/partners/commissions", icon: DollarSign, keywords: ["commissions", "earnings", "payout"], portal: "partner" },
];

interface ContextualAction {
  title: string;
  url: string;
  icon: typeof Plus;
}

const contextualActionsMap: Record<string, ContextualAction[]> = {
  "/policies": [
    { title: "Create New Policy", url: "/policies", icon: Plus },
    { title: "Import Template", url: "/policies", icon: Upload },
    { title: "Run Policy Review", url: "/policies", icon: RefreshCw },
  ],
  "/dsar": [
    { title: "New DSAR Request", url: "/dsar", icon: Plus },
    { title: "View DSAR Queue", url: "/dsar", icon: ClipboardList },
  ],
  "/data-inventory": [
    { title: "Add Data Asset", url: "/data-inventory", icon: Plus },
    { title: "Run Data Discovery", url: "/data-discovery", icon: Play },
  ],
  "/evidence-hub": [
    { title: "Upload Evidence", url: "/evidence-hub", icon: Upload },
    { title: "Generate Evidence Report", url: "/reports", icon: FileText },
  ],
  "/evidence-library": [
    { title: "Upload Evidence", url: "/evidence-library", icon: Upload },
    { title: "Review Pending Evidence", url: "/evidence-library", icon: ClipboardList },
  ],
  "/incident-hub": [
    { title: "Report New Incident", url: "/incident-hub", icon: Plus },
    { title: "View Breach Log", url: "/breach-management", icon: AlertTriangle },
  ],
  "/vendor-management": [
    { title: "Add New Vendor", url: "/vendor-management", icon: Plus },
    { title: "Run Vendor Assessment", url: "/vendor-management", icon: Play },
  ],
  "/training": [
    { title: "Start New Course", url: "/training", icon: GraduationCap },
    { title: "View Progress", url: "/training", icon: BarChart3 },
  ],
  "/reports": [
    { title: "Generate New Report", url: "/reports", icon: Plus },
    { title: "Export Dashboard", url: "/reports", icon: FileText },
  ],
  "/consent-hub": [
    { title: "Configure Consent Flow", url: "/consent-hub", icon: Plus },
    { title: "Review Consent Records", url: "/consent-hub", icon: ClipboardList },
  ],
  "/halogate-admin": [
    { title: "Onboard New Client", url: "/halogate-admin/onboarding", icon: UserPlus },
    { title: "Check Morning Pulse", url: "/halogate-admin/pulse", icon: HeartPulse },
    { title: "Review System Health", url: "/halogate-admin/tenant-health", icon: Shield },
  ],
  "/halogate-admin/onboarding": [
    { title: "Start Client Onboarding", url: "/halogate-admin/onboarding", icon: UserPlus },
    { title: "View Organizations", url: "/halogate-admin/organizations", icon: Building2 },
  ],
  "/halogate-admin/partners": [
    { title: "View Partner Applications", url: "/halogate-admin/partner-applications", icon: ClipboardList },
    { title: "Partner Analytics", url: "/halogate-admin/partner-analytics", icon: BarChart3 },
  ],
  "/partners/portal": [
    { title: "Register New Deal", url: "/partners/deals", icon: Handshake },
    { title: "Onboard Client", url: "/partners/onboarding", icon: UserPlus },
    { title: "Check Client Health", url: "/partners/client-health", icon: HeartPulse },
  ],
  "/partners/clients": [
    { title: "Onboard New Client", url: "/partners/onboarding", icon: UserPlus },
    { title: "View Client Health", url: "/partners/client-health", icon: HeartPulse },
  ],
  "/partners/deals": [
    { title: "Register New Deal", url: "/partners/deals", icon: Plus },
    { title: "View Commission Status", url: "/partners/commissions", icon: DollarSign },
  ],
};

const RECENT_PAGES_KEY = "halogate_recent_pages";
const FRECENCY_KEY = "halogate_frecency";
const MAX_RECENT = 12;

interface RecentPage {
  path: string;
  title: string;
  timestamp: number;
  portal: PortalType;
}

interface FrecencyEntry {
  path: string;
  count: number;
  lastVisit: number;
}

function getRecentPages(): RecentPage[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_PAGES_KEY) || "[]");
  } catch {
    return [];
  }
}

function getFrecencyData(): Record<string, FrecencyEntry> {
  try {
    return JSON.parse(localStorage.getItem(FRECENCY_KEY) || "{}");
  } catch {
    return {};
  }
}

function updateFrecency(path: string) {
  try {
    const data = getFrecencyData();
    const existing = data[path] || { path, count: 0, lastVisit: 0 };
    existing.count++;
    existing.lastVisit = Date.now();
    data[path] = existing;
    localStorage.setItem(FRECENCY_KEY, JSON.stringify(data));
  } catch {}
}

function getFrecencyScore(entry: FrecencyEntry): number {
  const hoursSinceVisit = (Date.now() - entry.lastVisit) / (1000 * 60 * 60);
  const recencyBoost = Math.max(0, 100 - hoursSinceVisit * 2);
  const frequencyScore = Math.min(entry.count * 10, 100);
  return recencyBoost * 0.6 + frequencyScore * 0.4;
}

function getSuggestedPages(portal: PortalType, limit: number = 6): PageEntry[] {
  const data = getFrecencyData();
  const pages = getPagesByPortal(portal);

  const scored = pages
    .map((page) => {
      const entry = data[page.path];
      return { page, score: entry ? getFrecencyScore(entry) : 0 };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (scored.length >= 3) return scored.map((s) => s.page);
  return pages.slice(0, limit);
}

function saveRecentPage(path: string, title: string, portal: PortalType) {
  try {
    const existing = getRecentPages().filter((p) => p.path !== path);
    const updated = [{ path, title, timestamp: Date.now(), portal }, ...existing].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_PAGES_KEY, JSON.stringify(updated));
    updateFrecency(path);
  } catch {}
}

export const OPEN_COMMAND_EVENT = "open-command-palette";

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT));
}

export function CommandInterface() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useLocation();
  const [searchScope, setSearchScope] = useState<PortalType | "all">("auto");
  const inputRef = useRef<HTMLInputElement>(null);

  const currentPortal = detectCurrentPortal(location);

  const effectiveScope: PortalType | undefined = useMemo(() => {
    if (searchScope === "all") return undefined;
    if (searchScope === "auto") return currentPortal;
    return searchScope;
  }, [searchScope, currentPortal]);

  useEffect(() => {
    const page = getPageByPath(location);
    if (page) {
      saveRecentPage(page.path, page.title, page.portal);
    }
  }, [location]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onOpenEvent = () => setOpen(true);

    document.addEventListener("keydown", down);
    window.addEventListener(OPEN_COMMAND_EVENT, onOpenEvent);
    return () => {
      document.removeEventListener("keydown", down);
      window.removeEventListener(OPEN_COMMAND_EVENT, onOpenEvent);
    };
  }, []);

  const handleOpenChange = useCallback((newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setQuery("");
      setSearchScope("auto");
    }
  }, []);

  const navigateTo = useCallback(
    (path: string) => {
      setLocation(path);
      handleOpenChange(false);
    },
    [setLocation, handleOpenChange]
  );

  const recentPages = useMemo(() => {
    const all = getRecentPages();
    if (effectiveScope) return all.filter((p) => p.portal === effectiveScope);
    return all;
  }, [open, effectiveScope]);

  const suggestedPages = useMemo(() => {
    return getSuggestedPages(currentPortal, 6);
  }, [open, currentPortal]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const results = searchPages(query, effectiveScope, 15);
    const frecency = getFrecencyData();
    return results.sort((a, b) => {
      const aScore = frecency[a.path] ? getFrecencyScore(frecency[a.path]) : 0;
      const bScore = frecency[b.path] ? getFrecencyScore(frecency[b.path]) : 0;
      if (aScore > 0 && bScore > 0) return bScore - aScore;
      if (aScore > 0) return -1;
      if (bScore > 0) return 1;
      return 0;
    });
  }, [query, effectiveScope]);

  const groupedResults = useMemo(() => {
    const groups: Record<string, PageEntry[]> = {};
    for (const page of searchResults) {
      const key = page.section;
      if (!groups[key]) groups[key] = [];
      groups[key].push(page);
    }
    return groups;
  }, [searchResults]);

  const portalQuickActions = useMemo(() => {
    return quickActions.filter((a) => a.portal === currentPortal || a.portal === "all");
  }, [currentPortal]);

  const matchingActions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return portalQuickActions.filter((a) =>
      a.title.toLowerCase().includes(q) ||
      a.keywords.some((k) => k.includes(q))
    ).slice(0, 5);
  }, [query, portalQuickActions]);

  const contextualActions = useMemo(() => {
    const exact = contextualActionsMap[location];
    if (exact) return exact;
    const matchingKey = Object.keys(contextualActionsMap).find((key) => location.startsWith(key) && key !== "/");
    return matchingKey ? contextualActionsMap[matchingKey] : [];
  }, [location]);

  const portalLabel = currentPortal === "admin" ? "Admin Portal" : currentPortal === "partner" ? "Partner Portal" : "Mission Control";

  const scopeLabel = searchScope === "all" ? "All Portals" : searchScope === "auto" ? portalLabel : (
    searchScope === "admin" ? "Admin Portal" : searchScope === "partner" ? "Partner Portal" : "Mission Control"
  );

  const hasFrecencyData = Object.keys(getFrecencyData()).length > 0;

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange}>
      <div className="flex items-center border-b px-3 gap-2" data-testid="command-interface-header">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${scopeLabel.toLowerCase()}... (${effectiveScope ? getPagesByPortal(effectiveScope).length : "120+"} pages)`}
          className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          data-testid="input-command-search"
        />
        <button
          onClick={() => setSearchScope((s) => s === "auto" ? "all" : "auto")}
          className="shrink-0 flex items-center gap-1 text-xs px-2 py-1 rounded-md border hover:bg-muted transition-colors"
          data-testid="button-search-scope"
        >
          <Globe className="h-3 w-3" />
          {searchScope === "all" ? "All" : "Current"}
        </button>
      </div>

      <CommandList className="max-h-[420px]" data-testid="command-interface-list">
        {query.trim() ? (
          <>
            {matchingActions.length > 0 && (
              <>
                <CommandGroup heading="Actions">
                  {matchingActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <CommandItem
                        key={`action-${action.title}`}
                        value={`action ${action.title} ${action.keywords.join(" ")}`}
                        onSelect={() => navigateTo(action.url)}
                        className="gap-3"
                        data-testid={`command-action-${action.title.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 border border-primary/20 shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{action.title}</span>
                        </div>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          Action
                        </Badge>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}
            {Object.keys(groupedResults).length > 0 || matchingActions.length > 0 ? (
              Object.entries(groupedResults).map(([section, pages]) => (
                <CommandGroup key={section} heading={section}>
                  {pages.map((page) => {
                    const Icon = page.icon;
                    const frecency = getFrecencyData()[page.path];
                    return (
                      <CommandItem
                        key={page.path}
                        value={`${page.title} ${page.shortTitle} ${page.keywords.join(" ")}`}
                        onSelect={() => navigateTo(page.path)}
                        className="gap-3"
                        data-testid={`command-result-${page.path.replace(/\//g, "-")}`}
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
                                {page.portal === "admin" ? "Admin" : page.portal === "partner" ? "Partner" : "App"}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{page.description}</p>
                        </div>
                        <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100" />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ))
            ) : (
              <CommandEmpty>
                <div className="text-center py-6">
                  <Search className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">No pages found for "{query}"</p>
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
            )}
          </>
        ) : (
          <>
            {contextualActions.length > 0 && (
              <>
                <CommandGroup heading="What Can I Do Here?">
                  {contextualActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <CommandItem
                        key={`ctx-${action.title}`}
                        value={`contextual ${action.title}`}
                        onSelect={() => navigateTo(action.url)}
                        className="gap-3"
                        data-testid={`command-contextual-${action.title.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 border border-primary/20 shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium truncate">{action.title}</span>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0 ml-auto">
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          Action
                        </Badge>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {portalQuickActions.length > 0 && contextualActions.length === 0 && (
              <>
                <CommandGroup heading="Quick Actions">
                  {portalQuickActions.slice(0, 5).map((action) => {
                    const Icon = action.icon;
                    return (
                      <CommandItem
                        key={`qa-${action.title}`}
                        value={`quick ${action.title} ${action.keywords.join(" ")}`}
                        onSelect={() => navigateTo(action.url)}
                        className="gap-3"
                        data-testid={`command-quick-action-${action.title.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 border border-primary/20 shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium truncate">{action.title}</span>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0 ml-auto">
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          Action
                        </Badge>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {recentPages.length > 0 && (
              <>
                <CommandGroup heading="Recent">
                  {recentPages.slice(0, 5).map((recent) => {
                    const page = getPageByPath(recent.path);
                    const Icon = page?.icon || Clock;
                    return (
                      <CommandItem
                        key={recent.path}
                        value={`recent ${recent.title} ${recent.path}`}
                        onSelect={() => navigateTo(recent.path)}
                        className="gap-3"
                        data-testid={`command-recent-${recent.path.replace(/\//g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted/50 border shrink-0">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="truncate">{recent.title}</span>
                          {recent.portal !== currentPortal && (
                            <Badge variant="outline" className="ml-2 text-[10px] px-1 py-0">
                              {recent.portal === "admin" ? "Admin" : recent.portal === "partner" ? "Partner" : "App"}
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

            {hasFrecencyData && suggestedPages.length > 0 && (
              <>
                <CommandGroup heading="Suggested for You">
                  {suggestedPages.slice(0, 4).map((page) => {
                    const Icon = page.icon;
                    return (
                      <CommandItem
                        key={`suggested-${page.path}`}
                        value={`suggested ${page.title} ${page.shortTitle}`}
                        onSelect={() => navigateTo(page.path)}
                        className="gap-3"
                        data-testid={`command-suggested-${page.path.replace(/\//g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/5 border border-primary/10 shrink-0">
                          <Icon className="h-4 w-4 text-primary/70" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{page.title}</span>
                          <p className="text-xs text-muted-foreground truncate">{page.description}</p>
                        </div>
                        <TrendingUp className="h-3 w-3 text-muted-foreground shrink-0" />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {!hasFrecencyData && (
              <>
                <CommandGroup heading="Quick Access">
                  {getPagesByPortal(currentPortal).slice(0, 6).map((page) => {
                    const Icon = page.icon;
                    return (
                      <CommandItem
                        key={page.path}
                        value={`${page.title} ${page.shortTitle} ${page.keywords.join(" ")}`}
                        onSelect={() => navigateTo(page.path)}
                        className="gap-3"
                        data-testid={`command-quick-${page.path.replace(/\//g, "-")}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted border shrink-0">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{page.title}</span>
                          <p className="text-xs text-muted-foreground truncate">{page.description}</p>
                        </div>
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
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">↑↓</kbd> navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">↵</kbd> open
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">esc</kbd> close
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">?</kbd> shortcuts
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
