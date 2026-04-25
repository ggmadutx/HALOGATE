import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { WalletAddress } from "@/components/integrations/WalletAddress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  Shield,
  AlertTriangle,
  CheckCircle,
  Link2,
  RefreshCw,
  Activity,
  Wallet,
  AlertCircle,
  Ban,
  Clock,
  Check,
  XCircle,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

interface BlockchainIntegration {
  id: string;
  provider: string;
  status: "connected" | "disconnected" | "error";
  apiKeyConfigured: boolean;
  lastSyncAt: string | null;
  orgProfileId: string;
}

interface WalletProfile {
  id: string;
  walletAddress: string;
  blockchain: string;
  riskLevel: "low" | "medium" | "high" | "severe" | "sanctioned";
  riskScore: number;
  labels: string[];
  lastScanned: string | null;
  sanctionsHit: boolean;
  orgProfileId: string;
}

interface RiskEvent {
  id: string;
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  transactionHash: string | null;
  ruleTriggered: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  acknowledgedBy: string | null;
  walletProfileId: string;
  createdAt: string;
}

const PROVIDERS = [
  { value: "chainalysis", label: "Chainalysis" },
  { value: "elliptic", label: "Elliptic" },
  { value: "trm_labs", label: "TRM Labs" },
  { value: "cipher_trace", label: "CipherTrace" },
  { value: "scorechain", label: "Scorechain" },
];

const BLOCKCHAINS = [
  { value: "ethereum", label: "Ethereum" },
  { value: "bitcoin", label: "Bitcoin" },
  { value: "polygon", label: "Polygon" },
  { value: "solana", label: "Solana" },
  { value: "arbitrum", label: "Arbitrum" },
  { value: "optimism", label: "Optimism" },
  { value: "avalanche", label: "Avalanche" },
  { value: "bnb_chain", label: "BNB Chain" },
];

function getRiskLevelBadge(level: WalletProfile["riskLevel"]) {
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
    case "severe":
      return (
        <Badge
          variant="outline"
          className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
        >
          {" "}
          <XCircle className="h-3 w-3 mr-1" /> Severe
        </Badge>
      );
    case "sanctioned":
      return (
        <Badge variant="destructive" className="font-bold">
          {" "}
          <Ban className="h-3 w-3 mr-1" /> Sanctioned
        </Badge>
      );
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
}

function getSeverityBadge(severity: RiskEvent["severity"]) {
  switch (severity) {
    case "low":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          Low
        </Badge>
      );
    case "medium":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          Medium
        </Badge>
      );
    case "high":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          {" "}
          High
        </Badge>
      );
    case "critical":
      return <Badge variant="destructive"> Critical</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
}

function getProviderIcon(provider: string) {
  return <Shield className="h-6 w-6" />;
}

export function BlockchainAnalyticsContent() {
  return <BlockchainAnalytics showHeader={false} />;
}

