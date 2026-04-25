import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  FileText,
  Shield,
  ArrowRight,
  Wand2,
  RefreshCw,
  Info,
  ChevronDown,
  Filter,
  Layers,
  ClipboardList,
  X,
} from "lucide-react";

export interface PolicyGap {
  id: string;
  framework: string;
  code: string;
  category: string;
  policyType: string;
  requiredPolicy: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  evidenceRequired: string[];
  remediation: string;
  coveragePercent: number;
  regulation?: string;
  suggestedTemplate?: string;
  existingPolicy?: string;
}

interface FrameworkSummary {
  framework: string;
  label: string;
  totalRequired: number;
  totalCovered: number;
  coveragePercent: number;
}

export interface GapAnalysisResult {
  frameworks: string[];
  totalRequired: number;
  totalCovered: number;
  coveragePercent: number;
  gaps: PolicyGap[];
  frameworkSummaries: FrameworkSummary[];
  recommendations: string[];
  analyzedAt: string;
  regulation?: string;
}

interface FrameworkMeta {
  key: string;
  label: string;
  description: string;
  category: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Privacy: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  Security: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Blockchain: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  "AI Governance": "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
};

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

interface PolicyGapAnalysisProps {
  className?: string;
  onGapSelect?: (gap: PolicyGap) => void;
}

