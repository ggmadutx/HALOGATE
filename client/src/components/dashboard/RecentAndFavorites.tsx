import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Clock, Edit3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import type { Feature } from "@/lib/featureRegistry";

interface RecentAndFavoritesProps {
  favorites: Feature[];
  recent: Feature[];
  onToggleFavorite: (featureId: string) => void;
  onEditFavorites?: () => void;
}

type TabMode = "all" | "favorites" | "recent";

export function RecentAndFavorites({
  favorites,
  recent,
  onToggleFavorite,
  onEditFavorites,
}: RecentAndFavoritesProps) {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<TabMode>("all");

  const deduplicatedRecent = recent.filter((r) => !favorites.find((f) => f.id === r.id));

  const displayFeatures: Array<{ feature: Feature; type: "favorite" | "recent" }> = (() => {
    switch (tab) {
      case "favorites":
        return favorites.slice(0, 12).map((f) => ({ feature: f, type: "favorite" as const }));
      case "recent":
        return deduplicatedRecent.slice(0, 12).map((f) => ({ feature: f, type: "recent" as const }));
      default:
        return [
          ...favorites.map((f) => ({ feature: f, type: "favorite" as const })),
          ...deduplicatedRecent.map((f) => ({ feature: f, type: "recent" as const })),
        ].slice(0, 12);
    }
  })();

  if (favorites.length === 0 && recent.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-8 text-center">
          <Star className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-sm text-muted-foreground">
            Star your most-used features for quick access
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Use any feature and it will appear here, or star it for permanent access
          </p>
        </CardContent>
      </Card>
    );
  }

  const tabs: { value: TabMode; label: string; count: number }[] = [
    { value: "all", label: "All", count: favorites.length + deduplicatedRecent.length },
    { value: "favorites", label: "Favorites", count: favorites.length },
    { value: "recent", label: "Recent", count: deduplicatedRecent.length },
  ];

  return (
    <Card data-testid="card-recent-favorites">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-base">Quick Access</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            {tabs.map((t) => (
              <Button
                key={t.value}
                variant={tab === t.value ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs gap-1 px-2"
                onClick={() => setTab(t.value)}
                data-testid={`button-tab-${t.value}`}
              >
                {t.label}
                {t.count > 0 && (
                  <Badge variant="outline" className="text-[10px] px-1 py-0 ml-0.5 h-4">
                    {t.count}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {displayFeatures.map(({ feature, type }) => {
            const Icon = feature.icon;

            return (
              <Button
                key={feature.id}
                variant="outline"
                className={cn(
                  "h-auto p-3 flex flex-col items-center justify-center gap-2 relative group",
                  type === "favorite" &&
                    "border-amber-500/20 bg-amber-500/5"
                )}
                onClick={() => setLocation(feature.url)}
                data-testid={`button-quick-${feature.id}`}
              >
                <div className="absolute top-1 right-1">
                  {type === "favorite" ? (
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                  ) : (
                    <Clock className="h-3 w-3 text-muted-foreground" />
                  )}
                </div>

                <div
                  className={cn(
                    "p-2 rounded-md border",
                    type === "favorite"
                      ? "bg-amber-500/10 border-amber-500/20"
                      : "bg-muted border-border"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      type === "favorite" ? "text-amber-500" : "text-muted-foreground"
                    )}
                  />
                </div>

                <span className="text-xs font-medium text-center line-clamp-2 leading-tight">
                  {feature.shortTitle}
                </span>

                {feature.new && (
                  <Badge
                    variant="secondary"
                    className="absolute top-1 left-1 text-[8px] px-1 py-0 h-4"
                  >
                    NEW
                  </Badge>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute bottom-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(feature.id);
                  }}
                  aria-label={
                    type === "favorite"
                      ? `Remove ${feature.shortTitle} from favorites`
                      : `Add ${feature.shortTitle} to favorites`
                  }
                  data-testid={`button-toggle-fav-${feature.id}`}
                >
                  <Star
                    className={cn(
                      "h-3 w-3",
                      type === "favorite"
                        ? "text-amber-500 fill-amber-500"
                        : "text-muted-foreground"
                    )}
                  />
                </Button>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
