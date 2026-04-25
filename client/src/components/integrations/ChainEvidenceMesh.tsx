import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  ExternalLink,
  Shield,
  Layers,
  Network,
  Zap,
  Activity,
  Link2,
  Radio,
  Globe2,
  Boxes,
} from "lucide-react";
import { useState, useCallback, useMemo } from "react";

interface ChainStatus {
  network: string;
  displayName: string;
  category: "privacy" | "enterprise" | "layer1" | "layer2" | "defi";
  status: "connected" | "error" | "pending";
  blockHeight: number | null;
  blockHash: string | null;
  chainId: string | number | null;
  validators?: number | null;
  gasPrice?: string | null;
  nodeVersion?: string | null;
  latency: number | null;
  lastUpdated: string;
  rpcEndpoint: string;
  explorerUrl: string;
  nativeToken: string;
  errorMessage?: string;
}

interface ChainStatusResponse {
  total: number;
  connected: number;
  statuses: ChainStatus[];
}

const categoryIcons: Record<string, React.ReactNode> = {
  privacy: <Shield className="h-4 w-4" />,
  enterprise: <Layers className="h-4 w-4" />,
  layer1: <Network className="h-4 w-4" />,
  layer2: <Zap className="h-4 w-4" />,
  defi: <Activity className="h-4 w-4" />,
};

const categoryLabels: Record<string, string> = {
  privacy: "Privacy",
  enterprise: "Enterprise",
  layer1: "Layer 1",
  layer2: "Layer 2",
  defi: "DeFi",
};

const categoryColors: Record<
  string,
  { bg: string; text: string; border: string; glow: string; svgFill: string; svgStroke: string }
> = {
  privacy: {
    bg: "bg-purple-500/20 dark:bg-purple-950/40",
    text: "text-purple-600 dark:text-purple-300",
    border: "border-purple-500/30 dark:border-purple-800/60",
    glow: "shadow-purple-500/20",
    svgFill: "rgb(139, 92, 246)",
    svgStroke: "rgba(139, 92, 246, 0.4)",
  },
  enterprise: {
    bg: "bg-blue-500/20 dark:bg-blue-950/40",
    text: "text-blue-600 dark:text-blue-300",
    border: "border-blue-500/30 dark:border-blue-800/60",
    glow: "shadow-blue-500/20",
    svgFill: "rgb(59, 130, 246)",
    svgStroke: "rgba(59, 130, 246, 0.4)",
  },
  layer1: {
    bg: "bg-emerald-500/20 dark:bg-emerald-950/40",
    text: "text-emerald-600 dark:text-emerald-300",
    border: "border-emerald-500/30 dark:border-emerald-800/60",
    glow: "shadow-emerald-500/20",
    svgFill: "rgb(16, 185, 129)",
    svgStroke: "rgba(16, 185, 129, 0.4)",
  },
  layer2: {
    bg: "bg-orange-500/20 dark:bg-orange-950/40",
    text: "text-orange-600 dark:text-orange-300",
    border: "border-orange-500/30 dark:border-orange-800/60",
    glow: "shadow-orange-500/20",
    svgFill: "rgb(249, 115, 22)",
    svgStroke: "rgba(249, 115, 22, 0.4)",
  },
  defi: {
    bg: "bg-pink-500/20 dark:bg-pink-950/40",
    text: "text-pink-600 dark:text-pink-300",
    border: "border-pink-500/30 dark:border-pink-800/60",
    glow: "shadow-pink-500/20",
    svgFill: "rgb(236, 72, 153)",
    svgStroke: "rgba(236, 72, 153, 0.4)",
  },
};

function formatBlockHeight(height: number | null): string {
  if (height === null) return "\u2014";
  if (height >= 1000000) {
    return (height / 1000000).toFixed(2) + "M";
  }
  if (height >= 1000) {
    return (height / 1000).toFixed(1) + "K";
  }
  return height.toLocaleString();
}

