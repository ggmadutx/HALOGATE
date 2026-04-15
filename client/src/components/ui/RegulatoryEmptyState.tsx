/**
 * @deprecated Use EmptyState from "@/components/ui/EmptyState" directly.
 * This wrapper is kept for backwards compatibility.
 */
import type { LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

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
  icon,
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
  const actions = [
    ...(actionLabel && onAction ? [{ label: actionLabel, onClick: onAction }] : []),
    ...(secondaryLabel && onSecondary ? [{ label: secondaryLabel, onClick: onSecondary, variant: "outline" as const }] : []),
  ];

  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      regulatory={regulatory}
      steps={steps}
      actions={actions.length > 0 ? actions : undefined}
      className={className}
      data-testid="regulatory-empty-state"
    />
  );
}
