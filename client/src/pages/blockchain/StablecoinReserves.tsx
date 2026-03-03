import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Coins,
  AlertTriangle,
  CheckCircle,
  Shield,
  TrendingUp,
  AlertCircle,
  FileCheck,
  Clock,
  Building,
  Ban,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";

interface StablecoinReserve {
  id: string;
  tokenName: string;
  symbol: string;
  type: "art" | "emt";
  totalSupply: number;
  reserveAmount: number;
  reserveRatio: number;
  complianceStatus: "compliant" | "warning" | "non_compliant";
  lastAttestation: string;
  nextAttestation: string;
  auditor: string;
  chain: string;
  contractAddress: string;
  orgId: string;
}

interface ReserveAsset {
  id: string;
  reserveId: string;
  assetType: string;
  amount: number;
  percentage: number;
  liquidityScore: number;
  custodian: string;
  lastVerified: string;
}

interface TokenAlert {
  id: string;
  reserveId: string;
  tokenSymbol: string;
  alertType: "reserve_drop" | "attestation_due" | "compliance_issue" | "liquidity_warning";
  message: string;
  severity: "low" | "medium" | "high" | "critical";
  createdAt: string;
  acknowledged: boolean;
}

function getComplianceBadge(status: StablecoinReserve["complianceStatus"]) {
  switch (status) {
    case "compliant":
      return (
        <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0">
          <CheckCircle className="h-3 w-3 mr-1" />
          Compliant
        </Badge>
      );
    case "warning":
      return (
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0">
          <AlertCircle className="h-3 w-3 mr-1" />
          Warning
        </Badge>
      );
    case "non_compliant":
      return (
        <Badge variant="destructive">
          <Ban className="h-3 w-3 mr-1" />
          Non-Compliant
        </Badge>
      );
  }
}

