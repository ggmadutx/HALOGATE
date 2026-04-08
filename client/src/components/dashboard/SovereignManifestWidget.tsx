import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Lock, Globe2, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

/**
 * Sovereign Manifest Widget
 * 
 * MISSION: Persistent structural finality indicator for the primary dashboard.
 */
export function SovereignManifestWidget() {
  const [timeLeft, setTimeLeft] = useState("");
  
  const manifestHash = "0xSOV_ROOT_2964FE4B4798";

  useEffect(() => {
    const targetDate = new Date("2026-04-09T00:00:00Z");
    
    const timer = setInterval(() => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeLeft("EPOCH ACTIVE");
        clearInterval(timer);
        return;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(`${hours}H ${mins}M ${secs}S`);
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative group h-full"
    >
      <Card className="bg-slate-900/60 border-cyan-500/40 border-2 overflow-hidden h-full shadow-[0_0_15px_rgba(6,182,212,0.15)]">
        <div className="absolute top-0 right-0 p-3">
           <div className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
        </div>
        
        <CardContent className="p-4 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center gap-2 mb-3">
               <ShieldCheck className="h-5 w-5 text-cyan-500" />
               <h3 className="text-sm font-black uppercase tracking-widest text-slate-100 italic">Sovereign Manifest</h3>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Status</label>
                <Badge className="bg-cyan-500 text-black font-bold h-5 px-1.5 py-0 text-[10px]">SEALED / CERTIFIED</Badge>
              </div>
              
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Structural Finality Hash</label>
                <div className="text-[10px] font-mono font-bold text-cyan-500 bg-cyan-500/5 p-1.5 rounded border border-cyan-500/20 truncate">
                   {manifestHash}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-end justify-between">
             <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1 italic">Epoch Countdown</label>
                <div className="text-xl font-black font-mono text-slate-200 tracking-tighter">
                   {timeLeft}
                </div>
             </div>
             <Link href="/auditor-verification">
                <div className="cursor-pointer p-1.5 rounded-full bg-slate-800 hover:bg-cyan-500 hover:text-black transition-colors">
                   <ExternalLink className="h-4 w-4" />
                </div>
             </Link>
          </div>
        </CardContent>
      </Card>
      
      {/* GLOW EFFECT ON GROUP HOVER */}
      <div className="absolute -inset-0.5 bg-cyan-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none" />
    </motion.div>
  );
}
