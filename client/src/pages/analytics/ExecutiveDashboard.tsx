import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  TrendingUp,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  Shield,
  ShieldAlert,
  Activity,
  Users,
  Ban,
  Bot,
  Database,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Presentation,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { apiRequest } from "@/lib/queryClient";
import ComplianceScoreCard from "@/components/compliance/ComplianceScoreCard";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";

interface ExecutiveMetrics {
  totalDsars: number;
  totalDsarsPrevious: number;
  openIncidents: number;
  openIncidentsPrevious: number;
  policiesActive: number;
  policiesActivePrevious: number;
  trainingCompletion: number;
  trainingCompletionPrevious: number;
  vendorsPendingReview: number;
  vendorsPendingReviewPrevious: number;
  aiSystemsActive: number;
  aiSystemsActivePrevious: number;
}

interface ComplianceScore {
  framework: string;
  score: number;
  categories: {
    name: string;
    score: number;
    status: "compliant" | "partial" | "non_compliant";
  }[];
}

interface RiskArea {
  area: string;
  level: "low" | "medium" | "high" | "critical";
  score: number;
  description: string;
}

interface TrendDataPoint {
  month: string;
  gdpr: number;
  mica: number;
  dora: number;
  ccpa: number;
  soc2: number;
}

function ComplianceGauge({ 
  framework, 
  score, 
  categories,
  onViewBreakdown,
}: { 
  framework: string; 
  score: number;
  categories: ComplianceScore["categories"];
  onViewBreakdown: () => void;
}) {
  const size = 120;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  
  const getScoreColor = (s: number) => {
    if (s >= 80) return "text-emerald-500";
    if (s >= 50) return "text-amber-500";
    return "text-red-500";
  };

  const getScoreBgColor = (s: number) => {
    if (s >= 80) return "bg-emerald-500/10 border-emerald-500/30";
    if (s >= 50) return "bg-amber-500/10 border-amber-500/30";
    return "bg-red-500/10 border-red-500/30";
  };

  return (
    <Card 
      className="hover-elevate cursor-pointer overflow-hidden rounded-2xl" 
      onClick={onViewBreakdown}
      data-testid={`gauge-compliance-${framework.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardContent className="p-4 flex flex-col items-center">
        <div className="relative flex flex-col items-center" style={{ width: size, height: size / 2 + 30 }}>
          <svg className="transform" width={size} height={size / 2 + 10} viewBox={`0 0 ${size} ${size / 2 + 10}`}>
            <path
              className="text-muted/20"
              strokeWidth={strokeWidth}
              stroke="currentColor"
              fill="transparent"
              strokeLinecap="round"
              d={`M ${strokeWidth / 2}, ${size / 2} A ${radius}, ${radius} 0 0 1 ${size - strokeWidth / 2}, ${size / 2}`}
            />
            <path
              className={`${getScoreColor(score)} transition-all duration-1000 ease-out`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              stroke="currentColor"
              fill="transparent"
              strokeLinecap="round"
              d={`M ${strokeWidth / 2}, ${size / 2} A ${radius}, ${radius} 0 0 1 ${size - strokeWidth / 2}, ${size / 2}`}
            />
          </svg>
          <div className="absolute bottom-0 flex flex-col items-center">
            <span className={`text-2xl font-bold tracking-tight ${getScoreColor(score)}`}>{score}%</span>
          </div>
        </div>
        <Badge variant="outline" className={`mt-2 rounded-full px-4 py-0.5 ${getScoreBgColor(score)}`}>
          {framework}
        </Badge>
        <p className="text-xs text-muted-foreground mt-2 font-medium">Click for details</p>
      </CardContent>
    </Card>
  );
}

function ComplianceBreakdownDialog({
  framework,
  score,
  categories,
  open,
  onOpenChange,
}: {
  framework: string;
  score: number;
  categories: ComplianceScore["categories"];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "compliant":
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "partial":
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case "non_compliant":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getScoreColor = (s: number) => {
    if (s >= 80) return "text-emerald-500";
    if (s >= 50) return "text-amber-500";
    return "text-red-500";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-compliance-breakdown">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            {framework} Compliance Breakdown
          </DialogTitle>
          <DialogDescription>
            Overall score: <span className={`font-bold ${getScoreColor(score)}`}>{score}%</span>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          {categories.map((category, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between gap-4 p-3 rounded-lg border"
              data-testid={`row-category-${idx}`}
            >
              <div className="flex items-center gap-2">
                {getStatusIcon(category.status)}
                <span className="font-medium text-sm">{category.name}</span>
              </div>
              <Badge variant="outline" className={getScoreColor(category.score)}>
                {category.score}%
              </Badge>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function RiskHeatMap({ risks }: { risks: RiskArea[] }) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case "low":
        return "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
      case "medium":
        return "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30";
      case "high":
        return "bg-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-500/30";
      case "critical":
        return "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case "low":
        return <CheckCircle2 className="w-4 h-4" />;
      case "medium":
        return <AlertCircle className="w-4 h-4" />;
      case "high":
        return <AlertTriangle className="w-4 h-4" />;
      case "critical":
        return <ShieldAlert className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-risk-heatmap">
      <CardHeader className="pb-3 border-b">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-primary" />
          Risk Heat Map
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {risks.map((risk, idx) => (
            <div
              key={idx}
              className={`p-5 rounded-2xl border hover-elevate cursor-default transition-all duration-300 ${getRiskColor(risk.level)}`}
              data-testid={`cell-risk-${risk.area.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-full bg-background/50 backdrop-blur-sm">
                  {getRiskIcon(risk.level)}
                </div>
                <span className="font-bold text-sm">{risk.area}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="capitalize text-xs font-bold px-2 py-0 rounded-full bg-background/20 border-current/20">
                  {risk.level}
                </Badge>
                <span className="text-sm font-black tracking-tight">Score: {risk.score}</span>
              </div>
              <p className="text-xs font-medium opacity-80 mt-3 line-clamp-2 leading-relaxed">{risk.description}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Low</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Critical</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ComplianceTrendChart({ data }: { data: TrendDataPoint[] }) {
  const colors = {
    gdpr: "#10b981",
    mica: "#3b82f6",
    dora: "#8b5cf6",
    ccpa: "#f59e0b",
    soc2: "#ec4899",
  };

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="chart-compliance-trends">
      <CardHeader className="pb-2 border-b">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Compliance Score Trends (Last 6 Months)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12, fontWeight: 500 }} 
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
              tick={{ fontSize: 12, fontWeight: 500 }} 
              tickLine={false}
              axisLine={false}
              width={40}
              domain={[0, 100]}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))', 
                border: '1px solid hsl(var(--border))',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '500',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }} 
            />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              wrapperStyle={{
                paddingBottom: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="gdpr" 
              name="GDPR"
              stroke={colors.gdpr} 
              strokeWidth={3}
              dot={{ fill: colors.gdpr, strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
            />
            <Line 
              type="monotone" 
              dataKey="mica" 
              name="MiCA"
              stroke={colors.mica} 
              strokeWidth={3}
              dot={{ fill: colors.mica, strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
            />
            <Line 
              type="monotone" 
              dataKey="dora" 
              name="DORA"
              stroke={colors.dora} 
              strokeWidth={3}
              dot={{ fill: colors.dora, strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
            />
            <Line 
              type="monotone" 
              dataKey="ccpa" 
              name="CCPA"
              stroke={colors.ccpa} 
              strokeWidth={3}
              dot={{ fill: colors.ccpa, strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
            />
            <Line 
              type="monotone" 
              dataKey="soc2" 
              name="SOC 2"
              stroke={colors.soc2} 
              strokeWidth={3}
              dot={{ fill: colors.soc2, strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default function ExecutiveDashboard() {
  const [selectedFramework, setSelectedFramework] = useState<ComplianceScore | null>(null);
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const { data: metrics, isLoading: metricsLoading } = useQuery<ExecutiveMetrics>({
    queryKey: ["/api/executive-dashboard", "metrics"],
  });

  const { data: complianceScores, isLoading: scoresLoading } = useQuery<ComplianceScore[]>({
    queryKey: ["/api/executive-dashboard", "scores"],
  });

  const { data: riskAreas, isLoading: risksLoading } = useQuery<RiskArea[]>({
    queryKey: ["/api/executive-dashboard", "risks"],
  });

  const { data: trendData, isLoading: trendsLoading } = useQuery<TrendDataPoint[]>({
    queryKey: ["/api/executive-dashboard", "trends"],
  });

  const exportMutation = useMutation({
    mutationFn: async (format: "pdf" | "pptx") => {
      const response = await apiRequest("POST", "/api/executive-dashboard/exports", { format });
      return response.json();
    },
  });

  const mockMetrics: ExecutiveMetrics = {
    totalDsars: 47,
    totalDsarsPrevious: 42,
    openIncidents: 3,
    openIncidentsPrevious: 5,
    policiesActive: 17,
    policiesActivePrevious: 15,
    trainingCompletion: 82,
    trainingCompletionPrevious: 75,
    vendorsPendingReview: 8,
    vendorsPendingReviewPrevious: 12,
    aiSystemsActive: 5,
    aiSystemsActivePrevious: 4,
  };

  const mockComplianceScores: ComplianceScore[] = [
    {
      framework: "GDPR",
      score: 85,
      categories: [
        { name: "Data Processing", score: 90, status: "compliant" },
        { name: "Subject Rights", score: 82, status: "compliant" },
        { name: "Data Transfers", score: 78, status: "partial" },
        { name: "Documentation", score: 88, status: "compliant" },
      ],
    },
    {
      framework: "MiCA",
      score: 72,
      categories: [
        { name: "Asset Classification", score: 80, status: "compliant" },
        { name: "White Paper", score: 65, status: "partial" },
        { name: "Reserve Assets", score: 70, status: "partial" },
        { name: "Governance", score: 75, status: "partial" },
      ],
    },
    {
      framework: "DORA",
      score: 68,
      categories: [
        { name: "ICT Risk Management", score: 72, status: "partial" },
        { name: "Incident Reporting", score: 65, status: "partial" },
        { name: "Digital Resilience", score: 60, status: "partial" },
        { name: "Third-Party Risk", score: 75, status: "partial" },
      ],
    },
    {
      framework: "CCPA",
      score: 91,
      categories: [
        { name: "Consumer Rights", score: 95, status: "compliant" },
        { name: "Opt-Out Mechanisms", score: 88, status: "compliant" },
        { name: "Data Inventory", score: 90, status: "compliant" },
        { name: "Vendor Contracts", score: 92, status: "compliant" },
      ],
    },
    {
      framework: "SOC 2",
      score: 78,
      categories: [
        { name: "Security", score: 82, status: "compliant" },
        { name: "Availability", score: 75, status: "partial" },
        { name: "Processing Integrity", score: 80, status: "compliant" },
        { name: "Confidentiality", score: 78, status: "partial" },
        { name: "Privacy", score: 76, status: "partial" },
      ],
    },
  ];

  const mockRiskAreas: RiskArea[] = [
    { area: "Data Privacy", level: "medium", score: 45, description: "Minor gaps in cross-border data transfer documentation" },
    { area: "Vendor Risk", level: "high", score: 65, description: "8 vendors pending security review, 3 high-priority" },
    { area: "AI Risk", level: "low", score: 25, description: "AI governance framework implemented with ongoing monitoring" },
    { area: "Blockchain Ops", level: "medium", score: 50, description: "Smart contract audit recommendations pending implementation" },
    { area: "Incident Response", level: "low", score: 20, description: "Response procedures tested and documented" },
  ];

  const mockTrendData: TrendDataPoint[] = [
    { month: "Jul", gdpr: 72, mica: 58, dora: 52, ccpa: 78, soc2: 65 },
    { month: "Aug", gdpr: 75, mica: 62, dora: 55, ccpa: 82, soc2: 68 },
    { month: "Sep", gdpr: 78, mica: 65, dora: 60, ccpa: 85, soc2: 72 },
    { month: "Oct", gdpr: 80, mica: 68, dora: 62, ccpa: 88, soc2: 74 },
    { month: "Nov", gdpr: 82, mica: 70, dora: 65, ccpa: 90, soc2: 76 },
    { month: "Dec", gdpr: 85, mica: 72, dora: 68, ccpa: 91, soc2: 78 },
  ];

  const displayMetrics = metrics || mockMetrics;
  const displayScores = complianceScores || mockComplianceScores;
  const displayRisks = riskAreas || mockRiskAreas;
  const displayTrends = trendData || mockTrendData;

  const handleViewBreakdown = (score: ComplianceScore) => {
    setSelectedFramework(score);
    setBreakdownOpen(true);
  };

  const handleExport = (format: "pdf" | "pptx") => {
    exportMutation.mutate(format);
  };

  const isLoading = metricsLoading || scoresLoading || risksLoading || trendsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-executive-dashboard-loading">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-48" />)}
        </div>
        <Skeleton className="h-64" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="page-executive-dashboard">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Executive Dashboard</h1>
          <p className="text-muted-foreground">High-level compliance and risk overview</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button data-testid="button-export-report">
              <Download className="w-4 h-4 mr-2" />
              Export Report
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              onClick={() => handleExport("pdf")}
              data-testid="button-export-pdf"
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export as PDF
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => handleExport("pptx")}
              data-testid="button-export-pptx"
            >
              <Presentation className="w-4 h-4 mr-2" />
              Export as PowerPoint
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <section data-testid="section-compliance-health">
        <ComplianceScoreCard />
      </section>

      <section data-testid="section-kpi-summary">
        <h2 className="text-lg font-semibold mb-4">Key Performance Indicators</h2>
        <StatGrid columns={6}>
          <RoundedStatCard
            label="Total DSARs"
            value={displayMetrics.totalDsars}
            subtitle={`Prev: ${displayMetrics.totalDsarsPrevious}`}
            icon={Users}
            color="text-blue-500"
            bgColor="bg-blue-500/10"
            testId="card-kpi-total-dsars"
          />
          <RoundedStatCard
            label="Open Incidents"
            value={displayMetrics.openIncidents}
            subtitle={`Prev: ${displayMetrics.openIncidentsPrevious}`}
            icon={AlertCircle}
            color="text-red-500"
            bgColor="bg-red-500/10"
            testId="card-kpi-open-incidents"
          />
          <RoundedStatCard
            label="Policies Active"
            value={displayMetrics.policiesActive}
            subtitle={`Prev: ${displayMetrics.policiesActivePrevious}`}
            icon={Shield}
            color="text-emerald-500"
            bgColor="bg-emerald-500/10"
            testId="card-kpi-policies-active"
          />
          <RoundedStatCard
            label="Training Completion"
            value={`${displayMetrics.trainingCompletion}%`}
            subtitle={`Prev: ${displayMetrics.trainingCompletionPrevious}%`}
            icon={GraduationCap}
            color="text-violet-500"
            bgColor="bg-violet-500/10"
            testId="card-kpi-training-completion"
          />
          <RoundedStatCard
            label="Vendors Pending"
            value={displayMetrics.vendorsPendingReview}
            subtitle={`Prev: ${displayMetrics.vendorsPendingReviewPrevious}`}
            icon={Activity}
            color="text-orange-500"
            bgColor="bg-orange-500/10"
            testId="card-kpi-vendors-pending"
          />
          <RoundedStatCard
            label="AI Systems Active"
            value={displayMetrics.aiSystemsActive}
            subtitle={`Prev: ${displayMetrics.aiSystemsActivePrevious}`}
            icon={Bot}
            color="text-pink-500"
            bgColor="bg-pink-500/10"
            testId="card-kpi-ai-systems"
          />
        </StatGrid>
      </section>

      <section data-testid="section-compliance-scores">
        <h2 className="text-lg font-semibold mb-4">Compliance Scores by Framework</h2>
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {displayScores.map((score) => (
            <ComplianceGauge
              key={score.framework}
              framework={score.framework}
              score={score.score}
              categories={score.categories}
              onViewBreakdown={() => handleViewBreakdown(score)}
            />
          ))}
        </div>
      </section>

      <RiskHeatMap risks={displayRisks} />

      <ComplianceTrendChart data={displayTrends} />

      {selectedFramework && (
        <ComplianceBreakdownDialog
          framework={selectedFramework.framework}
          score={selectedFramework.score}
          categories={selectedFramework.categories}
          open={breakdownOpen}
          onOpenChange={setBreakdownOpen}
        />
      )}
    </div>
  );
}
