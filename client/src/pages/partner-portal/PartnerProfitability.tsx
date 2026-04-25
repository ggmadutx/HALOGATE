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
  ArrowLeft,
  Sparkles,
  Shield,
  Percent,
} from "lucide-react";
import {
  PremiumCard,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
  PremiumCardContent,
} from "@/components/ui/premium/PremiumCard";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { formatCurrencyDollars as formatCurrency } from "@/lib/adminUtils";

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
    color: "text-slate-600 dark:text-muted-foreground",
    bgColor: "bg-slate-100 dark:bg-slate-800/50",
    discount: 20,
    bountyRate: 15,
    residualRate: 2,
    mdfRate: 0,
    clientsRequired: 0,
    arrRequired: 0,
  },
  {
    name: "Silver",
    color: "text-muted-foreground dark:text-foreground/80",
    bgColor: "bg-slate-200/50 dark:bg-slate-700/50",
    discount: 25,
    bountyRate: 20,
    residualRate: 3,
    mdfRate: 2,
    clientsRequired: 3,
    arrRequired: 162000,
  },
  {
    name: "Gold",
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    discount: 30,
    bountyRate: 25,
    residualRate: 4,
    mdfRate: 4,
    clientsRequired: 10,
    arrRequired: 540000,
  },
  {
    name: "Platinum",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    discount: 35,
    bountyRate: 30,
    residualRate: 5,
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
    <PremiumCard variant="glass">
      <PremiumCardHeader>
        <PremiumCardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" /> Earnings Calculator
        </PremiumCardTitle>
        <PremiumCardDescription>
          Model your recurring revenue based on growth metrics
        </PremiumCardDescription>
      </PremiumCardHeader>
      <PremiumCardContent className="space-y-8">
        <div className="p-6 rounded-2xl bg-muted/30 border border-border space-y-4 backdrop-blur-md">
          <label className="text-[10px] uppercase font-bold tracking-widest text-primary">
            Choose Your Economic Model
          </label>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="ghost"
              className={`h-11 px-6 font-bold uppercase text-[10px] tracking-widest border border-border ${earningsModel === "referral" ? "bg-primary text-foreground border-transparent" : "text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
              onClick={() => setEarningsModel("referral")}
              data-testid="button-model-referral"
            >
              Referral Partner
            </Button>
            <Button
              variant="ghost"
              className={`h-11 px-6 font-bold uppercase text-[10px] tracking-widest border border-border ${earningsModel === "reseller" ? "bg-primary text-foreground border-transparent" : "text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
              onClick={() => setEarningsModel("reseller")}
              data-testid="button-model-reseller"
            >
              Reseller Partner
            </Button>
          </div>
          <p className="text-xs text-muted-foreground font-medium">
            {earningsModel === "referral"
              ? "Refer clients to Halogate and earn residual commissions on their ongoing subscriptions."
              : "Purchase licenses at partner discount, resell at list price, keep the margin."}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
              Partner Tier
            </label>
            <div className="flex flex-wrap gap-2">
              {tierEconomics.map((t) => (
                <Button
                  key={t.name}
                  variant="ghost"
                  size="sm"
                  className={`px-3 font-bold uppercase text-[10px] tracking-tighter border border-border ${partnerTier === t.name ? "bg-[#FFD700] text-slate-900 border-transparent" : "text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
                  onClick={() => setPartnerTier(t.name)}
                  data-testid={`button-tier-${t.name.toLowerCase()}`}
                >
                  {t.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground flex justify-between">
              Active Clients <span className="text-foreground font-mono">{totalClients[0]}</span>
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
            <p className="text-[10px] text-muted-foreground uppercase tracking-tighter font-bold">
              Total instances in your portfolio
            </p>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground flex justify-between">
              Avg Deal Value{" "}
              <span className="text-foreground font-mono">
                {formatCurrency(avgDealValue[0])}/mo
              </span>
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
            <p className="text-[10px] text-muted-foreground uppercase tracking-tighter font-bold">
              Average monthly seat/node license
            </p>
          </div>
        </div>

        {earningsModel === "referral" ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-primary text-[10px] uppercase font-bold tracking-widest mb-2">
                  <TrendingUp className="h-4 w-4" /> Monthly Residuals
                </div>
                <div
                  className="text-2xl font-bold text-foreground font-mono"
                  data-testid="text-monthly-residual"
                >
                  {formatCurrency(monthlyResidualEarnings)}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1 tracking-tighter">
                  {tier.residualRate}% of net client spend
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#22c55e]/5 border border-[#22c55e]/20 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#22c55e] text-[10px] uppercase font-bold tracking-widest mb-2">
                  <DollarSign className="h-4 w-4" /> Annual Residuals
                </div>
                <div
                  className="text-2xl font-bold text-[#22c55e] font-mono"
                  data-testid="text-total-earnings"
                >
                  {formatCurrency(annualResidualEarnings)}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1 tracking-tighter">
                  Recurring commission pipeline
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#FFD700]/5 border border-[#FFD700]/10 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#FFD700] text-[10px] uppercase font-bold tracking-widest mb-2">
                  <Gift className="h-4 w-4" /> Bounty Genesis
                </div>
                <div
                  className="text-2xl font-bold text-foreground font-mono"
                  data-testid="text-bounty-per-client"
                >
                  {formatCurrency(bountyPerNewClient)}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1 tracking-tighter">
                  {tier.bountyRate}% one-time execution bonus
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="p-6 rounded-2xl bg-muted/30 border border-border backdrop-blur-sm">
                <div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase font-bold tracking-widest mb-2">
                  <DollarSign className="h-4 w-4" /> Portfolio Value
                </div>
                <div
                  className="text-2xl font-bold text-foreground font-mono"
                  data-testid="text-list-price"
                >
                  {formatCurrency(portfolioAnnualRevenue)}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1 tracking-tighter">
                  Annual subscription throughput
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-muted/30 border border-border backdrop-blur-sm">
                <div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase font-bold tracking-widest mb-2">
                  <Percent className="h-4 w-4" /> Margin Yield ({tier.discount}%)
                </div>
                <div
                  className="text-2xl font-bold text-foreground font-mono"
                  data-testid="text-partner-cost"
                >
                  {formatCurrency(portfolioAnnualRevenue * (tier.discount / 100))}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1 tracking-tighter">
                  Gross profit before MDF
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#22c55e]/5 border border-[#22c55e]/20 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#22c55e] text-[10px] uppercase font-bold tracking-widest mb-2">
                  <TrendingUp className="h-4 w-4" /> Monthly Profit
                </div>
                <div
                  className="text-2xl font-bold text-[#22c55e] font-mono"
                  data-testid="text-total-earnings"
                >
                  {formatCurrency(monthlyResellerMargin)}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1 tracking-tighter">
                  Net recurring monthly margin
                </div>
              </div>
            </div>
          </div>
        )}
      </PremiumCardContent>
    </PremiumCard>
  );
}

function TierProgression() {
  return (
    <PremiumCard variant="glass">
      <PremiumCardHeader>
        <PremiumCardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#FFD700]" /> Tier Progression Economics
        </PremiumCardTitle>
        <PremiumCardDescription>
          Commission rates and requirements at each operational volume
        </PremiumCardDescription>
      </PremiumCardHeader>
      <PremiumCardContent>
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="border-border">
                <TableHead className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                  Tier
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                  Reseller Discount
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                  Referral Bounty
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                  Residual Rate
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                  MDF Rate
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                  Requirements
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tierEconomics.map((tier) => (
                <TableRow
                  key={tier.name}
                  className="border-border hover:bg-muted/30"
                  data-testid={`row-tier-${tier.name.toLowerCase()}`}
                >
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`border-none ${tier.bgColor} font-bold text-[10px] uppercase tracking-tighter py-1.5`}
                    >
                      <Award className="h-3 w-3 mr-1" /> {tier.name}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-foreground font-bold">
                    {tier.discount}%
                  </TableCell>
                  <TableCell className="text-right font-mono text-foreground/80">
                    {tier.bountyRate}%
                  </TableCell>
                  <TableCell className="text-right font-mono text-foreground/80">
                    {tier.residualRate}%
                  </TableCell>
                  <TableCell className="text-right font-mono text-primary font-bold">
                    {tier.mdfRate > 0 ? `${tier.mdfRate}%` : "-"}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-[10px] font-bold uppercase tracking-tighter">
                    {tier.clientsRequired === 0
                      ? "NO MINIMUM"
                      : `${tier.clientsRequired}+ CLIENTS, ${formatCurrency(tier.arrRequired)} ARR`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            {[
              {
                l: "Discount",
                v: "Reseller partners purchase licenses at this discount off list price.",
                c: "border-primary/30 bg-primary/5 text-primary",
              },
              {
                l: "Bounty",
                v: "Referral partners earn this % of first-year total contract value.",
                c: "border-[#FFD700]/30 bg-[#FFD700]/5 text-[#FFD700]",
              },
            ].map((idx) => (
              <div key={idx.l} className={`p-4 rounded-xl border ${idx.c} backdrop-blur-sm`}>
                <div className="flex items-center gap-2 mb-1">
                  <Badge
                    variant="outline"
                    className="border-current text-[10px] uppercase tracking-widest font-bold bg-transparent"
                  >
                    {idx.l}
                  </Badge>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-tighter opacity-80 leading-relaxed">
                  {idx.v}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {[
              {
                l: "Residual",
                v: "Ongoing commission on all client renewals paid monthly.",
                c: "border-[#22c55e]/30 bg-[#22c55e]/5 text-[#22c55e]",
              },
              {
                l: "MDF",
                v: "Market Development Funds for co-branded compliance seminars.",
                c: "border-slate-400/30 bg-slate-400/5 text-muted-foreground",
              },
            ].map((idx) => (
              <div key={idx.l} className={`p-4 rounded-xl border ${idx.c} backdrop-blur-sm`}>
                <div className="flex items-center gap-2 mb-1">
                  <Badge
                    variant="outline"
                    className="border-current text-[10px] uppercase tracking-widest font-bold bg-transparent"
                  >
                    {idx.l}
                  </Badge>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-tighter opacity-80 leading-relaxed">
                  {idx.v}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Alert className="mt-8 bg-[#FFD700]/5 border-[#FFD700]/10 text-[#FFD700] rounded-2xl p-6">
          <div className="flex gap-4">
            <Shield className="h-6 w-6 shrink-0" />
            <div>
              <AlertTitle className="font-bold text-lg mb-1 uppercase tracking-widest">
                MAP POLICY ENFORCEMENT
              </AlertTitle>
              <AlertDescription className="text-muted-foreground text-xs font-medium">
                Minimum Advertised Price (MAP) must be maintained across all public collateral.
                Resellers retain Tier 1 support obligations for their book of business.
              </AlertDescription>
            </div>
          </div>
        </Alert>
      </PremiumCardContent>
    </PremiumCard>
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
      description: "Close your first client at $4,500/mo",
    },
    {
      month: 3,
      event: "Silver Tier Achieved",
      referralEarnings: "$270/mo residual",
      resellerEarnings: "$3,375/mo margin",
      tier: "Silver",
      description: "3 clients at $4,500/mo = $162K ARR",
    },
    {
      month: 6,
      event: "Sustainable Revenue",
      referralEarnings: "$540/mo residual",
      resellerEarnings: "$6,750/mo margin",
      tier: "Silver",
      description: "6 clients = $324K ARR",
    },
    {
      month: 9,
      event: "Gold Tier Threshold",
      referralEarnings: "$1,350/mo residual",
      resellerEarnings: "$13,500/mo margin",
      tier: "Gold",
      description: "10 clients = $540K ARR",
    },
    {
      month: 12,
      event: "Full-Time Potential",
      referralEarnings: "$1,890/mo residual",
      resellerEarnings: "$18,900/mo margin",
      tier: "Gold",
      description: "14 clients = $756K ARR",
    },
    {
      month: 18,
      event: "Platinum Partner",
      referralEarnings: "$3,600/mo residual",
      resellerEarnings: "$31,500/mo margin",
      tier: "Platinum",
      description: "20+ clients = $1.08M+ ARR",
    },
  ];

  const tierColors: Record<string, string> = {
    Registered: "bg-slate-500",
    Silver: "bg-slate-400",
    Gold: "bg-[#FFD700] text-slate-900",
    Platinum: "bg-primary text-foreground",
  };

  return (
    <PremiumCard variant="glass">
      <PremiumCardHeader>
        <PremiumCardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" /> 18-Month Path to Profitability
        </PremiumCardTitle>
        <PremiumCardDescription>
          Realistic timeline from first mandate to full portfolio scale
        </PremiumCardDescription>
      </PremiumCardHeader>
      <PremiumCardContent>
        <div className="space-y-4">
          {milestones.map((milestone, index) => (
            <div
              key={milestone.month}
              className="flex gap-6"
              data-testid={`milestone-month-${milestone.month}`}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-2xl ${tierColors[milestone.tier]} flex items-center justify-center font-bold text-xs ring-4 ring-white/5 shadow-xl`}
                >
                  {milestone.month < 10 ? `0${milestone.month}` : milestone.month}
                </div>
                {index < milestones.length - 1 && (
                  <div className="w-px h-full bg-gradient-to-b from-white/10 to-transparent my-2" />
                )}
              </div>
              <div className="flex-1 pb-10">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <h4 className="font-bold text-foreground text-lg tracking-tight">
                    {milestone.event}
                  </h4>
                  <Badge
                    variant="outline"
                    className="border-border text-muted-foreground text-[10px] uppercase tracking-widest font-bold"
                  >
                    MONTH {milestone.month}
                  </Badge>
                  <Badge
                    className={`${tierColors[milestone.tier]} text-[10px] uppercase tracking-widest font-bold border-none`}
                  >
                    {milestone.tier}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground font-medium">{milestone.description}</p>
                <div className="flex gap-6 mt-4 flex-wrap">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/30 border border-border text-[10px] uppercase font-bold tracking-widest">
                    <span className="text-[#FFD700]">Referral:</span>
                    <span className="text-foreground font-mono">{milestone.referralEarnings}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/30 border border-border text-[10px] uppercase font-bold tracking-widest">
                    <span className="text-[#22c55e]">Reseller:</span>
                    <span className="text-foreground font-mono">{milestone.resellerEarnings}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 p-6 rounded-2xl bg-muted/30 border border-border flex items-center gap-3">
          <TrendingUp className="h-5 w-5 text-[#FFD700]" />
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            Projections based on Atlas Professional node license ($4,500/mo net)
          </p>
        </div>
      </PremiumCardContent>
    </PremiumCard>
  );
}

function DealValueBreakdown() {
  const [viewTier, setViewTier] = useState("Gold");
  const selectedTier = tierEconomics.find((t) => t.name === viewTier) || tierEconomics[2];

  return (
    <PremiumCard variant="glass">
      <PremiumCardHeader>
        <PremiumCardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[#FFD700]" /> Deal Value Breakdown
        </PremiumCardTitle>
        <PremiumCardDescription>
          Your earnings per HALOGATE product at your current operational tier
        </PremiumCardDescription>
      </PremiumCardHeader>
      <PremiumCardContent className="space-y-8">
        <div className="flex flex-wrap gap-2 p-1 bg-muted/30 rounded-xl border border-border w-fit">
          {tierEconomics.map((tier) => (
            <Button
              key={tier.name}
              variant="ghost"
              size="sm"
              className={`px-4 font-bold uppercase text-[10px] tracking-widest ${viewTier === tier.name ? "bg-primary text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setViewTier(tier.name)}
              data-testid={`button-deal-tier-${tier.name.toLowerCase()}`}
            >
              {tier.name}
            </Button>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-foreground uppercase text-[10px] tracking-widest flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-primary/50 text-primary bg-primary/5 font-bold"
                >
                  REFERRAL MODEL
                </Badge>
              </h4>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                Bounty + Residual
              </p>
            </div>
            <div className="rounded-xl border border-border overflow-hidden bg-muted/30">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground font-bold uppercase text-[10px]">
                      Product
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px]">
                      Price/mo
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px]">
                      Bounty
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px]">
                      Residual
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {halogatePricing.map((product) => {
                    const bounty = product.monthly * (selectedTier.bountyRate / 100);
                    const monthlyResidual = product.monthly * (selectedTier.residualRate / 100);
                    return (
                      <TableRow
                        key={product.tier}
                        className="border-border hover:bg-muted/30"
                        data-testid={`row-referral-${product.tier.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <TableCell className="font-bold text-foreground">{product.tier}</TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">
                          {formatCurrency(product.monthly)}
                        </TableCell>
                        <TableCell className="text-right text-[#FFD700] font-bold font-mono">
                          {formatCurrency(bounty)}
                        </TableCell>
                        <TableCell className="text-right text-primary font-bold font-mono">
                          {formatCurrency(monthlyResidual)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-foreground uppercase text-[10px] tracking-widest flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-[#22c55e]/50 text-[#22c55e] bg-[#22c55e]/5 font-bold"
                >
                  RESELLER MODEL
                </Badge>
              </h4>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                Margin Profit
              </p>
            </div>
            <div className="rounded-xl border border-border overflow-hidden bg-muted/30">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground font-bold uppercase text-[10px]">
                      Product
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px]">
                      List Price
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px]">
                      Your Cost
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px]">
                      Margin/mo
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {halogatePricing.map((product) => {
                    const partnerCost = product.monthly * (1 - selectedTier.discount / 100);
                    const marginProfit = product.monthly * (selectedTier.discount / 100);
                    return (
                      <TableRow
                        key={product.tier}
                        className="border-border hover:bg-muted/30"
                        data-testid={`row-reseller-${product.tier.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <TableCell className="font-bold text-foreground">{product.tier}</TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">
                          {formatCurrency(product.monthly)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground font-mono">
                          {formatCurrency(partnerCost)}
                        </TableCell>
                        <TableCell className="text-right text-[#22c55e] font-bold font-mono">
                          {formatCurrency(marginProfit)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#FFD700]" />
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
              Strategic guidance: Reseller model typically yields 2.5x higher margins.
            </p>
          </div>
          <Button
            variant="ghost"
            className="text-primary hover:text-primary hover:bg-primary/10 font-bold uppercase text-[10px] tracking-widest"
            onClick={() => {
              toast({
                title: "Strategy Builder Initialized",
                description:
                  "Deep-dive modeling metrics for your specific region are being synchronized.",
              });
            }}
          >
            MODEL STRATEGY <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </PremiumCardContent>
    </PremiumCard>
  );
}

function QuickWins() {
  const wins = [
    {
      icon: Target,
      title: "Target the Global Professional Node",
      desc: "Highest node-level growth mandate across the African ecosystem.",
      impact: "High",
    },
    {
      icon: Users,
      title: "Portfolio Conversion",
      desc: "Transition existing client mandates from legacy GRC tools to Atlas.",
      impact: "High",
    },
    {
      icon: Zap,
      title: "ZK-Proof Integration",
      desc: "Upsell Zero-Knowledge compliance modules to financial sector mandates.",
      impact: "Med",
    },
    {
      icon: Star,
      title: "Referral Ecosystem",
      desc: "Each close inherently triggers 1.5x additional referral mandates.",
      impact: "High",
    },
    {
      icon: PiggyBank,
      title: "Tier Acceleration",
      desc: "Quarterly volume mandates accelerate transition to Platinum tier.",
      impact: "High",
    },
  ];

  return (
    <PremiumCard variant="glass">
      <PremiumCardHeader>
        <PremiumCardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-[#FFD700]" /> Profitability Accelerators
        </PremiumCardTitle>
        <PremiumCardDescription>
          Proven tactics to decrease your time-to-value for the HALOGATE ecosystem
        </PremiumCardDescription>
      </PremiumCardHeader>
      <PremiumCardContent>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wins.map((win, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-muted/30 border border-border space-y-4 hover:border-primary/30 transition-all group"
              data-testid={`card-quickwin-${index}`}
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-muted/30 border border-border text-primary">
                  <win.icon className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-foreground tracking-tight leading-tight">
                  {win.title}
                </h4>
              </div>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                {win.desc}
              </p>
              <Badge
                variant="outline"
                className={`border-none ${win.impact === "High" ? "bg-[#22c55e]/10 text-[#22c55e]" : "bg-primary/10 text-primary"} font-bold text-[10px] uppercase tracking-widest`}
              >
                {win.impact} Impact
              </Badge>
            </div>
          ))}
        </div>
      </PremiumCardContent>
    </PremiumCard>
  );
}

export default function PartnerProfitability() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return (
    <div className="flex-1 overflow-auto bg-background relative">
      <div className="absolute inset-0 atlas-mesh-gradient opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

      <div className="relative z-10 space-y-6 animate-premium-in">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-muted/30 p-6 rounded-2xl border border-border backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-[#FFD700]/10 ring-1 ring-[#FFD700]/20">
              <TrendingUp className="h-8 w-8 text-[#FFD700]" />
            </div>
            <div>
              <h1
                className="text-2xl font-bold text-foreground flex items-center gap-2"
                data-testid="text-page-title"
              >
                Path to Profitability <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              </h1>
              <p className="text-muted-foreground" data-testid="text-page-subtitle">
                Premium earnings modeling & tier progression analytics
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={() => setLocation("/partners/portal")}
            className="text-muted-foreground hover:text-foreground hover:bg-muted/30 gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> BACK TO COMMAND CENTER
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PremiumCard
            variant="glass"
            className="border-[#22c55e]/20 relative overflow-hidden group"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#22c55e]/10 blur-2xl group-hover:bg-[#22c55e]/20 transition-all duration-700" />
            <PremiumCardContent className="pt-6">
              <div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase tracking-widest font-bold mb-1">
                <DollarSign className="h-4 w-4 text-[#22c55e]" /> Year 1 Potential
              </div>
              <div className="text-3xl font-bold text-foreground tracking-tighter group-hover:scale-110 transition-transform origin-left duration-500">
                $130K+
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tighter mt-1 font-bold">
                8 CLIENTS @ GOLD (30% MARGIN)
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard variant="glass">
            <PremiumCardContent className="pt-6">
              <div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase tracking-widest font-bold mb-1">
                <Clock className="h-4 w-4 text-primary" /> Time to Silver
              </div>
              <div className="text-3xl font-bold text-foreground tracking-tighter">3 Clients</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tighter mt-1 font-bold">
                UNLOCK 25% DISCOUNT
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard variant="glass">
            <PremiumCardContent className="pt-6">
              <div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase tracking-widest font-bold mb-1">
                <BarChart3 className="h-4 w-4 text-[#FFD700]" /> Avg Deal Value
              </div>
              <div className="text-3xl font-bold text-foreground tracking-tighter">$4,500/mo</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tighter mt-1 font-bold">
                PROFESSIONAL TIER
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard variant="glass" className="border-primary/20">
            <PremiumCardContent className="pt-6">
              <div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase tracking-widest font-bold mb-1">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Break-Even
              </div>
              <div className="text-3xl font-bold text-foreground tracking-tighter">1 Client</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tighter mt-1 font-bold">
                PROFITABLE FROM DAY ONE
              </div>
            </PremiumCardContent>
          </PremiumCard>
        </div>

        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="bg-muted/30 border border-border p-1 h-14 rounded-xl">
            {[
              { v: "calculator", i: Calculator, l: "Calculator" },
              { v: "timeline", i: Calendar, l: "Timeline" },
              { v: "tiers", i: Award, l: "Tier Economics" },
              { v: "deals", i: BarChart3, l: "Deal Breakdown" },
              { v: "tactics", i: Zap, l: "Quick Wins" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.v}
                value={tab.v}
                className="data-[state=active]:bg-primary data-[state=active]:text-foreground text-muted-foreground h-full rounded-lg px-6 font-bold uppercase text-[10px] tracking-widest transition-all"
                data-testid={`tab-${tab.v}`}
              >
                <tab.i className="h-4 w-4 mr-2" /> {tab.l}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="calculator" className="mt-0 focus-visible:outline-none">
            <EarningsCalculator />
          </TabsContent>
          <TabsContent value="timeline" className="mt-0 focus-visible:outline-none">
            <TimeToProfit />
          </TabsContent>
          <TabsContent value="tiers" className="mt-0 focus-visible:outline-none">
            <TierProgression />
          </TabsContent>
          <TabsContent value="deals" className="mt-0 focus-visible:outline-none">
            <DealValueBreakdown />
          </TabsContent>
          <TabsContent value="tactics" className="mt-0 focus-visible:outline-none">
            <QuickWins />
          </TabsContent>
        </Tabs>

        <PremiumCard variant="glass" className="bg-primary/5 border-primary/10">
          <PremiumCardContent className="py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Ready to Start Earning?</h3>
                <p className="text-muted-foreground uppercase text-xs tracking-widest font-bold">
                  Apply now and close your first enterprise mandate.
                </p>
              </div>
              <div className="flex gap-4">
                <Button
                  variant="ghost"
                  className="text-foreground/80 hover:text-foreground hover:bg-muted/30 font-bold uppercase tracking-widest px-8"
                  asChild
                >
                  <a href="/partners/portal" data-testid="link-partner-program">
                    Documentation
                  </a>
                </Button>
                <Button
                  className="bg-primary hover:bg-primary/80 text-foreground border-none font-bold uppercase tracking-widest px-8 h-12 shadow-lg shadow-primary/20"
                  asChild
                  data-testid="button-apply-now"
                >
                  <a href="/partners/apply">
                    Apply Now <ArrowRight className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          </PremiumCardContent>
        </PremiumCard>
      </div>
    </div>
  );
}
