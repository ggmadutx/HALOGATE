import * as React from "react";
import { cn } from "@/lib/utils";
import { Sparkles, BrainCircuit } from "lucide-react";

interface AiSynthesisPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
  glowColor?: string;
}

const AiSynthesisPanel = React.forwardRef<HTMLDivElement, AiSynthesisPanelProps>(
  (
    {
      className,
      title = "Oversight AI Synthesis",
      icon,
      headerAction,
      glowColor = "rgba(100, 255, 218, 0.4)",
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative group rounded-2xl border border-border overflow-hidden transition-all duration-500",
          "bg-slate-950/40 backdrop-blur-3xl shadow-2xl animate-premium-in",
          className,
        )}
        {...props}
      >
        {/* Animated Glow Backdrop */}
        <div
          className="absolute -inset-[100%] z-0 opacity-10 group-hover:opacity-20 transition-opacity duration-1000"
          style={{
            background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
            animation: "pulse 8s infinite ease-in-out",
          }}
        />

        {/* Header Area */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border/50 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary animate-pulse">
              {icon || <BrainCircuit className="h-5 w-5" />}
            </div>
            <div>
              <h4 className="text-sm font-semibold tracking-wide uppercase text-foreground">
                {title}
              </h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Sparkles className="h-3 w-3 text-primary" />
                <span className="text-[10px] font-medium text-primary/80 tracking-widest">
                  REAL-TIME INTELLIGENCE
                </span>
              </div>
            </div>
          </div>
          {headerAction && <div className="flex items-center">{headerAction}</div>}
        </div>

        {/* Content Area */}
        <div className="relative z-10 p-6">{children}</div>

        {/* Bottom Accent Line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-30" />
      </div>
    );
  },
);
AiSynthesisPanel.displayName = "AiSynthesisPanel";

interface InsightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  trend?: {
    value: number | string;
    isPositive?: boolean;
  };
  icon?: React.ElementType;
}

const InsightCard = ({ label, value, trend, icon: Icon, className }: InsightCardProps) => (
  <div
    className={cn(
      "p-4 rounded-xl bg-muted/20 border border-border/50 hover:border-border transition-colors",
      className,
    )}
  >
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-tight">
        {label}
      </span>
      {Icon && <Icon className="h-4 w-4 text-muted-foreground/50" />}
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-bold text-foreground">{value}</span>
      {trend && (
        <span
          className={cn(
            "text-[10px] font-bold px-1.5 py-0.5 rounded",
            trend.isPositive
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-rose-500/10 text-rose-400",
          )}
        >
          {trend.isPositive ? "+" : ""}
          {trend.value}
        </span>
      )}
    </div>
  </div>
);

export { AiSynthesisPanel, InsightCard };
