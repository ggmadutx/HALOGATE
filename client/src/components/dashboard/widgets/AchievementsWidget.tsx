import { useQuery, useMutation } from "@tanstack/react-query";
import { WidgetWrapper, useWidgetContext, getWidgetGridClass } from "../DashboardWidgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  ArrowRight, 
  Star, 
  Lock,
  CheckCircle2,
  UserCheck,
  FileText,
  Send,
  Database,
  Users,
  Shield,
  ShieldCheck,
  Award,
  Building2,
  GraduationCap,
  Flame,
  CalendarCheck,
  ClipboardCheck,
  FolderOpen,
  Globe,
  Medal,
  RefreshCw,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AchievementDefinition } from "@shared/schema";

interface AchievementWithStatus extends AchievementDefinition {
  unlocked: boolean;
  unlockedAt: string | null;
}

interface AchievementsResponse {
  achievements: AchievementWithStatus[];
  stats: {
    totalPoints: number;
    level: number;
    pointsToNextLevel: number;
    unlockedCount: number;
    totalCount: number;
  };
}

const iconMap: Record<string, React.ElementType> = {
  UserCheck,
  FileText,
  Send,
  Database,
  Users,
  Shield,
  ShieldCheck,
  Award,
  Building2,
  GraduationCap,
  Flame,
  CalendarCheck,
  Trophy,
  ClipboardCheck,
  FolderOpen,
  Globe,
  Medal,
};

function getIcon(iconName: string): React.ElementType {
  return iconMap[iconName] || Trophy;
}

export function AchievementsWidget() {
  const { widgets } = useWidgetContext();
  const widgetConfig = widgets.find(w => w.id === "achievements");

  const { data, isLoading, refetch } = useQuery<AchievementsResponse>({
    queryKey: ["/api/achievements"],
  });

  const checkMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/achievements/check");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
    },
  });

  if (!widgetConfig?.visible) return null;

  const stats = data?.stats || { totalPoints: 0, level: 1, pointsToNextLevel: 100, unlockedCount: 0, totalCount: 20 };
  const recentUnlocks = data?.achievements
    ?.filter(a => a.unlocked)
    .sort((a, b) => new Date(b.unlockedAt || 0).getTime() - new Date(a.unlockedAt || 0).getTime())
    .slice(0, 3) || [];

  const nextAchievements = data?.achievements
    ?.filter(a => !a.unlocked)
    .slice(0, 2) || [];

  const levelProgress = ((100 - stats.pointsToNextLevel) / 100) * 100;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "onboarding": return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "compliance": return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "training": return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20";
      case "audit": return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className={getWidgetGridClass(widgetConfig.size)} data-testid="widget-achievements-container">
      <WidgetWrapper
        id="achievements"
        title="Achievements"
        icon={<Trophy className="w-4 h-4 text-primary" />}
        testId="widget-achievements"
        headerActions={
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => checkMutation.mutate()}
              disabled={checkMutation.isPending}
              data-testid="button-check-achievements"
            >
              <RefreshCw className={`h-4 w-4 ${checkMutation.isPending ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="ghost" size="sm" asChild data-testid="link-view-achievements">
              <Link href="/achievements">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10" data-testid="level-badge">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-level">Level {stats.level}</p>
                <p className="text-sm text-muted-foreground">{stats.totalPoints} points</p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="text-xs" data-testid="badge-unlocked-count">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {stats.unlockedCount}/{stats.totalCount}
              </Badge>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress to Level {stats.level + 1}</span>
              <span>{stats.pointsToNextLevel} pts needed</span>
            </div>
            <Progress value={levelProgress} className="h-2" data-testid="progress-level" />
          </div>

          {recentUnlocks.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recent Unlocks</p>
              {recentUnlocks.map((achievement) => {
                const IconComponent = getIcon(achievement.icon);
                return (
                  <div
                    key={achievement.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg border bg-emerald-500/5 border-emerald-500/20"
                    data-testid={`achievement-unlocked-${achievement.id}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/10">
                        <IconComponent className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{achievement.title}</p>
                        <Badge variant="outline" size="sm" className={`text-xs ${getCategoryColor(achievement.category)}`}>
                          {achievement.category}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      +{achievement.points}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {nextAchievements.length > 0 && (
            <div className="space-y-2 pt-2 border-t">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider pt-2">Next Up</p>
              {nextAchievements.map((achievement) => {
                const IconComponent = getIcon(achievement.icon);
                return (
                  <div
                    key={achievement.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg border opacity-60"
                    data-testid={`achievement-locked-${achievement.id}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{achievement.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{achievement.description}</p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground shrink-0">
                      {achievement.points} pts
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </WidgetWrapper>
    </div>
  );
}
