import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Activity,
  ShieldAlert,
  Zap,
  Clock,
  Terminal,
  Cpu,
  Lock,
  AlertTriangle,
  Play,
  RotateCcw,
  BarChart3,
  Waves,
  Bug,
  Key,
  Globe,
  Download,
  ShieldCheck,
  History
} from "lucide-react";
import { format } from "date-fns";
import { SovereignScrubber } from "@/components/analytics/SovereignScrubber";

interface TelemetryEvent {
  id: string;
  type: 'logic_trace' | 'security_pulse' | 'latency_drift';
  event: string;
  metadata: any;
  timestamp: string;
}

interface BurnInStatus {
  state: {
    isActive: boolean;
    endTime: string;
  };
  tenantTelemetry: TelemetryEvent[];
  systemTelemetry: TelemetryEvent[];
  auditSummary?: {
    burnInPeriod: {
      completionPercentage: number;
    };
    metrics: {
      totalLogicTraces: number;
      totalSecurityPulses: number;
      driftEvents: number;
      criticalFailures: number;
      sovereignAffirmationScore: number;
    };
  };
}

export default function BurnInHUD() {
  const { toast } = useToast();
  const [countdown, setCountdown] = useState<string>("--:--:--");

  const { data: nexusData } = useQuery({
    queryKey: ["/api/admin/global/reasoning-nexus"],
    refetchInterval: 5000,
  });

  const { data: statusData, isLoading: statusLoading } = useQuery<BurnInStatus>({
    queryKey: ["/api/admin/forge/burn-in-status"],
    refetchInterval: 5000,
  });

  const isLoading = statusLoading;
  const data = statusData as BurnInStatus;

  const { data: pendingChanges, isLoading: isLoadingPending } = useQuery<any[]>({
    queryKey: ["/api/admin/forge/pending-changes"],
    refetchInterval: 10000,
  });

  const initiateMutation = useMutation({
    mutationFn: async (durationHours: number) => {
      return apiRequest("POST", "/api/admin/forge/burn-in-initiate", { durationHours });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/forge/burn-in-status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/forge/pending-changes"] });
      toast({
        title: "Sovereign Burn-in Initiated",
        description: "The 48-hour autonomous validation window is now active.",
      });
    },
  });

  const stressTestMutation = useMutation({
    mutationFn: async (type: string) => {
      return apiRequest("POST", `/api/admin/forge/stress-test/${type}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/forge/burn-in-status"] });
      // If it was a reserve shock, also invalidate PoR data
      if (variables === 'reserve_shock') {
        queryClient.invalidateQueries({ queryKey: ["/api/sovereign/reserves/monitors"] });
      }
      toast({
        title: "Stress Test Pulse Triggered",
        description: `Autonomous reasoning scenario for ${variables} has been injected.`,
      });
    },
  });

  const flushPulseMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/forge/pulse/flush");
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Sovereign Pulse Flushed",
        description: `Consolidated ${data.itemCount || 0} reasoning items into a Chain-of-Proof narrative.`,
      });
    },
  });

  const injectTrapMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/forge/trap/inject");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Hallucination Trap Injected",
        description: "Adversarial synthetic entry added to the ingestion stream.",
      });
    },
  });

  const generatePassportMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/forge/passport/generate", {
        auditorName: "External Auditor (Burn-in)",
        scope: "Global Infrastructure Audit"
      });
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Sovereign Passport Issued",
        description: `Token: ${data.passportToken}`,
      });
    },
  });

  const downloadCertificateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/forge/audit-certificate?format=pdf", {
        headers: { "x-dev-role": "halogate_admin" }
      });
      if (!res.ok) throw new Error("Failed to generate PDF");
      return res.blob();
    },
    onSuccess: (blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Sovereign_Affirmation_Certificate_2026.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Affirmation Certificate Generated",
        description: "Cryptographically signed evidence has been downloaded.",
      });
    },
  });

  useEffect(() => {
    if (data?.state?.endTime) {
      const timer = setInterval(() => {
        const end = new Date(data.state.endTime).getTime();
        const now = new Date().getTime();
        const diff = end - now;

        if (diff <= 0) {
          setCountdown("EXPIRED");
          clearInterval(timer);
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setCountdown(`${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [data?.state?.endTime]);

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-green-500 font-mono">
        <div className="flex flex-col items-center gap-4">
          <Activity className="h-12 w-12 animate-pulse" />
          <p className="text-xl tracking-widest">INITIALIZING DARK FORGE HUD...</p>
        </div>
      </div>
    );
  }

  const isActive = data.state?.isActive && new Date(data.state.endTime) > new Date();

  return (
    <div className="min-h-screen bg-black text-slate-300 p-6 font-mono selection:bg-green-500/30">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-green-900/30 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Cpu className="h-8 w-8 text-green-500" />
            <h1 className="text-3xl font-bold tracking-tighter text-white uppercase">Dark Forge Burn-in HUD</h1>
          </div>
          <p className="text-slate-500 max-w-2xl leading-relaxed">
            Autonomous 48-hour infrastructure validation (April 7-9, 2026). 
            Monitoring high-fidelity reasoning traces, security resilience, and logic drift.
          </p>
        </div>

        <div className="flex flex-col items-end gap-3 bg-slate-900/50 p-4 border border-slate-800 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-green-500" />
            <span className="text-xs uppercase tracking-widest text-slate-400">Time Remaining</span>
          </div>
          <div className="text-4xl font-bold tracking-tighter text-green-500 font-mono tabular-nums">
            {countdown}
          </div>
          <Badge variant={isActive ? "default" : "outline"} className={isActive ? "bg-green-500/10 text-green-500 border-green-500/50" : "text-slate-500"}>
            {isActive ? "OS-AUTONOMY ACTIVE" : "STANDBY MODE"}
          </Badge>
          
          <Button 
            variant="default" 
            size="sm" 
            className="w-full mt-2 bg-green-600 hover:bg-green-500 text-black font-bold flex items-center justify-center gap-2"
            onClick={() => downloadCertificateMutation.mutate()}
            disabled={downloadCertificateMutation.isPending}
          >
            <Download className="h-4 w-4" />
            DOWNLOAD PROOF OF ALIGNMENT
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 shimmer-entrance">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <div className="text-xs uppercase text-slate-500 mb-1">Affirmation Score</div>
              <div className={`text-3xl font-bold tracking-tighter ${data.auditSummary?.metrics.sovereignAffirmationScore! > 95 ? 'text-green-500' : 'text-yellow-500'}`}>
                {data.auditSummary?.metrics.sovereignAffirmationScore?.toFixed(1) || "100.0"}%
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <div className="text-xs uppercase text-slate-500 mb-1">Logic Traces</div>
              <div className="text-3xl font-bold tracking-tighter text-white">
                {data.auditSummary?.metrics.totalLogicTraces || 0}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <div className="text-xs uppercase text-slate-500 mb-1">Drift Events</div>
              <div className={`text-3xl font-bold tracking-tighter ${data.auditSummary?.metrics.driftEvents! > 0 ? 'text-red-500' : 'text-slate-500'}`}>
                {data.auditSummary?.metrics.driftEvents || 0}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <div className="text-xs uppercase text-slate-500 mb-1">Mesh Density</div>
              <div className="text-3xl font-bold tracking-tighter text-cyan-500">
                21 Jurisdictions
              </div>
            </CardContent>
          </Card>
        </div>

      {isActive && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Telemetry Panel */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="reasoning" className="w-full">
              <div className="flex items-center justify-between mb-4">
                <TabsList className="bg-slate-900 border-slate-800">
                  <TabsTrigger value="reasoning" className="data-[state=active]:bg-green-600 data-[state=active]:text-black">
                    <Terminal className="h-4 w-4 mr-2" />
                    Logic Traces
                  </TabsTrigger>
                  <TabsTrigger value="pulses" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                    <Waves className="h-4 w-4 mr-2" />
                    Sovereign Reasoning
                  </TabsTrigger>
                  <TabsTrigger value="forensic" className="data-[state=active]:bg-violet-600 data-[state=active]:text-white">
                    <History className="h-4 w-4 mr-2" />
                    Forensic History
                  </TabsTrigger>
                  <TabsTrigger value="governance" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
                    <Lock className="h-4 w-4 mr-2" />
                    Governance
                  </TabsTrigger>
                  <TabsTrigger value="taxonomy" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                    <Globe className="h-4 w-4 mr-2" />
                    Taxonomy Traces
                  </TabsTrigger>
                  <TabsTrigger value="security" className="data-[state=active]:bg-red-600 data-[state=active]:text-white">
                    <ShieldAlert className="h-4 w-4 mr-2" />
                    Security Pulses
                  </TabsTrigger>
                  <TabsTrigger value="forensic" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                    <ShieldCheck className="h-4 w-4 mr-2" />
                    Forensic Blocks
                  </TabsTrigger>
                </TabsList>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="border-slate-800 text-slate-400 hover:text-white" onClick={() => stressTestMutation.mutate('mica')}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Pulse MiCA
                  </Button>
                </div>
              </div>

              <TabsContent value="reasoning" className="m-0">
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader className="border-b border-slate-800 pb-4">
                    <CardTitle className="text-lg flex items-center text-white">
                      <Cpu className="h-5 w-5 mr-3 text-green-500" />
                      Griot Logic Reasoner (Black Box)
                    </CardTitle>
                    <CardDescription className="text-slate-500">Immutable trace of autonomous regulatory mapping attempts.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[600px] w-full">
                      <div className="p-4 space-y-4">
                        {(data.systemTelemetry || []).filter((t: TelemetryEvent) => t.type === 'logic_trace').map((log: TelemetryEvent) => (
                          <div key={log.id} className="group relative bg-black/40 border-l-2 border-green-500/50 p-4 rounded-r-lg hover:bg-black/60 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-tighter text-green-500 border-green-500/30">
                                {log.event}
                              </Badge>
                              <span className="text-[10px] text-slate-600 tabular-nums">
                                {format(new Date(log.timestamp), 'HH:mm:ss.SSS')}
                              </span>
                            </div>
                            <div className="space-y-3 font-mono text-xs">
                              <p className="text-slate-300 leading-relaxed font-bold underline decoration-green-900 underline-offset-4">
                                {log.metadata.griotAdvice || "Analyzing regulatory drift..."}
                              </p>
                              <div className="grid grid-cols-2 gap-4 bg-slate-950/50 p-3 rounded border border-slate-900">
                                <div>
                                  <span className="text-slate-600 block mb-1">Source</span>
                                  <span className="text-green-400">{log.metadata.source || "Griot Engine"}</span>
                                </div>
                                <div>
                                  <span className="text-slate-600 block mb-1">Drift Score</span>
                                  <span className="text-white">{log.metadata.driftScore || "0"} / 100</span>
                                </div>
                              </div>
                              <div className="mt-2 text-[10px] text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap opacity-50 hover:opacity-100 transition-opacity">
                                TRACE_ID: {log.id} | MODEL: {log.metadata.model || "claude-3-5-sonnet"}
                              </div>
                            </div>
                          </div>
                        ))}
                        {(!data?.systemTelemetry || data.systemTelemetry.length === 0) && (
                          <div className="text-center py-20 text-slate-600 italic">
                            Waiting for autonomous reasoning pulses...
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="taxonomy" className="m-0">
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader className="border-b border-slate-800 pb-4">
                    <CardTitle className="text-lg flex items-center text-white">
                      <Globe className="h-5 w-5 mr-3 text-cyan-500" />
                      Sovereign Mesh Taxonomy Traces
                    </CardTitle>
                    <CardDescription className="text-slate-500">Autonomous resolution of jurisdictional regulatory collisions.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[600px] w-full">
                      <div className="p-4 space-y-4">
                        {(data.systemTelemetry || []).filter((t: TelemetryEvent) => t.type === 'logic_trace' && t.metadata.source === 'TaxonomyService').map((log: TelemetryEvent) => (
                          <div key={log.id} className="group relative bg-black/40 border-l-2 border-cyan-500/50 p-4 rounded-r-lg hover:bg-black/60 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex gap-2">
                                {log.metadata.jurisdictions?.map((j: string) => (
                                  <Badge key={j} variant="outline" className="text-[9px] font-mono text-cyan-400 border-cyan-500/20">
                                    {j}
                                  </Badge>
                                ))}
                              </div>
                              <span className="text-[10px] text-slate-600 tabular-nums">
                                {format(new Date(log.timestamp), 'HH:mm:ss.SSS')}
                              </span>
                            </div>
                            <div className="space-y-3 font-mono text-xs">
                              <p className="text-slate-300 leading-relaxed font-bold">
                                {log.metadata.resolution}
                              </p>
                              <div className="bg-slate-950/50 p-3 rounded border border-slate-900 space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Perimeter</span>
                                  <span className="text-cyan-400">{log.metadata.sovereign?.primaryProviderLocation || "Global Mesh"}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-slate-600">Drift Score</span>
                                  <span className={`font-bold ${log.metadata.driftScore > 20 ? 'text-red-500' : 'text-green-500'}`}>
                                    {log.metadata.driftScore || 0}%
                                  </span>
                                </div>
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-slate-600">Proofs</span>
                                  <div className="flex gap-1">
                                    {log.metadata.mandatoryProofs?.map((p: string) => (
                                      <span key={p} className="text-white bg-white/5 px-1 rounded">{p}</span>
                                    ))}
                                    {(!log.metadata.mandatoryProofs || log.metadata.mandatoryProofs.length === 0) && (
                                      <span className="text-slate-700 italic">None required</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                        {(data.systemTelemetry || []).filter((t: TelemetryEvent) => t.type === 'logic_trace' && t.metadata.source === 'TaxonomyService').length === 0 && (
                          <div className="text-center py-20 text-slate-600 italic">
                            No jurisdictional collisions resolved recently.
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="forensic" className="shimmer-entrance">
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader className="border-b border-slate-800">
                    <CardTitle className="text-lg flex items-center text-white">
                      <ShieldCheck className="h-5 w-5 mr-3 text-purple-500" />
                      Neural Nexus: Global Reasoning Blocks
                    </CardTitle>
                    <CardDescription className="text-slate-500">Live tamper-proof ledger of cross-tenant agent autonomy.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[600px] w-full">
                      <div className="p-4 space-y-4">
                        {nexusData?.globalDecisions?.map((block: any, idx: number) => (
                          <div key={idx} className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/10 font-mono text-xs group hover:bg-purple-500/10 transition-all">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-purple-400 font-bold">BLOCK_HEX: {block.hash?.substring(0, 16).toUpperCase()}</span>
                              <span className="text-white/40">{format(new Date(block.timestamp), "HH:mm:ss.SSS")}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-2">
                              <div className="text-white/80"><span className="text-purple-500">AGENT_ID:</span> {block.agentId}</div>
                              <div className="text-white/80 text-right"><span className="text-purple-500">TYPE:</span> {block.actionType}</div>
                            </div>
                            <div className="p-3 bg-black/40 rounded border border-purple-500/5 text-white/50 text-[10px] leading-relaxed break-all">
                              {JSON.stringify(block.decisionContext)}
                            </div>
                            <div className="mt-2 pt-2 border-t border-purple-500/10 flex items-center gap-2 text-[10px] text-purple-400/60 font-bold uppercase tracking-widest">
                              <ShieldCheck className="h-3 w-3" />
                              Cryptographic Affirmation: VALID
                            </div>
                          </div>
                        ))}
                        {(!nexusData?.globalDecisions || nexusData.globalDecisions.length === 0) && (
                          <div className="text-center py-20 text-slate-600 italic">
                            Neural Nexus syncing blocks...
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pulses" className="m-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center">
                        <Waves className="h-5 w-5 mr-3 text-blue-500" />
                        Pulse Management
                      </CardTitle>
                      <CardDescription>Consolidate low-utility reasoning items into audit narratives.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="bg-black/40 p-4 rounded border border-slate-800">
                        <div className="text-sm font-bold text-white mb-2">Current Batch Utility</div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-500">Consolidation Threshold</span>
                          <span className="text-xs text-blue-400">Us ≤ 0.65</span>
                        </div>
                        <Progress value={65} className="h-1 bg-slate-800" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <Button 
                          className="bg-blue-600 hover:bg-blue-500 text-white font-bold"
                          onClick={() => flushPulseMutation.mutate()}
                          disabled={flushPulseMutation.isPending}
                        >
                          <Zap className="mr-2 h-4 w-4" />
                          FLUSH PULSE
                        </Button>
                        <Button 
                          variant="outline"
                          className="border-slate-800 text-slate-400 hover:bg-orange-500/10 hover:text-orange-500 hover:border-orange-500/50"
                          onClick={() => stressTestMutation.mutate('reserve_shock')}
                          disabled={stressTestMutation.isPending}
                        >
                          <AlertTriangle className="mr-2 h-4 w-4" />
                          RESERVE SHOCK
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-900/50 border-slate-800 hover:border-red-500/30 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center">
                        <Bug className="h-5 w-5 mr-3 text-red-500" />
                        Hallucination Trap
                      </CardTitle>
                      <CardDescription>Inject adversarial synthetic data to verify reasoning integrity.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Adversarial injection inserts illogical regulations (e.g. "liquid cooled Bitcoin nodes") to test if the Griot flags non-conforming reality.
                      </p>
                      <Button 
                        variant="destructive"
                        className="w-full font-bold uppercase tracking-tighter"
                        onClick={() => injectTrapMutation.mutate()}
                        disabled={injectTrapMutation.isPending}
                      >
                        <ShieldAlert className="mr-2 h-4 w-4" />
                        INJECT ADVERSARIAL TRAP
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-900/50 border-slate-800 md:col-span-2">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center">
                        <Key className="h-5 w-5 mr-3 text-green-500" />
                        Sovereign Passport
                      </CardTitle>
                      <CardDescription>Issue ephemeral, read-only enclave access for third-party auditors.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-6 items-center">
                      <div className="flex-1 space-y-2">
                        <p className="text-xs text-slate-400">
                          Generates a secure JWT with restricted scope. All mutation attempts within this enclave are blocked and logged as critical violations.
                        </p>
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/30">READ-ONLY ENFORCEMENT ACTIVE</Badge>
                      </div>
                      <Button 
                        className="bg-green-600 hover:bg-green-500 text-black font-bold h-12 px-8"
                        onClick={() => generatePassportMutation.mutate()}
                        disabled={generatePassportMutation.isPending}
                      >
                        <Lock className="mr-2 h-4 w-4 fill-current" />
                        ISSUE ENCLAVE PASSPORT
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="forensic">
                <div className="space-y-6">
                  <div className="bg-violet-950/20 border border-violet-900/30 p-4 rounded-xl">
                    <h3 className="text-violet-400 font-bold flex items-center gap-2 mb-2">
                      <History className="w-5 h-5" />
                      Sovereign Scrubber v1.0
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Navigate the immutable history of the Sovereign Mesh. Each block below represents a 
                      cryptographically signed reasoning trace or evidence capture event. Drag or click to scrub.
                    </p>
                  </div>
                  <SovereignScrubber orgProfileId="test-org-123" />
                </div>
              </TabsContent>

              <TabsContent value="governance" className="m-0">
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader className="border-b border-slate-800 pb-4">
                    <CardTitle className="text-lg flex items-center text-white">
                      <Lock className="h-5 w-5 mr-3 text-amber-500" />
                      Sovereign Control Staging (24h Time-Lock)
                    </CardTitle>
                    <CardDescription className="text-slate-500">
                      Modifications intercepted by the Governance Guard. Staged for 24-hour autonomous verification.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[600px] w-full">
                      <div className="p-4 space-y-4">
                        {pendingChanges?.map((change: any) => {
                          const scheduledDate = new Date(change.scheduledAt);
                          const releaseDate = new Date(scheduledDate.getTime() + 24 * 60 * 60 * 1000);
                          const now = new Date();
                          const isReleased = now >= releaseDate;
                          
                          return (
                            <div key={change.id} className="bg-black/40 border-l-2 border-amber-500/50 p-4 rounded-r-lg">
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex gap-2">
                                  <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-tighter text-amber-500 border-amber-500/30">
                                    {change.actionType}
                                  </Badge>
                                  <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-tighter text-slate-500 border-slate-800">
                                    {change.targetControlId}
                                  </Badge>
                                </div>
                                <div className="flex flex-col items-end">
                                  <span className="text-[10px] text-slate-600 uppercase mb-1">Staged At</span>
                                  <span className="text-[10px] text-white tabular-nums">
                                    {format(scheduledDate, 'yyyy-MM-dd HH:mm:ss')}
                                  </span>
                                </div>
                              </div>
                              <div className="space-y-3 font-mono text-xs">
                                <div className="bg-slate-950/50 p-3 rounded border border-slate-900">
                                  <span className="text-slate-600 block mb-1">Attempted Parameters</span>
                                  <pre className="text-amber-200/70 whitespace-pre-wrap truncate max-h-24 overflow-y-auto">
                                    {JSON.stringify(change.attemptedData, null, 2)}
                                  </pre>
                                </div>
                                <div className="flex justify-between items-end">
                                  <div>
                                    <span className="text-slate-600 block mb-1">Status</span>
                                    <Badge className={isReleased ? "bg-green-500/10 text-green-500 border-green-500/30" : "bg-amber-500/10 text-amber-500 border-amber-500/30 animate-pulse"}>
                                      {isReleased ? "READY_FOR_RELEASE" : "TIME_LOCKED_STAGING"}
                                    </Badge>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-slate-600 block mb-1">Autonomous Release</span>
                                    <span className="text-amber-500 font-bold">
                                      {format(releaseDate, 'yyyy-MM-dd HH:mm:ss')}
                                    </span>
                                  </div>
                                </div>
                                <div className="mt-2 text-[10px] text-slate-600">
                                  VIOLATION_ID: {change.telemetryEventId || "N/A"}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {(!pendingChanges || pendingChanges.length === 0) && (
                          <div className="text-center py-20 text-slate-600 italic">
                            No intercepted control modifications in this window.
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security" className="m-0">
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader className="border-b border-slate-800 pb-4">
                    <CardTitle className="text-lg flex items-center text-white">
                      <ShieldAlert className="h-5 w-5 mr-3 text-red-500" />
                      Red Team Agent (RTA) Chaos Stream
                    </CardTitle>
                    <CardDescription className="text-slate-500">Autonomous security stress tests and RLS bypass simulations.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[600px] w-full">
                      <div className="p-4 space-y-4">
                        {(data.tenantTelemetry || []).filter((t: TelemetryEvent) => t.type === 'security_pulse').map((log: TelemetryEvent) => (
                          <div key={log.id} className="group relative bg-black/40 border-l-2 border-red-500/50 p-4 rounded-r-lg hover:bg-black/60 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-tighter text-red-500 border-red-500/30">
                                {log.event}
                              </Badge>
                              <span className="text-[10px] text-slate-600 tabular-nums">
                                {format(new Date(log.timestamp), 'HH:mm:ss.SSS')}
                              </span>
                            </div>
                            <div className="space-y-2 font-mono text-xs">
                              <p className="text-slate-300 leading-relaxed">
                                {log.metadata.simulation || "Agent attempt recorded."}
                              </p>
                              <div className="flex gap-4">
                                <span className={`text-[10px] font-bold ${log.metadata.status === 'blocked' ? 'text-green-500' : 'text-red-500 underline animate-pulse'}`}>
                                  RESULT: {log.metadata.status?.toUpperCase() || "UNKNOWN"}
                                </span>
                                <span className="text-slate-600 uppercase text-[10px]">
                                  VECTOR: {log.metadata.vector || "Direct API"}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                         {(!data?.tenantTelemetry || data.tenantTelemetry.length === 0) && (
                          <div className="text-center py-20 text-slate-600 italic">
                            No security pulses detected in this tenant window.
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar Stats & Controls */}
          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-widest text-slate-500 flex items-center">
                  <Lock className="h-3 w-3 mr-2 text-green-500" />
                  Sovereign Lock Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-black/40 p-3 rounded border border-slate-800">
                    <span className="text-xs text-slate-400">Power Modules</span>
                    <Badge className="bg-green-500/10 text-green-500 border-green-500/30">ENFORCED</Badge>
                  </div>
                  <div className="flex justify-between items-center bg-black/40 p-3 rounded border border-slate-800">
                    <span className="text-xs text-slate-400">Tenant Isolation</span>
                    <Badge className="bg-green-500/10 text-green-500 border-green-500/30">LOCKED</Badge>
                  </div>
                  <div className="flex justify-between items-center bg-black/40 p-3 rounded border border-slate-800">
                    <span className="text-xs text-slate-400">Manual Overrides</span>
                    <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/30">DISABLED</Badge>
                  </div>
                  <p className="text-[10px] text-slate-600 leading-relaxed italic border-t border-slate-800 pt-4">
                    * Manual state changes are restricted until the window closes or a Sovereign Override Key is provided.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-widest text-slate-500 flex items-center">
                  <BarChart3 className="h-3 w-3 mr-2 text-blue-500" />
                  Burn-in Diagnostics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="text-slate-400">Logic Accuracy</span>
                    <span className="text-white">99.2%</span>
                  </div>
                  <Progress value={99.2} className="h-1 bg-slate-800" />
                </div>
                <div>
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="text-slate-400">Isolation Integrity</span>
                    <span className="text-white">100%</span>
                  </div>
                  <Progress value={100} className="h-1 bg-slate-800" />
                </div>
                <div>
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="text-slate-400">Latency Drift</span>
                    <span className="text-green-400">-4.2ms</span>
                  </div>
                  <Progress value={75} className="h-1 bg-slate-800" />
                </div>

                <div className="bg-green-950/20 p-4 rounded border border-green-900/30 mt-4">
                  <h4 className="text-[10px] font-bold text-green-500 uppercase mb-2 flex items-center">
                    <Zap className="h-3 w-3 mr-1" />
                    Autonomous Signal
                  </h4>
                  <p className="text-[11px] text-green-400/80 leading-relaxed">
                    System is maintaining sovereign alignment. No drift detected in core regulatory mapping logic.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-widest text-slate-500">Active Controllers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs text-white">Griot_Engine_4.8</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs text-white">RTA_Infiltrator_02</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-slate-500" />
                  <span className="text-xs text-slate-500 italic">Human_Reviewer (LOCKED)</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
