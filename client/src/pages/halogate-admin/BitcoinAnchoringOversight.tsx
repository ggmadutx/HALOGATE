import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Anchor,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Hash,
  Layers,
  Play,
  RefreshCw,
  TrendingUp,
  Building2,
  XCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface AnchorOverview {
  totalAnchors: number;
  totalEvidenceItems: number;
  totalOrgsWithAnchoring: number;
  dailyAnchorCount: number;
  weeklyAnchorCount: number;
  lastAnchorTimestamp: string | null;
  nextScheduledAnchor: string | null;
  feeTracking: {
    lastFeeSats: number;
    avgFeeSats: number;
    feeCeilingSats: number;
    feeCeilingStatus: "normal" | "warning" | "exceeded";
  };
  queue: {
    pending: number;
    failed: number;
    retryQueue: number;
  };
  recentAnchors: {
    id: number;
    orgId: string | null;
    anchorType: string;
    merkleRoot: string;
    metaMerkleRoot: string | null;
    bitcoinTxId: string;
    bitcoinBlockHeight: number;
    bitcoinBlockHash: string;
    bitcoinBlockTimestamp: string | null;
    opReturnData: string;
    anchorCadence: string;
    leafCount: number;
    status: string;
    confirmations: number;
    feeSpentSats: number;
    createdAt: string;
    confirmedAt: string | null;
  }[];
}

function MetricCard({
  title,
  value,
  icon: Icon,
  subtitle,
  testId,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  subtitle?: string;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
        {" "}
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>{" "}
        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="text-2xl font-bold" data-testid={`${testId}-value`}>
          {" "}
          {value}
        </div>{" "}
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </CardContent>{" "}
    </Card>
  );
}

function statusBadgeVariant(status: string) {
  switch (status) {
    case "confirmed":
      return "default";
    case "pending":
      return "secondary";
    case "failed":
      return "destructive";
    default:
      return "outline";
  }
}

function feeCeilingBadgeClass(status: string) {
  switch (status) {
    case "normal":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200";
    case "warning":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
    case "exceeded":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default:
      return "";
  }
}

