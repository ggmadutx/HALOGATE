import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  CheckCircle2,
  Shield,
  Search,
  FileText,
  ExternalLink,
  TrendingDown,
  BarChart3,
} from "lucide-react";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { CorridorFilter } from "@/components/bridge/CorridorFilter";

interface Gap {
  controlId: string;
  dbId: string;
  name: string;
  framework: string;
  category: string;
  domain: string | null;
  implementationStatus: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string | null;
  guidance: string | null;
  remediationLink: string;
}

interface FrameworkSummary {
  framework: string;
  total: number;
  gaps: number;
  coverage: number;
}

interface GapAnalysisData {
  gaps: Gap[];
  summary: { total: number; gapsCount: number; coveredCount: number; coveragePercent: number };
  byFramework: FrameworkSummary[];
  bySeverity: Record<string, number>;
}

const severityColors: Record<string, string> = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200",
  low: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200",
};

const coverageColor = (pct: number) =>
  pct >= 80 ? "text-green-600" : pct >= 60 ? "text-amber-600" : "text-red-600";

const coverageBarColor = (pct: number) =>
  pct >= 80 ? "bg-green-500" : pct >= 60 ? "bg-amber-500" : "bg-red-500";

export default function ControlGapAnalysis() {
  const [, navigate] = useLocation();
  const [framework, setFramework] = useState("all");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");

  const { data, isLoading, isError } = useQuery<GapAnalysisData>({
    queryKey: ["/api/compliance/gap-analysis", framework],
    queryFn: async () => {
      const params = framework !== "all" ? `?framework=${encodeURIComponent(framework)}` : "";
      const res = await fetch(`/api/compliance/gap-analysis${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load gap analysis");
      const json = await res.json();
      return json.data ?? json;
    },
    staleTime: 60_000,
  });

  const gaps = data?.gaps ?? [];
  const summary = data?.summary ?? { total: 0, gapsCount: 0, coveredCount: 0, coveragePercent: 0 };
  const byFramework = data?.byFramework ?? [];
  const bySeverity = data?.bySeverity ?? {};

  const filteredGaps = gaps.filter((g) => {
    if (severityFilter !== "all" && g.severity !== severityFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        g.name.toLowerCase().includes(q) ||
        g.controlId.toLowerCase().includes(q) ||
        g.framework.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const frameworks = ["all", ...Array.from(new Set(gaps.map((g) => g.framework)))];

  return (
    <div className="container mx-auto space-y-6">
      <PageBreadcrumb className="mb-4" />
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Control Gap Analysis</h1>
          <p className="text-muted-foreground mt-1">
            Controls missing supporting evidence — real-time cross-reference
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate("/evidence-library")}>
          <FileText className="w-4 h-4 mr-2" /> Upload Evidence
        </Button>
      </div>

      {/* Corridor relevance filter */}
      <CorridorFilter className="rounded-lg border border-border" />

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Total Controls</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <p className="text-3xl font-bold">{summary.total}</p>
            )}
          </CardContent>
        </Card>
        <Card className="border-red-200">
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Evidence Gaps</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <p className="text-3xl font-bold text-red-600">{summary.gapsCount}</p>
            )}
          </CardContent>
        </Card>
        <Card className="border-green-200">
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Covered</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <p className="text-3xl font-bold text-green-600">{summary.coveredCount}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Coverage</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <p className={`text-3xl font-bold ${coverageColor(summary.coveragePercent)}`}>
                {summary.coveragePercent}%
              </p>
            )}
            {!isLoading && <Progress value={summary.coveragePercent} className="h-2 mt-2" />}
          </CardContent>
        </Card>
      </div>

      {/* Severity badges */}
      {!isLoading && Object.entries(bySeverity).filter(([, v]) => v > 0).length > 0 && (
        <div className="flex flex-wrap gap-3">
          {["critical", "high", "medium", "low"].map(
            (sev) =>
              bySeverity[sev] > 0 && (
                <Badge
                  key={sev}
                  variant="outline"
                  className={`text-sm px-3 py-1 ${severityColors[sev]}`}
                >
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {bySeverity[sev]} {sev.charAt(0).toUpperCase() + sev.slice(1)}
                </Badge>
              ),
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Framework breakdown */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="w-4 h-4" /> By Framework
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12" />)
            ) : byFramework.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data</p>
            ) : (
              byFramework.map((fw) => (
                <div key={fw.framework}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate">{fw.framework}</span>
                    <span className={`text-sm font-bold ${coverageColor(fw.coverage)}`}>
                      {fw.coverage}%
                    </span>
                  </div>
                  <Progress value={fw.coverage} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">
                    {fw.gaps} gap{fw.gaps !== 1 ? "s" : ""} / {fw.total} controls
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Gap list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search controls…"
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={framework} onValueChange={setFramework}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Framework" />
              </SelectTrigger>
              <SelectContent>
                {frameworks.map((fw) => (
                  <SelectItem key={fw} value={fw}>
                    {fw === "all" ? "All Frameworks" : fw}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : filteredGaps.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <CheckCircle2 className="w-12 h-12 mb-3 text-green-500 opacity-70" />
                <p className="text-sm font-medium">
                  {gaps.length === 0
                    ? "All controls have supporting evidence"
                    : "No gaps match your filters"}
                </p>
                <p className="text-xs mt-1">Adjust filters or upload evidence to close gaps</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {filteredGaps.length} gap{filteredGaps.length !== 1 ? "s" : ""}
              </p>
              {filteredGaps.map((gap) => (
                <Card
                  key={gap.dbId}
                  className="border-l-4"
                  style={{
                    borderLeftColor:
                      gap.severity === "critical"
                        ? "#ef4444"
                        : gap.severity === "high"
                          ? "#f97316"
                          : gap.severity === "medium"
                            ? "#f59e0b"
                            : "#3b82f6",
                  }}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <Badge
                            variant="outline"
                            className={`text-xs ${severityColors[gap.severity]}`}
                          >
                            {gap.severity.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {gap.framework}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {gap.category}
                          </Badge>
                        </div>
                        <p className="font-medium text-sm">{gap.name}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">
                          {gap.controlId}
                        </p>
                        {gap.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {gap.description}
                          </p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0"
                        onClick={() => navigate("/evidence-library")}
                      >
                        <ExternalLink className="w-3 h-3 mr-1" /> Add Evidence
                      </Button>
                    </div>
                    {gap.guidance && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 border-t pt-2">
                        <Shield className="w-3 h-3 inline mr-1" />
                        {gap.guidance.substring(0, 150)}
                        {gap.guidance.length > 150 ? "…" : ""}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
