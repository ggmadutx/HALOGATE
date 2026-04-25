import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  Network,
  Activity,
  Box,
  Layers,
  Globe,
  Search,
  RefreshCw,
  ExternalLink,
  Circle,
  Zap,
  Shield,
  Cpu,
  Hexagon,
  Wallet,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { SiBitcoin, SiEthereum, SiPolkadot, SiSolana } from "react-icons/si";
import { cn } from "@/lib/utils";

interface NetworkInfo {
  network: string;
  family: string;
  chainId?: number;
  name: string;
  symbol: string;
  isTestnet: boolean;
  blockTime: number;
  explorerUrl: string;
  category: "evm-l1" | "evm-l2" | "alt-l1" | "non-evm";
  status: "active" | "degraded" | "offline";
  lastBlockNumber?: number;
  lastBlockTime?: Date;
}

const NETWORK_DATA: NetworkInfo[] = [
  {
    network: "ethereum-mainnet",
    family: "evm",
    chainId: 1,
    name: "Ethereum Mainnet",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://etherscan.io",
    category: "evm-l1",
    status: "active",
  },
  {
    network: "arbitrum-one",
    family: "evm",
    chainId: 42161,
    name: "Arbitrum One",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 0.25,
    explorerUrl: "https://arbiscan.io",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "arbitrum-nova",
    family: "evm",
    chainId: 42170,
    name: "Arbitrum Nova",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 0.25,
    explorerUrl: "https://nova.arbiscan.io",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "optimism-mainnet",
    family: "evm",
    chainId: 10,
    name: "Optimism",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://optimistic.etherscan.io",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "base-mainnet",
    family: "evm",
    chainId: 8453,
    name: "Base",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://basescan.org",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "zksync-mainnet",
    family: "evm",
    chainId: 324,
    name: "zkSync Era",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 1,
    explorerUrl: "https://explorer.zksync.io",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "polygon-mainnet",
    family: "evm",
    chainId: 137,
    name: "Polygon PoS",
    symbol: "MATIC",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://polygonscan.com",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "polygon-zkevm-mainnet",
    family: "evm",
    chainId: 1101,
    name: "Polygon zkEVM",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://zkevm.polygonscan.com",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "linea-mainnet",
    family: "evm",
    chainId: 59144,
    name: "Linea",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://lineascan.build",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "scroll-mainnet",
    family: "evm",
    chainId: 534352,
    name: "Scroll",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 3,
    explorerUrl: "https://scrollscan.com",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "mantle-mainnet",
    family: "evm",
    chainId: 5000,
    name: "Mantle",
    symbol: "MNT",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://mantlescan.xyz",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "blast-mainnet",
    family: "evm",
    chainId: 81457,
    name: "Blast",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://blastscan.io",
    category: "evm-l2",
    status: "active",
  },
  {
    network: "bnb-mainnet",
    family: "evm",
    chainId: 56,
    name: "BNB Smart Chain",
    symbol: "BNB",
    isTestnet: false,
    blockTime: 3,
    explorerUrl: "https://bscscan.com",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "avalanche-mainnet",
    family: "evm",
    chainId: 43114,
    name: "Avalanche C-Chain",
    symbol: "AVAX",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://snowtrace.io",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "fantom-mainnet",
    family: "evm",
    chainId: 250,
    name: "Fantom Opera",
    symbol: "FTM",
    isTestnet: false,
    blockTime: 1,
    explorerUrl: "https://ftmscan.com",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "cronos-mainnet",
    family: "evm",
    chainId: 25,
    name: "Cronos",
    symbol: "CRO",
    isTestnet: false,
    blockTime: 6,
    explorerUrl: "https://cronoscan.com",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "gnosis-mainnet",
    family: "evm",
    chainId: 100,
    name: "Gnosis Chain",
    symbol: "xDAI",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://gnosisscan.io",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "celo-mainnet",
    family: "evm",
    chainId: 42220,
    name: "Celo",
    symbol: "CELO",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://celoscan.io",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "moonbeam-mainnet",
    family: "evm",
    chainId: 1284,
    name: "Moonbeam",
    symbol: "GLMR",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://moonscan.io",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "moonriver-mainnet",
    family: "evm",
    chainId: 1285,
    name: "Moonriver",
    symbol: "MOVR",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://moonriver.moonscan.io",
    category: "alt-l1",
    status: "active",
  },
  {
    network: "bitcoin-mainnet",
    family: "bitcoin",
    name: "Bitcoin",
    symbol: "BTC",
    isTestnet: false,
    blockTime: 600,
    explorerUrl: "https://blockstream.info",
    category: "non-evm",
    status: "active",
  },
  {
    network: "solana-mainnet",
    family: "solana",
    name: "Solana",
    symbol: "SOL",
    isTestnet: false,
    blockTime: 0.4,
    explorerUrl: "https://explorer.solana.com",
    category: "non-evm",
    status: "active",
  },
  {
    network: "cosmos-hub",
    family: "cosmos",
    name: "Cosmos Hub",
    symbol: "ATOM",
    isTestnet: false,
    blockTime: 6,
    explorerUrl: "https://www.mintscan.io/cosmos",
    category: "non-evm",
    status: "active",
  },
  {
    network: "polkadot-mainnet",
    family: "polkadot",
    name: "Polkadot",
    symbol: "DOT",
    isTestnet: false,
    blockTime: 6,
    explorerUrl: "https://polkadot.subscan.io",
    category: "non-evm",
    status: "active",
  },
  {
    network: "near-mainnet",
    family: "near",
    name: "NEAR Protocol",
    symbol: "NEAR",
    isTestnet: false,
    blockTime: 1,
    explorerUrl: "https://explorer.near.org",
    category: "non-evm",
    status: "active",
  },
  {
    network: "sui-mainnet",
    family: "sui",
    name: "Sui",
    symbol: "SUI",
    isTestnet: false,
    blockTime: 0.5,
    explorerUrl: "https://suiscan.xyz",
    category: "non-evm",
    status: "active",
  },
  {
    network: "aptos-mainnet",
    family: "aptos",
    name: "Aptos",
    symbol: "APT",
    isTestnet: false,
    blockTime: 0.5,
    explorerUrl: "https://explorer.aptoslabs.com",
    category: "non-evm",
    status: "active",
  },
  {
    network: "ton-mainnet",
    family: "ton",
    name: "TON",
    symbol: "TON",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://tonscan.org",
    category: "non-evm",
    status: "active",
  },
  {
    network: "cardano-mainnet",
    family: "cardano",
    name: "Cardano",
    symbol: "ADA",
    isTestnet: false,
    blockTime: 20,
    explorerUrl: "https://cardanoscan.io",
    category: "non-evm",
    status: "active",
  },
  {
    network: "xrp-mainnet",
    family: "xrp",
    name: "XRP Ledger",
    symbol: "XRP",
    isTestnet: false,
    blockTime: 4,
    explorerUrl: "https://xrpscan.com",
    category: "non-evm",
    status: "active",
  },
  {
    network: "stellar-mainnet",
    family: "stellar",
    name: "Stellar",
    symbol: "XLM",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://stellar.expert",
    category: "non-evm",
    status: "active",
  },
  {
    network: "tron-mainnet",
    family: "tron",
    name: "TRON",
    symbol: "TRX",
    isTestnet: false,
    blockTime: 3,
    explorerUrl: "https://tronscan.org",
    category: "non-evm",
    status: "active",
  },
  {
    network: "vtrs-testnet",
    family: "substrate",
    name: "VTRS Testnet (COMPLiQ)",
    symbol: "VTRS",
    isTestnet: true,
    blockTime: 6,
    explorerUrl: "https://stats.vtrs.io/?rpc=wss%3A%2F%2Frpc.testnet.compliq.io%3A9945#/explorer",
    category: "non-evm",
    status: "active",
  },
];

