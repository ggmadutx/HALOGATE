import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, X, Sparkles, Shield, Globe, FileCheck } from "lucide-react";
import { Link } from "wouter";
import { GriotSideSheet } from "@/components/halogate-ui/GriotSideSheet";

interface NeuralBriefing {
  id: number;
  briefingType: string;
  headline: string;
  narrative: string;
  priority: string;
  actionItems: string[];
  eventCount: number;
  isRead: boolean;
  createdAt: string;
}

const priorityConfig: Record<string, { label: string; color: string }> = {
  critical: { label: "Critical", color: "bg-red-500" },
  high: { label: "High", color: "bg-orange-500" },
  medium: { label: "Advisory", color: "bg-amber-500" },
  low: { label: "Info", color: "bg-amber-400" },
};

const quickActions = [
  { label: "Evidence Status", href: "/audit/vault", icon: FileCheck },
  { label: "Risk Profile", href: "/risk-assessment", icon: Shield },
  { label: "Corridors", href: "/market", icon: Globe },
];

function GriotMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

export function GriotCommandStrip() {
  const [dismissed, setDismissed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data: briefing, isLoading } = useQuery<NeuralBriefing | null>({
    queryKey: ["/api/neural-briefings/latest"],
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("PATCH", `/api/neural-briefings/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/neural-briefings/latest"] });
    },
  });

  if (dismissed || isLoading || !briefing) return null;

  const priority = priorityConfig[briefing.priority] ?? priorityConfig.medium;
  const actionItems: string[] = Array.isArray(briefing.actionItems)
    ? briefing.actionItems
    : [];

  return (
    <>
      <div
        className={cn(
          "rounded-xl border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300",
          !briefing.isRead
            ? "border-amber-500/30 shadow-[0_0_20px_-8px_rgba(245,158,11,0.15)]"
            : "border-border"
        )}
        data-testid="griot-command-strip"
        onClick={() => {
          if (!briefing.isRead) markReadMutation.mutate(briefing.id);
        }}
      >
        <div className="flex items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="relative flex-shrink-0">
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <GriotMark />
              </div>
              {!briefing.isRead && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 border-2 border-card" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-mono text-amber-500/70 uppercase tracking-wider">Griot</span>
                <span className={cn("h-1.5 w-1.5 rounded-full", priority.color)} />
                <span className="text-[10px] text-muted-foreground">{priority.label}</span>
              </div>
              <p className="text-sm font-medium text-foreground truncate" data-testid="griot-strip-headline">
                {briefing.headline}
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link href={action.href} key={action.label}>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent transition-colors text-[10px] gap-1 py-0.5 border-border/60"
                    data-testid={`griot-quick-${action.label.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    <Icon className="h-3 w-3" />
                    {action.label}
                  </Badge>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 text-xs gap-1.5 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-500/5"
              onClick={(e) => {
                e.stopPropagation();
                setSheetOpen(true);
              }}
              data-testid="button-talk-to-griot"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Talk to Griot</span>
              <ChevronRight className="h-3 w-3" />
            </Button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDismissed(true);
              }}
              className="h-6 w-6 rounded-md flex items-center justify-center text-muted-foreground/40 hover:text-muted-foreground hover:bg-accent transition-colors"
              data-testid="button-dismiss-griot-strip"
              aria-label="Dismiss"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>

        {actionItems.length > 0 && !briefing.isRead && (
          <div className="px-4 pb-3 pt-0 flex items-center gap-3 overflow-x-auto hide-scrollbar">
            <span className="text-[9px] font-mono text-muted-foreground/50 uppercase tracking-widest flex-shrink-0">Actions</span>
            {actionItems.slice(0, 3).map((item, i) => (
              <span
                key={i}
                className="text-[11px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md flex-shrink-0 max-w-[200px] truncate"
              >
                {item}
              </span>
            ))}
            {actionItems.length > 3 && (
              <span className="text-[10px] text-muted-foreground/50 flex-shrink-0">
                +{actionItems.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      <GriotSideSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}
