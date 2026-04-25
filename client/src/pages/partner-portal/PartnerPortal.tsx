import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PartnerCoachMode } from "@/components/partner/PartnerCoachMode";
import { WorkflowAdoptionReport } from "@/components/reports/WorkflowAdoptionReport";
import { PartnerBrandingSettings } from "@/components/partner/PartnerBrandingSettings";
import {
  PremiumCard,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
  PremiumCardContent,
} from "@/components/ui/premium/PremiumCard";
import { AiSynthesisPanel } from "@/components/ui/premium/AiSynthesisPanel";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";
import {
  PartnerArchetypeBanner,
  PartnerQuickActions,
  PartnerOnboardingPrompt,
  PartnerJourneyProgressWidget,
} from "@/components/partner/PartnerArchetypeSelector";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Building2,
  DollarSign,
  Users,
  Award,
  TrendingUp,
  TrendingDown,
  FileText,
  Download,
  GraduationCap,
  UserPlus,
  Clock,
  CheckCircle2,
  Wallet,
  ArrowUpRight,
  Crown,
  Target,
  AlertCircle,
  AlertTriangle,
  FlaskConical,
  Eye,
  Shield,
  BookOpen,
  PlayCircle,
  MessageSquare,
  Headphones,
  Zap,
  BarChart3,
  Video,
  Briefcase,
  Lock,
  ChevronRight,
  Star,
  Circle,
  Info,
  Settings,
  Sparkles,
  Palette,
  Activity,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import type {
  ResellerPartner,
  ResellerClientSubmission,
  PartnerCommission,
  MdfRequest,
  QbrSession,
  PartnerSpecialization,
  PartnerMdfBudget,
  PartnerDeal,
} from "@shared/schema";
import { commissionStatusColors, formatCurrencyCents as formatCurrency } from "@/lib/adminUtils";
import { TodayInbox } from "@/components/today/TodayInbox";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const tierColors: Record<string, string> = {
  registered: "bg-[#0A192F]/40 text-muted-foreground border-slate-700/50",
  silver:
    "bg-slate-400/10 text-foreground/80 border-slate-400/30 shadow-[0_0_15px_rgba(148,163,184,0.1)]",
  gold: "bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30 shadow-[0_0_20px_rgba(255,215,0,0.2)]",
  platinum: "bg-primary/10 text-primary border-primary/30 shadow-sm",
};

const statusColors: Record<string, string> = {
  submitted: "bg-slate-500/10 text-muted-foreground border-slate-500/20",
  under_review: "bg-primary/10 text-primary border-primary/30 shadow-sm",
  approved:
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.15)]",
  active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rejected: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  provisioning: "bg-primary/10 text-primary border-primary/30 animate-pulse",
};

const statusLabels: Record<string, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  approved: "Approved",
  provisioning: "Provisioning",
  active: "Active",
  rejected: "Rejected",
};

const tierThresholds: Record<string, { arr: number; clients: number; quartersRequired: number }> = {
  silver: { arr: 240000, clients: 4, quartersRequired: 1 },
  gold: { arr: 600000, clients: 10, quartersRequired: 2 },
  platinum: { arr: 1600000, clients: 20, quartersRequired: 3 },
};

const tierLabels: Record<string, string> = {
  registered: "Registered",
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
};

const dealStatusLabels: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  won: "Won",
  lost: "Lost",
  expired: "Expired",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

interface TierBenefits {
  name: string;
  key: PartnerTier;
  arrThreshold: number;
  clientThreshold: number;
  quartersRequired: number;
  bountyRate: number;
  residualRate: number;
  mdfRate: number;
  dealProtectionDays: number;
  benefits: string[];
}

const allTierBenefits: TierBenefits[] = [
  {
    name: "Registered",
    key: "registered",
    arrThreshold: 0,
    clientThreshold: 0,
    quartersRequired: 0,
    bountyRate: 15,
    residualRate: 2,
    mdfRate: 0,
    dealProtectionDays: 60,
    benefits: [
      "Partner Portal Access",
      "Basic Training Materials",
      "Lead Registration",
      "Standard Support",
    ],
  },
  {
    name: "Silver",
    key: "silver",
    arrThreshold: 240000,
    clientThreshold: 4,
    quartersRequired: 1,
    bountyRate: 20,
    residualRate: 3,
    mdfRate: 2,
    dealProtectionDays: 90,
    benefits: [
      "Priority Support Queue",
      "Partner Badge for Website",
      "MDF Eligibility (2% of ARR)",
      "Co-Marketing Resources",
      "Quarterly Performance Reviews",
    ],
  },
  {
    name: "Gold",
    key: "gold",
    arrThreshold: 600000,
    clientThreshold: 10,
    quartersRequired: 2,
    bountyRate: 25,
    residualRate: 4,
    mdfRate: 3,
    dealProtectionDays: 120,
    benefits: [
      "Named Account Manager",
      "Quarterly Business Reviews",
      "Early Access to Features",
      "MDF Eligibility (3% of ARR)",
      "Co-Marketing Opportunities",
      "Custom Onboarding Support",
    ],
  },
  {
    name: "Platinum",
    key: "platinum",
    arrThreshold: 1600000,
    clientThreshold: 20,
    quartersRequired: 3,
    bountyRate: 30,
    residualRate: 5,
    mdfRate: 5,
    dealProtectionDays: 180,
    benefits: [
      "White-Label Platform Options",
      "Product Roadmap Input",
      "Executive Sponsor Access",
      "Annual Partner Summit Invitation",
      "MDF Eligibility (5% of ARR)",
      "Custom Integration Support",
      "Dedicated Technical Resources",
    ],
  },
];

interface TierEnablementGate {
  tier: PartnerTier;
  trainingRequired: string[];
  certificationRequired: boolean;
  minimumScore?: number;
}

interface TierEnablementGateExtended {
  tier: PartnerTier;
  trainingRequired: string[];
  certificationsRequired: number;
  advancedTracksRequired: number;
  teamCertificationRequired: boolean;
  minimumScore?: number;
}

const tierEnablementGates: TierEnablementGateExtended[] = [
  {
    tier: "registered",
    trainingRequired: [],
    certificationsRequired: 0,
    advancedTracksRequired: 0,
    teamCertificationRequired: false,
  },
  {
    tier: "silver",
    trainingRequired: [
      "Platform Foundations",
      "Compliance Frameworks Primer",
      "Use Case Demo Scripts",
    ],
    certificationsRequired: 0,
    advancedTracksRequired: 0,
    teamCertificationRequired: false,
    minimumScore: 80,
  },
  {
    tier: "gold",
    trainingRequired: [
      "Platform Foundations",
      "Compliance Frameworks Primer",
      "Use Case Demo Scripts",
      "Objection Handling Guide",
      "Support & Escalation SOPs",
    ],
    certificationsRequired: 2,
    advancedTracksRequired: 0,
    teamCertificationRequired: false,
    minimumScore: 85,
  },
  {
    tier: "platinum",
    trainingRequired: [
      "Platform Foundations",
      "Compliance Frameworks Primer",
      "Use Case Demo Scripts",
      "Objection Handling Guide",
      "Support & Escalation SOPs",
    ],
    certificationsRequired: 2,
    advancedTracksRequired: 2,
    teamCertificationRequired: true,
    minimumScore: 90,
  },
];

type PartnerTier = "registered" | "silver" | "gold" | "platinum";

interface PartnerStats {
  totalRevenue: number;
  activeClients: number;
  certifiedMembers: number;
  totalSubmissions: number;
  pendingCommissions: number;
  approvedCommissions: number;
  paidCommissions: number;
}

