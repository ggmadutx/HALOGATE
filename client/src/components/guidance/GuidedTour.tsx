import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { X, ChevronLeft, ChevronRight, RotateCcw, HelpCircle } from "lucide-react";
import type { TourStep } from "@/hooks/use-tour";

interface GuidedTourProps {
  isActive: boolean;
  currentStep: number;
  currentStepData: TourStep | null;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onEnd: () => void;
}

interface TooltipPosition {
  top: number;
  left: number;
  arrowPosition: "top" | "bottom" | "left" | "right";
}

function calculateTooltipPosition(
  targetRect: DOMRect,
  position: TourStep["position"] = "bottom"
): TooltipPosition {
  const tooltipWidth = 320;
  const tooltipHeight = 180;
  const padding = 16;
  const arrowSize = 8;

  let top = 0;
  let left = 0;

  switch (position) {
    case "top":
      top = targetRect.top - tooltipHeight - arrowSize - padding;
      left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
      break;
    case "bottom":
      top = targetRect.bottom + arrowSize + padding;
      left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
      break;
    case "left":
      top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
      left = targetRect.left - tooltipWidth - arrowSize - padding;
      break;
    case "right":
      top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
      left = targetRect.right + arrowSize + padding;
      break;
  }

  // Keep tooltip within viewport
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  if (left < padding) left = padding;
  if (left + tooltipWidth > viewportWidth - padding) {
    left = viewportWidth - tooltipWidth - padding;
  }
  if (top < padding) top = padding;
  if (top + tooltipHeight > viewportHeight - padding) {
    top = viewportHeight - tooltipHeight - padding;
  }

  return {
    top,
    left,
    arrowPosition: position || "bottom",
  };
}

export function GuidedTour({
  isActive,
  currentStep,
  currentStepData,
  totalSteps,
  onNext,
  onPrev,
  onSkip,
  onEnd,
}: GuidedTourProps) {
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition | null>(null);

  const updatePosition = useCallback(() => {
    if (!currentStepData) return;

    const target = document.querySelector(currentStepData.targetSelector);
    if (target) {
      const rect = target.getBoundingClientRect();
      setTargetRect(rect);
      setTooltipPosition(calculateTooltipPosition(rect, currentStepData.position));
      
      // Scroll element into view if needed
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      setTargetRect(null);
      setTooltipPosition(null);
    }
  }, [currentStepData]);

  useEffect(() => {
    if (isActive && currentStepData) {
      // Initial position calculation with delay to allow DOM to settle
      const timer = setTimeout(updatePosition, 100);
      
      // Update on scroll/resize
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isActive, currentStepData, updatePosition]);

  // Early exit if tour is not active
  if (!isActive) return null;
  
  // Also exit if we don't have valid step data
  if (!currentStepData) return null;

  const padding = 8;

  return createPortal(
    <div className="fixed inset-0 z-[9999]" data-testid="guided-tour-overlay">
      {/* Overlay with spotlight cutout */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 9998 }}
      >
        <defs>
          <mask id="spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left - padding}
                y={targetRect.top - padding}
                width={targetRect.width + padding * 2}
                height={targetRect.height + padding * 2}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.7)"
          mask="url(#spotlight-mask)"
        />
      </svg>

      {/* Spotlight border glow */}
      {targetRect && (
        <div
          className="absolute rounded-lg ring-2 ring-primary ring-offset-2 ring-offset-transparent pointer-events-none"
          style={{
            top: targetRect.top - padding,
            left: targetRect.left - padding,
            width: targetRect.width + padding * 2,
            height: targetRect.height + padding * 2,
            zIndex: 9999,
            boxShadow: "0 0 0 4px rgba(100, 255, 218, 0.3)",
          }}
          data-testid="tour-spotlight"
        />
      )}

      {/* Tooltip - shown centered if target element not found */}
      {(tooltipPosition || !targetRect) && (
        <Card
          className="absolute w-80 shadow-2xl border-primary/30"
          style={{
            top: tooltipPosition?.top ?? "50%",
            left: tooltipPosition?.left ?? "50%",
            transform: tooltipPosition ? undefined : "translate(-50%, -50%)",
            zIndex: 10000,
          }}
          data-testid="tour-tooltip"
        >
          <CardContent className="p-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{currentStepData.title}</h3>
                  <span className="text-xs text-muted-foreground">
                    Step {currentStep + 1} of {totalSteps}
                  </span>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={onEnd}
                className="shrink-0"
                data-testid="tour-close-button"
               aria-label="Close">
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground mb-4">
              {currentStepData.description}
            </p>

            {/* Progress bar */}
            <div className="w-full bg-muted rounded-full h-1 mb-4">
              <div
                className="bg-primary h-1 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                data-testid="tour-progress-bar"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={onSkip}
                data-testid="tour-skip-button"
              >
                Skip Tour
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPrev}
                  disabled={currentStep === 0}
                  data-testid="tour-prev-button"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
                <Button
                  size="sm"
                  onClick={onNext}
                  data-testid="tour-next-button"
                >
                  {currentStep === totalSteps - 1 ? "Finish" : "Next"}
                  {currentStep < totalSteps - 1 && <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Click handler to prevent interactions outside - but not on tooltip buttons */}
      <div
        className="absolute inset-0"
        style={{ zIndex: 9997 }}
        onClick={(e) => {
          const clickedElement = e.target as HTMLElement;
          
          // Allow clicks on tooltip buttons (they handle their own events)
          if (clickedElement.closest('[data-testid^="tour-"]')) {
            return;
          }
          
          // Allow clicks on the target element
          const target = document.querySelector(currentStepData?.targetSelector || "");
          if (target && target.contains(clickedElement)) {
            return;
          }
          
          e.stopPropagation();
          e.preventDefault();
        }}
      />
    </div>,
    document.body
  );
}

// Restart Tour button component
interface RestartTourButtonProps {
  isCompleted: boolean;
  onRestart: () => void;
  className?: string;
}

export function RestartTourButton({ isCompleted, onRestart, className }: RestartTourButtonProps) {
  if (!isCompleted) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRestart}
          className={cn("h-8 w-8 text-muted-foreground hover:text-foreground", className)}
          data-testid="tour-restart-button"
          aria-label="Restart product tour"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Restart product tour</TooltipContent>
    </Tooltip>
  );
}