export default function BitcoinAnchoringOversight() {
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<AnchorOverview>({
    queryKey: ["/api/verification/admin/anchor-overview"],
  });

  const triggerMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/verification/admin/trigger-anchor");
      return res.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/verification/admin/anchor-overview"] });
      if (result.triggered) {
        toast({
          title: "Anchoring Triggered",
          description: `Anchored${result.tenantCount}tenant(s). Meta root:${result.metaRoot?.slice(0, 16)}`,
        });
      } else {
        toast({
          title: "No Trees to Anchor",
          description: result.message || "No pending Merkle trees found.",
        });
      }
    },
    onError: () => {
      toast({
        title: "Trigger Failed",
        description: "Failed to trigger anchoring cycle",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Bitcoin Anchoring Oversight
          </h1>{" "}
          <p className="text-muted-foreground">
            Platform-wide Bitcoin evidence anchoring metrics
          </p>{" "}
        </div>{" "}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {" "}
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-md" />
          ))}
        </div>{" "}
        <Skeleton className="h-64 rounded-md" />{" "}
      </div>
    );
  }

  const overview = data || {
    totalAnchors: 0,
    totalEvidenceItems: 0,
    totalOrgsWithAnchoring: 0,
    dailyAnchorCount: 0,
    weeklyAnchorCount: 0,
    lastAnchorTimestamp: null,
    nextScheduledAnchor: null,
    feeTracking: {
      lastFeeSats: 0,
      avgFeeSats: 0,
      feeCeilingSats: 50000,
      feeCeilingStatus: "normal" as const,
    },
    queue: { pending: 0, failed: 0, retryQueue: 0 },
    recentAnchors: [],
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Bitcoin Anchoring Oversight
          </h1>{" "}
          <p className="text-muted-foreground">
            Platform-wide Bitcoin evidence anchoring metrics
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => triggerMutation.mutate()}
          disabled={triggerMutation.isPending}
          data-testid="button-trigger-anchor"
        >
          {" "}
          {triggerMutation.isPending ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Play className="h-4 w-4 mr-2" />
          )}
          Trigger Anchoring Cycle
        </Button>{" "}
      </div>{" "}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {" "}
        <MetricCard
          title="Total Anchors"
          value={overview.totalAnchors}
          icon={Anchor}
          subtitle={`${overview.dailyAnchorCount} today / ${overview.weeklyAnchorCount} this week`}
          testId="metric-total-anchors"
        />{" "}
        <MetricCard
          title="Evidence Items"
          value={overview.totalEvidenceItems}
          icon={Layers}
          subtitle="Total items anchored"
          testId="metric-evidence-items"
        />{" "}
        <MetricCard
          title="Active Orgs"
          value={overview.totalOrgsWithAnchoring}
          icon={Building2}
          subtitle="Organizations with anchoring"
          testId="metric-active-orgs"
        />{" "}
        <MetricCard
          title="Last Anchor"
          value={
            overview.lastAnchorTimestamp
              ? new Date(overview.lastAnchorTimestamp).toLocaleDateString()
              : "None"
          }
          icon={Clock}
          subtitle={
            overview.nextScheduledAnchor
              ? `Next: ${new Date(overview.nextScheduledAnchor).toLocaleDateString()}`
              : undefined
          }
          testId="metric-last-anchor"
        />{" "}
      </div>{" "}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {" "}
        <Card data-testid="card-fee-tracking">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-base">Bitcoin Fee Tracking</CardTitle>{" "}
            <TrendingUp className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="grid grid-cols-3 gap-4">
              {" "}
              <div>
                {" "}
                <p className="text-xs text-muted-foreground">Last Fee</p>{" "}
                <p className="text-lg font-semibold" data-testid="text-last-fee">
                  {" "}
                  {overview.feeTracking.lastFeeSats.toLocaleString()} sats
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-xs text-muted-foreground">Avg Fee</p>{" "}
                <p className="text-lg font-semibold" data-testid="text-avg-fee">
                  {" "}
                  {overview.feeTracking.avgFeeSats.toLocaleString()} sats
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-xs text-muted-foreground">Fee Ceiling</p>{" "}
                <p className="text-lg font-semibold" data-testid="text-fee-ceiling">
                  {" "}
                  {overview.feeTracking.feeCeilingSats.toLocaleString()} sats
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <span className="text-sm text-muted-foreground">Ceiling Status:</span>{" "}
              <Badge
                className={feeCeilingBadgeClass(overview.feeTracking.feeCeilingStatus)}
                data-testid="badge-fee-ceiling-status"
              >
                {" "}
                {overview.feeTracking.feeCeilingStatus === "normal" && (
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                )}
                {overview.feeTracking.feeCeilingStatus === "warning" && (
                  <AlertTriangle className="h-3 w-3 mr-1" />
                )}
                {overview.feeTracking.feeCeilingStatus === "exceeded" && (
                  <XCircle className="h-3 w-3 mr-1" />
                )}
                {overview.feeTracking.feeCeilingStatus.charAt(0).toUpperCase() +
                  overview.feeTracking.feeCeilingStatus.slice(1)}
              </Badge>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-anchor-queue">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-base">Anchor Queue</CardTitle>{" "}
            <Cpu className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="grid grid-cols-3 gap-4">
              {" "}
              <div>
                {" "}
                <p className="text-xs text-muted-foreground">Pending</p>{" "}
                <p className="text-lg font-semibold" data-testid="text-pending-count">
                  {" "}
                  {overview.queue.pending}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-xs text-muted-foreground">Failed</p>{" "}
                <p
                  className="text-lg font-semibold text-destructive"
                  data-testid="text-failed-count"
                >
                  {" "}
                  {overview.queue.failed}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-xs text-muted-foreground">Retry Queue</p>{" "}
                <p className="text-lg font-semibold" data-testid="text-retry-count">
                  {" "}
                  {overview.queue.retryQueue}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            {overview.queue.failed > 0 && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                {" "}
                <AlertTriangle className="h-4 w-4" />{" "}
                <span>{overview.queue.failed} anchor(s) failed and may need attention</span>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-recent-anchors">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
          {" "}
          <CardTitle className="text-base">Recent Anchor History</CardTitle>{" "}
          <Activity className="h-4 w-4 text-muted-foreground" />{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {overview.recentAnchors.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-no-anchors">
              {" "}
              <Hash className="h-8 w-8 mx-auto mb-2 opacity-50" /> <p>No anchors recorded yet</p>{" "}
              <p className="text-sm">Trigger an anchoring cycle to create the first anchor</p>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Type</TableHead> <TableHead>Bitcoin TxId</TableHead>{" "}
                    <TableHead>Block Height</TableHead> <TableHead>Leaves</TableHead>{" "}
                    <TableHead>Confirmations</TableHead> <TableHead>Fee (sats)</TableHead>{" "}
                    <TableHead>Cadence</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Created</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {overview.recentAnchors.map((anchor) => (
                    <TableRow key={anchor.id} data-testid={`row-anchor-${anchor.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <Badge variant="outline" className="text-xs">
                          {" "}
                          {anchor.anchorType === "meta_root" ? "Meta" : "Tenant"}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <a
                          href={`https://mempool.space/tx/${anchor.bitcoinTxId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs text-primary underline"
                          data-testid={`link-tx-${anchor.id}`}
                        >
                          {" "}
                          {anchor.bitcoinTxId.slice(0, 12)}...
                        </a>{" "}
                      </TableCell>{" "}
                      <TableCell className="font-mono text-sm">
                        {" "}
                        {anchor.bitcoinBlockHeight.toLocaleString()}
                      </TableCell>{" "}
                      <TableCell>{anchor.leafCount}</TableCell>{" "}
                      <TableCell>{anchor.confirmations}</TableCell>{" "}
                      <TableCell>{anchor.feeSpentSats.toLocaleString()}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary" className="text-xs">
                          {" "}
                          {anchor.anchorCadence}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant={statusBadgeVariant(anchor.status)}>
                          {" "}
                          {anchor.status}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-sm text-muted-foreground">
                        {" "}
                        {new Date(anchor.createdAt).toLocaleString()}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
