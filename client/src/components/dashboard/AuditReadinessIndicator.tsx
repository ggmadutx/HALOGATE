import { useQuery } from "@tanstack/react-query";
import { differenceInDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, CheckCircle2, Circle, CalendarClock, FileStack, Leaf } from "lucide-react";
import {
  getFreshnessState,
  getFreshnessTextColor,
  getFreshnessBgColor,
  getFreshnessLabel,
} from "@/lib/colorUtils";

interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

interface AuditReadinessData {
  overallReadiness: string;
  readinessScore: number;
  daysUntilNextAudit: number;
  nextAuditDate: string;
  nextAuditType: string;
  evidenceCoverage: number;
  checklist: ChecklistItem[];
}

const readinessLabels: Record<string, { label: string; className: string }> = {
  ready: {
    label: "Ready",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  nearly_ready: {
    label: "Nearly Ready",
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  needs_work: {
    label: "Needs Work",
    className: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  },
  not_ready: {
    label: "Not Ready",
    className: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  },
};

export function AuditReadinessIndicator() {
  const { data, isLoading } = useQuery<AuditReadinessData>({
    queryKey: ["/api/compliance-posture/audit-readiness"],
  });

  const { data: evidenceItems } = useQuery<any[]>({
    queryKey: ["/api/evidence-library/items"],
  });

  if (isLoading) {
    return (
      <Card data-testid="widget-audit-readiness-loading">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-primary" />
            Audit Readiness
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-full" />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-6 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const readiness = readinessLabels[data.overallReadiness] || readinessLabels.needs_work;
  const completedCount = data.checklist.filter((c) => c.completed).length;

  const freshnessCounts =
    evidenceItems && evidenceItems.length > 0
      ? (() => {
          const counts = { fresh: 0, aging: 0, stale: 0, expired: 0 };
          for (const item of evidenceItems) {
            if (!item.uploadedAt) continue;
            const days = differenceInDays(new Date(), new Date(item.uploadedAt));
            counts[getFreshnessState(days)]++;
          }
          return counts;
        })()
      : null;

  return (
    <Card data-testid="widget-audit-readiness">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-primary" />
            Audit Readiness
          </CardTitle>
          <Badge
            variant="outline"
            className={`border ${readiness.className}`}
            data-testid="badge-audit-readiness"
          >
            {readiness.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-2.5 rounded-lg border">
            <CalendarClock className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-bold" data-testid="text-days-until-audit">
                {data.daysUntilNextAudit}
              </p>
              <p className="text-xs text-muted-foreground truncate">Days to Audit</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-lg border">
            <FileStack className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-bold" data-testid="text-evidence-coverage">
                {data.evidenceCoverage}%
              </p>
              <p className="text-xs text-muted-foreground truncate">Evidence Coverage</p>
            </div>
          </div>
        </div>

        {freshnessCounts && (
          <div className="space-y-1.5" data-testid="evidence-freshness-row">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Leaf className="w-3 h-3 text-emerald-500" />
              Evidence Freshness
            </p>
            <div className="flex items-center gap-1 flex-wrap">
              {(["fresh", "aging", "stale", "expired"] as const).map((state) => (
                <span
                  key={state}
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border ${getFreshnessBgColor(state)} ${getFreshnessTextColor(state)}`}
                  data-testid={`badge-evidence-freshness-${state}`}
                >
                  {getFreshnessLabel(state)} {freshnessCounts[state]}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{data.nextAuditType}</span>
            <span>
              {completedCount}/{data.checklist.length} complete
            </span>
          </div>
          <Progress value={(completedCount / data.checklist.length) * 100} className="h-1.5" />
        </div>

        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {data.checklist.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 text-sm"
              data-testid={`checklist-item-${item.id}`}
            >
              {item.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
              )}
              <span className={item.completed ? "text-muted-foreground line-through" : ""}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
