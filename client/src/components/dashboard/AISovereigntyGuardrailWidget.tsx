import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Globe, AlertOctagon, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

/**
 * AI Sovereignty Guardrail Widget
 *
 * Provides visibility into regional model compliance and enforcement status.
 * Shows aggregate metrics for compliant vs prohibited models.
 */
export function AISovereigntyGuardrailWidget() {
  const { data: agents } = useQuery<any[]>({
    queryKey: ["/api/ai-agent-governance/agents"],
    queryFn: () => apiRequest("GET", "/api/ai-agent-governance/agents").then((res) => res.json()),
  });

  const stats = {
    total: agents?.length || 0,
    compliant: agents?.filter((a) => a.sovereigntyComplianceStatus === "compliant").length || 0,
    warning: agents?.filter((a) => a.sovereigntyComplianceStatus === "warning").length || 0,
    prohibited: agents?.filter((a) => a.sovereigntyComplianceStatus === "prohibited").length || 0,
  };

  const complianceRate = stats.total > 0 ? (stats.compliant / stats.total) * 100 : 100;

  return (
    <Card className="overflow-hidden border-slate-800 bg-slate-900/40 backdrop-blur-xl group hover:border-slate-700 transition-all duration-300">
      <CardHeader className="pb-3 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 ring-1 ring-indigo-500/20">
              <Shield className="h-4 w-4 text-indigo-400" />
            </div>
            <div>
              <CardTitle className="text-sm font-bold text-slate-100 uppercase tracking-tight">
                AI Sovereignty
              </CardTitle>
              <CardDescription className="text-[10px] text-slate-400">
                Regional Model Enforcement
              </CardDescription>
            </div>
          </div>
          <Badge
            className={cn(
              "text-[10px] uppercase font-bold tracking-wider",
              stats.prohibited > 0
                ? "text-red-500 bg-red-500/10 border-red-500/20"
                : "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
            )}
          >
            {stats.prohibited > 0 ? "Breach Detected" : "Compliant"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
              Compliance Rate
            </p>
            <p className="text-4xl font-black text-white tracking-tighter tabular-nums">
              {Math.round(complianceRate)}
              <span className="text-xl text-slate-500">%</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/80 ring-2 ring-white/5 relative overflow-hidden">
            <div
              className="absolute bottom-0 left-0 w-full bg-indigo-500/20 transition-all duration-1000"
              style={{ height: `${complianceRate}%` }}
            />
            <Globe className="h-6 w-6 text-indigo-400 relative z-10" />
          </div>
        </div>

        <Progress value={complianceRate} className="h-1.5 bg-slate-800" />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 p-3 rounded-xl bg-white/[0.03] border border-white/5 group/stat">
            <div className="flex items-center gap-1.5 text-emerald-500/70 group-hover/stat:text-emerald-500 transition-colors">
              <CheckCircle className="h-3 w-3" />
              <span className="text-[10px] font-bold uppercase">Compliant</span>
            </div>
            <p className="text-lg font-bold text-slate-200 tabular-nums">{stats.compliant}</p>
          </div>
          <div className="space-y-1.5 p-3 rounded-xl bg-white/[0.03] border border-white/5 group/stat">
            <div className="flex items-center gap-1.5 text-red-500/70 group-hover/stat:text-red-500 transition-colors">
              <AlertOctagon className="h-3 w-3" />
              <span className="text-[10px] font-bold uppercase">Prohibited</span>
            </div>
            <p className="text-lg font-bold text-slate-200 tabular-nums">{stats.prohibited}</p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-indigo-400 uppercase">
              Hard Block Active
            </span>
            <span className="text-[10px] text-slate-500">
              Node: {agents?.[0]?.hostedRegion || "Determining..."}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
            AI Act Art. 28 enforcement: All US-Africa-EU model crossings are forensicly verified
            before inference.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
