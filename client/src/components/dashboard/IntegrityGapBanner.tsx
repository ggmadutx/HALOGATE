import { ShieldX, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface IntegrityGapBannerProps {
  disabledModulesCount: number;
}

export function IntegrityGapBanner({ disabledModulesCount }: IntegrityGapBannerProps) {
  if (disabledModulesCount === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-destructive/40 bg-destructive/5 text-destructive" data-testid="banner-integrity-gap">
      <div className="flex items-center gap-2.5 min-w-0">
        <ShieldX className="h-4 w-4 shrink-0" />
        <p className="text-sm font-medium truncate">
          <span className="font-bold">Integrity gap detected</span>
          {" "}— {disabledModulesCount} Power Module{disabledModulesCount > 1 ? "s" : ""} deactivated. Cryptographic heartbeats have ceased.
        </p>
      </div>
      <Link href="/features">
        <Button variant="destructive" size="sm" className="h-7 text-xs shrink-0 gap-1" data-testid="button-remediate-record">
          Remediate
          <ArrowRight className="h-3 w-3" />
        </Button>
      </Link>
    </div>
  );
}
