import * as React from "react";
import { cn } from "@/lib/utils";

interface PulseModuleProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: "active" | "standby" | "alert" | "inactive";
  label?: string;
  showLabel?: boolean;
}

export function PulseModule({
  className,
  status = "active",
  label,
  showLabel = true,
  children,
  ...props
}: PulseModuleProps) {
  const statusColors = {
    active: "bg-emerald-500 shadow-emerald-500/50",
    standby: "bg-amber-500 shadow-amber-500/50",
    alert: "bg-red-500 shadow-red-500/50",
    inactive: "bg-white/20 shadow-white/10",
  };

  return (
    <div
      className={cn(
        "relative rounded-lg border border-border/50 bg-white/[0.02] p-1 pr-3 flex items-center gap-2.5 transition-all duration-500",
        status === "active" && "animate-heartbeat",
        className,
      )}
      {...props}
    >
      <div className="relative flex items-center justify-center h-6 w-6">
        <div className={cn("h-2 w-2 rounded-full z-10", statusColors[status])} />
        {status === "active" && (
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
        )}
      </div>

      {(showLabel || label) && (
        <div className="flex flex-col">
          {label && (
            <span className="text-[10px] font-mono uppercase tracking-[0.15em] leading-none text-muted-foreground/50">
              {label}
            </span>
          )}
          {children && (
            <div className="text-[11px] font-semibold tracking-tight text-foreground leading-tight">
              {children}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PulseIndicator({
  status = "active",
  className,
}: {
  status?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative flex items-center justify-center h-4 w-4", className)}>
      <div
        className={cn(
          "h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]",
        )}
      />
      <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
    </div>
  );
}
