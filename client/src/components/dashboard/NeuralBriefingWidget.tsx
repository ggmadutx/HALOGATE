import { useQuery } from "@tanstack/react-query";
import { MessageSquare, ArrowRight, ChevronRight, Terminal, AlertCircle } from "lucide-react";
import { GriotIcon } from "@/components/icons/GriotIcon";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type NeuralBriefing } from "@shared/schema";
import { useLocation } from "wouter";

/**
 * NeuralBriefingWidget
 *
 * The platform's flagship AI surface: The Griot Morning Brief.
 * Presents synthesized narratives with premium aesthetics (glassmorphism/gradients).
 */
export function NeuralBriefingWidget() {
  const [, setLocation] = useLocation();

  const {
    data: briefing,
    isLoading,
    error,
  } = useQuery<NeuralBriefing>({
    queryKey: ["/api/neural-briefings/latest"],
  });

  if (isLoading) {
    return (
      <Card className="overflow-hidden border-none bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent backdrop-blur-xl">
        <CardHeader className="pb-2">
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[90%]" />
          <Skeleton className="h-4 w-[95%]" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !briefing) {
    return (
      <Card className="bg-muted/50 border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <AlertCircle className="h-10 w-10 text-muted-foreground mb-4 opacity-20" />
          <p className="text-sm text-muted-foreground">Neural sync in progress...</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Briefing will be available shortly.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden group border-none bg-slate-950 shadow-2xl">
      {/* Decorative Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 p-4 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
        <div className="relative h-24 w-24">
          <div className="absolute inset-0 bg-indigo-500 rounded-full blur-3xl animate-pulse opacity-20" />
          <Terminal className="h-12 w-12 text-indigo-400/40" />
        </div>
      </div>

      <CardHeader className="relative z-10 pb-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <GriotIcon className="h-4 w-4 text-indigo-400" />
            </div>
            <CardTitle className="text-lg font-bold tracking-tight text-white drop-shadow-sm">
              Neural Briefing
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="bg-indigo-500/10 border-indigo-500/30 text-indigo-300 backdrop-blur-md"
          >
            Griot v2.4
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-4">
        <h3 className="text-2xl font-semibold text-indigo-100 leading-tight mb-4 group-hover:text-white transition-colors">
          {briefing.headline}
        </h3>

        <div className="prose prose-sm prose-invert max-w-none">
          <p className="text-slate-300 leading-relaxed text-base line-clamp-4 group-hover:line-clamp-none transition-all duration-500">
            {briefing.narrative}
          </p>
        </div>

        {/* Action Items */}
        {briefing.actionItems && (briefing.actionItems as any[]).length > 0 && (
          <div className="mt-6 space-y-2">
            {(briefing.actionItems as any[]).slice(0, 2).map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                <span className="text-sm text-slate-200">{item.text || item}</span>
                <ChevronRight className="h-3 w-3 ml-auto text-slate-500" />
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <div className="text-xs text-slate-500 font-mono">
            SYNC_TIME: {new Date(briefing.createdAt).toLocaleTimeString()}
          </div>
          <Button
            variant="link"
            className="text-indigo-400 hover:text-indigo-300 p-0 h-auto group/btn flex items-center gap-2"
            onClick={() => setLocation("/regulatory-intelligence")}
          >
            Enter Vault
            <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </div>
      </CardContent>

      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </Card>
  );
}
