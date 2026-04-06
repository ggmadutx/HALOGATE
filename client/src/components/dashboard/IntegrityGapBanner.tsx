import { AlertTriangle, ShieldX, ArrowRight } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface IntegrityGapBannerProps {
  disabledModulesCount: number;
}

export function IntegrityGapBanner({ disabledModulesCount }: IntegrityGapBannerProps) {
  if (disabledModulesCount === 0) return null;

  return (
    <Alert variant="destructive" className="border-destructive/50 bg-destructive/5 mb-6 animate-pulse border-2 shadow-lg">
      <ShieldX className="h-5 w-5" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
        <div>
          <AlertTitle className="text-lg font-bold flex items-center gap-2">
            INTEGRITY GAP DETECTED
          </AlertTitle>
          <AlertDescription className="text-sm opacity-90 max-w-2xl">
            You have <span className="font-bold underline">{disabledModulesCount} Power Module(s)</span> currently deactivated. 
            Your 'System of Record' is in a degraded state and cryptographic heartbeats for these controls have ceased. 
            Liability for associated risks is currently assigned to the Organization.
          </AlertDescription>
        </div>
        <Link href="/admin/kill-switch">
          <Button variant="destructive" className="whitespace-nowrap font-bold shadow-md hover:scale-105 transition-transform">
            Remediate Record
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </Alert>
  );
}
