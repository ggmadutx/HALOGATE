import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassyProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  showValue?: boolean;
  color?: string;
  size?: "sm" | "md" | "lg";
}

const GlassyProgress = React.forwardRef<HTMLDivElement, GlassyProgressProps>(
  ({ className, value, max = 100, showValue = false, color, size = "md", ...props }, ref) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    const heightClass = {
      sm: "h-1",
      md: "h-2",
      lg: "h-4",
    }[size];

    return (
      <div ref={ref} className={cn("w-full space-y-2", className)} {...props}>
        {showValue && (
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Progress
            </span>
            <span className="text-xs font-mono font-bold text-white tracking-widest">
              {Math.round(percentage)}%
            </span>
          </div>
        )}
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-full bg-white/5 border border-white/5",
            heightClass,
          )}
        >
          {/* Track Glow */}
          <div
            className="absolute inset-0 opacity-20 blur-sm"
            style={{
              background: `linear-gradient(90deg, transparent, ${color || "var(--primary)"}, transparent)`,
              width: `${percentage}%`,
            }}
          />

          {/* Main Bar */}
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out relative z-10"
            style={{
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${color || "hsl(var(--primary))"} 0%, ${color || "hsl(var(--accent-glow))"} 100%)`,
              boxShadow: `0 0 12px ${color || "hsla(var(--primary), 0.5)"}`,
            }}
          >
            {/* Animated Shine */}
            <div className="absolute inset-0 w-full h-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </div>
        </div>
      </div>
    );
  },
);
GlassyProgress.displayName = "GlassyProgress";

export { GlassyProgress };
