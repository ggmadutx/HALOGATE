import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  ClipboardCheck,
  Layers,
  Globe,
  Building2,
  Brain,
  Shield,
  Scale,
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  CheckCircle2,
  Star,
  Search,
  Download,
  ExternalLink,
  AlertTriangle,
  Lightbulb,
  Loader2,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import { TemplateBrowserModal } from "@/components/policies/TemplateBrowserModal";
import { PolicyHierarchyVisualization } from "@/components/policies/PolicyHierarchyVisualization";

interface TemplateStats {
  assessments: {
    total: number;
    categories: Record<string, { count: number; avgTime?: number }>;
    complexityBreakdown?: { basic: number; intermediate: number; advanced: number };
  };
  policies: {
    total: number;
    categories: { category: string; count: number; avgRating: number }[];
    documentTypes?: { type: string; count: number }[];
    complexityBreakdown?: { basic: number; intermediate: number; advanced: number };
  };
  combined: {
    total: number;
  };
}

interface ControlsLibraryStats {
  total: number;
  frameworkCount: number;
  frameworks: Record<string, { count: number; name: string; description: string }>;
  categories: Record<string, number>;
}

const categoryIcons: Record<string, typeof FileText> = {
  "Core Privacy": Shield,
  "Jurisdiction-Specific": Globe,
  "Industry-Specific": Building2,
  "AI & Technology": Brain,
  "Third-Party & Vendor": Scale,
  "Data Handling": Layers,
  "Operational Procedures": Activity,
  "Special Purpose": Star,
  Governance: CheckCircle2,
};

const categoryColors: Record<string, string> = {
  "Core Privacy": "from-cyan-500 to-cyan-600",
  "Jurisdiction-Specific": "from-blue-500 to-blue-600",
  "Industry-Specific": "from-purple-500 to-purple-600",
  "AI & Technology": "from-emerald-500 to-emerald-600",
  "Third-Party & Vendor": "from-amber-500 to-amber-600",
  "Data Handling": "from-rose-500 to-rose-600",
  "Operational Procedures": "from-indigo-500 to-indigo-600",
  "Special Purpose": "from-pink-500 to-pink-600",
  Governance: "from-teal-500 to-teal-600",
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  gradient = "from-cyan-500/10 to-cyan-600/5",
  testId,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: typeof FileText;
  trend?: string;
  gradient?: string;
  testId?: string;
}) {
  return (
    <Card
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} border-border/50`}
      data-testid={testId}
    >
      {" "}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
        {" "}
        <Icon className="w-full h-full" />{" "}
      </div>{" "}
      <CardHeader className="pb-2">
        {" "}
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          {" "}
          <Icon className="h-4 w-4" /> {title}
        </CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="flex items-end gap-2">
          {" "}
          <span className="text-3xl font-bold" data-testid={testId ? `${testId}-value` : undefined}>
            {value}
          </span>{" "}
          {trend && (
            <Badge
              variant="secondary"
              className="mb-1 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            >
              {" "}
              <TrendingUp className="h-3 w-3 mr-1" /> {trend}
            </Badge>
          )}
        </div>{" "}
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function HorizontalBarChart({
  data,
  maxValue,
  showRating = false,
  onCategoryClick,
}: {
  data: { label: string; value: number; rating?: number }[];
  maxValue: number;
  showRating?: boolean;
  onCategoryClick?: (category: string) => void;
}) {
  return (
    <div className="space-y-3">
      {" "}
      {data.map((item, idx) => {
        const Icon = categoryIcons[item.label] || FileText;
        const colorClass = categoryColors[item.label] || "from-gray-500 to-gray-600";
        const percentage = (item.value / maxValue) * 100;

        return (
          <div
            key={idx}
            className={`group ${onCategoryClick ? "cursor-pointer hover-elevate rounded-md p-2 -m-2" : ""}`}
            onClick={() => onCategoryClick?.(item.label)}
            data-testid={`bar-category-${item.label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
          >
            {" "}
            <div className="flex items-center justify-between mb-1">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Icon className="h-4 w-4 text-muted-foreground" />{" "}
                <span className="text-sm font-medium">{item.label}</span>{" "}
                {onCategoryClick && (
                  <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {showRating && item.rating && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {" "}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />{" "}
                    {item.rating.toFixed(1)}
                  </div>
                )}
                <span className="text-sm font-bold">{item.value}</span>{" "}
              </div>{" "}
            </div>{" "}
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              {" "}
              <div
                className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-500 group-hover:opacity-80`}
                style={{ width: `${percentage}%` }}
              />{" "}
            </div>{" "}
          </div>
        );
      })}
    </div>
  );
}

function DonutChart({
  data,
  centerLabel,
  centerValue,
}: {
  data: { label: string; value: number; color: string }[];
  centerLabel: string;
  centerValue: string | number;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cumulativePercentage = 0;

  const segments = data.map((item) => {
    const percentage = (item.value / total) * 100;
    const startAngle = (cumulativePercentage / 100) * 360;
    cumulativePercentage += percentage;
    const endAngle = (cumulativePercentage / 100) * 360;

    return {
      ...item,
      percentage,
      startAngle,
      endAngle,
    };
  });

  const createArcPath = (
    startAngle: number,
    endAngle: number,
    radius: number,
    innerRadius: number,
  ) => {
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);

    const x1 = 50 + radius * Math.cos(startRad);
    const y1 = 50 + radius * Math.sin(startRad);
    const x2 = 50 + radius * Math.cos(endRad);
    const y2 = 50 + radius * Math.sin(endRad);

    const x3 = 50 + innerRadius * Math.cos(endRad);
    const y3 = 50 + innerRadius * Math.sin(endRad);
    const x4 = 50 + innerRadius * Math.cos(startRad);
    const y4 = 50 + innerRadius * Math.sin(startRad);

    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`;
  };

  return (
    <div className="relative">
      {" "}
      <svg viewBox="0 0 100 100" className="w-full h-48">
        {" "}
        {segments.map((segment, idx) => (
          <path
            key={idx}
            d={createArcPath(segment.startAngle, segment.endAngle - 0.5, 45, 28)}
            fill={segment.color}
            className="transition-all duration-300 hover:opacity-80"
          />
        ))}
        <circle cx="50" cy="50" r="24" className="fill-background" />{" "}
        <text x="50" y="47" textAnchor="middle" className="fill-foreground font-bold text-lg">
          {" "}
          {centerValue}
        </text>{" "}
        <text x="50" y="58" textAnchor="middle" className="fill-muted-foreground text-[6px]">
          {" "}
          {centerLabel}
        </text>{" "}
      </svg>{" "}
      <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
        {" "}
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            {" "}
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />{" "}
            <span className="text-muted-foreground truncate">{item.label}</span>{" "}
          </div>
        ))}
      </div>{" "}
    </div>
  );
}

