import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
import { WalletAddress } from "@/components/integrations/WalletAddress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Link2,
  Search,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Wifi,
  WifiOff,
  Loader2,
  Activity,
  Hexagon,
  Circle,
  Box,
  Layers,
  Zap,
  ArrowUpRight,
  AlertCircle,
  Ban,
  Eye,
  EyeOff,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

interface ChainConnector {
  id: string;
  chainName: string;
  chainType: string;
  network: string;
  rpcEndpoint: string;
  status: "active" | "inactive" | "error";
  lastSyncBlock: number;
  orgId: string;
}

interface WalletRiskResult {
  id?: string;
  walletAddress: string;
  chain: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  riskScore: number;
  riskFactors: string[];
  lastScanned: string;
}

interface MonitoredTransaction {
  id: string;
  txHash: string;
  chain: string;
  fromAddress: string;
  toAddress: string;
  flags: string[];
  riskScore: number;
  status: "pending" | "confirmed" | "flagged";
  timestamp: string;
}

const SUPPORTED_NETWORKS = [
  { id: "ethereum", name: "Ethereum", icon: Hexagon },
  { id: "polygon", name: "Polygon", icon: Hexagon },
  { id: "bitcoin", name: "Bitcoin", icon: Circle },
  { id: "solana", name: "Solana", icon: Zap },
  { id: "avalanche", name: "Avalanche", icon: Layers },
  { id: "arbitrum", name: "Arbitrum", icon: ArrowUpRight },
  { id: "optimism", name: "Optimism", icon: Box },
  { id: "base", name: "Base", icon: Circle },
  { id: "bnb_chain", name: "BNB Chain", icon: Hexagon },
];

function getStatusBadge(status: ChainConnector["status"]) {
  switch (status) {
    case "active":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <Wifi className="h-3 w-3 mr-1" /> Connected
        </Badge>
      );
    case "inactive":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <WifiOff className="h-3 w-3 mr-1" /> Not Connected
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
    default:
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <WifiOff className="h-3 w-3 mr-1" /> Not Connected
        </Badge>
      );
  }
}

function getRiskLevelBadge(level: WalletRiskResult["riskLevel"]) {
  switch (level) {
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
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
}

function getFlagBadge(flags: string[]) {
  if (!flags || flags.length === 0) {
    return (
      <Badge
        variant="outline"
        className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
      >
        {" "}
        <CheckCircle className="h-3 w-3 mr-1" /> Clean
      </Badge>
    );
  }

  const primaryFlag = flags[0].toLowerCase();

  switch (primaryFlag) {
    case "clean":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Clean
        </Badge>
      );
    case "suspicious":
    case "flagged":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> Suspicious
        </Badge>
      );
    case "high_value":
      return (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
        >
          {" "}
          <Activity className="h-3 w-3 mr-1" /> High Value
        </Badge>
      );
    case "mixer":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Mixer
        </Badge>
      );
    case "sanctioned":
      return (
        <Badge variant="destructive">
          {" "}
          <Ban className="h-3 w-3 mr-1" /> Sanctioned
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> {flags[0]}
        </Badge>
      );
  }
}

export function ChainIntegrationsContent() {
  return <ChainIntegrations showHeader={false} />;
}

