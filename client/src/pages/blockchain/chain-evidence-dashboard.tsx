import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Link2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Activity,
  Clock,
  Shield,
  FileCheck,
  Hash,
  Layers,
  RefreshCw,
  Database,
  Bot,
  Play,
  Pause,
  Zap,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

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

interface DashboardStats {
  health: ChainHealthData;
  recentEvidence: EvidenceRecord[];
  evidenceByType: {
    travelRule: EvidenceRecord[];
    reserveProof: EvidenceRecord[];
    cryptoShred: EvidenceRecord[];
  };
  summary: {
    totalRecent: number;
    networksActive: number;
    recommendedNetwork: string;
  };
}

interface AgentStatus {
  type: string;
  lastRun: string | null;
  status: "running" | "idle" | "error" | "stopped";
  alertsLast24h: number;
}

interface AgentAlert {
  agentType: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  network: string;
  recommendedAction: string;
  evidenceId?: string;
  metadata?: Record<string, unknown>;
}

interface AgentStatusResponse {
  isRunning: boolean;
  agents: AgentStatus[];
  recentAlerts: AgentAlert[];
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

function getAgentDisplayName(type: string): string {
  const names: Record<string, string> = {
    breach_sentinel: "Breach Sentinel",
    risk_assessment: "Risk Assessment",
    control_drift: "Control Drift",
  };
  return names[type] || type;
}

function getAgentDescription(type: string): string {
  const descriptions: Record<string, string> = {
    breach_sentinel: "Monitors for security breaches and anomalies",
    risk_assessment: "Evaluates chain risk levels continuously",
    control_drift: "Detects control configuration changes",
  };
  return descriptions[type] || "";
}

function StatusIcon({ status }: { status: "healthy" | "degraded" | "down" }) {
  if (status === "healthy") {
    return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  }
  if (status === "degraded") {
    return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  }
  return <XCircle className="h-4 w-4 text-red-500" />;
}

function NetworkCard({ network }: { network: NetworkHealth }) {
  return (
    <Card
      className={cn(
        "transition-all",
        network.status === "healthy" && "border-emerald-500/30 bg-emerald-500/5",
        network.status === "degraded" && "border-amber-500/30 bg-amber-500/5",
        network.status === "down" && "border-red-500/30 bg-red-500/5",
      )}
    >
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-center justify-between mb-2">
          {" "}
          <div className="flex items-center gap-2">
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
              <p className="text-sm font-medium">{getNetworkDisplayName(network.network)}</p>{" "}
              <p className="text-xs text-muted-foreground capitalize">{network.status}</p>{" "}
            </div>{" "}
          </div>{" "}
          <StatusIcon status={network.status} />{" "}
        </div>{" "}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {" "}
          <div>
            {" "}
            <p className="text-muted-foreground">Latency</p>{" "}
            <p className="font-mono">{network.latency ? `${network.latency}ms` : "N/A"}</p>{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="text-muted-foreground">Block</p>{" "}
            <p className="font-mono">{network.lastBlock?.toLocaleString() || "N/A"}</p>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function EvidenceRow({
  evidence,
  onFilterClick,
  onViewAuditTrail,
}: {
  evidence: EvidenceRecord;
  onFilterClick?: (use: string) => void;
  onViewAuditTrail?: (evidenceId: string) => void;
}) {
  return (
    <div
      className="flex items-center gap-4 p-3 border rounded-lg bg-card/50"
      data-testid={`evidence-row-${evidence.id}`}
    >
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
      <div className="flex-1 min-w-0">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <span className="text-sm font-medium">{evidence.evidenceType}</span>{" "}
          <Badge variant="outline" className="text-xs">
            {" "}
            {getNetworkDisplayName(evidence.network)}
          </Badge>{" "}
        </div>{" "}
        <p className="text-xs font-mono text-muted-foreground truncate">
          {" "}
          {evidence.dataHash}
        </p>{" "}
      </div>{" "}
      <div className="text-right">
        {" "}
        <p className="text-xs text-muted-foreground">
          {" "}
          Block #{evidence.blockNumber?.toLocaleString()}
        </p>{" "}
        <div className="flex gap-1 mt-1 flex-wrap justify-end">
          {" "}
          {evidence.complianceUse?.slice(0, 2).map((use) => (
            <Badge
              key={use}
              variant="secondary"
              className="text-xs cursor-pointer"
              onClick={() => onFilterClick?.(use)}
              data-testid={`badge-filter-${use}`}
            >
              {" "}
              {use}
            </Badge>
          ))}
        </div>{" "}
      </div>{" "}
      <Button
        size="sm"
        variant="ghost"
        className="shrink-0"
        onClick={() => onViewAuditTrail?.(evidence.id)}
        data-testid={`button-audit-trail-${evidence.id}`}
      >
        {" "}
        <FileCheck className="h-4 w-4" />{" "}
      </Button>{" "}
    </div>
  );
}

function AgentStatusCard({
  agent,
  onTrigger,
  isTriggering,
}: {
  agent: AgentStatus;
  onTrigger: (type: string) => void;
  isTriggering: boolean;
}) {
  const statusColors = {
    running: "bg-emerald-500/20 text-emerald-500 border-emerald-500/30",
    idle: "bg-blue-500/20 text-blue-500 border-blue-500/30",
    error: "bg-red-500/20 text-red-500 border-red-500/30",
    stopped: "bg-gray-500/20 text-gray-500 border-gray-500/30",
  };

  return (
    <div
      className="p-4 border rounded-lg bg-card/50 space-y-3"
      data-testid={`agent-card-${agent.type}`}
    >
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center">
            {" "}
            <Bot className="h-4 w-4 text-teal-500" />{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="text-sm font-medium">{getAgentDisplayName(agent.type)}</p>{" "}
            <p className="text-xs text-muted-foreground">{getAgentDescription(agent.type)}</p>{" "}
          </div>{" "}
        </div>{" "}
        <Badge className={cn("text-xs capitalize", statusColors[agent.status])}>
          {" "}
          {agent.status}
        </Badge>{" "}
      </div>{" "}
      <div className="grid grid-cols-2 gap-4 text-xs">
        {" "}
        <div>
          {" "}
          <p className="text-muted-foreground">Last Run</p>{" "}
          <p className="font-mono">
            {" "}
            {agent.lastRun ? new Date(agent.lastRun).toLocaleTimeString() : "Never"}
          </p>{" "}
        </div>{" "}
        <div>
          {" "}
          <p className="text-muted-foreground">Alerts (24h)</p>{" "}
          <p className="font-mono">{agent.alertsLast24h}</p>{" "}
        </div>{" "}
      </div>{" "}
      <Button
        size="sm"
        variant="outline"
        className="w-full"
        onClick={() => onTrigger(agent.type)}
        disabled={isTriggering || agent.status === "running"}
        data-testid={`button-trigger-${agent.type}`}
      >
        {" "}
        <Zap className="h-3 w-3 mr-2" /> Trigger Now
      </Button>{" "}
    </div>
  );
}

function SeverityBadge({ severity }: { severity: AgentAlert["severity"] }) {
  const colors = {
    critical: "bg-red-500/20 text-red-500 border-red-500/30",
    high: "bg-orange-500/20 text-orange-500 border-orange-500/30",
    medium: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
    low: "bg-blue-500/20 text-blue-500 border-blue-500/30",
  };

  return <Badge className={cn("text-xs capitalize", colors[severity])}> {severity}</Badge>;
}

function AlertRow({ alert }: { alert: AgentAlert }) {
  return (
    <div
      className="p-3 border rounded-lg bg-card/50 space-y-2"
      data-testid={`alert-row-${alert.title.replace(/\s+/g, "-").toLowerCase()}`}
    >
      {" "}
      <div className="flex items-start justify-between gap-2">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <AlertCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />{" "}
          <span className="text-sm font-medium">{alert.title}</span>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-shrink-0">
          {" "}
          <SeverityBadge severity={alert.severity} />{" "}
          <Badge variant="outline" className="text-xs">
            {" "}
            {getNetworkDisplayName(alert.network)}
          </Badge>{" "}
        </div>{" "}
      </div>{" "}
      <p className="text-xs text-muted-foreground">{alert.description}</p>{" "}
      {alert.evidenceId && (
        <div className="text-xs">
          {" "}
          <span className="text-muted-foreground">Evidence: </span>{" "}
          <a
            href={`#evidence-${alert.evidenceId}`}
            className="text-teal-500 hover:underline font-mono"
            data-testid={`link-evidence-${alert.evidenceId}`}
          >
            {" "}
            {alert.evidenceId}
          </a>{" "}
        </div>
      )}
      {alert.recommendedAction && (
        <div className="text-xs p-2 rounded bg-muted/50">
          {" "}
          <span className="font-medium">Recommended: </span>{" "}
          <span className="text-muted-foreground">{alert.recommendedAction}</span>{" "}
        </div>
      )}
    </div>
  );
}

export default function ChainEvidenceDashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [complianceFilter, setComplianceFilter] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    data: dashboardData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery<DashboardStats>({
    queryKey: ["/api/chain-evidence/dashboard-stats", { refreshKey }],
    queryFn: async () => {
      const response = await fetch("/api/chain-evidence/dashboard-stats");
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard stats");
      }
      return response.json();
    },
    refetchInterval: 30000,
  });

  const { data: agentStatus, isLoading: agentStatusLoading } = useQuery<AgentStatusResponse>({
    queryKey: ["/api/chain-agents/status"],
    queryFn: async () => {
      const response = await fetch("/api/chain-agents/status");
      if (!response.ok) {
        throw new Error("Failed to fetch agent status");
      }
      return response.json();
    },
    refetchInterval: 15000,
  });

  const startAgentsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chain-agents/start");
      return response.json();
    },
    onSuccess: () => {
      try {
        toast({
          title: "Agents Started",
          description: "All autonomous chain agents are now running.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/chain-agents/status"] });
      } catch (error) {
        console.error("Error in start agents success handler:", error);
      }
    },
    onError: (error) => {
      try {
        toast({
          title: "Failed to Start Agents",
          description: error instanceof Error ? error.message : "An error occurred",
          variant: "destructive",
        });
      } catch (e) {
        console.error("Error in start agents error handler:", e);
      }
    },
  });

  const stopAgentsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chain-agents/stop");
      return response.json();
    },
    onSuccess: () => {
      try {
        toast({
          title: "Agents Stopped",
          description: "All autonomous chain agents have been stopped.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/chain-agents/status"] });
      } catch (error) {
        console.error("Error in stop agents success handler:", error);
      }
    },
    onError: (error) => {
      try {
        toast({
          title: "Failed to Stop Agents",
          description: error instanceof Error ? error.message : "An error occurred",
          variant: "destructive",
        });
      } catch (e) {
        console.error("Error in stop agents error handler:", e);
      }
    },
  });

  const triggerAgentMutation = useMutation({
    mutationFn: async (agentType: string) => {
      const response = await apiRequest("POST", `/api/chain-agents/trigger/${agentType}`);
      return response.json();
    },
    onSuccess: (_data, agentType) => {
      try {
        toast({
          title: "Agent Triggered",
          description: `${getAgentDisplayName(agentType)}triggered`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/chain-agents/status"] });
      } catch (error) {
        console.error("Error in trigger agent success handler:", error);
      }
    },
    onError: (error, agentType) => {
      try {
        toast({
          title: "Failed to Trigger Agent",
          description: error instanceof Error ? error.message : `Failed to trigger ${agentType}`,
          variant: "destructive",
        });
      } catch (e) {
        console.error("Error in trigger agent error handler:", e);
      }
    },
  });

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
    refetch();
  };

  const handleStartAgents = () => {
    try {
      startAgentsMutation.mutate();
    } catch (error) {
      console.error("Error starting agents:", error);
    }
  };

  const handleStopAgents = () => {
    try {
      stopAgentsMutation.mutate();
    } catch (error) {
      console.error("Error stopping agents:", error);
    }
  };

  const handleTriggerAgent = (agentType: string) => {
    try {
      triggerAgentMutation.mutate(agentType);
    } catch (error) {
      console.error("Error triggering agent:", error);
    }
  };

  const handleComplianceFilter = (use: string) => {
    setComplianceFilter((prev) => (prev === use ? null : use));
  };

  const handleViewAuditTrail = (evidenceId: string) => {
    toast({
      title: "Viewing Audit Trail",
      description: `Audit trail for${evidenceId.substring(0, 8)}`,
    });
    window.open(`/halogate-admin/audit-log?evidenceId=${evidenceId}`, "_blank");
  };

  const filteredEvidence = complianceFilter
    ? dashboardData?.recentEvidence?.filter((e) => e.complianceUse?.includes(complianceFilter))
    : dashboardData?.recentEvidence;

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="chain-evidence-dashboard-loading">
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <Skeleton className="h-8 w-64" /> <Skeleton className="h-10 w-32" />{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {" "}
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <Skeleton className="h-96 lg:col-span-2" /> <Skeleton className="h-96" />{" "}
        </div>{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6" data-testid="chain-evidence-dashboard-error">
        {" "}
        <Card className="border-destructive/50 bg-destructive/5">
          {" "}
          <CardContent className="p-6 text-center">
            {" "}
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />{" "}
            <h3 className="text-lg font-semibold mb-2">Failed to Load Chain Evidence</h3>{" "}
            <p className="text-muted-foreground mb-4">
              Unable to connect to the Chain Evidence Mesh
            </p>{" "}
            <Button onClick={() => refetch()} data-testid="button-retry">
              {" "}
              Retry
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  const { health, recentEvidence, summary } = dashboardData || {};

  return (
    <div className="space-y-6" data-testid="chain-evidence-dashboard">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {" "}
            <Link2 className="h-6 w-6 text-primary" /> Chain Evidence Mesh
          </h1>{" "}
          <p className="text-muted-foreground">
            Cryptographically verifiable multi-chain compliance telemetry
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
      </div>{" "}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                {" "}
                <Activity className="h-5 w-5 text-emerald-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">{summary?.networksActive || 0}</p>{" "}
                <p className="text-xs text-muted-foreground">Active Networks</p>{" "}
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
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                {" "}
                <Database className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">{summary?.totalRecent || 0}</p>{" "}
                <p className="text-xs text-muted-foreground">Evidence Records</p>{" "}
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
              <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center">
                {" "}
                <Hash className="h-5 w-5 text-violet-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">SHA-256</p>{" "}
                <p className="text-xs text-muted-foreground">Hash Algorithm</p>{" "}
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
              <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center">
                {" "}
                <Layers className="h-5 w-5 text-teal-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-lg font-bold truncate">
                  {getNetworkDisplayName(summary?.recommendedNetwork || "ethereum-mainnet")}
                </p>{" "}
                <p className="text-xs text-muted-foreground">Recommended Network</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Activity className="h-5 w-5" /> Network Status
          </CardTitle>{" "}
          <CardDescription>Real-time blockchain network connectivity</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {" "}
            {health?.networks?.map((network) => (
              <NetworkCard key={network.network} network={network} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="autonomous-agents-card">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-lg flex items-center gap-2">
                {" "}
                <Bot className="h-5 w-5 text-teal-500" /> Autonomous Chain Agents
              </CardTitle>{" "}
              <CardDescription>
                AI-powered agents monitoring blockchain compliance
              </CardDescription>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              {agentStatus?.isRunning ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleStopAgents}
                  disabled={stopAgentsMutation.isPending || startAgentsMutation.isPending}
                  aria-disabled={stopAgentsMutation.isPending || startAgentsMutation.isPending}
                  data-testid="button-stop-all-agents"
                >
                  {" "}
                  {stopAgentsMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Pause className="h-4 w-4 mr-2" />
                  )}
                  {stopAgentsMutation.isPending ? "Stopping..." : "Stop All"}
                </Button>
              ) : (
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleStartAgents}
                  disabled={startAgentsMutation.isPending || stopAgentsMutation.isPending}
                  aria-disabled={startAgentsMutation.isPending || stopAgentsMutation.isPending}
                  data-testid="button-start-all-agents"
                >
                  {" "}
                  {startAgentsMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  {startAgentsMutation.isPending ? "Starting..." : "Start All"}
                </Button>
              )}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {agentStatusLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              {(
                agentStatus?.agents || [
                  {
                    type: "breach_sentinel",
                    lastRun: null,
                    status: "stopped" as const,
                    alertsLast24h: 0,
                  },
                  {
                    type: "risk_assessment",
                    lastRun: null,
                    status: "stopped" as const,
                    alertsLast24h: 0,
                  },
                  {
                    type: "control_drift",
                    lastRun: null,
                    status: "stopped" as const,
                    alertsLast24h: 0,
                  },
                ]
              ).map((agent) => (
                <AgentStatusCard
                  key={agent.type}
                  agent={agent}
                  onTrigger={handleTriggerAgent}
                  isTriggering={triggerAgentMutation.isPending}
                />
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {agentStatus?.recentAlerts && agentStatus.recentAlerts.length > 0 && (
        <Card data-testid="recent-agent-alerts-card">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <AlertCircle className="h-5 w-5 text-amber-500" /> Recent Agent Alerts
            </CardTitle>{" "}
            <CardDescription>
              Critical findings from autonomous chain monitoring
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              {agentStatus.recentAlerts.map((alert, index) => (
                <AlertRow key={`${alert.agentType}-${index}`} alert={alert} />
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {" "}
        <Card className="lg:col-span-2">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <FileCheck className="h-5 w-5" /> Recent Evidence
                </CardTitle>{" "}
                <CardDescription>Latest blockchain evidence records</CardDescription>{" "}
              </div>{" "}
              {complianceFilter && (
                <Badge
                  variant="secondary"
                  className="cursor-pointer flex items-center gap-1"
                  onClick={() => setComplianceFilter(null)}
                  data-testid="badge-clear-filter"
                >
                  {" "}
                  {complianceFilter}
                  <XCircle className="h-3 w-3" />{" "}
                </Badge>
              )}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {filteredEvidence && filteredEvidence.length > 0 ? (
              <div className="space-y-3">
                {" "}
                {filteredEvidence.map((evidence) => (
                  <EvidenceRow
                    key={evidence.id}
                    evidence={evidence}
                    onFilterClick={handleComplianceFilter}
                    onViewAuditTrail={handleViewAuditTrail}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {" "}
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                <p>
                  {complianceFilter
                    ? `No evidence for "${complianceFilter}"`
                    : "No evidence records yet"}
                </p>{" "}
                <p className="text-sm">
                  {" "}
                  {complianceFilter
                    ? "Try clearing the filter to see all evidence"
                    : "Evidence will appear as compliance operations are performed"}
                </p>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5" /> Compliance Uses
            </CardTitle>{" "}
            <CardDescription>Evidence by compliance category</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors",
                complianceFilter === "travel_rule"
                  ? "bg-primary/10 border-primary"
                  : "bg-card/50 hover-elevate",
              )}
              onClick={() => handleComplianceFilter("travel_rule")}
              data-testid="filter-travel-rule"
            >
              {" "}
              <div className="flex items-center justify-between mb-2">
                {" "}
                <span className="text-sm font-medium">Travel Rule</span>{" "}
                <Badge variant="secondary">
                  {" "}
                  {dashboardData?.evidenceByType?.travelRule?.length || 0}
                </Badge>{" "}
              </div>{" "}
              <p className="text-xs text-muted-foreground">
                {" "}
                FATF R.16 wallet verification evidence
              </p>{" "}
            </div>{" "}
            <div
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors",
                complianceFilter === "reserve_proof"
                  ? "bg-primary/10 border-primary"
                  : "bg-card/50 hover-elevate",
              )}
              onClick={() => handleComplianceFilter("reserve_proof")}
              data-testid="filter-reserve-proof"
            >
              {" "}
              <div className="flex items-center justify-between mb-2">
                {" "}
                <span className="text-sm font-medium">Reserve Proof</span>{" "}
                <Badge variant="secondary">
                  {" "}
                  {dashboardData?.evidenceByType?.reserveProof?.length || 0}
                </Badge>{" "}
              </div>{" "}
              <p className="text-xs text-muted-foreground">
                {" "}
                MiCA stablecoin reserve attestations
              </p>{" "}
            </div>{" "}
            <div
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors",
                complianceFilter === "crypto_shred"
                  ? "bg-primary/10 border-primary"
                  : "bg-card/50 hover-elevate",
              )}
              onClick={() => handleComplianceFilter("crypto_shred")}
              data-testid="filter-crypto-shred"
            >
              {" "}
              <div className="flex items-center justify-between mb-2">
                {" "}
                <span className="text-sm font-medium">Crypto-Shred</span>{" "}
                <Badge variant="secondary">
                  {" "}
                  {dashboardData?.evidenceByType?.cryptoShred?.length || 0}
                </Badge>{" "}
              </div>{" "}
              <p className="text-xs text-muted-foreground">
                {" "}
                GDPR Art. 17 erasure proof anchoring
              </p>{" "}
            </div>{" "}
            <div
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors",
                complianceFilter === "audit_trail"
                  ? "bg-primary/10 border-primary"
                  : "bg-card/50 hover-elevate",
              )}
              onClick={() => handleComplianceFilter("audit_trail")}
              data-testid="filter-audit-trail"
            >
              {" "}
              <div className="flex items-center justify-between mb-2">
                {" "}
                <span className="text-sm font-medium">Audit Trail</span>{" "}
                <Badge variant="secondary">
                  {" "}
                  {dashboardData?.recentEvidence?.filter((e) =>
                    e.complianceUse?.includes("audit_trail"),
                  )?.length || 0}
                </Badge>{" "}
              </div>{" "}
              <p className="text-xs text-muted-foreground">
                {" "}
                Immutable compliance activity records
              </p>{" "}
            </div>{" "}
            <div className="pt-4 border-t">
              {" "}
              <h4 className="text-sm font-medium mb-2">Evidence Integrity</h4>{" "}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />{" "}
                <span>SHA-256 hash verification enabled</span>{" "}
              </div>{" "}
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />{" "}
                <span>Block anchoring for tamper detection</span>{" "}
              </div>{" "}
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />{" "}
                <span>7-year retention for audit trails</span>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
