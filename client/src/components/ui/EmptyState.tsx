import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, ArrowRight, Zap, ShieldCheck, Activity } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GriotIcon } from "@/components/icons/GriotIcon";

interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  variant?: "default" | "outline" | "ghost" | "premium";
  icon?: LucideIcon;
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  /** Italic regulatory/context footnote below description */
  regulatory?: string;
  /** Numbered quick-start steps shown below description */
  steps?: string[];
  actions?: EmptyStateAction[];
  className?: string;
  size?: "sm" | "md" | "lg";
  /**
   * "card"   — wraps content in a dashed Card (default for standalone use)
   * "inline" — renders content directly, no card wrapper (for table cells, panels)
   * "forensic" — high-fidelity AI-influenced view with glow and mascot support
   */
  variant?: "card" | "inline" | "forensic";
  /** If true in forensic mode, shows the Griot AI mascot */
  showGriot?: boolean;
  isLoading?: boolean;
  "data-testid"?: string;
}

/**
 * HALOGATE Forensic State Standard.
 * Unified empty state component used across all portals.
 * Standardizes Loading, Empty, and Call-to-Action flows.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  regulatory,
  steps,
  actions,
  className,
  size = "md",
  variant = "card",
  showGriot = false,
  isLoading = false,
  "data-testid": testId,
}: EmptyStateProps) {
  const iconContainerSizes = { sm: "w-10 h-10", md: "w-14 h-14", lg: "w-20 h-20" };
  const iconSizes = { sm: "w-5 h-5", md: "w-7 h-7", lg: "w-10 h-10" };
  const titleSizes = {
    sm: "text-base font-semibold",
    md: "text-lg font-bold tracking-tight",
    lg: "text-xl font-bold tracking-tight",
  };
  const descSizes = { sm: "text-xs", md: "text-sm", lg: "text-sm" };
  const paddingSizes = { sm: "py-8 px-4", md: "py-12 px-6", lg: "py-20 px-10" };

  const isForensic = variant === "forensic";

  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center relative z-10",
        paddingSizes[size],
        variant === "inline" && className,
      )}
      data-testid={testId}
    >
      {/* Visual Header (Icon or Mascot) */}
      <div className="relative mb-6">
        {isForensic && (
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse -z-10" />
        )}

        {showGriot ? (
          <div
            className={cn(
              "relative rounded-2xl border border-primary/20 bg-primary/5 flex items-center justify-center shadow-sm transition-all duration-500",
              isForensic && "group-hover:scale-110 shadow-primary/20",
              iconContainerSizes[size],
            )}
          >
            <GriotIcon className={cn("text-primary", iconSizes[size])} aria-label="Griot AI" />
            {isLoading && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-2xl">
                <Activity className="w-5 h-5 text-primary animate-spin" />
              </div>
            )}
          </div>
        ) : (
          Icon && (
            <div
              className={cn(
                "rounded-full flex items-center justify-center shrink-0 border border-border shadow-sm",
                isForensic ? "bg-primary/5 border-primary/20" : "bg-muted",
                iconContainerSizes[size],
              )}
            >
              <Icon
                className={cn(
                  isForensic ? "text-primary" : "text-muted-foreground",
                  iconSizes[size],
                )}
              />
            </div>
          )
        )}
      </div>

      <h3 className={cn("text-foreground", titleSizes[size])} data-testid="text-empty-title">
        {isLoading ? "Analyzing Institutional Context..." : title}
      </h3>

      {description && (
        <p
          className={cn(
            "text-muted-foreground mt-2 max-w-lg leading-relaxed",
            descSizes[size],
            isForensic && "italic font-serif opacity-80",
          )}
          data-testid="text-empty-description"
        >
          {isLoading ? "Consulting the Living Archive for regulatory alignment..." : description}
        </p>
      )}

      {regulatory && (
        <div className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-muted/50 border border-border">
          <ShieldCheck className="w-3 h-3 text-primary/60" />
          <span
            className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono"
            data-testid="text-empty-regulatory"
          >
            {regulatory}
          </span>
        </div>
      )}

      {/* Loading Pulse */}
      {isLoading && (
        <div className="flex gap-1.5 justify-center mt-6">
          <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.3s]" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.15s]" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" />
        </div>
      )}

      {/* Structured Steps */}
      {steps && steps.length > 0 && !isLoading && (
        <div className="text-left w-full max-w-sm mt-8 space-y-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] opacity-60 ml-2">
            Recommended Sequence
          </p>
          <div className="grid gap-2">
            {steps.map((step, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-2 rounded-lg bg-muted/30 border border-border/40 hover:border-primary/20 transition-colors"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-md bg-primary text-primary-foreground text-xs font-bold shrink-0">
                  {i + 1}
                </span>
                <span className="text-xs font-medium text-foreground/80">{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      {actions && actions.length > 0 && !isLoading && (
        <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
          {actions.map((action, i) => {
            const isPrimary = i === 0;
            const ActionIcon = action.icon ?? (isPrimary ? Zap : ArrowRight);
            const btnVariant =
              action.variant === "premium"
                ? "default"
                : (action.variant ?? (isPrimary ? "default" : "outline"));

            const btnClassName = cn(
              "h-10 px-6 rounded-xl font-bold transition-all",
              action.variant === "premium" &&
                "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:scale-105",
            );

            return action.href ? (
              <Button
                key={i}
                variant={btnVariant}
                className={btnClassName}
                asChild
                data-testid={isPrimary ? "button-empty-action" : "button-empty-secondary"}
              >
                <a href={action.href}>
                  <ActionIcon className="w-4 h-4 mr-2" />
                  {action.label}
                </a>
              </Button>
            ) : (
              <Button
                key={i}
                variant={btnVariant}
                className={btnClassName}
                onClick={action.onClick}
                data-testid={isPrimary ? "button-empty-action" : "button-empty-secondary"}
              >
                <ActionIcon className="w-4 h-4 mr-2" />
                {action.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (variant === "inline") return content;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-500",
        isForensic
          ? "bg-background/40 backdrop-blur-xl border border-primary/20 shadow-2xl"
          : "border-dashed",
        className,
      )}
      data-testid={testId ?? "empty-state"}
    >
      <CardContent className="p-0 relative">
        {isForensic && (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
        )}
        {content}
      </CardContent>
    </Card>
  );
}