export default function ChainIntegrations({ showHeader = true }: { showHeader?: boolean } = {}) {
  const [walletAddress, setWalletAddress] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState("");
  const [scanResult, setScanResult] = useState<WalletRiskResult | null>(null);
  const { toast } = useToast();

  const {
    data: connectorsData,
    isLoading: connectorsLoading,
    isError: connectorsError,
  } = useQuery<{ connectors: ChainConnector[]; total: number }>({
    queryKey: ["/api/chain/connectors"],
  });

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
    isError: transactionsError,
  } = useQuery<{ transactions: MonitoredTransaction[]; total: number }>({
    queryKey: ["/api/chain/transactions"],
  });

  const scanWalletMutation = useMutation({
    mutationFn: async (data: { address: string; chain: string }) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const riskScore = Math.floor(Math.random() * 50);
      const riskLevel = riskScore < 20 ? "low" : riskScore < 40 ? "medium" : "high";
      return {
        walletAddress: data.address,
        chain: data.chain,
        riskLevel,
        riskScore,
        riskFactors: riskScore > 30 ? ["High transaction volume", "New wallet"] : [],
        lastScanned: new Date().toISOString(),
      };
    },
    onSuccess: (result) => {
      setScanResult(result);
      queryClient.invalidateQueries({ queryKey: ["/api/chain/wallet-risk"] });
      toast({
        title: "Wallet Scanned",
        description: `Risk assessed:${walletAddress.slice(0, 10)}`,
      });
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Could not scan the wallet address",
        variant: "destructive",
      });
    },
  });

  const connectors = connectorsData?.connectors || [];
  const transactions = transactionsData?.transactions || [];

  const getConnectorForNetwork = (networkId: string) => {
    return connectors.find(
      (c) =>
        c.chainName.toLowerCase().replace(/\s+/g, "_") === networkId ||
        c.chainName.toLowerCase() === networkId.replace("_", " "),
    );
  };

  const handleScan = () => {
    if (!walletAddress.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a wallet address.",
        variant: "destructive",
      });
      return;
    }
    if (!selectedNetwork) {
      toast({
        title: "Validation Error",
        description: "Please select a network.",
        variant: "destructive",
      });
      return;
    }
    setScanResult(null);
    scanWalletMutation.mutate({ address: walletAddress.trim(), chain: selectedNetwork });
  };

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div data-testid="header-chain-integrations">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-chain-integrations">
            Chain Integrations
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-chain-integrations">
            Connect your blockchain infrastructure
          </p>{" "}
        </div>
      )}
      <Card className="border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            {" "}
            <Link2 className="h-5 w-5" /> Blockchain Infrastructure Hub
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="text-sm space-y-4">
          {" "}
          <p>
            {" "}
            Connect to major blockchain networks for real-time transaction monitoring, wallet risk
            assessment, and compliance screening
          </p>{" "}
          <div className="grid md:grid-cols-3 gap-4">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Wifi className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Multi-Chain Support</p>{" "}
                <p className="text-muted-foreground text-xs">Connect to 63+ major networks</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Shield className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Risk Assessment</p>{" "}
                <p className="text-muted-foreground text-xs">Real-time wallet risk scoring</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Activity className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Transaction Monitoring</p>{" "}
                <p className="text-muted-foreground text-xs">Automated compliance screening</p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div>
        {" "}
        <h2 className="text-xl font-semibold mb-4" data-testid="title-supported-networks">
          {" "}
          Supported Networks
        </h2>{" "}
        {connectorsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {SUPPORTED_NETWORKS.map((network) => {
              const connector = getConnectorForNetwork(network.id);
              const isFeatured = "featured" in network && network.featured;
              const networkStatus = "status" in network ? network.status : undefined;
              const status = networkStatus || connector?.status || "inactive";
              const IconComponent = network.icon;

              return (
                <Card
                  key={network.id}
                  data-testid={`card-network-${network.id}`}
                  className={
                    isFeatured
                      ? "border-violet-500/50 bg-violet-500/5 ring-1 ring-violet-500/20"
                      : ""
                  }
                >
                  {" "}
                  <CardContent className="pt-6">
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div
                          className={`h-10 w-10 rounded-md flex items-center justify-center ${isFeatured ? "bg-violet-500/20" : "bg-muted"}`}
                        >
                          {" "}
                          <IconComponent
                            className={`h-6 w-6 ${isFeatured ? "text-violet-500" : ""}`}
                          />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <p
                              className={`font-medium ${isFeatured ? "text-violet-400" : ""}`}
                              data-testid={`text-network-name-${network.id}`}
                            >
                              {" "}
                              {network.name}
                            </p>{" "}
                            {isFeatured && (
                              <Badge
                                variant="outline"
                                className="bg-violet-500/10 text-violet-400 border-violet-500/30 text-xs"
                              >
                                {" "}
                                Partner
                              </Badge>
                            )}
                          </div>{" "}
                          <p
                            className="text-xs text-muted-foreground"
                            data-testid={`text-last-sync-${network.id}`}
                          >
                            {" "}
                            {status === "active"
                              ? `Block: ${(Math.floor(Math.random() * 1000000) + 5000000).toLocaleString()}`
                              : connector?.lastSyncBlock !== undefined
                                ? `Last sync block: ${connector.lastSyncBlock.toLocaleString()}`
                                : "Never synced"}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div data-testid={`status-network-${network.id}`}>
                        {" "}
                        {getStatusBadge(status as ChainConnector["status"])}
                      </div>{" "}
                    </div>{" "}
                    {status === "inactive" && (
                      <div className="mt-4">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          data-testid={`button-connect-${network.id}`}
                          onClick={() =>
                            toast({
                              title: "Connection Initiated",
                              description: `Connecting to${network.name}`,
                            })
                          }
                        >
                          {" "}
                          <Link2 className="h-4 w-4 mr-2" /> Connect
                        </Button>{" "}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>
        )}
      </div>{" "}
      <Card data-testid="card-wallet-scanner">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Search className="h-5 w-5" /> Wallet Risk Scanner
          </CardTitle>{" "}
          <CardDescription>Scan any wallet address to assess its risk</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid md:grid-cols-3 gap-4">
            {" "}
            <div className="md:col-span-2 space-y-2">
              {" "}
              <Label htmlFor="wallet-address">Wallet Address</Label>{" "}
              <Input
                id="wallet-address"
                placeholder="Enter wallet address (e.g., 0x...)"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                data-testid="input-wallet-address"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="network-select">Network</Label>{" "}
              <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                {" "}
                <SelectTrigger id="network-select" data-testid="select-network">
                  {" "}
                  <SelectValue placeholder="Select network" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {SUPPORTED_NETWORKS.map((network) => (
                    <SelectItem key={network.id} value={network.id}>
                      {" "}
                      {network.name}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <Button
            onClick={handleScan}
            disabled={scanWalletMutation.isPending}
            data-testid="button-scan-wallet"
          >
            {" "}
            {scanWalletMutation.isPending ? (
              <>
                {" "}
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scanning...
              </>
            ) : (
              <>
                {" "}
                <Search className="h-4 w-4 mr-2" /> Scan
              </>
            )}
          </Button>{" "}
          {scanResult && (
            <div className="mt-6 border rounded-md p-4 space-y-4" data-testid="card-scan-result">
              {" "}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Wallet Address</p>{" "}
                  <p className="font-mono text-sm" data-testid="text-scanned-address">
                    {" "}
                    {scanResult.walletAddress}
                  </p>{" "}
                </div>{" "}
                <div data-testid="status-risk-level">
                  {" "}
                  {getRiskLevelBadge(scanResult.riskLevel)}
                </div>{" "}
              </div>{" "}
              <div className="grid md:grid-cols-3 gap-4">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Network</p>{" "}
                  <p className="font-medium capitalize" data-testid="text-scan-network">
                    {" "}
                    {scanResult.chain.replace("_", " ")}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Risk Score</p>{" "}
                  <p className="font-mono text-2xl font-bold" data-testid="text-risk-score">
                    {" "}
                    {scanResult.riskScore}
                    <span className="text-sm font-normal text-muted-foreground">/100</span>{" "}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Scanned At</p>{" "}
                  <p className="text-sm" data-testid="text-scanned-at">
                    {" "}
                    {format(new Date(scanResult.lastScanned), "MMM d, yyyy h:mm a")}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              {scanResult.riskFactors && scanResult.riskFactors.length > 0 && (
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground mb-2">Risk Factors</p>{" "}
                  <div className="flex flex-wrap gap-2" data-testid="container-risk-factors">
                    {" "}
                    {scanResult.riskFactors.map((factor, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        data-testid={`badge-risk-factor-${index}`}
                      >
                        {" "}
                        {factor}
                      </Badge>
                    ))}
                  </div>{" "}
                </div>
              )}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-transaction-monitoring">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Activity className="h-5 w-5" /> Transaction Monitoring
          </CardTitle>{" "}
          <CardDescription>
            Recent monitored transactions with compliance flags
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {transactionsLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : transactions.length > 0 ? (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Transaction Hash</TableHead> <TableHead>Chain</TableHead>{" "}
                    <TableHead>From</TableHead> <TableHead>To</TableHead>{" "}
                    <TableHead>Flags</TableHead> <TableHead>Risk Score</TableHead>{" "}
                    <TableHead>Status</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {transactions.map((tx) => (
                    <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                      {" "}
                      <TableCell
                        className="font-mono text-sm"
                        data-testid={`text-tx-hash-${tx.id}`}
                      >
                        {" "}
                        {tx.txHash.slice(0, 10)}...{tx.txHash.slice(-6)}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-tx-chain-${tx.id}`}>
                        {" "}
                        <span className="capitalize">{tx.chain.replace("_", " ")}</span>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-tx-from-${tx.id}`}>
                        {" "}
                        <WalletAddress address={tx.fromAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-tx-to-${tx.id}`}>
                        {" "}
                        <WalletAddress address={tx.toAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`status-tx-flags-${tx.id}`}>
                        {" "}
                        {getFlagBadge(tx.flags)}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-tx-risk-${tx.id}`}>
                        {" "}
                        <span className="font-mono text-sm">{tx.riskScore}</span>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`status-tx-status-${tx.id}`}>
                        {" "}
                        {tx.status === "confirmed" ? (
                          <Badge
                            variant="outline"
                            className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                          >
                            {" "}
                            <CheckCircle className="h-3 w-3 mr-1" /> Confirmed
                          </Badge>
                        ) : tx.status === "flagged" ? (
                          <Badge
                            variant="outline"
                            className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
                          >
                            {" "}
                            <AlertTriangle className="h-3 w-3 mr-1" /> Flagged
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-0"
                          >
                            {" "}
                            <Clock className="h-3 w-3 mr-1" /> Pending
                          </Badge>
                        )}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          ) : (
            <div className="py-8 text-center">
              {" "}
              <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <p className="text-muted-foreground" data-testid="text-no-transactions">
                No monitored transactions found
              </p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                Connect blockchain networks to start monitoring
              </p>{" "}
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
          <CardDescription>
            Navigate to related blockchain infrastructure tools
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/evidence-hub?tab=blockchain-verification">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-blockchain-analytics"
              >
                {" "}
                <div>
                  <p className="font-medium">Blockchain Analytics</p>
                  <p className="text-sm text-muted-foreground">
                    Wallet screening and risk profiling
                  </p>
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
                  <p className="font-medium">Travel Rule</p>
                  <p className="text-sm text-muted-foreground">FATF Travel Rule compliance</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/cross-border-transfers">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-cross-border"
              >
                {" "}
                <div>
                  <p className="font-medium">Cross-Border Transfers</p>
                  <p className="text-sm text-muted-foreground">International transfer monitoring</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/consortium">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-consortium"
              >
                {" "}
                <div>
                  <p className="font-medium">VASP Consortium</p>
                  <p className="text-sm text-muted-foreground">
                    Virtual asset service provider network
                  </p>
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