const CATEGORY_LABELS = {
  "evm-l1": { label: "EVM L1", description: "Ethereum Layer 1", icon: SiEthereum },
  "evm-l2": { label: "EVM L2 Rollups", description: "Layer 2 Scaling Solutions", icon: Layers },
  "alt-l1": { label: "Alternative L1s", description: "EVM-Compatible L1 Networks", icon: Network },
  "non-evm": {
    label: "Non-EVM",
    description: "Alternative Blockchain Architectures",
    icon: Hexagon,
  },
};

function getNetworkIcon(family: string) {
  switch (family) {
    case "bitcoin":
      return SiBitcoin;
    case "evm":
      return SiEthereum;
    case "polkadot":
      return SiPolkadot;
    case "solana":
      return SiSolana;
    case "cosmos":
      return Globe;
    case "near":
      return Cpu;
    case "sui":
    case "aptos":
      return Hexagon;
    case "ton":
      return Zap;
    case "cardano":
      return Shield;
    case "xrp":
    case "stellar":
      return Wallet;
    case "tron":
      return Network;
    case "substrate":
      return SiPolkadot;
    default:
      return Box;
  }
}

function StatusIndicator({ status }: { status: "active" | "degraded" | "offline" }) {
  const config = {
    active: {
      color: "text-emerald-400",
      bg: "bg-emerald-400/20",
      label: "Active",
      Icon: CheckCircle2,
    },
    degraded: {
      color: "text-amber-400",
      bg: "bg-amber-400/20",
      label: "Degraded",
      Icon: AlertCircle,
    },
    offline: { color: "text-red-400", bg: "bg-red-400/20", label: "Offline", Icon: XCircle },
  }[status];

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium",
        config.bg,
      )}
    >
      {" "}
      <config.Icon className={cn("h-3 w-3", config.color)} />{" "}
      <span className={config.color}>{config.label}</span>{" "}
    </div>
  );
}

