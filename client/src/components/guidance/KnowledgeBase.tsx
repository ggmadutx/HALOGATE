import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  Search, 
  Clock,
  ArrowRight,
  Tag,
  BookOpen,
  ChevronLeft
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface KnowledgeBaseArticle {
  id: number;
  slug: string;
  title: string;
  content: string;
  category: string;
  tags: string[] | null;
  readingTime: number;
  featured: boolean;
  relatedArticles: string[] | null;
  createdAt: string;
  updatedAt: string | null;
}

export function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);

  const { data: articles, isLoading } = useQuery<KnowledgeBaseArticle[]>({
    queryKey: ["/api/guidance/knowledge-base"],
  });

  const { data: article } = useQuery<KnowledgeBaseArticle>({
    queryKey: ["/api/guidance/knowledge-base", selectedArticle],
    enabled: !!selectedArticle,
  });

  const categories = articles 
    ? Array.from(new Set(articles.map(a => a.category)))
    : [];

  const filteredArticles = articles?.filter(article => {
    const matchesSearch = !searchQuery || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = !selectedCategory || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  const featuredArticles = filteredArticles.filter(a => a.featured);
  const regularArticles = filteredArticles.filter(a => !a.featured);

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
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (selectedArticle && article) {
    return (
      <Card data-testid="card-knowledge-article">
        <CardHeader>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedArticle(null)}
            className="w-fit -ml-2"
            data-testid="button-back-to-list"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to articles
          </Button>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline">{article.category}</Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.readingTime} min read
            </span>
          </div>
          <CardTitle className="text-xl">{article.title}</CardTitle>
          <CardDescription>
            Last updated: {format(new Date(article.updatedAt || article.createdAt), "MMM d, yyyy")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {article.content.split("\n\n").map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-6 pt-4 border-t">
                <Tag className="w-4 h-4 text-muted-foreground" />
                {article.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {article.relatedArticles && article.relatedArticles.length > 0 && (
              <div className="mt-6 pt-4 border-t">
                <h4 className="text-sm font-medium mb-2">Related Articles</h4>
                <div className="space-y-1">
                  {article.relatedArticles.map((slug) => {
                    const related = articles?.find(a => a.slug === slug);
                    if (!related) return null;
                    return (
                      <button
                        key={slug}
                        onClick={() => setSelectedArticle(slug)}
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                      >
                        <ArrowRight className="w-3 h-3" />
                        {related.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-knowledge-base">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <CardTitle>Knowledge Base</CardTitle>
        </div>
        <CardDescription>
          Guides, tutorials, and best practices for privacy compliance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-kb-search"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            data-testid="button-kb-filter-all"
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              data-testid={`button-kb-filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Button>
          ))}
        </div>

        <ScrollArea className="h-[400px]">
          {filteredArticles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No articles found</p>
              <p className="text-sm mt-2">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="space-y-4">
              {featuredArticles.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    Featured
                  </h3>
                  <div className="space-y-2">
                    {featuredArticles.map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        onClick={() => setSelectedArticle(article.slug)}
                        featured
                      />
                    ))}
                  </div>
                </div>
              )}

              {regularArticles.length > 0 && (
                <div>
                  {featuredArticles.length > 0 && (
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">
                      All Articles
                    </h3>
                  )}
                  <div className="space-y-2">
                    {regularArticles.map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        onClick={() => setSelectedArticle(article.slug)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function ArticleCard({ 
  article, 
  onClick,
  featured = false 
}: { 
  article: KnowledgeBaseArticle; 
  onClick: () => void;
  featured?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full p-3 rounded-md border text-left hover-elevate",
        featured && "bg-primary/5"
      )}
      data-testid={`card-article-${article.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="font-medium truncate">{article.title}</h4>
            {featured && (
              <Badge variant="default" className="text-xs">Featured</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {article.content.slice(0, 150)}...
          </p>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.readingTime} min
            </span>
            <Badge variant="outline" className="text-xs">{article.category}</Badge>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
      </div>
    </button>
  );
}

export function KnowledgeBaseWidget() {
  const { data: articles } = useQuery<KnowledgeBaseArticle[]>({
    queryKey: ["/api/guidance/knowledge-base"],
  });

  const featuredArticles = articles?.filter(a => a.featured).slice(0, 2) || [];

  return (
    <div className="space-y-2" data-testid="widget-knowledge-base">
      <div className="flex items-center gap-2 text-sm font-medium">
        <BookOpen className="w-4 h-4" />
        <span>Featured Guides</span>
      </div>
      {featuredArticles.length === 0 ? (
        <p className="text-sm text-muted-foreground">No featured articles</p>
      ) : (
        featuredArticles.map((article) => (
          <Link key={article.id} href={`/knowledge-base/${article.slug}`}>
            <div 
              className="p-2 rounded-md border hover-elevate cursor-pointer"
              data-testid={`link-kb-article-${article.id}`}
            >
              <p className="text-sm font-medium">{article.title}</p>
              <p className="text-xs text-muted-foreground">
                {article.readingTime} min read
              </p>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}
