import { useState } from "react";
import { X, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProTipProps {
  tipKey: string;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const DISMISSED_KEY = "halogate_dismissed_protips";

function getDismissed(): string[] {
  try {
    const stored = localStorage.getItem(DISMISSED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function ProTip({ tipKey, title = "Pro Tip", children, className }: ProTipProps) {
  const [dismissed, setDismissed] = useState(() => getDismissed().includes(tipKey));

  if (dismissed) return null;

  const handleDismiss = () => {
    const current = getDismissed();
    if (!current.includes(tipKey)) {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify([...current, tipKey]));
    }
    setDismissed(true);
  };

  return (
    <div
      className={`relative rounded-lg border border-amber-500/20 bg-amber-500/5 dark:bg-amber-500/10 p-4 ${className || ""}`}
      data-testid={`protip-${tipKey}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 shrink-0 mt-0.5">
          <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-amber-700 dark:text-amber-300">{title}</p>
          <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{children}</div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
          onClick={handleDismiss}
          data-testid={`button-dismiss-protip-${tipKey}`}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
