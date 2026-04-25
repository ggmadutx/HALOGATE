import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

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

const priorityConfig: Record<string, { label: string; dot: string }> = {
  critical: { label: "Critical", dot: "bg-red-400" },
  high: { label: "High Priority", dot: "bg-orange-400" },
  medium: { label: "Advisory", dot: "bg-amber-400" },
  low: { label: "Informational", dot: "bg-amber-300/60" },
};

export function GriotMorningBrief() {
  const { data: briefing, isLoading } = useQuery<NeuralBriefing | null>({
    queryKey: ["/api/neural-briefings/latest"],
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/neural-briefings/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/neural-briefings/latest"] });
    },
  });

  if (isLoading) {
    return (
      <div
        className="rounded-xl border border-amber-500/20 bg-[#1a1208] p-5 space-y-3"
        data-testid="griot-morning-brief-loading"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full bg-amber-500/10" />
          <Skeleton className="h-4 w-32 bg-amber-500/10" />
        </div>
        <Skeleton className="h-5 w-3/4 bg-amber-500/10" />
        <Skeleton className="h-12 w-full bg-amber-500/10" />
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-2/3 bg-amber-500/10" />
          <Skeleton className="h-3 w-1/2 bg-amber-500/10" />
        </div>
      </div>
    );
  }

  if (!briefing) return null;

  const priority = priorityConfig[briefing.priority] ?? priorityConfig.medium;
  const briefedAt = format(new Date(briefing.createdAt), "HH:mm");
  const actionItems: string[] = Array.isArray(briefing.actionItems) ? briefing.actionItems : [];

  return (
    <div
      className={cn(
        "rounded-xl border border-amber-500/20 bg-[#1a1208] p-5 space-y-4 transition-opacity duration-300",
        briefing.isRead && "opacity-80",
      )}
      data-testid="griot-morning-brief"
      onClick={() => {
        if (!briefing.isRead) markReadMutation.mutate(briefing.id);
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div className="h-8 w-8 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <GriotMark />
            </div>
            {!briefing.isRead && (
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 border-2 border-[#1a1208]" />
            )}
          </div>
          <div>
            <p className="text-[10px] font-mono text-amber-400/60 uppercase tracking-[0.2em]">
              Griot · Briefed you at {briefedAt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              priority.dot,
              briefing.priority === "critical" &&
                "animate-pulse shadow-[0_0_8px_rgba(248,113,113,0.8)]",
            )}
          />
          <span
            className={cn(
              "text-[10px] font-mono uppercase tracking-wider",
              briefing.priority === "critical" ? "text-red-400 font-bold" : "text-amber-400/50",
            )}
          >
            {priority.label}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <h3
          className="text-base font-semibold leading-snug text-amber-50 tracking-tight"
          data-testid="griot-brief-headline"
        >
          {briefing.headline}
        </h3>
        <p
          className="text-sm leading-relaxed text-amber-100/60"
          data-testid="griot-brief-narrative"
        >
          {briefing.narrative}
        </p>
      </div>

      {actionItems.length > 0 && (
        <div className="border-t border-amber-500/10 pt-3 space-y-1.5">
          <p className="text-[10px] font-mono text-amber-400/40 uppercase tracking-widest mb-2">
            Action items
          </p>
          <ol className="space-y-1.5" data-testid="griot-brief-actions">
            {actionItems.slice(0, 4).map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="flex-shrink-0 h-4 w-4 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mt-0.5">
                  <span className="text-[9px] font-bold text-amber-400">{i + 1}</span>
                </span>
                <span className="text-xs text-amber-100/50 leading-relaxed">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        <span className="text-[10px] text-amber-500/30 font-mono">
          {briefing.eventCount} signal{briefing.eventCount !== 1 ? "s" : ""} synthesised
        </span>
        {briefing.briefingType === "alert_synthesis" && (
          <Badge
            variant="outline"
            className="text-[9px] border-amber-500/20 text-amber-400/60 bg-amber-500/5 py-0"
          >
            Reactive brief
          </Badge>
        )}
      </div>
    </div>
  );
}

function GriotMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        className="text-amber-400"
        d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z"
      />
    </svg>
  );
}
