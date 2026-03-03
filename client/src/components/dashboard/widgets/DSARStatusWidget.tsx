import { useQuery } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, ArrowRight, Clock, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { Link } from "wouter";
import type { DsarRequest } from "@shared/schema";

interface StatusCount {
  status: string;
  count: number;
  color: string;
  icon: React.ElementType;
}

export function DSARStatusWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "dsar-status");

  const { data: dsars, isLoading } = useQuery<DsarRequest[]>({
    queryKey: ["/api/dsar"],
  });

  if (!widgetConfig?.visible) return null;

  const statusCounts: StatusCount[] = [
    {
      status: "Pending",
      count: dsars?.filter(d => d.status === "pending").length || 0,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      icon: Clock,
    },
    {
      status: "In Progress",
      count: dsars?.filter(d => d.status === "in_progress").length || 0,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      icon: FileText,
    },
    {
      status: "Completed",
      count: dsars?.filter(d => d.status === "completed").length || 0,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      icon: CheckCircle2,
    },
    {
      status: "Rejected",
      count: dsars?.filter(d => d.status === "rejected").length || 0,
      color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
      icon: XCircle,
    },
  ];

  const totalActive = dsars?.filter(d => d.status !== "completed" && d.status !== "rejected").length || 0;
  const totalAll = dsars?.length || 0;

  const recentDsars = dsars?.slice(0, 3) || [];

  return (
    <div className={getWidgetGridClass(widgetConfig.size)}>
      <WidgetWrapper
        id="dsar-status"
        title="DSAR Status"
        icon={<FileText className="w-4 h-4 text-primary" />}
        testId="widget-dsar-status"
        headerActions={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dsar">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="outline" className="text-xs">
              {totalActive} active
            </Badge>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">{totalAll} total</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {statusCounts.map((item) => (
              <div
                key={item.status}
                className={`flex items-center gap-2 p-3 rounded-lg border ${item.color}`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-lg font-bold">{item.count}</p>
                  <p className="text-xs truncate">{item.status}</p>
                </div>
              </div>
            ))}
          </div>

          {recentDsars.length > 0 && (
            <div className="space-y-2 pt-2 border-t">
              <p className="text-xs text-muted-foreground font-medium">Recent Requests</p>
              {recentDsars.map((dsar) => (
                <Link key={dsar.id} href="/dsar">
                  <div className="flex items-center justify-between gap-2 p-2 rounded-lg hover-elevate cursor-pointer">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{dsar.ticketNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{dsar.type} - {dsar.requesterName}</p>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {dsar.status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {!isLoading && totalAll === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No DSAR requests yet</p>
            </div>
          )}
        </div>
      </WidgetWrapper>
    </div>
  );
}
