import { useState } from "react";
import { cn } from "@/lib/utils";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";
import { Globe } from "lucide-react";

const REGION_FLAGS: Record<string, string> = {
  Africa: "🌍",
  EU: "🇪🇺",
  US: "🇺🇸",
  International: "🌐",
};

interface CorridorFilterProps {
  /** Called when the selected corridor changes. null = "All" */
  onChange?: (corridorId: string | null) => void;
  className?: string;
}

/**
 * Horizontal corridor relevance filter for hub pages.
 * Shows "All" + each active corridor as a pill. Selecting a corridor
 * sets the operating context — downstream content should use onChange
 * to filter accordingly.
 */
export function CorridorFilter({ onChange, className }: CorridorFilterProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (id: string | null) => {
    setSelected(id);
    onChange?.(id);
  };

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto py-2 px-4 lg:px-6 border-b border-border bg-muted/20",
        className,
      )}
      style={{ scrollbarWidth: "none" }}
      data-testid="corridor-filter"
    >
      <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0 mr-0.5" />
      <span className="text-[10px] font-medium text-muted-foreground/70 mr-1 shrink-0 uppercase tracking-widest">
        Corridor
      </span>

      <button
        onClick={() => handleSelect(null)}
        className={cn(
          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors shrink-0",
          selected === null
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-transparent text-muted-foreground border-border hover:text-foreground hover:border-muted-foreground/40",
        )}
        data-testid="corridor-filter-all"
      >
        All
      </button>

      {BRIDGE_CORRIDORS.slice(0, 6).map((corridor) => {
        const isActive = selected === corridor.id;
        const shortSource = corridor.label.split("→")[0].trim().split(" ")[0];
        const shortTarget =
          corridor.label.split("→")[1]?.trim().split(/[\s(]/)[0] ?? corridor.targetRegion;
        return (
          <button
            key={corridor.id}
            onClick={() => handleSelect(corridor.id)}
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors shrink-0",
              isActive
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-transparent text-muted-foreground border-border hover:text-foreground hover:border-muted-foreground/40",
            )}
            data-testid={`corridor-filter-${corridor.id}`}
          >
            <span className="text-xs leading-none">{REGION_FLAGS[corridor.sourceRegion]}</span>
            <span>
              {shortSource} → {shortTarget}
            </span>
          </button>
        );
      })}
    </div>
  );
}
