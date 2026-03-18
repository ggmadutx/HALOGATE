import { useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Activity,
  Clock,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Shield,
  Zap,
  Network,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type NetworkStatus = "operational" | "degraded" | "down";
type CircuitBreakerState = "closed" | "open" | "half-open";

interface NetworkData {
  name: string;
  symbol: string;
  type: "L1" | "L2";
  status: NetworkStatus;
  latency: number;
  lastBlock: number;
  circuitBreaker: CircuitBreakerState;
}

const mainnetNetworks: Omit<NetworkData, "status" | "latency" | "lastBlock" | "circuitBreaker">[] = [
  { name: "Ethereum", symbol: "ETH", type: "L1" },
  { name: "Polygon", symbol: "MATIC", type: "L2" },
  { name: "Arbitrum", symbol: "ARB", type: "L2" },
  { name: "Base", symbol: "BASE", type: "L2" },
  { name: "Optimism", symbol: "OP", type: "L2" },
  { name: "Avalanche", symbol: "AVAX", type: "L1" },
  { name: "BNB Chain", symbol: "BNB", type: "L1" },
  { name: "Fantom", symbol: "FTM", type: "L1" },
  { name: "Gnosis", symbol: "GNO", type: "L1" },
  { name: "Bitcoin", symbol: "BTC", type: "L1" },
  { name: "Solana", symbol: "SOL", type: "L1" },
];

const testnetNetworks: Omit<NetworkData, "status" | "latency" | "lastBlock" | "circuitBreaker">[] = [
  { name: "Sepolia", symbol: "ETH", type: "L1" },
  { name: "Holesky", symbol: "ETH", type: "L1" },
  { name: "Arbitrum Sepolia", symbol: "ARB", type: "L2" },
  { name: "Base Sepolia", symbol: "BASE", type: "L2" },
  { name: "Optimism Sepolia", symbol: "OP", type: "L2" },
  { name: "Linea Sepolia", symbol: "LINEA", type: "L2" },
  { name: "Scroll Sepolia", symbol: "SCR", type: "L2" },
  { name: "zkSync Sepolia", symbol: "ZK", type: "L2" },
  { name: "Mantle Sepolia", symbol: "MNT", type: "L2" },
  { name: "Blast Sepolia", symbol: "BLAST", type: "L2" },
  { name: "Polygon Amoy", symbol: "MATIC", type: "L2" },
  { name: "Avalanche Fuji", symbol: "AVAX", type: "L1" },
  { name: "BNB Testnet", symbol: "tBNB", type: "L1" },
  { name: "Fantom Testnet", symbol: "FTM", type: "L1" },
  { name: "Gnosis Chiado", symbol: "GNO", type: "L1" },
  { name: "Celo Alfajores", symbol: "CELO", type: "L1" },
  { name: "Moonbase Alpha", symbol: "DEV", type: "L1" },
  { name: "Bitcoin Testnet", symbol: "tBTC", type: "L1" },
  { name: "Solana Devnet", symbol: "SOL", type: "L1" },
];

function generateNetworkData(
  network: Omit<NetworkData, "status" | "latency" | "lastBlock" | "circuitBreaker">
): NetworkData {
  const rand = Math.random();
  let status: NetworkStatus = "operational";
  let circuitBreaker: CircuitBreakerState = "closed";
  
  if (rand > 0.98) {
    status = "down";
    circuitBreaker = "open";
  } else if (rand > 0.92) {
    status = "degraded";
    circuitBreaker = Math.random() > 0.5 ? "half-open" : "closed";
  }

  const baseBlocks: Record<string, number> = {
    ETH: 19500000,
    MATIC: 54000000,
    ARB: 190000000,
    BASE: 12000000,
    OP: 117000000,
    AVAX: 42000000,
    BNB: 36000000,
    FTM: 78000000,
    GNO: 32000000,
    BTC: 830000,
    SOL: 250000000,
  };

  const baseBlock = baseBlocks[network.symbol] || 10000000;

  return {
    ...network,
    status,
    latency: Math.floor(50 + Math.random() * 150),
    lastBlock: baseBlock + Math.floor(Math.random() * 1000),
    circuitBreaker,
  };
}

function generateUptimeData() {
  const data = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      uptime: 99.9 + Math.random() * 0.099,
    });
  }
  return data;
}

function StatusIcon({ status }: { status: NetworkStatus }) {
  if (status === "operational") {
    return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  }
  if (status === "degraded") {
    return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  }
  return <XCircle className="h-4 w-4 text-red-500" />;
}

function CircuitBreakerBadge({ state }: { state: CircuitBreakerState }) {
  const colors = {
    closed: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    open: "bg-red-500/20 text-red-400 border-red-500/30",
    "half-open": "bg-amber-500/20 text-amber-400 border-amber-500/30",
  };

  return (
    <Badge className={cn("text-xs capitalize", colors[state])}>
      {state === "half-open" ? "Half-Open" : state}
    </Badge>
  );
}

