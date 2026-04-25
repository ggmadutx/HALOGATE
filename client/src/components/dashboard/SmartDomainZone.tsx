import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, ArrowRight, Zap, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { EnhancedFeatureTile, type FeatureStats } from "@/components/public/EnhancedFeatureTile";
import type { Feature, FeatureDomain, FeatureCluster } from "@/lib/featureRegistry";
import { clusterMeta, getFeaturesByDomain } from "@/lib/featureRegistry";

export type ActivityLevel = "high" | "medium" | "low";

interface SmartDomainZoneProps {
  domain: FeatureDomain;
  icon: any;
  expanded: boolean;
  onToggleExpand: () => void;
  colors: { bg: string; border: string; text: string; gradient: string };
  activityLevel?: ActivityLevel;
  newFeaturesCount?: number;
  recommendations?: string[];
  favorites?: string[];
  onToggleFavorite: (featureId: string) => void;
  onTogglePin?: (featureId: string) => void;
  pinnedFeatures?: string[];
  featureStats?: Record<string, FeatureStats>;
  compactCard?: boolean;
}

const activityBadges: Record<ActivityLevel, { label: string; className: string }> = {
  high: {
    label: "High Activity",
    className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  medium: {
    label: "Medium Activity",
    className: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  low: { label: "Low Activity", className: "bg-slate-500/10 text-slate-500 border-slate-500/20" },
};

// Calculate star rating for a cluster based on usage
function getClusterRating(
  featureCount: number,
  favorites: string[],
  clusterFeatures: Feature[],
): number {
  const favoritesInCluster = clusterFeatures.filter((f) => favorites.includes(f.id)).length;
  const favoriteRatio = favoritesInCluster / clusterFeatures.length;

  // Star rating: 5 stars if >50% favorited, 4 stars if >30%, etc.
  if (favoriteRatio > 0.5) return 5;
  if (favoriteRatio > 0.3) return 4;
  if (favoriteRatio > 0.15) return 3;
  if (favoriteRatio > 0) return 2;
  return 1;
}

function ClusterHubSection({
  cluster,
  features,
  colors,
  favorites,
  pinnedFeatures,
  featureStats,
  onToggleFavorite,
  onTogglePin,
}: {
  cluster: string;
  features: Feature[];
  colors: { bg: string; border: string; text: string };
  favorites: string[];
  pinnedFeatures: string[];
  featureStats?: Record<string, FeatureStats>;
  onToggleFavorite: (featureId: string) => void;
  onTogglePin?: (featureId: string) => void;
}) {
  const [, setLocation] = useLocation();
  const clusterInfo = clusterMeta[cluster as FeatureCluster];
  const newCount = features.filter((f) => f.new).length;
  const rating = getClusterRating(features.length, favorites, features);

  // If only 1 feature, show it directly
  if (features.length === 1) {
    const feature = features[0];
    return (
      <EnhancedFeatureTile
        feature={feature}
        stats={featureStats?.[feature.id]}
        isFavorite={favorites.includes(feature.id)}
        isPinned={pinnedFeatures.includes(feature.id)}
        onToggleFavorite={() => onToggleFavorite(feature.id)}
        onTogglePin={onTogglePin ? () => onTogglePin(feature.id) : undefined}
        colors={colors}
      />
    );
  }

  // Multiple features - show cluster with sub-features
  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-muted-foreground px-1 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span>{clusterInfo.title}</span>
          {newCount > 0 && (
            <Badge variant="secondary" className="text-[8px] px-1 py-0">
              {newCount} NEW
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-2.5 w-2.5",
                i < rating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30",
              )}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
        {features.map((feature) => (
          <EnhancedFeatureTile
            key={feature.id}
            feature={feature}
            stats={featureStats?.[feature.id]}
            isFavorite={favorites.includes(feature.id)}
            isPinned={pinnedFeatures.includes(feature.id)}
            onToggleFavorite={() => onToggleFavorite(feature.id)}
            onTogglePin={onTogglePin ? () => onTogglePin(feature.id) : undefined}
            colors={colors}
            compact
          />
        ))}
      </div>
    </div>
  );
}

export function SmartDomainZone({
  domain,
  icon: Icon,
  expanded,
  onToggleExpand,
  colors,
  activityLevel = "medium",
  newFeaturesCount = 0,
  recommendations = [],
  favorites = [],
  onToggleFavorite,
  onTogglePin,
  pinnedFeatures = [],
  featureStats = {},
  compactCard = false,
}: SmartDomainZoneProps) {
  const [, setLocation] = useLocation();
  const features = getFeaturesByDomain(domain);

  const clusterSet = new Set(features.map((f) => f.cluster));
  const clusters = Array.from(clusterSet);

  const meta = {
    blockchain_web3: {
      title: "Blockchain & Web3",
      shortTitle: "Blockchain",
    },
    program_core: {
      title: "Program Core",
      shortTitle: "Core",
    },
    automation_intelligence: {
      title: "Automation & Intelligence",
      shortTitle: "AI & Automation",
    },
    governance_evidence: {
      title: "Governance & Evidence",
      shortTitle: "Governance",
    },
    system_services: {
      title: "System Services",
      shortTitle: "System",
    },
  }[domain];

  const activityBadge = activityBadges[activityLevel];
  const favCount = features.filter((f) => favorites.includes(f.id)).length;
  const topFeatures = features.slice(0, 6);

  if (compactCard) {
    return (
      <Card
        className={cn(
          "relative overflow-hidden cursor-pointer transition-all hover:shadow-md group",
          colors.border,
          "hover:border-primary/30",
        )}
        onClick={onToggleExpand}
        data-testid={`card-domain-${domain}`}
      >
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-30 group-hover:opacity-50 transition-opacity",
            colors.gradient,
          )}
        />
        <CardContent className="relative p-5">
          <div className="flex items-start gap-3 mb-4">
            <div className={cn("p-2.5 rounded-lg shrink-0", colors.bg, colors.border, "border")}>
              <Icon className={cn("h-5 w-5", colors.text)} />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base mb-0.5">{meta.title}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {clusters.length} hubs · {features.length} features
              </p>
            </div>
            {activityLevel && (
              <Badge
                variant="outline"
                className={cn("text-[10px] px-1.5 py-0 shrink-0", activityBadge.className)}
              >
                {activityBadge.label}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 bg-muted/50 rounded-full h-1.5 overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  colors.text.replace("text-", "bg-"),
                )}
                style={{
                  width: `${Math.min(100, (favCount / Math.max(features.length, 1)) * 100 + 20)}%`,
                }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground shrink-0">
              {favCount}/{features.length} starred
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {topFeatures.map((f) => (
              <span
                key={f.id}
                className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded bg-muted/60 text-muted-foreground truncate max-w-[120px]"
              >
                {f.label}
              </span>
            ))}
            {features.length > 6 && (
              <span className="text-[10px] px-1.5 py-0.5 text-muted-foreground">
                +{features.length - 6} more
              </span>
            )}
          </div>

          {newFeaturesCount > 0 && (
            <div className="mt-3 flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <Zap className="h-3 w-3" />
              <span>{newFeaturesCount} new features</span>
            </div>
          )}

          <div className="mt-3 text-[10px] text-muted-foreground flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            Click to expand
            <ArrowRight className="h-3 w-3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("relative overflow-hidden", colors.border)}>
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50", colors.gradient)} />

      <CardHeader className="relative pb-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onToggleExpand}
            className="flex items-center gap-3 group flex-1 text-left hover:opacity-80 transition-opacity"
          >
            <div className={cn("p-2.5 rounded-lg", colors.bg, colors.border, "border")}>
              <Icon className={cn("h-5 w-5", colors.text)} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{meta.title}</CardTitle>
                {expanded ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {clusters.length} hubs, {features.length} features
              </p>
            </div>
          </button>

          <div className="flex flex-wrap gap-1 justify-end">
            {newFeaturesCount > 0 && (
              <Badge variant="secondary" className="text-xs shrink-0">
                <Zap className="h-2.5 w-2.5 mr-0.5" />
                {newFeaturesCount} New
              </Badge>
            )}
            {activityLevel && (
              <Badge
                variant="outline"
                className={cn("text-[10px] px-1.5 py-0", activityBadge.className)}
              >
                {activityBadge.label}
              </Badge>
            )}
          </div>
        </div>

        {!expanded && recommendations.length > 0 && (
          <div className="text-xs text-muted-foreground mt-2">{recommendations[0]}</div>
        )}
      </CardHeader>

      {expanded && (
        <CardContent className="relative pt-0 space-y-4">
          {recommendations.length > 0 && (
            <div className="space-y-1">
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="text-xs text-muted-foreground flex items-start gap-2 p-2 rounded-md bg-muted/30"
                >
                  <span className="text-primary">·</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-4">
            {clusters.map((cluster) => {
              const clusterFeatures = features.filter((f) => f.cluster === cluster);
              return (
                <ClusterHubSection
                  key={cluster}
                  cluster={cluster}
                  features={clusterFeatures}
                  colors={colors}
                  favorites={favorites}
                  pinnedFeatures={pinnedFeatures}
                  featureStats={featureStats}
                  onToggleFavorite={onToggleFavorite}
                  onTogglePin={onTogglePin}
                />
              );
            })}
          </div>

          {features.length > 12 && (
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={() => setLocation(features[0]?.url || "/")}
            >
              View All {features.length} Features
              <ArrowRight className="h-3 w-3" />
            </Button>
          )}
        </CardContent>
      )}
    </Card>
  );
}
