import { Fingerprint, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface SovereignSealProps {
  hash: string;
  className?: string;
  variant?: "default" | "gold";
}

export function SovereignSeal({ hash, className, variant = "default" }: SovereignSealProps) {
  const displayHash = hash.slice(0, 12).toUpperCase();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              "group relative flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all cursor-crosshair overflow-hidden",
              variant === "gold"
                ? "bg-amber-500/5 border-amber-500/30 text-amber-600 gold-shimmer"
                : "bg-primary/5 border-primary/20 text-primary holographic-shimmer",
              "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]",
              className,
            )}
          >
            <div
              className={cn(
                "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r",
                variant === "gold"
                  ? "from-amber-500/10 via-transparent to-amber-500/10"
                  : "from-primary/10 via-transparent to-primary/10",
              )}
            />

            <div className="relative flex items-center gap-1.5">
              <div className="relative">
                <Fingerprint className="h-3.5 w-3.5" />
                <ShieldCheck className="absolute -top-1 -right-1 h-2 w-2 text-emerald-500 fill-background" />
              </div>
              <span className="font-mono text-[10px] font-bold tracking-tight">{displayHash}</span>
            </div>

            <div
              className={cn(
                "h-1.5 w-1.5 rounded-full animate-pulse",
                variant === "gold" ? "bg-amber-500" : "bg-primary",
              )}
            />
          </div>
        </TooltipTrigger>
        <TooltipContent className="bg-background/95 backdrop-blur-md border-primary/20 p-3 shadow-2xl">
          <div className="space-y-2">
            <div className="flex items-center gap-2 pb-2 border-b border-primary/10">
              <Fingerprint className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground underline underline-offset-4 decoration-primary/30">
                Sovereign Forensic Proof
              </span>
            </div>
            <p className="font-mono text-[10px] break-all max-w-[200px] leading-relaxed opacity-80">
              {hash}
            </p>
            <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-500 uppercase tracking-tighter bg-emerald-500/10 px-2 py-0.5 rounded">
              <ShieldCheck className="h-3 w-3" />
              Verifiably Immutable Ledger Entry
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
