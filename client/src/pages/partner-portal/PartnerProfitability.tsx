import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DollarSign,
  TrendingUp,
  Target,
  Award,
  Calculator,
  ArrowRight,
  CheckCircle2,
  Clock,
  Users,
  Zap,
  BarChart3,
  PiggyBank,
  Calendar,
  Star,
  Gift,
  Percent,
} from "lucide-react";

interface TierEconomics {
  name: string;
  color: string;
  bgColor: string;
  discount: number;
  bountyRate: number;
  residualRate: number;
  mdfRate: number;
  clientsRequired: number;
  arrRequired: number;
}

const tierEconomics: TierEconomics[] = [
  {
    name: "Registered",
    color: "text-slate-600 dark:text-slate-400",
    bgColor: "bg-slate-100 dark:bg-slate-800/50",
    discount: 20,
    bountyRate: 5,
    residualRate: 1,
    mdfRate: 0,
    clientsRequired: 0,
    arrRequired: 0,
  },
  {
    name: "Silver",
    color: "text-slate-500 dark:text-slate-300",
    bgColor: "bg-slate-200/50 dark:bg-slate-700/50",
    discount: 25,
    bountyRate: 8,
    residualRate: 2,
    mdfRate: 2,
    clientsRequired: 3,
    arrRequired: 162000,
  },
  {
    name: "Gold",
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    discount: 30,
    bountyRate: 10,
    residualRate: 3,
    mdfRate: 4,
    clientsRequired: 10,
    arrRequired: 540000,
  },
  {
    name: "Platinum",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    discount: 35,
    bountyRate: 12,
    residualRate: 4,
    mdfRate: 6,
    clientsRequired: 25,
    arrRequired: 1350000,
  },
];

const halogatePricing = [
  { tier: "Essentials", monthly: 1667, annual: 20000 },
  { tier: "Professional", monthly: 4500, annual: 54000 },
  { tier: "Business", monthly: 9000, annual: 108000 },
  { tier: "Enterprise", monthly: 18000, annual: 216000 },
  { tier: "Protocol (Blockchain)", monthly: 6250, annual: 75000 },
  { tier: "Exchange (Blockchain)", monthly: 12500, annual: 150000 },
  { tier: "Global (Blockchain)", monthly: 25000, annual: 300000 },
];

