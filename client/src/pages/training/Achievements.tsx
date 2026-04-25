import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Trophy,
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
  Rocket,
  Target,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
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

const categoryInfo = {
  onboarding: { label: "Onboarding", icon: Rocket, color: "blue" },
  compliance: { label: "Compliance", icon: Shield, color: "emerald" },
  training: { label: "Training", icon: GraduationCap, color: "purple" },
  audit: { label: "Audit", icon: ClipboardCheck, color: "amber" },
};

function AchievementCard({ achievement }: { achievement: AchievementWithStatus }) {
  const IconComponent = getIcon(achievement.icon);
  const category = categoryInfo[achievement.category as keyof typeof categoryInfo];

  const colorClasses = {
    blue: {
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      text: "text-blue-600 dark:text-blue-400",
      icon: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
    },
    emerald: {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      text: "text-emerald-600 dark:text-emerald-400",
      icon: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    },
    purple: {
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
      text: "text-purple-600 dark:text-purple-400",
      icon: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
    },
    amber: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      text: "text-amber-600 dark:text-amber-400",
      icon: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
    },
  };

  const colors = colorClasses[category.color as keyof typeof colorClasses];

  return (
    <Card
      className={`transition-all ${achievement.unlocked ? "" : "opacity-50 grayscale"}`}
      data-testid={`achievement-card-${achievement.id}`}
    >
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex gap-4">
          {" "}
          <div
            className={`flex items-center justify-center w-14 h-14 rounded-xl shrink-0 ${achievement.unlocked ? colors.icon : "bg-muted"}`}
          >
            {" "}
            {achievement.unlocked ? (
              <IconComponent className="w-7 h-7" />
            ) : (
              <Lock className="w-6 h-6 text-muted-foreground" />
            )}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
              {" "}
              <h3 className="font-semibold" data-testid={`achievement-title-${achievement.id}`}>
                {" "}
                {achievement.title}
              </h3>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {achievement.unlocked && (
                  <Badge
                    variant="outline"
                    className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                    data-testid={`badge-unlocked-${achievement.id}`}
                  >
                    {" "}
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Unlocked
                  </Badge>
                )}
                <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
                  {" "}
                  {category.label}
                </Badge>{" "}
              </div>{" "}
            </div>{" "}
            <p
              className="text-sm text-muted-foreground mb-2"
              data-testid={`achievement-description-${achievement.id}`}
            >
              {" "}
              {achievement.description}
            </p>{" "}
            <div className="flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-1 text-sm">
                {" "}
                <Star
                  className={`w-4 h-4 ${achievement.unlocked ? "text-amber-500" : "text-muted-foreground"}`}
                />{" "}
                <span
                  className={`font-medium ${achievement.unlocked ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}
                >
                  {" "}
                  {achievement.points} points
                </span>{" "}
              </div>{" "}
              {achievement.unlocked && achievement.unlockedAt && (
                <span className="text-xs text-muted-foreground">
                  {" "}
                  Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function StatsCard({ stats }: { stats: AchievementsResponse["stats"] }) {
  const levelProgress = ((100 - stats.pointsToNextLevel) / 100) * 100;
  const completionRate = Math.round((stats.unlockedCount / stats.totalCount) * 100);

  return (
    <Card
      className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background"
      data-testid="stats-card"
    >
      {" "}
      <CardContent className="p-6">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10">
              {" "}
              <Trophy className="w-8 h-8 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-3xl font-bold" data-testid="text-total-points">
                {stats.totalPoints}
              </p>{" "}
              <p className="text-sm text-muted-foreground">Total Points</p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Star className="w-5 h-5 text-amber-500" />{" "}
                <span className="font-semibold">Level {stats.level}</span>{" "}
              </div>{" "}
              <span className="text-sm text-muted-foreground">
                {stats.pointsToNextLevel} to next
              </span>{" "}
            </div>{" "}
            <Progress value={levelProgress} className="h-3" data-testid="progress-level-main" />{" "}
            <p className="text-xs text-muted-foreground text-center">
              Progress to Level {stats.level + 1}
            </p>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Target className="w-5 h-5 text-emerald-500" />{" "}
                <span className="font-semibold">
                  {stats.unlockedCount}/{stats.totalCount}
                </span>{" "}
              </div>{" "}
              <span className="text-sm text-muted-foreground">{completionRate}% complete</span>{" "}
            </div>{" "}
            <Progress value={completionRate} className="h-3" data-testid="progress-completion" />{" "}
            <p className="text-xs text-muted-foreground text-center">Achievements Unlocked</p>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function CategoryProgress({
  achievements,
  category,
}: {
  achievements: AchievementWithStatus[];
  category: keyof typeof categoryInfo;
}) {
  const info = categoryInfo[category];
  const categoryAchievements = achievements.filter((a) => a.category === category);
  const unlockedCount = categoryAchievements.filter((a) => a.unlocked).length;
  const totalPoints = categoryAchievements.reduce((sum, a) => sum + a.points, 0);
  const earnedPoints = categoryAchievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.points, 0);
  const progress =
    categoryAchievements.length > 0 ? (unlockedCount / categoryAchievements.length) * 100 : 0;

  const colorClasses = {
    blue: "text-blue-600 dark:text-blue-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    purple: "text-purple-600 dark:text-purple-400",
    amber: "text-amber-600 dark:text-amber-400",
  };

  const IconComponent = info.icon;

  return (
    <div className="p-4 rounded-lg border" data-testid={`category-progress-${category}`}>
      {" "}
      <div className="flex items-center justify-between mb-3">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <IconComponent
            className={`w-5 h-5 ${colorClasses[info.color as keyof typeof colorClasses]}`}
          />{" "}
          <span className="font-medium">{info.label}</span>{" "}
        </div>{" "}
        <Badge variant="outline" className="text-xs">
          {" "}
          {unlockedCount}/{categoryAchievements.length}
        </Badge>{" "}
      </div>{" "}
      <Progress value={progress} className="h-2 mb-2" />{" "}
      <div className="flex justify-between text-xs text-muted-foreground">
        {" "}
        <span>
          {earnedPoints} / {totalPoints} points
        </span>{" "}
        <span>{Math.round(progress)}%</span>{" "}
      </div>{" "}
    </div>
  );
}

export default function Achievements() {
  const [activeTab, setActiveTab] = useState("all");

  const { data, isLoading, isError } = useQuery<AchievementsResponse>({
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

  const achievements = data?.achievements || [];
  const stats = data?.stats || {
    totalPoints: 0,
    level: 1,
    pointsToNextLevel: 100,
    unlockedCount: 0,
    totalCount: 20,
  };

  const filteredAchievements =
    activeTab === "all" ? achievements : achievements.filter((a) => a.category === activeTab);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-32 w-full" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {" "}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="achievements-page">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1
            className="text-2xl font-bold flex items-center gap-2"
            data-testid="heading-achievements"
          >
            {" "}
            <Trophy className="w-7 h-7 text-primary" /> Achievements
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Track your compliance journey and earn rewards for
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => checkMutation.mutate()}
          disabled={checkMutation.isPending}
          data-testid="button-check-new-achievements"
        >
          {" "}
          <RefreshCw
            className={`w-4 h-4 mr-2 ${checkMutation.isPending ? "animate-spin" : ""}`}
          />{" "}
          Check for New Achievements
        </Button>{" "}
      </div>{" "}
      <StatsCard stats={stats} />{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        {(Object.keys(categoryInfo) as Array<keyof typeof categoryInfo>).map((category) => (
          <CategoryProgress key={category} achievements={achievements} category={category} />
        ))}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <TrendingUp className="w-5 h-5" /> All Achievements
          </CardTitle>{" "}
          <CardDescription>Complete tasks and reach milestones to unlock</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {" "}
            <TabsList className="mb-4 flex-wrap" data-testid="tabs-category-filter">
              {" "}
              <TabsTrigger value="all" data-testid="tab-all">
                {" "}
                All ({achievements.length})
              </TabsTrigger>{" "}
              {(Object.keys(categoryInfo) as Array<keyof typeof categoryInfo>).map((category) => {
                const count = achievements.filter((a) => a.category === category).length;
                const info = categoryInfo[category];
                return (
                  <TabsTrigger key={category} value={category} data-testid={`tab-${category}`}>
                    {" "}
                    {info.label} ({count})
                  </TabsTrigger>
                );
              })}
            </TabsList>{" "}
            <TabsContent value={activeTab} className="mt-0">
              {" "}
              <div
                className="grid grid-cols-1 lg:grid-cols-2 gap-4"
                data-testid="achievements-grid"
              >
                {" "}
                {filteredAchievements
                  .sort((a, b) => {
                    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
                    return b.points - a.points;
                  })
                  .map((achievement) => (
                    <AchievementCard key={achievement.id} achievement={achievement} />
                  ))}
              </div>{" "}
              {filteredAchievements.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  No achievements found in this category
                </div>
              )}
            </TabsContent>{" "}
          </Tabs>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
