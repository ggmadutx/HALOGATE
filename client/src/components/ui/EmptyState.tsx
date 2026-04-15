import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  variant?: "default" | "outline" | "ghost";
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
   */
  variant?: "card" | "inline";
  "data-testid"?: string;
}

/**
 * Unified empty state component used across all portals.
 * Replaces RegulatoryEmptyState, CertificationEmptyState, and inline empty patterns.
 * GriotEmptyState is kept separately as it requires AI/Griot API integration.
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
  "data-testid": testId,
}: EmptyStateProps) {
  const iconContainerSizes = { sm: "w-10 h-10", md: "w-14 h-14", lg: "w-16 h-16" };
  const iconSizes        = { sm: "w-5 h-5",  md: "w-7 h-7",  lg: "w-8 h-8" };
  const titleSizes       = { sm: "text-sm font-semibold", md: "text-base font-semibold", lg: "text-lg font-semibold" };
  const descSizes        = { sm: "text-xs", md: "text-sm", lg: "text-sm" };
  const paddingSizes     = { sm: "py-8 px-4", md: "py-12 px-6", lg: "py-16 px-8" };

  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        paddingSizes[size],
        variant === "inline" && className
      )}
      data-testid={testId}
    >
      {Icon && (
        <div className={cn(
          "rounded-full bg-muted flex items-center justify-center mb-4 shrink-0",
          iconContainerSizes[size]
        )}>
          <Icon className={cn("text-muted-foreground", iconSizes[size])} />
        </div>
      )}

      <p className={cn("text-foreground", titleSizes[size])} data-testid="text-empty-title">
        {title}
      </p>

      {description && (
        <p className={cn("text-muted-foreground mt-1 max-w-md leading-relaxed", descSizes[size])}
          data-testid="text-empty-description">
          {description}
        </p>
      )}

      {regulatory && (
        <p className="text-xs text-muted-foreground/70 mt-1 italic" data-testid="text-empty-regulatory">
          {regulatory}
        </p>
      )}

      {steps && steps.length > 0 && (
        <div className="text-left w-full max-w-sm mt-4 space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Quick start</p>
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-medium shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      )}

      {actions && actions.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
          {actions.map((action, i) => {
            const ActionIcon = action.icon ?? (i === 0 ? Plus : ArrowRight);
            const btnVariant = action.variant ?? (i === 0 ? "default" : "outline");
            return action.href ? (
              <Button key={i} variant={btnVariant} size="sm" asChild data-testid={i === 0 ? "button-empty-action" : "button-empty-secondary"}>
                <a href={action.href}>
                  <ActionIcon className="w-4 h-4 mr-1.5" />
                  {action.label}
                </a>
              </Button>
            ) : (
              <Button key={i} variant={btnVariant} size="sm" onClick={action.onClick} data-testid={i === 0 ? "button-empty-action" : "button-empty-secondary"}>
                <ActionIcon className="w-4 h-4 mr-1.5" />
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
    <Card className={cn("border-dashed", className)} data-testid={testId ?? "empty-state"}>
      <CardContent className="p-0">{content}</CardContent>
    </Card>
  );
}
