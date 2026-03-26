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
import { Clock, ArrowRight, Search, Keyboard, Globe, TrendingUp, Star } from "lucide-react";
import {
  searchPages, detectCurrentPortal, getPagesByPortal,
  getPageByPath, type PageEntry, type PortalType,
} from "@/lib/pageIndex";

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
            {Object.keys(groupedResults).length > 0 ? (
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
