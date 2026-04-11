import { ShieldX, ArrowRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function GriotMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2C5.8 2 4 3.8 4 6c0 1.4.7 2.6 1.8 3.4L5 14h6l-.8-4.6C11.3 8.6 12 7.4 12 6c0-2.2-1.8-4-4-4z"
        fill="currentColor"
        className="text-amber-400"
        opacity="0.9"
      />
      <path
        d="M6.5 14h3l-.3-1.5h-2.4L6.5 14z"
        fill="currentColor"
        className="text-amber-300"
        opacity="0.6"
      />
    </svg>
  );
}

function StatusOrb() {
  return <span className="inline-block h-2 w-2 rounded-full bg-red-500 shadow-sm shadow-red-500/40" aria-hidden="true" />;
}

interface IntegrityGapBannerProps {
  disabledModulesCount: number;
}

export function IntegrityGapBanner({ disabledModulesCount }: IntegrityGapBannerProps) {
  if (disabledModulesCount === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-destructive/40 bg-destructive/5 text-destructive" data-testid="banner-integrity-gap">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <GriotMark />
          <StatusOrb />
          <ShieldX className="h-4 w-4 shrink-0" />
        </div>
        <p className="text-sm font-medium truncate">
          <span className="font-bold">Integrity gap detected</span>
          {" "}— {disabledModulesCount} Power Module{disabledModulesCount > 1 ? "s" : ""} deactivated. Cryptographic heartbeats have ceased.
        </p>
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="destructive" size="sm" className="h-7 text-xs shrink-0 gap-1" data-testid="button-view-reasoning-trace" asChild>
            <Link href="/features">
              <Eye className="h-3 w-3" />
              View Reasoning Trace
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[220px]">
          <p className="text-xs">Read-only view — shows Griot's analysis of why these modules need attention. No changes applied.</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