function truncateHash(hash: string | null): string {
  if (!hash) return "\u2014";
  return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
}

function PulsingDot({ connected }: { connected: boolean }) {
  return (
    <span className="relative flex h-3 w-3">
      {connected && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
      )}
      <span
        className={`relative inline-flex rounded-full h-3 w-3 ${connected ? "bg-green-500" : "bg-red-500"}`}
      ></span>
    </span>
  );
}

function ChainCard({ chain, index }: { chain: ChainStatus; index: number }) {
  const colors = categoryColors[chain.category];
  const isConnected = chain.status === "connected";

  return (
    <Card
      className={`
        relative overflow-visible group
        bg-gradient-to-br from-card/80 to-card/40
        border ${colors.border}
        transition-all duration-300
      `}
      style={{ animationDelay: `${index * 50}ms` }}
      data-testid={`chain-card-${chain.network}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-30 rounded-md`} />

      <CardHeader className="pb-2 relative">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md ${colors.bg} ${colors.border} border`}>
              {categoryIcons[chain.category]}
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">{chain.displayName}</CardTitle>
              <p className="text-xs text-muted-foreground">{chain.nativeToken}</p>
            </div>
          </div>
          <PulsingDot connected={isConnected} />
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-3 relative">
        {isConnected ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-background/50 rounded-md p-2 border border-border/30">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                  Block
                </p>
                <p className="font-mono text-sm font-semibold text-foreground">
                  {formatBlockHeight(chain.blockHeight)}
                </p>
              </div>
              <div className="bg-background/50 rounded-md p-2 border border-border/30">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                  Chain ID
                </p>
                <p className="font-mono text-sm font-semibold text-foreground">
                  {chain.chainId ?? "\u2014"}
                </p>
              </div>
            </div>

            {chain.blockHash && (
              <div className="bg-background/30 rounded-md p-2 border border-border/20">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                  Hash
                </p>
                <p className="font-mono text-[11px] text-muted-foreground break-all">
                  {truncateHash(chain.blockHash)}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Radio className="h-3 w-3 text-green-500 animate-pulse" />
                {chain.latency ? `${chain.latency}ms` : "Live"}
              </div>
              <a
                href={chain.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground flex items-center gap-1 transition-colors"
                data-testid={`explorer-link-${chain.network}`}
              >
                Explorer <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </>
        ) : (
          <div className="py-4 text-center">
            <XCircle className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">
              {chain.errorMessage?.slice(0, 40) || "Connection unavailable"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface NodePosition {
  x: number;
  y: number;
  chain: ChainStatus;
}

interface Connection {
  from: NodePosition;
  to: NodePosition;
  key: string;
}

function generateNodePositions(
  chains: ChainStatus[],
  width: number,
  height: number,
): NodePosition[] {
  const cx = width / 2;
  const cy = height / 2;
  const count = chains.length;
  if (count === 0) return [];

  const radiusX = (width / 2) * 0.72;
  const radiusY = (height / 2) * 0.68;

  return chains.map((chain, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    const jitterX = (((i * 17 + 7) % 11) - 5) * 3;
    const jitterY = (((i * 13 + 3) % 9) - 4) * 3;
    return {
      x: cx + radiusX * Math.cos(angle) + jitterX,
      y: cy + radiusY * Math.sin(angle) + jitterY,
      chain,
    };
  });
}

function generateConnections(nodes: NodePosition[], hubX: number, hubY: number): Connection[] {
  const connections: Connection[] = [];
  const hubNode: NodePosition = { x: hubX, y: hubY, chain: {} as ChainStatus };

  nodes.forEach((node) => {
    connections.push({
      from: hubNode,
      to: node,
      key: `hub-${node.chain.network}`,
    });
  });

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].chain.category === nodes[j].chain.category) {
        connections.push({
          from: nodes[i],
          to: nodes[j],
          key: `${nodes[i].chain.network}-${nodes[j].chain.network}`,
        });
      }
    }
  }

  return connections;
}

function NetworkMeshVisualization({
  chains,
  hoveredChain,
  onHover,
}: {
  chains: ChainStatus[];
  hoveredChain: string | null;
  onHover: (network: string | null) => void;
}) {
  const svgWidth = 900;
  const svgHeight = 500;
  const hubX = svgWidth / 2;
  const hubY = svgHeight / 2;

  const nodes = useMemo(() => generateNodePositions(chains, svgWidth, svgHeight), [chains]);
  const connections = useMemo(() => generateConnections(nodes, hubX, hubY), [nodes, hubX, hubY]);

  const hoveredNode = nodes.find((n) => n.chain.network === hoveredChain);

  return (
    <div
      className="w-full relative rounded-md border border-border/50 bg-gradient-to-br from-background via-card/30 to-background overflow-hidden"
      data-testid="network-mesh-visualization"
    >
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full"
        style={{ height: "auto", maxHeight: "500px" }}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="rgb(16, 185, 129)" stopOpacity="0" />
          </radialGradient>
          <filter id="nodeGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <style>{`
          @keyframes meshPulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.08); }
          }
          @keyframes lineBreath {
            0%, 100% { opacity: 0.15; }
            50% { opacity: 0.35; }
          }
          @keyframes hubRing {
            0%, 100% { r: 38; opacity: 0.4; }
            50% { r: 44; opacity: 0.15; }
          }
          .mesh-node {
            animation: meshPulse 3s ease-in-out infinite;
            transform-origin: center;
            cursor: pointer;
          }
          .mesh-line {
            animation: lineBreath 4s ease-in-out infinite;
          }
          .mesh-node-dimmed { opacity: 0.2; }
          .mesh-line-dimmed { opacity: 0.05 !important; }
          .mesh-node-bright { opacity: 1; filter: url(#nodeGlow); }
          .mesh-line-bright { opacity: 0.6 !important; stroke-width: 1.5 !important; }
        `}</style>

        {connections.map((conn, i) => {
          const isHubConn = conn.key.startsWith("hub-");
          const relatedToHovered =
            hoveredChain && (conn.key.includes(hoveredChain) || conn.key === `hub-${hoveredChain}`);
          const dimClass = hoveredChain
            ? relatedToHovered
              ? "mesh-line-bright"
              : "mesh-line-dimmed"
            : "mesh-line";

          return (
            <g key={conn.key}>
              <line
                x1={conn.from.x}
                y1={conn.from.y}
                x2={conn.to.x}
                y2={conn.to.y}
                stroke={isHubConn ? "rgb(16, 185, 129)" : "currentColor"}
                strokeWidth="1"
                strokeOpacity="0.2"
                className={`${dimClass} text-muted-foreground`}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
              {isHubConn && i < 8 && (
                <circle r="2" fill="rgb(16, 185, 129)" opacity="0.8">
                  <animateMotion
                    dur={`${3 + (i % 3)}s`}
                    repeatCount="indefinite"
                    path={`M${conn.from.x},${conn.from.y} L${conn.to.x},${conn.to.y}`}
                  />
                </circle>
              )}
            </g>
          );
        })}

        <circle cx={hubX} cy={hubY} r="60" fill="url(#hubGlow)" />
        <circle
          cx={hubX}
          cy={hubY}
          r="38"
          fill="none"
          stroke="rgb(16, 185, 129)"
          strokeWidth="1.5"
          strokeOpacity="0.4"
        >
          <animate attributeName="r" values="38;44;38" dur="3s" repeatCount="indefinite" />
          <animate
            attributeName="opacity"
            values="0.4;0.15;0.4"
            dur="3s"
            repeatCount="indefinite"
          />
        </circle>
        <circle
          cx={hubX}
          cy={hubY}
          r="24"
          fill="rgb(16, 185, 129)"
          fillOpacity="0.15"
          stroke="rgb(16, 185, 129)"
          strokeWidth="1"
        />
        <circle cx={hubX} cy={hubY} r="10" fill="rgb(16, 185, 129)" fillOpacity="0.6" />
        <text
          x={hubX}
          y={hubY - 50}
          textAnchor="middle"
          className="text-[11px] font-semibold fill-foreground"
          opacity="0.8"
        >
          Chain Evidence
        </text>
        <text
          x={hubX}
          y={hubY - 38}
          textAnchor="middle"
          className="text-[11px] font-semibold fill-foreground"
          opacity="0.8"
        >
          Mesh
        </text>

        {nodes.map((node, i) => {
          const colors = categoryColors[node.chain.category];
          const isConnected = node.chain.status === "connected";
          const isHovered = hoveredChain === node.chain.network;
          const dimClass = hoveredChain
            ? isHovered
              ? "mesh-node-bright"
              : "mesh-node-dimmed"
            : "";

          return (
            <g
              key={node.chain.network}
              className={`mesh-node ${dimClass}`}
              style={{ animationDelay: `${i * 0.15}s` }}
              onMouseEnter={() => onHover(node.chain.network)}
              onMouseLeave={() => onHover(null)}
              data-testid={`mesh-node-${node.chain.network}`}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r="18"
                fill={colors.svgFill}
                fillOpacity="0.12"
                stroke={colors.svgFill}
                strokeWidth="1"
                strokeOpacity="0.5"
              />
              <circle cx={node.x} cy={node.y} r="8" fill={colors.svgFill} fillOpacity="0.5" />
              <circle
                cx={node.x + 12}
                cy={node.y - 12}
                r="3"
                fill={isConnected ? "rgb(34, 197, 94)" : "rgb(239, 68, 68)"}
              />
              {isConnected && (
                <circle
                  cx={node.x + 12}
                  cy={node.y - 12}
                  r="3"
                  fill="none"
                  stroke={isConnected ? "rgb(34, 197, 94)" : "rgb(239, 68, 68)"}
                  strokeWidth="1"
                  opacity="0.6"
                >
                  <animate attributeName="r" values="3;6;3" dur="2s" repeatCount="indefinite" />
                  <animate
                    attributeName="opacity"
                    values="0.6;0;0.6"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <text
                x={node.x}
                y={node.y + 28}
                textAnchor="middle"
                className="text-[9px] fill-foreground"
                opacity="0.7"
              >
                {node.chain.displayName.length > 12
                  ? node.chain.displayName.slice(0, 11) + "..."
                  : node.chain.displayName}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredNode && (
        <div
          className="absolute pointer-events-none z-10 bg-card border border-border/50 rounded-md p-3 shadow-lg min-w-[180px]"
          style={{
            left: `${(hoveredNode.x / svgWidth) * 100}%`,
            top: `${(hoveredNode.y / svgHeight) * 100}%`,
            transform:
              hoveredNode.x > svgWidth / 2 ? "translate(-110%, -50%)" : "translate(10%, -50%)",
          }}
          role="tooltip"
          data-testid={`tooltip-${hoveredNode.chain.network}`}
        >
          <div className="flex items-center gap-2 mb-2">
            <PulsingDot connected={hoveredNode.chain.status === "connected"} />
            <span className="text-sm font-semibold text-foreground">
              {hoveredNode.chain.displayName}
            </span>
          </div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between gap-4">
              <span>Block Height</span>
              <span className="font-mono text-foreground">
                {formatBlockHeight(hoveredNode.chain.blockHeight)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Chain ID</span>
              <span className="font-mono text-foreground">
                {hoveredNode.chain.chainId ?? "\u2014"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Latency</span>
              <span className="font-mono text-foreground">
                {hoveredNode.chain.latency ? `${hoveredNode.chain.latency}ms` : "\u2014"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Category</span>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                {categoryLabels[hoveredNode.chain.category]}
              </Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ChainEvidenceMesh() {
  const { data, isLoading, refetch, isFetching } = useQuery<ChainStatusResponse>({
    queryKey: ["/api/public/chains/status"],
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const [hoveredChain, setHoveredChain] = useState<string | null>(null);

  const categories = ["privacy", "layer1", "layer2", "defi", "enterprise"];

  const chainsByCategory = categories.reduce(
    (acc, cat) => {
      acc[cat] = data?.statuses.filter((s) => s.category === cat) || [];
      return acc;
    },
    {} as Record<string, ChainStatus[]>,
  );

  const connectedCount = data?.connected || 0;
  const totalCount = data?.total || 0;

  const handleNodeHover = useCallback((network: string | null) => {
    setHoveredChain(network);
  }, []);

  return (
    <div className="space-y-8" data-testid="chain-evidence-mesh">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-gradient-to-br from-emerald-500/20 to-purple-500/20 border border-emerald-500/30">
            <Boxes className="h-5 w-5 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Network Topology</h2>
            <p className="text-sm text-muted-foreground">
              {connectedCount}/{totalCount} nodes active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-sm font-semibold text-green-600 dark:text-green-400">
              {connectedCount} Live
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2"
            data-testid="refresh-chains-btn"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="w-full h-[300px] sm:h-[400px] lg:h-[500px] rounded-md border border-border/50 bg-card/30 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">Loading network mesh...</p>
          </div>
        </div>
      ) : data?.statuses && data.statuses.length > 0 ? (
        <NetworkMeshVisualization
          chains={data.statuses}
          hoveredChain={hoveredChain}
          onHover={handleNodeHover}
        />
      ) : null}

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-card/50 border border-border/50 p-1.5 rounded-md">
          <TabsTrigger
            value="all"
            className="text-xs rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm"
            data-testid="tab-all"
          >
            <Globe2 className="h-3.5 w-3.5 mr-1.5" />
            All ({totalCount})
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              className="text-xs rounded-md flex items-center gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              data-testid={`tab-${cat}`}
            >
              {categoryIcons[cat]}
              {categoryLabels[cat]} ({chainsByCategory[cat]?.length || 0})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => (
                <Card key={i} className="bg-card/50 border-border/50 overflow-hidden">
                  <div className="animate-pulse">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-muted rounded-md"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="h-14 bg-muted rounded-md"></div>
                        <div className="h-14 bg-muted rounded-md"></div>
                      </div>
                      <div className="h-12 bg-muted rounded-md"></div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {data?.statuses.map((chain, index) => (
                <ChainCard key={chain.network} chain={chain} index={index} />
              ))}
            </div>
          )}
        </TabsContent>

        {categories.map((cat) => {
          const colors = categoryColors[cat];
          return (
            <TabsContent key={cat} value={cat} className="mt-6">
              <div className={`mb-6 p-4 rounded-md ${colors.bg} ${colors.border} border`}>
                <h3 className={`text-lg font-semibold flex items-center gap-2 ${colors.text}`}>
                  {categoryIcons[cat]}
                  {categoryLabels[cat]} Networks
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {cat === "privacy" &&
                    "Privacy-preserving blockchains with zero-knowledge proofs and confidential transactions"}
                  {cat === "enterprise" &&
                    "Enterprise-grade blockchain platforms for regulated industries"}
                  {cat === "layer1" &&
                    "Base layer blockchain networks providing core consensus and security"}
                  {cat === "layer2" && "Scaling solutions built on top of Layer 1 networks"}
                  {cat === "defi" && "Decentralized finance focused blockchain platforms"}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {chainsByCategory[cat]?.map((chain, index) => (
                  <ChainCard key={chain.network} chain={chain} index={index} />
                ))}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

export default ChainEvidenceMesh;
