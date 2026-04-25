import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Shield,
  Hash,
  Link2,
  ExternalLink,
  CheckCircle2,
  Clock,
  Blocks,
  Wallet,
  AlertTriangle,
  RefreshCw,
  Send,
} from "lucide-react";
import { format } from "date-fns";

interface AnchorStatus {
  ready: boolean;
  liveMode?: boolean;
  simulationMode?: boolean;
  walletAddress: string;
  supportedTestnets: string[];
  balances: Record<string, string>;
  dbStats?: AnchorStats;
  message: string;
}

interface AnchoredEvidence {
  id: string;
  network: string;
  txHash: string;
  blockNumber: number;
  blockHash: string;
  timestamp: string;
  evidenceType: string;
  dataHash: string;
  explorerUrl: string;
  gasUsed: string;
  status: "pending" | "confirmed" | "failed";
  certificateId?: string;
  simulationMode?: boolean;
}

interface AnchorStats {
  total: number;
  confirmed: number;
  pending: number;
  failed: number;
  byNetwork: Record<string, number>;
  byType: Record<string, number>;
}

interface EvidenceResponse {
  evidence: AnchoredEvidence[];
  stats: AnchorStats;
}

/**
 * Anchor lifecycle state — derived from raw status + tx fields.
 *
 * The Halogate Truth Status pipeline distinguishes four observable phases
 * so that the UI never claims "Sovereign Finality" for evidence that has
 * only been queued or broadcast. This avoids the "false-finality" failure
 * mode where a pending tx is shown to auditors as if it were confirmed.
 *
 *   LOCAL_TRUTH           → captured locally, not yet queued for an anchor
 *   QUEUED_FOR_ANCHOR     → in the anchor queue, no transaction broadcast yet
 *   ANCHORING_IN_PROGRESS → broadcast to chain, awaiting block inclusion
 *   SOVEREIGN_FINALITY    → included in a block, audit-grade verified
 *   FAILED                → broadcast or inclusion failed; needs retry
 */
type AnchorLifecycle =
  | "LOCAL_TRUTH"
  | "QUEUED_FOR_ANCHOR"
  | "ANCHORING_IN_PROGRESS"
  | "SOVEREIGN_FINALITY"
  | "FAILED";

function deriveLifecycle(
  item: Pick<AnchoredEvidence, "status" | "txHash" | "blockNumber">,
): AnchorLifecycle {
  if (item.status === "failed") return "FAILED";
  if (item.status === "confirmed" && item.blockNumber && item.blockNumber > 0)
    return "SOVEREIGN_FINALITY";
  if (item.txHash && item.txHash.length > 0) return "ANCHORING_IN_PROGRESS";
  if (item.status === "pending") return "QUEUED_FOR_ANCHOR";
  return "LOCAL_TRUTH";
}

const LIFECYCLE_PRESENTATION: Record<
  AnchorLifecycle,
  { label: string; className: string; Icon: typeof Shield }
> = {
  LOCAL_TRUTH: {
    label: "Local Truth",
    className: "bg-slate-500/10 dark:bg-slate-500/20 text-slate-700 dark:text-slate-300",
    Icon: Shield,
  },
  QUEUED_FOR_ANCHOR: {
    label: "Queued for Anchor",
    className: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400",
    Icon: Clock,
  },
  ANCHORING_IN_PROGRESS: {
    label: "Anchoring in Progress",
    className: "bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400",
    Icon: RefreshCw,
  },
  SOVEREIGN_FINALITY: {
    label: "Sovereign Finality",
    className: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400",
    Icon: CheckCircle2,
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400",
    Icon: AlertTriangle,
  },
};

