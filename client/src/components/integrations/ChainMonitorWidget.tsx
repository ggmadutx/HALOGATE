import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Link2, 
  Activity, 
  Shield, 
  ExternalLink, 
  CheckCircle2, 
  XCircle,
  Loader2,
  RefreshCw,
  Database
} from "lucide-react";
import { SiEthereum, SiBitcoin, SiSolana } from "react-icons/si";
import { cn } from "@/lib/utils";

interface ChainNetwork {
  network: string;
  name: string;
  symbol: string;
  family: string;
  chainId?: number;
  isTestnet: boolean;
  explorerUrl: string;
  isActive: boolean;
  providerCount: number;
}

interface ChainNetworksResponse {
  total: number;
  active: number;
  networks: ChainNetwork[];
}

interface ChainEvidenceStats {
  total: number;
  byNetwork: Record<string, number>;
  byType: Record<string, number>;
  recentCount: number;
}

const getNetworkIcon = (family: string, symbol: string) => {
  if (family === "bitcoin") return <SiBitcoin className="h-4 w-4 text-orange-500" />;
  if (family === "solana") return <SiSolana className="h-4 w-4 text-purple-500" />;
  if (symbol === "MATIC") return <SiEthereum className="h-4 w-4 text-purple-600" />;
  if (symbol === "AVAX") return <SiEthereum className="h-4 w-4 text-red-500" />;
  return <SiEthereum className="h-4 w-4 text-blue-500" />;
};

const getNetworkColor = (family: string, symbol: string) => {
  if (family === "bitcoin") return "bg-orange-500/10 text-orange-500 border-orange-500/20";
  if (family === "solana") return "bg-purple-500/10 text-purple-500 border-purple-500/20";
  if (symbol === "MATIC") return "bg-purple-600/10 text-purple-600 border-purple-600/20";
  return "bg-blue-500/10 text-blue-500 border-blue-500/20";
};

export function ChainMonitorWidget() {
  const { data: networksData, isLoading: networksLoading, refetch: refetchNetworks } = useQuery<ChainNetworksResponse>({
    queryKey: ["/api/chain/networks"],
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const { data: statsData, isLoading: statsLoading } = useQuery<ChainEvidenceStats>({
    queryKey: ["/api/chain/evidence/stats"],
    refetchInterval: 30000,
    staleTime: 15000,
  });

  const isLoading = networksLoading || statsLoading;
  const activeNetworks = networksData?.networks?.filter(n => n.isActive) || [];
  const mainnetNetworks = activeNetworks.filter(n => !n.isTestnet);
  const testnetNetworks = activeNetworks.filter(n => n.isTestnet);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Link2 className="h-4 w-4 text-cyan-500" />
            Chain Evidence Mesh
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Link2 className="h-4 w-4 text-cyan-500" />
          Chain Evidence Mesh
        </CardTitle>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8"
          aria-label="Refresh" onClick={() => refetchNetworks()}
          data-testid="button-refresh-chains"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-500" />
            <span className="text-sm font-medium">Networks Connected</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-emerald-500">
              {networksData?.active || 0}
            </span>
            <span className="text-sm text-muted-foreground">/ {networksData?.total || 0}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {mainnetNetworks.slice(0, 6).map((network) => (
            <div
              key={network.network}
              className={cn(
                "flex items-center gap-2 px-2 py-1.5 rounded-md border",
                getNetworkColor(network.family, network.symbol)
              )}
            >
              {getNetworkIcon(network.family, network.symbol)}
              <span className="text-xs font-medium truncate">{network.symbol}</span>
              <CheckCircle2 className="h-3 w-3 ml-auto text-emerald-500" />
            </div>
          ))}
        </div>

        {statsData && (
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-cyan-500" />
              <span className="text-sm">Evidence Records</span>
            </div>
            <Badge variant="secondary">{statsData.total || 0}</Badge>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Shield className="h-3 w-3" />
          <span>SHA-256 cryptographic hashing enabled</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function ChainNetworkStatusWidget() {
  const { data: networksData, isLoading } = useQuery<ChainNetworksResponse>({
    queryKey: ["/api/chain/networks"],
    refetchInterval: 60000,
    staleTime: 30000,
  });

  if (isLoading) {
    return (
      <Card className="col-span-full">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-500" />
            Network Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-8 w-24" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const networks = networksData?.networks || [];

  return (
    <Card className="col-span-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-500" />
          Blockchain Network Status
          <Badge variant="outline" className="ml-2 text-emerald-500 border-emerald-500/30">
            {networksData?.active || 0} Active
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 flex-wrap">
          {networks.map((network) => (
            <div
              key={network.network}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-md border text-sm",
                network.isActive 
                  ? getNetworkColor(network.family, network.symbol)
                  : "bg-muted/30 text-muted-foreground border-muted"
              )}
            >
              {getNetworkIcon(network.family, network.symbol)}
              <span className="font-medium">{network.name}</span>
              {network.isTestnet && (
                <Badge variant="outline" className="text-xs h-5 px-1">TEST</Badge>
              )}
              {network.isActive ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function LiveBalanceProbe({ 
  network = "bitcoin-mainnet", 
  address = "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq",
  label = "Sample Address"
}: {
  network?: string;
  address?: string;
  label?: string;
}) {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["/api/chain/balance", network, address],
    enabled: !!network && !!address,
    staleTime: 60000,
  });

  const getFamily = () => {
    if (network.includes("bitcoin")) return "bitcoin";
    if (network.includes("solana")) return "solana";
    return "evm";
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-md border bg-muted/30">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Querying {network}...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-md border border-destructive/30 bg-destructive/5">
        <XCircle className="h-4 w-4 text-destructive" />
        <span className="text-sm text-destructive">Failed to query balance</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center justify-between p-3 rounded-md border",
      getNetworkColor(getFamily(), data?.symbol || "ETH")
    )}>
      <div className="flex items-center gap-3">
        {getNetworkIcon(getFamily(), data?.symbol || "ETH")}
        <div>
          <div className="text-sm font-medium">{label}</div>
          <div className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">
            {address.slice(0, 12)}...{address.slice(-8)}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold">
          {data?.balanceFormatted} {data?.symbol}
        </div>
        <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
          <Shield className="h-3 w-3" />
          Evidence Hash: {data?.evidenceHash?.slice(0, 8)}...
        </div>
      </div>
      <Button 
        variant="ghost" 
        size="icon" 
        className="h-8 w-8 ml-2"
        aria-label="Refresh" onClick={() => refetch()}
        disabled={isFetching}
        data-testid="button-refresh-balance"
      >
        <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} />
      </Button>
    </div>
  );
}