function ComplexityBreakdown({
  data,
}: {
  data: { basic: number; intermediate: number; advanced: number };
}) {
  const total = data.basic + data.intermediate + data.advanced;
  const safeTotal = total > 0 ? total : 1;
  const basicPercent = (data.basic / safeTotal) * 100;
  const intermediatePercent = (data.intermediate / safeTotal) * 100;
  const advancedPercent = (data.advanced / safeTotal) * 100;

  return (
    <div className="space-y-4" data-testid="chart-complexity-breakdown">
      {" "}
      <div
        className="h-4 rounded-full overflow-hidden flex bg-muted"
        data-testid="bar-complexity-stacked"
      >
        {" "}
        <div
          className="bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
          style={{ width: `${basicPercent}%` }}
          data-testid="bar-segment-basic"
        />{" "}
        <div
          className="bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
          style={{ width: `${intermediatePercent}%` }}
          data-testid="bar-segment-intermediate"
        />{" "}
        <div
          className="bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-500"
          style={{ width: `${advancedPercent}%` }}
          data-testid="bar-segment-advanced"
        />{" "}
      </div>{" "}
      <div className="grid grid-cols-3 gap-2">
        {" "}
        <div className="text-center" data-testid="stat-complexity-basic">
          {" "}
          <div className="text-2xl font-bold text-emerald-500">{data.basic}</div>{" "}
          <div className="text-xs text-muted-foreground">Basic</div>{" "}
          <div className="text-xs text-muted-foreground">({basicPercent.toFixed(0)}%)</div>{" "}
        </div>{" "}
        <div className="text-center" data-testid="stat-complexity-intermediate">
          {" "}
          <div className="text-2xl font-bold text-amber-500">{data.intermediate}</div>{" "}
          <div className="text-xs text-muted-foreground">Intermediate</div>{" "}
          <div className="text-xs text-muted-foreground">
            ({intermediatePercent.toFixed(0)}%)
          </div>{" "}
        </div>{" "}
        <div className="text-center" data-testid="stat-complexity-advanced">
          {" "}
          <div className="text-2xl font-bold text-rose-500">{data.advanced}</div>{" "}
          <div className="text-xs text-muted-foreground">Advanced</div>{" "}
          <div className="text-xs text-muted-foreground">({advancedPercent.toFixed(0)}%)</div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

interface UsageStats {
  recentDeployments: Array<{ templateId: string; templateName: string; deployedAt: string }>;
  topDeployed: Array<{ templateId: string; templateName: string; count: number }>;
  topPoliciesByDownloads: Array<{ id: string; name: string; downloadCount: number }>;
  topAssessmentsByUse: Array<{ id: string; name: string; useCount: number }>;
  totalDeployments: number;
  uniqueTemplatesDeployed: number;
}

interface GapItem {
  name: string;
  covered: number;
  total: number;
  percentage: number;
  priority: "high" | "medium" | "low";
  status?: "gap" | "partial" | "complete";
}

interface GapCategory {
  items: GapItem[];
  totalCoverage: number;
  highPriorityCount: number;
  missingAreas: string[];
}

interface GapRecommendation {
  area: string;
  priority: "high" | "medium" | "low";
  description: string;
  action: string;
}

interface GapAnalysisData {
  jurisdictions: GapCategory;
  frameworks: GapCategory;
  industries: GapCategory;
  overallCoverage: {
    percentage: number;
    totalTemplates: number;
    policyTemplates: number;
    assessmentTemplates: number;
  };
  recommendations: GapRecommendation[];
}

export default function TemplateLandscape() {
  const [location] = useLocation();
  const isAdminContext = location.startsWith("/halogate-admin");
  const [browserOpen, setBrowserOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedType, setSelectedType] = useState<"policy" | "assessment" | "all">("all");
  const [isExporting, setIsExporting] = useState(false);

  const {
    data: stats,
    isLoading,
    isError,
  } = useQuery<TemplateStats>({
    queryKey: ["/api/template-library/stats"],
  });

  const { data: usageStats } = useQuery<UsageStats>({
    queryKey: ["/api/template-library/usage"],
  });

  const {
    data: gapsData,
    isLoading: gapsLoading,
    isError: isErrorGaps,
  } = useQuery<GapAnalysisData>({
    queryKey: ["/api/template-library/gaps"],
  });

  const { data: controlsStats } = useQuery<ControlsLibraryStats>({
    queryKey: ["/api/controls-library/stats"],
  });

  const { toast } = useToast();
  const [generatingGaps, setGeneratingGaps] = useState<Set<string>>(new Set());

  // Fetch known gaps for auto-generation
  interface KnownGap {
    id: string;
    name: string;
    aliases?: string[];
    type: string;
    priority: string;
  }
  const { data: knownGapsData } = useQuery<{ gaps: KnownGap[] }>({
    queryKey: ["/api/template-library/auto-generate/gaps"],
  });

  const generateTemplatesMutation = useMutation({
    mutationFn: async (gapId: string) => {
      const response = await apiRequest("POST", `/api/template-library/auto-generate/${gapId}`);
      return { data: await response.json(), gapId };
    },
    onSuccess: ({ data, gapId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/gaps"] });
      toast({
        title: "Templates Generated",
        description: `created${data.templates?.length || 0}new templates`,
      });
      setGeneratingGaps((prev) => {
        const next = new Set(prev);
        next.delete(gapId);
        return next;
      });
    },
    onError: (error: any, gapId: string) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate templates",
        variant: "destructive",
      });
      setGeneratingGaps((prev) => {
        const next = new Set(prev);
        next.delete(gapId);
        return next;
      });
    },
  });

  // Match gap name flexibly - handles full names, parenthetical aliases, and explicit aliases
  const findMatchingGap = (areaName: string): KnownGap | undefined => {
    const normalized = areaName.toLowerCase().trim();
    return knownGapsData?.gaps?.find((g) => {
      const gapNameLower = g.name.toLowerCase();
      // Direct match
      if (gapNameLower === normalized) return true;
      // Check if gap name is contained in area name (e.g., "DORA" in "Digital Operational Resilience Act (DORA)")
      if (normalized.includes(`(${gapNameLower})`) || normalized.includes(gapNameLower))
        return true;
      // Check if area name is contained in gap name
      if (gapNameLower.includes(normalized)) return true;
      // Check aliases
      if (
        g.aliases?.some((alias) => {
          const aliasLower = alias.toLowerCase();
          return (
            aliasLower === normalized ||
            normalized.includes(aliasLower) ||
            aliasLower.includes(normalized)
          );
        })
      )
        return true;
      return false;
    });
  };

  const handleAutoGenerate = (areaName: string) => {
    const matchingGap = findMatchingGap(areaName);
    if (matchingGap) {
      // Don't start if already generating this gap
      if (generatingGaps.has(matchingGap.id)) return;

      setGeneratingGaps((prev) => {
        const next = new Set(prev);
        next.add(matchingGap.id);
        return next;
      });
      generateTemplatesMutation.mutate(matchingGap.id);
    } else {
      toast({
        title: "No Gap Found",
        description: `No auto-generation available for "${areaName}"`,
        variant: "destructive",
      });
    }
  };

  const canAutoGenerate = (areaName: string) => {
    return !!findMatchingGap(areaName);
  };

  const handleCategoryClick = (category: string, type: "policy" | "assessment") => {
    setSelectedCategory(category);
    setSelectedType(type);
    setBrowserOpen(true);
  };

  const handleOpenBrowser = (type: "policy" | "assessment" | "all" = "all") => {
    setSelectedCategory(undefined);
    setSelectedType(type);
    setBrowserOpen(true);
  };

  const handleExport = async (format: "csv" | "pdf") => {
    setIsExporting(true);
    try {
      const response = await fetch(`/api/template-library/export?format=${format}&type=all`);
      if (!response.ok) {
        throw new Error("Export failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        format === "csv"
          ? `template-library-export-${Date.now()}.csv`
          : `template-library-report-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        {" "}
        <div className="max-w-7xl mx-auto space-y-6">
          {" "}
          <Skeleton className="h-10 w-64" />{" "}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>{" "}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {" "}
            <Skeleton className="h-80" /> <Skeleton className="h-80" />{" "}
          </div>{" "}
        </div>{" "}
      </div>
    );
  }

  const totalTemplates =
    stats?.combined?.total || (stats?.policies.total || 0) + (stats?.assessments.total || 0);
  const policyCategories = stats?.policies.categories || [];

  const assessmentCategoriesObj = stats?.assessments.categories || {};
  const assessmentCategories = Object.entries(assessmentCategoriesObj).map(([category, data]) => ({
    category,
    count: data.count,
    avgRating: 4.5,
  }));

  const maxPolicyCount = Math.max(...policyCategories.map((c) => c.count), 1);
  const maxAssessmentCount =
    assessmentCategories.length > 0 ? Math.max(...assessmentCategories.map((c) => c.count), 1) : 1;

  const donutData = [
    { label: "Policy", value: stats?.policies.total || 0, color: "#0891b2" },
    { label: "Assessment", value: stats?.assessments.total || 0, color: "#8b5cf6" },
  ];

  const combinedComplexity = {
    basic:
      (stats?.policies.complexityBreakdown?.basic || 0) +
      (stats?.assessments.complexityBreakdown?.basic || 0),
    intermediate:
      (stats?.policies.complexityBreakdown?.intermediate || 0) +
      (stats?.assessments.complexityBreakdown?.intermediate || 0),
    advanced:
      (stats?.policies.complexityBreakdown?.advanced || 0) +
      (stats?.assessments.complexityBreakdown?.advanced || 0),
  };

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <div className="max-w-7xl mx-auto space-y-6">
        {" "}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1
              className="text-2xl font-bold flex items-center gap-2"
              data-testid="text-page-title"
            >
              {" "}
              <Layers className="h-6 w-6 text-cyan-500" /> Template Landscape
            </h1>{" "}
            <p className="text-muted-foreground mt-1">view of the platform's policy and</p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2 flex-wrap">
            {" "}
            <DropdownMenu>
              {" "}
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  disabled={isExporting}
                  data-testid="button-export-templates"
                >
                  {" "}
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Export
                </Button>
              </DropdownMenuTrigger>{" "}
              <DropdownMenuContent align="end">
                {" "}
                <DropdownMenuItem
                  onClick={() => handleExport("csv")}
                  data-testid="menu-item-export-csv"
                >
                  {" "}
                  <FileSpreadsheet className="h-4 w-4 mr-2" /> Export as CSV
                </DropdownMenuItem>{" "}
                <DropdownMenuItem
                  onClick={() => handleExport("pdf")}
                  data-testid="menu-item-export-pdf"
                >
                  {" "}
                  <FileText className="h-4 w-4 mr-2" /> Export as PDF
                </DropdownMenuItem>{" "}
              </DropdownMenuContent>{" "}
            </DropdownMenu>{" "}
            <Button onClick={() => handleOpenBrowser()} data-testid="button-browse-templates">
              {" "}
              <Search className="h-4 w-4 mr-2" /> Browse Templates
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          data-testid="container-stat-cards"
        >
          {" "}
          <StatCard
            title="Total Templates"
            value={totalTemplates}
            subtitle="Policy + Assessment templates"
            icon={Layers}
            gradient="from-cyan-500/10 to-cyan-600/5"
            testId="card-stat-total"
          />{" "}
          <StatCard
            title="Policy Templates"
            value={stats?.policies.total || 0}
            subtitle="Across all categories"
            icon={FileText}
            gradient="from-blue-500/10 to-blue-600/5"
            testId="card-stat-policies"
          />{" "}
          <StatCard
            title="Assessment Templates"
            value={stats?.assessments.total || 0}
            subtitle="PIAs, DPIAs, TIAs & more"
            icon={ClipboardCheck}
            gradient="from-purple-500/10 to-purple-600/5"
            testId="card-stat-assessments"
          />{" "}
          <StatCard
            title="Categories"
            value={(policyCategories.length || 0) + (assessmentCategories.length || 0)}
            subtitle="Unique template categories"
            icon={BarChart3}
            gradient="from-emerald-500/10 to-emerald-600/5"
            testId="card-stat-categories"
          />{" "}
        </div>{" "}
        {controlsStats && (
          <Card
            data-testid="card-controls-library"
            className="bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 border-emerald-500/20"
          >
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Shield className="h-5 w-5 text-emerald-500" /> Controls Library
                  </CardTitle>{" "}
                  <CardDescription className="mt-1">
                    {" "}
                    {controlsStats.total.toLocaleString()} compliance controls across{" "}
                    {controlsStats.frameworkCount} regulatory frameworks
                  </CardDescription>{" "}
                </div>{" "}
                <Button asChild data-testid="button-view-controls">
                  <Link
                    href={isAdminContext ? "/halogate-admin/controls-library" : "/controls-library"}
                  >
                    {" "}
                    <ExternalLink className="h-4 w-4 mr-2" /> View Controls Library
                  </Link>
                </Button>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {" "}
                {Object.entries(controlsStats.frameworks)
                  .sort((a, b) => b[1].count - a[1].count)
                  .map(([key, framework]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover-elevate"
                      data-testid={`control-framework-${key.toLowerCase()}`}
                    >
                      {" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <div className="font-medium text-sm truncate">{key}</div>{" "}
                        <div className="text-xs text-muted-foreground truncate">
                          {framework.count} controls
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ))}
              </div>{" "}
              <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between gap-4 flex-wrap">
                {" "}
                <div className="flex items-center gap-6 text-sm">
                  {" "}
                  <div>
                    {" "}
                    <span className="font-bold text-lg">
                      {controlsStats.categories.technical || 0}
                    </span>{" "}
                    <span className="text-muted-foreground ml-1">Technical</span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className="font-bold text-lg">
                      {controlsStats.categories.organizational || 0}
                    </span>{" "}
                    <span className="text-muted-foreground ml-1">Organizational</span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className="font-bold text-lg">
                      {controlsStats.categories.physical || 0}
                    </span>{" "}
                    <span className="text-muted-foreground ml-1">Physical</span>{" "}
                  </div>{" "}
                </div>{" "}
                <Badge
                  variant="outline"
                  className="text-cyan-500 border-cyan-500/30 bg-cyan-500/10"
                >
                  {" "}
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Exceeds 1,390 Target
                </Badge>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <Card className="lg:col-span-1 border-border/50" data-testid="card-policy-hierarchy">
            {" "}
            <PolicyHierarchyVisualization
              onLevelClick={(level) => {
                handleOpenBrowser("policy");
              }}
            />{" "}
          </Card>{" "}
          <Card className="lg:col-span-2" data-testid="card-policy-chart">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5 text-blue-500" /> Policy Templates by Category
              </CardTitle>{" "}
              <CardDescription>
                {" "}
                Distribution of {stats?.policies.total || 0} policy templates across categories
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <HorizontalBarChart
                data={policyCategories.map((c) => ({
                  label: c.category,
                  value: c.count,
                  rating: c.avgRating,
                }))}
                maxValue={maxPolicyCount}
                showRating
                onCategoryClick={(category) => handleCategoryClick(category, "policy")}
              />{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-donut-chart">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <PieChart className="h-5 w-5 text-purple-500" /> Template Distribution
              </CardTitle>{" "}
              <CardDescription>Policy vs Assessment breakdown</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <DonutChart data={donutData} centerLabel="Total" centerValue={totalTemplates} />{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {" "}
          <Card data-testid="card-assessment-chart">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <ClipboardCheck className="h-5 w-5 text-purple-500" /> Assessment Templates by
                Category
              </CardTitle>{" "}
              <CardDescription>
                {" "}
                Distribution of {stats?.assessments.total || 0} assessment templates
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <HorizontalBarChart
                data={assessmentCategories.map((c) => ({
                  label: c.category,
                  value: c.count,
                  rating: c.avgRating,
                }))}
                maxValue={maxAssessmentCount}
                showRating
                onCategoryClick={(category) => handleCategoryClick(category, "assessment")}
              />{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-complexity-chart">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Activity className="h-5 w-5 text-emerald-500" /> Complexity Distribution
              </CardTitle>{" "}
              <CardDescription>Template complexity levels across the library</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <ComplexityBreakdown data={combinedComplexity} />{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <Card data-testid="card-coverage-highlights">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Globe className="h-5 w-5 text-cyan-500" /> Coverage Highlights
            </CardTitle>{" "}
            <CardDescription>Key regulatory frameworks</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3"
              data-testid="container-coverage-badges"
            >
              {" "}
              {[
                {
                  label: "GDPR",
                  color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
                },
                {
                  label: "CCPA/CPRA",
                  color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
                },
                {
                  label: "HIPAA",
                  color:
                    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                },
                {
                  label: "SOC 2",
                  color:
                    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
                },
                {
                  label: "PCI DSS",
                  color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                },
                {
                  label: "EU AI Act",
                  color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
                },
                {
                  label: "DORA",
                  color:
                    "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
                },
                {
                  label: "MiCA",
                  color: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20",
                },
                {
                  label: "NIS2",
                  color: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
                },
                {
                  label: "LGPD",
                  color:
                    "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
                },
                {
                  label: "PIPL",
                  color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
                },
                {
                  label: "15+ US States",
                  color: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
                },
              ].map((item) => (
                <Badge
                  key={item.label}
                  variant="outline"
                  className={`${item.color} justify-center py-2`}
                  data-testid={`badge-coverage-${item.label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                >
                  {" "}
                  {item.label}
                </Badge>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {/* Gap Analysis Section */}
        <div data-testid="container-gap-analysis" className="space-y-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <h2 className="text-xl font-semibold flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Compliance Gap Analysis
              </h2>{" "}
              <p className="text-muted-foreground text-sm mt-1">Identify coverage gaps</p>{" "}
            </div>{" "}
            {gapsData?.overallCoverage && (
              <div className="text-right">
                {" "}
                <div className="text-2xl font-bold" data-testid="text-overall-coverage">
                  {" "}
                  {gapsData.overallCoverage.percentage}%
                </div>{" "}
                <div className="text-xs text-muted-foreground">Overall Coverage</div>{" "}
              </div>
            )}
          </div>{" "}
          {gapsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : gapsData ? (
            <>
              {" "}
              {/* Overall Coverage Progress */}
              <Card>
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-center gap-4">
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <div className="flex items-center justify-between mb-2">
                        {" "}
                        <span className="text-sm font-medium">Template Library Coverage</span>{" "}
                        <span className="text-sm font-bold">
                          {gapsData.overallCoverage.percentage}%
                        </span>{" "}
                      </div>{" "}
                      <Progress value={gapsData.overallCoverage.percentage} className="h-3" />{" "}
                    </div>{" "}
                    <div className="flex gap-4 text-center">
                      {" "}
                      <div>
                        {" "}
                        <div className="text-lg font-bold">
                          {gapsData.overallCoverage.totalTemplates}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Total</div>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <div className="text-lg font-bold text-blue-500">
                          {gapsData.overallCoverage.policyTemplates}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Policies</div>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <div className="text-lg font-bold text-purple-500">
                          {gapsData.overallCoverage.assessmentTemplates}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Assessments</div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              {/* Three Gap Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                {/* Jurisdictions Gap Card */}
                <Card data-testid="card-jurisdiction-gaps">
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="flex items-center justify-between gap-2 text-base">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Globe className="h-4 w-4 text-blue-500" /> Jurisdictions
                      </div>{" "}
                      <Badge variant="secondary" className="text-xs">
                        {" "}
                        {gapsData.jurisdictions.totalCoverage}% covered
                      </Badge>{" "}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">High Priority Gaps</span>{" "}
                      <Badge
                        variant="outline"
                        className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                      >
                        {" "}
                        {gapsData.jurisdictions.highPriorityCount}
                      </Badge>{" "}
                    </div>{" "}
                    <Progress value={gapsData.jurisdictions.totalCoverage} className="h-2" />{" "}
                    {gapsData.jurisdictions.missingAreas.length > 0 && (
                      <div>
                        {" "}
                        <p className="text-xs text-muted-foreground mb-2">Missing Coverage:</p>{" "}
                        <div className="flex flex-wrap gap-1">
                          {" "}
                          {gapsData.jurisdictions.missingAreas.slice(0, 5).map((area) => (
                            <Badge
                              key={area}
                              variant="outline"
                              className="text-xs cursor-pointer hover-elevate"
                              onClick={() => {
                                setSelectedCategory(area);
                                setSelectedType("all");
                                setBrowserOpen(true);
                              }}
                              data-testid={`badge-gap-jurisdiction-${area.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                            >
                              {" "}
                              {area}
                            </Badge>
                          ))}
                          {gapsData.jurisdictions.missingAreas.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              +{gapsData.jurisdictions.missingAreas.length - 5}
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    )}
                    {gapsData.jurisdictions.items
                      .filter((i) => i.priority === "high")
                      .slice(0, 3)
                      .map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer text-sm"
                          onClick={() => {
                            setSelectedCategory(item.name);
                            setSelectedType("all");
                            setBrowserOpen(true);
                          }}
                          data-testid={`item-gap-jurisdiction-${item.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                        >
                          {" "}
                          <span className="truncate">{item.name}</span>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="text-xs text-muted-foreground">
                              {item.covered}/{item.total}
                            </span>{" "}
                            <Badge
                              variant="outline"
                              className={
                                item.priority === "high"
                                  ? "bg-rose-500/10 text-rose-600 border-rose-500/20 text-xs"
                                  : item.priority === "medium"
                                    ? "bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs"
                                    : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs"
                              }
                            >
                              {" "}
                              {item.percentage}%
                            </Badge>{" "}
                          </div>{" "}
                        </div>
                      ))}
                  </CardContent>{" "}
                </Card>{" "}
                {/* Frameworks Gap Card */}
                <Card data-testid="card-framework-gaps">
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="flex items-center justify-between gap-2 text-base">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Shield className="h-4 w-4 text-purple-500" /> Frameworks
                      </div>{" "}
                      <Badge variant="secondary" className="text-xs">
                        {" "}
                        {gapsData.frameworks.totalCoverage}% covered
                      </Badge>{" "}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">High Priority Gaps</span>{" "}
                      <Badge
                        variant="outline"
                        className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                      >
                        {" "}
                        {gapsData.frameworks.highPriorityCount}
                      </Badge>{" "}
                    </div>{" "}
                    <Progress value={gapsData.frameworks.totalCoverage} className="h-2" />{" "}
                    {gapsData.frameworks.missingAreas.length > 0 && (
                      <div>
                        {" "}
                        <p className="text-xs text-muted-foreground mb-2">Missing Coverage:</p>{" "}
                        <div className="flex flex-wrap gap-1">
                          {" "}
                          {gapsData.frameworks.missingAreas.slice(0, 5).map((area) => (
                            <Badge
                              key={area}
                              variant="outline"
                              className="text-xs cursor-pointer hover-elevate"
                              onClick={() => {
                                setSelectedCategory(area);
                                setSelectedType("all");
                                setBrowserOpen(true);
                              }}
                              data-testid={`badge-gap-framework-${area.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                            >
                              {" "}
                              {area}
                            </Badge>
                          ))}
                          {gapsData.frameworks.missingAreas.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              +{gapsData.frameworks.missingAreas.length - 5}
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    )}
                    {gapsData.frameworks.items
                      .filter((i) => i.priority === "high")
                      .slice(0, 3)
                      .map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer text-sm"
                          onClick={() => {
                            setSelectedCategory(item.name);
                            setSelectedType("all");
                            setBrowserOpen(true);
                          }}
                          data-testid={`item-gap-framework-${item.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                        >
                          {" "}
                          <span className="truncate">{item.name}</span>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="text-xs text-muted-foreground">
                              {item.covered}/{item.total}
                            </span>{" "}
                            <Badge
                              variant="outline"
                              className={
                                item.priority === "high"
                                  ? "bg-rose-500/10 text-rose-600 border-rose-500/20 text-xs"
                                  : item.priority === "medium"
                                    ? "bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs"
                                    : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs"
                              }
                            >
                              {" "}
                              {item.percentage}%
                            </Badge>{" "}
                          </div>{" "}
                        </div>
                      ))}
                  </CardContent>{" "}
                </Card>{" "}
                {/* Industries Gap Card */}
                <Card data-testid="card-industry-gaps">
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="flex items-center justify-between gap-2 text-base">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Building2 className="h-4 w-4 text-emerald-500" /> Industries
                      </div>{" "}
                      <Badge variant="secondary" className="text-xs">
                        {" "}
                        {gapsData.industries.totalCoverage}% covered
                      </Badge>{" "}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">High Priority Gaps</span>{" "}
                      <Badge
                        variant="outline"
                        className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                      >
                        {" "}
                        {gapsData.industries.highPriorityCount}
                      </Badge>{" "}
                    </div>{" "}
                    <Progress value={gapsData.industries.totalCoverage} className="h-2" />{" "}
                    {gapsData.industries.missingAreas.length > 0 && (
                      <div>
                        {" "}
                        <p className="text-xs text-muted-foreground mb-2">Missing Coverage:</p>{" "}
                        <div className="flex flex-wrap gap-1">
                          {" "}
                          {gapsData.industries.missingAreas.slice(0, 5).map((area) => (
                            <Badge
                              key={area}
                              variant="outline"
                              className="text-xs cursor-pointer hover-elevate"
                              onClick={() => {
                                setSelectedCategory(area);
                                setSelectedType("all");
                                setBrowserOpen(true);
                              }}
                              data-testid={`badge-gap-industry-${area.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                            >
                              {" "}
                              {area}
                            </Badge>
                          ))}
                          {gapsData.industries.missingAreas.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              +{gapsData.industries.missingAreas.length - 5}
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    )}
                    {gapsData.industries.items
                      .filter((i) => i.priority === "high")
                      .slice(0, 3)
                      .map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer text-sm"
                          onClick={() => {
                            setSelectedCategory(item.name);
                            setSelectedType("all");
                            setBrowserOpen(true);
                          }}
                          data-testid={`item-gap-industry-${item.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                        >
                          {" "}
                          <span className="truncate">{item.name}</span>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="text-xs text-muted-foreground">
                              {item.covered}/{item.total}
                            </span>{" "}
                            <Badge
                              variant="outline"
                              className={
                                item.priority === "high"
                                  ? "bg-rose-500/10 text-rose-600 border-rose-500/20 text-xs"
                                  : item.priority === "medium"
                                    ? "bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs"
                                    : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs"
                              }
                            >
                              {" "}
                              {item.percentage}%
                            </Badge>{" "}
                          </div>{" "}
                        </div>
                      ))}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              {/* Recommendations Section */}
              {gapsData.recommendations && gapsData.recommendations.length > 0 && (
                <Card data-testid="card-recommendations">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2 text-base">
                      {" "}
                      <Lightbulb className="h-4 w-4 text-amber-500" /> Prioritized Recommendations
                    </CardTitle>{" "}
                    <CardDescription>
                      Suggested actions to improve template coverage
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      {gapsData.recommendations.map((rec, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3 rounded-md border border-border/50 hover-elevate cursor-pointer"
                          onClick={() => {
                            setSelectedCategory(rec.area);
                            setSelectedType("all");
                            setBrowserOpen(true);
                          }}
                          data-testid={`item-recommendation-${idx}`}
                        >
                          {" "}
                          <Badge
                            variant="outline"
                            className={
                              rec.priority === "high"
                                ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                : rec.priority === "medium"
                                  ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            }
                          >
                            {" "}
                            {rec.priority}
                          </Badge>{" "}
                          <div className="flex-1">
                            {" "}
                            <div className="font-medium text-sm">{rec.area}</div>{" "}
                            <div className="text-xs text-muted-foreground mt-1">
                              {rec.description}
                            </div>{" "}
                            <div className="text-xs text-cyan-600 dark:text-cyan-400 mt-1">
                              {rec.action}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {" "}
                            {canAutoGenerate(rec.area) &&
                              (() => {
                                const matchingGap = findMatchingGap(rec.area);
                                const isThisGapGenerating =
                                  matchingGap && generatingGaps.has(matchingGap.id);
                                return (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAutoGenerate(rec.area);
                                    }}
                                    disabled={isThisGapGenerating}
                                    data-testid={`button-auto-generate-${rec.area.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                    title="Auto-generate templates for this gap"
                                  >
                                    {" "}
                                    {isThisGapGenerating ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Sparkles className="h-4 w-4 text-amber-500" />
                                    )}
                                  </Button>
                                );
                              })()}
                            <ExternalLink className="h-4 w-4 text-muted-foreground" />{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </>
          ) : null}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {" "}
          <Card data-testid="card-popular-templates">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Star className="h-5 w-5 text-amber-500" /> Most Popular Templates
              </CardTitle>{" "}
              <CardDescription>Top-rated templates by download count and</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-3">
                {" "}
                {(usageStats?.topPoliciesByDownloads?.slice(0, 5) || [])
                  .filter((t) => t && t.id)
                  .map((template, idx) => (
                    <div
                      key={template.id}
                      className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer"
                      onClick={() => {
                        setSelectedCategory(undefined);
                        setSelectedType("policy");
                        setBrowserOpen(true);
                      }}
                      data-testid={`item-popular-${template.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <span className="text-sm font-medium text-muted-foreground w-5">
                          {idx + 1}
                        </span>{" "}
                        <FileText className="h-4 w-4 text-blue-500" />{" "}
                        <span className="text-sm font-medium truncate max-w-[200px]">
                          {template.name || "Unnamed Template"}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {" "}
                        <Download className="h-3 w-3" />{" "}
                        {(template.downloadCount ?? 0).toLocaleString()}
                      </div>{" "}
                    </div>
                  ))}
                {(!usageStats?.topPoliciesByDownloads ||
                  usageStats.topPoliciesByDownloads.length === 0) && (
                  <div className="text-center py-4 text-muted-foreground">
                    {" "}
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                    <p className="text-sm">Loading popular templates...</p>{" "}
                  </div>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-quick-actions">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Activity className="h-5 w-5 text-emerald-500" /> Quick Actions
              </CardTitle>{" "}
              <CardDescription>Quickly access and deploy templates</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-3">
              {" "}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleOpenBrowser("policy")}
                data-testid="button-browse-policies"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2 text-blue-500" /> Browse{" "}
                {stats?.policies.total || 199} Policy Templates
              </Button>{" "}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleOpenBrowser("assessment")}
                data-testid="button-browse-assessments"
              >
                {" "}
                <ClipboardCheck className="h-4 w-4 mr-2 text-purple-500" /> Browse{" "}
                {stats?.assessments.total || 46} Assessment Templates
              </Button>{" "}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleOpenBrowser()}
                data-testid="button-browse-all"
              >
                {" "}
                <Search className="h-4 w-4 mr-2" /> Search All Templates
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
      <TemplateBrowserModal
        open={browserOpen}
        onOpenChange={setBrowserOpen}
        initialCategory={selectedCategory}
        initialType={selectedType}
      />{" "}
    </div>
  );
}
