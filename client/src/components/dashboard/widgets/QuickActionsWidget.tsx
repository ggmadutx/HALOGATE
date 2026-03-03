import { useQuery } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  AlertTriangle,
  FileText,
  Building2,
  GraduationCap,
  AlertCircle,
  Calendar,
  ChevronRight,
  Bell,
} from "lucide-react";
import { Link } from "wouter";

interface QuickActionItem {
  id: string;
  icon: string;
  title: string;
  count: number;
  priority: "urgent" | "high" | "normal";
  link: string;
  description?: string;
}

interface QuickActionsData {
  items: QuickActionItem[];
  totalCount: number;
  lastUpdated: string;
}

const iconMap: Record<string, React.ElementType> = {
  AlertTriangle,
  FileText,
  Building2,
  GraduationCap,
  AlertCircle,
  Calendar,
};

function getPriorityColor(priority: "urgent" | "high" | "normal") {
  switch (priority) {
    case "urgent":
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
    case "high":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    case "normal":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
  }
}

function getPriorityLabel(priority: "urgent" | "high" | "normal") {
  switch (priority) {
    case "urgent":
      return "Urgent";
    case "high":
      return "High";
    case "normal":
      return "Normal";
  }
}

function ActionItemSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-lg border">
      <div className="flex items-center gap-3 flex-1">
        <Skeleton className="h-8 w-8 rounded-md" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-6 w-12" />
    </div>
  );
}

function ActionItem({ item }: { item: QuickActionItem }) {
  const IconComponent = iconMap[item.icon] || AlertCircle;
  
  if (item.count === 0) return null;
  
  return (
    <Link href={item.link}>
      <div 
        className="flex items-center justify-between gap-3 p-3 rounded-lg border hover-elevate cursor-pointer"
        data-testid={`action-item-${item.id}`}
      >
        <div className="flex items-center gap-3 flex-1">
          <div className={`p-2 rounded-md ${getPriorityColor(item.priority)}`}>
            <IconComponent className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">{item.title}</span>
              <Badge 
                variant="outline" 
                className={`text-xs ${getPriorityColor(item.priority)} border`}
                data-testid={`badge-priority-${item.id}`}
              >
                {getPriorityLabel(item.priority)}
              </Badge>
            </div>
            {item.description && (
              <p className="text-xs text-muted-foreground truncate">{item.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" data-testid={`badge-count-${item.id}`}>
            {item.count}
          </Badge>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </Link>
  );
}

export function QuickActionsWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "quick-actions");

  const { data, isLoading } = useQuery<QuickActionsData>({
    queryKey: ["/api/dashboard/quick-actions"],
    refetchInterval: 60000,
  });

  if (!widgetConfig?.visible) return null;

  const activeItems = data?.items.filter(item => item.count > 0) || [];
  const totalCount = data?.totalCount || 0;

  return (
    <div className={getWidgetGridClass(widgetConfig.size)}>
      <WidgetWrapper
        id="quick-actions"
        title="What Needs Attention Today"
        icon={<Bell className="w-4 h-4 text-primary" />}
        testId="widget-quick-actions"
        headerActions={
          totalCount > 0 && (
            <Badge variant="destructive" data-testid="badge-total-attention">
              {totalCount}
            </Badge>
          )
        }
      >
        <div className="space-y-2">
          {isLoading ? (
            <>
              <ActionItemSkeleton />
              <ActionItemSkeleton />
              <ActionItemSkeleton />
              <ActionItemSkeleton />
            </>
          ) : activeItems.length > 0 ? (
            activeItems.map((item) => (
              <ActionItem key={item.id} item={item} />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="p-3 rounded-full bg-emerald-500/10 mb-3">
                <AlertCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-sm font-medium text-foreground">All caught up</p>
              <p className="text-xs text-muted-foreground">No items need your attention right now</p>
            </div>
          )}
        </div>
      </WidgetWrapper>
    </div>
  );
}
