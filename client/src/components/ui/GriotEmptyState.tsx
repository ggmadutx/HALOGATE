import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

interface GriotEmptyStateProps {
  module: string;
  className?: string;
  onActionOverride?: () => void;
  actionLabelOverride?: string;
  /**
   * "card"   — full Card with glow/hover effects (default, for page-level empty states)
   * "inline" — lightweight, no Card wrapper, smaller icon, suitable for panels/table contexts
   */
  variant?: "card" | "inline";
}

export function GriotEmptyState({
  module,
  className,
  onActionOverride,
  actionLabelOverride,
  variant = "card",
}: GriotEmptyStateProps) {
  const { data: advice, isLoading } = useQuery<any>({
    queryKey: [`/api/griot/recommendations?module=${module}`],
  });

  if (variant === "inline") {
    return (
      <div
        className={cn("flex flex-col items-center justify-center py-8 px-4 text-center", className)}
        data-testid={`griot-empty-${module}`}
      >
        <div className="relative mb-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-500/20">
            <img src="/images/griot-mascot.png" alt="Griot AI" className="w-full h-full object-cover" />
          </div>
        </div>
        <p className="text-sm font-medium text-foreground mb-1" data-testid="griot-title">
          {isLoading ? "Consulting the Living Archive..." : (advice?.title || "Griot Intelligence Active")}
        </p>
        {isLoading ? (
          <div className="flex gap-1 justify-center my-1">
            <div className="w-1 h-1 rounded-full bg-emerald-500/40 animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1 h-1 rounded-full bg-emerald-500/40 animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1 h-1 rounded-full bg-emerald-500/40 animate-bounce" />
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic max-w-xs" data-testid="griot-advice">
            "{advice?.advice}"
          </p>
        )}
        {!isLoading && (
          <Button
            size="sm"
            className="mt-3 h-7 text-xs bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
            onClick={onActionOverride}
            asChild={!onActionOverride}
          >
            {onActionOverride ? (
              <span><Zap className="w-3 h-3 mr-1.5" />{actionLabelOverride || "Implement Strategy"}</span>
            ) : (
              <a href={advice?.ctaHref || "#"}>
                <Zap className="w-3 h-3 mr-1.5" />{actionLabelOverride || "Implement Strategy"}
              </a>
            )}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className={cn("border overflow-hidden group", className)} data-testid={`griot-empty-${module}`}>
      <CardContent className="flex flex-col items-center justify-center py-16 px-8 text-center relative">
        <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

        <div className="relative mb-6">
          <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.3)] group-hover:scale-110 transition-transform duration-500">
            <img src="/images/griot-mascot.png" alt="Griot AI" className="w-full h-full object-cover" />
          </div>
        </div>

        <div className="space-y-4 max-w-lg z-10">
          <h3 className="text-xl font-semibold text-foreground tracking-tight" data-testid="griot-title">
            {isLoading ? "Consulting the Living Archive..." : (advice?.title || "Griot Intelligence Active")}
          </h3>

          <div className="min-h-[60px] flex items-center justify-center">
            {isLoading ? (
              <div className="flex gap-1">
                <div className="w-1 h-1 rounded-full bg-emerald-500/40 animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1 h-1 rounded-full bg-emerald-500/40 animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1 h-1 rounded-full bg-emerald-500/40 animate-bounce" />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed italic" data-testid="griot-advice">
                "{advice?.advice}"
              </p>
            )}
          </div>

          {!isLoading && advice?.steps && (
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {advice.steps.map((step: string, i: number) => (
                <div key={i} className="px-3 py-1 rounded-full bg-muted border border-border text-[10px] text-muted-foreground uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.5)]" />
                  {step}
                </div>
              ))}
            </div>
          )}

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              asChild
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold h-10 px-6 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
              onClick={onActionOverride}
            >
              <a href={advice?.ctaHref || "#"}>
                <Zap className="w-4 h-4 mr-2" />
                {actionLabelOverride || "Implement Strategy"}
              </a>
            </Button>

            <button className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors uppercase tracking-widest font-mono flex items-center gap-2 group/btn">
              <ShieldCheck className="w-3 h-3 text-emerald-500/40 group-hover/btn:text-emerald-500" />
              Verify Reasoning
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
