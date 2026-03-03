import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import {
  Sparkles,
  TrendingUp,
  Target,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  X,
  Filter,
  Search,
  BarChart3,
  Lightbulb,
  Shield,
  FileText,
  Users,
  Settings,
  AlertCircle,
} from "lucide-react";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";

interface Recommendation {
  id: string;
  type: "critical" | "high" | "medium" | "low";
  category: string;
  title: string;
  description: string;
  rationale: string;
  impact: string;
  effort: "quick" | "medium" | "complex";
  estimatedTime: string;
  action: {
    label: string;
    url: string;
    method?: "navigate" | "api" | "modal";
    payload?: any;
  };
  dismissable: boolean;
  tags: string[];
  createdAt: Date;
}

interface RecommendationResult {
  recommendations: Recommendation[];
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    totalImpactScore: number;
    priorityRecommendations: Recommendation[];
  };
  insights: {
    auditReadinessScore: number;
    riskAreas: string[];
    strengths: string[];
    nextMilestone: string | null;
  };
}

const typeColors = {
  critical: "destructive",
  high: "warning",
  medium: "default",
  low: "secondary",
} as const;

const effortColors = {
  quick: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  complex: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const categoryIcons = {
  Evidence: FileText,
  Policies: Shield,
  Controls: Settings,
  Findings: AlertTriangle,
  Vendors: Users,
  Training: Users,
  Program: Target,
  "Gap Analysis": AlertCircle,
  "Best Practice": CheckCircle2,
  "Risk Mitigation": Shield,
  Efficiency: Zap,
  "Framework Expansion": TrendingUp,
} as Record<string, any>;

export default function AIRecommendations() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedEffort, setSelectedEffort] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "matrix">("list");

  // Fetch recommendations
  const { data, isLoading, error } = useQuery<RecommendationResult>({
    queryKey: ["/api/ai-recommendations"],
  });

  // Dismiss recommendation mutation
  const dismissMutation = useMutation({
    mutationFn: async (recommendationId: string) => {
      return apiRequest("POST", `/api/ai-recommendations/dismiss/${recommendationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-recommendations"] });
      toast({
        title: "Recommendation dismissed",
        description: "This recommendation won't be shown again.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to dismiss recommendation",
        variant: "destructive",
      });
    },
  });

  // Filter recommendations
  const filteredRecommendations = useMemo(() => {
    if (!data?.recommendations) return [];

    return (data.recommendations || []).filter((rec) => {
      if (selectedType !== "all" && rec.type !== selectedType) return false;
      if (selectedCategory !== "all" && rec.category !== selectedCategory) return false;
      if (selectedEffort !== "all" && rec.effort !== selectedEffort) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          rec.title.toLowerCase().includes(query) ||
          rec.description.toLowerCase().includes(query) ||
          rec.tags.some((tag) => tag.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [data, selectedType, selectedCategory, selectedEffort, searchQuery]);

  // Get unique categories
  const categories = useMemo(() => {
    if (!data?.recommendations) return [];
    return Array.from(new Set((data.recommendations || []).map((r) => r.category)));
  }, [data]);

  const handleTakeAction = (rec: Recommendation) => {
    if (rec.action.method === "navigate" || !rec.action.method) {
      navigate(rec.action.url);
    } else if (rec.action.method === "api") {
      // Handle API call
      toast({
        title: "Action triggered",
        description: "Processing your request...",
      });
    }
  };

  const handleDismiss = (rec: Recommendation) => {
    dismissMutation.mutate(rec.id);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              <p>Failed to load recommendations. Please try again.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <PageBreadcrumb
            items={[
              { label: "Dashboard", href: "/" },
              { label: "AI Recommendations" },
            ]}
          />
          <h1 className="text-3xl font-bold mt-2 flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            AI-Powered Recommendations
          </h1>
          <p className="text-muted-foreground mt-1">
            Intelligent suggestions to improve your compliance posture
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Critical Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {data?.summary.critical || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Must address immediately</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">
              {data?.summary.high || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Address soon</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Audit Readiness</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data?.insights.auditReadinessScore || 0}%
            </div>
            <Progress value={data?.insights.auditReadinessScore || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data?.recommendations.length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Personalized for you</p>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      {data?.insights && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.insights?.riskAreas?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  Risk Areas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(data.insights?.riskAreas || []).map((area, i) => (
                    <Badge key={i} variant="destructive">
                      {area}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {data.insights?.strengths?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(data.insights?.strengths || []).map((strength, i) => (
                    <Badge key={i} variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      {strength}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Next Milestone */}
      {data?.insights?.nextMilestone && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Target className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-1">Next Milestone</h3>
                <p className="text-sm text-muted-foreground">{data.insights.nextMilestone}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedEffort} onValueChange={setSelectedEffort}>
              <SelectTrigger>
                <SelectValue placeholder="Effort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Efforts</SelectItem>
                <SelectItem value="quick">Quick Wins</SelectItem>
                <SelectItem value="medium">Medium Effort</SelectItem>
                <SelectItem value="complex">Complex</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                onClick={() => setViewMode("list")}
                className="flex-1"
              >
                List
              </Button>
              <Button
                variant={viewMode === "matrix" ? "default" : "outline"}
                onClick={() => setViewMode("matrix")}
                className="flex-1"
              >
                Matrix
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View: List or Matrix */}
      {viewMode === "list" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Recommendations ({filteredRecommendations.length})
            </h2>
          </div>

          {filteredRecommendations.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No recommendations found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or{" "}
                  {data?.recommendations.length === 0
                    ? "great job - you're doing well!"
                    : "check back later for new suggestions"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredRecommendations.map((rec) => {
              const CategoryIcon = categoryIcons[rec.category] || Lightbulb;
              return (
                <Card key={rec.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 rounded-lg bg-primary/10">
                          <CategoryIcon className="h-6 w-6 text-primary" />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <Badge variant={typeColors[rec.type]}>{rec.type.toUpperCase()}</Badge>
                            <Badge variant="outline">{rec.category}</Badge>
                            <Badge variant="outline" className={effortColors[rec.effort]}>
                              <Clock className="h-3 w-3 mr-1" />
                              {rec.estimatedTime}
                            </Badge>
                            {rec.tags.map((tag, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>

                          <h3 className="font-semibold text-lg mb-2">{rec.title}</h3>
                          <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>

                          <div className="grid gap-3 md:grid-cols-2 mb-4">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">
                                Why This Matters
                              </p>
                              <p className="text-sm">{rec.rationale}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">
                                Expected Impact
                              </p>
                              <p className="text-sm">{rec.impact}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button onClick={() => handleTakeAction(rec)} className="gap-2">
                              {rec.action.label}
                              <ArrowRight className="h-4 w-4" />
                            </Button>

                            {rec.dismissable && (
                              <Button
                                variant="ghost"
                                onClick={() => handleDismiss(rec)}
                                disabled={dismissMutation.isPending}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Dismiss
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      ) : (
        /* Impact/Effort Matrix View */
        <Card>
          <CardHeader>
            <CardTitle>Impact/Effort Matrix</CardTitle>
            <CardDescription>
              Prioritize recommendations based on impact vs implementation effort
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 min-h-[600px]">
              {/* High Impact, Low Effort (Quick Wins) */}
              <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50 dark:bg-green-950/20">
                <h3 className="font-semibold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Quick Wins
                </h3>
                <div className="space-y-2">
                  {filteredRecommendations
                    .filter((r) => ["high", "critical"].includes(r.type) && r.effort === "quick")
                    .map((rec) => (
                      <Card
                        key={rec.id}
                        className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleTakeAction(rec)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <Badge variant={typeColors[rec.type]} className="mb-1 text-xs">
                              {rec.type}
                            </Badge>
                            <p className="text-sm font-medium">{rec.title}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        </div>
                      </Card>
                    ))}
                </div>
              </div>

              {/* High Impact, Medium Effort */}
              <div className="border-2 border-amber-500 rounded-lg p-4 bg-amber-50 dark:bg-amber-950/20">
                <h3 className="font-semibold text-amber-700 dark:text-amber-400 mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Strategic Projects
                </h3>
                <div className="space-y-2">
                  {filteredRecommendations
                    .filter((r) => ["high", "critical"].includes(r.type) && r.effort === "medium")
                    .map((rec) => (
                      <Card
                        key={rec.id}
                        className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleTakeAction(rec)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <Badge variant={typeColors[rec.type]} className="mb-1 text-xs">
                              {rec.type}
                            </Badge>
                            <p className="text-sm font-medium">{rec.title}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        </div>
                      </Card>
                    ))}
                </div>
              </div>

              {/* High Impact, High Effort */}
              <div className="border-2 border-red-500 rounded-lg p-4 bg-red-50 dark:bg-red-950/20">
                <h3 className="font-semibold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Major Initiatives
                </h3>
                <div className="space-y-2">
                  {filteredRecommendations
                    .filter((r) => ["high", "critical"].includes(r.type) && r.effort === "complex")
                    .map((rec) => (
                      <Card
                        key={rec.id}
                        className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleTakeAction(rec)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <Badge variant={typeColors[rec.type]} className="mb-1 text-xs">
                              {rec.type}
                            </Badge>
                            <p className="text-sm font-medium">{rec.title}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        </div>
                      </Card>
                    ))}
                </div>
              </div>

              {/* Low/Medium Impact items */}
              <div className="col-span-3 border-2 border-gray-300 rounded-lg p-4 bg-gray-50 dark:bg-gray-950/20">
                <h3 className="font-semibold text-gray-700 dark:text-gray-400 mb-3">
                  Lower Priority ({filteredRecommendations.filter((r) => ["medium", "low"].includes(r.type)).length})
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {filteredRecommendations
                    .filter((r) => ["medium", "low"].includes(r.type))
                    .slice(0, 9)
                    .map((rec) => (
                      <Card
                        key={rec.id}
                        className="p-2 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleTakeAction(rec)}
                      >
                        <Badge variant={typeColors[rec.type]} className="mb-1 text-xs">
                          {rec.type}
                        </Badge>
                        <p className="text-xs font-medium line-clamp-2">{rec.title}</p>
                      </Card>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
