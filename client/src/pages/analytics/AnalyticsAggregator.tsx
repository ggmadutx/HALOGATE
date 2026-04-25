import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { WalletAddress } from "@/components/integrations/WalletAddress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Search,
  Activity,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2,
  Wifi,
  WifiOff,
  Ban,
  AlertCircle,
  Skull,
  Shuffle,
  Lock,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";

interface AnalyticsProvider {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "error";
  dailyQueriesUsed: number;
  dailyQueriesLimit: number;
  lastSyncAt: string | null;
  orgId: string;
}

interface WalletScore {
  id: string;
  walletAddress: string;
  chain: string;
  chainalysisScore: number | null;
  ellipticScore: number | null;
  trmLabsScore: number | null;
  scorechainScore: number | null;
  unifiedScore: number;
  riskCategory: "low" | "medium" | "high" | "critical";
  sanctionsFlag: boolean;
  darknetExposure: boolean;
  mixerExposure: boolean;
  ransomwareExposure: boolean;
  scannedAt: string;
}

function getStatusBadge(status: AnalyticsProvider["status"]) {
  switch (status) {
    case "connected":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <Wifi className="h-3 w-3 mr-1" /> Connected
        </Badge>
      );
    case "disconnected":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <WifiOff className="h-3 w-3 mr-1" /> Disconnected
        </Badge>
      );
    case "error":
      return (
        <Badge
          variant="outline"
          className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Error
        </Badge>
      );
  }
}

function getRiskBadge(category: WalletScore["riskCategory"]) {
  switch (category) {
    case "low":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Low
        </Badge>
      );
    case "medium":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> Medium
        </Badge>
      );
    case "high":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> High
        </Badge>
      );
    case "critical":
      return (
        <Badge variant="destructive">
          {" "}
          <Ban className="h-3 w-3 mr-1" /> Critical
        </Badge>
      );
  }
}

