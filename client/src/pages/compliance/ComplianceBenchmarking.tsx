import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  ArrowRight,
  Building2,
  Clock,
  Coins,
  AlertTriangle,
  TrendingUp,
  Shield,
  Palette,
  Users,
  Target,
  BarChart3,
  Info,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const frameworkAdoptionData = [
  { name: "GDPR", adoption: 92, fill: "hsl(166, 100%, 45%)" },
  { name: "SOC 2", adoption: 78, fill: "hsl(166, 80%, 50%)" },
  { name: "ISO 27001", adoption: 65, fill: "hsl(166, 60%, 55%)" },
  { name: "MiCA", adoption: 45, fill: "hsl(200, 70%, 50%)" },
  { name: "DORA", adoption: 38, fill: "hsl(200, 50%, 55%)" },
];

const industryBenchmarks = [
  {
    industry: "Crypto Exchanges",
    icon: Coins,
    avgControls: 45,
    timeToCompliance: "16 weeks",
    complianceType: "MiCA Compliance",
    commonGaps: ["Travel Rule implementation", "Reserve attestation", "Custody controls"],
    color: "from-teal-500/20 to-teal-600/5",
    borderColor: "border-teal-500/30",
  },
  {
    industry: "DeFi Protocols",
    icon: TrendingUp,
    avgControls: 38,
    timeToCompliance: "12 weeks",
    complianceType: "Audit Readiness",
    commonGaps: ["Smart contract security", "Governance documentation", "User consent flows"],
    color: "from-cyan-500/20 to-cyan-600/5",
    borderColor: "border-cyan-500/30",
  },
  {
    industry: "NFT Marketplaces",
    icon: Palette,
    avgControls: 32,
    timeToCompliance: null,
    complianceType: null,
    commonGaps: ["IP rights management", "AML screening", "Creator verification"],
    color: "from-purple-500/20 to-purple-600/5",
    borderColor: "border-purple-500/30",
  },
  {
    industry: "DAOs",
    icon: Users,
    avgControls: 41,
    timeToCompliance: null,
    complianceType: "Governance Score",
    commonGaps: ["Voting transparency", "Treasury controls", "Member compliance"],
    color: "from-blue-500/20 to-blue-600/5",
    borderColor: "border-blue-500/30",
  },
];

const timeToComplianceData = [
  {
    size: "Small Company",
    description: "1-50 employees",
    timeRange: "8-12 weeks",
    icon: Building2,
    weeks: 10,
  },
  {
    size: "Mid-size Company",
    description: "51-500 employees",
    timeRange: "12-18 weeks",
    icon: Building2,
    weeks: 15,
  },
  {
    size: "Enterprise",
    description: "500+ employees",
    timeRange: "16-24 weeks",
    icon: Building2,
    weeks: 20,
  },
];

interface BenchmarkScore {
  framework: string;
  category: string;
  score?: number;
  industryAverage?: number;
}

const FRAMEWORK_COLORS: Record<string, string> = {
  gdpr: "hsl(166, 100%, 45%)",
  soc2: "hsl(166, 80%, 50%)",
  iso27001: "hsl(166, 60%, 55%)",
  mica: "hsl(200, 70%, 50%)",
  dora: "hsl(200, 50%, 55%)",
  ccpa: "hsl(220, 60%, 55%)",
};

