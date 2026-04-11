import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

interface NeuralBriefing {
  id: number;
  isRead: boolean;
}

function GriotMark({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 2C5.8 2 4 3.8 4 6c0 1.4.7 2.6 1.8 3.4L5 14h6l-.8-4.6C11.3 8.6 12 7.4 12 6c0-2.2-1.8-4-4-4z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M6.5 14h3l-.3-1.5h-2.4L6.5 14z"
        fill="currentColor"
        opacity="0.6"
      />
    </svg>
  );
}

export function GriotFAB() {
  const [open, setOpen] = useState(false);

  const { data: briefing } = useQuery<NeuralBriefing | null>({
    queryKey: ["/api/neural-briefings/latest"],
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const hasUnread = briefing && !briefing.isRead;

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50" data-testid="griot-fab-container">
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                onClick={() => setOpen(true)}
                className={cn(
                  "relative h-14 w-14 rounded-2xl shadow-lg",
                  "bg-gradient-to-br from-amber-500 to-amber-600 dark:from-amber-600 dark:to-amber-700",
                  "text-white flex items-center justify-center",
                  "hover:shadow-xl hover:scale-105 active:scale-95",
                  "transition-shadow duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:ring-offset-2 focus:ring-offset-background"
                )}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.92 }}
                data-testid="button-griot-fab"
                aria-label="Open Griot AI Assistant"
              >
                <GriotMark className="text-white" />
                <AnimatePresence>
                  {hasUnread && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 border-2 border-background flex items-center justify-center"
                    >
                      <span className="h-2 w-2 rounded-full bg-white" />
                    </motion.span>
                  )}
                </AnimatePresence>
                <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 hover:opacity-100 transition-opacity" />
              </motion.button>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs font-medium">
              Ask Griot anything
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <GriotSideSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
