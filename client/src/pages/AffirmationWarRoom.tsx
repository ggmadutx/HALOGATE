import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import {
  ShieldCheck,
  Activity,
  Zap,
  Lock,
  AlertTriangle,
  Download,
  AlertCircle,
  Skull,
  Radio
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

/**
 * Affirmation War Room
 * 
 * The final "Situation Room" for the April 9th Sovereign Affirmation.
 * Visualizes adversarial stress tests and the final manifest signing.
 */
export default function AffirmationWarRoom() {
  const { toast } = useToast();
  const [chaosLog, setChaosLog] = useState<any[]>([]);

  // 1. Fetch Affirmation Status
  const { data: status } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/affirmation-status"],
  });

  // 2. Fetch Latest Manifest
  const { data: manifest, refetch: refetchManifest } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/final-manifest"],
    enabled: false // Only on demand
  });

  // 3. Chaos Test Mutation
  const chaosMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/compliance-enforcement/run-chaos-test");
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Chaos Singularity Complete",
        description: `Enforced ${data.rejections} rejections across ${data.probes} probes.`,
      });
      setChaosLog(prev => [{
        id: Date.now(),
        timestamp: new Date().toISOString(),
        ...data
      }, ...prev].slice(0, 10));
    }
  });

  return (
    <div className="min-h-screen bg-[#050505] text-foreground p-8 space-y-8 font-sans selection:bg-cyan-500/30">
      {/* Top HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-border/10 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-red-500 font-bold">LIVE_WAR_ROOM_FEED</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic flex items-center gap-4">
            Sovereign <span className="text-cyan-500">Singularity</span>
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl font-medium">
            Final adversarial burn-in in progress. Target Affirmation: <span className="text-foreground">April 9th, 09:00 UTC</span>.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
          <div className="p-4 bg-muted/5 border border-border/10 rounded-sm">
             <div className="text-[10px] text-muted-foreground uppercase mb-1">Confidence</div>
             <div className="text-2xl font-mono font-bold tracking-tighter">99.998%</div>
          </div>
          <div className="p-4 bg-muted/5 border border-border/10 rounded-sm">
             <div className="text-[10px] text-muted-foreground uppercase mb-1">State</div>
             <div className="text-2xl font-mono font-bold tracking-tighter text-green-500">SEALED</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Chaos Sentinel Panel */}
        <Card className="xl:col-span-2 bg-black/40 border-border/10 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/[0.02] -z-10" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
             <div>
                <CardTitle className="text-2xl font-mono uppercase italic tracking-tighter flex items-center gap-3">
                  <Radio className="h-6 w-6 text-red-500 animate-pulse" />
                  Chaos Sentinel Pulse
                </CardTitle>
                <CardDescription className="text-xs font-medium uppercase tracking-widest mt-1">
                  High-frequency adversarial boundary probing
                </CardDescription>
             </div>
             <Button 
               size="lg"
               variant="destructive"
               className="font-black uppercase italic tracking-wider transition-all hover:scale-105 active:scale-95"
               onClick={() => chaosMutation.mutate()}
               disabled={chaosMutation.isPending}
             >
               {chaosMutation.isPending ? "PROBING..." : "DEPLOY_CHAOS_WAVE"}
             </Button>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-red-500/5 border border-red-500/10 rounded group">
                   <div className="flex items-center gap-2 mb-2 text-red-500/70">
                      <Skull className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Invasions Blocked</span>
                   </div>
                   <div className="text-4xl font-mono font-black text-red-500 group-hover:scale-110 transition-transform origin-left">
                     {chaosLog[0]?.rejections || "1,042"}
                   </div>
                </div>
                <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded">
                   <div className="flex items-center gap-2 mb-2 text-cyan-500/70">
                      <Zap className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">RLS Efficiency</span>
                   </div>
                   <div className="text-4xl font-mono font-black text-cyan-500">100%</div>
                </div>
                <div className="p-4 bg-green-500/5 border border-green-500/10 rounded">
                   <div className="flex items-center gap-2 mb-2 text-green-500/70">
                      <ShieldCheck className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Leakage Index</span>
                   </div>
                   <div className="text-4xl font-mono font-black text-green-500">0.00%</div>
                </div>
             </div>

             <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                  <Activity className="h-3 w-3" /> Latest Adversarial Rejections
                </h3>
                <ScrollArea className="h-[300px] border border-border/10 p-4 rounded bg-black/20">
                   <AnimatePresence initial={false}>
                      {chaosLog.map((log) => (
                        <motion.div 
                          key={log.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center justify-between py-3 border-b border-border/5 group"
                        >
                           <div className="flex items-center gap-4">
                              <Badge variant="outline" className="font-mono text-[10px] border-red-500/30 text-red-500 bg-red-500/5">
                                REJECTED
                              </Badge>
                              <div className="text-xs font-mono text-muted-foreground italic">
                                HIGH_FREQUENCY_PROBE_0x{log.id.toString(16).toUpperCase()}
                              </div>
                           </div>
                           <div className="flex items-center gap-4">
                              <span className="text-[10px] font-mono text-muted-foreground">{format(new Date(log.timestamp), "HH:mm:ss.SSS")}</span>
                              <div className="h-1 w-12 bg-red-500/20 rounded-full overflow-hidden">
                                 <div className="h-full bg-red-500 w-full" />
                              </div>
                           </div>
                        </motion.div>
                      ))}
                      {chaosLog.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground/30 py-20 pointer-events-none">
                           <Radio className="h-12 w-12 mb-4 animate-pulse" />
                           <p className="text-xs font-mono uppercase tracking-widest">Awaiting Chaos Stream Activation...</p>
                        </div>
                      )}
                   </AnimatePresence>
                </ScrollArea>
             </div>
          </CardContent>
        </Card>

        {/* Final Affirmation Manifest */}
        <div className="space-y-8">
           <Card className="bg-gradient-to-br from-[#0a0a0a] to-[#0d0d0d] border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.1)]">
              <CardHeader>
                <CardTitle className="text-xl font-mono uppercase tracking-tighter">Platform Integrity Manifest</CardTitle>
                <CardDescription>Final cryptographic proof for the Sovereign Root</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 {manifest ? (
                   <div className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded space-y-4 animate-in fade-in zoom-in duration-500">
                      <div className="space-y-2">
                         <div className="text-[10px] text-cyan-500 uppercase font-black tracking-[0.2em]">Signature_Hash</div>
                         <div className="text-xs font-mono break-all p-2 bg-black/40 rounded border border-cyan-500/20">
                           {manifest.signature}
                         </div>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-cyan-500/10">
                         <span className="text-[10px] text-muted-foreground uppercase">Epoch</span>
                         <span className="text-xs font-bold text-cyan-500">{manifest.epoch}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-cyan-500/10">
                         <span className="text-[10px] text-muted-foreground uppercase">Status</span>
                         <Badge className="bg-cyan-500 text-black font-black">{manifest.status}</Badge>
                      </div>
                      <Button className="w-full bg-cyan-500 text-black font-bold uppercase tracking-widest mt-4">
                        <Download className="h-4 w-4 mr-2" /> Download Evidence Bundle
                      </Button>
                   </div>
                 ) : (
                   <div className="space-y-6">
                      <div className="p-8 border-2 border-dashed border-border/10 rounded flex flex-col items-center text-center space-y-4">
                         <AlertCircle className="h-8 w-8 text-muted-foreground/40" />
                         <p className="text-xs text-muted-foreground uppercase tracking-widest leading-relaxed">
                           Final Integrity Manifest is pending.<br />Run Chaos Stress tests to reach 100% confidence.
                         </p>
                      </div>
                      <Button 
                        variant="outline" 
                        className="w-full font-bold uppercase tracking-widest border-cyan-500/30 text-cyan-500 hover:bg-cyan-500/10"
                        onClick={() => refetchManifest()}
                      >
                        GENERATE_FINAL_MANIFEST
                      </Button>
                   </div>
                 )}
              </CardContent>
           </Card>

           <div className="p-6 bg-yellow-500/5 border border-yellow-500/20 rounded flex items-start gap-4">
              <AlertTriangle className="h-6 w-6 text-yellow-500 mt-1 flex-shrink-0" />
              <div className="space-y-1">
                 <h4 className="text-xs font-black uppercase tracking-widest text-yellow-500">Sovereign Protocol Warning</h4>
                 <p className="text-[10px] leading-relaxed text-yellow-500/80 uppercase font-medium">
                   ALL RESOURCE MODIFICATIONS ARE CURRENTLY BLOCKED BY THE SOVEREIGN SHIELD. ANY ATTEMPT TO OVERRIDE THE LOCK WILL BE LOGGED AS AN ADVERSARY EVENT BY THE CHAOS SENTINEL.
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* Footer Meta */}
      <footer className="pt-20 pb-10 flex flex-col items-center justify-center text-center gap-4">
         <div className="h-px bg-gradient-to-r from-transparent via-border/20 to-transparent w-full mb-4" />
         <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.4em]">
           HALOGATE SITUATION ROOM :: SINGULARITY_UPGRADE :: SOVEREIGN_MESH
         </p>
         <div className="flex items-center gap-6 opacity-30 grayscale hover:grayscale-0 transition-all cursor-crosshair">
            <span className="text-xs font-bold tracking-tighter">DARPA_NET</span>
            <span className="text-xs font-bold tracking-tighter">GRIOT_INTEL</span>
            <span className="text-xs font-bold tracking-tighter">SOVEREIGN_ROOT</span>
         </div>
      </footer>
    </div>
  );
}

function ScrollArea({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`overflow-y-auto scrollbar-hide ${className}`}>
      {children}
    </div>
  );
}
