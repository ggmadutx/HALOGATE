import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
  Shield,
  ChevronDown,
  ChevronRight,
  BarChart3,
  FileText,
} from "lucide-react";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";

type ComplianceStatus = "compliant" | "partial" | "not_started";

interface ArticleResult {
  id: string;
  regulation: "MiCA" | "DORA";
  article: string;
  title: string;
  description: string;
  category: string;
  status: ComplianceStatus;
  evidenceCount: number;
  requiredActions: string[];
  link: string;
}

interface MatrixData {
  articles: ArticleResult[];
  summary: {
    total: number;
    compliant: number;
    partial: number;
    notStarted: number;
    overallPct: number;
  };
  byRegulation: {
    MiCA: { total: number; compliant: number; partial: number; notStarted: number };
    DORA: { total: number; compliant: number; partial: number; notStarted: number };
  };
}

const statusConfig: Record<
  ComplianceStatus,
  { label: string; icon: typeof CheckCircle2; color: string; badge: string }
> = {
  compliant: {
    label: "Compliant",
    icon: CheckCircle2,
    color: "text-green-600",
    badge: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200",
  },
  partial: {
    label: "Partial",
    icon: Clock,
    color: "text-amber-600",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200",
  },
  not_started: {
    label: "Not Started",
    icon: AlertTriangle,
    color: "text-red-600",
    badge: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200",
  },
};

function ArticleCard({ article }: { article: ArticleResult }) {
  const [, navigate] = useLocation();
  const [expanded, setExpanded] = useState(false);
  const cfg = statusConfig[article.status];
  const Icon = cfg.icon;

  return (
    <Card
      className={`border-l-4 transition-shadow hover:shadow-md ${article.status === "compliant" ? "border-l-green-500" : article.status === "partial" ? "border-l-amber-500" : "border-l-red-500"}`}
    >
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge variant="outline" className="text-xs font-mono">
                {article.article}
              </Badge>
              <Badge
                variant="outline"
                className={`text-xs ${article.regulation === "MiCA" ? "border-blue-300 text-blue-700 dark:text-blue-400" : "border-purple-300 text-purple-700 dark:text-purple-400"}`}
              >
                {article.regulation}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {article.category}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Icon className={`w-4 h-4 shrink-0 ${cfg.color}`} />
              <p className="font-semibold text-sm">{article.title}</p>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{article.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="outline" className={`text-xs ${cfg.badge}`}>
              {cfg.label}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {article.evidenceCount} item{article.evidenceCount !== 1 ? "s" : ""}
            </span>
            <button
              onClick={() => setExpanded((e) => !e)}
              className="text-muted-foreground hover:text-foreground"
            >
              {expanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t space-y-3">
            {article.requiredActions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1.5">Required Actions</p>
                <ul className="space-y-1">
                  {article.requiredActions.map((action, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <span
                        className={`mt-0.5 shrink-0 ${article.status === "compliant" ? "text-green-500" : "text-amber-500"}`}
                      >
                        {article.status === "compliant" ? "✓" : "○"}
                      </span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(article.link)}
              className="w-full"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              {article.status === "not_started" || article.status === "partial"
                ? "Remediate"
                : "View Evidence"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RegSummaryCard({
  regulation,
  data,
  color,
}: {
  regulation: string;
  data: { total: number; compliant: number; partial: number; notStarted: number };
  color: string;
}) {
  const pct =
    data.total > 0 ? Math.round(((data.compliant + data.partial * 0.5) / data.total) * 100) : 0;
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-center justify-between mb-2">
          <p className={`font-bold text-lg ${color}`}>{regulation}</p>
          <span className="text-2xl font-bold">{pct}%</span>
        </div>
        <Progress value={pct} className="h-2 mb-3" />
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <p className="font-bold text-green-600">{data.compliant}</p>
            <p className="text-muted-foreground">Compliant</p>
          </div>
          <div>
            <p className="font-bold text-amber-600">{data.partial}</p>
            <p className="text-muted-foreground">Partial</p>
          </div>
          <div>
            <p className="font-bold text-red-600">{data.notStarted}</p>
            <p className="text-muted-foreground">Not Started</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MicaArticleMatrix() {
  const [regulation, setRegulation] = useState<"all" | "MiCA" | "DORA">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ComplianceStatus>("all");

  const { data, isLoading, isError } = useQuery<MatrixData>({
    queryKey: ["/api/mica/article-matrix", regulation],
    queryFn: async () => {
      const params = regulation !== "all" ? `?regulation=${regulation}` : "";
      const res = await fetch(`/api/mica/article-matrix${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      return json.data ?? json;
    },
    staleTime: 60_000,
  });

  const articles = data?.articles ?? [];
  const summary = data?.summary ?? {
    total: 0,
    compliant: 0,
    partial: 0,
    notStarted: 0,
    overallPct: 0,
  };
  const byRegulation = data?.byRegulation ?? {
    MiCA: { total: 0, compliant: 0, partial: 0, notStarted: 0 },
    DORA: { total: 0, compliant: 0, partial: 0, notStarted: 0 },
  };

  const filtered = articles.filter((a) => statusFilter === "all" || a.status === statusFilter);

  return (
    <div className="container mx-auto space-y-6">
      <PageBreadcrumb className="mb-4" />

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            MiCA / DORA Article Compliance Matrix
          </h1>
          <p className="text-muted-foreground mt-1">
            Article-level compliance status — live cross-reference against your platform data
          </p>
        </div>
        <Button variant="outline" onClick={() => (window.location.href = "/market/mica-dora")}>
          <Shield className="w-4 h-4 mr-2" /> MiCA/DORA Hub
        </Button>
      </div>

      {/* Overall score + per-regulation breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardContent className="pt-5 text-center">
            <p className="text-sm text-muted-foreground mb-1">Overall MiCA/DORA Compliance</p>
            {isLoading ? (
              <Skeleton className="h-16 w-24 mx-auto" />
            ) : (
              <>
                <p className="text-5xl font-bold">{summary.overallPct}%</p>
                <Progress value={summary.overallPct} className="h-3 mt-3" />
                <div className="flex justify-center gap-4 mt-3 text-xs text-muted-foreground">
                  <span className="text-green-600 font-medium">{summary.compliant} ✓</span>
                  <span className="text-amber-600 font-medium">{summary.partial} ~</span>
                  <span className="text-red-600 font-medium">{summary.notStarted} ✗</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <RegSummaryCard regulation="MiCA" data={byRegulation.MiCA} color="text-blue-700" />
        <RegSummaryCard regulation="DORA" data={byRegulation.DORA} color="text-purple-700" />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <Tabs value={regulation} onValueChange={(v) => setRegulation(v as any)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="MiCA">MiCA</TabsTrigger>
            <TabsTrigger value="DORA">DORA</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
          <TabsList>
            <TabsTrigger value="all">All Statuses</TabsTrigger>
            <TabsTrigger value="not_started">Not Started</TabsTrigger>
            <TabsTrigger value="partial">Partial</TabsTrigger>
            <TabsTrigger value="compliant">Compliant</TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="text-sm text-muted-foreground ml-auto">
          {filtered.length} article{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Article cards */}
      {isLoading ? (
        <div className="grid gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <CheckCircle2 className="w-12 h-12 mb-3 text-green-500 opacity-70" />
            <p className="text-sm font-medium">No articles match the selected filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
