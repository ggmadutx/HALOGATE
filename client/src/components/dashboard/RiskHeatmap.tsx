import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, X, Info, ArrowRight } from "lucide-react";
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

function getOrbColor(likelihood: number, impact: number): string {
  const riskLevel = likelihood * impact;
  if (riskLevel >= 16) return "from-red-500/80 to-red-600/90 shadow-red-500/40";
  if (riskLevel >= 9) return "from-amber-400/80 to-amber-500/90 shadow-amber-500/30";
  if (riskLevel >= 4) return "from-yellow-400/70 to-yellow-500/80 shadow-yellow-500/20";
  return "from-emerald-400/60 to-emerald-500/70 shadow-emerald-500/20";
}

export function RiskHeatmap() {
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  const { data, isLoading } = useQuery<RiskHeatmapData>({
    queryKey: ["/api/compliance-posture/risk-heatmap"],
  });

  if (isLoading) {
    return (
      <Card className="glass-spatial border-white/20 elevate-3d-1">
        <CardHeader className="pb-3 border-b border-white/10">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-primary" />
            Risk Orbs
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <Skeleton className="h-64 w-full rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card
      className="glass-spatial border-white/20 elevate-3d-1 overflow-hidden"
      data-testid="widget-risk-heatmap"
    >
      <CardHeader className="pb-3 border-b border-white/10">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-primary" />
            Spatial Risk Plane
          </CardTitle>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge
              variant="outline"
              className="text-[10px] font-bold bg-white/5 border-white/10 tracking-tight"
            >
              {data.totalRisks} VECTORS
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 relative bg-gradient-to-b from-transparent to-white/5">
        {/* Background Grid Pattern */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative h-64 w-full flex items-center justify-center">
          {/* Axis Labels */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 -rotate-90 text-[9px] font-bold tracking-widest text-muted-foreground/60 uppercase">
            Likelihood
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] font-bold tracking-widest text-muted-foreground/60 uppercase">
            Impact
          </div>

          {/* Orbs Plane */}
          <div className="w-full h-full max-w-sm max-h-[220px] relative">
            {data.cells
              .filter((c) => c.count > 0)
              .map((cell) => {
                const isSelected =
                  selectedCell?.likelihood === cell.likelihood &&
                  selectedCell?.impact === cell.impact;
                const riskLevel = cell.likelihood * cell.impact;

                // Position mapping (1-5 range to % position)
                const left = ((cell.impact - 0.5) / 5) * 100;
                const bottom = ((cell.likelihood - 0.5) / 5) * 100;

                const size = 32 + cell.count * 4; // Slightly larger for better touch target (SC 2.5.8)
                const elevationClass =
                  riskLevel >= 16
                    ? "elevate-3d-3"
                    : riskLevel >= 9
                      ? "elevate-3d-2"
                      : "elevate-3d-1";

                const isHighRisk = riskLevel >= 16;
                const isMediumRisk = riskLevel >= 9;

                return (
                  <button
                    key={`${cell.likelihood}-${cell.impact}`}
                    className={cn(
                      "absolute flex items-center justify-center transition-all duration-500 elastic-hover z-10",
                      isHighRisk ? "animate-pulse" : "",
                      isSelected
                        ? "ring-4 ring-white scale-125 z-20"
                        : "hover:z-30 hover:scale-110",
                    )}
                    style={{
                      left: `${left}%`,
                      bottom: `${bottom}%`,
                      width: `${size}px`,
                      height: `${size}px`,
                      transform: "translate(-50%, 50%)",
                    }}
                    onClick={() => setSelectedCell(isSelected ? null : cell)}
                    aria-label={`${isHighRisk ? "Critical" : isMediumRisk ? "High" : "Stable"} Risk: ${cell.count} vectors (Likelihood ${cell.likelihood}, Impact ${cell.impact})`}
                    data-testid={`risk-orb-${cell.likelihood}-${cell.impact}`}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className={cn(
                        "w-full h-full drop-shadow-xl transition-colors duration-500",
                        isHighRisk
                          ? "fill-red-500/90"
                          : isMediumRisk
                            ? "fill-amber-500/90"
                            : "fill-emerald-500/90",
                      )}
                    >
                      <defs>
                        <pattern
                          id="pattern-stripes"
                          patternUnits="userSpaceOnUse"
                          width="10"
                          height="10"
                          patternTransform="rotate(45)"
                        >
                          <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="10"
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="4"
                          />
                        </pattern>
                        <pattern
                          id="pattern-dots"
                          patternUnits="userSpaceOnUse"
                          width="8"
                          height="8"
                        >
                          <circle cx="2" cy="2" r="1.5" fill="rgba(255,255,255,0.2)" />
                        </pattern>
                      </defs>
                      {isHighRisk ? (
                        <>
                          <path d="M50 5 L95 90 L5 90 Z" />
                          <path d="M50 5 L95 90 L5 90 Z" fill="url(#pattern-stripes)" />
                        </>
                      ) : isMediumRisk ? (
                        <>
                          <path d="M50 5 L95 50 L50 95 L5 50 Z" />
                          <path d="M50 5 L95 50 L50 95 L5 50 Z" fill="url(#pattern-dots)" />
                        </>
                      ) : (
                        <circle cx="50" cy="50" r="45" />
                      )}
                    </svg>

                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black text-white drop-shadow-md pb-1">
                      {cell.count}
                    </span>

                    <div
                      className={cn(
                        "absolute inset-0 blur-[12px] opacity-40 -z-10",
                        isHighRisk
                          ? "bg-red-500 animate-pulse"
                          : isMediumRisk
                            ? "bg-amber-500"
                            : "bg-emerald-500",
                      )}
                    />
                  </button>
                );
              })}
          </div>
        </div>

        <div
          className={cn(
            "mt-4 transition-all duration-300 overflow-hidden",
            selectedCell ? "max-h-60 opacity-100" : "max-h-0 opacity-0",
          )}
        >
          {selectedCell && (
            <div className="p-4 rounded-xl glass-spatial border-white/20 space-y-3 elevate-3d-1">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-3 w-3 rounded-full",
                      getOrbColor(selectedCell.likelihood, selectedCell.impact)
                        .split(" ")[0]
                        .replace("from-", "bg-"),
                    )}
                  />
                  <span className="text-xs font-bold uppercase tracking-tight">
                    Vector Analysis: L{selectedCell.likelihood} / I{selectedCell.impact}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedCell(null)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid gap-2">
                {selectedCell.risks.map((risk) => (
                  <div
                    key={risk.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors group"
                  >
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <Info className="w-3 h-3 text-primary shrink-0 mt-0.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-[11px] font-bold text-foreground truncate">
                          {risk.title}
                        </span>
                        <span className="text-[9px] font-medium text-muted-foreground/70 uppercase tracking-widest">
                          {risk.category}
                        </span>
                      </div>
                    </div>

                    <button
                      className="ml-2 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 hover:bg-primary/20 text-primary transition-all active:scale-95 border border-primary/20"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.dispatchEvent(
                          new CustomEvent("halogate:trigger-drafting", {
                            detail: { riskId: risk.id, title: risk.title, category: risk.category },
                          }),
                        );
                      }}
                      aria-label={`Draft policy for ${risk.title}`}
                    >
                      <span className="text-[9px] font-black uppercase tracking-tighter">
                        Draft Policy
                      </span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
