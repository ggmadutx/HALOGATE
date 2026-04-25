import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  AlertTriangle,
  CheckCircle,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface OrgBenchmarkResult {
  orgScore: number | null;
  industry: string;
  benchmark: {
    industry: string;
    cohortSize: number;
    percentiles: { p25: number; p50: number; p75: number; p90: number };
    average: number;
  } | null;
  percentileRank: number | null;
  message: string;
}

function PeerBenchmarkCard() {
  const { data, isLoading } = useQuery<OrgBenchmarkResult>({
    queryKey: ["/api/compliance/benchmark"],
  });

  if (isLoading) {
    return (
      <Card data-testid="card-peer-benchmark">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Peer Benchmark
          </CardTitle>{" "}
          <CardDescription>Your real percentile rank vs industry peers</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          <Skeleton className="h-40 w-full" />
        </CardContent>{" "}
      </Card>
    );
  }

  if (!data?.benchmark) {
    return (
      <Card data-testid="card-peer-benchmark">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Peer Benchmark
          </CardTitle>{" "}
          <CardDescription>Your real percentile rank vs industry peers</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground">
            {data?.message || "No peer data available yet."}
          </p>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const { orgScore, percentileRank, benchmark, message } = data;
  const pctData = [
    { label: "P25", value: benchmark.percentiles.p25 },
    { label: "P50", value: benchmark.percentiles.p50 },
    { label: "P75", value: benchmark.percentiles.p75 },
    { label: "P90", value: benchmark.percentiles.p90 },
  ];

  return (
    <Card data-testid="card-peer-benchmark">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center justify-between flex-wrap gap-2">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Peer Benchmark
            </CardTitle>{" "}
            <CardDescription>{message}</CardDescription>{" "}
          </div>{" "}
          <Badge
            variant={percentileRank !== null && percentileRank >= 75 ? "default" : "secondary"}
          >
            {" "}
            {percentileRank !== null ? `${percentileRank}th percentile` : "—"}
          </Badge>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {" "}
          {pctData.map((p) => (
            <div key={p.label} className="text-center p-3 rounded-lg bg-muted/50">
              {" "}
              <div className="text-xs text-muted-foreground mb-1">{p.label}</div>{" "}
              <div
                className={`text-2xl font-bold ${orgScore !== null && orgScore >= p.value ? "text-green-600 dark:text-green-400" : ""}`}
              >
                {" "}
                {p.value}
              </div>{" "}
            </div>
          ))}
        </div>{" "}
        <ResponsiveContainer width="100%" height={160}>
          {" "}
          <BarChart data={pctData} margin={{ top: 4, right: 40, left: 0, bottom: 4 }}>
            {" "}
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />{" "}
            <XAxis dataKey="label" className="text-xs" />{" "}
            <YAxis domain={[0, 100]} className="text-xs" />{" "}
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
              }}
            />{" "}
            <Bar
              dataKey="value"
              name="Peer score"
              fill="hsl(var(--muted-foreground))"
              radius={[4, 4, 0, 0]}
            />{" "}
            {orgScore !== null && (
              <ReferenceLine
                y={orgScore}
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                strokeDasharray="4 2"
                label={{
                  value: `You (${orgScore})`,
                  fill: "hsl(var(--primary))",
                  fontSize: 11,
                  position: "insideTopRight",
                }}
              />
            )}
          </BarChart>{" "}
        </ResponsiveContainer>{" "}
        <p className="text-xs text-muted-foreground text-center mt-2">
          {" "}
          {benchmark.cohortSize} organisations in {benchmark.industry} · cohort average{" "}
          {benchmark.average}
        </p>{" "}
      </CardContent>{" "}
    </Card>
  );
}

interface BenchmarkComparison {
  summary: {
    overallScore: number;
    industryAverage: number;
    topQuartile: number;
    percentileRank: number;
    industry: string;
    totalCategories: number;
    categoriesAboveAverage: number;
  };
  frameworkData: Array<{
    framework: string;
    yourScore: number;
    industryAverage: number;
    topQuartile: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    categoryKey: string;
    yourScore: number;
    industryAverage: number;
    topQuartile: number;
    gap: number;
  }>;
  recommendations: Array<{
    category: string;
    currentScore: number;
    targetScore: number;
    gap: number;
    priority: string;
    recommendation: string;
  }>;
  lastCalculated: string | null;
}

