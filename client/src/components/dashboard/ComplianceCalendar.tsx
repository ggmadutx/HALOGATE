import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Calendar,
  CalendarCheck2,
  Clock,
  Globe2,
  Share2,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ComplianceDeadline {
  id: string;
  title: string;
  daysRemaining: number;
  type: "audit" | "dsar" | "regulatory";
  jurisdiction: string;
  date: string;
}

const DEADLINES: ComplianceDeadline[] = [
  {
    id: "1",
    title: "SOC2 Type II Audit Window",
    daysRemaining: 18,
    type: "audit",
    jurisdiction: "GLOBAL",
    date: "2026-04-23",
  },
  {
    id: "2",
    title: "KE-DPA Subject Access Request",
    daysRemaining: 3,
    type: "dsar",
    jurisdiction: "KENYA",
    date: "2026-04-08",
  },
  {
    id: "3",
    title: "Nigeria NDPA Data Residency Audit",
    daysRemaining: 45,
    type: "regulatory",
    jurisdiction: "NIGERIA",
    date: "2026-05-20",
  },
  {
    id: "4",
    title: "GDPR DPA Renewal",
    daysRemaining: 92,
    type: "regulatory",
    jurisdiction: "EU",
    date: "2026-07-06",
  },
];

export function ComplianceCalendar() {
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const [focusedIndex, setFocusedIndex] = useState(-1);

  const handleCalendarSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const calendarUrl = `${window.location.origin}/api/compliance/calendar-feed`;
      navigator.clipboard.writeText(calendarUrl);
      toast({
        title: "Calendar Sync Active",
        description:
          "HALOGATE 2026 Compliance Feed URL copied to clipboard for Outlook/Google sync.",
      });
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % DEADLINES.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + DEADLINES.length) % DEADLINES.length);
    }
  };

  return (
    <Card
      className="shadow-lg border-primary/10 overflow-hidden"
      data-testid="card-compliance-calendar"
      id="compliance-calendar"
    >
      <CardHeader className="bg-primary/5 pb-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarCheck2 className="h-5 w-5 text-primary" aria-hidden="true" />
              Compliance Countdown
            </CardTitle>
            <CardDescription className="text-xs">
              Centralized orchestration of global certification deadlines
            </CardDescription>
          </div>
          <div aria-live="polite" className="sr-only">
            {isSyncing ? "Syncing your compliance calendar to external providers..." : ""}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-2 bg-background hover:bg-muted relative z-10"
            onClick={handleCalendarSync}
            disabled={isSyncing}
            aria-label={
              isSyncing
                ? "Syncing calendar..."
                : "Sync HALOGATE compliance calendar with Google or Outlook"
            }
            data-testid="button-sync-calendar"
          >
            <Share2 className={cn("h-3.5 w-3.5", isSyncing && "animate-spin")} aria-hidden="true" />
            {isSyncing ? "Generating..." : "Sync Calendar"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ul
          className="divide-y divide-border"
          role="list"
          aria-label="Compliance deadlines and audits"
        >
          {DEADLINES.map((deadline, index) => {
            const isHighUrgency = deadline.daysRemaining <= 5;
            const isMediumUrgency = deadline.daysRemaining <= 20;
            const urgencyText = isHighUrgency
              ? "Critical"
              : isMediumUrgency
                ? "Elevated"
                : "Stable";

            return (
              <li
                key={deadline.id}
                className={cn(
                  "group flex items-center justify-between p-4 transition-all cursor-pointer outline-none focus-within:bg-primary/5",
                  focusedIndex === index
                    ? "bg-primary/5 ring-inset ring-2 ring-primary"
                    : "hover:bg-muted/30",
                )}
                onKeyDown={(e) => handleKeyDown(e, index)}
                data-testid={`deadline-item-${deadline.id}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={cn(
                      "h-10 w-10 rounded-lg flex items-center justify-center shrink-0 border shadow-sm",
                      isHighUrgency
                        ? "bg-red-500/10 border-red-500/40 text-red-700 dark:text-red-400"
                        : isMediumUrgency
                          ? "bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-400"
                          : "bg-blue-500/10 border-blue-500/40 text-blue-700 dark:text-blue-400",
                    )}
                    aria-hidden="true"
                  >
                    {deadline.type === "audit" && <ClipboardCheck className="h-5 w-5" />}
                    {deadline.type === "dsar" && <Globe2 className="h-5 w-5" />}
                    {deadline.type === "regulatory" && <Calendar className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0">
                    <button
                      className="text-sm font-semibold truncate group-hover:text-primary transition-colors text-left w-full outline-none"
                      aria-label={`${deadline.title}. Jurisdiction: ${deadline.jurisdiction}. Due date: ${deadline.date}. Status: ${urgencyText} (${deadline.daysRemaining} days remaining)`}
                    >
                      {deadline.title}
                    </button>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant="outline"
                        className="text-[10px] h-4 py-0 font-mono tracking-tighter bg-muted/20 uppercase border-muted-foreground/30"
                      >
                        {deadline.jurisdiction}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {deadline.date}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0 ml-4" aria-hidden="true">
                  <span
                    className={cn(
                      "text-lg font-bold font-mono tracking-tighter leading-none",
                      isHighUrgency
                        ? "text-red-600 dark:text-red-500"
                        : isMediumUrgency
                          ? "text-amber-600 dark:text-amber-500"
                          : "text-primary",
                    )}
                  >
                    {deadline.daysRemaining}d
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter opacity-70">
                    rem.
                  </span>
                </div>

                {/* Actionable Lever: Evidence Upload */}
                <Button
                  size="sm"
                  variant="ghost"
                  className={cn(
                    "ml-4 h-8 w-8 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-primary/20 hover:bg-primary/10",
                    isHighUrgency && "opacity-100 bg-red-500/5 text-red-600",
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    toast({
                      title: "Evidence Extraction Triggered",
                      description: `HALOGATE Agent is scanning for ${deadline.title} proof.`,
                    });
                  }}
                  aria-label={`Upload evidence for ${deadline.title}`}
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </li>
            );
          })}
        </ul>
        <div className="p-3 bg-muted/20 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs text-muted-foreground hover:text-primary gap-2 h-7 group justify-center"
          >
            View All Compliance Roadmap Milestones
            <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
