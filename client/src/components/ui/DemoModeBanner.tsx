import { Eye, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface DemoModeBannerProps {
  label?: string;
}

export function DemoModeBanner({ label }: DemoModeBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between gap-4"
      data-testid="demo-mode-banner"
    >
      <div className="flex items-center gap-2 text-sm">
        <Eye className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className="text-amber-800 dark:text-amber-200">
          <strong>Demo Mode</strong>
          {label ? ` — ${label}` : ""}
          <span className="hidden sm:inline">
            {" "}
            — You have read-only access to explore the platform
          </span>
        </span>
      </div>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Close"
        onClick={() => setDismissed(true)}
        data-testid="button-dismiss-demo-banner"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  );
}
