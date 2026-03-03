import { useQuery } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, ArrowRight, CheckCircle2, Clock, Users } from "lucide-react";
import { Link } from "wouter";

interface DashboardStats {
  activeDsars: number;
  pendingDpias: number;
  openIncidents: number;
  daysToSoc2: number;
  totalUsers: number;
  dataCategories: number;
  encryptionKeys: number;
  trainingCompletion: number;
}

interface TrainingModule {
  id: string;
  title: string;
  progress: number;
  required: boolean;
  dueDate?: string;
}

export function TrainingProgressWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "training-progress");

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (!widgetConfig?.visible) return null;

  const trainingCompletion = stats?.trainingCompletion || 0;

  const trainingModules: TrainingModule[] = [
    { id: "1", title: "GDPR Fundamentals", progress: 100, required: true },
    { id: "2", title: "Data Protection Basics", progress: 85, required: true },
    { id: "3", title: "Incident Response", progress: 60, required: true },
    { id: "4", title: "Privacy by Design", progress: 45, required: false },
    { id: "5", title: "Blockchain Privacy", progress: 20, required: false },
  ];

  const completedModules = trainingModules.filter(m => m.progress === 100).length;
  const requiredModules = trainingModules.filter(m => m.required).length;
  const completedRequired = trainingModules.filter(m => m.required && m.progress === 100).length;

  const getProgressColor = (progress: number) => {
    if (progress === 100) return "text-emerald-500";
    if (progress >= 60) return "text-blue-500";
    if (progress >= 30) return "text-amber-500";
    return "text-muted-foreground";
  };

  return (
    <div className={getWidgetGridClass(widgetConfig.size)}>
      <WidgetWrapper
        id="training-progress"
        title="Training Progress"
        icon={<GraduationCap className="w-4 h-4 text-primary" />}
        testId="widget-training-progress"
        headerActions={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/training">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-3xl font-bold">{trainingCompletion}%</p>
              <p className="text-sm text-muted-foreground">Overall Completion</p>
            </div>
            <div className="text-right">
              <div className="flex flex-wrap items-center gap-2 justify-end">
                <Badge variant="outline" className="text-xs">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  {completedModules}/{trainingModules.length} modules
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {completedRequired}/{requiredModules} required complete
              </p>
            </div>
          </div>

          <Progress value={trainingCompletion} className="h-2" />

          <div className="space-y-2 pt-2">
            {trainingModules.slice(0, 4).map((module) => (
              <div
                key={module.id}
                className="flex items-center justify-between gap-2 p-2 rounded-lg border"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {module.progress === 100 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{module.title}</p>
                    {module.required && (
                      <Badge variant="outline" className="text-xs mt-0.5">Required</Badge>
                    )}
                  </div>
                </div>
                <span className={`text-sm font-medium ${getProgressColor(module.progress)}`}>
                  {module.progress}%
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t text-xs text-muted-foreground">
            <Users className="w-3.5 h-3.5" />
            <span>{stats?.totalUsers || 0} team members enrolled</span>
          </div>
        </div>
      </WidgetWrapper>
    </div>
  );
}
