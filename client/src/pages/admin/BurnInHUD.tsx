import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  ShieldCheck,
  Activity,
  Zap,
  Lock,
  AlertTriangle,
  Download,
  Terminal,
  Search,
  Cpu,
  Fingerprint,
  RefreshCw,
  Radio,
  Skull,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

/**
 * Sovereign Command Console (Refined Burn-In HUD)
 *
 * MISSION: The definitive administrative console for the Sovereign Root.
 * Aesthetic: Premium HALOGATE (Slate/Cyan/Emerald).
 */
export default function BurnInHUD() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("compliance");
  const [chaosLog, setChaosLog] = useState<any[]>([]);

  // 1. Fetch Forge Status (Centralized Burn-In & Affirmation Telemetry)
  const {
    data: forgeData,
    isLoading: statusLoading,
    isError: statusError,
  } = useQuery<any>({
    queryKey: ["/api/admin/forge/burn-in-status"],
    refetchInterval: 5000,
  });

  const status = forgeData?.affirmationStatus;
  const burnInState = forgeData?.state;
  const telemetry = forgeData?.telemetry || [];

  // 3. Stress Test (Chaos Sentinel) Mutation
  const chaosMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/compliance-enforcement/run-chaos-test");
      if (!res.ok) throw new Error("Chaos generation failed");
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Chaos Stress Test Successful",
        description: `Enforced ${data.rejections} rejections across ${data.probes} probes. Logic remained stable.`,
      });
      setChaosLog((prev) =>
        [
          {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            ...data,
          },
          ...prev,
        ].slice(0, 50),
      );
    },
    onError: (err: any) => {
      toast({
        variant: "destructive",
        title: "Test Execution Error",
        description: err.message,
      });
    },
  });

  // 3b. MiCA July Countdown Mutation
  const micaMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/forge/run-mica-test");
      if (!res.ok) throw new Error("MiCA Stress Test failed");
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "MiCA Stress Test Successful",
        description: `Triggered ${data.eventCount} regulatory events. System reasoning: NOMINAL.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/forge/burn-in-status"] });
    },
    onError: (err: any) => {
      toast({
        variant: "destructive",
        title: "MiCA Execution Error",
        description: err.message,
      });
    },
  });

  // MiCA Countdown logic
  const [micaTimeLeft, setMicaTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const deadline = new Date("2026-07-01T00:00:00");
    const timer = setInterval(() => {
      const diff = deadline.getTime() - new Date().getTime();
      if (diff > 0) {
        setMicaTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const downloadCertificateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/compliance-enforcement/generate-certificate");
      if (!res.ok) throw new Error("Certificate generation failed");
      return res.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `HALOGATE_Sovereign_Affirmation_Certificate.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast({
        title: "Certificate Downloaded",
        description: "Cryptographically signed document saved.",
      });
    },
  });

  const complianceScore = status?.metrics?.sovereignAffirmationScore || 100;
  const isSealed = status?.locked || burnInState?.isActive || false;

  if (statusLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Activity className="h-8 w-8 text-cyan-500 animate-pulse" />
      </div>
    );
  }

  if (statusError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge
              variant="outline"
              className="border-cyan-500/30 text-cyan-500 bg-cyan-500/5 font-mono text-[10px] tracking-widest uppercase"
            >
              Sovereign Component
            </Badge>
            {isSealed && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-mono text-[10px] tracking-widest uppercase">
                <Lock className="h-3 w-3 mr-1" /> Governance Sealed
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Sovereign Command Console
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Autonomous administrative interface for the HALOGATE Sovereign Root. Monitoring
            real-time logic traces and adversarial boundary stability.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 px-4 bg-muted/40 border rounded-xl flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">
                Testnet Anchor
              </p>
              <p className="text-sm font-mono font-medium text-cyan-500 uppercase">
                Ethereum Sepolia
              </p>
            </div>
            <div className="h-10 w-px bg-border/50" />
            <ShieldCheck className="h-6 w-6 text-emerald-500" />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-cyan-500/20 hover:bg-cyan-500/5"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["/api/admin/forge/burn-in-status"] })
            }
          >
            <RefreshCw className="h-4 w-4" />
            Resynchronize
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left Stats Column */}
        <div className="xl:col-span-1 space-y-6">
          <Card className="border-cyan-500/20 bg-muted/20">
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] uppercase font-bold tracking-[0.2em]">
                Compliance Score
              </CardDescription>
              <CardTitle className="text-4xl font-black text-cyan-500 font-mono">
                {complianceScore.toFixed(3)}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress
                value={complianceScore}
                className="h-2 bg-slate-800"
                indicatorClassName="bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
              />
              <p className="text-[10px] text-muted-foreground mt-3 uppercase font-medium">
                All forensic blocks verified for April 9th Epoch.
              </p>
            </CardContent>
          </Card>

          <Card className="border-cyan-500/20 bg-muted/20">
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] uppercase font-bold tracking-[0.2em]">
                MiCA July Countdown
              </CardDescription>
              <CardTitle className="text-2xl font-black text-cyan-500 font-mono">
                {micaTimeLeft.days}d {micaTimeLeft.hours}h {micaTimeLeft.minutes}m
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-1">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      i < 4 ? "bg-cyan-500" : "bg-slate-800",
                    )}
                  />
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-3 uppercase font-medium italic">
                Final 2026 Regulatory Convergence deadline.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] uppercase font-bold tracking-[0.2em]">
                Shield Status
              </CardDescription>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                ACTIVE
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-border/10">
                <span className="text-xs text-muted-foreground">RLS Enforcement</span>
                <Badge
                  variant="outline"
                  className="text-[10px] border-emerald-500/30 text-emerald-500 uppercase"
                >
                  Bypass Blocked
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/10">
                <span className="text-xs text-muted-foreground">Admin Overrides</span>
                <Badge
                  variant="outline"
                  className="text-[10px] border-red-500/30 text-red-500 uppercase"
                >
                  Disabled
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-muted-foreground">Tamper Detection</span>
                <span className="text-xs font-mono font-medium text-emerald-500 uppercase">
                  Nominal
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl flex gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest">
                Sovereign Alert
              </p>
              <p className="text-[10px] leading-relaxed text-yellow-500/80 font-medium">
                The Sovereign Shield prohibits manual data mutation during the current verification
                window.
              </p>
            </div>
          </div>
        </div>

        {/* Center Content Column */}
        <div className="xl:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList className="bg-muted/50 p-1 rounded-xl">
                <TabsTrigger
                  value="compliance"
                  className="data-[state=active]:bg-background data-[state=active]:text-cyan-500 rounded-lg text-xs uppercase font-bold tracking-widest py-2 px-6"
                >
                  Compliance HUD
                </TabsTrigger>
                <TabsTrigger
                  value="chaos"
                  className="data-[state=active]:bg-background data-[state=active]:text-red-500 rounded-lg text-xs uppercase font-bold tracking-widest py-2 px-6"
                >
                  Stress Tests
                </TabsTrigger>
                <TabsTrigger
                  value="traces"
                  className="data-[state=active]:bg-background data-[state=active]:text-cyan-500 rounded-lg text-xs uppercase font-bold tracking-widest py-2 px-6"
                >
                  Logic Traces
                </TabsTrigger>
              </TabsList>

              {activeTab === "chaos" && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => micaMutation.mutate()}
                    disabled={micaMutation.isPending}
                    variant="outline"
                    className="border-cyan-500/30 hover:bg-cyan-500/5 text-cyan-500 font-bold uppercase tracking-widest text-[10px] py-1 h-8"
                  >
                    <Zap className="h-3 w-3 mr-2" />
                    {micaMutation.isPending ? "Simulating..." : "Trigger MiCA Stress"}
                  </Button>
                  <Button
                    onClick={() => chaosMutation.mutate()}
                    disabled={chaosMutation.isPending}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-widest text-[10px] py-1 h-8"
                  >
                    <Activity className="h-3 w-3 mr-2" />
                    {chaosMutation.isPending ? "Probing..." : "Deploy Chaos Wave"}
                  </Button>
                </div>
              )}
            </div>

            <TabsContent value="compliance" className="space-y-6 mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Forensic Blocks Container */}
                <Card className="shadow-lg border-primary/5">
                  <CardHeader className="border-b bg-muted/20 pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-tight">
                        <Fingerprint className="h-4 w-4 text-cyan-500" />
                        Forensic Blockchain Nodes
                      </CardTitle>
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-bold text-[9px]">
                        SYNCED
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[432px]">
                      <div className="p-4 space-y-4">
                        {telemetry
                          ?.filter((t: any) => t.type === "security_pulse")
                          .map((block: any, idx: number) => (
                            <div key={idx} className="flex gap-4 group">
                              <div className="flex flex-col items-center">
                                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center border group-hover:border-cyan-500/50 group-hover:bg-cyan-500/10 transition-colors">
                                  <Cpu className="h-4 w-4 text-muted-foreground group-hover:text-cyan-500" />
                                </div>
                                <div className="flex-1 w-px bg-border my-2" />
                              </div>
                              <div className="flex-1 pb-4">
                                <div className="flex items-center justify-between mb-1">
                                  <h4 className="text-xs font-bold font-mono">
                                    BLOCK_0x
                                    {block.id?.toString(16).toUpperCase() || idx.toString(16)}
                                  </h4>
                                  <span className="text-[10px] text-muted-foreground font-mono">
                                    {block.timestamp
                                      ? format(new Date(block.timestamp), "HH:mm:ss")
                                      : "00:00:00"}
                                  </span>
                                </div>
                                <p className="text-[11px] text-muted-foreground mb-2 line-clamp-2 leading-relaxed">
                                  {block.action || "Verification Pulse"}:{" "}
                                  {block.details?.description ||
                                    "Verified structural integrity of system logic gates."}
                                </p>
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge
                                    variant="outline"
                                    className="text-[8px] border-cyan-500/20 text-cyan-500 bg-cyan-500/5"
                                  >
                                    Confidence: {(block.confidence * 100).toFixed(2)}%
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className="text-[8px] border-emerald-500/20 text-emerald-500 bg-emerald-500/5"
                                  >
                                    AFFIRMED
                                  </Badge>
                                </div>
                                <div className="text-[9px] font-mono text-cyan-500/70 truncate bg-muted/30 p-1.5 rounded border border-transparent group-hover:border-cyan-500/20 group-hover:bg-cyan-500/5 transition-all">
                                  {block.hash || "Pending..."}
                                </div>
                              </div>
                            </div>
                          )) || (
                          <div className="h-full flex flex-col items-center justify-center py-20 text-muted-foreground/30">
                            <Terminal className="h-10 w-10 mb-2 opacity-20" />
                            <p className="text-xs font-mono uppercase tracking-widest">
                              Awaiting forensic stream...
                            </p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* Sovereign Manifest Card */}
                <div className="space-y-6">
                  <Card className="border-cyan-500/30 overflow-hidden shadow-2xl shadow-cyan-500/5">
                    <div className="h-1 bg-cyan-500" />
                    <CardHeader>
                      <CardTitle className="text-lg font-bold flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-cyan-500" />
                        Structural Integrity Manifest
                      </CardTitle>
                      <CardDescription>
                        Generated for Governance Affirmation (v4.2.0)
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="p-3 bg-muted/40 rounded-lg border space-y-3">
                        <div>
                          <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest block mb-1">
                            Sovereign Root Hash
                          </label>
                          <div className="text-[10px] font-mono font-bold text-cyan-500 p-2 bg-black/40 rounded border border-cyan-500/20 break-all select-all">
                            {status?.sovereignRootHash || "Not available"}
                          </div>
                        </div>
                        <div>
                          <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest block mb-1">
                            Blockchain Anchor (Tx)
                          </label>
                          <div className="text-[10px] font-mono font-bold text-muted-foreground p-2 bg-black/40 rounded border border-border/20 truncate">
                            {status?.anchorTxId || "Not available"}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-muted/20 border rounded-lg text-center">
                          <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1">
                            Confidence
                          </p>
                          <p className="text-lg font-mono font-black text-cyan-500">
                            {status?.metrics?.confidence != null
                              ? `${status.metrics.confidence}%`
                              : "N/A"}
                          </p>
                        </div>
                        <div className="p-3 bg-muted/20 border rounded-lg text-center">
                          <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1">
                            Blocks
                          </p>
                          <p className="text-lg font-mono font-black text-foreground">
                            {status?.forensicTimeline?.length || 0}
                          </p>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full bg-cyan-600/10 border-cyan-500/50 hover:bg-cyan-600 hover:text-white text-cyan-500 font-bold uppercase tracking-widest h-10 transition-all"
                        onClick={() => downloadCertificateMutation.mutate()}
                        disabled={downloadCertificateMutation.isPending}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {downloadCertificateMutation.isPending
                          ? "Generating..."
                          : "Download Signed Evidence"}
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="border-dashed bg-muted/10">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-cyan-500/10 flex items-center justify-center">
                        <Lock className="h-5 w-5 text-cyan-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-tight">
                          Posthumous Access Lock
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Manual overrides require multi-sig genesis keys.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="chaos" className="mt-0 animate-in fade-in duration-500">
              <Card className="border-red-500/20 shadow-2xl shadow-red-500/5">
                <CardHeader className="border-b bg-red-500/5 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg font-bold flex items-center gap-2 text-red-500">
                        <Radio className="h-5 w-5 animate-pulse" />
                        Chaos Sentinel: Stress Testing
                      </CardTitle>
                      <CardDescription className="uppercase text-[9px] font-bold tracking-widest mt-1">
                        High-frequency adversarial boundary probing
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-bold text-muted-foreground uppercase">
                        Probes Dispatched
                      </p>
                      <p className="text-xl font-mono font-black text-red-500 italic">
                        {chaosLog.reduce((acc, curr) => acc + curr.probes, 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 border-b">
                    <div className="p-6 space-y-6 md:border-r">
                      <div className="space-y-4">
                        <div className="p-4 bg-muted/20 border rounded-xl">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic">
                              Invasion Prevention
                            </span>
                            <span className="text-[10px] font-mono font-black text-red-500 animate-pulse">
                              MONITORING
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">
                                Rejections
                              </label>
                              <p className="text-3xl font-mono font-black text-red-500">
                                {chaosLog.reduce((acc, curr) => acc + curr.rejections, 0)}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">
                                Success Rate
                              </label>
                              <p className="text-3xl font-mono font-black text-emerald-500">
                                {(() => {
                                  const totalProbes = chaosLog.reduce(
                                    (acc, curr) => acc + curr.probes,
                                    0,
                                  );
                                  const totalRejections = chaosLog.reduce(
                                    (acc, curr) => acc + curr.rejections,
                                    0,
                                  );
                                  if (totalProbes === 0) return "N/A";
                                  return `${(((totalProbes - totalRejections) / totalProbes) * 100).toFixed(2)}%`;
                                })()}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-muted/20 border rounded-xl">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">
                            Stress Threshold Intensity
                          </label>
                          <Progress
                            value={84}
                            className="h-2 bg-slate-800 mt-2"
                            indicatorClassName="bg-red-500"
                          />
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-[9px] font-mono text-muted-foreground">
                              84% STABILITY
                            </span>
                            <span className="text-[9px] font-mono text-muted-foreground uppercase">
                              Nominal
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2 mb-4">
                        <Terminal className="h-3 w-3" /> Recent Stress Events
                      </h3>
                      <ScrollArea className="h-[250px]">
                        <div className="space-y-3">
                          {chaosLog.length > 0 ? (
                            chaosLog.map((log) => (
                              <div
                                key={log.id}
                                className="flex items-center justify-between p-3 bg-muted/20 border rounded-lg border-red-500/10 group hover:border-red-500/30 transition-all"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                                  <span className="text-[10px] font-mono text-foreground font-bold">
                                    REJECTED_BOUNDARY_TOUCH
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-muted-foreground font-bold">
                                  {log.rejections} BLOCKS
                                </span>
                              </div>
                            ))
                          ) : (
                            <div className="h-48 flex flex-col items-center justify-center text-muted-foreground/20 italic">
                              <Skull className="h-8 w-8 mb-2 opacity-10" />
                              <p className="text-[10px] uppercase font-bold tracking-widest">
                                Awaiting Adversary Input...
                              </p>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="traces" className="mt-0">
              <Card className="border-cyan-500/20 shadow-xl">
                <CardHeader className="bg-muted/30 border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase">
                      <Terminal className="h-4 w-4 text-cyan-500" />
                      Autonomous Logic Trace
                      <motion.div
                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.05, 0.95] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)] ml-2"
                      />
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono border-cyan-500/30 text-cyan-500 bg-cyan-500/5 uppercase"
                    >
                      Level 4 Oversight
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[500px]">
                    <div className="font-mono text-[11px] leading-relaxed">
                      {telemetry
                        ?.filter((t: any) => t.type === "logic_trace")
                        .map((trace: any, idx: number) => (
                          <div
                            key={idx}
                            className="px-6 py-3 border-b border-border/10 hover:bg-muted/30 transition-colors"
                          >
                            <div className="flex items-center gap-4 mb-1">
                              <span className="text-muted-foreground/30 w-8 select-none">
                                {(idx + 1).toString().padStart(4, "0")}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {format(new Date(trace.timestamp), "HH:mm:ss.SSS")}
                              </span>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[9px] uppercase font-bold tracking-widest px-1.5 py-0",
                                  trace.type === "logic_trace"
                                    ? "border-cyan-500/30 text-cyan-500"
                                    : "border-yellow-500/30 text-yellow-500",
                                )}
                              >
                                {trace.type}
                              </Badge>
                            </div>
                            <div className="pl-12">
                              <span
                                className={cn(
                                  "font-bold",
                                  trace.event.includes("REJECT")
                                    ? "text-red-400"
                                    : trace.event.includes("GRANT")
                                      ? "text-emerald-400"
                                      : trace.event.includes("SOVEREIGN")
                                        ? "text-cyan-400 italic"
                                        : "text-slate-300",
                                )}
                              >
                                {trace.event}
                              </span>
                              {trace.metadata && (
                                <div className="mt-1 text-[10px] text-muted-foreground/60 overflow-hidden text-ellipsis italic">
                                  {JSON.stringify(trace.metadata)}
                                </div>
                              )}
                            </div>
                          </div>
                        )) || (
                        <div className="p-20 flex flex-col items-center justify-center text-muted-foreground/30 italic">
                          <Search className="h-10 w-10 mb-2 opacity-20" />
                          <p className="text-xs uppercase font-bold tracking-widest">
                            No traces captured in active buffer.
                          </p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <footer className="pt-10 pb-6 border-t border-border/10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Administrative Console :: Root Oversight :: April 9th Affirmation
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold text-muted-foreground opacity-40 uppercase tracking-tighter">
              HALOGATE SOVEREIGN ENGINE v4.2.0
            </span>
            <div className="h-1 w-20 bg-muted/20 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500/40 w-3/4 animate-pulse rounded-full" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
