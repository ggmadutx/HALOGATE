import { useState, useMemo } from "react";
import { formatCurrencyDollars as formatCurrency } from "@/lib/adminUtils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  DollarSign,
  TrendingUp,
  Users,
  Building2,
  Calculator,
  ArrowLeft,
  ArrowRight,
  Gift,
  Award,
  Target,
  Percent,
  Crown,
  Zap,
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
  LineChart,
  Line,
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

interface PartnerTier {
  id: string;
  name: string;
  icon: typeof Award;
  commissionRate: number;
  mdfRate: number;
  minClients: number;
  benefits: string[];
}

const partnerTiers: PartnerTier[] = [
  {
    id: "registered",
    name: "Registered Partner",
    icon: Award,
    commissionRate: 0.05,
    mdfRate: 0.0,
    minClients: 1,
    benefits: [
      "5% referral commission",
      "Partner portal access",
      "Co-branded materials",
      "Basic training",
    ],
  },
  {
    id: "silver",
    name: "Silver Partner",
    icon: Target,
    commissionRate: 0.08,
    mdfRate: 0.02,
    minClients: 3,
    benefits: ["8% commission", "2% MDF", "Priority support", "Quarterly business reviews"],
  },
  {
    id: "gold",
    name: "Gold Partner",
    icon: Crown,
    commissionRate: 0.1,
    mdfRate: 0.04,
    minClients: 10,
    benefits: [
      "10% commission",
      "4% MDF",
      "Dedicated partner manager",
      "Joint marketing campaigns",
    ],
  },
  {
    id: "platinum",
    name: "Platinum Partner",
    icon: Zap,
    commissionRate: 0.12,
    mdfRate: 0.06,
    minClients: 25,
    benefits: ["12% commission", "6% MDF", "Strategic planning", "Executive sponsorship"],
  },
];

const dealSizes = [
  { value: "growth", label: "Growth ($32,000/yr)", annual: 32000, monthly: 2667 },
  { value: "scale", label: "Scale ($65,000/yr)", annual: 65000, monthly: 5417 },
  { value: "enterprise", label: "Enterprise ($195,000/yr)", annual: 195000, monthly: 16250 },
  { value: "enterprise_plus", label: "Enterprise+ ($340,000/yr)", annual: 340000, monthly: 28333 },
];

