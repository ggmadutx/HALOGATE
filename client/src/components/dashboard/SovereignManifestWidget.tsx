import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Lock, ExternalLink, Activity } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Sovereign Manifest Widget
 *
 * MISSION: Persistent structural finality indicator for the primary dashboard.
 * Aesthetic: Slate-Cyan Premium.
 */
export function SovereignManifestWidget() {
  const [timeLeft, setTimeLeft] = useState("");

  // 1. Fetch live affirmation status
  const { data: status } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/affirmation-status"],
    refetchInterval: 10000,
  });

  const manifestHash = status?.sovereignRootHash || "0xSOV_ROOT_2964FE4B4798";
  const complianceScore = status?.metrics?.sovereignAffirmationScore || 0;
  const isSealed = status?.isSealed || false;

  useEffect(() => {
    const targetDate = new Date("2026-04-09T00:00:00+09:00");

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

      setTimeLeft(
        `${hours.toString().padStart(2, "0")}H ${mins.toString().padStart(2, "0")}M ${secs.toString().padStart(2, "0")}S`,
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative group h-full"
    >
      <Card className="bg-slate-900/40 backdrop-blur-md border-cyan-500/30 border-2 overflow-hidden h-full shadow-[0_0_20px_rgba(6,182,212,0.1)] transition-all duration-500 group-hover:border-cyan-500/60">
        <div className="absolute top-0 right-0 p-3">
          <div
            className={`h-2 w-2 rounded-full ${isSealed ? "bg-emerald-500" : "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]"} animate-pulse`}
          />
        </div>

        <CardContent className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="h-5 w-5 text-cyan-500" />
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-cyan-500 italic">
                Sovereign Root
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[9px] font-bold uppercase text-slate-500 tracking-[0.15em] block mb-1.5">
                  Compliance Finality
                </label>
                <div className="flex items-center gap-2">
                  <Badge className="bg-cyan-500 text-black font-black h-5 px-2 py-0 text-[10px] tracking-tight">
                    {isSealed ? "SEALED" : "VERIFYING"}
                  </Badge>
                  <span className="text-sm font-mono font-bold text-slate-200">
                    {complianceScore.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase text-slate-500 tracking-[0.15em] block mb-1.5">
                  Structural Root Hash
                </label>
                <div className="text-[10px] font-mono font-bold text-cyan-500/90 bg-cyan-500/5 p-2 rounded-lg border border-cyan-500/20 truncate group-hover:bg-cyan-500/10 transition-colors">
                  {manifestHash}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-end justify-between">
            <div>
              <label className="text-[9px] font-bold uppercase text-slate-500 tracking-[0.15em] block mb-1 italic">
                Epoch Window
              </label>
              <div className="text-xl font-black font-mono text-slate-100 tracking-tighter">
                {timeLeft}
              </div>
            </div>
            <Link href="/halogate-admin/burn-in">
              <div className="cursor-pointer p-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-cyan-500 hover:text-black hover:border-cyan-400 transition-all shadow-lg group-hover:scale-110 active:scale-95">
                <Activity className="h-4 w-4" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* AMBIENT GLOW */}
      <div className="absolute -inset-1 bg-cyan-500/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition duration-700 pointer-events-none" />
    </motion.div>
  );
}
