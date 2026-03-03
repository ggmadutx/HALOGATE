import { AlertTriangle, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SampleDataBannerProps {
  variant?: "banner" | "inline" | "badge";
  message?: string;
  className?: string;
}

export function SampleDataBanner({ 
  variant = "banner", 
  message = "Sample data for demonstration purposes",
  className = ""
}: SampleDataBannerProps) {
  if (variant === "badge") {
    return (
      <Badge 
        variant="outline" 
        className={`bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 ${className}`}
        data-testid="badge-sample-data"
      >
        <AlertTriangle className="h-3 w-3 mr-1" />
        Sample
      </Badge>
    );
  }

  if (variant === "inline") {
    return (
      <span 
        className={`text-xs text-amber-600 dark:text-amber-400 ${className}`}
        data-testid="text-sample-indicator"
      >
        (Sample)
      </span>
    );
  }

  return (
    <div 
      className={`bg-amber-500/10 border border-amber-500/30 rounded-md px-4 py-3 flex items-center gap-3 ${className}`}
      data-testid="banner-sample-data"
    >
      <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
      <p className="text-sm text-amber-700 dark:text-amber-300">
        {message}
      </p>
    </div>
  );
}

export function SampleBadge({ className = "" }: { className?: string }) {
  return <SampleDataBanner variant="badge" className={className} />;
}

export function SampleIndicator({ className = "" }: { className?: string }) {
  return <SampleDataBanner variant="inline" className={className} />;
}