export default function AnalyticsAggregator() {
  const [searchAddress, setSearchAddress] = useState("");
  const { toast } = useToast();

  const {
    data: providersResponse,
    isLoading: providersLoading,
    isError: providersError,
  } = useQuery<{ data: AnalyticsProvider[]; pagination: any }>({
    queryKey: ["/api/analytics/providers"],
  });

  const providersData = {
    providers: providersResponse?.data || [],
    total: providersResponse?.pagination?.totalCount || 0,
  };

  const {
    data: walletScoresResponse,
    isLoading: scoresLoading,
    isError: scoresError,
  } = useQuery<{ data: WalletScore[]; pagination: any }>({
    queryKey: ["/api/analytics/wallet-scores"],
  });

  const walletScoresData = {
    scores: walletScoresResponse?.data || [],
    total: walletScoresResponse?.pagination?.totalCount || 0,
  };

  const scanMutation = useMutation({
    mutationFn: async (address: string) => {
      const response = await apiRequest("POST", "/api/analytics/wallet-scores/scan", { address });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/wallet-scores"] });
      toast({
        title: "Wallet Scanned",
        description: "Risk assessment completed across all providers.",
      });
      setSearchAddress("");
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Could not scan wallet address. Please try again.",
        variant: "destructive",
      });
    },
  });

  const providers = providersData?.providers || [];
  const walletScores = walletScoresData?.scores || [];

  const connectedProviders = providers.filter((p) => p.status === "connected").length;
  const totalWalletsScored = walletScores.length;
  const sanctionedWallets = walletScores.filter((w) => w.sanctionsFlag).length;

  const handleSearch = () => {
    if (!searchAddress.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a wallet address.",
        variant: "destructive",
      });
      return;
    }
    scanMutation.mutate(searchAddress.trim());
  };

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-analytics-aggregator">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="title-analytics-aggregator">
          {" "}
          Blockchain Analytics Aggregator
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-analytics-aggregator">
          Multi-provider orchestration for wallet risk assessment
        </p>{" "}
      </div>{" "}
      <StatGrid columns={3}>
        {" "}
        <RoundedStatCard
          label="Connected Providers"
          value={connectedProviders}
          subtitle={`of ${providers.length} configured`}
          icon={Activity}
          testId="stat-connected-providers"
        />{" "}
        <RoundedStatCard
          label="Wallets Scored"
          value={totalWalletsScored}
          subtitle="Total assessments"
          icon={Shield}
          testId="stat-wallets-scored"
        />{" "}
        <RoundedStatCard
          label="Sanctioned Wallets"
          value={sanctionedWallets}
          subtitle="Flagged addresses"
          icon={Ban}
          color="text-red-600 dark:text-red-400"
          bgColor="bg-red-500/10"
          testId="stat-sanctioned-wallets"
        />{" "}
      </StatGrid>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Activity className="h-5 w-5" /> Analytics Providers
          </CardTitle>{" "}
          <CardDescription>
            Connected blockchain analytics services — view provider status, query limits, and sync
            health
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {providersLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {" "}
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : providers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Activity className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No providers configured</p>{" "}
              <p className="text-xs mt-1">Add analytics providers to begin wallet screening</p>{" "}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {" "}
              {providers.map((provider) => (
                <div
                  key={provider.id}
                  className="p-4 rounded-md border bg-card/50"
                  data-testid={`card-provider-${provider.id}`}
                >
                  {" "}
                  <div className="flex items-center justify-between mb-3">
                    {" "}
                    <span className="font-medium text-sm">{provider.name}</span>{" "}
                    {getStatusBadge(provider.status)}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex justify-between text-xs text-muted-foreground">
                      {" "}
                      <span>Daily Queries</span>{" "}
                      <span className="font-medium">
                        {" "}
                        {provider.dailyQueriesUsed} / {provider.dailyQueriesLimit}
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={(provider.dailyQueriesUsed / provider.dailyQueriesLimit) * 100}
                      className="h-2"
                    />{" "}
                    <p className="text-xs text-muted-foreground">
                      {" "}
                      Last sync:{" "}
                      {provider.lastSyncAt
                        ? format(new Date(provider.lastSyncAt), "MMM d, HH:mm")
                        : "Never"}
                    </p>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Search className="h-5 w-5" /> Unified Wallet Risk Search
          </CardTitle>{" "}
          <CardDescription>
            Search any wallet address across all connected providers to get a unified risk score
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex gap-3">
            {" "}
            <Input
              placeholder="Enter wallet address (0x...)"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              className="flex-1"
              data-testid="input-wallet-search"
            />{" "}
            <Button
              onClick={handleSearch}
              disabled={scanMutation.isPending}
              data-testid="button-search-wallet"
            >
              {" "}
              {scanMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Scan
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Wallet Risk Scores</CardTitle>{" "}
          <CardDescription>
            Aggregated risk assessments from all connected analytics providers — compare scores and
            identify flagged wallets
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {scoresLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : walletScores.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No wallet scores yet</p>{" "}
              <p className="text-xs mt-1">Search a wallet address to begin</p>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Wallet</TableHead> <TableHead>Chain</TableHead>{" "}
                    <TableHead className="text-center">Chainalysis</TableHead>{" "}
                    <TableHead className="text-center">Elliptic</TableHead>{" "}
                    <TableHead className="text-center">TRM Labs</TableHead>{" "}
                    <TableHead className="text-center">Scorechain</TableHead>{" "}
                    <TableHead className="text-center">Unified</TableHead>{" "}
                    <TableHead>Risk</TableHead> <TableHead>Flags</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {walletScores.map((score) => (
                    <TableRow key={score.id} data-testid={`row-wallet-${score.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <WalletAddress address={score.walletAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary">{score.chain}</Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        {" "}
                        {score.chainalysisScore !== null ? score.chainalysisScore : "-"}
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        {" "}
                        {score.ellipticScore !== null ? score.ellipticScore : "-"}
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        {" "}
                        {score.trmLabsScore !== null ? score.trmLabsScore : "-"}
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        {" "}
                        {score.scorechainScore !== null ? score.scorechainScore : "-"}
                      </TableCell>{" "}
                      <TableCell className="text-center font-bold"> {score.unifiedScore}</TableCell>{" "}
                      <TableCell>{getRiskBadge(score.riskCategory)}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex gap-1 flex-wrap">
                          {" "}
                          {score.sanctionsFlag && (
                            <Badge
                              variant="destructive"
                              className="text-xs"
                              data-testid={`flag-sanctions-${score.id}`}
                            >
                              {" "}
                              <Ban className="h-3 w-3 mr-1" /> Sanctions
                            </Badge>
                          )}
                          {score.darknetExposure && (
                            <Badge
                              variant="outline"
                              className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0 text-xs"
                              data-testid={`flag-darknet-${score.id}`}
                            >
                              {" "}
                              <Skull className="h-3 w-3 mr-1" /> Darknet
                            </Badge>
                          )}
                          {score.mixerExposure && (
                            <Badge
                              variant="outline"
                              className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0 text-xs"
                              data-testid={`flag-mixer-${score.id}`}
                            >
                              {" "}
                              <Shuffle className="h-3 w-3 mr-1" /> Mixer
                            </Badge>
                          )}
                          {score.ransomwareExposure && (
                            <Badge
                              variant="outline"
                              className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0 text-xs"
                              data-testid={`flag-ransomware-${score.id}`}
                            >
                              {" "}
                              <Lock className="h-3 w-3 mr-1" /> Ransomware
                            </Badge>
                          )}
                          {!score.sanctionsFlag &&
                            !score.darknetExposure &&
                            !score.mixerExposure &&
                            !score.ransomwareExposure && (
                              <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs"
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> Clean
                              </Badge>
                            )}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related blockchain compliance tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/blockchain-analytics">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-blockchain-analytics"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Blockchain Analytics</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Monitor on-chain transactions and wallet risk profiles
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/chain-integrations">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-chain-integrations"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Chain Integrations</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Connect to blockchain networks and configure data sources
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/l2-bridge-monitoring">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-l2-bridge-monitoring"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">L2 Bridge Monitoring</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Track Layer 2 bridge transactions for cross-chain compliance risks
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/travel-rule">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-travel-rule"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Travel Rule</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Manage FATF Travel Rule compliance for crypto transfers over threshold amounts
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
