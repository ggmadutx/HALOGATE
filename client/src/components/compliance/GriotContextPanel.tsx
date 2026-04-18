import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  ArrowRight, 
  ShieldCheck, 
  Info,
  ChevronRight,
  Zap,
  Loader2
} from "lucide-react";
import { GriotIcon } from "@/components/icons/GriotIcon";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface GriotContextPanelProps {
  source: string;
  target: string;
  className?: string;
}

/**
 * GriotContextPanel
 * 
 * The "Lighter Touch" third surfaces of the AI strategy.
 * Passive, contextual insights grounded in the Regulatory Vault.
 */
export function GriotContextPanel({ source, target, className }: GriotContextPanelProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/vault/query", source, target, "corridor-insight"],
    queryFn: async () => {
      const query = `Provide a concise, high-level compliance briefing and strategic notes for an entity expanding from the ${source} jurisdiction to the ${target} jurisdiction. Focus on key overlaps and critical hurdles.`;
      const res = await apiRequest("POST", "/api/vault/query", { query });
      return res.json();
    },
    enabled: !!source && !!target
  });

  return (
    <Card className={cn("border-l-4 border-l-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/20 shadow-sm overflow-hidden", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-1">
          <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border-none hover:bg-indigo-100">
            <GriotIcon className="h-3 w-3 mr-1" />
            Griot Insight
          </Badge>
          <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-500 uppercase tracking-tighter">
            <span>{source}</span>
            <ArrowRight className="h-2 w-2" />
            <span>{target}</span>
          </div>
        </div>
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          Corridor Intelligence
        </CardTitle>
        <CardDescription className="text-xs">
          Passively synthesized from the Regulatory Vault
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
            <p className="text-xs text-muted-foreground animate-pulse">Consulting the Vault...</p>
          </div>
        ) : data ? (
          <div className="space-y-4 animate-in fade-in duration-700">
            <div className="relative">
              <div className="absolute -left-2 top-0 bottom-0 w-1 bg-indigo-200 dark:bg-indigo-800 rounded-full" />
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-medium italic">
                "{data.advice}"
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Grounded Citations</p>
              <div className="flex flex-col gap-1.5">
                {data.citations?.slice(0, 2).map((cit: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold truncate">{cit.regulation} {cit.reference}</p>
                    </div>
                    <ChevronRight className="h-3 w-3 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-indigo-100 dark:border-indigo-900/50">
              <button className="flex items-center justify-between w-full group">
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">Explore full mapping</span>
                <Zap className="h-3 w-3 text-indigo-500 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center">
            <Info className="h-5 w-5 mx-auto text-muted-foreground opacity-30 mb-2" />
            <p className="text-xs text-muted-foreground">Select a corridor to trigger insights.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
