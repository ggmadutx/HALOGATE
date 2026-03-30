import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, ArrowRight } from "lucide-react";

interface RegulatoryEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  regulatory?: string;
  steps?: string[];
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  className?: string;
}

export function RegulatoryEmptyState({
  icon: Icon,
  title,
  description,
  regulatory,
  steps,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  className,
}: RegulatoryEmptyStateProps) {
  return (
    <Card className={`border-dashed ${className || ""}`} data-testid="regulatory-empty-state">
      <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-muted mb-4">
          <Icon className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2" data-testid="text-empty-title">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-md mb-1 leading-relaxed" data-testid="text-empty-description">
          {description}
        </p>
        {regulatory && (
          <p className="text-xs text-muted-foreground/70 mb-4 italic" data-testid="text-empty-regulatory">
            {regulatory}
          </p>
        )}
        {steps && steps.length > 0 && (
          <div className="text-left w-full max-w-sm mb-6 space-y-2">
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
        <div className="flex items-center gap-3">
          {actionLabel && onAction && (
            <Button onClick={onAction} data-testid="button-empty-action">
              <Plus className="w-4 h-4 mr-1.5" />
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && onSecondary && (
            <Button variant="outline" onClick={onSecondary} data-testid="button-empty-secondary">
              {secondaryLabel}
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