export default function BlockchainAnalytics({ showHeader = true }: { showHeader?: boolean } = {}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [showAddIntegrationDialog, setShowAddIntegrationDialog] = useState(false);
  const [showAddWalletDialog, setShowAddWalletDialog] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [newWalletAddress, setNewWalletAddress] = useState("");
  const [newWalletBlockchain, setNewWalletBlockchain] = useState("");
  const { toast } = useToast();
  const { user } = useAuth();
  const orgProfileId = user?.orgProfileId || "";

  const {
    data: integrations,
    isLoading: integrationsLoading,
    isError: integrationsError,
  } = useQuery<BlockchainIntegration[]>({
    queryKey: ["/api/blockchain/integrations", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const {
    data: wallets,
    isLoading: walletsLoading,
    isError: walletsError,
  } = useQuery<WalletProfile[]>({
    queryKey: ["/api/blockchain/wallets", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const {
    data: riskEvents,
    isLoading: eventsLoading,
    isError: eventsError,
  } = useQuery<RiskEvent[]>({
    queryKey: ["/api/blockchain/risk-events", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const addIntegrationMutation = useMutation({
    mutationFn: async (provider: string) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { id: `int-${Date.now()}`, provider, status: "connected", orgProfileId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/integrations"] });
      setShowAddIntegrationDialog(false);
      setSelectedProvider("");
      toast({
        title: "Integration Added",
        description: "The blockchain analytics provider has been configured",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Add Integration",
        description: "Could not add the integration. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addWalletMutation = useMutation({
    mutationFn: async (data: { walletAddress: string; blockchain: string }) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        id: `wallet-${Date.now()}`,
        ...data,
        riskLevel: "low",
        riskScore: 15,
        labels: [],
        sanctionsHit: false,
        orgProfileId,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/wallets"] });
      setShowAddWalletDialog(false);
      setNewWalletAddress("");
      setNewWalletBlockchain("");
      toast({
        title: "Wallet Added",
        description: "The wallet has been added for monitoring.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Add Wallet",
        description: "Could not add the wallet. Please try again.",
        variant: "destructive",
      });
    },
  });

  const scanWalletMutation = useMutation({
    mutationFn: async (walletId: string) => {
      const res = await fetch(`/api/blockchain/wallets/${walletId}/scan`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || body.error || "Scan failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/risk-events"] });
      toast({
        title: "Scan Complete",
        description: "Wallet risk assessment updated.",
      });
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Could not scan the wallet. Please try again.",
        variant: "destructive",
      });
    },
  });

  const acknowledgeEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 400));
      return { eventId, acknowledged: true, acknowledgedAt: new Date().toISOString() };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/risk-events"] });
      toast({
        title: "Event Acknowledged",
        description: "The risk event has been marked as acknowledged.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Acknowledge",
        description: "Could not acknowledge the event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredWallets = wallets?.filter(
    (wallet) =>
      wallet.walletAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wallet.blockchain.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredEvents = riskEvents?.filter(
    (event) => severityFilter === "all" || event.severity === severityFilter,
  );

  const connectedIntegrations = integrations?.filter((i) => i.status === "connected") || [];

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Blockchain Analytics</h1>{" "}
          <p className="text-muted-foreground mt-1">Monitor wallet risk profiles</p>{" "}
        </div>
      )}
      <Card className="border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            {" "}
            <Shield className="h-5 w-5" /> Blockchain Risk Intelligence
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="text-sm space-y-4">
          {" "}
          <p>
            {" "}
            Connect to leading blockchain analytics providers to screen wallet addresses, detect
            sanctions exposure, and monitor transaction risk
          </p>{" "}
          <div className="grid md:grid-cols-3 gap-4">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Link2 className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Provider Integration</p>{" "}
                <p className="text-muted-foreground text-xs">
                  Connect Chainalysis, Elliptic, TRM Labs
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Wallet className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Wallet Screening</p>{" "}
                <p className="text-muted-foreground text-xs">
                  Risk scoring and sanctions detection
                </p>{" "}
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
                <p className="font-medium">Real-time Alerts</p>{" "}
                <p className="text-muted-foreground text-xs">
                  Monitor risk events and policy violations
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div>
        {" "}
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          {" "}
          <h2 className="text-xl font-semibold">Analytics Integrations</h2>{" "}
          <Button
            onClick={() => setShowAddIntegrationDialog(true)}
            data-testid="button-add-integration"
          >
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Integration
          </Button>{" "}
        </div>{" "}
        {integrationsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : integrations && integrations.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {integrations.map((integration) => (
              <Card key={integration.id} data-testid={`card-integration-${integration.id}`}>
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-start justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                        {" "}
                        {getProviderIcon(integration.provider)}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="font-medium capitalize">
                          {" "}
                          {PROVIDERS.find((p) => p.value === integration.provider)?.label ||
                            integration.provider}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          {integration.lastSyncAt
                            ? `Last sync: ${format(new Date(integration.lastSyncAt), "MMM d, h:mm a")}`
                            : "Never synced"}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Badge
                      variant="outline"
                      className={
                        integration.status === "connected"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                          : integration.status === "error"
                            ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
                      }
                      data-testid={`status-integration-${integration.id}`}
                    >
                      {" "}
                      {integration.status === "connected" && (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      )}
                      {integration.status === "error" && <XCircle className="h-3 w-3 mr-1" />}
                      {integration.status === "disconnected" && <Clock className="h-3 w-3 mr-1" />}
                      {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            {" "}
            <CardContent className="py-8 text-center">
              {" "}
              <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <p className="text-muted-foreground">No integrations configured</p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                Connect a blockchain analytics provider to start
              </p>{" "}
            </CardContent>{" "}
          </Card>
        )}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle>Wallet Profiles</CardTitle>{" "}
            <CardDescription>
              Monitored wallet addresses with risk assessments — track exposure to sanctioned
              entities, mixers, and high-risk activity
            </CardDescription>{" "}
          </div>{" "}
          <Button onClick={() => setShowAddWalletDialog(true)} data-testid="button-add-wallet">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Wallet
          </Button>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="mb-4">
            {" "}
            <div className="relative">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search by wallet address or blockchain..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-wallets"
              />{" "}
            </div>{" "}
          </div>{" "}
          {walletsLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredWallets && filteredWallets.length > 0 ? (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Wallet Address</TableHead> <TableHead>Blockchain</TableHead>{" "}
                    <TableHead>Risk Level</TableHead> <TableHead>Risk Score</TableHead>{" "}
                    <TableHead>Labels</TableHead> <TableHead>Last Scanned</TableHead>{" "}
                    <TableHead>Sanctions Hit</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredWallets.map((wallet) => (
                    <TableRow key={wallet.id} data-testid={`row-wallet-${wallet.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <WalletAddress address={wallet.walletAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <span className="capitalize">
                          {wallet.blockchain.replace("_", " ")}
                        </span>{" "}
                      </TableCell>{" "}
                      <TableCell>{getRiskLevelBadge(wallet.riskLevel)}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <span className="font-mono text-sm">{wallet.riskScore}</span>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex flex-wrap gap-1">
                          {" "}
                          {wallet.labels.slice(0, 2).map((label) => (
                            <Badge key={label} variant="secondary" className="text-xs">
                              {" "}
                              {label}
                            </Badge>
                          ))}
                          {wallet.labels.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              +{wallet.labels.length - 2}
                            </Badge>
                          )}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-sm text-muted-foreground">
                        {" "}
                        {wallet.lastScanned
                          ? format(new Date(wallet.lastScanned), "MMM d, yyyy h:mm a")
                          : "Never"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {wallet.sanctionsHit ? (
                          <Badge variant="destructive">
                            {" "}
                            <Ban className="h-3 w-3 mr-1" /> Yes
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                          >
                            {" "}
                            <CheckCircle className="h-3 w-3 mr-1" /> No
                          </Badge>
                        )}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => scanWalletMutation.mutate(wallet.id)}
                          disabled={scanWalletMutation.isPending}
                          data-testid={`button-scan-wallet-${wallet.id}`}
                        >
                          {" "}
                          <RefreshCw
                            className={`h-4 w-4 mr-1 ${scanWalletMutation.isPending ? "animate-spin" : ""}`}
                          />{" "}
                          Scan
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          ) : (
            <div className="py-8 text-center">
              {" "}
              <Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <p className="text-muted-foreground">No wallet profiles found</p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                {" "}
                Add wallets to monitor their risk profiles
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle>Risk Events Feed</CardTitle>{" "}
            <CardDescription>
              Recent risk alerts and policy violations — address compliance threats before they
              escalate to regulatory action
            </CardDescription>{" "}
          </div>{" "}
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            {" "}
            <SelectTrigger className="w-40" data-testid="select-severity-filter">
              {" "}
              <SelectValue placeholder="Filter by severity" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Severities</SelectItem>{" "}
              <SelectItem value="low">Low</SelectItem>{" "}
              <SelectItem value="medium">Medium</SelectItem>{" "}
              <SelectItem value="high">High</SelectItem>{" "}
              <SelectItem value="critical">Critical</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {eventsLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : filteredEvents && filteredEvents.length > 0 ? (
            <div className="space-y-4">
              {" "}
              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className="border rounded-md p-4"
                  data-testid={`card-risk-event-${event.id}`}
                >
                  {" "}
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    {" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        {" "}
                        {getSeverityBadge(event.severity)}
                        <h4 className="font-medium">{event.title}</h4>{" "}
                        {event.acknowledged && (
                          <Badge
                            variant="outline"
                            className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-0"
                          >
                            {" "}
                            <Check className="h-3 w-3 mr-1" /> Acknowledged
                          </Badge>
                        )}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground mb-2"> {event.description}</p>{" "}
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        {" "}
                        {event.transactionHash && (
                          <span className="flex items-center gap-1">
                            {" "}
                            <span className="font-medium">TX:</span>{" "}
                            <code className="font-mono">
                              {" "}
                              {event.transactionHash.slice(0, 10)}...
                              {event.transactionHash.slice(-8)}
                            </code>{" "}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          {" "}
                          <span className="font-medium">Rule:</span> {event.ruleTriggered}
                        </span>{" "}
                        <span className="flex items-center gap-1">
                          {" "}
                          <span className="font-medium">Time:</span>{" "}
                          {format(new Date(event.createdAt), "MMM d, h:mm a")}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    {!event.acknowledged && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => acknowledgeEventMutation.mutate(event.id)}
                        disabled={acknowledgeEventMutation.isPending}
                        data-testid={`button-acknowledge-event-${event.id}`}
                      >
                        {" "}
                        <Check className="h-4 w-4 mr-1" /> Acknowledge
                      </Button>
                    )}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              {" "}
              <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <p className="text-muted-foreground">No risk events found</p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                {" "}
                {severityFilter !== "all"
                  ? "Try adjusting your severity filter"
                  : "Risk events will appear here when detected"}
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={showAddIntegrationDialog} onOpenChange={setShowAddIntegrationDialog}>
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Analytics Integration</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Connect a blockchain analytics provider to enable wallet screening and risk
              monitoring.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="py-4">
            {" "}
            <Label htmlFor="provider">Analytics Provider</Label>{" "}
            <Select value={selectedProvider} onValueChange={setSelectedProvider}>
              {" "}
              <SelectTrigger className="mt-2" data-testid="select-provider">
                {" "}
                <SelectValue placeholder="Select a provider" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {PROVIDERS.map((provider) => (
                  <SelectItem key={provider.value} value={provider.value}>
                    {" "}
                    {provider.label}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setShowAddIntegrationDialog(false)}
              data-testid="button-cancel-add-integration"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={() => addIntegrationMutation.mutate(selectedProvider)}
              disabled={!selectedProvider || addIntegrationMutation.isPending}
              data-testid="button-confirm-add-integration"
            >
              {" "}
              {addIntegrationMutation.isPending ? "Adding..." : "Add Integration"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={showAddWalletDialog} onOpenChange={setShowAddWalletDialog}>
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Wallet for Monitoring</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Enter a wallet address to add it to your monitoring list.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div>
              {" "}
              <Label htmlFor="wallet-address">Wallet Address</Label>{" "}
              <Input
                id="wallet-address"
                placeholder="0x..."
                value={newWalletAddress}
                onChange={(e) => setNewWalletAddress(e.target.value)}
                className="mt-2"
                data-testid="input-wallet-address"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="blockchain">Blockchain</Label>{" "}
              <Select value={newWalletBlockchain} onValueChange={setNewWalletBlockchain}>
                {" "}
                <SelectTrigger className="mt-2" data-testid="select-blockchain">
                  {" "}
                  <SelectValue placeholder="Select blockchain" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {BLOCKCHAINS.map((chain) => (
                    <SelectItem key={chain.value} value={chain.value}>
                      {" "}
                      {chain.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setShowAddWalletDialog(false)}
              data-testid="button-cancel-add-wallet"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={() =>
                addWalletMutation.mutate({
                  walletAddress: newWalletAddress,
                  blockchain: newWalletBlockchain,
                })
              }
              disabled={!newWalletAddress || !newWalletBlockchain || addWalletMutation.isPending}
              data-testid="button-confirm-add-wallet"
            >
              {" "}
              {addWalletMutation.isPending ? "Adding..." : "Add Wallet"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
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
            <Link href="/crypto-shredding">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-crypto-shredding"
              >
                {" "}
                <div>
                  <p className="font-medium">Crypto-Shredding</p>
                  <p className="text-sm text-muted-foreground">
                    Cryptographically destroy personal data while maintaining blockchain integrity
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/evidence-hub?tab=blockchain-verification">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-chain-integrations"
              >
                {" "}
                <div>
                  <p className="font-medium">Chain Integrations</p>
                  <p className="text-sm text-muted-foreground">
                    Connect to blockchain networks and configure compliance data sources
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/analytics-aggregator">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-analytics-aggregator"
              >
                {" "}
                <div>
                  <p className="font-medium">Analytics Aggregator</p>
                  <p className="text-sm text-muted-foreground">
                    Cross-chain analytics combining on-chain and off-chain compliance data
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/l2-bridge-monitoring">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-l2-bridge"
              >
                {" "}
                <div>
                  <p className="font-medium">L2 Bridge Monitoring</p>
                  <p className="text-sm text-muted-foreground">
                    Monitor Layer 2 bridge transactions for cross-chain compliance risks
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
