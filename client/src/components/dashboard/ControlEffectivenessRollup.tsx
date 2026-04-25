import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings2 } from "lucide-react";

interface CategoryEffectiveness {
  name: string;
  effective: number;
  partiallyEffective: number;
  ineffective: number;
  total: number;
}

interface ControlEffectivenessData {
  totalControls: number;
  overallEffectiveness: number;
  categories: CategoryEffectiveness[];
}

function StackedBar({ category }: { category: CategoryEffectiveness }) {
  const effectivePct = (category.effective / category.total) * 100;
  const partialPct = (category.partiallyEffective / category.total) * 100;
  const ineffectivePct = (category.ineffective / category.total) * 100;

  return (
    <div
      className="space-y-1.5"
      data-testid={`effectiveness-category-${category.name.toLowerCase()}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{category.name}</span>
        <span className="text-xs text-muted-foreground">{category.total} controls</span>
      </div>
      <div className="flex h-3 w-full rounded-full overflow-hidden bg-muted">
        {effectivePct > 0 && (
          <div
            className="bg-emerald-500 transition-all duration-500"
            style={{ width: `${effectivePct}%` }}
            title={`Effective: ${category.effective}`}
          />
        )}
        {partialPct > 0 && (
          <div
            className="bg-amber-500 transition-all duration-500"
            style={{ width: `${partialPct}%` }}
            title={`Partially Effective: ${category.partiallyEffective}`}
          />
        )}
        {ineffectivePct > 0 && (
          <div
            className="bg-red-500 transition-all duration-500"
            style={{ width: `${ineffectivePct}%` }}
            title={`Ineffective: ${category.ineffective}`}
          />
        )}
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          {category.effective}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
          {category.partiallyEffective}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
          {category.ineffective}
        </span>
      </div>
    </div>
  );
}

export function ControlEffectivenessRollup() {
  const { data, isLoading } = useQuery<ControlEffectivenessData>({
    queryKey: ["/api/compliance-posture/control-effectiveness"],
  });

  if (isLoading) {
    return (
      <Card data-testid="widget-control-effectiveness-loading">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-primary" />
            Control Effectiveness
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card data-testid="widget-control-effectiveness">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-primary" />
            Control Effectiveness
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {data.totalControls} Controls
            </Badge>
            <Badge
              variant="outline"
              className={`text-xs ${
                data.overallEffectiveness >= 70
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : data.overallEffectiveness >= 50
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "bg-red-500/10 text-red-600 dark:text-red-400"
              }`}
            >
              {data.overallEffectiveness}% Effective
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent data-testid="chart-control-effectiveness">
        <div className="space-y-4">
          {data.categories.map((cat) => (
            <StackedBar key={cat.name} category={cat} />
          ))}
        </div>

        <div className="flex items-center justify-center gap-4 mt-4 pt-3 border-t text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Effective
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            Partial
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
            Ineffective
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
