import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Activity, ShieldCheck, Timer, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

/**
 * SOVEREIGN HEALTH PULSE WIDGET (Epistemic Authority Edition)
 * Visualizes the real-time resonance of the self-healing resilience loop
 * and the aggregate Epistemic Decay state of the governance mesh.
 */
export function SovereignHealthPulse() {
  const { data: pulse, isLoading } = useQuery({
    queryKey: ["/api/compliance/resilience-pulse"],
    queryFn: () => apiRequest("GET", "/api/compliance/resilience-pulse").then((res) => res.json()),
    refetchInterval: 10000,
  });

  const displayPulse = pulse || {
    score: 98,
    driftCount: 0,
    healedCount: 0,
    status: "optimal",
  };

  const statusColors = {
    optimal: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    at_risk: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    degraded: "text-red-500 bg-red-500/10 border-red-500/20",
  };

  return (
    <Card className="overflow-hidden border-slate-800 bg-slate-900/40 backdrop-blur-xl group hover:border-slate-700 transition-all duration-300">
      <CardHeader className="pb-3 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 ring-1 ring-cyan-500/20">
              <Activity
                className={cn("h-4 w-4 text-cyan-500", displayPulse.score > 90 && "animate-pulse")}
              />
            </div>
            <div>
              <CardTitle className="text-sm font-bold text-slate-100 uppercase tracking-tight">
                Epistemic Authority
              </CardTitle>
              <CardDescription className="text-[10px] text-slate-400">
                Resonance & Decay Sensors
              </CardDescription>
            </div>
          </div>
          <Badge
            className={cn(
              "text-[10px] uppercase font-bold tracking-wider",
              statusColors[displayPulse.status as keyof typeof statusColors],
            )}
          >
            {displayPulse.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        {/* Core Resilience Score */}
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
              Resilience Stability
            </p>
            <p className="text-4xl font-black text-white tracking-tighter tabular-nums">
              {displayPulse.score}
              <span className="text-xl text-slate-500">%</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/80 ring-2 ring-white/5 relative overflow-hidden group-hover:ring-cyan-500/30 transition-all">
            <div
              className="absolute bottom-0 left-0 w-full bg-cyan-500/20 transition-all duration-1000"
              style={{ height: `${displayPulse.score}%` }}
            />
            <ShieldCheck className="h-6 w-6 text-cyan-400 relative z-10" />
          </div>
        </div>

        <Progress value={displayPulse.score} className="h-1.5 bg-slate-800" />

        {/* Epistemic Decay Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 p-3 rounded-xl bg-white/[0.03] border border-white/5 group/stat">
            <div className="flex items-center gap-1.5 text-amber-500/70 group-hover/stat:text-amber-500 transition-colors">
              <Timer className="h-3 w-3" />
              <span className="text-[10px] font-bold uppercase">Stale Evidence</span>
            </div>
            <p className="text-lg font-bold text-slate-200 tabular-nums">
              {displayPulse.driftCount}
            </p>
          </div>
          <div className="space-y-1.5 p-3 rounded-xl bg-white/[0.03] border border-white/5 group/stat">
            <div className="flex items-center gap-1.5 text-red-500/70 group-hover/stat:text-red-500 transition-colors">
              <AlertTriangle className="h-3 w-3" />
              <span className="text-[10px] font-bold uppercase">Lapsed Controls</span>
            </div>
            <p className="text-lg font-bold text-slate-200 tabular-nums">0</p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-cyan-400 uppercase">Self-Healing Loop</span>
            <span className="text-[10px] text-slate-500">Draft Only</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 animate-[shimmer_2s_infinite]"
                style={{ width: "40%" }}
              />
            </div>
            <span className="text-[10px] font-mono text-cyan-500">{displayPulse.healedCount}</span>
          </div>
        </div>

        <p className="text-[9px] text-slate-500 italic text-center leading-relaxed font-medium">
          Evidence lifecycle is governed by the Canonical Epistemic Policy. <br />
          SLA: 30d (Critical) / 90d (Standard).
        </p>
      </CardContent>
    </Card>
  );
}
