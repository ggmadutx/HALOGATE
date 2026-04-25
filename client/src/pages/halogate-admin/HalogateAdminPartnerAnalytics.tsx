import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Crown,
  Target,
  Percent,
  Heart,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  formatCurrencyCents as formatCurrency,
  formatCurrencyCompact,
  commissionStatusColors,
} from "@/lib/adminUtils";
import type { ResellerPartner, PartnerCommission } from "@shared/schema";

interface PartnerAnalytics {
  totalPartners: number;
  activePartners: number;
  tierDistribution: {
    registered: number;
    silver: number;
    gold: number;
    platinum: number;
  };
  totalArr: number;
  totalCommissionsPending: number;
  totalCommissionsPaid: number;
  avgDealSize: number;
  pipelineValue: number;
}

const tierColors: Record<string, string> = {
  registered: "bg-muted text-muted-foreground",
  silver: "bg-slate-400/20 text-slate-600 dark:text-slate-300",
  gold: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  platinum: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
};

const tierThresholds: Record<string, { arr: number; clients: number }> = {
  silver: { arr: 150000, clients: 3 },
  gold: { arr: 400000, clients: 8 },
  platinum: { arr: 1000000, clients: 15 },
};

const PIPELINE_VALUE_PER_SEAT = 99900; // Value in cents

interface PartnerAnalyticsContentProps {
  showHeader?: boolean;
}

