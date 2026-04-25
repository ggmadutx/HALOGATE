import { useQuery } from "@tanstack/react-query";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Link2,
  Database,
  Activity,
  Hash,
  RefreshCw,
  XCircle,
  Layers,
  Filter,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useState, useMemo } from "react";

interface NetworkHealth {
  network: string;
  status: "healthy" | "degraded" | "down";
  latency?: number;
  lastBlock?: number;
}

interface ChainHealthData {
  networks: NetworkHealth[];
  totalActive: number;
  recommendedNetwork: string;
}

interface EvidenceRecord {
  id: string;
  network: string;
  evidenceType: string;
  dataHash: string;
  blockNumber?: number;
  complianceUse: string[];
  createdAt: string;
  isVerified: boolean;
}

interface RecentEvidenceResponse {
  evidence: EvidenceRecord[];
  count: number;
}

function getNetworkDisplayName(network: string): string {
  const names: Record<string, string> = {
    "ethereum-mainnet": "Ethereum",
    "ethereum-sepolia": "Sepolia",
    "polygon-mainnet": "Polygon",
    "polygon-amoy": "Amoy",
    "bitcoin-mainnet": "Bitcoin",
    "bitcoin-testnet": "BTC Testnet",
    "solana-mainnet": "Solana",
    "solana-devnet": "Solana Dev",
    "arbitrum-mainnet": "Arbitrum",
    "base-mainnet": "Base",
    "avalanche-mainnet": "Avalanche",
  };
  return names[network] || network;
}

function getNetworkSymbol(network: string): string {
  const symbols: Record<string, string> = {
    "ethereum-mainnet": "ETH",
    "ethereum-sepolia": "ETH",
    "polygon-mainnet": "MATIC",
    "polygon-amoy": "MATIC",
    "bitcoin-mainnet": "BTC",
    "bitcoin-testnet": "tBTC",
    "solana-mainnet": "SOL",
    "solana-devnet": "SOL",
    "arbitrum-mainnet": "ARB",
    "base-mainnet": "BASE",
    "avalanche-mainnet": "AVAX",
  };
  return symbols[network] || "?";
}

