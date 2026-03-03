import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { 
  Book, 
  Search, 
  ChevronDown, 
  ChevronUp,
  ExternalLink,
  BookOpen
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GlossaryTerm {
  id: number;
  term: string;
  definition: string;
  category: string;
  relatedTerms: string[] | null;
  regulations: string[] | null;
  examples: string[] | null;
  createdAt: string;
}

export function Glossary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedTerms, setExpandedTerms] = useState<Record<number, boolean>>({});

  const { data: terms, isLoading } = useQuery<GlossaryTerm[]>({
    queryKey: ["/api/guidance/glossary"],
  });

  const categories = terms 
    ? Array.from(new Set(terms.map(t => t.category)))
    : [];

  const filteredTerms = terms?.filter(term => {
    const matchesSearch = !searchQuery || 
      term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      term.definition.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || term.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  const groupedTerms = filteredTerms.reduce((acc, term) => {
    const firstLetter = term.term[0].toUpperCase();
    if (!acc[firstLetter]) acc[firstLetter] = [];
    acc[firstLetter].push(term);
    return acc;
  }, {} as Record<string, GlossaryTerm[]>);

  const sortedLetters = Object.keys(groupedTerms).sort();

  const toggleTerm = (id: number) => {
    setExpandedTerms(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-glossary">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Book className="w-5 h-5 text-primary" />
          <CardTitle>Privacy Glossary</CardTitle>
        </div>
        <CardDescription>
          Definitions of key privacy and compliance terms
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search terms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-glossary-search"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            data-testid="button-filter-all"
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              data-testid={`button-filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Button>
          ))}
        </div>

        <ScrollArea className="h-[400px]">
          {sortedLetters.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No terms found</p>
              <p className="text-sm mt-2">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedLetters.map((letter) => (
                <div key={letter}>
                  <h3 className="text-lg font-bold text-primary mb-2">{letter}</h3>
                  <div className="space-y-2">
                    {groupedTerms[letter].map((term) => (
                      <Collapsible
                        key={term.id}
                        open={expandedTerms[term.id]}
                        onOpenChange={() => toggleTerm(term.id)}
                      >
                        <div 
                          className="border rounded-md overflow-hidden"
                          data-testid={`card-term-${term.id}`}
                        >
                          <CollapsibleTrigger asChild>
                            <button className="w-full p-3 flex items-center justify-between gap-2 hover-elevate text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium">{term.term}</span>
                                <Badge variant="outline" className="text-xs">
                                  {term.category}
                                </Badge>
                              </div>
                              {expandedTerms[term.id] ? (
                                <ChevronUp className="w-4 h-4 flex-shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 flex-shrink-0" />
                              )}
                            </button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="px-3 pb-3 space-y-3 border-t pt-3">
                              <p className="text-sm text-muted-foreground">
                                {term.definition}
                              </p>

                              {term.examples && term.examples.length > 0 && (
                                <div>
                                  <h5 className="text-xs font-medium uppercase text-muted-foreground mb-1">
                                    Examples
                                  </h5>
                                  <ul className="text-sm space-y-1">
                                    {term.examples.map((example, i) => (
                                      <li key={i} className="text-muted-foreground">
                                        {example}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {term.regulations && term.regulations.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  <span className="text-xs text-muted-foreground">
                                    Related regulations:
                                  </span>
                                  {term.regulations.map((reg) => (
                                    <Badge key={reg} variant="secondary" className="text-xs">
                                      {reg}
                                    </Badge>
                                  ))}
                                </div>
                              )}

                              {term.relatedTerms && term.relatedTerms.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  <span className="text-xs text-muted-foreground">
                                    See also:
                                  </span>
                                  {term.relatedTerms.map((related) => (
                                    <button
                                      key={related}
                                      onClick={() => setSearchQuery(related)}
                                      className="text-xs text-primary hover:underline"
                                    >
                                      {related}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </CollapsibleContent>
                        </div>
                      </Collapsible>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function GlossaryWidget() {
  const { data: terms } = useQuery<GlossaryTerm[]>({
    queryKey: ["/api/guidance/glossary"],
  });

  const featuredTerms = terms?.slice(0, 3) || [];

  return (
    <div className="space-y-2" data-testid="widget-glossary">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Book className="w-4 h-4" />
        <span>Quick Definitions</span>
      </div>
      {featuredTerms.map((term) => (
        <div 
          key={term.id} 
          className="p-2 rounded-md border text-sm"
          data-testid={`text-glossary-term-${term.id}`}
        >
          <span className="font-medium">{term.term}:</span>{" "}
          <span className="text-muted-foreground">
            {term.definition.length > 80 
              ? term.definition.slice(0, 80) + "..." 
              : term.definition}
          </span>
        </div>
      ))}
    </div>
  );
}
