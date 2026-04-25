import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFocusMode } from "@/hooks/useFocusMode";
import { cn } from "@/lib/utils";

export function FocusModeToggle() {
  const { focusMode, toggleFocusMode } = useFocusMode();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleFocusMode}
          data-testid="button-focus-mode-toggle"
          className={cn(
            "h-8 w-8 transition-all duration-300",
            focusMode && "text-amber-600 dark:text-amber-400",
          )}
        >
          {focusMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {focusMode ? "Exit Focus Mode" : "Focus Mode: Reduce distractions"}
      </TooltipContent>
    </Tooltip>
  );
}

export function FocusModeBanner() {
  const { focusMode, toggleFocusMode } = useFocusMode();

  if (!focusMode) return null;

  return (
    <div
      className="flex items-center justify-center gap-3 px-4 py-1.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-300 text-xs font-medium"
      data-testid="banner-focus-mode"
    >
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 focus-breathe-indicator" />
        <span>Focus Mode Active</span>
        <span className="text-amber-600/60 dark:text-amber-400/60">
          Low-stimulus palette, essential controls only
        </span>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleFocusMode}
        className="h-5 px-2 text-[10px] text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100"
        data-testid="button-exit-focus-mode"
      >
        Exit
      </Button>
    </div>
  );
}
