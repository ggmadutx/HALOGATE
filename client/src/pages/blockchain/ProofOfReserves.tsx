import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Wallet,
  Shield,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Building,
  Coins,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface ReserveMonitor {
  id: string;
  entityName: string;
  entityType: "stablecoin" | "exchange" | "custodian" | "defi";
  assetType: string;
  totalReserves: number;
  totalLiabilities: number;
  reserveRatio: number;
  lastAudit: string;
  auditor: string;
  status: "healthy" | "warning" | "critical" | "unverified";
  chain: string;
}

interface ReserveAttestation {
  id: string;
  monitorId: string;
  entityName: string;
  attestationType: "merkle" | "chainlink" | "manual" | "automated";
  reserves: number;
  liabilities: number;
  ratio: number;
  verifier: string;
  timestamp: string;
  proofUrl: string | null;
  status: "verified" | "pending" | "disputed";
}

interface ReserveStats {
  assetsMonitored: number;
  totalReserves: number;
  avgCoverageRatio: number;
  lastAttestation: string;
}

const statusColors = {
  healthy: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  unverified: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  verified: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  disputed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const entityTypeColors = {
  stablecoin: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  exchange: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  custodian: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  defi: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

const entityTypeIcons = {
  stablecoin: Coins,
  exchange: Building,
  custodian: Shield,
  defi: TrendingUp,
};

function formatCurrency(value: number): string {
  if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(2)}B`;
  }
  if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(2)}M`;
  }
  return `$${value.toLocaleString()}`;
}

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, '_')
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export default function ProofOfReserves() {
  const [activeTab, setActiveTab] = useState("monitors");

  const { data: monitorsData, isLoading: isLoadingMonitors } = useQuery<{
    monitors: ReserveMonitor[];
    stats: ReserveStats;
  }>({
    queryKey: ["/api/reserves/monitors"],
  });

  const { data: attestationsData, isLoading: isLoadingAttestations } = useQuery<{
    attestations: ReserveAttestation[];
  }>({
    queryKey: ["/api/reserves/attestations"],
  });

  const monitors = monitorsData?.monitors ?? [];
  const stats = monitorsData?.stats ?? {
    assetsMonitored: 0,
    totalReserves: 0,
    avgCoverageRatio: 0,
    lastAttestation: new Date().toISOString(),
  };
  const attestations = attestationsData?.attestations ?? [];

  return (
    <div className="space-y-6">
      <div data-testid="header-proof-of-reserves">
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="title-proof-of-reserves">
          <Wallet className="h-8 w-8 text-primary" />
          Proof of Reserves Monitoring
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-proof-of-reserves">
          Real-time verification of stablecoin and exchange reserve backing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-assets-monitored">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Assets Monitored</p>
                <p className="text-3xl font-bold">{stats.assetsMonitored}</p>
              </div>
              <Wallet className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-total-reserves">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reserves</p>
                <p className="text-3xl font-bold">{formatCurrency(stats.totalReserves)}</p>
              </div>
              <Shield className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-avg-coverage">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Coverage Ratio</p>
                <p className="text-3xl font-bold">{stats.avgCoverageRatio.toFixed(1)}%</p>
              </div>
              <TrendingUp className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-last-attestation">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Last Attestation</p>
                <p className="text-xl font-bold">
                  {formatDistanceToNow(new Date(stats.lastAttestation), { addSuffix: true })}
                </p>
              </div>
              <Clock className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-reserves">
          <TabsTrigger value="monitors" data-testid="tab-monitors">
            <Wallet className="h-4 w-4 mr-2" />
            Reserve Monitors
          </TabsTrigger>
          <TabsTrigger value="attestations" data-testid="tab-attestations">
            <Shield className="h-4 w-4 mr-2" />
            Attestation History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="monitors" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Reserve Monitors
              </CardTitle>
              <CardDescription>
                Track reserve backing for stablecoins, exchanges, and custodians
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingMonitors ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : monitors.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Wallet className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No reserve monitors configured</p>
                  <p className="text-xs mt-1">Add entities to monitor their reserve backing</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {monitors.map((monitor) => {
                      const TypeIcon = entityTypeIcons[monitor.entityType];
                      return (
                        <div
                          key={monitor.id}
                          className="p-4 rounded-md border"
                          data-testid={`monitor-${monitor.id}`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-md bg-muted">
                                <TypeIcon className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-medium">{monitor.entityName}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge className={entityTypeColors[monitor.entityType]} variant="outline">
                                    {monitor.entityType}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {monitor.assetType} on {monitor.chain}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <Badge className={statusColors[monitor.status]} variant="outline">
                              {monitor.status === "healthy" && <CheckCircle className="h-3 w-3 mr-1" />}
                              {monitor.status === "warning" && <AlertTriangle className="h-3 w-3 mr-1" />}
                              {formatStatus(monitor.status)}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Reserve Ratio</span>
                              <span className="font-medium">{monitor.reserveRatio.toFixed(1)}%</span>
                            </div>
                            <Progress 
                              value={Math.min(monitor.reserveRatio, 100)} 
                              className="h-2"
                            />
                          </div>
                          <div className="flex items-center justify-between mt-3 text-sm">
                            <div className="flex items-center gap-4">
                              <span>
                                <span className="text-muted-foreground">Reserves: </span>
                                <span className="font-medium">{formatCurrency(monitor.totalReserves)}</span>
                              </span>
                              <span>
                                <span className="text-muted-foreground">Liabilities: </span>
                                <span className="font-medium">{formatCurrency(monitor.totalLiabilities)}</span>
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              Audited by {monitor.auditor} on {format(new Date(monitor.lastAudit), "MMM d, yyyy")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attestations" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Attestation History
              </CardTitle>
              <CardDescription>
                Historical record of reserve attestations and verifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAttestations ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : attestations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Shield className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No attestation history</p>
                  <p className="text-xs mt-1">Attestations will appear here as they are verified</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {attestations.map((attestation) => (
                      <div
                        key={attestation.id}
                        className="p-4 rounded-md border"
                        data-testid={`attestation-${attestation.id}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-2 rounded-md bg-muted">
                              <Shield className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="font-medium">{attestation.entityName}</p>
                              <p className="text-xs text-muted-foreground capitalize">
                                {attestation.attestationType} attestation
                              </p>
                            </div>
                          </div>
                          <Badge className={statusColors[attestation.status]} variant="outline">
                            {attestation.status === "verified" && <CheckCircle className="h-3 w-3 mr-1" />}
                            {formatStatus(attestation.status)}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm mb-2">
                          <div>
                            <span className="text-muted-foreground">Reserves</span>
                            <p className="font-medium">{formatCurrency(attestation.reserves)}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Liabilities</span>
                            <p className="font-medium">{formatCurrency(attestation.liabilities)}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Ratio</span>
                            <p className="font-medium">{attestation.ratio.toFixed(1)}%</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>Verified by {attestation.verifier}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(attestation.timestamp), "MMM d, yyyy HH:mm")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
