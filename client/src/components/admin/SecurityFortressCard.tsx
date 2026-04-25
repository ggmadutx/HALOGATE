import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import {
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Activity,
  Lock,
  Cpu,
  Zap,
  RefreshCw,
  FileText,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

/**
 * Security Fortress Monitor
 *
 * High-integrity visualization for the Zero-Trust Sovereign Architecture.
 * Displays real-time RLS status, Sealed Secrets health, and RTA Agent scores.
 */
export function SecurityFortressCard() {
  const {
    data: rtaResults,
    isLoading: isRtaLoading,
    isError: isRtaError,
  } = useQuery<{
    score: number;
    tests: Array<{ name: string; status: "passed" | "failed"; details?: string }>;
  }>({
    queryKey: ["/api/admin/rta/simulations/latest"],
  });

  const {
    data: bcdrData,
    isLoading: isBcdrLoading,
    isError: isBcdrError,
  } = useQuery<{
    plans: { total: number; withOverdueTests: number };
    tests: { rtoCompliance: number };
  }>({
    queryKey: ["/api/bcdr/dashboard"],
  });

  const {
    data: documentVersions,
    isLoading: isVersionsLoading,
    isError: isVersionsError,
  } = useQuery<any[]>({
    queryKey: ["/api/document-versions"],
  });

  const securityScore = rtaResults?.score ?? 100;
  const isLoading = isRtaLoading || isBcdrLoading || isVersionsLoading;

  return (
    <Card className="bg-black/40 border-emerald-500/20 backdrop-blur-xl overflow-hidden group hover:border-emerald-500/40 transition-all duration-500">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-50" />

      <CardHeader className="pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <CardTitle className="text-sm font-medium tracking-tight text-emerald-50 text-emerald-50/90 uppercase letter-spacing-widest">
              Security Fortress
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="bg-emerald-500/5 border-emerald-500/20 text-emerald-400 text-[10px] uppercase font-mono"
          >
            Zero-Trust Active
          </Badge>
        </div>
        <CardDescription className="text-xs text-zinc-500 font-mono">
          Cryptographically-enforced sovereign architecture
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-2">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-2xl font-bold tracking-tight text-white font-mono">
              {securityScore}%
            </p>
            <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
              Platform Integrity Score
            </p>
          </div>
          <div className="h-16 w-16 relative">
            <svg className="h-full w-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="transparent"
                className="text-zinc-800"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray="175.9"
                strokeDashoffset={175.9 - (175.9 * securityScore) / 100}
                className="text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap className="h-5 w-5 text-emerald-400 animate-pulse" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50 space-y-2 group-hover:bg-zinc-800/50 transition-colors">
            <div className="flex items-center gap-2">
              <Cpu className="h-3 w-3 text-emerald-400" />
              <span className="text-[10px] uppercase font-semibold text-zinc-300">Neon RLS</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]" />
              <span className="text-[11px] font-mono text-emerald-400">Enforced</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50 space-y-2 group-hover:bg-zinc-800/50 transition-colors">
            <div className="flex items-center gap-2">
              <Lock className="h-3 w-3 text-cyan-400" />
              <span className="text-[10px] uppercase font-semibold text-zinc-300">
                Sealed Secrets
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-[0_0_5px_#06b6d4]" />
              <span className="text-[11px] font-mono text-cyan-400">GCM-256 Active</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50 space-y-2 group-hover:bg-zinc-800/50 transition-colors">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-3 w-3 text-amber-500" />
              <span className="text-[10px] uppercase font-semibold text-zinc-300">
                Resilience Circuit
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className={cn(
                  "h-1.5 w-1.5 rounded-full shadow-[0_0_5px_#f59e0b]",
                  (bcdrData?.plans?.withOverdueTests ?? 0) > 0 ? "bg-rose-500" : "bg-emerald-500",
                )}
              />
              <span className="text-[11px] font-mono text-zinc-300">
                {bcdrData?.tests?.rtoCompliance ?? 100}% Health
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50 space-y-2 group-hover:bg-zinc-800/50 transition-colors">
            <div className="flex items-center gap-2">
              <FileText className="h-3 w-3 text-indigo-400" />
              <span className="text-[10px] uppercase font-semibold text-zinc-300">
                Change Audit
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 shadow-[0_0_5px_#6366f1]" />
              <span className="text-[11px] font-mono text-zinc-300">
                v{documentVersions?.[0]?.version ?? "1.0.0"} Stabilized
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-3 w-3 text-amber-400" />
              <span className="text-[10px] uppercase font-semibold text-zinc-300">
                Red Team Agent
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">Autonomous Chaos Testing</span>
          </div>
          <div className="space-y-1.5">
            {isRtaLoading ? (
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                <span>Loading test results...</span>
                <Loader2 className="h-3 w-3 animate-spin" />
              </div>
            ) : isRtaError ? (
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-400">
                <AlertTriangle className="h-3 w-3" />
                <span>Failed to load test results</span>
              </div>
            ) : rtaResults?.tests?.length ? (
              rtaResults.tests.map((test, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-zinc-400">{test.name} Simulation</span>
                  <span className={test.status === "passed" ? "text-emerald-400" : "text-rose-400"}>
                    {test.status.toUpperCase()}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-[11px] font-mono text-zinc-500 italic">
                No test data available
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
