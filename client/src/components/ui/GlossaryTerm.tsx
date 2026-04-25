import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GLOSSARY, type GlossaryEntry } from "@/lib/glossary";
import { Badge } from "@/components/ui/badge";

interface GlossaryTermProps {
  termKey: string;
  children?: React.ReactNode;
  className?: string;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "anchored") {
    return (
      <Badge
        variant="outline"
        className="text-[10px] h-4 px-1.5 border-green-500/40 text-green-600 dark:text-green-400 bg-green-500/10"
      >
        Anchored
      </Badge>
    );
  }
  if (status === "pending") {
    return (
      <Badge
        variant="outline"
        className="text-[10px] h-4 px-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10"
      >
        Pending
      </Badge>
    );
  }
  return null;
}

export function GlossaryTerm({ termKey, children, className }: GlossaryTermProps) {
  const entry: GlossaryEntry | undefined = GLOSSARY[termKey];

  if (!entry) {
    return <span className={className}>{children || termKey}</span>;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`border-b border-dotted border-muted-foreground/50 cursor-help hover:border-foreground transition-colors ${className || ""}`}
          data-testid={`glossary-${termKey}`}
        >
          {children || entry.term}
        </span>
      </TooltipTrigger>
      <TooltipContent
        side="top"
        className="max-w-xs p-3 space-y-1.5"
        data-testid={`glossary-tooltip-${termKey}`}
      >
        <p className="font-semibold text-sm">{entry.term}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{entry.definition}</p>
        {(entry.regulation || entry.status) && (
          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
            {entry.regulation && (
              <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                {entry.regulation}
              </Badge>
            )}
            {entry.article && (
              <span className="text-[10px] text-muted-foreground">{entry.article}</span>
            )}
            {entry.status && entry.status !== "not-applicable" && (
              <StatusBadge status={entry.status} />
            )}
          </div>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
