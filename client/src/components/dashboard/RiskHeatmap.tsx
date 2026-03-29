import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface RiskItem {
  id: string;
  title: string;
  category: string;
}

interface HeatmapCell {
  likelihood: number;
  impact: number;
  count: number;
  risks: RiskItem[];
}

interface RiskHeatmapData {
  totalRisks: number;
  criticalRisks: number;
  highRisks: number;
  mediumRisks: number;
  lowRisks: number;
  cells: HeatmapCell[];
}

function getCellColor(likelihood: number, impact: number): string {
  const riskLevel = likelihood * impact;
  if (riskLevel >= 16) return "bg-red-500/80 dark:bg-red-600/70";
  if (riskLevel >= 9) return "bg-amber-500/70 dark:bg-amber-600/60";
  if (riskLevel >= 4) return "bg-yellow-400/60 dark:bg-yellow-500/50";
  return "bg-emerald-500/50 dark:bg-emerald-600/40";
}

function getCellHoverColor(likelihood: number, impact: number): string {
  const riskLevel = likelihood * impact;
  if (riskLevel >= 16) return "hover:bg-red-500/90 dark:hover:bg-red-600/80";
  if (riskLevel >= 9) return "hover:bg-amber-500/80 dark:hover:bg-amber-600/70";
  if (riskLevel >= 4) return "hover:bg-yellow-400/70 dark:hover:bg-yellow-500/60";
  return "hover:bg-emerald-500/60 dark:hover:bg-emerald-600/50";
}

const likelihoodLabels = ["Rare", "Unlikely", "Possible", "Likely", "Almost Certain"];
const impactLabels = ["Negligible", "Minor", "Moderate", "Major", "Severe"];

export function RiskHeatmap() {
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  const { data, isLoading } = useQuery<RiskHeatmapData>({
    queryKey: ["/api/compliance-posture/risk-heatmap"],
  });

  if (isLoading) {
    return (
      <Card data-testid="widget-risk-heatmap-loading">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-primary" />
            Risk Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const getCell = (likelihood: number, impact: number) =>
    data.cells.find((c) => c.likelihood === likelihood && c.impact === impact);

  return (
    <Card data-testid="widget-risk-heatmap">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-primary" />
            Risk Heatmap
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs bg-red-500/10 text-red-600 dark:text-red-400">
              {data.criticalRisks} Critical
            </Badge>
            <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400">
              {data.highRisks} High
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {data.totalRisks} Total
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent data-testid="chart-risk-heatmap">
        <div className="flex gap-2">
          <div className="flex flex-col items-center justify-center mr-1">
            <span className="text-xs text-muted-foreground writing-mode-vertical [writing-mode:vertical-lr] rotate-180 whitespace-nowrap">
              Likelihood
            </span>
          </div>
          <div className="flex-1">
            <div className="grid grid-cols-5 gap-1">
              {[5, 4, 3, 2, 1].map((likelihood) =>
                [1, 2, 3, 4, 5].map((impact) => {
                  const cell = getCell(likelihood, impact);
                  const count = cell?.count || 0;
                  const isSelected =
                    selectedCell?.likelihood === likelihood && selectedCell?.impact === impact;

                  return (
                    <button
                      key={`${likelihood}-${impact}`}
                      className={cn(
                        "aspect-square rounded-md flex items-center justify-center text-xs font-semibold transition-all cursor-pointer border",
                        getCellColor(likelihood, impact),
                        getCellHoverColor(likelihood, impact),
                        isSelected ? "ring-2 ring-foreground ring-offset-1 ring-offset-background" : "border-transparent",
                        count > 0 ? "text-foreground" : "text-muted-foreground/50"
                      )}
                      onClick={() => {
                        if (cell && cell.count > 0) {
                          setSelectedCell(isSelected ? null : cell);
                        }
                      }}
                      data-testid={`heatmap-cell-${likelihood}-${impact}`}
                    >
                      {count > 0 ? count : ""}
                    </button>
                  );
                })
              )}
            </div>
            <div className="flex justify-between mt-1">
              {impactLabels.map((label) => (
                <span key={label} className="text-[10px] text-muted-foreground flex-1 text-center truncate">
                  {label}
                </span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-1">Impact</p>
          </div>
          <div className="flex flex-col justify-between py-0.5 ml-1">
            {[...likelihoodLabels].reverse().map((label) => (
              <span key={label} className="text-[10px] text-muted-foreground truncate max-w-[60px] text-right">
                {label}
              </span>
            ))}
          </div>
        </div>

        {selectedCell && selectedCell.risks.length > 0 && (
          <div className="mt-3 p-3 rounded-lg border bg-muted/30 space-y-2" data-testid="heatmap-details">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium">
                L{selectedCell.likelihood} / I{selectedCell.impact} - {selectedCell.count} Risk{selectedCell.count > 1 ? "s" : ""}
              </span>
              <button
                onClick={() => setSelectedCell(null)}
                className="p-0.5 rounded hover:bg-muted"
                data-testid="button-close-heatmap-details"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            {selectedCell.risks.map((risk) => (
              <div key={risk.id} className="flex items-center gap-2 text-xs">
                <Badge variant="outline" className="text-[10px] shrink-0">{risk.category}</Badge>
                <span className="truncate">{risk.title}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
