import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Search,
  ArrowRight,
  BookOpen,
  Sparkles,
  Clock,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { featureRegistry, type Feature } from "@/lib/featureRegistry";

export interface SearchResult {
  id: string;
  type: "feature" | "documentation" | "answer";
  title: string;
  description: string;
  url?: string;
  score: number;
}

interface SmartSearchProps {
  placeholder?: string;
  recentSearches?: string[];
  onSearch?: (query: string) => Promise<SearchResult[]>;
  onRecentSearchClick?: (query: string) => void;
  aiAnswersEnabled?: boolean;
}

export function SmartSearch({
  placeholder = "Search features, docs, or ask a question... (⌘K)",
  recentSearches = [],
  onSearch,
  onRecentSearchClick,
  aiAnswersEnabled = false,
}: SmartSearchProps) {
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Simple local search implementation
  const defaultSearch = useCallback((searchQuery: string): SearchResult[] => {
    if (!searchQuery.trim()) return [];

    const lowerQuery = searchQuery.toLowerCase();
    const matchedFeatures = featureRegistry
      .filter((feature) => {
        const searchText = `${feature.title} ${feature.shortTitle} ${feature.description} ${feature.keywords?.join(" ")}`.toLowerCase();
        return searchText.includes(lowerQuery);
      })
      .map((feature) => {
        // Calculate relevance score
        let score = 0;
        if (feature.shortTitle.toLowerCase().includes(lowerQuery)) score += 10;
        if (feature.title.toLowerCase().includes(lowerQuery)) score += 8;
        if (feature.description.toLowerCase().includes(lowerQuery)) score += 5;
        if (feature.keywords?.some((k) => k.toLowerCase().includes(lowerQuery)))
          score += 3;

        return {
          id: feature.id,
          type: "feature" as const,
          title: feature.shortTitle,
          description: feature.description,
          url: feature.url,
          score,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    return matchedFeatures;
  }, []);

  // Perform search
  const performSearch = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      try {
        if (onSearch) {
          const searchResults = await onSearch(searchQuery);
          setResults(searchResults);
        } else {
          const localResults = defaultSearch(searchQuery);
          setResults(localResults);
        }
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [onSearch, defaultSearch]
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) {
        performSearch(query);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  // Keyboard shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Handle result selection
  const handleSelect = (result: SearchResult) => {
    if (result.url) {
      setLocation(result.url);
      setOpen(false);
      setQuery("");
    }
  };

  // Group results by type
  const featureResults = results.filter((r) => r.type === "feature");
  const docResults = results.filter((r) => r.type === "documentation");
  const answerResults = results.filter((r) => r.type === "answer");
  const bestMatch = results.length > 0 ? results[0] : null;

  return (
    <>
      {/* Search Bar Trigger */}
      <div className="relative w-full max-w-2xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={placeholder}
          className="pl-10 pr-20 h-11"
          onClick={() => setOpen(true)}
          readOnly
          data-testid="input-smart-search-trigger"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <Badge
            variant="secondary"
            className="text-[10px] px-1.5 py-0.5 font-mono"
          >
            ⌘K
          </Badge>
        </div>
      </div>

      {/* Search Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl p-0 gap-0">
          <DialogHeader className="px-4 pt-4 pb-0">
            <DialogTitle className="sr-only">Search</DialogTitle>
          </DialogHeader>

          <Command className="border-none" shouldFilter={false}>
            <CommandInput
              placeholder="Search features, docs, or ask a question..."
              value={query}
              onValueChange={setQuery}
              data-testid="input-smart-search"
            />

            <CommandList className="max-h-[400px]">
              {!query && recentSearches.length > 0 && (
                <CommandGroup heading="Recent Searches">
                  {recentSearches.slice(0, 5).map((search, idx) => (
                    <CommandItem
                      key={idx}
                      onSelect={() => {
                        setQuery(search);
                        onRecentSearchClick?.(search);
                      }}
                      data-testid={`item-recent-search-${idx}`}
                    >
                      <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{search}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {isSearching && (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  Searching...
                </div>
              )}

              {!isSearching && query && results.length === 0 && (
                <CommandEmpty>No results found for &quot;{query}&quot;</CommandEmpty>
              )}

              {!isSearching && bestMatch && (
                <>
                  <CommandGroup heading="Best Match">
                    <CommandItem
                      onSelect={() => handleSelect(bestMatch)}
                      className="py-3"
                      data-testid="item-best-match"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="p-2 rounded-md bg-primary/10 border border-primary/20">
                          <Sparkles className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{bestMatch.title}</div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {bestMatch.description}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </div>
                    </CommandItem>
                  </CommandGroup>
                  <CommandSeparator />
                </>
              )}

              {!isSearching && featureResults.length > 1 && (
                <>
                  <CommandGroup heading={`Features (${featureResults.length})`}>
                    {featureResults.slice(1, 6).map((result) => (
                      <CommandItem
                        key={result.id}
                        onSelect={() => handleSelect(result)}
                        data-testid={`item-feature-${result.id}`}
                      >
                        <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm">
                            {result.title}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {result.description}
                          </div>
                        </div>
                      </CommandItem>
                    ))}
                    {featureResults.length > 6 && (
                      <div className="px-2 py-1 text-xs text-muted-foreground">
                        +{featureResults.length - 6} more features
                      </div>
                    )}
                  </CommandGroup>
                  {(docResults.length > 0 || answerResults.length > 0) && (
                    <CommandSeparator />
                  )}
                </>
              )}

              {!isSearching && docResults.length > 0 && (
                <>
                  <CommandGroup heading={`Documentation (${docResults.length})`}>
                    {docResults.slice(0, 3).map((result) => (
                      <CommandItem
                        key={result.id}
                        onSelect={() => handleSelect(result)}
                        data-testid={`item-doc-${result.id}`}
                      >
                        <BookOpen className="h-4 w-4 mr-2 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm">
                            {result.title}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {result.description}
                          </div>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  {answerResults.length > 0 && <CommandSeparator />}
                </>
              )}

              {!isSearching && aiAnswersEnabled && answerResults.length > 0 && (
                <CommandGroup heading="AI Answer">
                  {answerResults.map((result) => (
                    <CommandItem
                      key={result.id}
                      onSelect={() => handleSelect(result)}
                      className="py-3"
                      data-testid={`item-answer-${result.id}`}
                    >
                      <div className="flex gap-3 w-full">
                        <div className="p-2 rounded-md bg-purple-500/10 border border-purple-500/20 shrink-0">
                          <Sparkles className="h-4 w-4 text-purple-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm line-clamp-3">
                            {result.description}
                          </div>
                          {result.url && (
                            <Button
                              variant="link"
                              className="h-auto p-0 text-xs mt-1"
                            >
                              Read more →
                            </Button>
                          )}
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>

          {/* Search Tips */}
          {!query && (
            <div className="border-t px-4 py-3 bg-muted/30">
              <div className="text-xs text-muted-foreground">
                <span className="font-medium">Tip:</span> Try searching for
                "GDPR", "audit", or "How do I respond to a DSAR?"
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