const dealScenarios = [
  {
    name: "Small Business",
    halogateProduct: "Essentials",
    dealValue: 1667,
    clientProfile: "Startup / SMB, 1-50 employees",
    salesCycle: "2-4 weeks",
  },
  {
    name: "Mid-Market",
    halogateProduct: "Professional",
    dealValue: 4500,
    clientProfile: "Growth company, 50-500 employees",
    salesCycle: "4-8 weeks",
  },
  {
    name: "Enterprise",
    halogateProduct: "Business",
    dealValue: 9000,
    clientProfile: "Mid-enterprise, 500-2000 employees",
    salesCycle: "8-14 weeks",
  },
  {
    name: "Large Enterprise",
    halogateProduct: "Enterprise",
    dealValue: 18000,
    clientProfile: "Large enterprise / regulated industry, 2000+ employees",
    salesCycle: "12-20 weeks",
  },
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function EarningsCalculator() {
  const [totalClients, setTotalClients] = useState([8]);
  const [avgDealValue, setAvgDealValue] = useState([4500]);
  const [partnerTier, setPartnerTier] = useState("Gold");
  const [earningsModel, setEarningsModel] = useState<"referral" | "reseller">("referral");

  const tier = tierEconomics.find((t) => t.name === partnerTier) || tierEconomics[2];
  
  const clientAnnualSpend = avgDealValue[0] * 12;
  const portfolioAnnualRevenue = totalClients[0] * clientAnnualSpend;
  
  const annualResidualEarnings = portfolioAnnualRevenue * (tier.residualRate / 100);
  const monthlyResidualEarnings = annualResidualEarnings / 12;
  
  const annualResellerMargin = portfolioAnnualRevenue * (tier.discount / 100);
  const monthlyResellerMargin = annualResellerMargin / 12;
  
  const bountyPerNewClient = avgDealValue[0] * (tier.bountyRate / 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Earnings Calculator
        </CardTitle>
        <CardDescription>
          Model your recurring revenue based on your active client portfolio
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 rounded-lg bg-muted/50 space-y-3">
          <label className="text-sm font-medium">Choose Your Model</label>
          <div className="flex flex-wrap gap-3">
            <Button
              variant={earningsModel === "referral" ? "default" : "outline"}
              onClick={() => setEarningsModel("referral")}
              data-testid="button-model-referral"
            >
              Referral Partner
            </Button>
            <Button
              variant={earningsModel === "reseller" ? "default" : "outline"}
              onClick={() => setEarningsModel("reseller")}
              data-testid="button-model-reseller"
            >
              Reseller Partner
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {earningsModel === "referral" 
              ? "Refer clients to Halogate and earn residual commissions on their ongoing subscriptions."
              : "Purchase licenses at partner discount, resell at list price, keep the margin."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-3">
            <label className="text-sm font-medium">Partner Tier</label>
            <div className="flex flex-wrap gap-2">
              {tierEconomics.map((t) => (
                <Button
                  key={t.name}
                  variant={partnerTier === t.name ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPartnerTier(t.name)}
                  data-testid={`button-tier-${t.name.toLowerCase()}`}
                >
                  {t.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">
              Active Clients: <span className="text-foreground font-semibold">{totalClients[0]}</span>
            </label>
            <Slider
              value={totalClients}
              onValueChange={setTotalClients}
              min={1}
              max={30}
              step={1}
              className="w-full"
              data-testid="slider-client-count"
            />
            <p className="text-xs text-muted-foreground">
              Total clients in your portfolio
            </p>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">
              Avg Deal Value: <span className="text-foreground font-semibold">{formatCurrency(avgDealValue[0])}/mo</span>
            </label>
            <Slider
              value={avgDealValue}
              onValueChange={setAvgDealValue}
              min={1667}
              max={25000}
              step={100}
              className="w-full"
              data-testid="slider-deal-value"
            />
            <p className="text-xs text-muted-foreground">
              Average monthly subscription value
            </p>
          </div>
        </div>

        {earningsModel === "referral" ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-blue-500/10">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm mb-1">
                    <TrendingUp className="h-4 w-4" />
                    Monthly Residuals
                  </div>
                  <div className="text-2xl font-bold" data-testid="text-monthly-residual">
                    {formatCurrency(monthlyResidualEarnings)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {tier.residualRate}% of client spend
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-500/10 border-green-500/20">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm mb-1">
                    <DollarSign className="h-4 w-4" />
                    Annual Residuals
                  </div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-total-earnings">
                    {formatCurrency(annualResidualEarnings)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Recurring commission income
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-purple-500/10">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 text-sm mb-1">
                    <Gift className="h-4 w-4" />
                    Bounty per New Client
                  </div>
                  <div className="text-2xl font-bold" data-testid="text-bounty-per-client">
                    {formatCurrency(bountyPerNewClient)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {tier.bountyRate}% one-time bonus
                  </div>
                </CardContent>
              </Card>
            </div>
            <p className="text-xs text-muted-foreground">
              Residuals are paid monthly based on active client spend. Bounty is a one-time payment when you close a new client.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <DollarSign className="h-4 w-4" />
                    Portfolio Value
                  </div>
                  <div className="text-2xl font-bold" data-testid="text-list-price">
                    {formatCurrency(portfolioAnnualRevenue)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Annual subscription revenue
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <Percent className="h-4 w-4" />
                    Your Cost ({100 - tier.discount}%)
                  </div>
                  <div className="text-2xl font-bold" data-testid="text-partner-cost">
                    {formatCurrency(portfolioAnnualRevenue * (1 - tier.discount / 100))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    What you pay Halogate
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-500/10 border-green-500/20">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm mb-1">
                    <DollarSign className="h-4 w-4" />
                    Annual Margin
                  </div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-total-earnings">
                    {formatCurrency(annualResellerMargin)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatCurrency(monthlyResellerMargin)}/mo profit
                  </div>
                </CardContent>
              </Card>
            </div>
            <p className="text-xs text-muted-foreground">
              Reseller margin is the difference between list price and your discounted cost. You bill clients directly.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TierProgression() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5" />
          Tier Progression Economics
        </CardTitle>
        <CardDescription>
          Commission rates and requirements at each partner tier
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tier</TableHead>
                <TableHead className="text-right">Reseller Discount</TableHead>
                <TableHead className="text-right">Referral Bounty</TableHead>
                <TableHead className="text-right">Residual Rate</TableHead>
                <TableHead className="text-right">MDF Rate</TableHead>
                <TableHead className="text-right">Requirements</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tierEconomics.map((tier) => (
                <TableRow key={tier.name} data-testid={`row-tier-${tier.name.toLowerCase()}`}>
                  <TableCell>
                    <Badge className={tier.bgColor}>
                      <Award className="h-3 w-3 mr-1" />
                      {tier.name}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {tier.discount}%
                  </TableCell>
                  <TableCell className="text-right">
                    {tier.bountyRate}%
                  </TableCell>
                  <TableCell className="text-right">
                    {tier.residualRate}%
                  </TableCell>
                  <TableCell className="text-right">
                    {tier.mdfRate > 0 ? `${tier.mdfRate}%` : "-"}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">
                    {tier.clientsRequired === 0 
                      ? "No minimum" 
                      : `${tier.clientsRequired}+ clients, ${formatCurrency(tier.arrRequired)} ARR`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="mt-4 p-4 rounded-lg bg-muted/50 text-sm space-y-2">
          <div className="flex items-start gap-2">
            <Badge variant="outline" className="shrink-0">Discount</Badge>
            <span className="text-muted-foreground">Reseller partners buy at this discount off list price</span>
          </div>
          <div className="flex items-start gap-2">
            <Badge variant="outline" className="shrink-0">Bounty</Badge>
            <span className="text-muted-foreground">Referral partners earn this % of first month for each new client</span>
          </div>
          <div className="flex items-start gap-2">
            <Badge variant="outline" className="shrink-0">Residual</Badge>
            <span className="text-muted-foreground">Ongoing commission on client renewals (both models)</span>
          </div>
          <div className="flex items-start gap-2">
            <Badge variant="outline" className="shrink-0">MDF</Badge>
            <span className="text-muted-foreground">Market Development Funds for co-marketing activities</span>
          </div>
        </div>
        <div className="mt-4 p-4 rounded-lg border border-amber-500/30 bg-amber-500/5 text-sm space-y-2">
          <p className="font-medium text-amber-700 dark:text-amber-400">MAP Policy — Minimum Advertised Price</p>
          <p className="text-muted-foreground">
            Resellers must sell at or above Halogate list price. Your partner discount is your margin — it is not to be passed through as a discount to end clients. Pricing consistency protects the value of the platform for all partners.
          </p>
        </div>
        <div className="mt-4 p-4 rounded-lg border border-blue-500/30 bg-blue-500/5 text-sm space-y-2">
          <p className="font-medium text-blue-700 dark:text-blue-400">Support Responsibilities</p>
          <p className="text-muted-foreground">
            Resellers own Tier 1 client support — onboarding, training, and day-to-day questions. Halogate handles Tier 2+ technical escalations. Business and Enterprise clients receive a named Halogate account manager for strategic reviews; resellers remain the primary relationship contact.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function TimeToProfit() {
  const milestones = [
    {
      month: 1,
      event: "First Client Close",
      referralEarnings: "$45/mo residual + $225 bounty",
      resellerEarnings: "$900/mo margin",
      tier: "Registered",
      description: "Close your first client at $4,500/mo. Referral: 1% residual + 5% bounty. Reseller: 20% margin.",
    },
    {
      month: 3,
      event: "Silver Tier Achieved",
      referralEarnings: "$270/mo residual",
      resellerEarnings: "$3,375/mo margin",
      tier: "Silver",
      description: "3 clients at $4,500/mo = $162K ARR. Unlock 25% discount, 8% bounty, 2% residual.",
    },
    {
      month: 6,
      event: "Sustainable Revenue",
      referralEarnings: "$540/mo residual",
      resellerEarnings: "$6,750/mo margin",
      tier: "Silver",
      description: "6 clients = $324K ARR. Predictable monthly recurring income established.",
    },
    {
      month: 9,
      event: "Gold Tier Threshold",
      referralEarnings: "$1,350/mo residual",
      resellerEarnings: "$13,500/mo margin",
      tier: "Gold",
      description: "10 clients = $540K ARR. 30% discount, 10% bounty, 3% residual.",
    },
    {
      month: 12,
      event: "Full-Time Potential",
      referralEarnings: "$1,890/mo residual",
      resellerEarnings: "$18,900/mo margin",
      tier: "Gold",
      description: "14 clients = $756K ARR. Reseller income exceeds a senior executive salary.",
    },
    {
      month: 18,
      event: "Platinum Partner",
      referralEarnings: "$3,600/mo residual",
      resellerEarnings: "$31,500/mo margin",
      tier: "Platinum",
      description: "20+ clients = $1.08M+ ARR. 35% discount, 12% bounty, 4% residual.",
    },
  ];

  const tierColors: Record<string, string> = {
    Registered: "bg-slate-500",
    Silver: "bg-slate-400",
    Gold: "bg-yellow-500",
    Platinum: "bg-purple-500",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          18-Month Path to Profitability
        </CardTitle>
        <CardDescription>
          Realistic timeline from first client to sustainable revenue (based on avg $3K/mo deal size)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {milestones.map((milestone, index) => (
            <div
              key={milestone.month}
              className="flex gap-4"
              data-testid={`milestone-month-${milestone.month}`}
            >
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full ${tierColors[milestone.tier]} flex items-center justify-center text-white font-bold text-sm`}>
                  {milestone.month}
                </div>
                {index < milestones.length - 1 && (
                  <div className="w-0.5 h-full bg-border mt-2" />
                )}
              </div>
              <div className="flex-1 pb-6">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold">{milestone.event}</h4>
                  <Badge variant="outline" className="text-xs">
                    Month {milestone.month}
                  </Badge>
                  <Badge className={tierColors[milestone.tier] + " text-white text-xs"}>
                    {milestone.tier}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {milestone.description}
                </p>
                <div className="flex gap-4 mt-2 flex-wrap">
                  <div className="text-sm">
                    <span className="text-purple-600 dark:text-purple-400 font-medium">Referral: </span>
                    <span className="font-medium">
                      {milestone.referralEarnings}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-green-600 dark:text-green-400 font-medium">Reseller: </span>
                    <span className="font-medium">{milestone.resellerEarnings}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 p-4 rounded-lg bg-muted/50 text-sm">
          <p className="text-muted-foreground">
            Projections based on Professional tier ($4,500/mo) average deal size.
            Actual earnings vary by product mix and client retention rates. All contracts are annual — monthly figures reflect annual commitment divided by 12.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function DealValueBreakdown() {
  const [viewTier, setViewTier] = useState("Gold");
  const selectedTier = tierEconomics.find(t => t.name === viewTier) || tierEconomics[2];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Deal Value Breakdown
        </CardTitle>
        <CardDescription>
          Your earnings per Halogate product at each partner tier
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {tierEconomics.map((tier) => (
            <Button
              key={tier.name}
              variant={viewTier === tier.name ? "default" : "outline"}
              size="sm"
              onClick={() => setViewTier(tier.name)}
              data-testid={`button-deal-tier-${tier.name.toLowerCase()}`}
            >
              {tier.name}
            </Button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Badge variant="outline" className="bg-purple-500/10 text-purple-600 dark:text-purple-400">
                Referral Model
              </Badge>
              Bounty + Residual
            </h4>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Price/mo</TableHead>
                    <TableHead className="text-right">Bounty (one-time)</TableHead>
                    <TableHead className="text-right">Residual/mo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {halogatePricing.map((product) => {
                    const bounty = product.monthly * (selectedTier.bountyRate / 100);
                    const monthlyResidual = product.monthly * (selectedTier.residualRate / 100);
                    
                    return (
                      <TableRow key={product.tier} data-testid={`row-referral-${product.tier.toLowerCase().replace(/\s+/g, '-')}`}>
                        <TableCell className="font-medium">{product.tier}</TableCell>
                        <TableCell className="text-right">{formatCurrency(product.monthly)}</TableCell>
                        <TableCell className="text-right text-purple-600 dark:text-purple-400 font-medium">
                          {formatCurrency(bounty)}
                        </TableCell>
                        <TableCell className="text-right text-blue-600 dark:text-blue-400 font-medium">
                          {formatCurrency(monthlyResidual)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400">
                Reseller Model
              </Badge>
              Margin Profit
            </h4>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">List Price</TableHead>
                    <TableHead className="text-right">Your Cost ({100 - selectedTier.discount}%)</TableHead>
                    <TableHead className="text-right">Margin/mo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {halogatePricing.map((product) => {
                    const partnerCost = product.monthly * (1 - selectedTier.discount / 100);
                    const marginProfit = product.monthly * (selectedTier.discount / 100);
                    
                    return (
                      <TableRow key={product.tier} data-testid={`row-reseller-${product.tier.toLowerCase().replace(/\s+/g, '-')}`}>
                        <TableCell className="font-medium">{product.tier}</TableCell>
                        <TableCell className="text-right">{formatCurrency(product.monthly)}/mo</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatCurrency(partnerCost)}/mo
                        </TableCell>
                        <TableCell className="text-right text-green-600 dark:text-green-400 font-medium">
                          {formatCurrency(marginProfit)}/mo
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 text-sm">
          <p className="font-medium mb-2">Which model is right for you?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <span className="font-medium text-purple-600 dark:text-purple-400">Referral:</span>
              <span className="text-muted-foreground ml-2">Lower risk, no upfront cost. Halogate bills client directly.</span>
            </div>
            <div>
              <span className="font-medium text-green-600 dark:text-green-400">Reseller:</span>
              <span className="text-muted-foreground ml-2">Higher margins, you control billing. Requires upfront purchase.</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickWins() {
  const wins = [
    {
      icon: Target,
      title: "Focus on Professional Tier",
      description: "At $4,500/mo, Professional offers the best balance of deal size and close rate. One Gold deal = $1,350/mo margin + $450 bounty.",
      impact: "High",
    },
    {
      icon: Users,
      title: "Existing Client Upsells",
      description: "Current compliance consulting clients need privacy automation. Zero cold outreach, warm introductions only.",
      impact: "High",
    },
    {
      icon: Zap,
      title: "Bundle with Services",
      description: "Add Halogate to your existing compliance/consulting packages. 3-5x your per-client value.",
      impact: "Medium",
    },
    {
      icon: Clock,
      title: "Annual Contracts Only",
      description: "All Halogate subscriptions are annual. Clients commit upfront — you collect a full year of margin or residuals at close, not month by month.",
      impact: "Medium",
    },
    {
      icon: Star,
      title: "Referral Multiplier",
      description: "Each client generates 1-2 referrals on average. Your network effect compounds over time.",
      impact: "High",
    },
    {
      icon: PiggyBank,
      title: "Tier Up Quickly",
      description: "3 clients in first 90 days = Silver tier. 10 clients = Gold (30% discount). Front-load your pipeline to unlock better margins.",
      impact: "High",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Quick Wins for Faster Profitability
        </CardTitle>
        <CardDescription>
          Proven tactics to accelerate your path to profit
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wins.map((win, index) => (
            <div
              key={index}
              className="p-4 rounded-lg bg-muted/50 space-y-2"
              data-testid={`card-quickwin-${index}`}
            >
              <div className="flex items-center gap-2">
                <win.icon className="h-5 w-5 text-primary" />
                <h4 className="font-medium">{win.title}</h4>
              </div>
              <p className="text-sm text-muted-foreground">{win.description}</p>
              <Badge
                variant="outline"
                className={
                  win.impact === "High"
                    ? "bg-green-500/10 text-green-600 dark:text-green-400"
                    : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                }
              >
                {win.impact} Impact
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function PartnerProfitability() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <span>Partner Portal</span>
            <ArrowRight className="h-4 w-4" />
            <span>Path to Profitability</span>
          </div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
            Reseller Path to Profitability
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Understand exactly how much you can earn as a Halogate partner. 
            From your first client to six-figure annual revenue.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <DollarSign className="h-4 w-4" />
                Reseller Year 1 Potential
              </div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                $130K+
              </div>
              <div className="text-xs text-muted-foreground">
                8 clients at Gold (30% margin)
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Clock className="h-4 w-4" />
                Time to Silver
              </div>
              <div className="text-2xl font-bold">
                3 Clients
              </div>
              <div className="text-xs text-muted-foreground">
                Unlock 25% discount
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <TrendingUp className="h-4 w-4" />
                Avg Deal Value
              </div>
              <div className="text-2xl font-bold">
                $4,500/mo
              </div>
              <div className="text-xs text-muted-foreground">
                Professional tier
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <CheckCircle2 className="h-4 w-4" />
                Break-Even
              </div>
              <div className="text-2xl font-bold">
                1 Client
              </div>
              <div className="text-xs text-muted-foreground">
                Profitable from day one
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 gap-1">
            <TabsTrigger value="calculator" data-testid="tab-calculator">
              <Calculator className="h-4 w-4 mr-2" />
              Calculator
            </TabsTrigger>
            <TabsTrigger value="timeline" data-testid="tab-timeline">
              <Calendar className="h-4 w-4 mr-2" />
              Timeline
            </TabsTrigger>
            <TabsTrigger value="tiers" data-testid="tab-tiers">
              <Award className="h-4 w-4 mr-2" />
              Tier Economics
            </TabsTrigger>
            <TabsTrigger value="deals" data-testid="tab-deals">
              <BarChart3 className="h-4 w-4 mr-2" />
              Deal Breakdown
            </TabsTrigger>
            <TabsTrigger value="tactics" data-testid="tab-tactics">
              <Zap className="h-4 w-4 mr-2" />
              Quick Wins
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calculator">
            <EarningsCalculator />
          </TabsContent>

          <TabsContent value="timeline">
            <TimeToProfit />
          </TabsContent>

          <TabsContent value="tiers">
            <TierProgression />
          </TabsContent>

          <TabsContent value="deals">
            <DealValueBreakdown />
          </TabsContent>

          <TabsContent value="tactics">
            <QuickWins />
          </TabsContent>
        </Tabs>

        <Card className="mt-8 bg-gradient-to-r from-primary/10 to-primary/5">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold mb-1">Ready to Start Earning?</h3>
                <p className="text-muted-foreground">
                  Apply now and close your first client within 30 days.
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" asChild>
                  <a href="/partners/portal" data-testid="link-partner-program">
                    Learn More
                  </a>
                </Button>
                <Button asChild data-testid="button-apply-now">
                  <a href="/partners/apply">
                    Apply Now
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
