import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, fetchWithCsrf } from "@/lib/queryClient";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Link2,
  Shield,
  FileCheck,
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  Clock,
  Hash,
  Layers,
  RefreshCw,
  Database,
  Search,
  Filter,
  Calendar,
  FileJson,
  FileText,
  Package,
  TrendingUp,
  Globe,
  Lock,
  Verified,
  Sparkles,
  Eye,
  ExternalLink,
  Bell,
  Loader2,
} from "lucide-react";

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

interface EvidenceDetail extends EvidenceRecord {
  blockHash?: string;
  transactionHash?: string;
  explorerUrl?: string;
  metadata?: Record<string, unknown>;
  verifiedAt?: string;
}

interface ChainAlert {
  id: string;
  type: "warning" | "error" | "info";
  title: string;
  message: string;
  network?: string;
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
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

function getComplianceUseLabel(use: string): string {
  const labels: Record<string, string> = {
    audit_trail: "Audit Trail",
    reserve_proof: "Reserve Proof",
    travel_rule: "Travel Rule",
    crypto_shred: "Crypto Shred",
    block_proof: "Block Proof",
    balance_verification: "Balance Verification",
    transaction_proof: "Transaction Proof",
  };
  return labels[use] || use.replace(/_/g, " ");
}

function getEvidenceTypeIcon(type: string) {
  switch (type) {
    case "block_proof":
      return <Layers className="h-4 w-4" />;
    case "balance":
      return <Database className="h-4 w-4" />;
    case "transaction":
      return <Activity className="h-4 w-4" />;
    case "reserve_attestation":
      return <Lock className="h-4 w-4" />;
    default:
      return <FileCheck className="h-4 w-4" />;
  }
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

function NetworkHealthCard({ network }: { network: NetworkHealth }) {
  return (
    <div
      className={cn(
        "p-4 rounded-lg border transition-all",
        network.status === "healthy" && "border-emerald-500/30 bg-emerald-500/5",
        network.status === "degraded" && "border-amber-500/30 bg-amber-500/5",
        network.status === "down" && "border-red-500/30 bg-red-500/5",
      )}
      data-testid={`network-health-${network.network}`}
    >
      {" "}
      <div className="flex items-center justify-between mb-2">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
              network.status === "healthy" &&
                "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
              network.status === "degraded" && "bg-amber-500/20 text-amber-600 dark:text-amber-400",
              network.status === "down" && "bg-red-500/20 text-red-600 dark:text-red-400",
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
    </div>
  );
}

function EvidenceCard({
  evidence,
  onSelect,
  isSelected,
}: {
  evidence: EvidenceRecord;
  onSelect: (id: string) => void;
  isSelected: boolean;
}) {
  return (
    <div
      className={cn(
        "p-4 border rounded-lg bg-card transition-all cursor-pointer",
        isSelected && "border-primary ring-1 ring-primary",
        "hover-elevate",
      )}
      onClick={() => onSelect(evidence.id)}
      data-testid={`evidence-card-${evidence.id}`}
    >
      {" "}
      <div className="flex items-start justify-between gap-4">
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
              <Verified className="h-5 w-5 text-emerald-500" />
            ) : (
              <Clock className="h-5 w-5 text-muted-foreground" />
            )}
          </div>{" "}
          <div className="min-w-0">
            {" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <span className="text-sm font-medium flex items-center gap-1">
                {" "}
                {getEvidenceTypeIcon(evidence.evidenceType)}
                {evidence.evidenceType.replace(/_/g, " ")}
              </span>{" "}
              <Badge variant="outline" className="text-xs">
                {" "}
                {getNetworkDisplayName(evidence.network)}
              </Badge>{" "}
              {evidence.isVerified && (
                <Badge
                  variant="secondary"
                  className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                >
                  {" "}
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Verified
                </Badge>
              )}
            </div>{" "}
            <p className="text-xs font-mono text-muted-foreground truncate max-w-[300px] mt-1">
              {" "}
              {evidence.dataHash}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="text-right shrink-0">
          {" "}
          <p className="text-xs text-muted-foreground">
            {" "}
            Block #{evidence.blockNumber?.toLocaleString() || "Pending"}
          </p>{" "}
          <p className="text-xs text-muted-foreground mt-1">
            {" "}
            {format(new Date(evidence.createdAt), "MMM d, yyyy HH:mm")}
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="flex gap-1 mt-3 flex-wrap">
        {" "}
        {evidence.complianceUse?.map((use) => (
          <Badge key={use} variant="secondary" className="text-xs">
            {" "}
            {getComplianceUseLabel(use)}
          </Badge>
        ))}
      </div>{" "}
    </div>
  );
}

function AuditReadinessScore({ evidence }: { evidence: EvidenceRecord[] }) {
  const verifiedCount = evidence.filter((e) => e.isVerified).length;
  const totalCount = evidence.length;
  const score = totalCount > 0 ? Math.round((verifiedCount / totalCount) * 100) : 0;

  const complianceTypes = ["audit_trail", "reserve_proof", "travel_rule", "crypto_shred"];
  const coveredTypes = new Set(evidence.flatMap((e) => e.complianceUse || []));
  const typesCoverage = Math.round(
    (complianceTypes.filter((t) => coveredTypes.has(t)).length / complianceTypes.length) * 100,
  );

  return (
    <Card data-testid="audit-readiness-score">
      {" "}
      <CardHeader className="pb-2">
        {" "}
        <CardTitle className="text-lg flex items-center gap-2">
          {" "}
          <TrendingUp className="h-5 w-5 text-primary" /> Audit Readiness Score
        </CardTitle>{" "}
        <CardDescription>Evidence coverage for compliance audits</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div className="text-center">
          {" "}
          <div className="text-5xl font-bold text-primary">{score}%</div>{" "}
          <p className="text-sm text-muted-foreground mt-1">Overall Verification Rate</p>{" "}
        </div>{" "}
        <div className="space-y-3">
          {" "}
          <div>
            {" "}
            <div className="flex justify-between text-sm mb-1">
              {" "}
              <span>Evidence Verified</span>{" "}
              <span className="font-medium">
                {" "}
                {verifiedCount}/{totalCount}
              </span>{" "}
            </div>{" "}
            <Progress value={score} className="h-2" />{" "}
          </div>{" "}
          <div>
            {" "}
            <div className="flex justify-between text-sm mb-1">
              {" "}
              <span>Compliance Types Covered</span>{" "}
              <span className="font-medium">{typesCoverage}%</span>{" "}
            </div>{" "}
            <Progress value={typesCoverage} className="h-2" />{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-2 gap-2 pt-2">
          {" "}
          {complianceTypes.map((type) => (
            <div
              key={type}
              className={cn(
                "p-2 rounded-md text-xs flex items-center gap-2",
                coveredTypes.has(type)
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {" "}
              {coveredTypes.has(type) ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <XCircle className="h-3 w-3" />
              )}
              {getComplianceUseLabel(type)}
            </div>
          ))}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function EvidenceDetailPanel({
  evidenceId,
  onClose,
  onVerify,
  isVerifying,
}: {
  evidenceId: string;
  onClose: () => void;
  onVerify: (id: string) => void;
  isVerifying: boolean;
}) {
  const { data: responseData, isLoading } = useQuery<{ evidence: EvidenceDetail }>({
    queryKey: ["/api/customer/chain-evidence", evidenceId],
    enabled: !!evidenceId,
  });

  const detail = responseData?.evidence;

  if (isLoading) {
    return (
      <Card data-testid="evidence-detail-panel-loading">
        {" "}
        <CardContent className="p-6">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Loader2 className="h-4 w-4 animate-spin" />{" "}
            <span className="text-muted-foreground">Loading evidence details...</span>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  if (!detail) {
    return null;
  }

  return (
    <Card data-testid="evidence-detail-panel">
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Eye className="h-5 w-5 text-primary" /> Evidence Details
          </CardTitle>{" "}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-detail"
            aria-label="Close"
          >
            {" "}
            <XCircle className="h-4 w-4" />{" "}
          </Button>{" "}
        </div>{" "}
        <CardDescription>
          {" "}
          Full metadata for evidence record {evidenceId.slice(0, 12)}...
        </CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Badge variant="outline"> {getNetworkDisplayName(detail.network || "")}</Badge>{" "}
          <Badge variant="secondary"> {(detail.evidenceType || "").replace(/_/g, " ")}</Badge>{" "}
          {detail.isVerified ? (
            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              {" "}
              <Verified className="h-3 w-3 mr-1" /> Verified
            </Badge>
          ) : (
            <Badge variant="outline" className="text-amber-600 dark:text-amber-400">
              {" "}
              <Clock className="h-3 w-3 mr-1" /> Pending Verification
            </Badge>
          )}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {" "}
          <div className="space-y-3">
            {" "}
            <div>
              {" "}
              <p className="text-xs text-muted-foreground uppercase font-medium">Data Hash</p>{" "}
              <p className="text-sm font-mono break-all">{detail.dataHash || "N/A"}</p>{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-xs text-muted-foreground uppercase font-medium">
                Block Number
              </p>{" "}
              <p className="text-sm font-mono">
                {detail.blockNumber?.toLocaleString() || "Pending"}
              </p>{" "}
            </div>{" "}
            {detail.blockHash && (
              <div>
                {" "}
                <p className="text-xs text-muted-foreground uppercase font-medium">
                  Block Hash
                </p>{" "}
                <p className="text-sm font-mono break-all">{detail.blockHash}</p>{" "}
              </div>
            )}
          </div>{" "}
          <div className="space-y-3">
            {" "}
            {detail.createdAt && (
              <div>
                {" "}
                <p className="text-xs text-muted-foreground uppercase font-medium">Created</p>{" "}
                <p className="text-sm">{format(new Date(detail.createdAt), "PPpp")}</p>{" "}
              </div>
            )}
            {detail.verifiedAt && (
              <div>
                {" "}
                <p className="text-xs text-muted-foreground uppercase font-medium">
                  Verified At
                </p>{" "}
                <p className="text-sm">{format(new Date(detail.verifiedAt), "PPpp")}</p>{" "}
              </div>
            )}
            <div>
              {" "}
              <p className="text-xs text-muted-foreground uppercase font-medium">
                Compliance Uses
              </p>{" "}
              <div className="flex gap-1 flex-wrap mt-1">
                {" "}
                {detail.complianceUse?.map((use) => (
                  <Badge key={use} variant="secondary" className="text-xs">
                    {" "}
                    {getComplianceUseLabel(use)}
                  </Badge>
                ))}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex gap-2 pt-2">
          {" "}
          {!detail.isVerified && (
            <Button
              onClick={() => onVerify(detail.id)}
              disabled={isVerifying}
              data-testid="button-verify-hash"
            >
              {" "}
              {isVerifying ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Shield className="h-4 w-4 mr-2" />
              )}
              Verify Hash
            </Button>
          )}
          {detail.explorerUrl && (
            <Button
              variant="outline"
              onClick={() => window.open(detail.explorerUrl, "_blank")}
              data-testid="button-explorer-link"
            >
              {" "}
              <ExternalLink className="h-4 w-4 mr-2" /> View on Explorer
            </Button>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function AlertCard({
  alert,
  onAcknowledge,
  isAcknowledging,
}: {
  alert: ChainAlert;
  onAcknowledge: (id: string) => void;
  isAcknowledging: boolean;
}) {
  return (
    <div
      className={cn(
        "p-4 rounded-lg border",
        alert.type === "error" && "border-red-500/30 bg-red-500/5",
        alert.type === "warning" && "border-amber-500/30 bg-amber-500/5",
        alert.type === "info" && "border-blue-500/30 bg-blue-500/5",
        alert.acknowledged && "opacity-60",
      )}
      data-testid={`alert-card-${alert.id}`}
    >
      {" "}
      <div className="flex items-start justify-between gap-4">
        {" "}
        <div className="flex items-start gap-3">
          {" "}
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
              alert.type === "error" && "bg-red-500/20",
              alert.type === "warning" && "bg-amber-500/20",
              alert.type === "info" && "bg-blue-500/20",
            )}
          >
            {" "}
            {alert.type === "error" ? (
              <XCircle className="h-4 w-4 text-red-500" />
            ) : alert.type === "warning" ? (
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            ) : (
              <Bell className="h-4 w-4 text-blue-500" />
            )}
          </div>{" "}
          <div>
            {" "}
            <p className="text-sm font-medium">{alert.title}</p>{" "}
            <p className="text-sm text-muted-foreground">{alert.message}</p>{" "}
            <div className="flex items-center gap-2 mt-2">
              {" "}
              {alert.network && (
                <Badge variant="outline" className="text-xs">
                  {" "}
                  {getNetworkDisplayName(alert.network)}
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {" "}
                {format(new Date(alert.createdAt), "MMM d, HH:mm")}
              </span>{" "}
              {alert.acknowledged && (
                <Badge variant="secondary" className="text-xs bg-emerald-500/10 text-emerald-600">
                  {" "}
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Acknowledged
                </Badge>
              )}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {!alert.acknowledged && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAcknowledge(alert.id)}
            disabled={isAcknowledging}
            data-testid={`button-acknowledge-${alert.id}`}
          >
            {" "}
            {isAcknowledging ? <Loader2 className="h-3 w-3 animate-spin" /> : "Acknowledge"}
          </Button>
        )}
      </div>{" "}
    </div>
  );
}

export function CustomerChainEvidenceContent() {
  return <CustomerChainEvidence showHeader={false} />;
}

export default function CustomerChainEvidence({
  showHeader = true,
}: { showHeader?: boolean } = {}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [networkFilter, setNetworkFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [complianceFilter, setComplianceFilter] = useState<string>("all");
  const [selectedEvidence, setSelectedEvidence] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("browser");
  const [detailEvidenceId, setDetailEvidenceId] = useState<string | null>(null);
  const [acknowledgingAlertId, setAcknowledgingAlertId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  // Use customer-scoped API for tenant-specific evidence
  const {
    data: dashboardData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery<DashboardStats>({
    queryKey: ["/api/customer/chain-evidence/dashboard"],
    refetchInterval: 60000,
  });

  // Fetch readiness scorecard
  const { data: readinessData } = useQuery({
    queryKey: ["/api/customer/chain-evidence/readiness-scorecard"],
    refetchInterval: 120000,
  });

  // Fetch customer alerts
  const { data: alertsData } = useQuery<{ alerts: ChainAlert[] }>({
    queryKey: ["/api/customer/chain-evidence/alerts"],
    refetchInterval: 30000,
  });

  // Generate Evidence mutation (mock implementation for demo)
  const generateEvidenceMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return {
        id: `ev-${Date.now()}`,
        evidenceType: "block_proof",
        network: "ethereum-sepolia",
        dataHash: `0x${Math.random().toString(16).slice(2, 66).padEnd(64, "0")}`,
        blockNumber: Math.floor(Math.random() * 1000000) + 5000000,
        isVerified: true,
        createdAt: new Date().toISOString(),
      };
    },
    onSuccess: () => {
      toast({
        title: "Evidence Generated",
        description: "New blockchain evidence generated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/customer/chain-evidence/dashboard"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Could not generate evidence. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Verify Hash mutation (mock implementation for demo)
  const verifyHashMutation = useMutation({
    mutationFn: async (evidenceId: string) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return { evidenceId, verified: true, verifiedAt: new Date().toISOString() };
    },
    onSuccess: () => {
      toast({
        title: "Verification Complete",
        description: "Evidence hash has been verified successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/customer/chain-evidence/dashboard"] });
      if (detailEvidenceId) {
        queryClient.invalidateQueries({
          queryKey: ["/api/customer/chain-evidence", detailEvidenceId],
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Could not verify evidence hash.",
        variant: "destructive",
      });
    },
  });

  // Acknowledge Alert mutation (mock implementation for demo)
  const acknowledgeAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      setAcknowledgingAlertId(alertId);
      await new Promise((resolve) => setTimeout(resolve, 400));
      return { alertId, acknowledged: true, acknowledgedAt: new Date().toISOString() };
    },
    onSuccess: () => {
      toast({
        title: "Alert Acknowledged",
        description: "The alert has been acknowledged successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/customer/chain-evidence/alerts"] });
      setAcknowledgingAlertId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Acknowledgement Failed",
        description: error.message || "Could not acknowledge alert.",
        variant: "destructive",
      });
      setAcknowledgingAlertId(null);
    },
  });

  const allEvidence = useMemo(() => {
    if (!dashboardData) return [];
    const { recentEvidence, evidenceByType } = dashboardData;
    const all = [
      ...recentEvidence,
      ...evidenceByType.travelRule,
      ...evidenceByType.reserveProof,
      ...evidenceByType.cryptoShred,
    ];
    const unique = Array.from(new Map(all.map((e) => [e.id, e])).values());
    return unique;
  }, [dashboardData]);

  const filteredEvidence = useMemo(() => {
    return allEvidence.filter((evidence) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !evidence.dataHash.toLowerCase().includes(query) &&
          !evidence.evidenceType.toLowerCase().includes(query) &&
          !evidence.network.toLowerCase().includes(query)
        ) {
          return false;
        }
      }
      if (networkFilter !== "all" && evidence.network !== networkFilter) {
        return false;
      }
      if (typeFilter !== "all" && evidence.evidenceType !== typeFilter) {
        return false;
      }
      if (complianceFilter !== "all" && !evidence.complianceUse?.includes(complianceFilter)) {
        return false;
      }
      return true;
    });
  }, [allEvidence, searchQuery, networkFilter, typeFilter, complianceFilter]);

  const networks = useMemo(() => {
    const unique = new Set(allEvidence.map((e) => e.network));
    return Array.from(unique);
  }, [allEvidence]);

  const evidenceTypes = useMemo(() => {
    const unique = new Set(allEvidence.map((e) => e.evidenceType));
    return Array.from(unique);
  }, [allEvidence]);

  const handleSelectEvidence = (id: string) => {
    setSelectedEvidence((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      // Show detail panel when exactly one evidence is selected
      if (next.size === 1) {
        setDetailEvidenceId(Array.from(next)[0]);
      } else {
        setDetailEvidenceId(null);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedEvidence.size === filteredEvidence.length) {
      setSelectedEvidence(new Set());
      setDetailEvidenceId(null);
    } else {
      setSelectedEvidence(new Set(filteredEvidence.map((e) => e.id)));
      setDetailEvidenceId(null);
    }
  };

  const handleExportBundle = async (exportFormat: "json" | "pdf") => {
    if (isExporting) return;

    const selectedIds = Array.from(selectedEvidence);
    if (selectedIds.length === 0) {
      toast({
        title: "No Evidence Selected",
        description: "Please select evidence records to export.",
        variant: "destructive",
      });
      return;
    }

    setIsExporting(true);
    try {
      if (exportFormat === "json") {
        const response = await apiRequest("POST", "/api/customer/chain-evidence/export-bundle", {
          evidenceIds: selectedIds,
          format: "json",
          includeVerification: true,
          auditPurpose: "Compliance audit export",
        });

        const data = await response.json();
        const blob = new Blob([JSON.stringify(data.bundle, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `chain-evidence-audit-bundle-${format(new Date(), "yyyy-MM-dd")}.json`;
        a.click();
        URL.revokeObjectURL(url);

        toast({
          title: "Audit Bundle Exported",
          description: `Exported${selectedIds.length}evidence records`,
        });
      } else {
        toast({
          title: "PDF Export",
          description: "Generating your audit PDF, please wait…",
        });
        const response = await fetchWithCsrf("/api/customer/chain-evidence/export-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            evidenceIds: selectedIds,
            auditPurpose: "Compliance audit export",
          }),
        });
        if (!response.ok) throw new Error("PDF generation failed");
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `chain-evidence-audit-bundle-${format(new Date(), "yyyy-MM-dd")}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        toast({
          title: "PDF Downloaded",
          description: `Exported${selectedIds.length}evidence records as`,
        });
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not generate audit bundle. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshing",
      description: "Fetching latest chain evidence data...",
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="chain-evidence-loading">
        {" "}
        <PageBreadcrumb
          segments={[
            { label: "Compliance", href: "/compliance-evidence" },
            { label: "Chain Evidence", href: "/evidence-hub?tab=blockchain-verification" },
          ]}
        />{" "}
        <div className="flex items-center justify-between">
          {" "}
          <Skeleton className="h-8 w-64" /> <Skeleton className="h-10 w-32" />{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6" data-testid="chain-evidence-error">
        {" "}
        <Card className="border-destructive/50 bg-destructive/5">
          {" "}
          <CardContent className="p-6 text-center">
            {" "}
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />{" "}
            <h3 className="text-lg font-semibold mb-2">Failed to Load Chain Evidence</h3>{" "}
            <p className="text-muted-foreground mb-4">Unable to connect to the blockchain</p>{" "}
            <Button onClick={() => refetch()} data-testid="button-retry">
              {" "}
              Retry
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  const { health, summary } = dashboardData || {};
  const verifiedCount = allEvidence.filter((e) => e.isVerified).length;
  const verificationRate =
    allEvidence.length > 0 ? Math.round((verifiedCount / allEvidence.length) * 100) : 0;

  return (
    <div
      className={showHeader ? "space-y-6 p-6" : "space-y-6"}
      data-testid="customer-chain-evidence"
    >
      {" "}
      {showHeader && (
        <>
          {" "}
          <PageBreadcrumb
            segments={[
              { label: "Compliance", href: "/compliance-evidence" },
              { label: "Chain Evidence", href: "/evidence-hub?tab=blockchain-verification" },
            ]}
          />{" "}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold flex items-center gap-2">
                {" "}
                <Link2 className="h-6 w-6 text-primary" /> Blockchain Chain Evidence
              </h1>{" "}
              <p className="text-muted-foreground">
                Cryptographically verified compliance evidence from blockchain
              </p>{" "}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <Button
                onClick={() => generateEvidenceMutation.mutate()}
                disabled={generateEvidenceMutation.isPending}
                aria-disabled={generateEvidenceMutation.isPending}
                data-testid="button-generate-evidence"
              >
                {" "}
                {generateEvidenceMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-2" />
                )}
                Generate Evidence
              </Button>{" "}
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
          </div>{" "}
        </>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-evidence">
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
                <p className="text-2xl font-bold">{allEvidence.length}</p>{" "}
                <p className="text-xs text-muted-foreground">Total Evidence</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-networks-active">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                {" "}
                <Globe className="h-5 w-5 text-emerald-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">{summary?.networksActive || 0}</p>{" "}
                <p className="text-xs text-muted-foreground">Networks Active</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-verification-rate">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center">
                {" "}
                <Shield className="h-5 w-5 text-violet-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">{verificationRate}%</p>{" "}
                <p className="text-xs text-muted-foreground">Verification Rate</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-hash-algorithm">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center">
                {" "}
                <Hash className="h-5 w-5 text-teal-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-lg font-bold">SHA-256</p>{" "}
                <p className="text-xs text-muted-foreground">Hash Algorithm</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="prepare-for-audit-section">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Package className="h-5 w-5 text-primary" /> Prepare for Audit
          </CardTitle>{" "}
          <CardDescription>Select evidence records</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex flex-wrap gap-3">
            {" "}
            <Button variant="outline" onClick={handleSelectAll} data-testid="button-select-all">
              {" "}
              {selectedEvidence.size === filteredEvidence.length
                ? "Deselect All"
                : "Select All Visible"}
            </Button>{" "}
            <Button
              onClick={() => handleExportBundle("json")}
              disabled={selectedEvidence.size === 0 || isExporting}
              aria-disabled={selectedEvidence.size === 0 || isExporting}
              data-testid="button-export-json"
            >
              {" "}
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <FileJson className="h-4 w-4 mr-2" />
              )}
              Export JSON ({selectedEvidence.size})
            </Button>{" "}
            <Button
              variant="secondary"
              onClick={() => handleExportBundle("pdf")}
              disabled={selectedEvidence.size === 0 || isExporting}
              aria-disabled={selectedEvidence.size === 0 || isExporting}
              data-testid="button-export-pdf"
            >
              {" "}
              <FileText className="h-4 w-4 mr-2" /> Export PDF ({selectedEvidence.size})
            </Button>{" "}
            <Badge variant="outline" className="text-sm py-2">
              {" "}
              {selectedEvidence.size} selected
            </Badge>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="browser" data-testid="tab-browser">
            {" "}
            <Search className="h-4 w-4 mr-2" /> Evidence Browser
          </TabsTrigger>{" "}
          <TabsTrigger value="networks" data-testid="tab-networks">
            {" "}
            <Activity className="h-4 w-4 mr-2" /> Network Health
          </TabsTrigger>{" "}
          <TabsTrigger value="readiness" data-testid="tab-readiness">
            {" "}
            <TrendingUp className="h-4 w-4 mr-2" /> Audit Readiness
          </TabsTrigger>{" "}
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            {" "}
            <Bell className="h-4 w-4 mr-2" /> Alerts
            {alertsData?.alerts?.filter((a) => !a.acknowledged).length ? (
              <Badge variant="destructive" className="ml-2 text-xs">
                {" "}
                {alertsData.alerts.filter((a) => !a.acknowledged).length}
              </Badge>
            ) : null}
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="browser" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-lg flex items-center gap-2">
                {" "}
                <Filter className="h-5 w-5" /> Filters
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {" "}
                <div className="relative">
                  {" "}
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                  <Input
                    placeholder="Search by hash, type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />{" "}
                </div>{" "}
                <Select value={networkFilter} onValueChange={setNetworkFilter}>
                  {" "}
                  <SelectTrigger data-testid="select-network">
                    {" "}
                    <SelectValue placeholder="All Networks" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Networks</SelectItem>{" "}
                    {networks.map((network) => (
                      <SelectItem key={network} value={network}>
                        {" "}
                        {getNetworkDisplayName(network)}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  {" "}
                  <SelectTrigger data-testid="select-type">
                    {" "}
                    <SelectValue placeholder="All Types" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Types</SelectItem>{" "}
                    {evidenceTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {" "}
                        {type.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={complianceFilter} onValueChange={setComplianceFilter}>
                  {" "}
                  <SelectTrigger data-testid="select-compliance">
                    {" "}
                    <SelectValue placeholder="All Compliance Uses" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Compliance Uses</SelectItem>{" "}
                    <SelectItem value="audit_trail">Audit Trail</SelectItem>{" "}
                    <SelectItem value="reserve_proof">Reserve Proof</SelectItem>{" "}
                    <SelectItem value="travel_rule">Travel Rule</SelectItem>{" "}
                    <SelectItem value="crypto_shred">Crypto Shred</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <CardTitle className="text-lg">
                  {" "}
                  Evidence Records ({filteredEvidence.length})
                </CardTitle>{" "}
                <Badge variant="outline">
                  {" "}
                  <Calendar className="h-3 w-3 mr-1" /> Last 30 days
                </Badge>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {filteredEvidence.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No evidence records match your filters.</p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {filteredEvidence.map((evidence) => (
                    <EvidenceCard
                      key={evidence.id}
                      evidence={evidence}
                      onSelect={handleSelectEvidence}
                      isSelected={selectedEvidence.has(evidence.id)}
                    />
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          {detailEvidenceId && (
            <EvidenceDetailPanel
              evidenceId={detailEvidenceId}
              onClose={() => {
                setDetailEvidenceId(null);
                setSelectedEvidence(new Set());
              }}
              onVerify={(id) => verifyHashMutation.mutate(id)}
              isVerifying={verifyHashMutation.isPending}
            />
          )}
        </TabsContent>{" "}
        <TabsContent value="networks" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg flex items-center gap-2">
                {" "}
                <Activity className="h-5 w-5" /> Network Health Status
              </CardTitle>{" "}
              <CardDescription>Real-time connectivity status</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {" "}
                {health?.networks?.map((network) => (
                  <NetworkHealthCard key={network.network} network={network} />
                ))}
                {(!health?.networks || health.networks.length === 0) && (
                  <div className="col-span-full text-center py-8 text-muted-foreground">
                    {" "}
                    No network health data available
                  </div>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold">
                      {" "}
                      {health?.networks?.filter((n) => n.status === "healthy").length || 0}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground">Healthy Networks</p>{" "}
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
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                    {" "}
                    <AlertTriangle className="h-5 w-5 text-amber-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold">
                      {" "}
                      {health?.networks?.filter((n) => n.status === "degraded").length || 0}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground">Degraded</p>{" "}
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
                      {" "}
                      {getNetworkDisplayName(summary?.recommendedNetwork || "ethereum-mainnet")}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground">Recommended</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="readiness" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {" "}
            <AuditReadinessScore evidence={allEvidence} />{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <FileCheck className="h-5 w-5" /> Evidence by Compliance Use
                </CardTitle>{" "}
                <CardDescription>Distribution of evidence</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-4">
                  {" "}
                  {[
                    { key: "audit_trail", label: "Audit Trail", color: "bg-blue-500" },
                    { key: "reserve_proof", label: "Reserve Proof", color: "bg-emerald-500" },
                    { key: "travel_rule", label: "Travel Rule", color: "bg-violet-500" },
                    { key: "crypto_shred", label: "Crypto Shred", color: "bg-amber-500" },
                  ].map(({ key, label, color }) => {
                    const count = allEvidence.filter((e) => e.complianceUse?.includes(key)).length;
                    const percent =
                      allEvidence.length > 0 ? Math.round((count / allEvidence.length) * 100) : 0;
                    return (
                      <div key={key}>
                        {" "}
                        <div className="flex justify-between text-sm mb-1">
                          {" "}
                          <span>{label}</span>{" "}
                          <span className="font-medium">{count} records</span>{" "}
                        </div>{" "}
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          {" "}
                          <div
                            className={cn("h-full rounded-full", color)}
                            style={{ width: `${percent}%` }}
                          />{" "}
                        </div>{" "}
                      </div>
                    );
                  })}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Verified Evidence Timeline</CardTitle>{" "}
              <CardDescription>Recent verified evidence records</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-4">
                {" "}
                {allEvidence
                  .filter((e) => e.isVerified)
                  .slice(0, 5)
                  .map((evidence, index) => (
                    <div
                      key={evidence.id}
                      className="flex items-center gap-4"
                      data-testid={`timeline-item-${index}`}
                    >
                      {" "}
                      <div className="flex flex-col items-center">
                        {" "}
                        <div className="w-3 h-3 rounded-full bg-emerald-500" />{" "}
                        {index < 4 && <div className="w-px h-8 bg-border" />}
                      </div>{" "}
                      <div className="flex-1 flex items-center justify-between p-3 rounded-lg border bg-card">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <Badge variant="outline">
                            {" "}
                            {getNetworkDisplayName(evidence.network)}
                          </Badge>{" "}
                          <span className="text-sm font-medium">
                            {" "}
                            {evidence.evidenceType.replace(/_/g, " ")}
                          </span>{" "}
                          <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
                            {" "}
                            {evidence.dataHash.slice(0, 20)}...
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Verified className="h-4 w-4 text-emerald-500" />{" "}
                          <span className="text-xs text-muted-foreground">
                            {" "}
                            {format(new Date(evidence.createdAt), "MMM d, HH:mm")}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ))}
                {allEvidence.filter((e) => e.isVerified).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    No verified evidence records yet
                  </div>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="alerts" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <Bell className="h-5 w-5 text-primary" /> Chain Evidence Alerts
                  </CardTitle>{" "}
                  <CardDescription>
                    Notifications about network issues, verification failures
                  </CardDescription>{" "}
                </div>{" "}
                {alertsData?.alerts?.filter((a) => !a.acknowledged).length ? (
                  <Badge variant="destructive">
                    {" "}
                    {alertsData.alerts.filter((a) => !a.acknowledged).length} Unacknowledged
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600">
                    {" "}
                    <CheckCircle2 className="h-3 w-3 mr-1" /> All Clear
                  </Badge>
                )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {!alertsData?.alerts || alertsData.alerts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No alerts at this time.</p>{" "}
                  <p className="text-sm mt-1">
                    You'll be notified of any issues with chain evidence.
                  </p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {alertsData.alerts.map((alert) => (
                    <AlertCard
                      key={alert.id}
                      alert={alert}
                      onAcknowledge={(id) => acknowledgeAlertMutation.mutate(id)}
                      isAcknowledging={
                        acknowledgingAlertId === alert.id && acknowledgeAlertMutation.isPending
                      }
                    />
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
