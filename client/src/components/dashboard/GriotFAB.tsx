import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";
import { useBridge } from "@/hooks/useBridge";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

interface NeuralBriefing {
  id: number;
  isRead: boolean;
}

function GriotMark({ className }: { className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        fill="currentColor"
        d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z"
      />
    </svg>
  );
}

export function GriotFAB() {
  const [open, setOpen] = useState(false);

  const { state, corridorLabel } = useBridge();
  const corridorId =
    state.isActive && state.sourceCountry && state.targetCountry
      ? `${state.sourceCountry.code.toLowerCase()}-${state.targetCountry.code.toLowerCase()}`
      : null;

  const { data: briefing } = useQuery<NeuralBriefing | null>({
    queryKey: ["/api/neural-briefings/latest", corridorId ?? "global"],
    queryFn: async () => {
      const url = corridorId
        ? `/api/neural-briefings/latest?corridorId=${encodeURIComponent(corridorId)}`
        : "/api/neural-briefings/latest";
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404 || res.status === 204) return null;
      if (!res.ok) throw new Error(`${res.status}`);
      return res.json();
    },
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const hasUnread = briefing && !briefing.isRead;

  return (
    <>
      <div
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50"
        data-testid="griot-fab-container"
      >
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                onClick={() => setOpen(true)}
                className={cn(
                  "relative h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl shadow-lg",
                  "bg-gradient-to-br from-amber-500 to-amber-600 dark:from-amber-600 dark:to-amber-700",
                  "text-white flex items-center justify-center",
                  "hover:shadow-xl hover:scale-105 active:scale-95",
                  "transition-shadow duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:ring-offset-2 focus:ring-offset-background",
                )}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.92 }}
                data-testid="button-griot-fab"
                aria-label="Open Griot"
              >
                <GriotMark className="text-white" />
                <AnimatePresence>
                  {hasUnread && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full bg-red-500 border-2 border-background flex items-center justify-center"
                    >
                      <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-white" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs font-medium">
              Ask Griot anything
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <GriotSideSheet
        open={open}
        onClose={() => setOpen(false)}
        corridorId={corridorId}
        corridorLabel={corridorLabel || undefined}
      />
    </>
  );
}
