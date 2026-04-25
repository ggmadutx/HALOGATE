import * as React from "react";
import { Eye, Move, Settings2, Check } from "lucide-react";
import { useAccessibility } from "@/hooks/useAccessibility";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function AccessibilitySettingsToggle() {
  const { reducedMotion, highContrast, toggleReducedMotion, toggleHighContrast } =
    useAccessibility();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 glass-spatial border-white/10 hover:border-primary/30 transition-all duration-300"
          aria-label="Accessibility Settings"
          data-testid="accessibility-toggle"
        >
          <Settings2 className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 glass-spatial border-white/20 elevate-3d-2">
        <DropdownMenuLabel className="text-xs font-bold tracking-widest uppercase opacity-70">
          Inclusion Controls
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            toggleReducedMotion();
          }}
          className="flex items-center justify-between cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <Move
              className={cn("h-4 w-4", reducedMotion ? "text-primary" : "text-muted-foreground")}
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium">Reduced Motion</span>
              <span className="text-[10px] text-muted-foreground leading-none">
                Limit animations & depth
              </span>
            </div>
          </div>
          {reducedMotion && <Check className="h-4 w-4 text-primary" />}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            toggleHighContrast();
          }}
          className="flex items-center justify-between cursor-pointer group mt-1"
        >
          <div className="flex items-center gap-2">
            <Eye
              className={cn("h-4 w-4", highContrast ? "text-primary" : "text-muted-foreground")}
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium">High Contrast</span>
              <span className="text-[10px] text-muted-foreground leading-none">
                Enhanced visibility
              </span>
            </div>
          </div>
          {highContrast && <Check className="h-4 w-4 text-primary" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-white/10" />
        <div className="px-2 py-1.5">
          <p className="text-[10px] text-muted-foreground italic leading-tight">
            WCAG 2.2 AA Compliant. Enhancements applied globally across the corridor.
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