const industries = [
  { value: "defi", label: "DeFi" },
  { value: "nft", label: "NFT Marketplace" },
  { value: "exchange", label: "Crypto Exchange" },
  { value: "custodian", label: "Digital Asset Custodian" },
  { value: "fintech", label: "FinTech" },
  { value: "banking", label: "Banking" },
  { value: "insurance", label: "Insurance" },
  { value: "healthcare", label: "Healthcare" },
];

export default function Benchmarks() {
  const [selectedIndustry, setSelectedIndustry] = useState("defi");
  const { toast } = useToast();

  const {
    data: comparison,
    isLoading,
    isError,
  } = useQuery<BenchmarkComparison>({
    queryKey: ["/api/benchmarks/comparison", selectedIndustry],
    queryFn: async () => {
      const response = await fetch(`/api/benchmarks/comparison?industry=${selectedIndustry}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch benchmark comparison");
      return response.json();
    },
  });

  const calculateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/benchmarks/calculate", { industry: selectedIndustry });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/benchmarks/comparison"] });
      queryClient.invalidateQueries({ queryKey: ["/api/benchmarks/scores"] });
      toast({
        title: "Scores Recalculated",
        description: "Your benchmark scores updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Calculation Failed",
        description: error?.message || "Failed to recalculate benchmark scores. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getPercentileText = (rank: number) => {
    if (rank >= 90) return "Top 10%";
    if (rank >= 85) return "Top 15%";
    if (rank >= 75) return "Top 25%";
    if (rank >= 50) return "Above Average";
    if (rank >= 25) return "Below Average";
    return "Bottom 25%";
  };

  const getGapColor = (gap: number) => {
    if (gap >= 10) return "text-green-600 dark:text-green-400";
    if (gap >= 0) return "text-green-500 dark:text-green-300";
    if (gap >= -10) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      default:
        return "outline";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <Skeleton className="h-8 w-64 mb-2" /> <Skeleton className="h-4 w-96" />{" "}
          </div>{" "}
          <div className="flex items-center gap-3 flex-wrap">
            {" "}
            <Skeleton className="h-9 w-40" /> <Skeleton className="h-9 w-36" />{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <Skeleton className="h-4 w-24" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Skeleton className="h-8 w-16" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <Skeleton className="h-80 w-full" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  const summary = comparison?.summary || {
    overallScore: 0,
    industryAverage: 0,
    topQuartile: 0,
    percentileRank: 50,
    industry: selectedIndustry,
    totalCategories: 0,
    categoriesAboveAverage: 0,
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
            {" "}
            Compliance Benchmarks
          </h1>{" "}
          <p className="text-muted-foreground">
            Compare your compliance posture against industry
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-3 flex-wrap">
          {" "}
          <Select
            value={selectedIndustry}
            onValueChange={setSelectedIndustry}
            data-testid="select-industry"
          >
            {" "}
            <SelectTrigger className="w-48" data-testid="select-industry-trigger">
              {" "}
              <SelectValue placeholder="Select Industry" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              {industries.map((industry) => (
                <SelectItem
                  key={industry.value}
                  value={industry.value}
                  data-testid={`select-industry-${industry.value}`}
                >
                  {" "}
                  {industry.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
          <Button
            onClick={() => calculateMutation.mutate()}
            disabled={calculateMutation.isPending}
            data-testid="button-recalculate"
          >
            {" "}
            <RefreshCw
              className={`h-4 w-4 mr-2 ${calculateMutation.isPending ? "animate-spin" : ""}`}
            />{" "}
            {calculateMutation.isPending ? "Calculating..." : "Recalculate Scores"}
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="card-overall-score">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Overall Score</CardTitle>{" "}
            <Award className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-overall-score">
              {" "}
              {summary.overallScore}
            </div>{" "}
            <p className="text-xs text-muted-foreground">out of 100</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-industry-rank">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Industry Rank</CardTitle>{" "}
            <Target className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-industry-rank">
              {" "}
              {getPercentileText(summary.percentileRank)}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {summary.percentileRank}th percentile
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-industry-average">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Industry Average</CardTitle>{" "}
            <TrendingUp className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-industry-average">
              {" "}
              {summary.industryAverage}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {summary.overallScore >= summary.industryAverage
                ? "You're above average"
                : "Room for improvement"}
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-top-quartile">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Top Quartile</CardTitle>{" "}
            <TrendingDown className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-top-quartile">
              {" "}
              {summary.topQuartile}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {summary.categoriesAboveAverage} of {summary.totalCategories} categories above avg
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <PeerBenchmarkCard />{" "}
      <Card data-testid="card-framework-chart">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Framework Comparison</CardTitle>{" "}
          <CardDescription>Your scores compared to industry averages</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {comparison?.frameworkData && comparison.frameworkData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              {" "}
              <BarChart
                data={comparison.frameworkData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                {" "}
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />{" "}
                <XAxis dataKey="framework" className="text-xs" />{" "}
                <YAxis domain={[0, 100]} className="text-xs" />{" "}
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />{" "}
                <Legend />{" "}
                <Bar
                  dataKey="yourScore"
                  name="Your Score"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />{" "}
                <Bar
                  dataKey="industryAverage"
                  name="Industry Average"
                  fill="hsl(var(--muted-foreground))"
                  radius={[4, 4, 0, 0]}
                />{" "}
                <Bar
                  dataKey="topQuartile"
                  name="Top Quartile"
                  fill="hsl(166 100% 70%)"
                  radius={[4, 4, 0, 0]}
                />{" "}
              </BarChart>{" "}
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-80 text-muted-foreground">
              {" "}
              <div className="text-center">
                {" "}
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                <p>No benchmark data available</p>{" "}
                <p className="text-sm">
                  Click "Recalculate Scores" to generate benchmark data
                </p>{" "}
              </div>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-category-breakdown">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Category Breakdown</CardTitle>{" "}
          <CardDescription>Detailed comparison by compliance category</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {comparison?.categoryBreakdown && comparison.categoryBreakdown.length > 0 ? (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
                {" "}
                <div className="col-span-3">Category</div>{" "}
                <div className="col-span-4">Your Score</div>{" "}
                <div className="col-span-2 text-center">Industry Avg</div>{" "}
                <div className="col-span-2 text-center">Top Quartile</div>{" "}
                <div className="col-span-1 text-center">Gap</div>{" "}
              </div>{" "}
              {comparison.categoryBreakdown.map((category) => (
                <div
                  key={category.categoryKey}
                  className="grid grid-cols-12 gap-4 items-center py-2"
                  data-testid={`row-category-${category.categoryKey}`}
                >
                  {" "}
                  <div className="col-span-3 font-medium text-sm"> {category.category}</div>{" "}
                  <div className="col-span-4">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Progress
                        value={category.yourScore}
                        className="flex-1"
                        data-testid={`progress-score-${category.categoryKey}`}
                      />{" "}
                      <span className="text-sm font-medium w-8 text-right">
                        {" "}
                        {category.yourScore}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="col-span-2 text-center text-sm text-muted-foreground">
                    {" "}
                    {category.industryAverage}
                  </div>{" "}
                  <div className="col-span-2 text-center text-sm text-muted-foreground">
                    {" "}
                    {category.topQuartile}
                  </div>{" "}
                  <div
                    className={`col-span-1 text-center text-sm font-medium ${getGapColor(category.gap)}`}
                  >
                    {" "}
                    <div className="flex items-center justify-center gap-1">
                      {" "}
                      {category.gap >= 0 ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {category.gap >= 0 ? "+" : ""}
                      {category.gap}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <p>No category data available. Calculate your scores to see the breakdown.</p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-recommendations">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Improvement Recommendations</CardTitle>{" "}
          <CardDescription>Priority areas to improve your compliance</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {comparison?.recommendations && comparison.recommendations.length > 0 ? (
            <div className="space-y-4">
              {" "}
              {comparison.recommendations.map((rec, index) => (
                <div
                  key={`${rec.category}-${index}`}
                  className="flex items-start gap-4 p-4 rounded-lg bg-muted/50"
                  data-testid={`recommendation-${index}`}
                >
                  {" "}
                  <div className="flex-shrink-0 mt-0.5">
                    {" "}
                    {rec.priority === "high" ? (
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                    ) : rec.priority === "medium" ? (
                      <Target className="h-5 w-5 text-yellow-500" />
                    ) : (
                      <TrendingUp className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      {" "}
                      <span className="font-medium">{rec.category}</span>{" "}
                      <Badge variant={getPriorityBadgeVariant(rec.priority)}>
                        {" "}
                        {rec.priority} priority
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">{rec.recommendation}</p>{" "}
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      {" "}
                      <span>Current: {rec.currentScore}</span>{" "}
                      <span>Target: {rec.targetScore}</span> <span>Gap: {rec.gap} points</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />{" "}
              <p className="font-medium">Great job!</p>{" "}
              <p className="text-sm">
                You're meeting or exceeding industry averages across all categories.
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {comparison?.lastCalculated && (
        <p className="text-xs text-muted-foreground text-center" data-testid="text-last-calculated">
          {" "}
          Last calculated: {new Date(comparison.lastCalculated).toLocaleString()}
        </p>
      )}
    </div>
  );
}