function SkeletonCard() {
  return (
    <Card>
      {" "}
      <CardHeader className="pb-2">
        {" "}
        <Skeleton className="h-5 w-40" /> <Skeleton className="h-4 w-60 mt-2" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="space-y-4">
          {" "}
          <Skeleton className="h-20 w-full" /> <Skeleton className="h-16 w-full" />{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function ErrorDisplay({
  message,
  showApplyLink = false,
}: {
  message: string;
  showApplyLink?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      {" "}
      <AlertCircle className="h-12 w-12 text-destructive mb-4" />{" "}
      <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>{" "}
      <p className="text-muted-foreground mb-4">{message}</p>{" "}
      {showApplyLink && (
        <Button asChild data-testid="button-apply-partner">
          <Link href="/partners/apply">
            {" "}
            <UserPlus className="h-4 w-4 mr-2" /> Apply to Become a Partner
          </Link>
        </Button>
      )}
    </div>
  );
}

interface PartnerPerformanceData {
  tierProgressScore: number;
  activeClientsScore: number;
  commissionHealthScore: number;
  trainingCompletionScore: number;
  totalScore: number;
  trend: number;
}

function calculatePerformanceScore(
  partner: ResellerPartner | undefined,
  stats: PartnerStats | undefined,
  commissions: PartnerCommission[],
): PartnerPerformanceData {
  if (!partner) {
    return {
      tierProgressScore: 0,
      activeClientsScore: 0,
      commissionHealthScore: 0,
      trainingCompletionScore: 0,
      totalScore: 0,
      trend: 0,
    };
  }

  const currentTier = (partner.tier || "registered") as PartnerTier;
  const arr = partner.totalRevenue || 0;
  const clients = stats?.activeClients || 0;

  let tierProgressScore = 25;
  let nextTierKey: string | null = null;
  if (currentTier === "registered") nextTierKey = "silver";
  else if (currentTier === "silver") nextTierKey = "gold";
  else if (currentTier === "gold") nextTierKey = "platinum";

  if (nextTierKey) {
    const threshold = tierThresholds[nextTierKey];
    const arrProgress = Math.min(100, (arr / threshold.arr) * 100);
    const clientProgress = Math.min(100, (clients / threshold.clients) * 100);
    const avgProgress = (arrProgress + clientProgress) / 2;
    tierProgressScore = Math.round((avgProgress / 100) * 25);
  }

  let activeClientsScore = 0;
  const tierClientThreshold =
    currentTier === "registered"
      ? 4
      : currentTier === "silver"
        ? 10
        : currentTier === "gold"
          ? 20
          : 20;
  const clientRatio = Math.min(1, clients / tierClientThreshold);
  activeClientsScore = Math.round(clientRatio * 25);

  let commissionHealthScore = 25;
  const pendingAmount = stats?.pendingCommissions || 0;
  const paidAmount = stats?.paidCommissions || 0;
  const totalCommissionValue = pendingAmount + paidAmount;
  if (totalCommissionValue > 0) {
    const paidRatio = paidAmount / totalCommissionValue;
    commissionHealthScore = Math.round(paidRatio * 25);
  } else if (commissions.length === 0) {
    commissionHealthScore = 12;
  }

  const certifiedMembers = stats?.certifiedMembers || partner.certifiedMembers || 0;
  const trainingCompletionScore = Math.min(25, Math.round((certifiedMembers / 2) * 25));

  const totalScore =
    tierProgressScore + activeClientsScore + commissionHealthScore + trainingCompletionScore;

  let trend = 0;
  const hasGoodProgress = tierProgressScore >= 12;
  const hasGoodClients = activeClientsScore >= 12;
  const hasGoodCommissions = commissionHealthScore >= 12;
  const positiveFactors = [hasGoodProgress, hasGoodClients, hasGoodCommissions].filter(
    Boolean,
  ).length;
  trend = positiveFactors * 3 - 3;

  return {
    tierProgressScore,
    activeClientsScore,
    commissionHealthScore,
    trainingCompletionScore,
    totalScore,
    trend,
  };
}

function PartnerPerformanceArc({
  score,
  trend,
  isLoading,
  breakdown,
}: {
  score: number;
  trend: number;
  isLoading: boolean;
  breakdown: {
    tierProgressScore: number;
    activeClientsScore: number;
    commissionHealthScore: number;
    trainingCompletionScore: number;
  };
}) {
  const size = 160;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const getScoreColor = () => {
    if (score >= 80)
      return {
        stroke: "hsl(142 70% 45%)",
        shadow: "hsl(142 70% 45% / 0.4)",
        text: "text-emerald-500",
        label: "Excellent",
      };
    if (score >= 60)
      return {
        stroke: "hsl(38 92% 50%)",
        shadow: "hsl(38 92% 50% / 0.4)",
        text: "text-amber-500",
        label: "Good",
      };
    if (score >= 40)
      return {
        stroke: "hsl(25 95% 53%)",
        shadow: "hsl(25 95% 53% / 0.4)",
        text: "text-orange-500",
        label: "Building",
      };
    return {
      stroke: "hsl(0 84% 60%)",
      shadow: "hsl(0 84% 60% / 0.4)",
      text: "text-red-500",
      label: "Getting Started",
    };
  };

  const scoreStyle = getScoreColor();

  if (isLoading) {
    return (
      <Card data-testid="card-partner-performance-arc">
        {" "}
        <CardContent className="py-6">
          {" "}
          <div className="flex flex-col md:flex-row items-center gap-6">
            {" "}
            <Skeleton className="rounded-full" style={{ width: size, height: size }} />{" "}
            <div className="flex-1 space-y-4 w-full">
              {" "}
              <Skeleton className="h-6 w-48" />{" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <Skeleton className="h-16 w-full" /> <Skeleton className="h-16 w-full" />{" "}
                <Skeleton className="h-16 w-full" /> <Skeleton className="h-16 w-full" />{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const breakdownItems = [
    { label: "Tier Progress", score: breakdown.tierProgressScore, max: 25, icon: Award },
    { label: "Active Clients", score: breakdown.activeClientsScore, max: 25, icon: Users },
    {
      label: "Commission Health",
      score: breakdown.commissionHealthScore,
      max: 25,
      icon: DollarSign,
    },
    { label: "Training", score: breakdown.trainingCompletionScore, max: 25, icon: GraduationCap },
  ];

  return (
    <Card data-testid="card-partner-performance-arc">
      {" "}
      <CardContent className="py-6">
        {" "}
        <div className="flex flex-col md:flex-row items-center gap-8">
          {" "}
          <div
            className="relative flex flex-col items-center"
            style={{ width: size, height: size }}
          >
            {" "}
            <svg className="transform -rotate-90" width={size} height={size}>
              {" "}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="hsl(var(--muted) / 0.3)"
                strokeWidth={strokeWidth}
                fill="none"
              />{" "}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={scoreStyle.stroke}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-1000 ease-out"
                style={{
                  filter: `drop-shadow(0 0 8px ${scoreStyle.shadow})`,
                }}
              />{" "}
            </svg>{" "}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {" "}
              <span
                className={`text-3xl font-bold ${scoreStyle.text}`}
                data-testid="text-performance-score"
              >
                {" "}
                {score}%
              </span>{" "}
              <span className="text-xs text-muted-foreground mt-1">{scoreStyle.label}</span>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex-1 w-full">
            {" "}
            <div className="flex items-center justify-between mb-4">
              {" "}
              <div>
                {" "}
                <h3 className="font-semibold text-lg">Partner Performance Score</h3>{" "}
                <p className="text-sm text-muted-foreground">Overall partnership health</p>{" "}
              </div>{" "}
              <div className="flex items-center gap-1.5" data-testid="text-performance-trend">
                {" "}
                {trend >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span
                  className={`text-sm font-medium ${trend >= 0 ? "text-emerald-500" : "text-red-500"}`}
                >
                  {" "}
                  {trend >= 0 ? "+" : ""}
                  {trend}%
                </span>{" "}
                <span className="text-xs text-muted-foreground">vs last month</span>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-3">
              {" "}
              {breakdownItems.map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-lg border bg-card/50"
                  data-testid={`breakdown-${item.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    <item.icon className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-xs text-muted-foreground">{item.label}</span>{" "}
                  </div>{" "}
                  <div className="flex items-baseline gap-1">
                    {" "}
                    <span className="text-lg font-bold">{item.score}</span>{" "}
                    <span className="text-xs text-muted-foreground">/ {item.max}</span>{" "}
                  </div>{" "}
                  <Progress value={(item.score / item.max) * 100} className="h-1.5 mt-2" />{" "}
                </div>
              ))}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function CommissionBreakdownCard({
  partner,
  commissions,
  stats,
}: {
  partner: ResellerPartner | undefined;
  commissions: PartnerCommission[];
  stats: PartnerStats | undefined;
}) {
  const currentTier = (partner?.tier || "registered") as PartnerTier;
  const tierBenefits = allTierBenefits.find((t) => t.key === currentTier);

  const totalEarnings = commissions.reduce((sum, c) => sum + (c.commissionAmount || 0), 0);
  const bountyCommissions = commissions.filter((c) => c.commissionType === "bounty");
  const residualCommissions = commissions.filter((c) => c.commissionType === "residual");
  const totalBounty = bountyCommissions.reduce((sum, c) => sum + (c.commissionAmount || 0), 0);
  const totalResidual = residualCommissions.reduce((sum, c) => sum + (c.commissionAmount || 0), 0);

  return (
    <Card data-testid="card-commission-breakdown">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Commission Breakdown</CardTitle>{" "}
        <CardDescription>
          {" "}
          Based on {currentTier.charAt(0).toUpperCase() + currentTier.slice(1)} tier rates
        </CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {" "}
          <div className="p-4 rounded-lg border bg-green-500/5 border-green-500/30">
            {" "}
            <div className="flex items-center justify-between mb-3">
              {" "}
              <h4 className="font-semibold">Bounty Commissions</h4>{" "}
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                {tierBenefits?.bountyRate}%
              </span>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <div className="flex justify-between text-sm">
                {" "}
                <span className="text-muted-foreground">Total Deals</span>{" "}
                <span className="font-medium">{bountyCommissions.length}</span>{" "}
              </div>{" "}
              <div className="flex justify-between text-sm">
                {" "}
                <span className="text-muted-foreground">Total Earned</span>{" "}
                <span className="font-bold text-green-600 dark:text-green-400">
                  {" "}
                  {formatCurrency(totalBounty)}
                </span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="p-4 rounded-lg border bg-blue-500/5 border-blue-500/30">
            {" "}
            <div className="flex items-center justify-between mb-3">
              {" "}
              <h4 className="font-semibold">Residual Commissions</h4>{" "}
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                {tierBenefits?.residualRate}%
              </span>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <div className="flex justify-between text-sm">
                {" "}
                <span className="text-muted-foreground">Active Renewals</span>{" "}
                <span className="font-medium">{residualCommissions.length}</span>{" "}
              </div>{" "}
              <div className="flex justify-between text-sm">
                {" "}
                <span className="text-muted-foreground">Total Earned</span>{" "}
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {" "}
                  {formatCurrency(totalResidual)}
                </span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="p-4 rounded-lg bg-muted/50">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">Lifetime Earnings</p>{" "}
              <p className="text-2xl font-bold" data-testid="text-lifetime-earnings">
                {" "}
                {formatCurrency(totalEarnings)}
              </p>{" "}
            </div>{" "}
            <div className="text-right">
              {" "}
              <p className="text-sm text-muted-foreground">Active Clients</p>{" "}
              <p className="text-2xl font-bold" data-testid="text-active-client-count">
                {" "}
                {stats?.activeClients || 0}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {commissions.length > 0 && (
          <>
            {" "}
            <Separator />{" "}
            <div className="space-y-3">
              {" "}
              <h4 className="text-sm font-medium">Commission History</h4>{" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Client</TableHead> <TableHead>Type</TableHead>{" "}
                    <TableHead>Base Value</TableHead> <TableHead>Rate</TableHead>{" "}
                    <TableHead>Commission</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Date</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {commissions.map((commission) => {
                    const rate =
                      commission.commissionType === "bounty"
                        ? tierBenefits?.bountyRate
                        : tierBenefits?.residualRate;
                    const baseValue =
                      rate && commission.commissionAmount
                        ? Math.round((commission.commissionAmount / rate) * 100)
                        : 0;

                    return (
                      <TableRow
                        key={commission.id}
                        data-testid={`row-commission-detail-${commission.id}`}
                      >
                        {" "}
                        <TableCell className="font-medium">{commission.clientName}</TableCell>{" "}
                        <TableCell className="capitalize text-sm text-muted-foreground">
                          {" "}
                          {commission.commissionType}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {formatCurrency(baseValue)}
                        </TableCell>{" "}
                        <TableCell className="font-medium">{rate}%</TableCell>{" "}
                        <TableCell className="font-bold">
                          {" "}
                          {formatCurrency(commission.commissionAmount || 0)}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge className={commissionStatusColors[commission.status || "pending"]}>
                            {" "}
                            {(commission.status || "pending").charAt(0).toUpperCase() +
                              (commission.status || "pending").slice(1)}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground text-sm">
                          {" "}
                          {commission.createdAt
                            ? format(new Date(commission.createdAt), "MMM d, yyyy")
                            : "-"}
                        </TableCell>{" "}
                      </TableRow>
                    );
                  })}
                </TableBody>{" "}
              </Table>{" "}
            </div>{" "}
          </>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function MDFManagementCard({ partner }: { partner: ResellerPartner | undefined }) {
  const [, navigate] = useLocation();
  const currentTier = (partner?.tier || "registered") as PartnerTier;
  const tierBenefits = allTierBenefits.find((t) => t.key === currentTier);
  const hasMdfAccess = (tierBenefits?.mdfRate || 0) > 0;

  const {
    data: mdfRequests = [],
    isLoading: mdfRequestsLoading,
    isError: isErrorMdfRequests,
  } = useQuery<MdfRequest[]>({
    queryKey: ["/api/partner/mdf-requests", partner?.id],
    enabled: !!partner?.id,
  });

  const currentYear = new Date().getFullYear();
  const {
    data: mdfBudgetData,
    isLoading: mdfBudgetLoading,
    isError: isErrorMdfBudget,
  } = useQuery<PartnerMdfBudget>({
    queryKey: ["/api/partner/mdf-budget", partner?.id, currentYear],
    enabled: !!partner?.id,
  });

  const isLoading = mdfRequestsLoading || mdfBudgetLoading;
  const mdfBudget = mdfBudgetData?.totalBudget || 0;
  const mdfUsed = mdfRequests
    .filter((r) => r.status === "approved" || r.status === "completed")
    .reduce((sum, r) => sum + (r.requestedAmount || 0), 0);
  const mdfRemaining = mdfBudget - mdfUsed;

  if (!hasMdfAccess) {
    return (
      <Card data-testid="card-mdf-management-locked">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Marketing Development Funds</CardTitle>{" "}
          <CardDescription>Access co-marketing funds</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="text-center py-8">
            {" "}
            <p className="text-muted-foreground mb-2">
              MDF access requires Gold tier or higher
            </p>{" "}
            <Badge variant="outline">Upgrade to unlock</Badge>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card data-testid="card-mdf-management-loading">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Marketing Development Funds</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {" "}
            <Skeleton className="h-20 w-full" /> <Skeleton className="h-20 w-full" />{" "}
            <Skeleton className="h-20 w-full" />{" "}
          </div>{" "}
          <Skeleton className="h-2 w-full" /> <Skeleton className="h-40 w-full" />{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const formatRequestType = (type: string) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <Card data-testid="card-mdf-management">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Marketing Development Funds</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            {" "}
            <p className="text-sm text-muted-foreground">Annual Budget</p>{" "}
            <p className="text-2xl font-bold" data-testid="text-mdf-budget">
              {" "}
              {formatCurrency(mdfBudget)}
            </p>{" "}
          </div>{" "}
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
            {" "}
            <p className="text-sm text-muted-foreground">Used</p>{" "}
            <p
              className="text-2xl font-bold text-blue-600 dark:text-blue-400"
              data-testid="text-mdf-used"
            >
              {" "}
              {formatCurrency(mdfUsed)}
            </p>{" "}
          </div>{" "}
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
            {" "}
            <p className="text-sm text-muted-foreground">Available</p>{" "}
            <p
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="text-mdf-remaining"
            >
              {" "}
              {formatCurrency(mdfRemaining)}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <Progress value={mdfBudget > 0 ? (mdfUsed / mdfBudget) * 100 : 0} className="h-2" />{" "}
        <div className="space-y-3">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <h4 className="font-medium">Recent MDF Requests</h4>{" "}
            <Button
              size="sm"
              data-testid="button-new-mdf-request"
              onClick={() => navigate("/partners/mdf")}
            >
              {" "}
              <DollarSign className="h-4 w-4 mr-2" /> New Request
            </Button>{" "}
          </div>{" "}
          {mdfRequests.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              {" "}
              <p className="text-sm">No MDF requests yet</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Activity</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Amount</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Date</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {mdfRequests.map((request) => (
                  <TableRow key={request.id} data-testid={`row-mdf-${request.id}`}>
                    {" "}
                    <TableCell className="font-medium">{request.eventName}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline">{formatRequestType(request.requestType)}</Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>{formatCurrency(request.requestedAmount)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      {request.status === "approved" && (
                        <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">
                          Approved
                        </Badge>
                      )}
                      {request.status === "pending" && (
                        <Badge className="bg-amber-500/20 text-amber-600 dark:text-amber-400">
                          Pending
                        </Badge>
                      )}
                      {request.status === "completed" && (
                        <Badge className="bg-blue-500/20 text-blue-600 dark:text-blue-400">
                          Completed
                        </Badge>
                      )}
                      {request.status === "rejected" && (
                        <Badge className="bg-destructive/20 text-destructive">Rejected</Badge>
                      )}
                      {request.status === "cancelled" && <Badge variant="outline">Cancelled</Badge>}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground text-sm">
                      {" "}
                      {request.submittedAt
                        ? format(new Date(request.submittedAt), "MMM d, yyyy")
                        : "-"}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function QBRSchedulingCard({ partner }: { partner: ResellerPartner | undefined }) {
  const [selectedQBR, setSelectedQBR] = useState<QbrSession | null>(null);
  const [isQBRDetailOpen, setIsQBRDetailOpen] = useState(false);
  const {
    data: qbrSessions = [],
    isLoading,
    isError: isErrorQbr,
  } = useQuery<QbrSession[]>({
    queryKey: ["/api/partner/qbr-sessions", partner?.id],
    enabled: !!partner?.id,
  });

  const upcomingSessions = qbrSessions.filter(
    (s) => s.status === "scheduled" || s.status === "confirmed",
  );
  const pastSessions = qbrSessions.filter((s) => s.status === "completed");
  const upcomingQbr = upcomingSessions.length > 0 ? upcomingSessions[0] : null;

  const formatTimeFromDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    });
  };

  if (isLoading) {
    return (
      <Card data-testid="card-qbr-scheduling-loading">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Quarterly Business Review</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <Skeleton className="h-40 w-full" /> <Skeleton className="h-20 w-full" />{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card data-testid="card-qbr-scheduling">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Quarterly Business Review</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        {upcomingQbr ? (
          <div className="p-4 rounded-lg border border-primary/30 bg-primary/5">
            {" "}
            <div className="flex items-center justify-between mb-3">
              {" "}
              <Badge className="bg-primary/20 text-primary">Upcoming QBR</Badge>{" "}
              <Button
                size="sm"
                variant="outline"
                data-testid="button-reschedule-qbr"
                onClick={() =>
                  window.open("mailto:partners@halogate.io?subject=Reschedule%20QBR", "_blank")
                }
              >
                {" "}
                <Clock className="h-4 w-4 mr-2" /> Reschedule
              </Button>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Date & Time</p>{" "}
                <p className="font-semibold" data-testid="text-qbr-date">
                  {" "}
                  {format(new Date(upcomingQbr.scheduledDate), "MMMM d, yyyy")} at{" "}
                  {formatTimeFromDate(upcomingQbr.scheduledDate)}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Partner Success Manager</p>{" "}
                <p className="font-semibold" data-testid="text-qbr-manager">
                  {upcomingQbr.assignedManager}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            {upcomingQbr.agenda && upcomingQbr.agenda.length > 0 && (
              <div className="mt-4">
                {" "}
                <p className="text-sm text-muted-foreground mb-2">Agenda Topics</p>{" "}
                <div className="flex flex-wrap gap-2">
                  {" "}
                  {upcomingQbr.agenda.map((item, i) => (
                    <Badge key={i} variant="outline">
                      {item}
                    </Badge>
                  ))}
                </div>{" "}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-lg border border-muted bg-muted/30 text-center">
            {" "}
            <p className="text-muted-foreground text-sm">No upcoming QBR scheduled</p>{" "}
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              data-testid="button-schedule-qbr"
              onClick={() =>
                window.open(
                  "mailto:partners@halogate.io?subject=Schedule%20Quarterly%20Business%20Review",
                  "_blank",
                )
              }
            >
              {" "}
              <Clock className="h-4 w-4 mr-2" /> Schedule QBR
            </Button>{" "}
          </div>
        )}
        <Separator />{" "}
        <div className="space-y-3">
          {" "}
          <h4 className="font-medium">Previous QBRs</h4>{" "}
          {pastSessions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No previous QBRs</p>
          ) : (
            pastSessions.map((qbr) => (
              <div
                key={qbr.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                data-testid={`row-past-qbr-${qbr.id}`}
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium text-sm">
                    {format(new Date(qbr.scheduledDate), "MMMM d, yyyy")}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">
                    {" "}
                    Q{qbr.quarter} {qbr.year} - {qbr.notes || "Completed"}
                  </p>{" "}
                </div>{" "}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelectedQBR(qbr);
                    setIsQBRDetailOpen(true);
                  }}
                >
                  {" "}
                  <Eye className="h-4 w-4" />{" "}
                </Button>{" "}
              </div>
            ))
          )}
        </div>{" "}
      </CardContent>{" "}
      <Dialog open={isQBRDetailOpen} onOpenChange={setIsQBRDetailOpen}>
        {" "}
        <DialogContent className="sm:max-w-[450px]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              QBR Q{selectedQBR?.quarter} {selectedQBR?.year}
            </DialogTitle>{" "}
            <DialogDescription>Quarterly Business Review details</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedQBR && (
            <div className="space-y-3">
              {" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Date</span>{" "}
                  <p className="font-medium">
                    {format(new Date(selectedQBR.scheduledDate), "MMMM d, yyyy")}
                  </p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Status</span>{" "}
                  <Badge variant="secondary" className="capitalize">
                    {selectedQBR.status}
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
              {selectedQBR.notes && (
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Notes</span>{" "}
                  <p className="text-sm p-3 rounded-md bg-muted/50">{selectedQBR.notes}</p>{" "}
                </div>
              )}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </Card>
  );
}

function SpecializationBadgesCard({ partner }: { partner: ResellerPartner | undefined }) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const {
    data: earnedSpecializations = [],
    isLoading,
    isError: isErrorSpecializations,
  } = useQuery<PartnerSpecialization[]>({
    queryKey: ["/api/partner/specializations", partner?.id],
    enabled: !!partner?.id,
  });

  const earnedSpecTypes = new Set(
    earnedSpecializations.filter((s) => s.status === "earned").map((s) => s.specializationType),
  );

  const availableSpecializations = [
    {
      id: "hipaa",
      name: "HIPAA Certified",
      description: "Healthcare data privacy compliance expertise",
      icon: Shield,
      color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
      requirements: [
        "Complete HIPAA training module",
        "Pass certification exam",
        "Submit 2 HIPAA client case studies",
      ],
      earned: earnedSpecTypes.has("hipaa"),
    },
    {
      id: "soc2",
      name: "SOC 2 Specialist",
      description: "Security and compliance audit readiness",
      icon: CheckCircle2,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
      requirements: [
        "Complete SOC 2 training module",
        "Pass certification exam",
        "Demonstrate audit prep experience",
      ],
      earned: earnedSpecTypes.has("soc2"),
    },
    {
      id: "blockchain",
      name: "Blockchain Expert",
      description: "Blockchain and crypto compliance specialization",
      icon: Award,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
      requirements: [
        "Complete blockchain compliance training",
        "Submit MiCA/VASP case study",
        "Pass crypto compliance exam",
      ],
      earned: earnedSpecTypes.has("blockchain"),
    },
    {
      id: "gdpr",
      name: "GDPR Practitioner",
      description: "European privacy regulation expertise",
      icon: Eye,
      color: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
      requirements: [
        "Complete GDPR training",
        "Demonstrate cross-border transfer knowledge",
        "Submit EU client case study",
      ],
      earned: earnedSpecTypes.has("gdpr"),
    },
    {
      id: "iso27001",
      name: "ISO 27001 Ready",
      description: "Information security management systems",
      icon: Target,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
      requirements: [
        "Complete ISO 27001 training",
        "Pass certification exam",
        "Submit ISMS implementation case study",
      ],
      earned: earnedSpecTypes.has("iso27001"),
    },
    {
      id: "enterprise",
      name: "Enterprise Partner",
      description: "Large-scale deployment capabilities",
      icon: Crown,
      color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
      requirements: [
        "Close 5+ enterprise deals",
        "Maintain Gold tier or higher",
        "Complete enterprise sales training",
      ],
      earned: earnedSpecTypes.has("enterprise"),
    },
  ];

  const earnedCount = availableSpecializations.filter((s) => s.earned).length;
  const totalCount = availableSpecializations.length;

  if (isLoading) {
    return (
      <Card data-testid="card-specialization-badges-loading">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Partner Specializations</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <Skeleton className="h-16 w-full" />{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Skeleton className="h-32 w-full" /> <Skeleton className="h-32 w-full" />{" "}
            <Skeleton className="h-32 w-full" />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card data-testid="card-specialization-badges">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Partner Specializations</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
          {" "}
          <div>
            {" "}
            <p className="text-sm text-muted-foreground">Earned Specializations</p>{" "}
            <p className="text-2xl font-bold" data-testid="text-earned-specializations">
              {" "}
              {earnedCount} / {totalCount}
            </p>{" "}
          </div>{" "}
          <Progress value={(earnedCount / totalCount) * 100} className="w-32 h-2" />{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {" "}
          {availableSpecializations.map((spec) => (
            <div
              key={spec.id}
              className={`p-4 rounded-lg border ${spec.earned ? spec.color : "bg-muted/30 opacity-60"}`}
              data-testid={`badge-${spec.id}`}
            >
              {" "}
              <div className="flex items-start justify-between mb-2">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <spec.icon
                    className={`h-5 w-5 ${spec.earned ? "" : "text-muted-foreground"}`}
                  />{" "}
                  <span className="font-semibold text-sm">{spec.name}</span>{" "}
                </div>{" "}
                {spec.earned ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <Lock className="h-4 w-4 text-muted-foreground/50" />
                )}
              </div>{" "}
              <p className="text-xs text-muted-foreground mb-3">{spec.description}</p>{" "}
              {!spec.earned && (
                <div className="space-y-1">
                  {" "}
                  <p className="text-xs font-medium">Requirements:</p>{" "}
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {" "}
                    {spec.requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-1">
                        {" "}
                        <span className="text-muted-foreground/50">-</span> {req}
                      </li>
                    ))}
                  </ul>{" "}
                </div>
              )}
            </div>
          ))}
        </div>{" "}
        <div className="flex justify-center">
          {" "}
          <Button
            variant="outline"
            data-testid="button-view-all-certifications"
            onClick={() => (window.location.href = "/partners/certification")}
          >
            {" "}
            <GraduationCap className="h-4 w-4 mr-2" /> View Certification Programs
          </Button>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  icon: typeof BookOpen;
  category: "basic" | "advanced" | "specialization";
  requiredForTier?: PartnerTier;
  completionStatus?: "not_started" | "in_progress" | "completed";
  topics: string[];
}

function PartnerTrainingAcademy({ partner }: { partner: ResellerPartner | undefined }) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "basic" | "advanced" | "specialization"
  >("all");

  const basicTrainingModules: TrainingModule[] = [
    {
      id: "platform-foundations",
      title: "Platform Foundations",
      description: "Master the Halogate platform",
      duration: "90 min",
      icon: BookOpen,
      category: "basic",
      requiredForTier: "silver",
      completionStatus: "completed",
      topics: [
        "Dashboard overview and navigation",
        "Privacy program generation workflow",
        "Controls library and compliance scoring",
        "Document management and templates",
        "Client onboarding process",
      ],
    },
    {
      id: "compliance-primer",
      title: "Compliance Frameworks Primer",
      description: "Essential knowledge of GDPR, HIPAA, SOC 2, and",
      duration: "60 min",
      icon: Shield,
      category: "basic",
      requiredForTier: "silver",
      completionStatus: "in_progress",
      topics: [
        "GDPR fundamentals and key requirements",
        "HIPAA basics for healthcare clients",
        "SOC 2 Trust Services Criteria overview",
        "ISO 27001 information security essentials",
        "Framework comparison and positioning",
      ],
    },
    {
      id: "demo-scripts",
      title: "Use Case Demo Scripts",
      description: "Pre-built demonstration flows for different client segments",
      duration: "45 min",
      icon: PlayCircle,
      category: "basic",
      requiredForTier: "silver",
      completionStatus: "not_started",
      topics: [
        "Crypto exchange demo walkthrough",
        "DeFi protocol compliance pitch",
        "DAO governance demo script",
        "NFT marketplace privacy demo",
        "Traditional fintech presentation",
      ],
    },
    {
      id: "objection-handling",
      title: "Objection Handling Guide",
      description: "Responses to common prospect objections and competitive positioning",
      duration: "30 min",
      icon: MessageSquare,
      category: "basic",
      requiredForTier: "silver",
      completionStatus: "not_started",
      topics: [
        "Price objection responses",
        "Build vs. buy discussion points",
        "Competitor comparison frameworks",
        "Enterprise security concerns",
        "Implementation timeline questions",
      ],
    },
    {
      id: "support-escalation",
      title: "Support & Escalation SOPs",
      description: "When and how to escalate issues to the",
      duration: "20 min",
      icon: Headphones,
      category: "basic",
      requiredForTier: "silver",
      completionStatus: "not_started",
      topics: [
        "Tier 1 support expectations",
        "Escalation triggers and process",
        "Communication channels and SLAs",
        "Post-incident review participation",
        "Feedback and feature requests",
      ],
    },
  ];

  const advancedTrainingModules: TrainingModule[] = [
    {
      id: "blockchain-playbook",
      title: "Blockchain Sector Playbook",
      description: "Deep dive into MiCA, Travel Rule, and crypto-specific",
      duration: "2 hours",
      icon: Zap,
      category: "advanced",
      completionStatus: "not_started",
      topics: [
        "MiCA authorization requirements",
        "Travel Rule implementation",
        "VASP licensing across jurisdictions",
        "Crypto-shredding demonstrations",
        "Stablecoin reserve attestation",
      ],
    },
    {
      id: "healthcare-playbook",
      title: "Healthcare Sector Playbook",
      description: "HIPAA, healthcare privacy, and medical data compliance strategies",
      duration: "2 hours",
      icon: Shield,
      category: "advanced",
      completionStatus: "not_started",
      topics: [
        "HIPAA Privacy Rule deep dive",
        "Business Associate Agreements",
        "PHI handling and de-identification",
        "Breach notification requirements",
        "Healthcare client case studies",
      ],
    },
    {
      id: "technical-sandbox",
      title: "Technical Sandbox Labs",
      description: "Hands-on exercises in a live Halogate environment",
      duration: "3 hours",
      icon: BarChart3,
      category: "advanced",
      completionStatus: "not_started",
      topics: [
        "Privacy program generation lab",
        "Controls implementation workshop",
        "DSAR automation configuration",
        "Integration setup exercises",
        "Reporting and analytics deep dive",
      ],
    },
    {
      id: "co-sell-workshop",
      title: "Co-Sell Workshop",
      description: "Joint selling strategies and collaboration with Halogate team",
      duration: "90 min",
      icon: Briefcase,
      category: "advanced",
      completionStatus: "not_started",
      topics: [
        "When to engage Halogate team",
        "Deal qualification criteria",
        "Joint call preparation",
        "Technical resource requests",
        "Complex deal structuring",
      ],
    },
  ];

  const specializationModules: TrainingModule[] = [
    {
      id: "hipaa-certification",
      title: "HIPAA Certification Prep",
      description: "Complete preparation for HIPAA specialization certification",
      duration: "4 hours",
      icon: Award,
      category: "specialization",
      completionStatus: "not_started",
      topics: [
        "HIPAA Privacy Rule mastery",
        "Security Rule requirements",
        "Client case study preparation",
        "Certification exam overview",
        "Practical assessment prep",
      ],
    },
    {
      id: "soc2-certification",
      title: "SOC 2 Certification Prep",
      description: "Preparation for SOC 2 Specialist certification",
      duration: "4 hours",
      icon: CheckCircle2,
      category: "specialization",
      completionStatus: "not_started",
      topics: [
        "Trust Services Criteria deep dive",
        "Type I vs Type II audits",
        "Control mapping exercises",
        "Audit readiness assessment",
        "Certification exam preparation",
      ],
    },
    {
      id: "gdpr-certification",
      title: "GDPR Practitioner Prep",
      description: "European privacy regulation certification preparation",
      duration: "4 hours",
      icon: Eye,
      category: "specialization",
      completionStatus: "not_started",
      topics: [
        "GDPR Articles deep dive",
        "Cross-border transfer mechanisms",
        "Data subject rights implementation",
        "DPA interaction protocols",
        "EU client case studies",
      ],
    },
    {
      id: "blockchain-certification",
      title: "Blockchain Expert Prep",
      description: "Crypto compliance specialization certification",
      duration: "5 hours",
      icon: Crown,
      category: "specialization",
      completionStatus: "not_started",
      topics: [
        "MiCA framework mastery",
        "DORA requirements",
        "Travel Rule implementation",
        "Smart contract security basics",
        "Case study preparation",
      ],
    },
  ];

  const allModules = [
    ...basicTrainingModules,
    ...advancedTrainingModules,
    ...specializationModules,
  ];

  const filteredModules =
    selectedCategory === "all"
      ? allModules
      : allModules.filter((m) => m.category === selectedCategory);

  const completedBasic = basicTrainingModules.filter(
    (m) => m.completionStatus === "completed",
  ).length;
  const totalBasic = basicTrainingModules.length;
  const basicProgress = (completedBasic / totalBasic) * 100;

  const getStatusIndicator = (status: string | undefined) => {
    switch (status) {
      case "completed":
        return (
          <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Done
          </span>
        );
      case "in_progress":
        return (
          <span className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
            <Clock className="h-3.5 w-3.5" />
            In Progress
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Circle className="h-3.5 w-3.5" />
            Not Started
          </span>
        );
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "basic":
        return <span className="text-xs text-emerald-600 dark:text-emerald-400">Basic</span>;
      case "advanced":
        return <span className="text-xs text-purple-600 dark:text-purple-400">Advanced</span>;
      case "specialization":
        return <span className="text-xs text-amber-600 dark:text-amber-400">Cert</span>;
      default:
        return null;
    }
  };

  return (
    <Card data-testid="card-training-academy">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle>Partner Training Academy</CardTitle>{" "}
            <CardDescription>Complete modules to unlock tier advancement</CardDescription>{" "}
          </div>{" "}
          <Select
            value={selectedCategory}
            onValueChange={(v) => setSelectedCategory(v as typeof selectedCategory)}
          >
            {" "}
            <SelectTrigger className="w-40" data-testid="select-training-category">
              {" "}
              <SelectValue placeholder="Filter" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Modules</SelectItem>{" "}
              <SelectItem value="basic">Basic Training</SelectItem>{" "}
              <SelectItem value="advanced">Advanced Tracks</SelectItem>{" "}
              <SelectItem value="specialization">Certifications</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          <div className="p-4 rounded-lg bg-muted/50 border">
            {" "}
            <span className="text-sm font-medium mb-2 block">Basic Training Progress</span>{" "}
            <Progress value={basicProgress} className="h-2" data-testid="progress-basic-training" />{" "}
            <p className="text-xs text-muted-foreground mt-2">
              {" "}
              {completedBasic < totalBasic
                ? `Complete ${totalBasic - completedBasic} more modules to qualify for Silver tier`
                : "All basic training completed"}
            </p>{" "}
          </div>{" "}
          <div className="p-4 rounded-lg bg-muted/50 border">
            {" "}
            <span className="text-sm font-medium mb-2 block">Live Onboarding</span>{" "}
            <Button
              size="sm"
              variant="outline"
              data-testid="button-schedule-onboarding"
              onClick={() =>
                window.open(
                  "mailto:partners@halogate.io?subject=Partner%20Live%20Onboarding%20Session%20Request",
                  "_blank",
                )
              }
            >
              {" "}
              Schedule Session
            </Button>{" "}
          </div>{" "}
          <div className="p-4 rounded-lg bg-muted/50 border">
            {" "}
            <span className="text-sm font-medium mb-2 block">Quarterly Updates</span>{" "}
            <Button
              size="sm"
              variant="outline"
              data-testid="button-view-updates"
              onClick={() => (window.location.href = "/release-notes")}
            >
              {" "}
              View Latest
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <Separator />{" "}
        <div>
          {" "}
          <h4 className="text-sm font-semibold mb-4">Training Modules</h4>{" "}
          <div className="space-y-3">
            {" "}
            {filteredModules.map((module) => (
              <div
                key={module.id}
                className="p-4 rounded-lg border bg-card hover-elevate"
                data-testid={`training-module-${module.id}`}
              >
                {" "}
                <div className="flex items-start justify-between gap-4">
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      {" "}
                      <span className="font-medium text-sm">{module.title}</span>{" "}
                      {getCategoryLabel(module.category)}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground">{module.duration}</p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {getStatusIndicator(module.completionStatus)}
                    <Button
                      size="sm"
                      variant="ghost"
                      data-testid={`button-start-${module.id}`}
                      onClick={() => (window.location.href = "/partners/certification")}
                    >
                      {" "}
                      {module.completionStatus === "completed" ? (
                        <>Review</>
                      ) : module.completionStatus === "in_progress" ? (
                        <>Continue</>
                      ) : (
                        <>Start</>
                      )}
                      <ChevronRight className="h-4 w-4 ml-1" />{" "}
                    </Button>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            ))}
          </div>{" "}
        </div>{" "}
        <div className="pt-4 border-t">
          {" "}
          <h4 className="text-sm font-semibold mb-3">Resources</h4>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {" "}
            <Button
              variant="outline"
              className="justify-start"
              data-testid="button-download-battlecards"
              onClick={() => {
                const content =
                  "# Halogate Competitive Battlecards\n\n## Primary Competition: The Status Quo\nFor most digital asset service providers, the real competitor is Excel, WhatsApp, and a junior lawyer.\n- Status Quo: Spreadsheets, ad-hoc consultants, one-time legal documents, no continuous evidence\n- Halogate: Continuous compliance program with regulator-ready evidence packages on demand\n- Key question to ask: 'What do you hand the FSCA/NDPC/ESMA when they show up for an inspection?'\n\n## vs. Local Law Firms & Consultants\n- Law firms: One-time deliverable, hourly billing, no ongoing monitoring, compliance decays after engagement\n- Halogate: $20K/yr Essentials replaces significant recurring legal spend — continuous, not episodic\n\n## vs. Traditional GRC Vendors (OneTrust, Securiti)\n- OneTrust/Securiti: Enterprise privacy tools, no Africa coverage, no CASP licensing, no MiCA depth\n- Halogate: Africa-EU-US jurisdictional mesh, MiCA CASP authorization, FATF Travel Rule\n\n## Key Differentiators\n1. Only platform mapping compliance across Africa, EU, and US simultaneously\n2. MiCA CASP authorization readiness — fastest path from unregulated to licensed\n3. Immutable blockchain-anchored audit trail — legally defensible in any jurisdiction\n4. Griot — AI compliance co-pilot and Living Archive\n5. Cross-border corridor intelligence — quantify control transfer rates on day one\n6. Multi-framework automation (MiCA, DORA, GDPR, NDPA, POPIA, HIPAA, SOC 2, ISO 27001)\n\n---\nGenerated by Halogate Partner Portal";
                const blob = new Blob([content], { type: "text/markdown" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "Halogate_Competitive_Battlecards.md";
                a.click();
                URL.revokeObjectURL(url);
                toast({ title: "Downloaded", description: "Competitive battlecards saved." });
              }}
            >
              {" "}
              <FileText className="h-4 w-4 mr-2" /> Competitive Battlecards
            </Button>{" "}
            <Button
              variant="outline"
              className="justify-start"
              data-testid="button-regulatory-alerts"
              onClick={() => navigate("/regulatory-intelligence")}
            >
              {" "}
              <AlertCircle className="h-4 w-4 mr-2" /> Regulatory Alerts
            </Button>{" "}
            <Button
              variant="outline"
              className="justify-start"
              data-testid="button-product-updates"
              onClick={() => (window.location.href = "/release-notes")}
            >
              {" "}
              <Zap className="h-4 w-4 mr-2" /> Product Updates
            </Button>{" "}
            <Button
              variant="outline"
              className="justify-start"
              data-testid="button-marketing-kit"
              onClick={() => navigate("/partners/resources")}
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Marketing Kit
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function DealProtectionCard({ partner }: { partner: ResellerPartner | undefined }) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const currentTier = (partner?.tier || "registered") as PartnerTier;
  const tierBenefits = allTierBenefits.find((t) => t.key === currentTier);
  const protectionDays = tierBenefits?.dealProtectionDays || 60;

  const {
    data: registeredDeals = [],
    isLoading: dealsLoading,
    isError: isErrorDeals,
  } = useQuery<PartnerDeal[]>({
    queryKey: ["/api/my-partner/deals"],
  });

  const protectionRules = [
    {
      title: "Exclusive Deal Window",
      description: `Once you register a deal, you have${protectionDays}`,
      icon: Shield,
    },
    {
      title: "First-Come Registration",
      description: "The first partner to register a valid deal",
      icon: Target,
    },
    {
      title: "Documentation Required",
      description: "Provide prospect contact info, estimated deal value, and",
      icon: FileText,
    },
    {
      title: "Extension Requests",
      description: "Request extensions for complex deals",
      icon: Clock,
    },
  ];

  const getDaysRemaining = (expirationDate: Date | string | null | undefined) => {
    if (!expirationDate) return 0;
    const now = new Date();
    const expDate = typeof expirationDate === "string" ? new Date(expirationDate) : expirationDate;
    const diff = expDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <Card data-testid="card-deal-protection">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Deal Registration Protection</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          {" "}
          <div className="flex items-center justify-between mb-2">
            {" "}
            <span className="font-medium">Your Protection Window</span>{" "}
            <span className="text-sm font-medium text-primary">{tierBenefits?.name} Tier</span>{" "}
          </div>{" "}
          <p className="text-3xl font-bold text-primary" data-testid="text-protection-days">
            {" "}
            {protectionDays} Days
          </p>{" "}
          <p className="text-sm text-muted-foreground">
            {" "}
            Exclusive period to close registered deals
          </p>{" "}
        </div>{" "}
        <Separator />{" "}
        <div className="space-y-3">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <h4 className="font-medium">Registered Deals</h4>{" "}
            <Button
              size="sm"
              variant="outline"
              data-testid="button-register-deal"
              onClick={() => navigate("/partners/deals")}
            >
              {" "}
              <Target className="h-4 w-4 mr-2" /> Register New Deal
            </Button>{" "}
          </div>{" "}
          {dealsLoading ? (
            <div className="space-y-2">
              {" "}
              <Skeleton className="h-10 w-full" /> <Skeleton className="h-10 w-full" />{" "}
            </div>
          ) : registeredDeals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <p>No registered deals yet</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Prospect</TableHead> <TableHead>Est. Value</TableHead>{" "}
                  <TableHead>Registered</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Days Left</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {registeredDeals.map((deal) => {
                  const daysRemaining = getDaysRemaining(deal.protectionExpiry);
                  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 14;
                  const isProtected = deal.status === "pending" || deal.status === "approved";

                  return (
                    <TableRow key={deal.id} data-testid={`row-deal-${deal.id}`}>
                      {" "}
                      <TableCell className="font-medium">{deal.companyName}</TableCell>{" "}
                      <TableCell>{formatCurrency(deal.estimatedValue)}</TableCell>{" "}
                      <TableCell className="text-muted-foreground text-sm">
                        {" "}
                        {deal.registeredAt
                          ? format(new Date(deal.registeredAt), "MMM d, yyyy")
                          : "-"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {isProtected && daysRemaining > 0 ? (
                          <span className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                            {" "}
                            <Shield className="h-3 w-3" />
                            Protected
                          </span>
                        ) : deal.status === "won" ? (
                          <span className="flex items-center gap-1 text-sm text-primary">
                            {" "}
                            <CheckCircle2 className="h-3 w-3" />
                            Won
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            {" "}
                            {daysRemaining <= 0
                              ? "Expired"
                              : deal.status
                                ? dealStatusLabels[deal.status] || formatStatus(deal.status)
                                : "Unknown"}
                          </span>
                        )}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {daysRemaining > 0 ? (
                          <span
                            className={`font-medium ${isExpiringSoon ? "text-amber-600 dark:text-amber-400" : ""}`}
                          >
                            {" "}
                            {daysRemaining} days
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>{" "}
                    </TableRow>
                  );
                })}
              </TableBody>{" "}
            </Table>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function TierProgressionPanel({
  currentTier,
  currentArr,
  currentClients,
}: {
  currentTier: PartnerTier;
  currentArr: number;
  currentClients: number;
}) {
  const tierOrder: PartnerTier[] = ["registered", "silver", "gold", "platinum"];
  const currentTierIndex = tierOrder.indexOf(currentTier);

  const getTierIcon = (tier: PartnerTier) => {
    switch (tier) {
      case "registered":
        return <Users className="h-4 w-4" />;
      case "silver":
        return <Award className="h-4 w-4" />;
      case "gold":
        return <Crown className="h-4 w-4" />;
      case "platinum":
        return <Shield className="h-4 w-4" />;
    }
  };

  const getEnablementGate = (tier: PartnerTier) => {
    return tierEnablementGates.find((g) => g.tier === tier);
  };

  return (
    <Card data-testid="card-tier-progression-panel">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Partner Tier Progression</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="relative pl-8">
          {" "}
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-muted" />{" "}
          {allTierBenefits.map((tier, index) => {
            const isCurrentTier = tier.key === currentTier;
            const isCompletedTier = tierOrder.indexOf(tier.key) < currentTierIndex;
            const isNextTier = tierOrder.indexOf(tier.key) === currentTierIndex + 1;
            const gate = getEnablementGate(tier.key);

            const arrProgress =
              tier.arrThreshold > 0 ? Math.min(100, (currentArr / tier.arrThreshold) * 100) : 100;
            const clientProgress =
              tier.clientThreshold > 0
                ? Math.min(100, (currentClients / tier.clientThreshold) * 100)
                : 100;

            return (
              <div
                key={tier.key}
                className="relative pb-8 last:pb-0"
                data-testid={`tier-step-${tier.key}`}
              >
                {" "}
                <div
                  className={`absolute left-[-20px] w-6 h-6 rounded-full flex items-center justify-center border-2 bg-background ${
                    isCurrentTier
                      ? "border-primary bg-primary text-primary-foreground"
                      : isCompletedTier
                        ? "border-green-500 bg-green-500 text-foreground"
                        : "border-muted-foreground/30 text-muted-foreground/50"
                  }`}
                >
                  {" "}
                  {isCompletedTier ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <span className="text-xs font-semibold">{index + 1}</span>
                  )}
                </div>{" "}
                <div
                  className={`ml-4 p-4 rounded-lg border ${
                    isCurrentTier
                      ? "bg-muted/50 border-primary/50"
                      : isCompletedTier
                        ? "bg-muted/30 border-green-500/30"
                        : "bg-background border-border"
                  }`}
                >
                  {" "}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {getTierIcon(tier.key)}
                      <span className="font-semibold">{tier.name}</span>{" "}
                      {isCurrentTier && <Badge className="text-xs">Current</Badge>}
                      {isNextTier && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Target className="h-3 w-3" />
                          Next Goal
                        </span>
                      )}
                      {isCompletedTier && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                    </div>{" "}
                    <div className="flex items-center gap-3 text-sm">
                      {" "}
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        {tier.bountyRate}% bounty
                      </span>{" "}
                      <span className="text-muted-foreground">|</span>{" "}
                      <span className="text-blue-600 dark:text-blue-400 font-medium">
                        {tier.residualRate}% residual
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        {" "}
                        <Target className="h-3 w-3" /> Revenue
                      </p>{" "}
                      {tier.arrThreshold > 0 ? (
                        <>
                          {" "}
                          <div className="flex justify-between text-sm">
                            {" "}
                            <span>${(currentArr / 100).toLocaleString()}</span>{" "}
                            <span className="text-muted-foreground">
                              / ${(tier.arrThreshold / 100).toLocaleString()}
                            </span>{" "}
                          </div>{" "}
                          <Progress
                            value={arrProgress}
                            className="h-1.5"
                            data-testid={`progress-arr-${tier.key}`}
                          />{" "}
                        </>
                      ) : (
                        <span className="text-sm text-muted-foreground">No minimum</span>
                      )}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        {" "}
                        <Building2 className="h-3 w-3" /> Clients
                      </p>{" "}
                      {tier.clientThreshold > 0 ? (
                        <>
                          {" "}
                          <div className="flex justify-between text-sm">
                            {" "}
                            <span>{currentClients} clients</span>{" "}
                            <span className="text-muted-foreground">
                              / {tier.clientThreshold}+
                            </span>{" "}
                          </div>{" "}
                          <Progress
                            value={clientProgress}
                            className="h-1.5"
                            data-testid={`progress-clients-${tier.key}`}
                          />{" "}
                        </>
                      ) : (
                        <span className="text-sm text-muted-foreground">No minimum</span>
                      )}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        {" "}
                        <Clock className="h-3 w-3" /> Time-in-Tier
                      </p>{" "}
                      {tier.quartersRequired > 0 ? (
                        <div className="text-sm">
                          {" "}
                          <span className="font-medium">
                            {tier.quartersRequired} quarter{tier.quartersRequired > 1 ? "s" : ""}
                          </span>{" "}
                          <span className="text-muted-foreground text-xs block">
                            minimum tenure required
                          </span>{" "}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Immediate eligibility</span>
                      )}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        {" "}
                        <GraduationCap className="h-3 w-3" /> Enablement Gate
                      </p>{" "}
                      {gate && gate.trainingRequired.length > 0 ? (
                        <div className="space-y-1">
                          {" "}
                          {gate.trainingRequired.slice(0, 2).map((req, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-1 text-xs text-muted-foreground"
                            >
                              {" "}
                              {isCompletedTier ? (
                                <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
                              ) : (
                                <Circle className="h-3 w-3 flex-shrink-0" />
                              )}
                              <span className="truncate">{req}</span>{" "}
                            </div>
                          ))}
                          {gate.trainingRequired.length > 2 && (
                            <span className="text-xs text-muted-foreground/70">
                              {" "}
                              +{gate.trainingRequired.length - 2} more modules
                            </span>
                          )}
                          {gate.certificationsRequired > 0 && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              {" "}
                              <Award className="h-3 w-3 flex-shrink-0" />{" "}
                              <span>
                                {gate.certificationsRequired} certification
                                {gate.certificationsRequired > 1 ? "s" : ""} required
                              </span>{" "}
                            </div>
                          )}
                          {gate.advancedTracksRequired > 0 && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              {" "}
                              <Star className="h-3 w-3 flex-shrink-0" />{" "}
                              <span>
                                {gate.advancedTracksRequired} advanced track
                                {gate.advancedTracksRequired > 1 ? "s" : ""}
                              </span>{" "}
                            </div>
                          )}
                          {gate.teamCertificationRequired && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              {" "}
                              <Users className="h-3 w-3 flex-shrink-0" />{" "}
                              <span>Team certification</span>{" "}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Open enrollment</span>
                      )}
                    </div>{" "}
                  </div>{" "}
                  {(isCurrentTier || isNextTier) && tier.benefits.length > 0 && (
                    <div className="mt-4 pt-3 border-t">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        Key Benefits:
                      </p>{" "}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {" "}
                        {tier.benefits.slice(0, 4).map((benefit, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1.5 text-xs text-muted-foreground"
                          >
                            {" "}
                            <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />{" "}
                            <span>{benefit}</span>{" "}
                          </div>
                        ))}
                        {tier.benefits.length > 4 && (
                          <span className="text-xs text-muted-foreground/70 col-span-2">
                            {" "}
                            +{tier.benefits.length - 4} more benefits
                          </span>
                        )}
                      </div>{" "}
                    </div>
                  )}
                </div>{" "}
              </div>
            );
          })}
        </div>{" "}
        <div className="p-4 rounded-lg bg-muted/50 border">
          {" "}
          <div className="flex items-start gap-3">
            {" "}
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />{" "}
            <div className="text-sm text-muted-foreground">
              {" "}
              <p className="font-medium mb-1">How Tier Advancement Works</p>{" "}
              <p>
                Meet all three requirements (revenue, clients, enablement) to unlock the next tier.
                Complete training modules in the Partner Training Academy to satisfy enablement
                gates. Tier status is reviewed quarterly.
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

interface SampleDeal {
  id: string;
  companyName: string;
  dealValue: number;
  expectedCloseDate: Date;
  daysInStage: number;
  stage:
    | "prospect"
    | "qualified"
    | "demo_scheduled"
    | "proposal_sent"
    | "negotiating"
    | "closed_won"
    | "closed_lost";
}

const sampleDeals: SampleDeal[] = [
  {
    id: "1",
    companyName: "Acme DeFi Protocol",
    dealValue: 7500000,
    expectedCloseDate: new Date("2025-02-15"),
    daysInStage: 3,
    stage: "prospect",
  },
  {
    id: "2",
    companyName: "BlockVault Exchange",
    dealValue: 12000000,
    expectedCloseDate: new Date("2025-02-01"),
    daysInStage: 7,
    stage: "qualified",
  },
  {
    id: "3",
    companyName: "CryptoSecure DAO",
    dealValue: 4500000,
    expectedCloseDate: new Date("2025-01-28"),
    daysInStage: 5,
    stage: "demo_scheduled",
  },
  {
    id: "4",
    companyName: "TokenTrust Custody",
    dealValue: 18000000,
    expectedCloseDate: new Date("2025-01-20"),
    daysInStage: 12,
    stage: "proposal_sent",
  },
  {
    id: "5",
    companyName: "StablePay Solutions",
    dealValue: 9000000,
    expectedCloseDate: new Date("2025-01-18"),
    daysInStage: 8,
    stage: "negotiating",
  },
  {
    id: "6",
    companyName: "NFT Marketplace Pro",
    dealValue: 6000000,
    expectedCloseDate: new Date("2025-01-10"),
    daysInStage: 2,
    stage: "closed_won",
  },
  {
    id: "7",
    companyName: "Decentralized Bank",
    dealValue: 3500000,
    expectedCloseDate: new Date("2025-01-05"),
    daysInStage: 15,
    stage: "closed_lost",
  },
];

const dealStages = [
  {
    key: "prospect",
    label: "Prospect",
    color: "bg-slate-500/10 border-slate-500/30 text-slate-600 dark:text-muted-foreground",
  },
  {
    key: "qualified",
    label: "Qualified",
    color: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  },
  {
    key: "demo_scheduled",
    label: "Demo Scheduled",
    color: "bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400",
  },
  {
    key: "proposal_sent",
    label: "Proposal Sent",
    color: "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400",
  },
  {
    key: "negotiating",
    label: "Negotiating",
    color: "bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400",
  },
  {
    key: "closed_won",
    label: "Closed Won",
    color: "bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400",
  },
  {
    key: "closed_lost",
    label: "Closed Lost",
    color: "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400",
  },
];

function DealPipelineWidget() {
  const [, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<"kanban" | "list">("list");

  const dealsByStage = dealStages.map((stage) => ({
    ...stage,
    deals: sampleDeals.filter((d) => d.stage === stage.key),
  }));

  const totalPipelineValue = sampleDeals
    .filter((d) => d.stage !== "closed_won" && d.stage !== "closed_lost")
    .reduce((sum, d) => sum + d.dealValue, 0);

  return (
    <Card data-testid="card-deal-pipeline">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Briefcase className="h-5 w-5 text-primary" /> Deal Pipeline
            </CardTitle>{" "}
            <CardDescription className="flex items-center gap-1">
              {" "}
              <Info className="h-3 w-3" /> Track your deals through the sales cycle
            </CardDescription>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Badge variant="outline" className="bg-primary/5">
              {" "}
              Pipeline: {formatCurrency(totalPipelineValue)}
            </Badge>{" "}
            <Select value={viewMode} onValueChange={(v) => setViewMode(v as "kanban" | "list")}>
              {" "}
              <SelectTrigger className="w-28" data-testid="select-pipeline-view">
                {" "}
                <SelectValue />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="list">List View</SelectItem>{" "}
                <SelectItem value="kanban">Kanban</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {viewMode === "list" ? (
          <div className="space-y-4">
            {" "}
            {dealStages.map((stage) => {
              const stageDeals = sampleDeals.filter((d) => d.stage === stage.key);
              if (stageDeals.length === 0) return null;

              return (
                <div key={stage.key} className="space-y-2">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge className={stage.color}>{stage.label}</Badge>{" "}
                    <span className="text-xs text-muted-foreground">
                      ({stageDeals.length})
                    </span>{" "}
                  </div>{" "}
                  <div className="space-y-2 pl-2">
                    {" "}
                    {stageDeals.map((deal) => (
                      <div
                        key={deal.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-card hover-elevate"
                        data-testid={`deal-${deal.id}`}
                      >
                        {" "}
                        <div className="flex-1 min-w-0">
                          {" "}
                          <p className="font-medium text-sm truncate">{deal.companyName}</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {" "}
                            Close: {format(deal.expectedCloseDate, "MMM d, yyyy")}
                          </p>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4 flex-shrink-0">
                          {" "}
                          <div className="text-right">
                            {" "}
                            <p className="font-semibold text-sm">
                              {formatCurrency(deal.dealValue)}
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              {deal.daysInStage}d in stage
                            </p>{" "}
                          </div>{" "}
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            {" "}
            <div className="flex gap-3 min-w-max">
              {" "}
              {dealsByStage.map((stage) => (
                <div key={stage.key} className="w-56 flex-shrink-0 space-y-2">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <Badge className={`text-xs ${stage.color}`}>{stage.label}</Badge>{" "}
                    <span className="text-xs text-muted-foreground">{stage.deals.length}</span>{" "}
                  </div>{" "}
                  <div className="space-y-2 min-h-[120px] p-2 rounded-lg bg-muted/30">
                    {" "}
                    {stage.deals.map((deal) => (
                      <div
                        key={deal.id}
                        className="p-2 rounded-md border bg-card text-xs space-y-1"
                        data-testid={`kanban-deal-${deal.id}`}
                      >
                        {" "}
                        <p className="font-medium truncate">{deal.companyName}</p>{" "}
                        <p className="font-semibold text-primary">
                          {formatCurrency(deal.dealValue)}
                        </p>{" "}
                        <div className="flex items-center justify-between text-muted-foreground">
                          {" "}
                          <span>{format(deal.expectedCloseDate, "MMM d")}</span>{" "}
                          <span>{deal.daysInStage}d</span>{" "}
                        </div>{" "}
                      </div>
                    ))}
                    {stage.deals.length === 0 && (
                      <div className="text-center py-4 text-xs text-muted-foreground">No deals</div>
                    )}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function CommissionCalculatorCard() {
  const [, navigate] = useLocation();
  const [dealValue, setDealValue] = useState<string>("100000");
  const [partnerTier, setPartnerTier] = useState<PartnerTier>("silver");
  const [dealType, setDealType] = useState<"first_year" | "renewal">("first_year");

  const tierRates: Record<PartnerTier, { bounty: number; residual: number }> = {
    registered: { bounty: 15, residual: 2 },
    silver: { bounty: 20, residual: 3 },
    gold: { bounty: 25, residual: 4 },
    platinum: { bounty: 30, residual: 5 },
  };

  const numericDealValue = parseFloat(dealValue.replace(/[^0-9.]/g, "")) || 0;
  const rates = tierRates[partnerTier];

  const bountyCommission = dealType === "first_year" ? (numericDealValue * rates.bounty) / 100 : 0;
  const residualCommission = (numericDealValue * rates.residual) / 100;
  const totalCommission = bountyCommission + residualCommission;

  return (
    <Card data-testid="card-commission-calculator">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <DollarSign className="h-5 w-5 text-green-500" /> Commission Calculator
        </CardTitle>{" "}
        <CardDescription>Estimate your commission on a deal</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          <div className="space-y-2">
            {" "}
            <label className="text-sm font-medium">Deal Value ($)</label>{" "}
            <div className="relative">
              {" "}
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <input
                type="text"
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="100000"
                data-testid="input-deal-value"
              />{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <label className="text-sm font-medium">Partner Tier</label>{" "}
            <Select value={partnerTier} onValueChange={(v) => setPartnerTier(v as PartnerTier)}>
              {" "}
              <SelectTrigger data-testid="select-partner-tier">
                {" "}
                <SelectValue />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="registered">Registered (15%/2%)</SelectItem>{" "}
                <SelectItem value="silver">Silver (20%/3%)</SelectItem>{" "}
                <SelectItem value="gold">Gold (25%/4%)</SelectItem>{" "}
                <SelectItem value="platinum">Platinum (30%/5%)</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <label className="text-sm font-medium">Deal Type</label>{" "}
            <Select
              value={dealType}
              onValueChange={(v) => setDealType(v as "first_year" | "renewal")}
            >
              {" "}
              <SelectTrigger data-testid="select-deal-type">
                {" "}
                <SelectValue />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="first_year">First Year (Bounty + Residual)</SelectItem>{" "}
                <SelectItem value="renewal">Renewal (Residual Only)</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
        <Separator />{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {dealType === "first_year" && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
              {" "}
              <p className="text-xs text-muted-foreground mb-1">Bounty ({rates.bounty}%)</p>{" "}
              <p
                className="text-xl font-bold text-green-600 dark:text-green-400"
                data-testid="text-bounty-commission"
              >
                {" "}
                {formatCurrency(bountyCommission * 100)}
              </p>{" "}
              <p className="text-xs text-muted-foreground mt-1">One-time payment</p>{" "}
            </div>
          )}
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
            {" "}
            <p className="text-xs text-muted-foreground mb-1">Residual ({rates.residual}%)</p>{" "}
            <p
              className="text-xl font-bold text-blue-600 dark:text-blue-400"
              data-testid="text-residual-commission"
            >
              {" "}
              {formatCurrency(residualCommission * 100)}
            </p>{" "}
            <p className="text-xs text-muted-foreground mt-1">Annual recurring</p>{" "}
          </div>{" "}
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
            {" "}
            <p className="text-xs text-muted-foreground mb-1">
              Total {dealType === "first_year" ? "Year 1" : "Annual"}
            </p>{" "}
            <p className="text-xl font-bold text-primary" data-testid="text-total-commission">
              {" "}
              {formatCurrency(totalCommission * 100)}
            </p>{" "}
            <p className="text-xs text-muted-foreground mt-1">Estimated earnings</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="p-3 rounded-lg bg-muted/50 border">
          {" "}
          <div className="flex items-start gap-2">
            {" "}
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />{" "}
            <p className="text-xs text-muted-foreground">
              Bounty commissions are paid once on first-year
            </p>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

interface CertificationBadge {
  id: string;
  title: string;
  icon: typeof Award;
  requirements: string[];
  status: "earned" | "in_progress" | "locked";
  progress?: number;
  earnedDate?: string;
}

const sampleCertificationBadges: CertificationBadge[] = [
  {
    id: "implementation",
    title: "Certified Implementation Partner",
    icon: CheckCircle2,
    requirements: [
      "Complete Platform Foundations",
      "Submit 3 successful implementations",
      "Pass implementation exam",
    ],
    status: "earned",
    earnedDate: "Dec 2024",
  },
  {
    id: "mica",
    title: "MiCA Specialist",
    icon: Shield,
    requirements: [
      "Complete MiCA training module",
      "Pass MiCA certification exam",
      "Submit 1 MiCA client case study",
    ],
    status: "in_progress",
    progress: 67,
  },
  {
    id: "enterprise",
    title: "Enterprise Certified",
    icon: Building2,
    requirements: [
      "Close 5+ enterprise deals (>$500k)",
      "Complete enterprise sales training",
      "Maintain Gold tier for 2 quarters",
    ],
    status: "in_progress",
    progress: 40,
  },
  {
    id: "top_producer",
    title: "Top Producer Q4 2024",
    icon: Star,
    requirements: [
      "Rank in top 10% of partners by revenue",
      "Close 3+ deals in the quarter",
      "Maintain 90%+ client satisfaction",
    ],
    status: "locked",
  },
];

function PartnerCertificationBadgesCard() {
  const [, navigate] = useLocation();
  const earnedBadges = sampleCertificationBadges.filter((b) => b.status === "earned");
  const inProgressBadges = sampleCertificationBadges.filter((b) => b.status === "in_progress");
  const lockedBadges = sampleCertificationBadges.filter((b) => b.status === "locked");

  const getStatusBadge = (status: CertificationBadge["status"]) => {
    switch (status) {
      case "earned":
        return (
          <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">
            Earned
          </Badge>
        );
      case "in_progress":
        return (
          <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30">
            In Progress
          </Badge>
        );
      case "locked":
        return (
          <Badge variant="outline" className="text-muted-foreground">
            <Lock className="h-3 w-3 mr-1" />
            Locked
          </Badge>
        );
    }
  };

  return (
    <Card data-testid="card-certification-badges">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Award className="h-5 w-5 text-amber-500" /> Certification Badges
            </CardTitle>{" "}
            <CardDescription className="flex items-center gap-1">
              {" "}
              <Info className="h-3 w-3" /> Earn badges to showcase your expertise
            </CardDescription>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Badge variant="outline">{earnedBadges.length} Earned</Badge>{" "}
            <Badge variant="outline">{inProgressBadges.length} In Progress</Badge>{" "}
          </div>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {" "}
          {sampleCertificationBadges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-lg border ${
                badge.status === "earned"
                  ? "bg-green-500/5 border-green-500/30"
                  : badge.status === "in_progress"
                    ? "bg-blue-500/5 border-blue-500/30"
                    : "bg-muted/30 opacity-70"
              }`}
              data-testid={`badge-cert-${badge.id}`}
            >
              {" "}
              <div className="flex items-start justify-between gap-2 mb-3">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <div
                    className={`p-2 rounded-lg ${
                      badge.status === "earned"
                        ? "bg-green-500/20"
                        : badge.status === "in_progress"
                          ? "bg-blue-500/20"
                          : "bg-muted"
                    }`}
                  >
                    {" "}
                    <badge.icon
                      className={`h-5 w-5 ${
                        badge.status === "earned"
                          ? "text-green-600 dark:text-green-400"
                          : badge.status === "in_progress"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-muted-foreground"
                      }`}
                    />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-sm">{badge.title}</p>{" "}
                    {badge.earnedDate && (
                      <p className="text-xs text-green-600 dark:text-green-400">
                        Earned {badge.earnedDate}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
                {getStatusBadge(badge.status)}
              </div>{" "}
              {badge.status === "in_progress" && badge.progress !== undefined && (
                <div className="mb-3">
                  {" "}
                  <div className="flex items-center justify-between text-xs mb-1">
                    {" "}
                    <span className="text-muted-foreground">Progress</span>{" "}
                    <span className="font-medium">{badge.progress}%</span>{" "}
                  </div>{" "}
                  <Progress value={badge.progress} className="h-1.5" />{" "}
                </div>
              )}
              <div className="space-y-1">
                {" "}
                <p className="text-xs font-medium text-muted-foreground">Requirements:</p>{" "}
                <ul className="text-xs text-muted-foreground space-y-0.5">
                  {" "}
                  {badge.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      {" "}
                      {badge.status === "earned" ? (
                        <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <Circle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      )}
                      <span>{req}</span>{" "}
                    </li>
                  ))}
                </ul>{" "}
              </div>{" "}
            </div>
          ))}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

interface ActionStatusData {
  pendingDeals: number;
  approvedDeals: number;
  wonDeals: number;
  pendingCommissions: number;
  totalPendingCommissionValue: number;
  pendingMdfRequests: number;
  openEscalations: number;
  approvalTimeline: Array<{ type: string; status: string; updatedAt: string; description: string }>;
}

interface DashboardMetricsData {
  monthlyRecurringRevenue: number;
  quarterlyGrowthRate: number;
  clientRetentionRate: number;
  avgDealSize: number;
  pipelineForecast: number;
  nextTierProgress: {
    currentTier: string;
    nextTier: string;
    arrProgress: number;
    clientProgress: number;
    requirements: string[];
  };
}

function PipelineActionsPanel() {
  const {
    data: actionStatusResponse,
    isLoading,
    isError: isErrorActionStatus,
  } = useQuery<{ data: ActionStatusData }>({
    queryKey: ["/api/partner/action-status"],
  });

  const actionStatus = actionStatusResponse?.data;

  const actions = [
    {
      label: "Submit New Client",
      href: "/partners/submit-client",
      icon: UserPlus,
      testId: "action-submit-client",
    },
    {
      label: "Register Deal",
      href: "/partners/deals",
      icon: TrendingUp,
      testId: "action-register-deal",
    },
    { label: "Request MDF", href: "/partners/mdf", icon: DollarSign, testId: "action-request-mdf" },
    {
      label: "Training Center",
      href: "/partners/training",
      icon: GraduationCap,
      testId: "action-training-center",
    },
    {
      label: "File Escalation",
      href: "/partners/escalations",
      icon: AlertTriangle,
      testId: "action-file-escalation",
    },
    {
      label: "Demo Sandbox",
      href: "/partners/demo-sandbox",
      icon: FlaskConical,
      testId: "action-demo-sandbox",
    },
  ];

  const pendingItems = [
    {
      label: "Pending Deals",
      count: actionStatus?.pendingDeals ?? 0,
      href: "/partners/deals",
      testId: "pending-deals",
    },
    {
      label: "Pending Commissions",
      count: actionStatus?.pendingCommissions ?? 0,
      value: actionStatus?.totalPendingCommissionValue,
      href: "/partners/commissions",
      testId: "pending-commissions",
    },
    {
      label: "Pending MDF",
      count: actionStatus?.pendingMdfRequests ?? 0,
      href: "/partners/mdf",
      testId: "pending-mdf",
    },
    {
      label: "Open Escalations",
      count: actionStatus?.openEscalations ?? 0,
      href: "/partners/escalations",
      testId: "open-escalations",
    },
  ];

  if (isLoading) {
    return (
      <Card data-testid="card-pipeline-actions-loading">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Zap className="h-5 w-5" /> Pipeline Actions
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {" "}
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>{" "}
          <Skeleton className="h-24 w-full" />{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card data-testid="card-pipeline-actions">
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <Zap className="h-5 w-5" /> Pipeline Actions
        </CardTitle>{" "}
        <CardDescription>Quick access to key partner operations</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {" "}
          {actions.map((action) => (
            <Link key={action.testId} href={action.href}>
              {" "}
              <Card
                className="hover-elevate cursor-pointer p-4 flex flex-col items-center gap-2 text-center"
                data-testid={action.testId}
              >
                {" "}
                <div className="p-2 rounded-lg bg-primary/10">
                  {" "}
                  <action.icon className="h-5 w-5 text-primary" />{" "}
                </div>{" "}
                <span className="text-sm font-medium">{action.label}</span>{" "}
              </Card>{" "}
            </Link>
          ))}
        </div>{" "}
        <Separator />{" "}
        <div>
          {" "}
          <h4 className="text-sm font-semibold mb-3" data-testid="text-pending-items-title">
            Your Pending Items
          </h4>{" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {" "}
            {pendingItems.map((item) => (
              <Link key={item.testId} href={item.href}>
                {" "}
                <div
                  className="p-3 rounded-lg border hover-elevate cursor-pointer space-y-1"
                  data-testid={item.testId}
                >
                  {" "}
                  <div className="flex items-center justify-between gap-1">
                    {" "}
                    <span className="text-xs text-muted-foreground">{item.label}</span>{" "}
                    <Badge
                      className={
                        item.count > 0
                          ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                          : "bg-green-500/20 text-green-600 dark:text-green-400"
                      }
                    >
                      {" "}
                      {item.count}
                    </Badge>{" "}
                  </div>{" "}
                  {item.value !== undefined && item.value > 0 && (
                    <p className="text-xs text-muted-foreground"> {formatCurrency(item.value)}</p>
                  )}
                </div>{" "}
              </Link>
            ))}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function BusinessMetricsWidget() {
  const [, navigate] = useLocation();
  const {
    data: metricsResponse,
    isLoading,
    isError: isErrorMetrics,
  } = useQuery<{ data: DashboardMetricsData }>({
    queryKey: ["/api/partner/dashboard-metrics"],
  });

  const metrics = metricsResponse?.data;

  if (isLoading) {
    return (
      <Card data-testid="card-business-metrics-loading">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <BarChart3 className="h-5 w-5" /> Business Metrics
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const metricItems = [
    {
      label: "Monthly Recurring Revenue",
      value: formatCurrency(metrics?.monthlyRecurringRevenue ?? 0),
      icon: DollarSign,
      testId: "metric-mrr",
    },
    {
      label: "Client Retention Rate",
      value: `${metrics?.clientRetentionRate ?? 0}%`,
      icon: Users,
      testId: "metric-retention",
    },
    {
      label: "Avg Deal Size",
      value: formatCurrency(metrics?.avgDealSize ?? 0),
      icon: Briefcase,
      testId: "metric-avg-deal",
    },
    {
      label: "Pipeline Forecast",
      value: formatCurrency(metrics?.pipelineForecast ?? 0),
      icon: Target,
      testId: "metric-pipeline",
    },
  ];

  const tierProgress = metrics?.nextTierProgress;

  return (
    <Card data-testid="card-business-metrics">
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <BarChart3 className="h-5 w-5" /> Business Metrics
        </CardTitle>{" "}
        <CardDescription>Key performance indicators for your partnership</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {" "}
          {metricItems.map((item) => (
            <div
              key={item.testId}
              className="p-3 rounded-lg border space-y-1"
              data-testid={item.testId}
            >
              {" "}
              <div className="flex items-center gap-2 mb-1">
                {" "}
                <item.icon className="h-4 w-4 text-muted-foreground" />{" "}
                <span className="text-xs text-muted-foreground">{item.label}</span>{" "}
              </div>{" "}
              <p className="text-lg font-bold">{item.value}</p>{" "}
            </div>
          ))}
        </div>{" "}
        {tierProgress && tierProgress.currentTier !== tierProgress.nextTier && (
          <div className="p-4 rounded-lg bg-muted/50 space-y-3">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-sm font-medium">
                {" "}
                Next Tier:{" "}
                {tierProgress.nextTier.charAt(0).toUpperCase() + tierProgress.nextTier.slice(1)}
              </span>{" "}
              <Badge variant="outline">
                {" "}
                {tierProgress.currentTier.charAt(0).toUpperCase() +
                  tierProgress.currentTier.slice(1)}{" "}
                <ArrowUpRight className="h-3 w-3 ml-1" />{" "}
              </Badge>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <div className="space-y-1">
                {" "}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  {" "}
                  <span>ARR Progress</span> <span>{tierProgress.arrProgress}%</span>{" "}
                </div>{" "}
                <Progress
                  value={tierProgress.arrProgress}
                  className="h-1.5"
                  data-testid="progress-tier-arr"
                />{" "}
              </div>{" "}
              <div className="space-y-1">
                {" "}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  {" "}
                  <span>Client Progress</span> <span>{tierProgress.clientProgress}%</span>{" "}
                </div>{" "}
                <Progress
                  value={tierProgress.clientProgress}
                  className="h-1.5"
                  data-testid="progress-tier-clients"
                />{" "}
              </div>{" "}
            </div>{" "}
            {tierProgress.requirements.length > 0 && (
              <ul className="text-xs text-muted-foreground space-y-0.5">
                {" "}
                {tierProgress.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    {" "}
                    <ChevronRight className="h-3 w-3 mt-0.5 flex-shrink-0" />{" "}
                    <span>{req}</span>{" "}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

export default function PartnerPortal() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const portalSearch = useSearch();
  // Allow external deep-links (e.g. Partner Clients sheet → "Open in Coach
  // Mode") to land directly on a specific tab via `?tab=coach`. Forces the
  // outer "Today/Metrics" tab to "metrics" since the inner tabs only render
  // there.
  const requestedTab = new URLSearchParams(portalSearch).get("tab");
  const innerTabValue: "dashboard" | "adoption" | "coach" | "branding" | undefined =
    requestedTab === "coach" ||
    requestedTab === "adoption" ||
    requestedTab === "branding" ||
    requestedTab === "dashboard"
      ? (requestedTab as "dashboard" | "adoption" | "coach" | "branding")
      : undefined;
  const outerTabValue = innerTabValue ? "metrics" : undefined;
  const { user } = useAuth();
  const isAdmin = user ? isPlatformStaff(user) : false;
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);

  const {
    data: partnersResponse,
    isLoading: partnersListLoading,
    isError: isErrorPartnersList,
  } = useQuery<{ data: ResellerPartner[] }>({
    queryKey: ["/api/reseller-partners"],
    enabled: isAdmin,
  });

  const partnersList = partnersResponse?.data || [];
  const adminViewingPartner = isAdmin && selectedPartnerId;

  const profileEndpoint = adminViewingPartner
    ? `/api/admin/partners/${selectedPartnerId}`
    : "/api/my-partner/profile";
  const submissionsEndpoint = adminViewingPartner
    ? `/api/admin/partners/${selectedPartnerId}/submissions`
    : "/api/my-partner/submissions";
  const commissionsEndpoint = adminViewingPartner
    ? `/api/admin/partners/${selectedPartnerId}/commissions`
    : "/api/my-partner/commissions";
  const statsEndpoint = adminViewingPartner
    ? `/api/admin/partners/${selectedPartnerId}/stats`
    : "/api/my-partner/stats";

  const {
    data: partner,
    isLoading: partnerLoading,
    isError: isErrorPartner,
    error: partnerError,
  } = useQuery<ResellerPartner>({
    queryKey: [profileEndpoint],
    enabled: !isAdmin || !!selectedPartnerId,
  });

  const {
    data: submissions = [],
    isLoading: submissionsLoading,
    isError: isErrorSubmissions,
  } = useQuery<ResellerClientSubmission[]>({
    queryKey: [submissionsEndpoint],
    enabled: !isAdmin || !!selectedPartnerId,
  });

  const {
    data: commissions = [],
    isLoading: commissionsLoading,
    isError: isErrorCommissions,
  } = useQuery<PartnerCommission[]>({
    queryKey: [commissionsEndpoint],
    enabled: !isAdmin || !!selectedPartnerId,
  });

  const {
    data: stats,
    isLoading: statsLoading,
    isError: isErrorStats,
  } = useQuery<PartnerStats>({
    queryKey: [statsEndpoint],
    enabled: !isAdmin || !!selectedPartnerId,
  });

  const isLoading =
    partnerLoading ||
    submissionsLoading ||
    commissionsLoading ||
    statsLoading ||
    (isAdmin && partnersListLoading);

  if (isAdmin && !selectedPartnerId) {
    return (
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-[#FFD700] rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="relative h-12 w-12 rounded-lg object-cover ring-1 ring-white/10 shadow-2xl"
                data-testid="img-halogate-logo"
              />
            </div>
            <div>
              <h1
                className="text-2xl font-bold tracking-tight text-foreground"
                data-testid="text-partner-portal-title"
              >
                Partner Selection
              </h1>
              <p className="text-primary font-medium">Platform Administration & Oversight</p>
            </div>
          </div>
          <Badge
            className="rounded-full bg-primary/20 text-primary border-primary/30 shadow-lg"
            data-testid="badge-admin-mode"
          >
            <Shield className="h-3 w-3 mr-1" /> Admin Supervision
          </Badge>
        </div>

        <PremiumCard className="glass-atlas border-border">
          <PremiumCardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/20">
                <Building2 className="h-5 w-5 text-[#FFD700]" />
              </div>
              <div>
                <PremiumCardTitle className="text-foreground">
                  Active Reseller Portfolio
                </PremiumCardTitle>
                <PremiumCardDescription className="text-muted-foreground">
                  Select a partner organization to access their command center.
                </PremiumCardDescription>
              </div>
            </div>
          </PremiumCardHeader>
          <PremiumCardContent>
            <div className="space-y-6">
              {partnersListLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-10 w-full bg-muted/30" />
                  <Skeleton className="h-4 w-48 bg-muted/30" />
                </div>
              ) : partnersList.length === 0 ? (
                <div className="text-center py-12 glass-atlas rounded-xl border border-border">
                  <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground">
                    No reseller partners are currently registered in the ecosystem.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="max-w-md">
                    <Select
                      onValueChange={(value) => setSelectedPartnerId(value)}
                      data-testid="select-partner"
                    >
                      <SelectTrigger
                        className="glass-atlas border-border focus:ring-primary h-12"
                        data-testid="select-partner-trigger"
                      >
                        <SelectValue placeholder="Identify partner for oversight..." />
                      </SelectTrigger>
                      <SelectContent className="glass-atlas border-border text-slate-200">
                        {partnersList.map((p: ResellerPartner) => (
                          <SelectItem
                            key={p.id}
                            value={String(p.id)}
                            data-testid={`select-partner-${p.id}`}
                            className="hover:bg-muted/30 focus:bg-muted/40"
                          >
                            <div className="flex items-center gap-3">
                              <Building2 className="h-4 w-4 text-primary" />
                              <span className="font-medium">{p.companyName}</span>
                              {p.tier && (
                                <Badge
                                  variant="outline"
                                  className={`ml-2 text-[10px] ${tierColors[p.tier] || tierColors.registered}`}
                                >
                                  {p.tier.toUpperCase()}
                                </Badge>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {partnersList.map((p) => (
                      <PremiumCard
                        key={p.id}
                        className="cursor-pointer hover:border-primary/50 transition-all duration-300"
                        onClick={() => setSelectedPartnerId(p.id)}
                      >
                        <PremiumCardHeader>
                          <div className="flex items-center justify-between mb-2">
                            <PremiumCardTitle className="text-base">
                              {p.companyName}
                            </PremiumCardTitle>
                            <Badge className={tierColors[p.tier || "registered"]}>
                              {p.tier?.toUpperCase()}
                            </Badge>
                          </div>
                          <PremiumCardDescription>{p.partnerType}</PremiumCardDescription>
                        </PremiumCardHeader>
                        <PremiumCardContent>
                          <div className="flex items-center justify-between text-xs pt-4 border-t border-border">
                            <span className="text-muted-foreground">System Status</span>
                            <Badge
                              variant="outline"
                              className={statusColors[p.status || "pending"]}
                            >
                              {p.status}
                            </Badge>
                          </div>
                        </PremiumCardContent>
                      </PremiumCard>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </PremiumCardContent>
        </PremiumCard>
      </div>
    );
  }

  if (partnerError && !isAdmin) {
    const errorMessage = (partnerError as Error)?.message || "";
    const isPermissionError =
      errorMessage.includes("403") ||
      errorMessage.includes("Forbidden") ||
      errorMessage.includes("insufficient permissions");

    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <div className="relative">
            {" "}
            <div className="absolute -inset-1 bg-primary/30 rounded-lg blur opacity-30" />{" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="relative h-10 w-10 rounded-lg object-cover"
              data-testid="img-halogate-logo"
            />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1
              className="text-2xl font-bold tracking-tight"
              data-testid="text-partner-portal-title"
            >
              {" "}
              Halogate Partner Portal
            </h1>{" "}
            <p className="text-muted-foreground">Manage your partnership, track submissions</p>{" "}
          </div>{" "}
        </div>{" "}
        <Card>
          {" "}
          <ErrorDisplay
            message={
              isPermissionError
                ? "The Partner Portal is exclusively for approved Halogate reseller partners. If you're interested in becoming a partner, please apply below."
                : "Failed to load partner profile. Please try again or contact support."
            }
            showApplyLink={isPermissionError}
          />{" "}
        </Card>{" "}
      </div>
    );
  }

  const pendingCommissions = stats?.pendingCommissions ?? 0;
  const approvedCommissions = stats?.approvedCommissions ?? 0;
  const paidCommissions = stats?.paidCommissions ?? 0;

  const getNextTierProgress = () => {
    if (!partner) return { arrProgress: 0, clientProgress: 0, nextTier: null, threshold: null };

    const currentTier = partner.tier as PartnerTier;
    const arr = partner.totalRevenue || 0;
    const clients = stats?.activeClients || 0;

    let nextTier: string | null = null;
    if (currentTier === "registered") nextTier = "silver";
    else if (currentTier === "silver") nextTier = "gold";
    else if (currentTier === "gold") nextTier = "platinum";

    if (!nextTier)
      return { arrProgress: 100, clientProgress: 100, nextTier: null, threshold: null };

    const threshold = tierThresholds[nextTier];
    return {
      arrProgress: Math.min(100, (arr / threshold.arr) * 100),
      clientProgress: Math.min(100, (clients / threshold.clients) * 100),
      nextTier,
      threshold,
    };
  };

  const tierProgress = getNextTierProgress();

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-[#FFD700] rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="relative h-12 w-12 rounded-lg object-cover ring-1 ring-white/10 shadow-2xl"
              data-testid="img-halogate-logo"
            />
          </div>
          <div>
            <h1
              className="text-2xl font-bold tracking-tight text-foreground"
              data-testid="text-partner-portal-title"
            >
              Atlas Command Center
            </h1>
            <p className="text-primary font-medium flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              {isAdmin && selectedPartnerId
                ? `Intelligence Feed: ${partner?.companyName || "Synching..."}`
                : "Reseller Intelligence & Portfolio Oversight"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {isAdmin && selectedPartnerId && (
            <>
              <Badge
                className="rounded-full bg-primary/20 text-primary border-primary/30"
                data-testid="badge-admin-viewing"
              >
                <Shield className="h-3 w-3 mr-1" /> Admin Supervision
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className="glass-atlas border-border hover:bg-muted/30"
                onClick={() => setSelectedPartnerId(null)}
                data-testid="button-change-partner"
              >
                <Eye className="h-4 w-4 mr-1" /> Switch Partner
              </Button>
            </>
          )}
          {partnerLoading ? (
            <Skeleton className="h-6 w-32 rounded-full bg-muted/30" />
          ) : partner ? (
            <Badge
              className={`rounded-full px-4 py-1 text-sm shadow-lg ${tierColors[partner.tier || "registered"] || tierColors.registered}`}
              data-testid="badge-partner-tier"
            >
              <Crown className="h-3.5 w-3.5 mr-2" />
              {(partner.tier || "registered").toUpperCase()} ELITE PARTNER
            </Badge>
          ) : null}
        </div>
      </div>

      <AiSynthesisPanel title="Oversight AI Predictive Intelligence" isLoading={isLoading}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-[#FFD700]" /> Yield Forecast
              </span>
              <span className="text-foreground">84% Accuracy</span>
            </div>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency((stats?.totalRevenue || 0) * 1.15)}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Projected EOY revenue based on current velocity
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Activity className="h-3 w-3 text-primary" /> Tier Velocity
              </span>
              <span className="text-foreground">Accelerating</span>
            </div>
            <GlassyProgress value={tierProgress.arrProgress} color="hsl(var(--primary))" />
            <p className="text-[10px] text-muted-foreground">
              Estimated {tierProgress.nextTier || "Max"} upgrade in 42 days
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 text-rose-500" /> Risk Radar
              </span>
              <span className="text-foreground">2 Actions Required</span>
            </div>
            <div className="flex gap-1">
              <div className="h-1.5 flex-1 rounded-full bg-rose-500/50" />
              <div className="h-1.5 flex-1 rounded-full bg-slate-700" />
              <div className="h-1.5 flex-1 rounded-full bg-slate-700" />
              <div className="h-1.5 flex-1 rounded-full bg-slate-700" />
            </div>
            <p className="text-[10px] text-muted-foreground">
              Detected churn signals in 2 qualified accounts
            </p>
          </div>
        </div>
      </AiSynthesisPanel>

      <Tabs
        defaultValue={outerTabValue ?? "today"}
        key={outerTabValue ?? "today"}
        className="w-full mb-6"
        data-testid="tabs-partner-today-metrics"
      >
        <TabsList className="grid w-full max-w-sm grid-cols-2">
          <TabsTrigger value="today" data-testid="tab-today">
            <Inbox className="h-4 w-4 mr-2" /> Today
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <BarChart3 className="h-4 w-4 mr-2" /> Metrics
          </TabsTrigger>
        </TabsList>
        <TabsContent value="today" className="mt-4 space-y-6" data-testid="tabcontent-today">
          <TodayInbox portal="partner" />
        </TabsContent>
        <TabsContent value="metrics" className="mt-4" data-testid="tabcontent-metrics">
          <Tabs
            defaultValue={innerTabValue ?? "dashboard"}
            key={innerTabValue ?? "dashboard"}
            className="space-y-8 glass-atlas rounded-2xl p-1 shadow-2xl border-border"
          >
            <TabsList
              className="bg-transparent border-b border-border rounded-none h-auto p-0 w-full justify-start gap-8 px-6 pt-2 pb-0"
              data-testid="tabs-partner-portal"
            >
              <TabsTrigger
                value="dashboard"
                className="bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none rounded-none px-2 pb-4 pt-2 font-medium transition-all"
                data-testid="tab-dashboard"
              >
                <BarChart3 className="h-4 w-4 mr-2" /> Operations
              </TabsTrigger>
              <TabsTrigger
                value="adoption"
                className="bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none rounded-none px-2 pb-4 pt-2 font-medium transition-all"
                data-testid="tab-adoption-analytics"
              >
                <Activity className="h-4 w-4 mr-2" /> Intelligence
              </TabsTrigger>
              <TabsTrigger
                value="coach"
                className="bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none rounded-none px-2 pb-4 pt-2 font-medium transition-all"
                data-testid="tab-coach-mode"
              >
                <Eye className="h-4 w-4 mr-2" /> Coach Space
              </TabsTrigger>
              {partner?.tier === "platinum" && (
                <TabsTrigger
                  value="branding"
                  className="bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none rounded-none px-2 pb-4 pt-2 font-medium transition-all"
                  data-testid="tab-branding"
                >
                  <Palette className="h-4 w-4 mr-2" /> Identity
                </TabsTrigger>
              )}
            </TabsList>
            <TabsContent value="dashboard" className="space-y-6">
              {" "}
              <PartnerOnboardingPrompt /> <PartnerArchetypeBanner /> <PartnerQuickActions />{" "}
              <PartnerJourneyProgressWidget />{" "}
              {(() => {
                const performanceData = calculatePerformanceScore(partner, stats, commissions);
                return (
                  <PartnerPerformanceArc
                    score={performanceData.totalScore}
                    trend={performanceData.trend}
                    isLoading={partnerLoading || statsLoading}
                    breakdown={{
                      tierProgressScore: performanceData.tierProgressScore,
                      activeClientsScore: performanceData.activeClientsScore,
                      commissionHealthScore: performanceData.commissionHealthScore,
                      trainingCompletionScore: performanceData.trainingCompletionScore,
                    }}
                  />
                );
              })()}
              <PipelineActionsPanel /> <BusinessMetricsWidget />{" "}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {" "}
                {partnerLoading ? (
                  <SkeletonCard />
                ) : partner ? (
                  <Card className="lg:col-span-2 hover-elevate" data-testid="card-partner-overview">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle>Partner Overview</CardTitle>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-6">
                      {" "}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {" "}
                        <div className="space-y-1">
                          {" "}
                          <p className="text-sm text-muted-foreground">Company</p>{" "}
                          <p className="font-medium" data-testid="text-company-name">
                            {partner.companyName}
                          </p>{" "}
                        </div>{" "}
                        <div className="space-y-1">
                          {" "}
                          <p className="text-sm text-muted-foreground">Partner Code</p>{" "}
                          <p className="font-mono font-medium" data-testid="text-partner-code">
                            {partner.partnerCode}
                          </p>{" "}
                        </div>{" "}
                        <div className="space-y-1">
                          {" "}
                          <p className="text-sm text-muted-foreground">Discount Rate</p>{" "}
                          <p className="font-medium" data-testid="text-discount-rate">
                            {partner.discountPercentage}%
                          </p>{" "}
                        </div>{" "}
                        <div className="space-y-1">
                          {" "}
                          <p className="text-sm text-muted-foreground">MDF Rate</p>{" "}
                          <p className="font-medium" data-testid="text-mdf-rate">
                            {partner.mdfPercentage}%
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="p-2 rounded-lg bg-primary/10">
                            {" "}
                            <DollarSign className="h-5 w-5 text-primary" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            {statsLoading ? (
                              <Skeleton className="h-8 w-24" />
                            ) : (
                              <p className="text-2xl font-bold" data-testid="text-total-revenue">
                                {" "}
                                {formatCurrency(stats?.totalRevenue || partner.totalRevenue || 0)}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">Total Revenue</p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="p-2 rounded-lg bg-blue-500/10">
                            {" "}
                            <Users className="h-5 w-5 text-blue-500" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            {statsLoading ? (
                              <Skeleton className="h-8 w-12" />
                            ) : (
                              <p className="text-2xl font-bold" data-testid="text-active-seats">
                                {" "}
                                {stats?.activeClients || 0}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">Active Clients</p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="p-2 rounded-lg bg-amber-500/10">
                            {" "}
                            <GraduationCap className="h-5 w-5 text-amber-500" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            {statsLoading ? (
                              <Skeleton className="h-8 w-12" />
                            ) : (
                              <p
                                className="text-2xl font-bold"
                                data-testid="text-certified-members"
                              >
                                {" "}
                                {stats?.certifiedMembers || partner.certifiedMembers || 0}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">Certified Members</p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                ) : (
                  <Card className="lg:col-span-2">
                    {" "}
                    <ErrorDisplay message="Partner profile not found" />{" "}
                  </Card>
                )}
                {partnerLoading ? (
                  <SkeletonCard />
                ) : partner ? (
                  <Card className="hover-elevate" data-testid="card-tier-progress">
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <CardTitle>Tier Progress</CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-6">
                      {" "}
                      <div className="flex items-center justify-center">
                        {" "}
                        <Badge
                          className={`rounded-full ${tierColors[partner.tier || "registered"] || tierColors.registered} text-lg px-4 py-2`}
                        >
                          {" "}
                          <Award className="h-4 w-4 mr-2" />{" "}
                          {(partner.tier || "registered").charAt(0).toUpperCase() +
                            (partner.tier || "registered").slice(1)}
                        </Badge>{" "}
                      </div>{" "}
                      {tierProgress.nextTier && tierProgress.threshold && (
                        <div className="space-y-4">
                          {" "}
                          <div className="space-y-2">
                            {" "}
                            <div className="flex items-center justify-between text-sm">
                              {" "}
                              <span className="text-muted-foreground">Annual Revenue</span>{" "}
                              <span className="font-medium">
                                {" "}
                                {formatCurrency(partner.totalRevenue || 0)} /{" "}
                                {formatCurrency(tierProgress.threshold.arr)}
                              </span>{" "}
                            </div>{" "}
                            <Progress
                              value={tierProgress.arrProgress}
                              className="h-2"
                              data-testid="progress-arr"
                            />{" "}
                          </div>{" "}
                          <div className="space-y-2">
                            {" "}
                            <div className="flex items-center justify-between text-sm">
                              {" "}
                              <span className="text-muted-foreground">Active Clients</span>{" "}
                              <span className="font-medium">
                                {" "}
                                {stats?.activeClients || 0} / {tierProgress.threshold.clients}
                              </span>{" "}
                            </div>{" "}
                            <Progress
                              value={tierProgress.clientProgress}
                              className="h-2"
                              data-testid="progress-clients"
                            />{" "}
                          </div>{" "}
                        </div>
                      )}
                      {!tierProgress.nextTier && (
                        <div className="text-center py-4">
                          {" "}
                          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-2" />{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            You've achieved Platinum status
                          </p>{" "}
                        </div>
                      )}
                    </CardContent>{" "}
                  </Card>
                ) : null}
              </div>{" "}
              <DealPipelineWidget />{" "}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {" "}
                <CommissionCalculatorCard /> <PartnerCertificationBadgesCard />{" "}
              </div>{" "}
              {partner && (
                <TierProgressionPanel
                  currentTier={(partner.tier as PartnerTier) || "registered"}
                  currentArr={partner.totalRevenue || 0}
                  currentClients={stats?.activeClients || 0}
                />
              )}
              {partner && !commissionsLoading && (
                <CommissionBreakdownCard
                  partner={partner}
                  commissions={commissions}
                  stats={stats}
                />
              )}
              {partner && <DealProtectionCard partner={partner} />}
              {partner && <SpecializationBadgesCard partner={partner} />}
              {partner && <PartnerTrainingAcademy partner={partner} />}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {" "}
                {partner && <MDFManagementCard partner={partner} />}
                {partner && <QBRSchedulingCard partner={partner} />}
              </div>{" "}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {" "}
                {commissionsLoading ? (
                  <SkeletonCard />
                ) : (
                  <Card className="lg:col-span-2 hover-elevate" data-testid="card-earnings-summary">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle>Earnings Summary</CardTitle>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-6">
                      {" "}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {" "}
                        <div className="text-center p-4 rounded-lg bg-amber-500/10">
                          {" "}
                          <Clock className="h-5 w-5 text-amber-500 mx-auto mb-2" />{" "}
                          <p className="text-xl font-bold" data-testid="text-pending-commissions">
                            {" "}
                            {formatCurrency(pendingCommissions)}
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">Pending</p>{" "}
                        </div>{" "}
                        <div className="text-center p-4 rounded-lg bg-blue-500/10">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-blue-500 mx-auto mb-2" />{" "}
                          <p className="text-xl font-bold" data-testid="text-approved-commissions">
                            {" "}
                            {formatCurrency(approvedCommissions)}
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">Approved</p>{" "}
                        </div>{" "}
                        <div className="text-center p-4 rounded-lg bg-green-500/10">
                          {" "}
                          <DollarSign className="h-5 w-5 text-green-500 mx-auto mb-2" />{" "}
                          <p className="text-xl font-bold" data-testid="text-paid-commissions">
                            {" "}
                            {formatCurrency(paidCommissions)}
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">Paid</p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-3">
                        {" "}
                        <h4 className="text-sm font-medium">Recent Commission History</h4>{" "}
                        <div className="space-y-2">
                          {" "}
                          {commissions.slice(0, 5).map((commission) => (
                            <div
                              key={commission.id}
                              className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                              data-testid={`row-commission-${commission.id}`}
                            >
                              {" "}
                              <div>
                                {" "}
                                <p className="font-medium text-sm">{commission.clientName}</p>{" "}
                                <p className="text-xs text-muted-foreground capitalize">
                                  {" "}
                                  {commission.commissionType}
                                </p>{" "}
                              </div>{" "}
                              <div className="flex items-center gap-3">
                                {" "}
                                <span
                                  className={`text-xs ${
                                    commission.status === "paid"
                                      ? "text-green-600 dark:text-green-400"
                                      : commission.status === "approved"
                                        ? "text-blue-600 dark:text-blue-400"
                                        : "text-amber-600 dark:text-amber-400"
                                  }`}
                                >
                                  {" "}
                                  {(commission.status || "pending").charAt(0).toUpperCase() +
                                    (commission.status || "pending").slice(1)}
                                </span>{" "}
                                <span className="font-medium">
                                  {formatCurrency(commission.commissionAmount || 0)}
                                </span>{" "}
                              </div>{" "}
                            </div>
                          ))}
                          {commissions.length === 0 && (
                            <div className="text-center py-4 text-muted-foreground">
                              {" "}
                              No commission history yet.
                            </div>
                          )}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
                <Card className="hover-elevate" data-testid="card-quick-actions">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle>Quick Actions</CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-3">
                    {" "}
                    <Button
                      asChild
                      className="w-full justify-start"
                      data-testid="button-submit-client"
                    >
                      <Link href="/partners/submit-client">
                        {" "}
                        <UserPlus className="h-4 w-4 mr-2" /> Submit New Client
                      </Link>
                    </Button>{" "}
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      data-testid="button-download-materials"
                      onClick={() => navigate("/partners/resources")}
                    >
                      {" "}
                      <Download className="h-4 w-4 mr-2" /> Download Marketing Materials
                    </Button>{" "}
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      data-testid="button-view-certifications"
                      onClick={() => navigate("/partners/certification")}
                    >
                      {" "}
                      <GraduationCap className="h-4 w-4 mr-2" /> View Certification Progress
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <Card data-testid="card-client-submissions">
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle>Client Submissions</CardTitle>{" "}
                  </div>{" "}
                  <Button asChild size="sm" data-testid="button-new-submission">
                    <Link href="/partners/submit-client">
                      {" "}
                      <UserPlus className="h-4 w-4 mr-2" /> New Submission
                    </Link>
                  </Button>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {submissionsLoading ? (
                    <div className="space-y-3">
                      {" "}
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                      ))}
                    </div>
                  ) : (
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Submission #</TableHead> <TableHead>Client Name</TableHead>{" "}
                          <TableHead>Tier</TableHead> <TableHead>Status</TableHead>{" "}
                          <TableHead className="text-right">Deal Value</TableHead>{" "}
                          <TableHead>Date</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {submissions.map((submission) => (
                          <TableRow
                            key={submission.id}
                            data-testid={`row-submission-${submission.id}`}
                          >
                            {" "}
                            <TableCell
                              className="font-mono text-sm"
                              data-testid={`text-submission-number-${submission.id}`}
                            >
                              {" "}
                              {submission.submissionNumber}
                            </TableCell>{" "}
                            <TableCell
                              className="font-medium"
                              data-testid={`text-client-name-${submission.id}`}
                            >
                              {" "}
                              {submission.clientCompanyName}
                            </TableCell>{" "}
                            <TableCell
                              className="capitalize text-sm text-muted-foreground"
                              data-testid={`text-tier-${submission.id}`}
                            >
                              {" "}
                              {submission.selectedTier}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <Badge
                                  className={`rounded-full ${statusColors[submission.status || "submitted"] || statusColors.submitted}`}
                                  data-testid={`badge-status-${submission.id}`}
                                >
                                  {" "}
                                  {statusLabels[submission.status || "submitted"] ||
                                    submission.status ||
                                    "submitted"}
                                </Badge>{" "}
                                {(submission.status === "active" ||
                                  submission.status === "provisioning") && (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full text-xs border-primary/30 text-primary"
                                    data-testid={`badge-presets-${submission.id}`}
                                  >
                                    {" "}
                                    <Sparkles className="h-3 w-3 mr-1" /> Presets Applied
                                  </Badge>
                                )}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell
                              className="text-right font-medium"
                              data-testid={`text-deal-value-${submission.id}`}
                            >
                              {" "}
                              {formatCurrency(submission.dealValue || 0)}
                            </TableCell>{" "}
                            <TableCell
                              className="text-muted-foreground"
                              data-testid={`text-date-${submission.id}`}
                            >
                              {" "}
                              {submission.createdAt
                                ? format(new Date(submission.createdAt), "MMM d, yyyy")
                                : "N/A"}
                            </TableCell>{" "}
                          </TableRow>
                        ))}
                        {submissions.length === 0 && (
                          <TableRow>
                            {" "}
                            <TableCell
                              colSpan={6}
                              className="text-center py-8 text-muted-foreground"
                            >
                              {" "}
                              No submissions yet. Submit your first client to get started.
                            </TableCell>{" "}
                          </TableRow>
                        )}
                      </TableBody>{" "}
                    </Table>
                  )}
                </CardContent>{" "}
              </Card>{" "}
            </TabsContent>{" "}
            <TabsContent value="adoption" className="space-y-6">
              {" "}
              <WorkflowAdoptionReport />{" "}
            </TabsContent>{" "}
            <TabsContent value="coach">
              {" "}
              <PartnerCoachMode />{" "}
            </TabsContent>{" "}
            {partner?.tier === "platinum" && (
              <TabsContent value="branding">
                {" "}
                <PartnerBrandingSettings />{" "}
              </TabsContent>
            )}
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}
