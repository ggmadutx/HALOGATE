import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  ChevronRight,
  Star,
  Zap,
  Crown,
  AlertTriangle,
  ExternalLink,
  Pin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import type { Feature } from "@/lib/featureRegistry";

export interface FeatureStats {
  activeItems?: number;
  overdueItems?: number;
  averageCompletionDays?: number;
  lastAccessed?: Date;
}

interface EnhancedFeatureTileProps {
  feature: Feature;
  stats?: FeatureStats;
  isFavorite: boolean;
  isPinned?: boolean;
  onToggleFavorite: () => void;
  onTogglePin?: () => void;
  compact?: boolean;
  colors: { bg: string; border: string; text: string };
}

export function EnhancedFeatureTile({
  feature,
  stats,
  isFavorite,
  isPinned,
  onToggleFavorite,
  onTogglePin,
  compact = false,
  colors,
}: EnhancedFeatureTileProps) {
  const [, setLocation] = useLocation();
  const [isHovered, setIsHovered] = useState(false);
  const Icon = feature.icon;

  const hasAlerts = stats && stats.overdueItems && stats.overdueItems > 0;

  const handleNavigate = () => {
    setLocation(feature.url);
  };

  const handleOpenInNewTab = () => {
    window.open(feature.url, "_blank");
  };

  const handleViewDocs = () => {
    // Navigate to docs for this feature
  };

  const handleWatchTutorial = () => {
    // Navigate to tutorial video
  };

  const handleGetHelp = () => {
    // Open help for this feature
  };

  const tile = (
    <Button
      variant="ghost"
      className={cn(
        "h-auto p-4 flex flex-col items-start text-left gap-2 hover-elevate group relative overflow-visible",
        compact ? "p-2" : "p-4",
        isPinned && "ring-2 ring-primary/30"
      )}
      onClick={handleNavigate}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`tile-feature-${feature.id}`}
    >
      {/* Top row: Icon and Badges */}
      <div className="flex items-start justify-between w-full gap-2">
        <div className={cn("p-2 rounded-md", colors.bg, colors.border, "border")}>
          <Icon className={cn("h-4 w-4", colors.text)} />
        </div>

        <div className="flex flex-wrap gap-1 justify-end">
          {hasAlerts ? (
            <Badge
              variant="outline"
              className="bg-red-500/10 text-red-500 border-red-500/20 text-[10px] px-1.5 py-0"
            >
              <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
              {stats?.overdueItems} overdue
            </Badge>
          ) : feature.new ? (
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 shrink-0 bg-blue-500/10 text-blue-500 border-blue-500/20"
            >
              <Zap className="h-2.5 w-2.5 mr-0.5" />
              NEW
            </Badge>
          ) : feature.premium ? (
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 shrink-0 bg-amber-500/10 text-amber-500 border-amber-500/20"
            >
              <Crown className="h-2.5 w-2.5 mr-0.5" />
              PRO
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Content */}
      <div className="w-full">
        <div className="font-medium text-sm leading-tight flex items-center gap-1">
          {feature.shortTitle}
          {isFavorite && (
            <Star className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />
          )}
        </div>
        {!compact && (
          <div className="text-xs text-muted-foreground line-clamp-2 mt-1">
            {feature.description}
          </div>
        )}
      </div>

      {/* Bottom row: Stats (no overdue badge - it's now in top row) */}
      {stats && stats.activeItems !== undefined && stats.activeItems > 0 && !hasAlerts && (
        <div className="w-full flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">
            {stats.activeItems} active
          </span>
        </div>
      )}

      {/* Favorite toggle - using div to avoid nested button */}
      <div
        role="button"
        tabIndex={0}
        className={cn(
          "absolute top-2 right-2 h-6 w-6 p-0 transition-opacity z-10 flex items-center justify-center rounded-md cursor-pointer hover-elevate",
          isHovered || isFavorite ? "opacity-100" : "opacity-0"
        )}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.stopPropagation();
            onToggleFavorite();
          }
        }}
        aria-label={
          isFavorite
            ? `Remove ${feature.shortTitle} from favorites`
            : `Add ${feature.shortTitle} to favorites`
        }
      >
        <Star
          className={cn(
            "h-3.5 w-3.5",
            isFavorite
              ? "text-amber-500 fill-amber-500"
              : "text-muted-foreground hover:text-amber-500"
          )}
        />
      </div>

      {/* Chevron indicator */}
      <ChevronRight className="h-4 w-4 absolute right-2 bottom-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground" />
    </Button>
  );

  // Simple context menu wrapping (no hover card - removed for simplicity)
  return (
    <ContextMenu>
      <ContextMenuTrigger>{tile}</ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={handleNavigate}>
          <ChevronRight className="h-4 w-4 mr-2" />
          Open
        </ContextMenuItem>
        <ContextMenuItem onClick={handleOpenInNewTab}>
          <ExternalLink className="h-4 w-4 mr-2" />
          Open in New Tab
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={onToggleFavorite}>
          <Star
            className={cn(
              "h-4 w-4 mr-2",
              isFavorite && "fill-amber-500 text-amber-500"
            )}
          />
          {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
        </ContextMenuItem>
        {onTogglePin && (
          <ContextMenuItem onClick={onTogglePin}>
            <Pin className="h-4 w-4 mr-2" />
            {isPinned ? "Unpin from Top" : "Pin to Top"}
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}
