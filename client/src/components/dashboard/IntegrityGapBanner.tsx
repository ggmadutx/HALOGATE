import { ShieldX, ArrowRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function GriotMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        className="text-amber-400"
        d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z"
      />
    </svg>
  );
}

function StatusOrb() {
  return (
    <span
      className="inline-block h-2 w-2 rounded-full bg-red-500 shadow-sm shadow-red-500/40"
      aria-hidden="true"
    />
  );
}

interface IntegrityGapBannerProps {
  disabledModulesCount: number;
}

export function IntegrityGapBanner({ disabledModulesCount }: IntegrityGapBannerProps) {
  if (disabledModulesCount === 0) return null;

  return (
    <div
      className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-destructive/40 bg-destructive/5 text-destructive"
      data-testid="banner-integrity-gap"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <GriotMark />
          <StatusOrb />
          <ShieldX className="h-4 w-4 shrink-0" />
        </div>
        <p className="text-sm font-medium truncate">
          <span className="font-bold">Integrity gap detected</span> — {disabledModulesCount} Power
          Module{disabledModulesCount > 1 ? "s" : ""} deactivated. Cryptographic heartbeats have
          ceased.
        </p>
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="destructive"
            size="sm"
            className="h-7 text-xs shrink-0 gap-1"
            data-testid="button-view-reasoning-trace"
            asChild
          >
            <Link href="/features">
              <Eye className="h-3 w-3" />
              View Reasoning Trace
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[220px]">
          <p className="text-xs">
            Read-only view — shows Griot's analysis of why these modules need attention. No changes
            applied.
          </p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
