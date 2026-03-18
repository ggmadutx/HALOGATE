import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, AlertCircle, RefreshCw, Hexagon, Blocks, Users, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DuskNetworkStatusData {
  network: 'mainnet' | 'testnet';
  connected: boolean;
  timestamp: string;
  nodeInfo?: {
    chain_id: number;
    version: string;
    version_build: string;
    kadcast_address: string;
    bootstrapping_nodes: string[];
  };
  latestBlock?: {
    height: number;
    hash?: string;
  };
  provisioners?: number;
  gasPrice?: {
    min: number;
    max: number;
    average: number;
    median: number;
  };
  error?: string;
}

interface DuskNetworkStatusProps {
  network?: 'mainnet' | 'testnet';
  showDetails?: boolean;
  compact?: boolean;
}

export function DuskNetworkStatus({ network = 'mainnet', showDetails = true, compact = false }: DuskNetworkStatusProps) {
  const { data, isLoading, error, refetch, isFetching } = useQuery<DuskNetworkStatusData>({
    queryKey: ['/api/public/dusk/status', network],
    refetchInterval: 30000,
    staleTime: 15000,
  });

  if (isLoading) {
    return (
      <Card className="border-violet-500/30 bg-violet-950/20">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
          <span className="ml-2 text-violet-300">Connecting to Dusk {network}...</span>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="border-red-500/30 bg-red-950/20">
        <CardContent className="flex items-center justify-center py-8">
          <AlertCircle className="h-6 w-6 text-red-400" />
          <span className="ml-2 text-red-300">Failed to connect to Dusk {network}</span>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg border border-violet-500/30 bg-violet-950/20">
        {data.connected ? (
          <CheckCircle2 className="h-5 w-5 text-green-400" />
        ) : (
          <AlertCircle className="h-5 w-5 text-red-400" />
        )}
        <span className="text-sm font-medium capitalize">{data.network}</span>
        {data.connected && data.latestBlock && (
          <>
            <Badge variant="outline" className="text-xs border-violet-500/50 text-violet-300">
              Block #{data.latestBlock.height.toLocaleString()}
            </Badge>
            {data.provisioners && (
              <Badge variant="outline" className="text-xs border-violet-500/50 text-violet-300">
                {data.provisioners} validators
              </Badge>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <Card className="border-violet-500/30 bg-gradient-to-br from-violet-950/30 to-purple-950/20" data-testid="dusk-network-status">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hexagon className="h-5 w-5 text-violet-400" />
            <CardTitle className="text-lg capitalize">Dusk {network}</CardTitle>
            {data.connected ? (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30" data-testid="connection-status">
                <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
              </Badge>
            ) : (
              <Badge variant="destructive">
                <AlertCircle className="h-3 w-3 mr-1" /> Disconnected
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Refresh" onClick={() => refetch()}
            disabled={isFetching}
            className="h-8 w-8"
            data-testid="refresh-status"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      
      {data.connected && showDetails && (
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-violet-900/20 border border-violet-500/20">
              <div className="flex items-center gap-2 text-violet-300 text-xs mb-1">
                <Blocks className="h-3 w-3" />
                Block Height
              </div>
              <div className="text-lg font-mono font-bold text-white" data-testid="block-height">
                {data.latestBlock?.height.toLocaleString() || 'N/A'}
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-violet-900/20 border border-violet-500/20">
              <div className="flex items-center gap-2 text-violet-300 text-xs mb-1">
                <Users className="h-3 w-3" />
                Validators
              </div>
              <div className="text-lg font-mono font-bold text-white" data-testid="validator-count">
                {data.provisioners || 'N/A'}
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-violet-900/20 border border-violet-500/20">
              <div className="flex items-center gap-2 text-violet-300 text-xs mb-1">
                <Hexagon className="h-3 w-3" />
                Chain ID
              </div>
              <div className="text-lg font-mono font-bold text-white" data-testid="chain-id">
                {data.nodeInfo?.chain_id || 'N/A'}
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-violet-900/20 border border-violet-500/20">
              <div className="flex items-center gap-2 text-violet-300 text-xs mb-1">
                <Activity className="h-3 w-3" />
                Node Version
              </div>
              <div className="text-lg font-mono font-bold text-white" data-testid="node-version">
                {data.nodeInfo?.version || 'N/A'}
              </div>
            </div>
          </div>
          
          {data.latestBlock?.hash && (
            <div className="p-3 rounded-lg bg-violet-900/20 border border-violet-500/20">
              <div className="text-violet-300 text-xs mb-1">Latest Block Hash</div>
              <div className="text-xs font-mono text-violet-200 break-all" data-testid="block-hash">
                {data.latestBlock.hash}
              </div>
            </div>
          )}
          
          <div className="text-xs text-muted-foreground text-right">
            Last updated: {new Date(data.timestamp).toLocaleTimeString()}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export function DuskNetworkStatusBoth() {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <DuskNetworkStatus network="mainnet" />
      <DuskNetworkStatus network="testnet" />
    </div>
  );
}