export function PartnerAnalyticsContent({ showHeader = false }: PartnerAnalyticsContentProps) {
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<string>("all");

  const {
    data: partnersResponse,
    isLoading: partnersLoading,
    isError: partnersError,
  } = useQuery<{ data: ResellerPartner[] }>({
    queryKey: ["/api/reseller-partners"],
  });
  const partners = partnersResponse?.data || [];

  const {
    data: commissionsResponse,
    isLoading: commissionsLoading,
    isError: commissionsError,
  } = useQuery<{ data: PartnerCommission[] }>({
    queryKey: ["/api/partner-commissions"],
  });
  const commissions = commissionsResponse?.data || [];

  const tierAdvancementMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/partner-tier-advancement");
      return res.json() as Promise<{ evaluated: number; advanced: number; message: string }>;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/reseller-partners"] });
      toast({
        title: "Tier Advancement Complete",
        description: data?.message || `${data?.advanced || 0} partners advanced to higher tiers.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process tier advancements.",
        variant: "destructive",
      });
    },
  });

  const analytics: PartnerAnalytics = {
    totalPartners: partners?.length || 0,
    activePartners: partners?.filter((p) => p.isActive).length || 0,
    tierDistribution: {
      registered: partners?.filter((p) => p.tier === "registered" || !p.tier).length || 0,
      silver: partners?.filter((p) => p.tier === "silver").length || 0,
      gold: partners?.filter((p) => p.tier === "gold").length || 0,
      platinum: partners?.filter((p) => p.tier === "platinum").length || 0,
    },
    totalArr: partners?.reduce((sum, p) => sum + (p.totalRevenue || 0), 0) || 0,
    totalCommissionsPending:
      commissions
        ?.filter((c) => c.status === "pending")
        .reduce((sum, c) => sum + (c.commissionAmount || 0), 0) || 0,
    totalCommissionsPaid:
      commissions
        ?.filter((c) => c.status === "paid")
        .reduce((sum, c) => sum + (c.commissionAmount || 0), 0) || 0,
    avgDealSize: commissions?.length
      ? commissions.reduce((sum, c) => sum + (c.dealValue || 0), 0) / commissions.length
      : 0,
    pipelineValue:
      partners?.reduce((sum, p) => sum + (p.activeSeats || 0) * PIPELINE_VALUE_PER_SEAT, 0) || 0,
  };

  const filteredPartners =
    selectedTier === "all" ? partners : partners?.filter((p) => p.tier === selectedTier);

  const getPartnerScore = (partner: ResellerPartner) => {
    const arr = partner.totalRevenue || 0;
    const clients = partner.activeSeats || 0;

    let score = 0;
    if (arr >= tierThresholds.platinum.arr && clients >= tierThresholds.platinum.clients)
      score = 100;
    else if (arr >= tierThresholds.gold.arr && clients >= tierThresholds.gold.clients) score = 80;
    else if (arr >= tierThresholds.silver.arr && clients >= tierThresholds.silver.clients)
      score = 60;
    else score = Math.min(40, (arr / tierThresholds.silver.arr) * 40);

    return Math.round(score);
  };

  const getNextTierProgress = (partner: ResellerPartner) => {
    const arr = partner.totalRevenue || 0;
    const clients = partner.activeSeats || 0;
    const currentTier = partner.tier || "registered";

    let nextTier: string | null = null;
    if (currentTier === "registered") nextTier = "silver";
    else if (currentTier === "silver") nextTier = "gold";
    else if (currentTier === "gold") nextTier = "platinum";

    if (!nextTier) return { arrProgress: 100, clientProgress: 100, nextTier: null };

    const threshold = tierThresholds[nextTier];
    if (!threshold) return { arrProgress: 100, clientProgress: 100, nextTier: null };

    return {
      arrProgress: Math.min(100, (arr / threshold.arr) * 100),
      clientProgress: Math.min(100, (clients / threshold.clients) * 100),
      nextTier,
    };
  };

  const isLoading = partnersLoading || commissionsLoading;
  const isError = partnersError || commissionsError;

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-muted-foreground"
        data-testid="partner-analytics-error"
      >
        {" "}
        <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load partner analytics</p>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      {showHeader ? (
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-analytics-title">
              {" "}
              Partner Analytics
            </h1>{" "}
            <p className="text-muted-foreground">Track partner performance, revenue</p>{" "}
          </div>{" "}
          <Button
            onClick={() => tierAdvancementMutation.mutate()}
            disabled={tierAdvancementMutation.isPending}
            data-testid="button-run-tier-advancement"
          >
            {" "}
            <RefreshCw
              className={`h-4 w-4 mr-2 ${tierAdvancementMutation.isPending ? "animate-spin" : ""}`}
            />{" "}
            Run Tier Advancement
          </Button>{" "}
        </div>
      ) : (
        <div className="flex justify-end">
          {" "}
          <Button
            onClick={() => tierAdvancementMutation.mutate()}
            disabled={tierAdvancementMutation.isPending}
            data-testid="button-run-tier-advancement"
          >
            {" "}
            <RefreshCw
              className={`h-4 w-4 mr-2 ${tierAdvancementMutation.isPending ? "animate-spin" : ""}`}
            />{" "}
            Run Tier Advancement
          </Button>{" "}
        </div>
      )}
      <StatGrid columns={4}>
        {" "}
        <RoundedStatCard
          label="Total Partners"
          value={analytics.totalPartners}
          subtitle={`${analytics.activePartners} active`}
          icon={Users}
          isLoading={isLoading}
          testId="card-total-partners"
        />{" "}
        <RoundedStatCard
          label="Partner ARR"
          value={formatCurrencyCompact(analytics.totalArr)}
          subtitle="From all partner deals"
          icon={DollarSign}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          isLoading={isLoading}
          testId="card-total-arr"
        />{" "}
        <RoundedStatCard
          label="Pending Commissions"
          value={formatCurrency(analytics.totalCommissionsPending)}
          subtitle={`${formatCurrency(analytics.totalCommissionsPaid)} paid to date`}
          icon={Percent}
          color="text-amber-500"
          bgColor="bg-amber-500/10"
          isLoading={isLoading}
          testId="card-pending-commissions"
        />{" "}
        <RoundedStatCard
          label="Avg Deal Size"
          value={formatCurrency(analytics.avgDealSize)}
          subtitle="Across all records"
          icon={Target}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          isLoading={isLoading}
          testId="card-avg-deal"
        />{" "}
      </StatGrid>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {" "}
        <Card className="lg:col-span-2">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle data-testid="text-distribution-title">Tier Distribution</CardTitle>{" "}
            <CardDescription>Partner distribution across tier levels</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <div className="space-y-4">
                {" "}
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : !analytics.totalPartners ? (
              <div
                className="text-center py-12 text-muted-foreground"
                data-testid="empty-tier-distribution"
              >
                {" "}
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                <p>No partner data available</p>{" "}
              </div>
            ) : (
              <div className="space-y-4">
                {" "}
                {Object.entries(analytics.tierDistribution).map(([tier, count]) => {
                  const percentage = analytics.totalPartners
                    ? (count / analytics.totalPartners) * 100
                    : 0;
                  const thresholdInfo =
                    tier !== "registered"
                      ? tierThresholds[tier as keyof typeof tierThresholds]
                      : null;
                  return (
                    <div key={tier} className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge className={tierColors[tier]}>
                            {" "}
                            {tier.charAt(0).toUpperCase() + tier.slice(1)}
                          </Badge>{" "}
                          {tier === "platinum" && <Crown className="h-4 w-4 text-purple-500" />}
                          {tier === "gold" && <Award className="h-4 w-4 text-yellow-500" />}
                        </div>{" "}
                        <div className="flex items-center gap-4">
                          {" "}
                          {thresholdInfo && (
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {formatCurrencyCompact(thresholdInfo.arr * 100)} ARR,{" "}
                              {thresholdInfo.clients}+ clients
                            </span>
                          )}
                          <span className="font-medium">{count} partners</span>{" "}
                        </div>{" "}
                      </div>{" "}
                      <Progress value={percentage} className="h-2" />{" "}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle data-testid="text-advancement-rules-title">
              Tier Advancement Rules
            </CardTitle>{" "}
            <CardDescription>Automatic promotion thresholds</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {isLoading ? (
              <div className="space-y-4">
                {" "}
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : (
              Object.entries(tierThresholds).map(([tier, { arr, clients }]) => (
                <div
                  key={tier}
                  className="p-3 rounded-md bg-muted/50 space-y-1"
                  data-testid={`card-rule-${tier}`}
                >
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge className={tierColors[tier]}>
                      {" "}
                      {tier.charAt(0).toUpperCase() + tier.slice(1)}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="text-sm text-muted-foreground">
                    {" "}
                    <p>{formatCurrencyCompact(arr * 100)}+ ARR sourced</p>{" "}
                    <p>{clients}+ active clients</p>{" "}
                  </div>{" "}
                </div>
              ))
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="scorecard" data-testid="tabs-analytics">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="scorecard" data-testid="tab-trigger-scorecard">
            Partner Scorecard
          </TabsTrigger>{" "}
          <TabsTrigger value="health" data-testid="tab-trigger-health">
            Client Health
          </TabsTrigger>{" "}
          <TabsTrigger value="commissions" data-testid="tab-trigger-commissions">
            Commission Tracking
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="scorecard" className="mt-4" data-testid="tab-content-scorecard">
          {" "}
          <Card data-testid="card-partner-scorecard">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
              {" "}
              <div>
                {" "}
                <CardTitle>Partner Scorecard</CardTitle>{" "}
                <CardDescription>
                  Performance metrics and tier advancement progress
                </CardDescription>{" "}
              </div>{" "}
              <Select value={selectedTier} onValueChange={setSelectedTier}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-tier-filter">
                  {" "}
                  <SelectValue placeholder="Filter by tier" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all" data-testid="select-item-tier-all">
                    All Tiers
                  </SelectItem>{" "}
                  <SelectItem value="registered" data-testid="select-item-tier-registered">
                    Registered
                  </SelectItem>{" "}
                  <SelectItem value="silver" data-testid="select-item-tier-silver">
                    Silver
                  </SelectItem>{" "}
                  <SelectItem value="gold" data-testid="select-item-tier-gold">
                    Gold
                  </SelectItem>{" "}
                  <SelectItem value="platinum" data-testid="select-item-tier-platinum">
                    Platinum
                  </SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : !filteredPartners?.length ? (
                <div
                  className="text-center py-12 text-muted-foreground"
                  data-testid="empty-partner-scorecard"
                >
                  {" "}
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No partners found</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Partner</TableHead> <TableHead>Current Tier</TableHead>{" "}
                      <TableHead>Score</TableHead> <TableHead>ARR Sourced</TableHead>{" "}
                      <TableHead>Active Clients</TableHead>{" "}
                      <TableHead>Next Tier Progress</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {filteredPartners?.map((partner) => {
                      const score = getPartnerScore(partner);
                      const progress = getNextTierProgress(partner);
                      return (
                        <TableRow key={partner.id} data-testid={`row-partner-${partner.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <p className="font-medium">{partner.companyName}</p>{" "}
                              <code className="text-xs text-muted-foreground">
                                {partner.partnerCode}
                              </code>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge className={tierColors[partner.tier || "registered"]}>
                              {" "}
                              {(partner.tier?.charAt(0).toUpperCase() ?? "") +
                                (partner.tier?.slice(1) ?? "") || "Registered"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="w-16">
                                {" "}
                                <Progress value={score} className="h-2" />{" "}
                              </div>{" "}
                              <span className="text-sm font-medium">{score}</span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>{formatCurrency(partner.totalRevenue || 0)}</TableCell>{" "}
                          <TableCell>{partner.activeSeats || 0}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            {progress.nextTier ? (
                              <div className="space-y-1">
                                {" "}
                                <div className="flex items-center gap-2 text-xs">
                                  {" "}
                                  <span className="w-8">ARR:</span>{" "}
                                  <Progress value={progress.arrProgress} className="h-1.5 flex-1" />{" "}
                                  <span className="w-10 text-right">
                                    {Math.round(progress.arrProgress)}%
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex items-center gap-2 text-xs">
                                  {" "}
                                  <span className="w-8">Clients:</span>{" "}
                                  <Progress
                                    value={progress.clientProgress}
                                    className="h-1.5 flex-1"
                                  />{" "}
                                  <span className="w-10 text-right">
                                    {Math.round(progress.clientProgress)}%
                                  </span>{" "}
                                </div>{" "}
                              </div>
                            ) : (
                              <Badge className="bg-purple-500/20 text-purple-600">Max Tier</Badge>
                            )}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="health" className="mt-4" data-testid="tab-content-health">
          {" "}
          <Card data-testid="card-client-health-rollup">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Heart className="h-5 w-5 text-rose-500" /> Client Health Rollup
              </CardTitle>{" "}
              <CardDescription>Aggregate health scores</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : !partners?.length ? (
                <div
                  className="text-center py-12 text-muted-foreground"
                  data-testid="empty-health-rollup"
                >
                  {" "}
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No partner data available</p>{" "}
                </div>
              ) : (
                <div className="space-y-6">
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {" "}
                    <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
                        <span className="font-semibold">Healthy</span>{" "}
                      </div>{" "}
                      <p
                        className="text-2xl font-bold text-green-600 dark:text-green-400"
                        data-testid="text-healthy-count"
                      >
                        {" "}
                        {partners.filter((p) => getPartnerScore(p) >= 70).length}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Score 70+</p>{" "}
                    </div>{" "}
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />{" "}
                        <span className="font-semibold">At Risk</span>{" "}
                      </div>{" "}
                      <p
                        className="text-2xl font-bold text-amber-600 dark:text-amber-400"
                        data-testid="text-at-risk-count"
                      >
                        {" "}
                        {
                          partners.filter(
                            (p) => getPartnerScore(p) >= 40 && getPartnerScore(p) < 70,
                          ).length
                        }
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Score 40-69</p>{" "}
                    </div>{" "}
                    <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />{" "}
                        <span className="font-semibold">Critical</span>{" "}
                      </div>{" "}
                      <p
                        className="text-2xl font-bold text-rose-600 dark:text-rose-400"
                        data-testid="text-critical-count"
                      >
                        {" "}
                        {partners.filter((p) => getPartnerScore(p) < 40).length}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Score below 40</p>{" "}
                    </div>{" "}
                    <div className="p-4 rounded-lg bg-muted/50">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <Activity className="h-5 w-5 text-muted-foreground" />{" "}
                        <span className="font-semibold">Avg Health</span>{" "}
                      </div>{" "}
                      <p className="text-2xl font-bold" data-testid="text-avg-health">
                        {" "}
                        {partners.length
                          ? Math.round(
                              partners.reduce((sum, p) => sum + getPartnerScore(p), 0) /
                                partners.length,
                            )
                          : 0}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Across all partners</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Partner</TableHead> <TableHead>Tier</TableHead>{" "}
                        <TableHead>Health Score</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>Active Clients</TableHead> <TableHead>ARR</TableHead>{" "}
                        <TableHead>Risk Indicators</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {[...partners]
                        .sort((a, b) => getPartnerScore(a) - getPartnerScore(b))
                        .map((partner) => {
                          const score = getPartnerScore(partner);
                          const isHealthy = score >= 70;
                          const isAtRisk = score >= 40 && score < 70;
                          const isCritical = score < 40;

                          const riskIndicators: string[] = [];
                          if ((partner.activeSeats || 0) < 3)
                            riskIndicators.push("Low client count");
                          if ((partner.totalRevenue || 0) < 5000000)
                            riskIndicators.push("Below revenue target");
                          if (!partner.isActive) riskIndicators.push("Inactive partner");

                          return (
                            <TableRow key={partner.id} data-testid={`row-health-${partner.id}`}>
                              {" "}
                              <TableCell>
                                {" "}
                                <div>
                                  {" "}
                                  <p className="font-medium">{partner.companyName}</p>{" "}
                                  <code className="text-xs text-muted-foreground">
                                    {partner.partnerCode}
                                  </code>{" "}
                                </div>{" "}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge className={tierColors[partner.tier || "registered"]}>
                                  {" "}
                                  {(partner.tier?.charAt(0).toUpperCase() ?? "") +
                                    (partner.tier?.slice(1) ?? "") || "Registered"}
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <div className="w-16">
                                    {" "}
                                    <Progress
                                      value={score}
                                      className={`h-2 ${
                                        isHealthy
                                          ? "[&>div]:bg-green-500"
                                          : isAtRisk
                                            ? "[&>div]:bg-amber-500"
                                            : "[&>div]:bg-rose-500"
                                      }`}
                                    />{" "}
                                  </div>{" "}
                                  <span className="text-sm font-medium">{score}</span>{" "}
                                </div>{" "}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                {isHealthy && (
                                  <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">
                                    {" "}
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Healthy
                                  </Badge>
                                )}
                                {isAtRisk && (
                                  <Badge className="bg-amber-500/20 text-amber-600 dark:text-amber-400">
                                    {" "}
                                    <AlertTriangle className="h-3 w-3 mr-1" /> At Risk
                                  </Badge>
                                )}
                                {isCritical && (
                                  <Badge className="bg-rose-500/20 text-rose-600 dark:text-rose-400">
                                    {" "}
                                    <XCircle className="h-3 w-3 mr-1" /> Critical
                                  </Badge>
                                )}
                              </TableCell>{" "}
                              <TableCell>{partner.activeSeats || 0}</TableCell>{" "}
                              <TableCell>{formatCurrency(partner.totalRevenue || 0)}</TableCell>{" "}
                              <TableCell>
                                {" "}
                                {riskIndicators.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {" "}
                                    {riskIndicators.map((indicator, i) => (
                                      <Badge key={i} variant="outline" className="text-xs">
                                        {" "}
                                        {indicator}
                                      </Badge>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground text-sm">None</span>
                                )}
                              </TableCell>{" "}
                            </TableRow>
                          );
                        })}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="commissions" className="mt-4" data-testid="tab-content-commissions">
          {" "}
          <Card data-testid="card-commission-tracking">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Commission Tracking</CardTitle>{" "}
              <CardDescription>All partner commission transactions</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {commissionsLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : !commissions?.length ? (
                <div
                  className="text-center py-12 text-muted-foreground"
                  data-testid="empty-commission-tracking"
                >
                  {" "}
                  <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No commission records yet</p>{" "}
                  <p className="text-sm">
                    Commissions will appear here when partners close deals
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Partner</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Client</TableHead> <TableHead>Deal Value</TableHead>{" "}
                      <TableHead>Rate</TableHead> <TableHead>Commission</TableHead>{" "}
                      <TableHead>Status</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {commissions.map((commission) => (
                      <TableRow key={commission.id} data-testid={`row-commission-${commission.id}`}>
                        {" "}
                        <TableCell>
                          {" "}
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {" "}
                            {commission.partnerCode}
                          </code>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline"> {commission.commissionType}</Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>{commission.clientName || "-"}</TableCell>{" "}
                        <TableCell>{formatCurrency(commission.dealValue)}</TableCell>{" "}
                        <TableCell>{commission.commissionRate}%</TableCell>{" "}
                        <TableCell className="font-medium">
                          {" "}
                          {formatCurrency(commission.commissionAmount)}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge className={commissionStatusColors[commission.status || "pending"]}>
                            {" "}
                            {(commission.status || "pending").charAt(0).toUpperCase() +
                              (commission.status || "pending").slice(1)}
                          </Badge>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export default function HalogateAdminPartnerAnalytics() {
  return <PartnerAnalyticsContent showHeader />;
}
