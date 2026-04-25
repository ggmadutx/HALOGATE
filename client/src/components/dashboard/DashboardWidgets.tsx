import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GripVertical, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WidgetConfig {
  id: string;
  title: string;
  visible: boolean;
  order: number;
  size?: "small" | "medium" | "large" | "full";
}

interface WidgetPreferences {
  widgets: WidgetConfig[];
  lastUpdated: string;
}

const STORAGE_KEY = "halogate_dashboard_preferences";

const defaultWidgets: WidgetConfig[] = [
  { id: "onboarding-checklist", title: "Get Started", visible: true, order: 0, size: "large" },
  { id: "compliance-score", title: "Compliance Score", visible: true, order: 1, size: "medium" },
  { id: "achievements", title: "Achievements", visible: true, order: 2, size: "medium" },
  { id: "dsar-status", title: "DSAR Status", visible: true, order: 3, size: "medium" },
  { id: "recent-activity", title: "Recent Activity", visible: true, order: 4, size: "large" },
  {
    id: "upcoming-deadlines",
    title: "Upcoming Deadlines",
    visible: true,
    order: 5,
    size: "medium",
  },
  { id: "training-progress", title: "Training Progress", visible: true, order: 6, size: "medium" },
  { id: "quick-actions", title: "Quick Actions", visible: true, order: 7, size: "full" },
];

interface WidgetContextType {
  widgets: WidgetConfig[];
  updateWidget: (id: string, updates: Partial<WidgetConfig>) => void;
  reorderWidgets: (newOrder: string[]) => void;
  toggleVisibility: (id: string) => void;
  resetToDefaults: () => void;
  isEditMode: boolean;
  setEditMode: (mode: boolean) => void;
}

const WidgetContext = createContext<WidgetContextType | null>(null);

export function useWidgetContext() {
  const context = useContext(WidgetContext);
  if (!context) {
    throw new Error("useWidgetContext must be used within WidgetProvider");
  }
  return context;
}

export function WidgetProvider({ children }: { children: ReactNode }) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(defaultWidgets);
  const [isEditMode, setEditMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: WidgetPreferences = JSON.parse(saved);
        const merged = defaultWidgets.map((defaultWidget) => {
          const savedWidget = parsed.widgets.find((w) => w.id === defaultWidget.id);
          return savedWidget ? { ...defaultWidget, ...savedWidget } : defaultWidget;
        });
        setWidgets(merged.sort((a, b) => a.order - b.order));
      } catch (e) {
        console.error("Failed to parse dashboard preferences", e);
      }
    }
  }, []);

  const savePreferences = (newWidgets: WidgetConfig[]) => {
    const prefs: WidgetPreferences = {
      widgets: newWidgets,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  };

  const updateWidget = (id: string, updates: Partial<WidgetConfig>) => {
    setWidgets((prev) => {
      const newWidgets = prev.map((w) => (w.id === id ? { ...w, ...updates } : w));
      savePreferences(newWidgets);
      return newWidgets;
    });
  };

  const toggleVisibility = (id: string) => {
    setWidgets((prev) => {
      const newWidgets = prev.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w));
      savePreferences(newWidgets);
      return newWidgets;
    });
  };

  const reorderWidgets = (newOrder: string[]) => {
    setWidgets((prev) => {
      const newWidgets = newOrder
        .map((id, index) => {
          const widget = prev.find((w) => w.id === id);
          return widget ? { ...widget, order: index } : null;
        })
        .filter(Boolean) as WidgetConfig[];
      savePreferences(newWidgets);
      return newWidgets;
    });
  };

  const resetToDefaults = () => {
    setWidgets(defaultWidgets);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <WidgetContext.Provider
      value={{
        widgets,
        updateWidget,
        reorderWidgets,
        toggleVisibility,
        resetToDefaults,
        isEditMode,
        setEditMode,
      }}
    >
      {children}
    </WidgetContext.Provider>
  );
}

interface WidgetWrapperProps {
  id: string;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  headerActions?: ReactNode;
  testId?: string;
}

export function WidgetWrapper({
  id,
  title,
  icon,
  children,
  className,
  headerActions,
  testId,
}: WidgetWrapperProps) {
  const { isEditMode, toggleVisibility } = useWidgetContext();
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("widget-id", id);
    e.dataTransfer.effectAllowed = "move";
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <Card
      className={cn(
        "relative transition-all duration-200",
        isDragging && "opacity-50 scale-95",
        isEditMode && "ring-2 ring-primary/20 ring-offset-2",
        className,
      )}
      data-testid={testId || `widget-${id}`}
      draggable={isEditMode}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
        <div className="flex items-center gap-2">
          {isEditMode && <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />}
          {icon}
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </div>
        <div className="flex items-center gap-1">
          {headerActions}
          {isEditMode && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toggleVisibility(id)}
              data-testid={`button-hide-widget-${id}`}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

interface WidgetGridProps {
  children: ReactNode;
  className?: string;
}

export function WidgetGrid({ children, className }: WidgetGridProps) {
  const { widgets, reorderWidgets, isEditMode } = useWidgetContext();
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent, widgetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(widgetId);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData("widget-id");
    if (sourceId && sourceId !== targetId) {
      const currentOrder = widgets.sort((a, b) => a.order - b.order).map((w) => w.id);
      const sourceIndex = currentOrder.indexOf(sourceId);
      const targetIndex = currentOrder.indexOf(targetId);

      const newOrder = [...currentOrder];
      newOrder.splice(sourceIndex, 1);
      newOrder.splice(targetIndex, 0, sourceId);

      reorderWidgets(newOrder);
    }
    setDragOverId(null);
  };

  const handleDragLeave = () => {
    setDragOverId(null);
  };

  return (
    <div
      className={cn(
        "grid gap-6 md:grid-cols-2 lg:grid-cols-3",
        isEditMode && "p-4 border-2 border-dashed border-primary/20 rounded-xl",
        className,
      )}
      data-testid="widget-grid"
    >
      {children}
    </div>
  );
}

export function getWidgetGridClass(size?: "small" | "medium" | "large" | "full") {
  switch (size) {
    case "small":
      return "col-span-1";
    case "medium":
      return "col-span-1 lg:col-span-1";
    case "large":
      return "col-span-1 md:col-span-2 lg:col-span-2";
    case "full":
      return "col-span-1 md:col-span-2 lg:col-span-3";
    default:
      return "col-span-1";
  }
}

export { defaultWidgets };