function NetworkCard({ network }: { network: NetworkInfo }) {
  const Icon = getNetworkIcon(network.family);

  return (
    <Card className="hover-elevate" data-testid={`card-network-${network.network}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-start justify-between gap-3">
          {" "}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {" "}
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              {" "}
              <Icon className="h-5 w-5 text-primary" />{" "}
            </div>{" "}
            <div className="flex-1 min-w-0">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <h3 className="font-semibold truncate">{network.name}</h3>{" "}
                <Badge variant="outline" className="shrink-0 text-[10px] px-1.5">
                  {" "}
                  {network.symbol}
                </Badge>{" "}
                {network.isTestnet && (
                  <Badge
                    variant="secondary"
                    className="shrink-0 text-[10px] px-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  >
                    {" "}
                    Testnet
                  </Badge>
                )}
              </div>{" "}
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                {" "}
                <span className="font-mono">{network.family.toUpperCase()}</span>{" "}
                {network.chainId && (
                  <>
                    {" "}
                    <span className="text-border">|</span>{" "}
                    <span>Chain ID: {network.chainId}</span>{" "}
                  </>
                )}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <StatusIndicator status={network.status} />{" "}
        </div>{" "}
        <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
          {" "}
          <div className="flex items-center gap-3 text-muted-foreground">
            {" "}
            <div className="flex items-center gap-1">
              {" "}
              <Clock className="h-3 w-3" />{" "}
              <span>
                ~{network.blockTime < 1 ? `${network.blockTime * 1000}ms` : `${network.blockTime}s`}
              </span>{" "}
            </div>{" "}
            <div className="flex items-center gap-1">
              {" "}
              <Activity className="h-3 w-3" />{" "}
              <span className="font-mono text-primary/80">Live</span>{" "}
            </div>{" "}
          </div>{" "}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            asChild
            data-testid={`button-explorer-${network.network}`}
          >
            <a href={network.explorerUrl} target="_blank" rel="noopener noreferrer">
              {" "}
              Explorer <ExternalLink className="h-3 w-3 ml-1" />{" "}
            </a>
          </Button>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function CategorySection({
  category,
  networks,
}: {
  category: keyof typeof CATEGORY_LABELS;
  networks: NetworkInfo[];
}) {
  const config = CATEGORY_LABELS[category];
  const Icon = config.icon;

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
          {" "}
          <Icon className="h-4 w-4 text-primary" />{" "}
        </div>{" "}
        <div>
          {" "}
          <h2 className="font-semibold">{config.label}</h2>{" "}
          <p className="text-xs text-muted-foreground">{config.description}</p>{" "}
        </div>{" "}
        <Badge variant="secondary" className="ml-auto">
          {" "}
          {networks.length} networks
        </Badge>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {" "}
        {networks.map((network) => (
          <NetworkCard key={network.network} network={network} />
        ))}
      </div>{" "}
    </div>
  );
}

export function ChainNetworksDashboardContent() {
  return <ChainNetworksDashboard showHeader={false} showPublicLayout={false} />;
}

export default function ChainNetworksDashboard({
  showHeader = true,
  showPublicLayout = true,
}: { showHeader?: boolean; showPublicLayout?: boolean } = {}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [showTestnets, setShowTestnets] = useState(true);

  const filteredNetworks = useMemo(() => {
    let filtered = showTestnets ? NETWORK_DATA : NETWORK_DATA.filter((n) => !n.isTestnet);

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.name.toLowerCase().includes(query) ||
          n.symbol.toLowerCase().includes(query) ||
          n.network.toLowerCase().includes(query) ||
          n.family.toLowerCase().includes(query),
      );
    }

    return filtered;
  }, [searchQuery, showTestnets]);

  const networksByCategory = useMemo(() => {
    return {
      "evm-l1": filteredNetworks.filter((n) => n.category === "evm-l1"),
      "evm-l2": filteredNetworks.filter((n) => n.category === "evm-l2"),
      "alt-l1": filteredNetworks.filter((n) => n.category === "alt-l1"),
      "non-evm": filteredNetworks.filter((n) => n.category === "non-evm"),
    };
  }, [filteredNetworks]);

  const stats = useMemo(() => {
    const visible = showTestnets ? NETWORK_DATA : NETWORK_DATA.filter((n) => !n.isTestnet);
    const testnets = NETWORK_DATA.filter((n) => n.isTestnet);
    return {
      total: visible.length,
      evm: visible.filter((n) => n.family === "evm").length,
      nonEvm: visible.filter((n) => n.family !== "evm").length,
      active: visible.filter((n) => n.status === "active").length,
      testnets: testnets.length,
    };
  }, [showTestnets]);

  const content = (
    <div
      className={showHeader ? "flex flex-col h-full p-6 space-y-6" : "space-y-6"}
      data-testid="page-chain-networks-dashboard"
    >
      {" "}
      {showHeader && (
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight">Chain Evidence Mesh</h1>{" "}
            <p className="text-muted-foreground">Multi-chain blockchain connectivity</p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Button
              variant="outline"
              size="sm"
              data-testid="button-refresh-networks"
              onClick={() => window.location.reload()}
            >
              {" "}
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh Status
            </Button>{" "}
          </div>{" "}
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                {" "}
                <Network className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold text-primary">{stats.total}</p>{" "}
                <p className="text-xs text-muted-foreground">Total Networks</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                {" "}
                <SiEthereum className="h-5 w-5 text-blue-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold text-blue-400">{stats.evm}</p>{" "}
                <p className="text-xs text-muted-foreground">EVM Chains</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                {" "}
                <Hexagon className="h-5 w-5 text-purple-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold text-purple-400">{stats.nonEvm}</p>{" "}
                <p className="text-xs text-muted-foreground">Non-EVM Chains</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                {" "}
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold text-emerald-400">{stats.active}</p>{" "}
                <p className="text-xs text-muted-foreground">Active Connectors</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="flex items-center gap-4">
        {" "}
        <div className="relative flex-1 max-w-sm">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search networks by name, symbol, or family..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-networks"
          />{" "}
        </div>{" "}
        <Button
          variant={showTestnets ? "default" : "outline"}
          size="sm"
          onClick={() => setShowTestnets(!showTestnets)}
          data-testid="button-toggle-testnets"
          className="shrink-0"
        >
          {" "}
          <Activity className="h-3.5 w-3.5 mr-1.5" /> Testnets {showTestnets ? "On" : "Off"}
          {stats.testnets > 0 && (
            <Badge variant="secondary" className="ml-1.5 text-[10px] px-1">
              {" "}
              {stats.testnets}
            </Badge>
          )}
        </Button>{" "}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="all" data-testid="tab-all">
              All
            </TabsTrigger>{" "}
            <TabsTrigger value="evm-l1" data-testid="tab-evm-l1">
              EVM L1
            </TabsTrigger>{" "}
            <TabsTrigger value="evm-l2" data-testid="tab-evm-l2">
              EVM L2
            </TabsTrigger>{" "}
            <TabsTrigger value="alt-l1" data-testid="tab-alt-l1">
              Alt L1
            </TabsTrigger>{" "}
            <TabsTrigger value="non-evm" data-testid="tab-non-evm">
              Non-EVM
            </TabsTrigger>{" "}
          </TabsList>{" "}
        </Tabs>{" "}
      </div>{" "}
      <ScrollArea className="flex-1">
        {" "}
        <div className="space-y-8 pb-6">
          {" "}
          {activeTab === "all" ? (
            <>
              {" "}
              {networksByCategory["evm-l1"].length > 0 && (
                <CategorySection category="evm-l1" networks={networksByCategory["evm-l1"]} />
              )}
              {networksByCategory["evm-l2"].length > 0 && (
                <CategorySection category="evm-l2" networks={networksByCategory["evm-l2"]} />
              )}
              {networksByCategory["alt-l1"].length > 0 && (
                <CategorySection category="alt-l1" networks={networksByCategory["alt-l1"]} />
              )}
              {networksByCategory["non-evm"].length > 0 && (
                <CategorySection category="non-evm" networks={networksByCategory["non-evm"]} />
              )}
            </>
          ) : (
            <CategorySection
              category={activeTab as keyof typeof CATEGORY_LABELS}
              networks={networksByCategory[activeTab as keyof typeof networksByCategory] || []}
            />
          )}
          {filteredNetworks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              {" "}
              <Network className="h-12 w-12 text-muted-foreground/50 mb-4" />{" "}
              <h3 className="text-lg font-medium">No networks found</h3>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                {" "}
                Try adjusting your search query or filter criteria
              </p>{" "}
            </div>
          )}
        </div>{" "}
      </ScrollArea>{" "}
    </div>
  );

  if (showPublicLayout) {
    return (
      <PublicLayout breadcrumbs={[{ label: "Networks" }]}>
        <div className="py-8 px-4 sm:px-6 max-w-7xl mx-auto">{content}</div>
      </PublicLayout>
    );
  }

  return content;
}
