import { useQuery } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, FileText, AlertTriangle, FileCheck, Activity, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { DsarRequest, Incident, Policy } from "@shared/schema";

function ActivityFeedItem({
  icon: Icon,
  iconBg,
  title,
  description,
  timestamp,
  href,
}: {
  icon: React.ElementType;
  iconBg: string;
  title: string;
  description: string;
  timestamp: Date | string;
  href?: string;
}) {
  const content = (
    <div className="flex items-start gap-3 p-3 rounded-lg hover-elevate cursor-pointer">
      <div className={`p-2 rounded-lg ${iconBg} shrink-0`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{description}</p>
      </div>
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        {formatDistanceToNow(new Date(timestamp), { addSuffix: true })}
      </span>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

export function RecentActivityWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "recent-activity");

  const { data: dsars } = useQuery<DsarRequest[]>({
    queryKey: ["/api/dsar"],
  });

  const { data: incidents } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const { data: policies } = useQuery<Policy[]>({
    queryKey: ["/api/policies"],
  });

  if (!widgetConfig?.visible) return null;

  const recentDsars = dsars?.slice(0, 3) || [];
  const recentIncidents = incidents?.slice(0, 3) || [];
  const recentPolicies = policies?.filter(p => p.status === "published").slice(0, 2) || [];

  return (
    <div className={getWidgetGridClass(widgetConfig.size)}>
      <WidgetWrapper
        id="recent-activity"
        title="Recent Activity"
        icon={<Bell className="w-4 h-4 text-primary" />}
        testId="widget-recent-activity"
        headerActions={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/audit-findings">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        }
      >
        <div className="space-y-1">
          {recentDsars.map((dsar) => (
            <ActivityFeedItem
              key={dsar.id}
              icon={FileText}
              iconBg="bg-blue-500/10 text-blue-500"
              title={`DSAR ${dsar.ticketNumber}`}
              description={`${dsar.type} request from ${dsar.requesterName}`}
              timestamp={dsar.createdAt || new Date()}
              href="/dsar"
            />
          ))}
          
          {recentIncidents.map((incident) => (
            <ActivityFeedItem
              key={incident.id}
              icon={AlertTriangle}
              iconBg={incident.severity === "critical" || incident.severity === "high" 
                ? "bg-red-500/10 text-red-500" 
                : "bg-amber-500/10 text-amber-500"}
              title={incident.title}
              description={`${incident.severity} severity - ${incident.status}`}
              timestamp={incident.createdAt || new Date()}
              href="/incident-hub"
            />
          ))}
          
          {recentPolicies.map((policy) => (
            <ActivityFeedItem
              key={policy.id}
              icon={FileCheck}
              iconBg="bg-emerald-500/10 text-emerald-500"
              title={policy.title}
              description={`Policy ${policy.status} - v${policy.version}`}
              timestamp={policy.publishedAt || policy.updatedAt || new Date()}
              href={`/policies/${policy.id}`}
            />
          ))}

          {recentDsars.length === 0 && recentIncidents.length === 0 && recentPolicies.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent activity</p>
            </div>
          )}
        </div>
      </WidgetWrapper>
    </div>
  );
}
