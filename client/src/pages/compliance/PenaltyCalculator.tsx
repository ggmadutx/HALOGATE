import { useState, useMemo } from "react";
import { formatCurrencyDollars } from "@/lib/adminUtils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  AlertTriangle,
  DollarSign,
  Shield,
  ArrowRight,
  TrendingUp,
  Building2,
  Globe,
  Scale,
  FileText,
  Users,
  Calculator,
  RotateCcw,
  Download,
  Share2,
  Printer,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
 linear-gradient(to right, hsl(var(--foreground) / 0.03) 1px, transparent 1px),
 linear-gradient(to bottom, hsl(var(--foreground) / 0.03) 1px, transparent 1px)
 `,
          backgroundSize: "48px 48px",
        }}
      />{" "}
    </div>
  );
}

interface RegulationPenalty {
  id: string;
  name: string;
  maxPenalty: string;
  calculationMethod: string;
  examples: string[];
}

const regulations: RegulationPenalty[] = [
  {
    id: "gdpr",
    name: "GDPR",
    maxPenalty: "EUR 20M or 4% of global annual turnover",
    calculationMethod: "Higher of fixed amount or percentage of turnover",
    examples: ["Meta: EUR 1.2B (2023)", "Amazon: EUR 746M (2021)", "WhatsApp: EUR 225M (2021)"],
  },
  {
    id: "mica",
    name: "MiCA",
    maxPenalty: "EUR 5M or 3% of annual turnover",
    calculationMethod: "Based on severity and duration of infringement",
    examples: ["New regulation - enforcement begins July 2025"],
  },
  {
    id: "dora",
    name: "DORA",
    maxPenalty: "EUR 10M or 5% of annual turnover",
    calculationMethod: "Based on ICT risk management failures",
    examples: ["New regulation - enforcement begins January 2025"],
  },
  {
    id: "ccpa",
    name: "CCPA/CPRA",
    maxPenalty: "$7,500 per intentional violation",
    calculationMethod: "Per-violation basis, aggregates quickly",
    examples: ["Sephora: $1.2M (2022)", "DoorDash: $375K (2023)"],
  },
];

const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--destructive))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
];

export default function PenaltyCalculator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [annualRevenue, setAnnualRevenue] = useState(10000000);
  const [customerCount, setCustomerCount] = useState(10000);
  const [selectedRegulations, setSelectedRegulations] = useState<string[]>(["gdpr", "mica"]);

  const handleReset = () => {
    setAnnualRevenue(10000000);
    setCustomerCount(10000);
    setSelectedRegulations(["gdpr", "mica"]);
    toast({
      title: "Calculator Reset",
      description: "All values have been reset to defaults.",
    });
  };

  const handleDownloadReport = () => {
    if (penalties.length === 0) {
      toast({
        title: "No Results to Download",
        description: "Please select at least one regulation to generate",
        variant: "destructive",
      });
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast({
        title: "Popup Blocked",
        description: "Please allow popups to download the report.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Generating Report",
      description: "Your penalty assessment report is being prepared.",
    });

    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const htmlContent = `
 <!DOCTYPE html> <html> <head> <title>Regulatory Penalty Assessment - Halogate</title> <style> body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 40px; color: #1a1a2e; }
 .header { display: flex; justify-content: space-between; margin-bottom: 30px; border-bottom: 2px solid #17B8A6; padding-bottom: 20px; }
 .logo { font-size: 24px; font-weight: bold; color: #17B8A6; }
 h1 { margin-bottom: 20px; }
 .summary { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
 .card { padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
 .card-title { font-size: 14px; color: #666; margin-bottom: 8px; }
 .card-value { font-size: 24px; font-weight: bold; }
 .max { color: #ef4444; }
 .likely { color: #f97316; }
 table { width: 100%; border-collapse: collapse; margin: 20px 0; }
 th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e0e0e0; }
 th { background: #f5f5f5; }
 .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
 </style> </head> <body> <div class="header"> <div class="logo">Halogate</div> <div>${currentDate}</div> </div> <h1>Regulatory Penalty Assessment</h1> <div class="summary"> <div class="card"> <div class="card-title">Maximum Exposure</div> <div class="card-value max">${formatCurrencyDollars(totalMaxPenalty)}</div> </div> <div class="card"> <div class="card-title">Likely Penalty Range</div> <div class="card-value likely">${formatCurrencyDollars(totalLikelyPenalty)}</div> </div> </div> <h2>Company Profile</h2> <p>Annual Revenue: ${formatCurrencyDollars(annualRevenue)}</p> <p>Customer Count: ${customerCount.toLocaleString()}</p> <h2>Penalty Breakdown</h2> <table> <thead> <tr><th>Regulation</th><th>Likely Penalty</th><th>Maximum Penalty</th></tr> </thead> <tbody> ${penalties.map((p) => `<tr><td>${p.regulation}</td><td>${formatCurrencyDollars(p.likelyPenalty)}</td><td>${formatCurrencyDollars(p.maxPenalty)}</td></tr>`).join("")}
 </tbody> </table> <div class="footer"> <p>Generated by Halogate Penalty Calculator | ${currentDate}</p> <p>For a compliance assessment, visit halogate.com</p> </div> <button onclick="window.print()" style="display: block; margin: 30px auto; padding: 12px 30px; background: #17B8A6; color: white; border: none; border-radius: 8px; cursor: pointer;">Print / Save as PDF</button> </body> </html> `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleShareResults = async () => {
    if (penalties.length === 0) {
      toast({
        title: "No Results to Share",
        description: "Please select at least one regulation first.",
        variant: "destructive",
      });
      return;
    }

    const shareText = `Regulatory Penalty Assessment\n\nMaximum Exposure: ${formatCurrencyDollars(totalMaxPenalty)}\nLikely Penalty: ${formatCurrencyDollars(totalLikelyPenalty)}\n\nRegulations: ${penalties.map((p) => p.regulation).join(", ")}\n\nGet your free assessment at halogate.com`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Regulatory Penalty Assessment",
          text: shareText,
          url: window.location.href,
        });
        toast({
          title: "Shared Successfully",
          description: "Your assessment has been shared.",
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          await navigator.clipboard.writeText(shareText);
          toast({
            title: "Copied to Clipboard",
            description: "Assessment summary copied",
          });
        }
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: "Copied to Clipboard",
        description: "Assessment summary copied",
      });
    }
  };

  // Input validation helpers
  const handleRevenueChange = (value: number) => setAnnualRevenue(Math.max(value, 1000000));
  const handleCustomerChange = (value: number) => setCustomerCount(Math.max(value, 100));

  const toggleRegulation = (regId: string) => {
    setSelectedRegulations((prev) =>
      prev.includes(regId) ? prev.filter((r) => r !== regId) : [...prev, regId],
    );
  };

  const penalties = useMemo(() => {
    const results: {
      regulation: string;
      minPenalty: number;
      maxPenalty: number;
      likelyPenalty: number;
    }[] = [];

    if (selectedRegulations.includes("gdpr")) {
      const percentagePenalty = annualRevenue * 0.04;
      const fixedPenalty = 20000000;
      const maxPenalty = Math.max(percentagePenalty, fixedPenalty);
      results.push({
        regulation: "GDPR",
        minPenalty: Math.min(percentagePenalty * 0.1, 500000),
        maxPenalty,
        likelyPenalty: maxPenalty * 0.15,
      });
    }

    if (selectedRegulations.includes("mica")) {
      const percentagePenalty = annualRevenue * 0.03;
      const fixedPenalty = 5000000;
      const maxPenalty = Math.max(percentagePenalty, fixedPenalty);
      results.push({
        regulation: "MiCA",
        minPenalty: Math.min(percentagePenalty * 0.1, 250000),
        maxPenalty,
        likelyPenalty: maxPenalty * 0.2,
      });
    }

    if (selectedRegulations.includes("dora")) {
      const percentagePenalty = annualRevenue * 0.05;
      const fixedPenalty = 10000000;
      const maxPenalty = Math.max(percentagePenalty, fixedPenalty);
      results.push({
        regulation: "DORA",
        minPenalty: Math.min(percentagePenalty * 0.1, 500000),
        maxPenalty,
        likelyPenalty: maxPenalty * 0.15,
      });
    }

    if (selectedRegulations.includes("ccpa")) {
      const perViolation = 7500;
      const estimatedViolations = Math.min(customerCount * 0.1, 100000);
      const maxPenalty = perViolation * estimatedViolations;
      results.push({
        regulation: "CCPA",
        minPenalty: perViolation * 100,
        maxPenalty,
        likelyPenalty: maxPenalty * 0.05,
      });
    }

    return results;
  }, [annualRevenue, customerCount, selectedRegulations]);

  const totalMaxPenalty = penalties.reduce((sum, p) => sum + p.maxPenalty, 0);
  const totalLikelyPenalty = penalties.reduce((sum, p) => sum + p.likelyPenalty, 0);

  const chartData = penalties.map((p) => ({
    name: p.regulation,
    "Likely Penalty": p.likelyPenalty,
    "Maximum Penalty": p.maxPenalty,
  }));

  const pieData = penalties.map((p) => ({
    name: p.regulation,
    value: p.maxPenalty,
  }));

  const breadcrumbs = [{ label: "Tools" }, { label: "Penalty Calculator" }];

  const content = (
    <div data-testid="penalty-calculator-page">
      {" "}
      <main className="container py-8">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <div className="flex items-center justify-center gap-2 mb-4">
              {" "}
              <Calculator className="h-8 w-8 text-primary" />{" "}
            </div>{" "}
            <h1 className="text-2xl font-bold mb-2" data-testid="text-page-title">
              Compliance Penalty Calculator
            </h1>{" "}
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Understand your potential regulatory exposure
            </p>{" "}
          </div>{" "}
          <div className="grid lg:grid-cols-3 gap-8">
            {" "}
            <div className="lg:col-span-1 space-y-6">
              {" "}
              <Card data-testid="card-company-profile">
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  {" "}
                  <CardTitle className="text-lg">Your Company Profile</CardTitle>{" "}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    data-testid="button-reset"
                  >
                    {" "}
                    <RotateCcw className="h-4 w-4 mr-1" /> Reset
                  </Button>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <Label>Annual Revenue</Label>{" "}
                      <span className="font-semibold" data-testid="value-revenue">
                        {formatCurrencyDollars(annualRevenue)}
                      </span>{" "}
                    </div>{" "}
                    <Slider
                      value={[annualRevenue]}
                      onValueChange={([value]) => handleRevenueChange(value)}
                      min={1000000}
                      max={1000000000}
                      step={1000000}
                      data-testid="slider-revenue"
                    />{" "}
                    <div className="flex justify-between text-xs text-muted-foreground">
                      {" "}
                      <span>$1M</span> <span>$1B</span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <Label>Customer/User Count</Label>{" "}
                      <span className="font-semibold" data-testid="value-customers">
                        {customerCount.toLocaleString()}
                      </span>{" "}
                    </div>{" "}
                    <Slider
                      value={[customerCount]}
                      onValueChange={([value]) => handleCustomerChange(value)}
                      min={100}
                      max={10000000}
                      step={1000}
                      data-testid="slider-customers"
                    />{" "}
                    <div className="flex justify-between text-xs text-muted-foreground">
                      {" "}
                      <span>100</span> <span>10M</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">Applicable Regulations</CardTitle>{" "}
                  <CardDescription>Select all that apply to your business</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  {regulations.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex items-start space-x-3 p-3 rounded-md border hover-elevate cursor-pointer"
                      onClick={() => toggleRegulation(reg.id)}
                    >
                      {" "}
                      <Checkbox
                        checked={selectedRegulations.includes(reg.id)}
                        data-testid={`checkbox-reg-${reg.id}`}
                      />{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="font-medium">{reg.name}</div>{" "}
                        <div className="text-xs text-muted-foreground">{reg.maxPenalty}</div>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="lg:col-span-2 space-y-6">
              {" "}
              <div className="grid md:grid-cols-2 gap-4">
                {" "}
                <Card className="border-red-500/50" data-testid="card-max-exposure">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Maximum Exposure
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-end gap-2">
                      {" "}
                      <span
                        className="text-3xl font-bold text-red-500"
                        data-testid="value-max-penalty"
                      >
                        {formatCurrencyDollars(totalMaxPenalty)}
                      </span>{" "}
                      <AlertTriangle className="h-5 w-5 text-red-500 mb-1" />{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-2">
                      Worst-case regulatory fines
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-orange-500/50" data-testid="card-likely-penalty">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Likely Penalty Range
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-end gap-2">
                      {" "}
                      <span
                        className="text-3xl font-bold text-orange-500"
                        data-testid="value-likely-penalty"
                      >
                        {formatCurrencyDollars(totalLikelyPenalty)}
                      </span>{" "}
                      <Scale className="h-5 w-5 text-orange-500 mb-1" />{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-2">
                      Based on historical enforcement
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadReport}
                  data-testid="button-download-report"
                >
                  {" "}
                  <Printer className="h-4 w-4 mr-2" /> Download Report
                </Button>{" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShareResults}
                  data-testid="button-share-results"
                >
                  {" "}
                  <Share2 className="h-4 w-4 mr-2" /> Share Results
                </Button>{" "}
              </div>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Penalty Breakdown by Regulation</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="h-[300px]">
                    {" "}
                    <ResponsiveContainer width="100%" height="100%">
                      {" "}
                      <BarChart data={chartData}>
                        {" "}
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />{" "}
                        <XAxis dataKey="name" className="text-xs" />{" "}
                        <YAxis
                          tickFormatter={(value) => formatCurrencyDollars(value)}
                          className="text-xs"
                        />{" "}
                        <Tooltip
                          formatter={(value: number) => formatCurrencyDollars(value)}
                          contentStyle={{
                            backgroundColor: "hsl(var(--background))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                          }}
                        />{" "}
                        <Legend />{" "}
                        <Bar
                          dataKey="Likely Penalty"
                          fill="hsl(var(--chart-3))"
                          radius={[4, 4, 0, 0]}
                        />{" "}
                        <Bar
                          dataKey="Maximum Penalty"
                          fill="hsl(var(--destructive))"
                          radius={[4, 4, 0, 0]}
                        />{" "}
                      </BarChart>{" "}
                    </ResponsiveContainer>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Regulation Details</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  {penalties.map((penalty, i) => {
                    const regInfo = regulations.find((r) => r.name === penalty.regulation);
                    return (
                      <div key={penalty.regulation} className="p-4 rounded-md border">
                        {" "}
                        <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                          {" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold">{penalty.regulation}</h4>{" "}
                            <p className="text-sm text-muted-foreground">
                              {regInfo?.calculationMethod}
                            </p>{" "}
                          </div>{" "}
                          <Badge variant="destructive">
                            {formatCurrencyDollars(penalty.maxPenalty)} max
                          </Badge>{" "}
                        </div>{" "}
                        {regInfo?.examples && (
                          <div className="text-sm">
                            {" "}
                            <span className="text-muted-foreground">Recent cases: </span>{" "}
                            {regInfo.examples.join(" | ")}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-primary/5 border-primary/20">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    {" "}
                    <div>
                      {" "}
                      <h3 className="text-xl font-semibold mb-2">
                        Avoid these penalties entirely
                      </h3>{" "}
                      <p className="text-muted-foreground">
                        {" "}
                        Halogate costs a fraction of potential fines. Get compliant for less than{" "}
                        {formatCurrencyDollars(Math.min(totalMaxPenalty * 0.001, 100000))}/year.
                      </p>{" "}
                    </div>{" "}
                    <div className="flex gap-3 flex-wrap">
                      {" "}
                      <Button variant="outline" asChild data-testid="button-gap-assessment">
                        <Link href="/request-demo">
                          {" "}
                          <FileText className="mr-2 h-4 w-4" /> Free Assessment
                        </Link>
                      </Button>{" "}
                      <Button asChild data-testid="button-start-pilot">
                        <Link href="/request-demo">
                          {" "}
                          Get Started <ArrowRight className="ml-2 h-4 w-4" />{" "}
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );

  if (user) {
    return content;
  }

  return <PublicLayout breadcrumbs={breadcrumbs}> {content}</PublicLayout>;
}
