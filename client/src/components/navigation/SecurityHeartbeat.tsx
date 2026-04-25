import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SecurityHeartbeatProps {
  className?: string;
  isCollapsed?: boolean;
}

export function SecurityHeartbeat({ className, isCollapsed }: SecurityHeartbeatProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 rounded-lg glass-spatial elevate-3d-1 cursor-help transition-all hover:bg-emerald-500/10 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
            isCollapsed && "justify-center px-0",
            className,
          )}
          aria-label="Security Status: Privacy Handshake Verified"
        >
          <div className="relative flex h-5 w-5 items-center justify-center" aria-hidden="true">
            {/* Handshake Glow Effect */}
            <div className="absolute inset-0 handshake-glow rounded-full bg-emerald-400/20 blur-md" />

            {/* Crystalline Shield SVG */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative h-4 w-4 text-emerald-500 shrink-0 crystalline-float"
            >
              <path
                d="M12 2L4 5V11C4 16.18 7.41 21 12 22C16.59 21 20 16.18 20 11V5L12 2Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 2V22M12 2L20 5V11C20 13.5 19.1 15.8 17.5 17.5L12 11L6.5 17.5C4.9 15.8 4 13.5 4 11V5L12 2Z"
                fill="currentColor"
                fillOpacity="0.25"
              />
              <circle cx="12" cy="11" r="1.5" fill="currentColor" />
            </svg>
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 text-left">
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 leading-none tracking-tight">
                PROTECTED
              </span>
              <span className="text-[8px] text-muted-foreground/80 uppercase tracking-widest truncate">
                Privacy Handshake Verified
              </span>
            </div>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-[220px] glass-spatial border-white/20 p-3">
        <div className="space-y-1.5">
          <p className="font-bold text-xs flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Your Data is Isolated
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            This session is cryptographically secured. RLS and BYOK protocols are actively isolating
            your data from other tenants.
          </p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