function NetworkStatusCard({ network }: { network: NetworkData }) {
  const statusColors = {
    operational: "border-emerald-500/30 bg-emerald-500/5",
    degraded: "border-amber-500/30 bg-amber-500/5",
    down: "border-red-500/30 bg-red-500/5",
  };

  const symbolColors = {
    operational: "bg-emerald-500/20 text-emerald-400",
    degraded: "bg-amber-500/20 text-amber-400",
    down: "bg-red-500/20 text-red-400",
  };

  return (
    <Card
      className={cn("transition-all", statusColors[network.status])}
      data-testid={`network-card-${network.name.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold font-mono",
                symbolColors[network.status]
              )}
            >
              {network.symbol.slice(0, 4)}
            </div>
            <div>
              <p className="text-sm font-medium">{network.name}</p>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="text-xs px-1.5 py-0">
                  {network.type}
                </Badge>
                <span className="text-xs text-muted-foreground capitalize">
                  {network.status}
                </span>
              </div>
            </div>
          </div>
          <StatusIcon status={network.status} />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-muted-foreground mb-1">Latency</p>
            <p className="font-mono font-medium">{network.latency}ms</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">Last Block</p>
            <p className="font-mono font-medium">
              #{network.lastBlock.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Circuit Breaker</span>
            <CircuitBreakerBadge state={network.circuitBreaker} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ChainStatusContent() {
  return <ChainStatus showHeader={false} />;
}

export default function ChainStatus({ showHeader = true }: { showHeader?: boolean } = {}) {
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [mainnetData, setMainnetData] = useState<NetworkData[]>([]);
  const [testnetData, setTestnetData] = useState<NetworkData[]>([]);
  const [testnetsOpen, setTestnetsOpen] = useState(false);
  const [uptimeData] = useState(generateUptimeData);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshData = () => {
    setIsRefreshing(true);
    setMainnetData(mainnetNetworks.map(generateNetworkData));
    setTestnetData(testnetNetworks.map(generateNetworkData));
    setLastUpdated(new Date());
    setTimeout(() => setIsRefreshing(false), 500);
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(() => {
      setLastUpdated(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const allOperational = mainnetData.every((n) => n.status === "operational");
  const operationalCount = mainnetData.filter(
    (n) => n.status === "operational"
  ).length;
  const aggregateUptime =
    uptimeData.length > 0
      ? (uptimeData.reduce((sum, d) => sum + d.uptime, 0) / uptimeData.length).toFixed(
          3
        )
      : "99.95";

  return (
    <div className={showHeader ? "min-h-screen bg-background" : "space-y-6"}>
      <div className={showHeader ? "max-w-7xl mx-auto p-6 space-y-6" : "space-y-6"}>
        {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-teal-500/20 flex items-center justify-center">
              <Network className="h-6 w-6 text-teal-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Chain Evidence Mesh Status
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Clock className="h-3.5 w-3.5" />
                Last updated:{" "}
                {lastUpdated.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshData}
            disabled={isRefreshing}
            data-testid="button-refresh-status"
          >
            <RefreshCw
              className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")}
            />
            Refresh
          </Button>
        </div>
        )}

        <Card
          className={cn(
            "transition-all",
            allOperational
              ? "border-emerald-500/30 bg-emerald-500/5"
              : "border-amber-500/30 bg-amber-500/5"
          )}
          data-testid="overall-status-card"
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center",
                    allOperational
                      ? "bg-emerald-500/20"
                      : "bg-amber-500/20"
                  )}
                >
                  {allOperational ? (
                    <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="h-7 w-7 text-amber-500" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    {allOperational
                      ? "All Systems Operational"
                      : "Some Systems Experiencing Issues"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {operationalCount} of {mainnetData.length} mainnet networks
                    operational
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-emerald-500 font-mono">
                  {aggregateUptime}%
                </p>
                <p className="text-sm text-muted-foreground">30-day uptime</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-teal-500" />
            <h2 className="text-lg font-semibold">Mainnet Networks</h2>
            <Badge variant="secondary" className="ml-2">
              {mainnetData.length} Networks
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {mainnetData.map((network) => (
              <NetworkStatusCard key={network.name} network={network} />
            ))}
          </div>
        </div>

        <Collapsible open={testnetsOpen} onOpenChange={setTestnetsOpen}>
          <Card>
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover-elevate">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-teal-500" />
                    <CardTitle className="text-lg">Testnet Networks</CardTitle>
                    <Badge variant="outline" className="ml-2">
                      {testnetData.length} Networks
                    </Badge>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setTestnetsOpen(!testnetsOpen)}>
                    {testnetsOpen ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {testnetData.map((network) => (
                    <NetworkStatusCard key={network.name} network={network} />
                  ))}
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        <Card data-testid="uptime-chart-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-500" />
              <CardTitle className="text-lg">Historical Uptime</CardTitle>
              <Badge variant="secondary" className="ml-2">
                30 Days
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={uptimeData}>
                  <defs>
                    <linearGradient id="uptimeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#6b7b8c"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    domain={[99.8, 100]}
                    stroke="#6b7b8c"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value.toFixed(1)}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1a2332",
                      border: "1px solid #2d3f54",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#e8eef2" }}
                    formatter={(value: number) => [`${value.toFixed(3)}%`, "Uptime"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="uptime"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    fill="url(#uptimeGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="incident-history-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-teal-500" />
              <CardTitle className="text-lg">Incident History</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-12 text-center">
              <div>
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
                <p className="text-lg font-medium">No incidents in the last 30 days</p>
                <p className="text-sm text-muted-foreground mt-1">
                  All blockchain networks have maintained operational status
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