function StatusBadgeForAnchor({
  item,
}: {
  item: Pick<AnchoredEvidence, "status" | "txHash" | "blockNumber">;
}) {
  const lifecycle = deriveLifecycle(item);
  const { label, className, Icon } = LIFECYCLE_PRESENTATION[lifecycle];
  return (
    <Badge
      variant="outline"
      className={className}
      data-testid={`badge-lifecycle-${lifecycle.toLowerCase()}`}
      title={`Anchor lifecycle: ${lifecycle}`}
    >
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
}

function truncateHash(hash: string, chars: number = 8): string {
  if (!hash || hash.length <= chars * 2 + 2) return hash;
  return `${hash.slice(0, chars + 2)}...${hash.slice(-chars)}`;
}

export function BlockchainAnchorPanel() {
  const [isAnchorDialogOpen, setIsAnchorDialogOpen] = useState(false);
  const [anchorTitle, setAnchorTitle] = useState("");
  const [anchorDescription, setAnchorDescription] = useState("");
  const { toast } = useToast();

  const { data: status, isLoading: statusLoading } = useQuery<AnchorStatus>({
    queryKey: ["/api/testnet-anchor/status"],
  });

  const { data: evidenceData, isLoading: evidenceLoading } = useQuery<EvidenceResponse>({
    queryKey: ["/api/testnet-anchor/evidence"],
  });

  const anchorMutation = useMutation({
    mutationFn: async (payload: {
      type: string;
      title: string;
      description: string;
      metadata?: Record<string, unknown>;
    }) => {
      return apiRequest("POST", "/api/testnet-anchor/anchor", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/testnet-anchor/evidence"] });
      queryClient.invalidateQueries({ queryKey: ["/api/testnet-anchor/status"] });
      setIsAnchorDialogOpen(false);
      setAnchorTitle("");
      setAnchorDescription("");
      toast({ title: "Evidence anchored to blockchain successfully" });
    },
    onError: () => {
      toast({ title: "Failed to anchor evidence", variant: "destructive" });
    },
  });

  const handleAnchorSubmit = () => {
    if (!anchorTitle.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    anchorMutation.mutate({
      type: "evidence",
      title: anchorTitle,
      description: anchorDescription,
      metadata: { source: "evidence-hub", anchoredAt: new Date().toISOString() },
    });
  };

  const stats = evidenceData?.stats;
  const evidence = evidenceData?.evidence || [];
  const lastAnchorTime =
    evidence.length > 0
      ? evidence.reduce((latest, e) => {
          const ts = new Date(e.timestamp).getTime();
          return ts > latest ? ts : latest;
        }, 0)
      : null;

  if (statusLoading || evidenceLoading) {
    return (
      <div className="space-y-6" data-testid="loading-blockchain-panel">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="blockchain-anchor-panel">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-total-anchored">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Anchored</CardTitle>
            <Blocks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
            <p className="text-xs text-muted-foreground">evidence items on-chain</p>
          </CardContent>
        </Card>
        <Card data-testid="card-pending-anchors">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {stats?.pending || 0}
            </div>
            <p className="text-xs text-muted-foreground">awaiting confirmation</p>
          </CardContent>
        </Card>
        <Card data-testid="card-last-anchor-time">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Anchor</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {lastAnchorTime ? format(new Date(lastAnchorTime), "MMM d, HH:mm") : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">most recent anchor time</p>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-wallet-status">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <div>
            <CardTitle className="text-base">Wallet & Network Status</CardTitle>
            <CardDescription>Blockchain anchoring configuration</CardDescription>
          </div>
          <Button
            onClick={() => setIsAnchorDialogOpen(true)}
            disabled={!status?.ready}
            data-testid="button-anchor-evidence"
          >
            <Send className="h-4 w-4 mr-2" />
            Anchor Evidence
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Wallet:</span>
              <code className="text-sm font-mono" data-testid="text-wallet-address">
                {status?.walletAddress ? truncateHash(status.walletAddress, 10) : "Not configured"}
              </code>
            </div>
            <Badge
              variant="outline"
              className={
                status?.ready
                  ? "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                  : "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400"
              }
              data-testid="badge-wallet-status"
            >
              {status?.ready ? "Active" : "Inactive"}
            </Badge>
            {status?.simulationMode && (
              <Badge
                variant="outline"
                className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400"
                data-testid="badge-simulation-mode"
              >
                Simulation Mode
              </Badge>
            )}
            {status?.liveMode && (
              <Badge
                variant="outline"
                className="bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                data-testid="badge-live-mode"
              >
                Live Blockchain
              </Badge>
            )}
          </div>

          {status?.supportedTestnets && status.supportedTestnets.length > 0 && (
            <div className="space-y-2">
              <span className="text-sm text-muted-foreground">Supported Testnets:</span>
              <div className="flex flex-wrap gap-2">
                {status.supportedTestnets.map((net) => (
                  <Badge key={net} variant="outline" data-testid={`badge-testnet-${net}`}>
                    <Link2 className="h-3 w-3 mr-1" />
                    {net}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {status?.balances && Object.keys(status.balances).length > 0 && (
            <div className="space-y-2">
              <span className="text-sm text-muted-foreground">Balances:</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(status.balances).map(([network, balance]) => (
                  <Badge key={network} variant="outline" data-testid={`badge-balance-${network}`}>
                    {network}: {balance}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-anchored-evidence-list">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <div>
            <CardTitle className="text-base">Recently Anchored Evidence</CardTitle>
            <CardDescription>
              {evidence.length} evidence items anchored on blockchain
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["/api/testnet-anchor/evidence"] });
            }}
            data-testid="button-refresh-evidence"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {evidence.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-no-evidence">
              <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No evidence has been anchored yet.</p>
              <p className="text-xs mt-1">
                Use the &ldquo;Anchor Evidence&rdquo; button to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {evidence.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 p-3 rounded-md border"
                  data-testid={`evidence-item-${item.id}`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadgeForAnchor item={item} />
                      <Badge variant="outline">{item.evidenceType.replace(/_/g, " ")}</Badge>
                      <Badge variant="outline">{item.network}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-2">
                      <span
                        className="flex items-center gap-1"
                        data-testid={`text-txhash-${item.id}`}
                      >
                        <Hash className="h-3 w-3" />
                        TX: <code className="font-mono">{truncateHash(item.txHash)}</code>
                        {item.explorerUrl && (
                          <a
                            href={item.explorerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex"
                            data-testid={`link-explorer-${item.id}`}
                          >
                            <ExternalLink className="h-3 w-3 text-blue-500" />
                          </a>
                        )}
                      </span>
                      <span
                        className="flex items-center gap-1"
                        data-testid={`text-block-${item.id}`}
                      >
                        <Blocks className="h-3 w-3" />
                        Block: {item.blockNumber}
                      </span>
                      <span
                        className="flex items-center gap-1"
                        data-testid={`text-datahash-${item.id}`}
                      >
                        <Shield className="h-3 w-3" />
                        Merkle: <code className="font-mono">{truncateHash(item.dataHash)}</code>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span data-testid={`text-timestamp-${item.id}`}>
                        <Clock className="h-3 w-3 inline mr-1" />
                        {format(new Date(item.timestamp), "MMM d, yyyy HH:mm:ss")}
                      </span>
                      {item.certificateId && (
                        <span data-testid={`text-cert-${item.id}`}>
                          <Shield className="h-3 w-3 inline mr-1" />
                          Cert: <code className="font-mono">{item.certificateId}</code>
                        </span>
                      )}
                      {item.simulationMode && (
                        <Badge
                          variant="outline"
                          className="text-xs bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                        >
                          Simulated
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAnchorDialogOpen} onOpenChange={setIsAnchorDialogOpen}>
        <DialogContent data-testid="dialog-anchor-evidence">
          <DialogHeader>
            <DialogTitle>Anchor Evidence to Blockchain</DialogTitle>
            <DialogDescription>
              Submit evidence for immutable on-chain anchoring. This creates a verifiable record on
              a public blockchain testnet.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="anchor-title">Title</Label>
              <Input
                id="anchor-title"
                placeholder="Evidence title"
                value={anchorTitle}
                onChange={(e) => setAnchorTitle(e.target.value)}
                data-testid="input-anchor-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="anchor-description">Description</Label>
              <Textarea
                id="anchor-description"
                placeholder="Describe the evidence being anchored..."
                value={anchorDescription}
                onChange={(e) => setAnchorDescription(e.target.value)}
                className="resize-none"
                data-testid="input-anchor-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAnchorDialogOpen(false)}
              data-testid="button-cancel-anchor"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAnchorSubmit}
              disabled={anchorMutation.isPending || !anchorTitle.trim()}
              data-testid="button-submit-anchor"
            >
              {anchorMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Anchoring...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Anchor to Blockchain
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