export default function PartnerCommissionCalculator() {
  const { user } = useAuth();
  const [dealCount, setDealCount] = useState(3);
  const [avgDealSize, setAvgDealSize] = useState(32000);
  const [selectedTier, setSelectedTier] = useState("silver");

  const currentTier = partnerTiers.find((t) => t.id === selectedTier) || partnerTiers[0];

  const calculations = useMemo(() => {
    const totalDealValue = dealCount * avgDealSize;
    const commissionEarnings = totalDealValue * currentTier.commissionRate;
    const mdfEarnings = totalDealValue * currentTier.mdfRate;
    const totalEarnings = commissionEarnings + mdfEarnings;

    const monthlyCommission = commissionEarnings / 12;
    const monthlyMDF = mdfEarnings / 12;
    const monthlyTotal = totalEarnings / 12;

    return {
      totalDealValue,
      commissionEarnings,
      mdfEarnings,
      totalEarnings,
      monthlyCommission,
      monthlyMDF,
      monthlyTotal,
    };
  }, [dealCount, avgDealSize, currentTier]);

  const projectionData = useMemo(() => {
    const months = [];
    for (let i = 1; i <= 12; i++) {
      const clientsAtMonth = Math.min(dealCount, Math.ceil((dealCount / 12) * i));
      const revenueAtMonth = clientsAtMonth * avgDealSize * currentTier.commissionRate;
      months.push({
        month: `M${i}`,
        Commission: (revenueAtMonth / 12) * i,
        MDF: ((clientsAtMonth * avgDealSize * currentTier.mdfRate) / 12) * i,
      });
    }
    return months;
  }, [dealCount, avgDealSize, currentTier]);

  const tierComparisonData = partnerTiers.map((tier) => ({
    name: tier.name.replace(" Partner", ""),
    "Annual Commission": dealCount * avgDealSize * tier.commissionRate,
    "Annual MDF": dealCount * avgDealSize * tier.mdfRate,
  }));

  return (
    <div className="min-h-screen bg-background relative">
      {" "}
      <GradientBackground />{" "}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {" "}
        <div className="container flex h-14 items-center justify-between gap-4">
          {" "}
          <Link href="/" className="flex items-center gap-2">
            {" "}
            <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-md" />{" "}
            <span className="font-semibold">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-4">
            {" "}
            {user ? (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )}
            <ThemeToggle />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="container py-8 relative z-10">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="flex items-center gap-4 mb-8">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              asChild
              data-testid="button-back"
              aria-label="Go back"
            >
              <Link href="/partner-program">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
            <div>
              {" "}
              <Badge variant="outline" className="mb-2">
                {" "}
                <Calculator className="mr-1 h-3 w-3" /> Partner Earnings Calculator
              </Badge>{" "}
              <h1 className="text-2xl font-bold mb-2">Calculate Your Partner Earnings</h1>{" "}
              <p className="text-muted-foreground max-w-xl">See how much you can earn as a</p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid lg:grid-cols-3 gap-8">
            {" "}
            <div className="lg:col-span-1 space-y-6">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">Your Pipeline</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <Label>Number of Deals (Year 1)</Label>{" "}
                      <span className="font-semibold">{dealCount} clients</span>{" "}
                    </div>{" "}
                    <Slider
                      value={[dealCount]}
                      onValueChange={([value]) => setDealCount(value)}
                      min={1}
                      max={25}
                      step={1}
                      data-testid="slider-deals"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <Label>Average Deal Size</Label>{" "}
                      <span className="font-semibold">{formatCurrency(avgDealSize)}/yr</span>{" "}
                    </div>{" "}
                    <Slider
                      value={[avgDealSize]}
                      onValueChange={([value]) => setAvgDealSize(value)}
                      min={8000}
                      max={50000}
                      step={1000}
                      data-testid="slider-deal-size"
                    />{" "}
                    <div className="flex justify-between text-xs text-muted-foreground">
                      {" "}
                      <span>$8K</span> <span>$50K</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">Partner Tier</CardTitle>{" "}
                  <CardDescription>Select your target tier level</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  {partnerTiers.map((tier) => (
                    <div
                      key={tier.id}
                      className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer hover-elevate ${selectedTier === tier.id ? "border-primary bg-primary/5" : ""}`}
                      onClick={() => setSelectedTier(tier.id)}
                      data-testid={`tier-${tier.id}`}
                    >
                      {" "}
                      <div
                        className={`p-2 rounded-md ${selectedTier === tier.id ? "bg-primary/10 text-primary" : "bg-muted"}`}
                      >
                        {" "}
                        <tier.icon className="h-4 w-4" />{" "}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="flex items-center justify-between gap-2">
                          {" "}
                          <span className="font-medium">{tier.name}</span>{" "}
                          <Badge variant="outline">{tier.commissionRate * 100}%</Badge>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground">
                          {tier.minClients}+ clients required
                        </p>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-primary/5 border-primary/20">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <h4 className="font-semibold mb-3">Tier Benefits</h4>{" "}
                  <ul className="space-y-2">
                    {" "}
                    {currentTier.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        {" "}
                        <Gift className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />{" "}
                        <span>{benefit}</span>{" "}
                      </li>
                    ))}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="lg:col-span-2 space-y-6">
              {" "}
              <div className="grid md:grid-cols-3 gap-4">
                {" "}
                <Card className="border-primary/50">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Annual Commission
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-end gap-2">
                      {" "}
                      <span className="text-3xl font-bold text-primary">
                        {formatCurrency(calculations.commissionEarnings)}
                      </span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-1">
                      {" "}
                      {formatCurrency(calculations.monthlyCommission)}/month
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-green-500/50">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Annual MDF
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-end gap-2">
                      {" "}
                      <span className="text-3xl font-bold text-green-500">
                        {formatCurrency(calculations.mdfEarnings)}
                      </span>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-1"> Marketing fund</p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-orange-500/50">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total Earnings
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-end gap-2">
                      {" "}
                      <span className="text-3xl font-bold text-orange-500">
                        {formatCurrency(calculations.totalEarnings)}
                      </span>{" "}
                      <TrendingUp className="h-5 w-5 text-orange-500 mb-1" />{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-1">
                      {" "}
                      {formatCurrency(calculations.monthlyTotal)}/month
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Earnings Projection (12 Months)</CardTitle>{" "}
                  <CardDescription>Cumulative earnings as you close deals</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="h-[300px]">
                    {" "}
                    <ResponsiveContainer width="100%" height="100%">
                      {" "}
                      <LineChart data={projectionData}>
                        {" "}
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />{" "}
                        <XAxis dataKey="month" className="text-xs" />{" "}
                        <YAxis
                          tickFormatter={(value) => formatCurrency(value)}
                          className="text-xs"
                        />{" "}
                        <Tooltip
                          formatter={(value: number) => formatCurrency(value)}
                          contentStyle={{
                            backgroundColor: "hsl(var(--background))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                          }}
                        />{" "}
                        <Legend />{" "}
                        <Line
                          type="monotone"
                          dataKey="Commission"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={false}
                        />{" "}
                        <Line
                          type="monotone"
                          dataKey="MDF"
                          stroke="hsl(var(--chart-2))"
                          strokeWidth={2}
                          dot={false}
                        />{" "}
                      </LineChart>{" "}
                    </ResponsiveContainer>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Tier Comparison</CardTitle>{" "}
                  <CardDescription>See earnings at different partner tiers</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="h-[250px]">
                    {" "}
                    <ResponsiveContainer width="100%" height="100%">
                      {" "}
                      <BarChart data={tierComparisonData}>
                        {" "}
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />{" "}
                        <XAxis dataKey="name" className="text-xs" />{" "}
                        <YAxis
                          tickFormatter={(value) => formatCurrency(value)}
                          className="text-xs"
                        />{" "}
                        <Tooltip
                          formatter={(value: number) => formatCurrency(value)}
                          contentStyle={{
                            backgroundColor: "hsl(var(--background))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                          }}
                        />{" "}
                        <Legend />{" "}
                        <Bar
                          dataKey="Annual Commission"
                          fill="hsl(var(--primary))"
                          radius={[4, 4, 0, 0]}
                        />{" "}
                        <Bar
                          dataKey="Annual MDF"
                          fill="hsl(var(--chart-2))"
                          radius={[4, 4, 0, 0]}
                        />{" "}
                      </BarChart>{" "}
                    </ResponsiveContainer>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    {" "}
                    <div>
                      {" "}
                      <h3 className="text-xl font-semibold mb-2">Ready to start earning?</h3>{" "}
                      <p className="text-muted-foreground">
                        Apply to become a Halogate partner and unlock
                      </p>{" "}
                    </div>{" "}
                    <div className="flex gap-3 flex-wrap">
                      {" "}
                      <Button variant="outline" asChild data-testid="button-partner-program">
                        <Link href="/partner-program"> Learn More</Link>
                      </Button>{" "}
                      <Button asChild data-testid="button-apply">
                        <Link href="/partners/apply">
                          {" "}
                          Apply Now <ArrowRight className="ml-2 h-4 w-4" />{" "}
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
}
