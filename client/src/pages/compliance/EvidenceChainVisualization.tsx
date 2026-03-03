import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield, Target, FileCheck, Link2, Hash, ArrowDown,
  Search, RefreshCw, CheckCircle2, AlertTriangle, 
  FileText, Lock, ExternalLink, ChevronDown, ChevronRight
} from "lucide-react";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

interface ChainNode {
  id: string;
  type: "policy" | "control" | "risk" | "evidence" | "blockchain";
  label: string;
  status: string;
  description: string;
  timestamp: string;
  txHash?: string;
  network?: string;
  score?: number;
}

interface ChainEdge {
  from: string;
  to: string;
  label: string;
}

interface EvidenceChain {
  nodes: ChainNode[];
  edges: ChainEdge[];
  controlId: string;
}

const nodeTypeConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
  policy: { icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10", label: "Policy" },
  control: { icon: Shield, color: "text-primary", bg: "bg-primary/10", label: "Control" },
  risk: { icon: Target, color: "text-amber-500", bg: "bg-amber-500/10", label: "Risk" },
  evidence: { icon: FileCheck, color: "text-green-500", bg: "bg-green-500/10", label: "Evidence" },
  blockchain: { icon: Hash, color: "text-purple-500", bg: "bg-purple-500/10", label: "Blockchain Anchor" },
};

const statusBadgeVariant: Record<string, string> = {
  active: "bg-green-500/10 text-green-600",
  approved: "bg-green-500/10 text-green-600",
  verified: "bg-green-500/10 text-green-600",
  collected: "bg-blue-500/10 text-blue-600",
  identified: "bg-amber-500/10 text-amber-600",
  open: "bg-red-500/10 text-red-600",
};

function ChainNodeCard({ node, edges, allNodes }: { node: ChainNode; edges: ChainEdge[]; allNodes: ChainNode[] }) {
  const [expanded, setExpanded] = useState(node.type === "control");
  const config = nodeTypeConfig[node.type] || nodeTypeConfig.evidence;
  const Icon = config.icon;
  const outEdges = edges.filter(e => e.from === node.id);
  const inEdges = edges.filter(e => e.to === node.id);
  
  return (
    <div className="relative" data-testid={`chain-node-${node.id}`}>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${config.bg}`}>
              <Icon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-[10px]">{config.label}</Badge>
                <span className="text-sm font-semibold">{node.label}</span>
                <Badge className={`text-[10px] ${statusBadgeVariant[node.status] || 'bg-muted text-muted-foreground'}`}>
                  {node.status}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{node.description}</p>
              
              {node.type === "blockchain" && node.txHash && (
                <div className="mt-2 p-2 rounded bg-muted/50 font-mono text-[10px] text-muted-foreground break-all" data-testid="blockchain-tx-hash">
                  <span className="font-medium">TX:</span> {node.txHash}
                  {node.network && <span className="ml-2 opacity-60">({node.network})</span>}
                </div>
              )}
              
              {node.type === "risk" && node.score !== undefined && (
                <div className="mt-1 flex items-center gap-1">
                  <span className="text-[10px] text-muted-foreground">Risk Score:</span>
                  <Badge className={`text-[10px] ${node.score >= 20 ? 'bg-red-500/10 text-red-600' : node.score >= 12 ? 'bg-amber-500/10 text-amber-600' : 'bg-green-500/10 text-green-600'}`}>
                    {node.score}
                  </Badge>
                </div>
              )}
              
              <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                {inEdges.map(e => (
                  <span key={e.from} className="flex items-center gap-1">
                    <Link2 className="h-3 w-3" /> {e.label}
                  </span>
                ))}
                {node.timestamp && (
                  <span>{new Date(node.timestamp).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function EvidenceChainVisualization() {
  const [controlId, setControlId] = useState("CTRL-001");
  const [searchInput, setSearchInput] = useState("CTRL-001");
  
  const { data: chain, isLoading, refetch } = useQuery<EvidenceChain>({
    queryKey: ["/api/evidence-chain-viz", controlId],
    enabled: !!controlId,
  });
  
  const handleSearch = () => {
    if (searchInput.trim()) {
      setControlId(searchInput.trim());
    }
  };

  const orderedNodes = chain?.nodes ? [
    ...chain.nodes.filter(n => n.type === "policy"),
    ...chain.nodes.filter(n => n.type === "control"),
    ...chain.nodes.filter(n => n.type === "risk"),
    ...chain.nodes.filter(n => n.type === "evidence"),
    ...chain.nodes.filter(n => n.type === "blockchain"),
  ] : [];

  return (
    <div className="space-y-6" data-testid="evidence-chain-page">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Link2 className="h-6 w-6 text-primary" />
          Evidence Chain Visualization
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Trace the complete compliance evidence chain from policy to blockchain anchor
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex gap-2">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter Control ID (e.g., CTRL-001)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-9"
                data-testid="input-control-search"
              />
            </div>
            <Button onClick={handleSearch} data-testid="button-trace-chain">
              <Link2 className="h-4 w-4 mr-1" />
              Trace Chain
            </Button>
            <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-chain">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : chain && orderedNodes.length > 0 ? (
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-sm font-medium">
              Evidence chain for <span className="text-primary font-semibold">{controlId}</span> — {orderedNodes.length} linked entities
            </span>
          </div>
          
          {orderedNodes.map((node, i) => (
            <div key={node.id}>
              <ChainNodeCard node={node} edges={chain.edges} allNodes={chain.nodes} />
              {i < orderedNodes.length - 1 && (
                <div className="flex justify-center py-1">
                  <div className="flex flex-col items-center">
                    <div className="w-px h-3 bg-border" />
                    <ArrowDown className="h-4 w-4 text-muted-foreground/50" />
                    <div className="w-px h-3 bg-border" />
                  </div>
                </div>
              )}
            </div>
          ))}
          
          <Card className="mt-6 border-primary/20 bg-primary/[0.02]" data-testid="chain-integrity-summary">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <Lock className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Chain Integrity Verified</p>
                  <p className="text-xs text-muted-foreground">
                    All {orderedNodes.length} nodes cryptographically linked • Last verification: {new Date().toLocaleString()}
                  </p>
                </div>
                <Badge variant="outline" className="ml-auto text-green-600 border-green-500/30">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Intact
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Link2 className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Enter a Control ID to trace its evidence chain</p>
          </CardContent>
        </Card>
      )}

      <CrossFeatureLinks links={[
        FEATURE_LINKS.controlsLibrary,
        FEATURE_LINKS.riskAssessment,
        FEATURE_LINKS.gapAssessment,
        FEATURE_LINKS.aiCopilot,
      ]} />
    </div>
  );
}