export function PolicyGapAnalysis({ className = "", onGapSelect }: PolicyGapAnalysisProps) {
  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([]);
  const [analysisResult, setAnalysisResult] = useState<GapAnalysisResult | null>(null);
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [frameworkPickerOpen, setFrameworkPickerOpen] = useState(false);
  const [expandedGap, setExpandedGap] = useState<string | null>(null);

  const frameworksQuery = useQuery<{ frameworks: FrameworkMeta[] }>({
    queryKey: ["/api/ai/gap-frameworks"],
  });

  const frameworks = frameworksQuery.data?.frameworks || [];
  const frameworksByCategory = useMemo(() => {
    const grouped: Record<string, FrameworkMeta[]> = {};
    for (const fw of frameworks) {
      if (!grouped[fw.category]) grouped[fw.category] = [];
      grouped[fw.category].push(fw);
    }
    return grouped;
  }, [frameworks]);

  const analyzeGapsMutation = useMutation({
    mutationFn: async (fws: string[]) => {
      const response = await apiRequest("POST", "/api/ai/analyze-gaps", { frameworks: fws });
      return response.json();
    },
    onSuccess: (data: GapAnalysisResult) => {
      setAnalysisResult(data);
      setSeverityFilter("all");
      setCategoryFilter("all");
    },
  });

  const handleToggleFramework = (key: string) => {
    setSelectedFrameworks((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleSelectAll = () => {
    if (selectedFrameworks.length === frameworks.length) {
      setSelectedFrameworks([]);
    } else {
      setSelectedFrameworks(frameworks.map((f) => f.key));
    }
  };

  const handleSelectCategory = (category: string) => {
    const catKeys = frameworksByCategory[category]?.map((f) => f.key) || [];
    const allSelected = catKeys.every((k) => selectedFrameworks.includes(k));
    if (allSelected) {
      setSelectedFrameworks((prev) => prev.filter((k) => !catKeys.includes(k)));
    } else {
      setSelectedFrameworks((prev) => [...new Set([...prev, ...catKeys])]);
    }
  };

  const handleAnalyze = () => {
    if (selectedFrameworks.length > 0) {
      analyzeGapsMutation.mutate(selectedFrameworks);
    }
  };

  const filteredGaps = useMemo(() => {
    if (!analysisResult) return [];
    let gaps = analysisResult.gaps;
    if (severityFilter !== "all") {
      gaps = gaps.filter((g) => g.severity === severityFilter);
    }
    if (categoryFilter !== "all") {
      gaps = gaps.filter((g) => g.framework === categoryFilter);
    }
    return gaps.sort(
      (a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3),
    );
  }, [analysisResult, severityFilter, categoryFilter]);

  const severityCounts = useMemo(() => {
    if (!analysisResult) return { critical: 0, high: 0, medium: 0, low: 0 };
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const gap of analysisResult.gaps) {
      counts[gap.severity]++;
    }
    return counts;
  }, [analysisResult]);

  const getSeverityIcon = (severity: PolicyGap["severity"]) => {
    switch (severity) {
      case "critical":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "high":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case "medium":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getSeverityBadge = (severity: PolicyGap["severity"]) => {
    const variants: Record<string, string> = {
      critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      low: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    };
    return (
      <Badge variant="secondary" className={`text-xs ${variants[severity]}`}>
        {severity}
      </Badge>
    );
  };

  const getFrameworkLabel = (key: string) => {
    return frameworks.find((f) => f.key === key)?.label || key;
  };

  return (
    <Card className={`flex flex-col ${className}`} data-testid="policy-gap-analysis">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 mb-4">
          <Search className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Policy Gap Analysis</h2>
          <Badge variant="outline" className="text-xs ml-auto">
            {frameworks.length} Frameworks
          </Badge>
        </div>

        <div className="space-y-3">
          <Popover open={frameworkPickerOpen} onOpenChange={setFrameworkPickerOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between text-left font-normal"
                data-testid="select-frameworks"
              >
                <span className="truncate">
                  {selectedFrameworks.length === 0
                    ? "Select frameworks to analyze..."
                    : selectedFrameworks.length === frameworks.length
                      ? "All frameworks selected"
                      : `${selectedFrameworks.length} framework${selectedFrameworks.length > 1 ? "s" : ""} selected`}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[380px] p-0" align="start">
              <div className="p-3 border-b">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Select Frameworks</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSelectAll}
                    className="h-7 text-xs"
                    data-testid="button-select-all"
                  >
                    {selectedFrameworks.length === frameworks.length
                      ? "Deselect All"
                      : "Select All"}
                  </Button>
                </div>
              </div>
              <ScrollArea className="max-h-[320px]">
                <div className="p-2">
                  {Object.entries(frameworksByCategory).map(([category, fws]) => (
                    <div key={category} className="mb-3 last:mb-0">
                      <button
                        className="flex items-center gap-2 px-2 py-1 w-full text-left"
                        onClick={() => handleSelectCategory(category)}
                        data-testid={`category-toggle-${category}`}
                      >
                        <Badge
                          variant="secondary"
                          className={`text-xs ${CATEGORY_COLORS[category] || ""}`}
                        >
                          {category}
                        </Badge>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {fws.filter((f) => selectedFrameworks.includes(f.key)).length}/
                          {fws.length}
                        </span>
                      </button>
                      <div className="mt-1 space-y-0.5">
                        {fws.map((fw) => (
                          <label
                            key={fw.key}
                            className="flex items-center gap-3 px-3 py-1.5 rounded-md hover:bg-muted/50 cursor-pointer"
                            data-testid={`framework-option-${fw.key}`}
                          >
                            <Checkbox
                              checked={selectedFrameworks.includes(fw.key)}
                              onCheckedChange={() => handleToggleFramework(fw.key)}
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-sm font-medium">{fw.label}</span>
                              <span className="text-xs text-muted-foreground ml-2">
                                {fw.description}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>

          {selectedFrameworks.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedFrameworks.map((key) => (
                <Badge
                  key={key}
                  variant="secondary"
                  className="text-xs gap-1 cursor-pointer hover:bg-muted"
                  onClick={() => handleToggleFramework(key)}
                  data-testid={`selected-framework-${key}`}
                >
                  {getFrameworkLabel(key)}
                  <X className="h-3 w-3" />
                </Badge>
              ))}
            </div>
          )}

          <Button
            onClick={handleAnalyze}
            disabled={analyzeGapsMutation.isPending || selectedFrameworks.length === 0}
            className="w-full"
            data-testid="button-analyze-gaps"
          >
            {analyzeGapsMutation.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing {selectedFrameworks.length} framework
                {selectedFrameworks.length > 1 ? "s" : ""}...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 mr-2" />
                Analyze{" "}
                {selectedFrameworks.length > 0
                  ? `${selectedFrameworks.length} Framework${selectedFrameworks.length > 1 ? "s" : ""}`
                  : "Gaps"}
              </>
            )}
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {analyzeGapsMutation.isPending && (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          )}

          {!analyzeGapsMutation.isPending && !analysisResult && (
            <div className="text-center py-8 text-muted-foreground">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Select one or more compliance frameworks above</p>
              <p className="text-xs mt-1">
                AI will compare your policies against {frameworks.length} regulatory frameworks
              </p>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {Object.keys(frameworksByCategory).map((cat) => (
                  <Badge
                    key={cat}
                    variant="outline"
                    className={`text-xs ${CATEGORY_COLORS[cat] || ""}`}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {analysisResult && !analyzeGapsMutation.isPending && (
            <>
              <div className="p-4 rounded-md bg-muted/50 border">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div>
                    <h3 className="font-medium">Overall Compliance Coverage</h3>
                    <p className="text-xs text-muted-foreground">
                      {analysisResult.totalCovered} of {analysisResult.totalRequired} requirements
                      covered across {analysisResult.frameworks.length} framework
                      {analysisResult.frameworks.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold" data-testid="text-coverage-percent">
                      {analysisResult.coveragePercent}%
                    </span>
                    <p className="text-xs text-muted-foreground">Coverage</p>
                  </div>
                </div>
                <Progress value={analysisResult.coveragePercent} className="h-2" />
              </div>

              {analysisResult.frameworkSummaries.length > 1 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium flex items-center gap-2">
                    <Layers className="h-4 w-4 text-primary" />
                    Per-Framework Coverage
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {analysisResult.frameworkSummaries.map((summary) => (
                      <div
                        key={summary.framework}
                        className="p-3 rounded-md border bg-card"
                        data-testid={`framework-summary-${summary.framework}`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-medium">{summary.label}</span>
                          <span className="text-sm font-bold">{summary.coveragePercent}%</span>
                        </div>
                        <Progress value={summary.coveragePercent} className="h-1.5" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {summary.totalCovered}/{summary.totalRequired} covered
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {analysisResult.gaps.length > 0 && (
                <>
                  <div className="flex items-center gap-2 flex-wrap border-b pb-3">
                    <div className="flex items-center gap-1.5">
                      <Filter className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground">Filters:</span>
                    </div>

                    <div className="flex gap-1">
                      {(["all", "critical", "high", "medium", "low"] as const).map((sev) => (
                        <Button
                          key={sev}
                          variant={severityFilter === sev ? "default" : "outline"}
                          size="sm"
                          className="h-7 text-xs px-2"
                          onClick={() => setSeverityFilter(sev)}
                          data-testid={`filter-severity-${sev}`}
                        >
                          {sev === "all" ? "All" : sev}
                          {sev !== "all" && (
                            <span className="ml-1 opacity-70">({severityCounts[sev]})</span>
                          )}
                        </Button>
                      ))}
                    </div>

                    {analysisResult.frameworks.length > 1 && (
                      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger
                          className="w-[150px] h-7 text-xs"
                          data-testid="filter-framework"
                        >
                          <SelectValue placeholder="Framework" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Frameworks</SelectItem>
                          {analysisResult.frameworks.map((fw) => (
                            <SelectItem key={fw} value={fw}>
                              {getFrameworkLabel(fw)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      Identified Gaps ({filteredGaps.length}
                      {filteredGaps.length !== analysisResult.gaps.length
                        ? ` of ${analysisResult.gaps.length}`
                        : ""}
                      )
                    </h3>

                    {filteredGaps.map((gap) => {
                      const isExpanded = expandedGap === gap.id;
                      return (
                        <div
                          key={gap.id}
                          className="rounded-md border bg-card overflow-hidden"
                          data-testid={`gap-item-${gap.id}`}
                        >
                          <div
                            className="p-3 hover-elevate cursor-pointer"
                            onClick={() => {
                              setExpandedGap(isExpanded ? null : gap.id);
                              onGapSelect?.(gap);
                            }}
                          >
                            <div className="flex items-start gap-2">
                              {getSeverityIcon(gap.severity)}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                  <span className="text-sm font-medium">{gap.description}</span>
                                </div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {getSeverityBadge(gap.severity)}
                                  <Badge variant="outline" className="text-xs">
                                    {gap.framework} {gap.code}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {gap.category}
                                  </Badge>
                                </div>
                              </div>
                              <ArrowRight
                                className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                              />
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-3 pb-3 pt-0 border-t bg-muted/30 space-y-2">
                              <div className="flex items-start gap-2 text-xs pt-2">
                                <FileText className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground" />
                                <div>
                                  <span className="font-medium">Remediation: </span>
                                  <span className="text-muted-foreground">{gap.remediation}</span>
                                </div>
                              </div>
                              {gap.evidenceRequired && gap.evidenceRequired.length > 0 && (
                                <div className="flex items-start gap-2 text-xs">
                                  <ClipboardList className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground" />
                                  <div>
                                    <span className="font-medium">Evidence Required: </span>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {gap.evidenceRequired.map((ev, idx) => (
                                        <Badge
                                          key={idx}
                                          variant="outline"
                                          className="text-xs font-normal"
                                        >
                                          {ev}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {filteredGaps.length === 0 && (
                      <div className="text-center py-4 text-muted-foreground">
                        <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                        <p className="text-sm">No gaps match the current filters</p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {analysisResult.gaps.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                  <p className="text-sm font-medium text-foreground">Full Coverage</p>
                  <p className="text-xs mt-1">
                    All requirements are covered across selected frameworks
                  </p>
                </div>
              )}

              {analysisResult.recommendations && analysisResult.recommendations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium flex items-center gap-2">
                    <Wand2 className="h-4 w-4 text-primary" />
                    AI Recommendations
                  </h3>
                  <div className="p-3 rounded-md bg-primary/5 border border-primary/10 space-y-2">
                    {analysisResult.recommendations.map((rec, index) => (
                      <div key={index} className="flex gap-2 text-xs">
                        <CheckCircle className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center">
                Analysis performed: {new Date(analysisResult.analyzedAt).toLocaleString()}
              </p>
            </>
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