function formatTimestamp(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

function VerificationBadge({ isVerified }: { isVerified: boolean }) {
  if (isVerified) {
    return (
      <Badge
        className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30"
        data-testid="badge-verified"
      >
        {" "}
        <CheckCircle2 className="h-3 w-3 mr-1" /> Verified
      </Badge>
    );
  }
  return (
    <Badge
      className="bg-amber-500/20 text-amber-500 border-amber-500/30"
      data-testid="badge-pending"
    >
      {" "}
      <Clock className="h-3 w-3 mr-1" /> Pending
    </Badge>
  );
}

function NetworkStatusIndicator({ status }: { status: "healthy" | "degraded" | "down" }) {
  const statusConfig = {
    healthy: { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500" },
    degraded: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500" },
    down: { icon: XCircle, color: "text-red-500", bg: "bg-red-500" },
  };
  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      {" "}
      <div className={cn("w-2 h-2 rounded-full", config.bg)} />{" "}
      <span className={cn("text-xs capitalize", config.color)}>{status}</span>{" "}
    </div>
  );
}

function EvidenceCard({ evidence }: { evidence: EvidenceRecord }) {
  return (
    <Card className="hover-elevate" data-testid={`evidence-card-${evidence.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-start justify-between gap-4 mb-3">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center",
                evidence.isVerified ? "bg-emerald-500/20" : "bg-muted",
              )}
            >
              {" "}
              {evidence.isVerified ? (
                <Shield className="h-5 w-5 text-emerald-500" />
              ) : (
                <Clock className="h-5 w-5 text-muted-foreground" />
              )}
            </div>{" "}
            <div>
              {" "}
              <p className="text-sm font-medium" data-testid={`evidence-type-${evidence.id}`}>
                {" "}
                {evidence.evidenceType}
              </p>{" "}
              <div className="flex items-center gap-2 mt-0.5">
                {" "}
                <Badge
                  variant="outline"
                  className="text-xs"
                  data-testid={`evidence-network-${evidence.id}`}
                >
                  {" "}
                  {getNetworkDisplayName(evidence.network)}
                </Badge>{" "}
                <span className="text-xs text-muted-foreground">
                  {" "}
                  {formatRelativeTime(evidence.createdAt)}
                </span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <VerificationBadge isVerified={evidence.isVerified} />{" "}
        </div>{" "}
        <div className="space-y-2 text-xs">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <span className="text-muted-foreground">Block Number</span>{" "}
            <span className="font-mono" data-testid={`evidence-block-${evidence.id}`}>
              {" "}
              #{evidence.blockNumber?.toLocaleString() || "N/A"}
            </span>{" "}
          </div>{" "}
          <div className="flex items-center justify-between">
            {" "}
            <span className="text-muted-foreground">Timestamp</span>{" "}
            <span data-testid={`evidence-timestamp-${evidence.id}`}>
              {" "}
              {formatTimestamp(evidence.createdAt)}
            </span>{" "}
          </div>{" "}
          <div>
            {" "}
            <span className="text-muted-foreground block mb-1">Data Hash</span>{" "}
            <code
              className="text-xs font-mono text-muted-foreground bg-muted/50 px-2 py-1 rounded block truncate"
              data-testid={`evidence-hash-${evidence.id}`}
            >
              {" "}
              {evidence.dataHash}
            </code>{" "}
          </div>{" "}
          {evidence.complianceUse?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {" "}
              {evidence.complianceUse.map((use) => (
                <Badge key={use} variant="secondary" className="text-xs">
                  {" "}
                  {use.replace(/_/g, " ")}
                </Badge>
              ))}
            </div>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export function ComplianceEvidencePortalContent() {
  return <ComplianceEvidencePortalInner showPageChrome={false} />;
}

export default function ComplianceEvidencePortal() {
  return <ComplianceEvidencePortalInner />;
}

function ComplianceEvidencePortalInner({ showPageChrome = true }: { showPageChrome?: boolean }) {
  const [networkFilter, setNetworkFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const {
    data: healthData,
    isLoading: healthLoading,
    isError: isErrorHealth,
    refetch: refetchHealth,
    isFetching: healthFetching,
  } = useQuery<ChainHealthData>({
    queryKey: ["/api/chain-evidence/health"],
    queryFn: async () => {
      const response = await fetch("/api/chain-evidence/health");
      if (!response.ok) throw new Error("Failed to fetch health data");
      return response.json();
    },
    refetchInterval: 30000,
  });

  const {
    data: evidenceData,
    isLoading: evidenceLoading,
    isError: isErrorEvidence,
    refetch: refetchEvidence,
    isFetching: evidenceFetching,
  } = useQuery<RecentEvidenceResponse>({
    queryKey: ["/api/chain-evidence/recent", { limit: 50 }],
    queryFn: async () => {
      const response = await fetch("/api/chain-evidence/recent?limit=50");
      if (!response.ok) throw new Error("Failed to fetch evidence records");
      return response.json();
    },
    refetchInterval: 30000,
  });

  const isLoading = healthLoading || evidenceLoading;
  const isFetching = healthFetching || evidenceFetching;

  const handleRefresh = () => {
    refetchHealth();
    refetchEvidence();
  };

  const uniqueNetworks = useMemo(() => {
    if (!evidenceData?.evidence) return [];
    const networks = new Set((evidenceData?.evidence || []).map((e) => e.network));
    return Array.from(networks);
  }, [evidenceData]);

  const uniqueTypes = useMemo(() => {
    if (!evidenceData?.evidence) return [];
    const types = new Set((evidenceData?.evidence || []).map((e) => e.evidenceType));
    return Array.from(types);
  }, [evidenceData]);

  const filteredEvidence = useMemo(() => {
    if (!evidenceData?.evidence) return [];
    return (evidenceData?.evidence || []).filter((e) => {
      if (networkFilter !== "all" && e.network !== networkFilter) return false;
      if (typeFilter !== "all" && e.evidenceType !== typeFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          e.dataHash.toLowerCase().includes(query) ||
          e.evidenceType.toLowerCase().includes(query) ||
          e.network.toLowerCase().includes(query) ||
          e.complianceUse?.some((u) => u.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [evidenceData, networkFilter, typeFilter, searchQuery]);

  const lastUpdateTime = useMemo(() => {
    if (!evidenceData?.evidence?.length) return null;
    const mostRecent = (evidenceData?.evidence || []).reduce((latest, e) => {
      const eDate = new Date(e.createdAt);
      return eDate > new Date(latest.createdAt) ? e : latest;
    });
    return mostRecent.createdAt;
  }, [evidenceData]);

  const verifiedCount = useMemo(() => {
    return evidenceData?.evidence?.filter((e) => e.isVerified).length || 0;
  }, [evidenceData]);

  if (isLoading) {
    return (
      <div
        className={showPageChrome ? "p-6 space-y-6" : "space-y-6"}
        data-testid="compliance-evidence-portal-loading"
      >
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <Skeleton className="h-8 w-64" /> <Skeleton className="h-10 w-32" />{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>{" "}
        <Skeleton className="h-12 w-full" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>{" "}
      </div>
    );
  }

  return (
    <div
      className={showPageChrome ? "p-6 space-y-6" : "space-y-6"}
      data-testid="compliance-evidence-portal"
    >
      {" "}
      {showPageChrome ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="header-title">
              {" "}
              <Shield className="h-6 w-6 text-primary" /> Compliance Evidence Portal
            </h1>{" "}
            <p className="text-muted-foreground mt-1" data-testid="header-description">
              Cryptographically verifiable proof
            </p>{" "}
          </div>{" "}
          <Button
            onClick={handleRefresh}
            variant="outline"
            disabled={isFetching}
            data-testid="button-refresh"
          >
            {" "}
            <RefreshCw className={cn("h-4 w-4 mr-2", isFetching && "animate-spin")} /> Refresh
          </Button>{" "}
        </div>
      ) : (
        <div className="flex justify-end">
          {" "}
          <Button
            onClick={handleRefresh}
            variant="outline"
            disabled={isFetching}
            data-testid="button-refresh"
          >
            {" "}
            <RefreshCw className={cn("h-4 w-4 mr-2", isFetching && "animate-spin")} /> Refresh
          </Button>{" "}
        </div>
      )}
      <Card data-testid="summary-card">
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Activity className="h-5 w-5" /> Evidence Summary
          </CardTitle>{" "}
          <CardDescription>
            Overview of blockchain-anchored compliance evidence
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {" "}
            <div className="p-4 rounded-lg bg-muted/30">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  {" "}
                  <Database className="h-5 w-5 text-blue-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-2xl font-bold" data-testid="stat-total-records">
                    {" "}
                    {evidenceData?.count || 0}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Total Records</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/30">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-2xl font-bold" data-testid="stat-verified-count">
                    {" "}
                    {verifiedCount}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Verified</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/30">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center">
                  {" "}
                  <Layers className="h-5 w-5 text-violet-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-2xl font-bold" data-testid="stat-networks-active">
                    {" "}
                    {healthData?.totalActive || 0}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Networks Active</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/30">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center">
                  {" "}
                  <Clock className="h-5 w-5 text-teal-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-bold truncate" data-testid="stat-last-update">
                    {" "}
                    {lastUpdateTime ? formatRelativeTime(lastUpdateTime) : "N/A"}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Last Update</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="network-health-card">
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Link2 className="h-5 w-5" /> Network Health
          </CardTitle>{" "}
          <CardDescription>Real-time status of monitored blockchain networks</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex flex-wrap gap-3">
            {" "}
            {healthData?.networks?.map((network) => (
              <div
                key={network.network}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border",
                  network.status === "healthy" && "border-emerald-500/30 bg-emerald-500/5",
                  network.status === "degraded" && "border-amber-500/30 bg-amber-500/5",
                  network.status === "down" && "border-red-500/30 bg-red-500/5",
                )}
                data-testid={`network-status-${network.network}`}
              >
                {" "}
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                    network.status === "healthy" && "bg-emerald-500/20 text-emerald-400",
                    network.status === "degraded" && "bg-amber-500/20 text-amber-400",
                    network.status === "down" && "bg-red-500/20 text-red-400",
                  )}
                >
                  {" "}
                  {getNetworkSymbol(network.network)}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium">
                    {getNetworkDisplayName(network.network)}
                  </p>{" "}
                  <NetworkStatusIndicator status={network.status} />{" "}
                </div>{" "}
              </div>
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="evidence-records-card">
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-lg flex items-center gap-2">
                {" "}
                <Hash className="h-5 w-5" /> Evidence Records
              </CardTitle>{" "}
              <CardDescription>Browse verified blockchain evidence</CardDescription>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Filter className="h-4 w-4 text-muted-foreground" />{" "}
              <span className="text-sm text-muted-foreground">
                {" "}
                {filteredEvidence.length} of {evidenceData?.count || 0} records
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            {" "}
            <div className="flex-1">
              {" "}
              <Input
                placeholder="Search by hash, type, or network..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                data-testid="input-search"
              />{" "}
            </div>{" "}
            <Select value={networkFilter} onValueChange={setNetworkFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-network-filter">
                {" "}
                <SelectValue placeholder="All Networks" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Networks</SelectItem>{" "}
                {uniqueNetworks.map((network) => (
                  <SelectItem key={network} value={network}>
                    {" "}
                    {getNetworkDisplayName(network)}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-type-filter">
                {" "}
                <SelectValue placeholder="All Types" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Types</SelectItem>{" "}
                {uniqueTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {" "}
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          {filteredEvidence.length === 0 ? (
            <div className="text-center py-12" data-testid="no-evidence-message">
              {" "}
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />{" "}
              <h3 className="text-lg font-semibold mb-2">No Evidence Found</h3>{" "}
              <p className="text-muted-foreground">
                {" "}
                {searchQuery || networkFilter !== "all" || typeFilter !== "all"
                  ? "Try adjusting your filters to see more results."
                  : "No evidence records have been collected yet."}
              </p>{" "}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {filteredEvidence.map((evidence) => (
                <EvidenceCard key={evidence.id} evidence={evidence} />
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card className="bg-muted/30" data-testid="info-card">
        {" "}
        <CardContent className="p-6">
          {" "}
          <div className="flex items-start gap-4">
            {" "}
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              {" "}
              <Shield className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h3 className="font-semibold mb-2" data-testid="info-title">
                What is Chain Evidence?
              </h3>{" "}
              <p className="text-sm text-muted-foreground" data-testid="info-description">
                Chain Evidence provides immutable, cryptographically-secured proof
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