function getTypeBadge(type: StablecoinReserve["type"]) {
  if (type === "art") {
    return (
      <Badge variant="outline" className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0">
        ART
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0">
      EMT
    </Badge>
  );
}

function getAlertSeverityBadge(severity: TokenAlert["severity"]) {
  switch (severity) {
    case "low":
      return (
        <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0">
          Low
        </Badge>
      );
    case "medium":
      return (
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0">
          Medium
        </Badge>
      );
    case "high":
      return (
        <Badge variant="outline" className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0">
          High
        </Badge>
      );
    case "critical":
      return <Badge variant="destructive">Critical</Badge>;
  }
}

function getLiquidityBadge(score: number) {
  if (score >= 80) {
    return (
      <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0">
        High ({score})
      </Badge>
    );
  }
  if (score >= 50) {
    return (
      <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0">
        Medium ({score})
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0">
      Low ({score})
    </Badge>
  );
}

function formatSupply(supply: number): string {
  if (supply >= 1e9) return `$${(supply / 1e9).toFixed(2)}B`;
  if (supply >= 1e6) return `$${(supply / 1e6).toFixed(2)}M`;
  if (supply >= 1e3) return `$${(supply / 1e3).toFixed(2)}K`;
  return `$${supply.toFixed(2)}`;
}

function formatAmount(amount: number): string {
  if (amount >= 1e9) return `${(amount / 1e9).toFixed(2)}B`;
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(2)}M`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(2)}K`;
  return amount.toFixed(2);
}

export default function StablecoinReserves() {
  const { data: reservesData, isLoading: reservesLoading } = useQuery<{ reserves: StablecoinReserve[]; total: number }>({
    queryKey: ["/api/stablecoin/reserves"],
  });

  const { data: assetsData, isLoading: assetsLoading } = useQuery<{ assets: ReserveAsset[]; total: number }>({
    queryKey: ["/api/stablecoin/assets"],
  });

  const { data: alertsData, isLoading: alertsLoading } = useQuery<{ alerts: TokenAlert[]; total: number }>({
    queryKey: ["/api/stablecoin/alerts"],
  });

  const reserves = reservesData?.reserves || [];
  const assets = assetsData?.assets || [];
  const alerts = alertsData?.alerts || [];

  const trackedStablecoins = reserves.length;
  const totalSupplyMonitored = reserves.reduce((sum, r) => sum + r.totalSupply, 0);
  const averageReserveRatio = reserves.length > 0 
    ? reserves.reduce((sum, r) => sum + r.reserveRatio, 0) / reserves.length 
    : 0;

  const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged);

  return (
    <div className="space-y-6">
      <div data-testid="header-stablecoin-reserves">
        <h1 className="text-3xl font-semibold" data-testid="title-stablecoin-reserves">
          Stablecoin Reserve Management
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-stablecoin-reserves">
          Monitor ART/EMT reserves for MiCA compliance with real-time attestation tracking
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card data-testid="stat-tracked-stablecoins">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tracked Stablecoins</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-tracked-stablecoins">
              {trackedStablecoins}
            </div>
            <p className="text-xs text-muted-foreground">Active monitoring</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-total-supply">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Supply Monitored</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-total-supply">
              {formatSupply(totalSupplyMonitored)}
            </div>
            <p className="text-xs text-muted-foreground">Combined circulation</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-average-reserve-ratio">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Reserve Ratio</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-average-reserve-ratio">
              {averageReserveRatio.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">Across all tokens</p>
          </CardContent>
        </Card>
      </div>

      {unacknowledgedAlerts.length > 0 && (
        <Card className="border-orange-500/50 bg-orange-50/50 dark:bg-orange-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
              <AlertTriangle className="h-5 w-5" />
              Significant Token Alerts
            </CardTitle>
            <CardDescription>
              {unacknowledgedAlerts.length} unacknowledged alert{unacknowledgedAlerts.length !== 1 ? "s" : ""} requiring attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            {alertsLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {unacknowledgedAlerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-md bg-background/80"
                    data-testid={`alert-${alert.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">{alert.tokenSymbol}</Badge>
                      <span className="text-sm">{alert.message}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getAlertSeverityBadge(alert.severity)}
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(alert.createdAt), "MMM d, HH:mm")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5" />
            Reserve Overview
          </CardTitle>
          <CardDescription>
            Stablecoin reserves with compliance status and attestation tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reservesLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-56" />
              ))}
            </div>
          ) : reserves.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Coins className="h-12 w-12 mb-3 opacity-40" />
              <p className="text-sm font-medium">No stablecoins tracked</p>
              <p className="text-xs mt-1">Add stablecoins to monitor their reserves</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reserves.map((reserve) => (
                <div
                  key={reserve.id}
                  className="p-4 rounded-md border bg-card/50"
                  data-testid={`card-reserve-${reserve.id}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{reserve.tokenName}</span>
                      <Badge variant="secondary">{reserve.symbol}</Badge>
                    </div>
                    <div className="flex gap-2">
                      {getTypeBadge(reserve.type)}
                      {getComplianceBadge(reserve.complianceStatus)}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Supply</p>
                      <p className="font-medium">{formatSupply(reserve.totalSupply)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reserve Amount</p>
                      <p className="font-medium">{formatSupply(reserve.reserveAmount)}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Reserve Ratio</span>
                      <span className={`font-medium ${
                        reserve.reserveRatio >= 100 
                          ? "text-green-600 dark:text-green-400" 
                          : reserve.reserveRatio >= 95 
                          ? "text-yellow-600 dark:text-yellow-400"
                          : "text-red-600 dark:text-red-400"
                      }`}>
                        {reserve.reserveRatio.toFixed(2)}%
                      </span>
                    </div>
                    <Progress value={Math.min(reserve.reserveRatio, 100)} className="h-2" />
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <FileCheck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Last Attestation:</span>
                      <span>{format(new Date(reserve.lastAttestation), "MMM d, yyyy")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Next Attestation:</span>
                      <span>{format(new Date(reserve.nextAttestation), "MMM d, yyyy")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Auditor:</span>
                      <span>{reserve.auditor}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Reserve Asset Breakdown
          </CardTitle>
          <CardDescription>
            Detailed composition of reserve assets with liquidity assessment
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assetsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : assets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Shield className="h-12 w-12 mb-3 opacity-40" />
              <p className="text-sm font-medium">No reserve assets</p>
              <p className="text-xs mt-1">Asset breakdown will appear when reserves are tracked</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Liquidity Score</TableHead>
                    <TableHead>Custodian</TableHead>
                    <TableHead>Last Verified</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assets.map((asset) => (
                    <TableRow key={asset.id} data-testid={`row-asset-${asset.id}`}>
                      <TableCell className="font-medium">{asset.assetType}</TableCell>
                      <TableCell>{formatAmount(asset.amount)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={asset.percentage} className="h-2 w-16" />
                          <span className="text-sm">{asset.percentage.toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{getLiquidityBadge(asset.liquidityScore)}</TableCell>
                      <TableCell>{asset.custodian}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(asset.lastVerified), "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/mica-dora">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-mica-dora">
                <div><p className="font-medium">MiCA & DORA</p><p className="text-sm text-muted-foreground">EU regulatory compliance</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/audit-center">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-center">
                <div><p className="font-medium">Audit Center</p><p className="text-sm text-muted-foreground">Audit preparation & tracking</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/evidence-library">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-evidence-library">
                <div><p className="font-medium">Evidence Hub</p><p className="text-sm text-muted-foreground">Compliance documentation</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/certification-tracking">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-certification-tracking">
                <div><p className="font-medium">Certification Tracking</p><p className="text-sm text-muted-foreground">Attestation management</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