function BenchmarkingSections() {
  const { data: comparisonData } = useQuery<{ orgScores: BenchmarkScore[] }>({
    queryKey: ["/api/benchmarks/comparison"],
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const chartData = (() => {
    if (comparisonData?.orgScores && comparisonData.orgScores.length > 0) {
      const byFramework = new Map<string, number[]>();
      for (const s of comparisonData.orgScores) {
        const list = byFramework.get(s.framework) ?? [];
        list.push(s.industryAverage ?? 65);
        byFramework.set(s.framework, list);
      }
      return Array.from(byFramework.entries()).map(([fw, scores]) => ({
        name: fw
          .toUpperCase()
          .replace("SOC2", "SOC 2")
          .replace("ISO27001", "ISO 27001")
          .replace("MICA", "MiCA"),
        adoption: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
        fill: FRAMEWORK_COLORS[fw] ?? "hsl(166, 100%, 45%)",
      }));
    }
    return frameworkAdoptionData;
  })();

  return (
    <div className="space-y-8">
      {" "}
      <section data-testid="section-industry-comparison">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl font-bold tracking-tight mb-3"> Industry Comparison</h2>{" "}
            <p className="text-muted-foreground">
              {" "}
              Average compliance metrics by industry vertical{" "}
              <Badge variant="secondary" className="ml-2">
                {" "}
                (Industry Benchmarks)
              </Badge>{" "}
            </p>{" "}
          </div>{" "}
          <div className="grid gap-6 md:grid-cols-2">
            {" "}
            {industryBenchmarks.map((benchmark) => {
              const Icon = benchmark.icon;
              return (
                <Card
                  key={benchmark.industry}
                  className={`bg-gradient-to-br ${benchmark.color} ${benchmark.borderColor} border`}
                  data-testid={`card-industry-${benchmark.industry.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {" "}
                  <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-background/80">
                        {" "}
                        <Icon className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg">{benchmark.industry}</CardTitle>{" "}
                        <CardDescription>(Industry Benchmarks)</CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">
                          Avg. Controls Implemented
                        </span>{" "}
                        <span className="font-semibold">{benchmark.avgControls}%</span>{" "}
                      </div>{" "}
                      <Progress value={benchmark.avgControls} className="h-2" />{" "}
                    </div>{" "}
                    {benchmark.timeToCompliance && (
                      <div className="flex items-center gap-2 text-sm">
                        {" "}
                        <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="text-muted-foreground">
                          {" "}
                          Time to {benchmark.complianceType}:
                        </span>{" "}
                        <span className="font-semibold">{benchmark.timeToCompliance}</span>{" "}
                      </div>
                    )}
                    <div className="pt-2 border-t">
                      {" "}
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        {" "}
                        <AlertTriangle className="h-4 w-4 text-amber-500" /> Common Gaps
                      </p>{" "}
                      <div className="flex flex-wrap gap-2">
                        {" "}
                        {benchmark.commonGaps.map((gap) => (
                          <Badge key={gap} variant="outline" className="text-xs">
                            {" "}
                            {gap}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <section className="py-16 px-6" data-testid="section-framework-adoption">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl font-bold tracking-tight mb-3">
              {" "}
              Framework Adoption Rates
            </h2>{" "}
            <p className="text-muted-foreground">
              {" "}
              Percentage of Web3 companies adopting each compliance framework{" "}
              <Badge variant="secondary" className="ml-2">
                {" "}
                (Aggregated Data)
              </Badge>{" "}
            </p>{" "}
          </div>{" "}
          <Card data-testid="card-framework-chart">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <BarChart3 className="h-5 w-5" /> Compliance Framework Adoption
              </CardTitle>{" "}
              <CardDescription>Based on aggregated platform data</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <ResponsiveContainer width="100%" height={350}>
                {" "}
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 80, bottom: 5 }}
                >
                  {" "}
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                    horizontal={true}
                    vertical={false}
                  />{" "}
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(value) => `${value}%`}
                    className="text-xs"
                  />{" "}
                  <YAxis type="category" dataKey="name" className="text-xs" width={70} />{" "}
                  <Tooltip
                    formatter={(value: number) => [`${value}%`, "Adoption Rate"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))" }}
                  />{" "}
                  <Bar dataKey="adoption" radius={[0, 4, 4, 0]} barSize={32}>
                    {" "}
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>{" "}
                </BarChart>{" "}
              </ResponsiveContainer>{" "}
              <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
                {" "}
                {chartData.map((framework) => (
                  <div
                    key={framework.name}
                    className="text-center p-3 rounded-lg bg-muted/50"
                    data-testid={`stat-framework-${framework.name.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {" "}
                    <div className="text-2xl font-bold text-primary">
                      {" "}
                      {framework.adoption}%
                    </div>{" "}
                    <div className="text-xs text-muted-foreground">{framework.name}</div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </section>{" "}
      <section className="py-16 px-6 bg-muted/30" data-testid="section-time-to-compliance">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl font-bold tracking-tight mb-3"> Time-to-Compliance</h2>{" "}
            <p className="text-muted-foreground">
              {" "}
              Average implementation timelines by company size{" "}
              <Badge variant="secondary" className="ml-2">
                {" "}
                (Aggregated Data)
              </Badge>{" "}
            </p>{" "}
          </div>{" "}
          <div className="grid gap-6 md:grid-cols-3">
            {" "}
            {timeToComplianceData.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.size}
                  className="text-center"
                  data-testid={`card-time-${item.size.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="mx-auto p-3 rounded-full bg-primary/10 mb-2">
                      {" "}
                      <Icon className="h-6 w-6 text-primary" />{" "}
                    </div>{" "}
                    <CardTitle>{item.size}</CardTitle>{" "}
                    <CardDescription>{item.description}</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-center justify-center gap-2">
                      {" "}
                      <Clock className="h-5 w-5 text-muted-foreground" />{" "}
                      <span className="text-3xl font-bold text-primary">
                        {" "}
                        {item.timeRange}
                      </span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-2">
                      {" "}
                      Average implementation time
                    </p>{" "}
                    <div className="mt-4">
                      {" "}
                      <Progress value={(item.weeks / 24) * 100} className="h-2" />{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
    </div>
  );
}

export function ComplianceBenchmarkingTab() {
  return <BenchmarkingSections />;
}

export default function ComplianceBenchmarking() {
  return (
    <div className="min-h-screen bg-background" data-testid="compliance-benchmarking-page">
      {" "}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
        {" "}
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-6 py-4">
          {" "}
          <Link href="/" className="flex items-center gap-3">
            {" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-10 w-10 rounded-lg object-cover"
              data-testid="img-logo-header"
            />{" "}
            <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-3">
            {" "}
            <ThemeToggle />{" "}
            <Button asChild data-testid="button-sign-in">
              <a href="/login">
                {" "}
                Sign In
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </a>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <section className="py-20 px-6" data-testid="section-hero">
        {" "}
        <div className="max-w-7xl mx-auto text-center">
          {" "}
          <Badge variant="outline" className="mb-6" data-testid="badge-sample-data">
            {" "}
            <Info className="h-3 w-3 mr-1" /> Sample Benchmarks
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="text-hero-title"
          >
            {" "}
            Industry Compliance Benchmarks
          </h1>{" "}
          <p
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-4"
            data-testid="text-hero-subtitle"
          >
            See how your organization compares to industry
          </p>{" "}
          <p
            className="text-sm text-muted-foreground max-w-xl mx-auto"
            data-testid="text-hero-disclaimer"
          >
            Based on aggregated, anonymized data from the
          </p>{" "}
        </div>{" "}
      </section>{" "}
      <BenchmarkingSections />{" "}
      <section className="py-20 px-6" data-testid="section-cta">
        {" "}
        <div className="max-w-4xl mx-auto text-center">
          {" "}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            {" "}
            <CardContent className="pt-10 pb-10">
              {" "}
              <div className="p-3 rounded-full bg-primary/10 w-fit mx-auto mb-6">
                {" "}
                <Target className="h-8 w-8 text-primary" />{" "}
              </div>{" "}
              <h2 className="text-3xl font-bold tracking-tight mb-4">
                {" "}
                Get Your Personalized Assessment
              </h2>{" "}
              <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                See exactly where your organization stands and get
              </p>{" "}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {" "}
                <Button asChild size="lg" data-testid="button-compliance-calculator">
                  <Link href="/compliance-calculator">
                    {" "}
                    <Shield className="mr-2 h-5 w-5" /> Start Compliance Calculator
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
                <Button asChild variant="outline" size="lg" data-testid="button-request-demo">
                  <Link href="/request-demo">Request Demo</Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </section>{" "}
      <footer className="border-t py-8 px-6">
        {" "}
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-8 w-8 rounded-lg object-cover"
            />{" "}
            <span className="text-sm text-muted-foreground">
              {" "}
              &copy; {new Date().getFullYear()} Halogate. All rights reserved.
            </span>{" "}
          </div>{" "}
          <div className="flex items-center gap-6">
            {" "}
            <Link
              href="/privacy-policy"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {" "}
              Privacy Policy
            </Link>{" "}
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {" "}
              Terms of Service
            </Link>{" "}
          </div>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
