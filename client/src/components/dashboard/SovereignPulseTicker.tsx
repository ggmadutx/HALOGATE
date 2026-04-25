import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";

interface PulseItem {
  id: string;
  text: string;
  category: "corridor" | "predictive" | "regulatory";
}

function GriotMark() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="inline-block"
    >
      <path
        fill="currentColor"
        className="text-amber-400"
        d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z"
      />
    </svg>
  );
}

export function SovereignPulseTicker() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { data: predictiveData } = useQuery<{ tasks: any[]; summary: Record<string, number> }>({
    queryKey: ["/api/predictive/insights"],
  });

  const { data: alerts } = useQuery<any[]>({
    queryKey: ["/api/regulatory-ingestion/active-alerts"],
  });

  const pulseItems = useMemo((): PulseItem[] => {
    const items: PulseItem[] = [];

    const corridors = BRIDGE_CORRIDORS;
    const redCorridors = corridors.filter((c) => {
      const critical = c.criticalGaps.filter((g) => g.severity === "critical").length;
      return critical >= 3;
    });
    const amberCorridors = corridors.filter((c) => {
      const critical = c.criticalGaps.filter((g) => g.severity === "critical").length;
      const high = c.criticalGaps.filter((g) => g.severity === "high").length;
      return (critical >= 1 || high >= 3) && critical < 3;
    });

    if (redCorridors.length > 0) {
      items.push({
        id: "corridor-red",
        text: `${redCorridors.length} corridor${redCorridors.length > 1 ? "s" : ""} require action — ${redCorridors[0].label.split("→")[0].trim()} has ${redCorridors[0].criticalGaps.filter((g) => g.severity === "critical").length} critical gaps`,
        category: "corridor",
      });
    }
    if (amberCorridors.length > 0) {
      items.push({
        id: "corridor-amber",
        text: `${amberCorridors.length} corridor${amberCorridors.length > 1 ? "s" : ""} drifting — monitoring ${amberCorridors
          .map((c) => c.label.split("→")[0].trim())
          .slice(0, 2)
          .join(", ")} for control alignment`,
        category: "corridor",
      });
    }

    const tasks = predictiveData?.tasks ?? [];
    const criticalTasks = tasks.filter((t: any) => t.priority === "critical");
    const highTasks = tasks.filter((t: any) => t.priority === "high");

    if (criticalTasks.length > 0) {
      items.push({
        id: "predictive-critical",
        text: `${criticalTasks.length} critical predictive alert${criticalTasks.length > 1 ? "s" : ""} — "${criticalTasks[0].title}"`,
        category: "predictive",
      });
    }
    if (highTasks.length > 0) {
      items.push({
        id: "predictive-high",
        text: `${highTasks.length} high-priority signal${highTasks.length > 1 ? "s" : ""} detected across compliance horizon`,
        category: "predictive",
      });
    }

    if (alerts && alerts.length > 0) {
      items.push({
        id: "regulatory-alert",
        text: `Regulatory drift detected: ${alerts[0].headline || "monitoring active regulatory changes"}`,
        category: "regulatory",
      });
    }

    const avgOverlap = Math.round(
      corridors.reduce((sum, c) => sum + c.overlapPercent, 0) / corridors.length,
    );

    if (items.length === 0) {
      items.push({
        id: "all-clear",
        text: `All corridors stable at ${avgOverlap}% average overlap — no active compliance drift detected`,
        category: "corridor",
      });
    } else {
      items.push({
        id: "mesh-health",
        text: `Cross-border mesh: ${corridors.length} corridors active, ${avgOverlap}% average regulatory overlap`,
        category: "corridor",
      });
    }

    return items;
  }, [predictiveData, alerts]);

  useEffect(() => {
    if (pulseItems.length <= 1) return;
    let timeoutId: ReturnType<typeof setTimeout>;
    const interval = setInterval(() => {
      setIsTransitioning(true);
      timeoutId = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % pulseItems.length);
        setIsTransitioning(false);
      }, 300);
    }, 6000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeoutId);
    };
  }, [pulseItems.length]);

  const currentItem = pulseItems[activeIndex % pulseItems.length];
  if (!currentItem) return null;

  const categoryColors: Record<string, string> = {
    corridor: "text-teal-500",
    predictive: "text-amber-500",
    regulatory: "text-purple-500",
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/40 border border-border/50 overflow-hidden"
      data-testid="sovereign-pulse-ticker"
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <GriotMark />
        <span className="text-[9px] font-mono text-amber-500/60 uppercase tracking-widest">
          Pulse
        </span>
      </div>
      <div className="h-3 w-px bg-border/60 shrink-0" />
      <div className="flex-1 min-w-0 overflow-hidden">
        <p
          className={cn(
            "text-[11px] text-muted-foreground truncate transition-all duration-300",
            isTransitioning ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0",
          )}
          data-testid="text-pulse-message"
        >
          <span
            className={cn(
              "font-semibold",
              categoryColors[currentItem.category] || "text-muted-foreground",
            )}
          >
            {currentItem.category === "corridor"
              ? "CORRIDOR"
              : currentItem.category === "predictive"
                ? "SIGNAL"
                : "REGULATORY"}
          </span>{" "}
          {currentItem.text}
        </p>
      </div>
      {pulseItems.length > 1 && (
        <div className="flex items-center gap-0.5 shrink-0">
          {pulseItems.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1 w-1 rounded-full transition-colors",
                i === activeIndex % pulseItems.length ? "bg-amber-400" : "bg-border",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
