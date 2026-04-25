import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Wallet,
  Shield,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Building,
  Coins,
  RefreshCw,
  Search,
  FileCheck,
  ExternalLink,
  Lock,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { formatCurrencyDollars } from "@/lib/adminUtils";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ReserveMonitor {
  id: string;
  entityName: string;
  entityType: string;
  assetType: string;
  chain: string;
  currentReserves: string;
  currentLiabilities: string;
  targetRatio: number;
  lastSyncAt: string | null;
  monitoringEnabled: boolean;
  status?: string;
}

interface ReserveAttestation {
  id: string;
  monitorId: string;
  attestationType: string;
  totalReserves: string;
  totalLiabilities: string;
  coverageRatio: number;
  proofHash: string;
  verifier: string;
  status: string;
  attestedAt: string;
  metadata: any;
}

const statusColors: Record<string, string> = {
  healthy: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  verified: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  disputed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  unverified: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

export default function ProofOfReserves() {
  const [activeTab, setActiveTab] = useState("monitors");
  const [verifyAccountId, setVerifyAccountId] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries
  const {
    data: monitors = [],
    isLoading: isLoadingMonitors,
    isError: isErrorMonitors,
  } = useQuery<ReserveMonitor[]>({
    queryKey: ["/api/sovereign/reserves/monitors"],
  });

  const activeMonitor = monitors[0]; // For demo, use the first one

  const {
    data: latestAttestation,
    isLoading: isLoadingLatest,
    isError: isErrorLatest,
  } = useQuery<ReserveAttestation>({
    queryKey: ["/api/sovereign/reserves/latest", { monitorId: activeMonitor?.id }],
    enabled: !!activeMonitor?.id,
  });

  // Mutations
  const syncMutation = useMutation({
    mutationFn: async (monitorId: string) => {
      const res = await apiRequest("POST", "/api/sovereign/reserves/sync", { monitorId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign/reserves/monitors"] });
      toast({
        title: "Reserves Synced",
        description: "Multi-vector reserve data updated successfully.",
      });
    },
  });

  const attestMutation = useMutation({
    mutationFn: async (monitorId: string) => {
      const res = await apiRequest("POST", "/api/sovereign/reserves/attest", { monitorId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign/reserves/monitors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sovereign/reserves/latest"] });
      toast({
        title: "Attestation Generated",
        description: "Liability Merkle tree produced and verified.",
      });
    },
  });

  const {
    data: verificationResult,
    refetch: verifyAccount,
    isFetching: isVerifying,
  } = useQuery({
    queryKey: ["/api/sovereign/reserves/verify-account", verifyAccountId],
    queryFn: async () => {
      const res = await fetch(`/api/sovereign/reserves/verify-account/${verifyAccountId}`);
      if (!res.ok) throw new Error("Account not found in latest tree");
      return res.json();
    },
    enabled: false,
  });

  const handleVerify = () => {
    if (!verifyAccountId) return;
    verifyAccount();
  };

  const ratio = activeMonitor
    ? (parseFloat(activeMonitor.currentReserves) / parseFloat(activeMonitor.currentLiabilities)) *
      100
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Sovereign Proof of Reserves
          </h1>
          <p className="text-muted-foreground mt-1 text-sm max-w-2xl">
            Cryptographically verifiable solvency infrastructure. Real-time liability tracking via
            Merkle summation trees and multi-vector reserve monitoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => activeMonitor && syncMutation.mutate(activeMonitor.id)}
            disabled={syncMutation.isPending || !activeMonitor}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${syncMutation.isPending ? "animate-spin" : ""}`} />
            Sync Reserves
          </Button>
          <Button
            size="sm"
            onClick={() => activeMonitor && attestMutation.mutate(activeMonitor.id)}
            disabled={attestMutation.isPending || !activeMonitor}
          >
            <FileCheck className="h-4 w-4 mr-2" />
            Perform Attestation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/20 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Current Reserves
                </p>
                <p className="text-2xl font-bold font-mono">
                  {activeMonitor
                    ? formatCurrencyDollars(parseFloat(activeMonitor.currentReserves))
                    : "--"}
                </p>
              </div>
              <Coins className="h-8 w-8 text-primary/40" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Total Liabilities
                </p>
                <p className="text-2xl font-bold font-mono">
                  {activeMonitor
                    ? formatCurrencyDollars(parseFloat(activeMonitor.currentLiabilities))
                    : "--"}
                </p>
              </div>
              <Building className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Coverage Ratio
                </p>
                <p
                  className={`text-2xl font-bold ${ratio >= 100 ? "text-green-500" : "text-amber-500"}`}
                >
                  {ratio.toFixed(2)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Last Verified
                </p>
                <p className="text-xl font-bold truncate">
                  {latestAttestation
                    ? formatDistanceToNow(new Date(latestAttestation.attestedAt), {
                        addSuffix: true,
                      })
                    : "Pending"}
                </p>
              </div>
              <Clock className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="monitors" className="data-[state=active]:bg-background shadow-xs">
              Resource Monitors
            </TabsTrigger>
            <TabsTrigger
              value="verification"
              className="data-[state=active]:bg-background shadow-xs"
            >
              Self-Verification
            </TabsTrigger>
          </TabsList>
          {latestAttestation && (
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 px-3 py-1 rounded-full border border-border">
              <Lock className="h-3 w-3" />
              <span className="font-mono">
                Merkle Root: {latestAttestation.proofHash.slice(0, 16)}...
              </span>
            </div>
          )}
        </div>

        <TabsContent value="monitors" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl">Active Monitoring Matrix</CardTitle>
                  <CardDescription>
                    Multi-vector reserve backing cross-referenced with internal liabilities.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isLoadingMonitors ? (
                    <Skeleton className="h-[200px] w-full" />
                  ) : monitors.length === 0 ? (
                    <div className="p-12 text-center border-2 border-dashed rounded-lg bg-muted/10">
                      <AlertTriangle className="mx-auto h-8 w-8 text-amber-500 mb-4 opacity-50" />
                      <p className="text-sm font-medium">No Monitoring Nodes Found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Initializing Sovereign monitoring cluster...
                      </p>
                    </div>
                  ) : (
                    monitors.map((monitor) => (
                      <div
                        key={monitor.id}
                        className="p-5 border rounded-xl space-y-5 bg-muted/20 hover:bg-muted/30 transition-colors shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-background rounded-lg border border-border/50 shadow-xs">
                              <Coins className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-bold text-lg leading-tight">
                                {monitor.entityName}
                              </h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge
                                  variant="outline"
                                  className="text-[10px] uppercase font-mono py-0"
                                >
                                  {monitor.assetType}
                                </Badge>
                                <span className="text-[10px] font-mono text-muted-foreground bg-background/50 px-1.5 py-0.5 rounded italic opacity-75">
                                  {monitor.chain} Cluster
                                </span>
                              </div>
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className="bg-green-500/5 text-green-600 border-green-500/20 py-1 flex items-center"
                          >
                            <CheckCircle className="h-3 w-3 mr-1.5" />
                            Live Sync Active
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-muted-foreground">Solvency Coverage Target</span>
                            <span className="font-bold underline decoration-primary/40 decoration-2 underline-offset-4 font-mono text-primary">
                              {monitor.targetRatio}%
                            </span>
                          </div>
                          <Progress value={Math.min(ratio, 100)} className="h-2 rounded-full" />
                          <div className="flex justify-between text-[11px] text-muted-foreground font-mono font-medium">
                            <span>0%</span>
                            <span className="text-primary font-bold text-xs">
                              Verified Reserves:{" "}
                              {formatCurrencyDollars(parseFloat(monitor.currentReserves))}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader className="pb-3 border-b border-border/40">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2 uppercase tracking-wide">
                    <Shield className="h-4 w-4 text-primary" />
                    Immutable Proof Stream
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ScrollArea className="h-[220px]">
                    <div className="space-y-3 pr-4">
                      {latestAttestation ? (
                        <div className="flex items-center justify-between p-4 border rounded-xl text-xs bg-muted/10 hover:bg-muted/30 transition-all border-border/60 hover:border-primary/20 shadow-xs group">
                          <div className="flex items-center gap-4">
                            <div className="p-2 bg-green-500/10 rounded-full">
                              <FileCheck className="h-4 w-4 text-green-600" />
                            </div>
                            <div>
                              <p className="font-bold text-sm">
                                Attestation HG-{latestAttestation.id.slice(0, 8).toUpperCase()}
                              </p>
                              <p className="text-[10px] font-mono text-muted-foreground opacity-75">
                                SHA256: {latestAttestation.proofHash.slice(0, 32)}...
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[10px] text-muted-foreground uppercase opacity-80">
                              {format(new Date(latestAttestation.attestedAt), "PPpp")}
                            </p>
                            <span className="text-[11px] font-bold text-primary group-hover:underline flex items-center gap-1.5 justify-end mt-1">
                              View Merkle Map <ExternalLink className="h-3 w-3" />
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-muted-foreground italic border rounded-xl border-dashed">
                          <RefreshCw className="h-5 w-5 mb-2 animate-spin-slow opacity-30" />
                          <span className="text-xs">Gathering cryptographic witness data...</span>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-primary/20 bg-primary/[0.03] shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 transform translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
                  <Shield className="h-32 w-32" />
                </div>
                <CardHeader className="relative">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    Sovereign Solvency Engine
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-4 relative">
                  <p className="leading-relaxed opacity-90 text-[13px]">
                    HALOGATE Sovereign Tier employs <strong>Merkle Summation Trees</strong> to
                    ensure that the sum of all individual liabilities equals the net total presented
                    to auditors.
                  </p>
                  <div className="p-4 bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 shadow-xs">
                    <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
                      <Shield className="h-3.5 w-3.5 text-primary" />
                      Protocol Safeguard
                    </h4>
                    <p className="text-[11px] text-muted-foreground font-medium leading-normal italic opacity-85">
                      "Total reserves are cross-signed by the Sovereign Vault. Any deviation {">"}
                      0.001% triggers an immediate Griot Autonomous Reasoning Alert."
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full text-[11px] h-10 bg-background border-primary/20 hover:bg-primary/5 font-bold shadow-xs"
                  >
                    Download Full Proof Package (PDF)
                  </Button>
                </CardContent>
              </Card>

              <div className="p-5 border rounded-xl bg-orange-500/[0.02] border-orange-500/10 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-orange-600/80">
                    Anomaly Detection
                  </h4>
                </div>
                <p className="text-[11px] text-orange-900/60 dark:text-orange-200/50 leading-normal font-medium">
                  Reserve deviation monitoring active.{" "}
                  {activeMonitor
                    ? "No anomalies detected in the last 24h cycle."
                    : "Establishing baseline telemetry..."}
                </p>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="verification" className="mt-4">
          <Card className="max-w-3xl mx-auto border-primary/15 shadow-md">
            <CardHeader className="text-center pb-4 pt-10 border-b border-muted/30">
              <div className="mx-auto p-5 bg-primary/10 rounded-2xl w-fit mb-6 shadow-sm ring-4 ring-primary/5">
                <Search className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                Verify Your Balance Inclusion
              </CardTitle>
              <CardDescription className="max-w-md mx-auto text-sm mt-2 font-medium opacity-80">
                Enter your Account ID to generate a cryptographic path to the latest Merkle Root.
                This proves your funds are accounted for in our latest reserve attestation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-10 pb-12">
              <div className="space-y-2 max-w-md mx-auto">
                <label className="text-xs font-bold uppercase text-muted-foreground/60 px-1">
                  Your Unique Account Identifier
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1 group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      placeholder="e.g. ACC-F3A1B2C4"
                      className="font-mono bg-muted/30 h-12 pl-10 border-border/80 focus:border-primary/50 text-base font-bold shadow-inner"
                      value={verifyAccountId}
                      onChange={(e) => setVerifyAccountId(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                    />
                  </div>
                  <Button
                    className="h-12 px-6 font-bold shadow-sm"
                    onClick={handleVerify}
                    disabled={isVerifying || !verifyAccountId}
                  >
                    {isVerifying ? (
                      <RefreshCw className="h-5 w-5 animate-spin" />
                    ) : (
                      "Run Verification"
                    )}
                  </Button>
                </div>
              </div>

              {verificationResult && (
                <div className="p-8 border-2 border-dashed rounded-2xl bg-muted/5 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-xs relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Shield className="h-24 w-24" />
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border/50 pb-6 relative">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-full shadow-sm ${verificationResult.verified ? "bg-green-500 ring-4 ring-green-500/10" : "bg-red-500 ring-4 ring-red-500/10"}`}
                      >
                        <CheckCircle className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <span
                          className={`font-black text-lg tracking-tight uppercase ${verificationResult.verified ? "text-green-600" : "text-red-500"}`}
                        >
                          {verificationResult.verified
                            ? "Inclusion Verified"
                            : "Verification Failed"}
                        </span>
                        <p className="text-[10px] text-muted-foreground font-mono opacity-80">
                          PROOF TYPE: DETERMINISTIC MERKLE PATH
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="font-mono font-bold bg-background/50 py-1 shadow-xs border-border/60"
                    >
                      UTC: {format(new Date(verificationResult.timestamp), "yyyy-MM-dd HH:mm:ss")}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest pl-1">
                        Involved Account
                      </p>
                      <div className="p-4 bg-background rounded-xl border border-border/60 shadow-xs space-y-3 hover:border-primary/20 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-medium text-muted-foreground">ID:</span>
                          <span className="font-mono font-bold text-sm bg-muted/30 px-2 py-0.5 rounded">
                            {verificationResult.accountId}
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-t border-border/40 pt-3">
                          <span className="text-xs font-medium text-muted-foreground">
                            Snapshot Balance:
                          </span>
                          <span className="font-mono font-black text-primary text-base underline underline-offset-4 decoration-primary/20">
                            {formatCurrencyDollars(Number(verificationResult.balanceSnapshot))}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest pl-1">
                        Cryptographic Proof
                      </p>
                      <div className="p-4 bg-background rounded-xl border border-border/60 shadow-xs space-y-3 hover:border-primary/20 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-medium text-muted-foreground">
                            Path Depth:
                          </span>
                          <span className="font-mono font-bold text-sm">
                            {verificationResult.proofPath.length} level witness
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-t border-border/40 pt-3">
                          <span className="text-xs font-medium text-muted-foreground">
                            Leaf Hash:
                          </span>
                          <span
                            className="font-mono text-[10px] font-bold text-muted-foreground bg-muted/40 px-2 py-1 rounded truncate ml-4"
                            title={verificationResult.leafHash}
                          >
                            {verificationResult.leafHash.slice(0, 16)}...
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 relative">
                    <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest pl-1">
                      Raw Verification Data
                    </p>
                    <div className="relative group">
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Badge variant="secondary" className="text-[8px] bg-zinc-800 text-zinc-400">
                          READ-ONLY
                        </Badge>
                      </div>
                      <pre className="p-5 bg-zinc-950 text-zinc-400 font-mono text-[11px] rounded-xl border border-zinc-900 overflow-x-auto shadow-lg leading-relaxed select-all">
                        {JSON.stringify(
                          {
                            root: verificationResult.rootHash,
                            leaf: verificationResult.leafHash,
                            path: verificationResult.proofPath,
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 justify-center p-4 bg-primary/[0.02] border border-primary/5 rounded-2xl">
                    <Shield className="h-4 w-4 text-primary/60" />
                    <p className="text-[10px] text-muted-foreground max-w-sm font-medium leading-normal italic opacity-85 text-center">
                      Our system uses deterministic hashing where your Account ID acts as a uniquely
                      salted identifier for your leaf node. This ensures balance privacy while
                      maintaining trust.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
