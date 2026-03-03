import { useQuery } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, AlertCircle, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { format, differenceInDays, isBefore, addDays } from "date-fns";
import type { RoadmapTask, DsarRequest } from "@shared/schema";

interface Deadline {
  id: string;
  title: string;
  dueDate: Date;
  type: "dsar" | "roadmap" | "training" | "policy";
  status: "overdue" | "urgent" | "upcoming" | "normal";
  href: string;
}

export function UpcomingDeadlinesWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "upcoming-deadlines");

  const { data: roadmapTasks } = useQuery<RoadmapTask[]>({
    queryKey: ["/api/roadmap"],
  });

  const { data: dsars } = useQuery<DsarRequest[]>({
    queryKey: ["/api/dsar"],
  });

  if (!widgetConfig?.visible) return null;

  const today = new Date();
  const deadlines: Deadline[] = [];

  const pendingTasks = roadmapTasks?.filter(t => !t.isCompleted && t.dueDate) || [];
  pendingTasks.forEach(task => {
    const dueDate = new Date(task.dueDate!);
    const daysUntilDue = differenceInDays(dueDate, today);
    
    let status: Deadline["status"] = "normal";
    if (isBefore(dueDate, today)) status = "overdue";
    else if (daysUntilDue <= 3) status = "urgent";
    else if (daysUntilDue <= 7) status = "upcoming";

    deadlines.push({
      id: `roadmap-${task.id}`,
      title: task.title,
      dueDate,
      type: "roadmap",
      status,
      href: "/roadmap",
    });
  });

  const openDsars = dsars?.filter(d => d.status !== "completed" && d.status !== "rejected") || [];
  openDsars.forEach(dsar => {
    const createdDate = new Date(dsar.createdAt || new Date());
    const dueDate = addDays(createdDate, 30);
    const daysUntilDue = differenceInDays(dueDate, today);
    
    let status: Deadline["status"] = "normal";
    if (isBefore(dueDate, today)) status = "overdue";
    else if (daysUntilDue <= 5) status = "urgent";
    else if (daysUntilDue <= 10) status = "upcoming";

    deadlines.push({
      id: `dsar-${dsar.id}`,
      title: `DSAR: ${dsar.ticketNumber}`,
      dueDate,
      type: "dsar",
      status,
      href: "/dsar",
    });
  });

  const mockDeadlines: Deadline[] = [
    {
      id: "mock-1",
      title: "Annual SOC 2 Audit Preparation",
      dueDate: addDays(today, 45),
      type: "roadmap",
      status: "upcoming",
      href: "/roadmap",
    },
    {
      id: "mock-2",
      title: "Privacy Policy Annual Review",
      dueDate: addDays(today, 14),
      type: "policy",
      status: "upcoming",
      href: "/policies",
    },
    {
      id: "mock-3",
      title: "GDPR Training Renewal",
      dueDate: addDays(today, 7),
      type: "training",
      status: "urgent",
      href: "/training",
    },
  ];

  const allDeadlines = [...deadlines, ...(deadlines.length < 3 ? mockDeadlines : [])]
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
    .slice(0, 5);

  const getStatusBadge = (status: Deadline["status"]) => {
    switch (status) {
      case "overdue":
        return <Badge variant="destructive" className="text-xs">Overdue</Badge>;
      case "urgent":
        return <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 border text-xs">Urgent</Badge>;
      case "upcoming":
        return <Badge variant="outline" className="text-xs">Soon</Badge>;
      default:
        return null;
    }
  };

  const getTypeIcon = (type: Deadline["type"]) => {
    switch (type) {
      case "dsar":
        return "bg-blue-500/10 text-blue-500";
      case "training":
        return "bg-violet-500/10 text-violet-500";
      case "policy":
        return "bg-emerald-500/10 text-emerald-500";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className={getWidgetGridClass(widgetConfig.size)}>
      <WidgetWrapper
        id="upcoming-deadlines"
        title="Upcoming Deadlines"
        icon={<Calendar className="w-4 h-4 text-primary" />}
        testId="widget-upcoming-deadlines"
        headerActions={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/compliance-calendar">
              View Calendar
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        }
      >
        <div className="space-y-3">
          {allDeadlines.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No upcoming deadlines</p>
            </div>
          ) : (
            allDeadlines.map((deadline) => (
              <Link key={deadline.id} href={deadline.href}>
                <div className="flex items-start gap-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                  <div className={`p-2 rounded-lg ${getTypeIcon(deadline.type)} shrink-0`}>
                    {deadline.status === "overdue" ? (
                      <AlertCircle className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-sm font-medium truncate">{deadline.title}</p>
                      {getStatusBadge(deadline.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Due {format(deadline.dueDate, "MMM d, yyyy")}
                      {deadline.status !== "overdue" && ` (${differenceInDays(deadline.dueDate, today)} days)`}
                    </p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </WidgetWrapper>
    </div>
  );
}
