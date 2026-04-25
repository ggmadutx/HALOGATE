import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  GraduationCap,
  Play,
  CheckCircle,
  Clock,
  Award,
  Trophy,
  Star,
  Lock,
  Zap,
  Users,
  FileText,
  Shield,
  Target,
  BookOpen,
  Search,
  RotateCcw,
  TrendingUp,
  Medal,
  Crown,
  ChevronRight,
  ClipboardCheck,
  AlertTriangle,
  Database,
  Globe,
  Wallet,
  Loader2,
  Calendar,
  Download,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { asArray } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import TrainingQuiz from "@/components/guidance/TrainingQuiz";
import { format, isPast, isToday } from "date-fns";
import type { TrainingModule, TrainingProgressItem, TrainingQuizAttempt } from "@shared/schema";

interface LearningPath {
  id: string;
  name: string;
  description: string;
  icon: typeof Shield;
  color: string;
  modules: string[];
  estimatedHours: number;
  badge: {
    name: string;
    icon: typeof Trophy;
    color: string;
  };
}

const learningPaths: LearningPath[] = [
  {
    id: "annual-required",
    name: "Annual Compliance Certification",
    description: "Required annual training for GDPR, CCPA, HIPAA compliance",
    icon: Award,
    color: "text-red-500",
    modules: ["annual-privacy-2026", "security-awareness-essentials"],
    estimatedHours: 2,
    badge: {
      name: "Compliance Certified 2026",
      icon: Award,
      color: "bg-red-500",
    },
  },
  {
    id: "privacy-professional",
    name: "Privacy Professional Track",
    description: "privacy training for DPOs, privacy officers, and compliance",
    icon: FileText,
    color: "text-blue-500",
    modules: [
      "gdpr-comprehensive",
      "ccpa-cpra-mastery",
      "hipaa-privacy-security",
      "dsar-handling-mastery",
    ],
    estimatedHours: 6,
    badge: {
      name: "Privacy Professional",
      icon: Trophy,
      color: "bg-blue-500",
    },
  },
  {
    id: "security-specialist",
    name: "Security Specialist Track",
    description: "Advanced security training covering incident response, vendor management,",
    icon: Shield,
    color: "text-green-500",
    modules: [
      "security-awareness-essentials",
      "incident-response-privacy",
      "vendor-privacy-management",
      "privacy-by-design",
    ],
    estimatedHours: 5,
    badge: {
      name: "Security Specialist",
      icon: Shield,
      color: "bg-green-500",
    },
  },
  {
    id: "web3-specialist",
    name: "Web3 Privacy Specialist",
    description: "Specialized training for blockchain privacy, crypto-shredding, and DeFi",
    icon: Zap,
    color: "text-purple-500",
    modules: [
      "blockchain-privacy-fundamentals",
      "crypto-shredding-implementation",
      "defi-compliance",
      "nft-digital-asset-privacy",
    ],
    estimatedHours: 5,
    badge: {
      name: "Web3 Privacy Expert",
      icon: Zap,
      color: "bg-purple-500",
    },
  },
];

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  progress: number;
  status: "not_started" | "in_progress" | "completed";
  completedAt?: string;
  score?: number;
  dueDate?: string;
  icon: typeof Shield;
}

interface BadgeData {
  id: string;
  title: string;
  description: string;
  icon: typeof Trophy;
  category: string;
  points: number;
  unlocked: boolean;
  unlockedAt?: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  questions: number;
  duration: number;
  score?: number;
  attempts: number;
  maxAttempts: number;
  passScore: number;
  status: "not_attempted" | "passed" | "failed";
  lastAttemptAt?: string;
}

interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  coursesCompleted: number;
  totalCourses: number;
  hoursCompleted: number;
  badgesEarned: number;
  streak: number;
  rank: number;
}

interface TrainingStats {
  totalModules: number;
  completedModules: number;
  inProgressModules: number;
  averageScore: number;
  totalHoursCompleted: number;
  totalHoursAvailable: number;
  completionRate: number;
}

const categories = ["All", "Privacy Basics", "GDPR", "SOC 2", "Blockchain"];

const categoryInfo = {
  onboarding: { label: "Onboarding", color: "blue" },
  compliance: { label: "Compliance", color: "emerald" },
  training: { label: "Training", color: "purple" },
  audit: { label: "Audit", color: "amber" },
};

function getIconForCategory(category: string): typeof Shield {
  const categoryIcons: Record<string, typeof Shield> = {
    "Privacy Basics": Shield,
    GDPR: FileText,
    "SOC 2": ClipboardCheck,
    Blockchain: Zap,
    Security: Lock,
    Compliance: Target,
  };
  return categoryIcons[category] || BookOpen;
}

function getDifficultyFromDuration(duration: number): "beginner" | "intermediate" | "advanced" {
  if (duration <= 60) return "beginner";
  if (duration <= 120) return "intermediate";
  return "advanced";
}

function getDifficultyBadge(difficulty: string) {
  switch (difficulty) {
    case "beginner":
      return (
        <Badge
          variant="outline"
          className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
        >
          Beginner
        </Badge>
      );
    case "intermediate":
      return (
        <Badge
          variant="outline"
          className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        >
          Intermediate
        </Badge>
      );
    case "advanced":
      return (
        <Badge
          variant="outline"
          className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
        >
          Advanced
        </Badge>
      );
    default:
      return null;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return (
        <Badge
          variant="outline"
          className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Completed
        </Badge>
      );
    case "in_progress":
      return (
        <Badge
          variant="outline"
          className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        >
          {" "}
          <Clock className="h-3 w-3 mr-1" /> In Progress
        </Badge>
      );
    case "passed":
      return (
        <Badge
          variant="outline"
          className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Passed
        </Badge>
      );
    case "failed":
      return (
        <Badge
          variant="outline"
          className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Failed
        </Badge>
      );
    default:
      return <Badge variant="secondary">Not Started</Badge>;
  }
}

function CourseCardSkeleton() {
  return (
    <Card>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex gap-4">
          {" "}
          <Skeleton className="h-12 w-12 rounded-lg shrink-0" />{" "}
          <div className="flex-1 space-y-3">
            {" "}
            <Skeleton className="h-5 w-3/4" /> <Skeleton className="h-4 w-full" />{" "}
            <div className="flex gap-2">
              {" "}
              <Skeleton className="h-6 w-16" /> <Skeleton className="h-6 w-20" />{" "}
            </div>{" "}
            <Skeleton className="h-2 w-full" />{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function CourseCard({
  course,
  onStartCourse,
  onContinueCourse,
  onReviewCourse,
  onDownloadCertificate,
  isStarting,
}: {
  course: Course;
  onStartCourse?: (courseId: string) => void;
  onContinueCourse?: (courseId: string) => void;
  onReviewCourse?: (courseId: string) => void;
  onDownloadCertificate?: (courseId: string) => void;
  isStarting?: boolean;
}) {
  const IconComponent = course.icon;
  const isOverdue =
    course.dueDate &&
    isPast(new Date(course.dueDate)) &&
    !isToday(new Date(course.dueDate)) &&
    course.status !== "completed";
  const isDueToday =
    course.dueDate && isToday(new Date(course.dueDate)) && course.status !== "completed";

  return (
    <Card data-testid={`course-card-${course.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex gap-4">
          {" "}
          <div className="p-3 rounded-lg bg-primary/10 shrink-0">
            {" "}
            <IconComponent className="h-6 w-6 text-primary" />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
              {" "}
              <h3 className="font-semibold" data-testid={`course-title-${course.id}`}>
                {course.title}
              </h3>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {isOverdue && (
                  <Badge variant="destructive" className="text-xs">
                    {" "}
                    <AlertTriangle className="h-3 w-3 mr-1" /> Overdue
                  </Badge>
                )}
                {isDueToday && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0"
                  >
                    {" "}
                    <Calendar className="h-3 w-3 mr-1" /> Due Today
                  </Badge>
                )}
                {getStatusBadge(course.status)}
              </div>{" "}
            </div>{" "}
            <p className="text-sm text-muted-foreground mb-3">{course.description}</p>{" "}
            <div className="flex flex-wrap items-center gap-3 mb-3 text-sm">
              {" "}
              <span className="flex items-center gap-1 text-muted-foreground">
                {" "}
                <Clock className="h-3 w-3" /> {course.duration} min
              </span>{" "}
              <Badge variant="outline">{course.category}</Badge>{" "}
              {getDifficultyBadge(course.difficulty)}
              {course.dueDate && course.status !== "completed" && !isOverdue && !isDueToday && (
                <span className="text-xs text-muted-foreground">
                  {" "}
                  <Calendar className="h-3 w-3 inline mr-1" /> Due{" "}
                  {format(new Date(course.dueDate), "MMM d")}
                </span>
              )}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <div className="flex items-center justify-between text-sm">
                {" "}
                <span className="text-muted-foreground">Progress</span>{" "}
                <span className="font-medium">{course.progress}%</span>{" "}
              </div>{" "}
              <Progress
                value={course.progress}
                className="h-2"
                data-testid={`progress-course-${course.id}`}
              />{" "}
            </div>{" "}
            <div className="mt-4 flex flex-wrap gap-2">
              {" "}
              <Button
                size="sm"
                variant={course.status === "completed" ? "outline" : "default"}
                disabled={isStarting}
                onClick={() => {
                  if (course.status === "not_started" && onStartCourse) {
                    onStartCourse(course.id);
                  } else if (course.status === "in_progress" && onContinueCourse) {
                    onContinueCourse(course.id);
                  } else if (course.status === "completed" && onReviewCourse) {
                    onReviewCourse(course.id);
                  }
                }}
                data-testid={`button-${course.status === "completed" ? "review" : course.status === "in_progress" ? "continue" : "start"}-${course.id}`}
              >
                {" "}
                {isStarting ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : course.status === "completed" ? (
                  <>Review Course</>
                ) : course.status === "in_progress" ? (
                  <>
                    {" "}
                    <Play className="h-4 w-4 mr-1" /> Continue
                  </>
                ) : (
                  <>
                    {" "}
                    <Play className="h-4 w-4 mr-1" /> Start Course
                  </>
                )}
              </Button>{" "}
              {course.status === "completed" &&
                course.score &&
                course.score >= 80 &&
                onDownloadCertificate && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onDownloadCertificate(course.id)}
                    data-testid={`button-download-cert-${course.id}`}
                  >
                    {" "}
                    <Download className="h-4 w-4 mr-1" /> Certificate
                  </Button>
                )}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function BadgeCard({ badge }: { badge: BadgeData }) {
  const IconComponent = badge.icon;
  const category = categoryInfo[badge.category as keyof typeof categoryInfo];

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

  const colors = colorClasses[category?.color as keyof typeof colorClasses] || colorClasses.blue;

  return (
    <Card
      className={`transition-all ${badge.unlocked ? "" : "opacity-50 grayscale"}`}
      data-testid={`badge-card-${badge.id}`}
    >
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex gap-4">
          {" "}
          <div
            className={`flex items-center justify-center w-14 h-14 rounded-xl shrink-0 ${badge.unlocked ? colors.icon : "bg-muted"}`}
          >
            {" "}
            {badge.unlocked ? (
              <IconComponent className="w-7 h-7" />
            ) : (
              <Lock className="w-6 h-6 text-muted-foreground" />
            )}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
              {" "}
              <h3 className="font-semibold" data-testid={`badge-title-${badge.id}`}>
                {" "}
                {badge.title}
              </h3>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {badge.unlocked && (
                  <Badge
                    variant="outline"
                    className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                  >
                    {" "}
                    <CheckCircle className="w-3 h-3 mr-1" /> Unlocked
                  </Badge>
                )}
                <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
                  {" "}
                  {category?.label}
                </Badge>{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-sm text-muted-foreground mb-2">{badge.description}</p>{" "}
            <div className="flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-1 text-sm">
                {" "}
                <Star
                  className={`w-4 h-4 ${badge.unlocked ? "text-amber-500" : "text-muted-foreground"}`}
                />{" "}
                <span
                  className={`font-medium ${badge.unlocked ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}
                >
                  {" "}
                  {badge.points} points
                </span>{" "}
              </div>{" "}
              {badge.unlocked && badge.unlockedAt && (
                <span className="text-xs text-muted-foreground">
                  {" "}
                  Unlocked {new Date(badge.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function QuizCard({
  quiz,
  onStartQuiz,
  onRetakeQuiz,
  isSubmitting,
}: {
  quiz: Quiz;
  onStartQuiz?: (quizId: string) => void;
  onRetakeQuiz?: (quizId: string) => void;
  isSubmitting?: boolean;
}) {
  const canRetake = quiz.status === "failed" && quiz.attempts < quiz.maxAttempts;

  return (
    <Card data-testid={`quiz-card-${quiz.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
          {" "}
          <h3 className="font-semibold" data-testid={`quiz-title-${quiz.id}`}>
            {quiz.title}
          </h3>{" "}
          {getStatusBadge(quiz.status)}
        </div>{" "}
        <p className="text-sm text-muted-foreground mb-3">{quiz.description}</p>{" "}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-sm">
          {" "}
          <span className="flex items-center gap-1 text-muted-foreground">
            {" "}
            <FileText className="h-3 w-3" /> {quiz.questions} questions
          </span>{" "}
          <span className="flex items-center gap-1 text-muted-foreground">
            {" "}
            <Clock className="h-3 w-3" /> {quiz.duration} min
          </span>{" "}
          <Badge variant="outline">{quiz.category}</Badge>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <div className="space-y-1">
            {" "}
            {quiz.score !== undefined && (
              <div className="flex items-center gap-2">
                {" "}
                <span className="text-sm text-muted-foreground">Score:</span>{" "}
                <span
                  className={`font-semibold ${quiz.score >= quiz.passScore ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                >
                  {" "}
                  {quiz.score}%
                </span>{" "}
                <span className="text-sm text-muted-foreground">
                  (pass: {quiz.passScore}%)
                </span>{" "}
              </div>
            )}
            <div className="text-sm text-muted-foreground">
              {" "}
              Attempts: {quiz.attempts}/{quiz.maxAttempts}
            </div>{" "}
          </div>{" "}
          <div className="flex gap-2">
            {" "}
            {canRetake && (
              <Button
                size="sm"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onRetakeQuiz?.(quiz.id)}
                data-testid={`button-retake-${quiz.id}`}
              >
                {" "}
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4 mr-1" />
                )}
                Retake
              </Button>
            )}
            {quiz.status === "not_attempted" && (
              <Button
                size="sm"
                disabled={isSubmitting}
                onClick={() => onStartQuiz?.(quiz.id)}
                data-testid={`button-start-quiz-${quiz.id}`}
              >
                {" "}
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-1" />
                )}
                Start Quiz
              </Button>
            )}
            {quiz.status === "passed" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onStartQuiz?.(quiz.id)}
                data-testid={`button-view-results-${quiz.id}`}
              >
                {" "}
                View Results
              </Button>
            )}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function computeBadgesFromProgress(
  courses: Course[],
  quizAttempts: TrainingQuizAttempt[],
): BadgeData[] {
  const completedCourses = courses.filter((c) => c.status === "completed");
  const passedQuizzes = quizAttempts.filter((q) => q.passed);
  const completedByCategory: Record<string, number> = {};

  completedCourses.forEach((c) => {
    completedByCategory[c.category] = (completedByCategory[c.category] || 0) + 1;
  });

  const badges: BadgeData[] = [
    {
      id: "first-course",
      title: "First Steps",
      description: "Complete your first training course",
      icon: GraduationCap,
      category: "onboarding",
      points: 25,
      unlocked: completedCourses.length >= 1,
      unlockedAt: completedCourses.length >= 1 ? completedCourses[0]?.completedAt : undefined,
    },
    {
      id: "privacy-pro",
      title: "Privacy Professional",
      description: "Complete all Privacy Basics courses",
      icon: Shield,
      category: "compliance",
      points: 100,
      unlocked: (completedByCategory["Privacy Basics"] || 0) >= 3,
    },
    {
      id: "gdpr-expert",
      title: "GDPR Expert",
      description: "Complete all GDPR training modules",
      icon: FileText,
      category: "compliance",
      points: 150,
      unlocked: (completedByCategory["GDPR"] || 0) >= 2,
    },
    {
      id: "audit-ready",
      title: "Audit Ready",
      description: "Complete SOC 2 preparation training",
      icon: ClipboardCheck,
      category: "audit",
      points: 200,
      unlocked: (completedByCategory["SOC 2"] || 0) >= 3,
    },
    {
      id: "blockchain-pioneer",
      title: "Blockchain Pioneer",
      description: "Complete blockchain privacy fundamentals",
      icon: Zap,
      category: "training",
      points: 175,
      unlocked: (completedByCategory["Blockchain"] || 0) >= 1,
    },
    {
      id: "quiz-master",
      title: "Quiz Master",
      description: "Pass 5 assessments with 90% or higher",
      icon: Trophy,
      category: "training",
      points: 125,
      unlocked: passedQuizzes.filter((q) => q.score >= 90).length >= 5,
    },
    {
      id: "team-player",
      title: "Team Player",
      description: "Help 3 team members with their training",
      icon: Users,
      category: "onboarding",
      points: 75,
      unlocked: false,
    },
    {
      id: "streak-keeper",
      title: "Streak Keeper",
      description: "Maintain a 7-day learning streak",
      icon: Star,
      category: "training",
      points: 50,
      unlocked: false,
    },
    {
      id: "completionist",
      title: "Completionist",
      description: "Complete all available training courses",
      icon: Crown,
      category: "training",
      points: 500,
      unlocked: completedCourses.length >= courses.length && courses.length > 0,
    },
    {
      id: "global-expert",
      title: "Global Expert",
      description: "Complete training for 3+ jurisdictions",
      icon: Globe,
      category: "compliance",
      points: 250,
      unlocked: Object.keys(completedByCategory).length >= 3,
    },
  ];

  return badges;
}

function computeQuizzesFromModules(
  modules: TrainingModule[],
  quizAttempts: TrainingQuizAttempt[],
): Quiz[] {
  const attemptsByModule: Record<string, TrainingQuizAttempt[]> = {};
  quizAttempts.forEach((attempt) => {
    if (!attemptsByModule[attempt.moduleId]) {
      attemptsByModule[attempt.moduleId] = [];
    }
    attemptsByModule[attempt.moduleId].push(attempt);
  });

  return modules.map((module) => {
    const moduleAttempts = attemptsByModule[module.id] || [];
    const latestAttempt = moduleAttempts.sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    )[0];

    let status: "not_attempted" | "passed" | "failed" = "not_attempted";
    if (latestAttempt) {
      status = latestAttempt.passed ? "passed" : "failed";
    }

    const category = module.title.includes("GDPR")
      ? "GDPR"
      : module.title.includes("SOC")
        ? "SOC 2"
        : module.title.includes("Blockchain") || module.title.includes("DeFi")
          ? "Blockchain"
          : "Privacy Basics";

    return {
      id: module.id,
      title: `${module.title} Assessment`,
      description: `Test your understanding of${module.title}`,
      category,
      questions: 20,
      duration: Math.ceil((module.duration || 60) / 3),
      score: latestAttempt?.score,
      attempts: moduleAttempts.length,
      maxAttempts: 3,
      passScore: 80,
      status,
      lastAttemptAt: latestAttempt?.createdAt?.toString(),
    };
  });
}

export default function TrainingCenter() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("learning-paths");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeQuizModuleId, setActiveQuizModuleId] = useState<string | null>(null);
  const [activeQuizModuleTitle, setActiveQuizModuleTitle] = useState<string>("");
  const { toast } = useToast();

  const {
    data: modulesData,
    isLoading: modulesLoading,
    isError: isErrorModules,
  } = useQuery<TrainingModule[]>({
    queryKey: ["/api/training/modules"],
  });
  const modules = asArray<TrainingModule>(modulesData);

  const {
    data: userProgressData,
    isLoading: progressLoading,
    isError: isErrorProgress,
  } = useQuery<TrainingProgressItem[]>({
    queryKey: ["/api/training/progress"],
  });
  const userProgress = asArray<TrainingProgressItem>(userProgressData);

  const { data: stats } = useQuery<TrainingStats>({
    queryKey: ["/api/training/stats"],
  });

  const { data: allProgressRaw } = useQuery<
    | {
        data: Array<{
          id: string;
          userId: string;
          moduleId: string;
          status: string;
          score: number | null;
          completedAt: string | null;
          user?: { firstName?: string; lastName?: string; username?: string };
        }>;
        pagination?: any;
      }
    | Array<{
        id: string;
        userId: string;
        moduleId: string;
        status: string;
        score: number | null;
        completedAt: string | null;
        user?: { firstName?: string; lastName?: string; username?: string };
      }>
  >({
    queryKey: ["/api/training/progress/all"],
  });
  const allProgress = Array.isArray(allProgressRaw) ? allProgressRaw : (allProgressRaw?.data ?? []);

  const startCourseMutation = useMutation({
    mutationFn: async (moduleId: string) => {
      const response = await apiRequest("POST", "/api/training/progress", {
        moduleId,
        status: "in_progress",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/training/stats"] });
      toast({
        title: "Course Started",
        description: "Good luck with your training!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start course",
        variant: "destructive",
      });
    },
  });

  const seedModulesMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/training/modules/seed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training/modules"] });
      toast({
        title: "Training Modules Created",
        description: "Training modules have been seeded based on your",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to seed training modules",
        variant: "destructive",
      });
    },
  });

  const handleDownloadCertificate = async (moduleId: string) => {
    try {
      const response = await fetch(`/api/training/certificate/${moduleId}`, {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate certificate");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `halogate-certificate-${moduleId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Certificate Downloaded",
        description: "Your completion certificate has been downloaded.",
      });
    } catch (error: any) {
      toast({
        title: "Download Failed",
        description: error.message || "Failed to download certificate",
        variant: "destructive",
      });
    }
  };

  const progressByModule: Record<string, TrainingProgressItem> = {};
  userProgress.forEach((p) => {
    progressByModule[p.moduleId] = p;
  });

  const courses: Course[] = modules.map((module) => {
    const progress = progressByModule[module.id];
    const category = module.title.includes("GDPR")
      ? "GDPR"
      : module.title.includes("SOC")
        ? "SOC 2"
        : module.title.includes("Blockchain") || module.title.includes("DeFi")
          ? "Blockchain"
          : "Privacy Basics";

    return {
      id: module.id,
      title: module.title,
      description: module.description || "",
      category,
      duration: module.duration || 60,
      difficulty: getDifficultyFromDuration(module.duration || 60),
      progress:
        progress?.status === "completed" ? 100 : progress?.status === "in_progress" ? 50 : 0,
      status: (progress?.status as "not_started" | "in_progress" | "completed") || "not_started",
      completedAt: progress?.completedAt?.toString(),
      score: progress?.score ?? undefined,
      dueDate: progress?.dueDate?.toString(),
      icon: getIconForCategory(category),
    };
  });

  const quizAttempts: TrainingQuizAttempt[] = [];
  const badges = computeBadgesFromProgress(courses, quizAttempts);
  const quizzes = computeQuizzesFromModules(modules, quizAttempts);

  const teamMembers: TeamMember[] = [];
  const userProgressMap: Record<
    string,
    {
      completed: number;
      total: number;
      hours: number;
      name: string;
    }
  > = {};

  allProgress.forEach((p) => {
    const userId = p.userId;
    if (!userProgressMap[userId]) {
      const userName =
        p.user?.firstName && p.user?.lastName
          ? `${p.user.firstName} ${p.user.lastName}`
          : p.user?.username || "Unknown User";
      userProgressMap[userId] = { completed: 0, total: modules.length, hours: 0, name: userName };
    }
    if (p.status === "completed") {
      userProgressMap[userId].completed++;
      const module = modules.find((m) => m.id === p.moduleId);
      userProgressMap[userId].hours += (module?.duration || 60) / 60;
    }
  });

  Object.entries(userProgressMap)
    .sort((a, b) => b[1].completed - a[1].completed)
    .forEach(([userId, data], index) => {
      const initials = data.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      teamMembers.push({
        id: userId,
        name: data.name,
        initials,
        role: "Team Member",
        coursesCompleted: data.completed,
        totalCourses: data.total,
        hoursCompleted: Math.round(data.hours),
        badgesEarned: Math.floor(data.completed / 2),
        streak: 0,
        rank: index + 1,
      });
    });

  const isLoading = modulesLoading || progressLoading;

  const completedCourses = courses.filter((c) => c.status === "completed").length;
  const totalCourses = courses.length;
  const completionRate = totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0;
  const hoursCompleted =
    stats?.totalHoursCompleted ||
    Math.round(
      courses.filter((c) => c.status === "completed").reduce((acc, c) => acc + c.duration, 0) / 60,
    );
  const totalHours =
    stats?.totalHoursAvailable || Math.round(courses.reduce((acc, c) => acc + c.duration, 0) / 60);
  const badgesEarned = badges.filter((b) => b.unlocked).length;
  const totalBadges = badges.length;
  const totalPoints = badges.filter((b) => b.unlocked).reduce((acc, b) => acc + b.points, 0);

  const inProgressCourses = courses.filter((c) => c.status === "in_progress");

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const teamStats =
    teamMembers.length > 0
      ? {
          avgCompletion: Math.round(
            teamMembers.reduce(
              (acc, m) => acc + (m.coursesCompleted / Math.max(m.totalCourses, 1)) * 100,
              0,
            ) / teamMembers.length,
          ),
          totalHours: teamMembers.reduce((acc, m) => acc + m.hoursCompleted, 0),
          totalBadges: teamMembers.reduce((acc, m) => acc + m.badgesEarned, 0),
        }
      : {
          avgCompletion: 0,
          totalHours: 0,
          totalBadges: 0,
        };

  const getPathProgress = (path: LearningPath) => {
    const pathCourses = courses.filter((c) => path.modules.includes(c.id));
    const completed = pathCourses.filter((c) => c.status === "completed").length;
    return {
      completed,
      total: pathCourses.length || path.modules.length,
      percentage:
        (pathCourses.length || path.modules.length) > 0
          ? Math.round((completed / (pathCourses.length || path.modules.length)) * 100)
          : 0,
    };
  };

  const earnedPathBadges = useMemo(() => {
    return learningPaths
      .filter((path) => getPathProgress(path).percentage === 100)
      .map((path) => ({
        id: path.id,
        name: path.badge.name,
        earnedAt: new Date().toISOString(),
        pathId: path.id,
      }));
  }, [courses]);

  const upcomingDeadlines = courses
    .filter((c) => c.dueDate && c.status !== "completed")
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

  const handleStartCourse = (courseId: string) => {
    startCourseMutation.mutate(courseId);
  };

  const handleContinueCourse = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (course) {
      setActiveQuizModuleId(courseId);
      setActiveQuizModuleTitle(course.title);
    }
  };

  const handleReviewCourse = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (course) {
      setActiveQuizModuleId(courseId);
      setActiveQuizModuleTitle(course.title);
    }
  };

  return (
    <div className="space-y-6" data-testid="training-center-page">
      {" "}
      <PageBreadcrumb className="mb-4" />{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="text-page-title"
          >
            {" "}
            <GraduationCap className="h-8 w-8 text-primary" /> Training Center
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            compliance training and certification platform
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <GriotActionButton
            actionId="training.recommend"
            label="Recommend training"
            context={{ module: "training" }}
          />{" "}
          {user?.role === "admin" && courses.length === 0 && (
            <Button
              onClick={() => seedModulesMutation.mutate()}
              disabled={seedModulesMutation.isPending}
              data-testid="button-seed-training"
            >
              {" "}
              {seedModulesMutation.isPending ? "Creating..." : "Seed Training Modules"}
            </Button>
          )}
          {completionRate === 100 &&
            courses.filter((c) => c.status === "completed" && c.score && c.score >= 80).length >
              0 && (
              <Button
                variant="default"
                onClick={() => {
                  const completedCourse = courses.find(
                    (c) => c.status === "completed" && c.score && c.score >= 80,
                  );
                  if (completedCourse) {
                    handleDownloadCertificate(completedCourse.id);
                  }
                }}
                data-testid="button-download-certificate"
              >
                {" "}
                <Award className="h-4 w-4 mr-2" /> Download Certificate
              </Button>
            )}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="metric-completion-rate">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <Target className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div className="flex-1">
                {" "}
                <p className="text-sm text-muted-foreground">Completion Rate</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="value-completion-rate">
                    {completionRate}%
                  </p>
                )}
              </div>{" "}
            </div>{" "}
            <Progress value={completionRate} className="h-2 mt-3" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="metric-hours-completed">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-500/10">
                {" "}
                <Clock className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Hours Completed</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="value-hours-completed">
                    {" "}
                    {hoursCompleted}h{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      / {totalHours}h
                    </span>{" "}
                  </p>
                )}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="metric-badges-earned">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <Trophy className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Badges Earned</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="value-badges-earned">
                    {" "}
                    {badgesEarned}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      / {totalBadges}
                    </span>{" "}
                  </p>
                )}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="metric-total-points">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <Star className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Points</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="value-total-points">
                    {totalPoints}
                  </p>
                )}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {earnedPathBadges.length > 0 && (
        <Card data-testid="card-certifications">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Trophy className="h-5 w-5 text-amber-500" /> Your Certifications
            </CardTitle>{" "}
            <CardDescription>Badges earned by completing learning paths</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex flex-wrap gap-3">
              {" "}
              {earnedPathBadges.map((badge) => {
                const path = learningPaths.find((p) => p.id === badge.pathId);
                const BadgeIcon = path?.badge.icon || Award;
                return (
                  <div
                    key={badge.id}
                    className="flex items-center gap-2 p-3 rounded-lg border bg-card"
                    data-testid={`badge-earned-${badge.id}`}
                  >
                    {" "}
                    <div className={`p-2 rounded-full ${path?.badge.color || "bg-primary"}`}>
                      {" "}
                      <BadgeIcon className="h-4 w-4 text-white" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium text-sm">{badge.name}</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        Earned {format(new Date(badge.earnedAt), "MMM d, yyyy")}
                      </p>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {" "}
        <TabsList className="grid w-full grid-cols-6" data-testid="tabs-training-center">
          {" "}
          <TabsTrigger value="learning-paths" data-testid="tab-learning-paths">
            {" "}
            <Target className="h-4 w-4 mr-2" /> Learning Paths
          </TabsTrigger>{" "}
          <TabsTrigger value="my-training" data-testid="tab-my-training">
            {" "}
            <BookOpen className="h-4 w-4 mr-2" /> My Training
          </TabsTrigger>{" "}
          <TabsTrigger value="all-courses" data-testid="tab-all-courses">
            {" "}
            <GraduationCap className="h-4 w-4 mr-2" /> All Courses
          </TabsTrigger>{" "}
          <TabsTrigger value="achievements" data-testid="tab-achievements">
            {" "}
            <Trophy className="h-4 w-4 mr-2" /> Achievements
          </TabsTrigger>{" "}
          <TabsTrigger value="quizzes" data-testid="tab-quizzes">
            {" "}
            <ClipboardCheck className="h-4 w-4 mr-2" /> Quizzes
          </TabsTrigger>{" "}
          <TabsTrigger value="team-progress" data-testid="tab-team-progress">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Team Progress
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent
          value="learning-paths"
          className="space-y-4"
          data-testid="content-learning-paths"
        >
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {learningPaths.map((path) => {
              const pathProgress = getPathProgress(path);
              const PathIcon = path.icon;
              const isComplete = pathProgress.percentage === 100;

              return (
                <Card key={path.id} className="flex flex-col" data-testid={`card-path-${path.id}`}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-start justify-between gap-2">
                      {" "}
                      <div className={`p-3 rounded-lg bg-muted ${path.color}`}>
                        {" "}
                        <PathIcon className="h-6 w-6" />{" "}
                      </div>{" "}
                      {isComplete ? (
                        <Badge className="bg-green-500">
                          {" "}
                          <Trophy className="h-3 w-3 mr-1" /> Completed
                        </Badge>
                      ) : pathProgress.completed > 0 ? (
                        <Badge
                          variant="outline"
                          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
                        >
                          {" "}
                          In Progress
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          {" "}
                          <Lock className="h-3 w-3 mr-1" /> Not Started
                        </Badge>
                      )}
                    </div>{" "}
                    <CardTitle className="text-lg mt-3">{path.name}</CardTitle>{" "}
                    <CardDescription>{path.description}</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="flex-1 flex flex-col justify-end">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">
                          {" "}
                          <Clock className="h-3 w-3 inline mr-1" /> {path.estimatedHours}h estimated
                        </span>{" "}
                        <span className="font-medium">
                          {pathProgress.completed}/{pathProgress.total} modules
                        </span>{" "}
                      </div>{" "}
                      <Progress
                        value={pathProgress.percentage}
                        className="h-2"
                        data-testid={`progress-path-${path.id}`}
                      />{" "}
                      {isComplete && (
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
                          {" "}
                          <Award className="h-4 w-4 text-green-600" />{" "}
                          <span className="text-sm text-green-700 dark:text-green-400">
                            {" "}
                            Badge: {path.badge.name}
                          </span>{" "}
                        </div>
                      )}
                      <Button
                        variant={isComplete ? "outline" : "default"}
                        className="w-full"
                        onClick={() => setActiveTab("all-courses")}
                        data-testid={`button-view-path-${path.id}`}
                      >
                        {" "}
                        {isComplete ? "Review Modules" : "Start Learning"}
                        <ChevronRight className="h-4 w-4 ml-2" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
          {upcomingDeadlines.length > 0 && (
            <Card data-testid="card-upcoming-deadlines">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Calendar className="h-5 w-5 text-amber-500" /> Upcoming Deadlines
                </CardTitle>{" "}
                <CardDescription>Courses with due dates</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  {upcomingDeadlines.slice(0, 5).map((course) => {
                    const isOverdue =
                      isPast(new Date(course.dueDate!)) && !isToday(new Date(course.dueDate!));
                    const isDueToday = isToday(new Date(course.dueDate!));
                    return (
                      <div
                        key={course.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border ${
                          isOverdue
                            ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900"
                            : isDueToday
                              ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900"
                              : ""
                        }`}
                        data-testid={`deadline-item-${course.id}`}
                      >
                        {" "}
                        <div className="flex-1">
                          {" "}
                          <p className="font-medium">{course.title}</p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {isOverdue ? "Overdue - " : isDueToday ? "Due Today - " : "Due "}
                            {format(new Date(course.dueDate!), "MMM d, yyyy")}
                          </p>{" "}
                        </div>{" "}
                        {isOverdue && <AlertTriangle className="h-5 w-5 text-red-500" />}
                        <Button
                          size="sm"
                          onClick={() => handleStartCourse(course.id)}
                          data-testid={`button-start-deadline-${course.id}`}
                        >
                          {" "}
                          Start Now
                        </Button>{" "}
                      </div>
                    );
                  })}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </TabsContent>{" "}
        <TabsContent value="my-training" className="space-y-6" data-testid="content-my-training">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Play className="h-5 w-5" /> Continue Learning
              </CardTitle>{" "}
              <CardDescription>Pick up where you left off</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              {isLoading ? (
                <>
                  {" "}
                  <CourseCardSkeleton /> <CourseCardSkeleton />{" "}
                </>
              ) : inProgressCourses.length > 0 ? (
                inProgressCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onContinueCourse={handleContinueCourse}
                    onDownloadCertificate={handleDownloadCertificate}
                  />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No courses in progress. Start a new course below!</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-500" /> Recently Completed
              </CardTitle>{" "}
              <CardDescription>Courses you have finished</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              {isLoading ? (
                <CourseCardSkeleton />
              ) : courses.filter((c) => c.status === "completed").length > 0 ? (
                courses
                  .filter((c) => c.status === "completed")
                  .slice(0, 3)
                  .map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onReviewCourse={handleReviewCourse}
                      onDownloadCertificate={handleDownloadCertificate}
                    />
                  ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No completed courses yet. Keep learning!</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5" /> Recommended for You
              </CardTitle>{" "}
              <CardDescription>Based on your learning path</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              {isLoading ? (
                <>
                  {" "}
                  <CourseCardSkeleton /> <CourseCardSkeleton />{" "}
                </>
              ) : courses.filter((c) => c.status === "not_started").length > 0 ? (
                courses
                  .filter((c) => c.status === "not_started")
                  .slice(0, 3)
                  .map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onStartCourse={handleStartCourse}
                      onDownloadCertificate={handleDownloadCertificate}
                      isStarting={startCourseMutation.isPending}
                    />
                  ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>You have started all available courses!</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="all-courses" className="space-y-4" data-testid="content-all-courses">
          {" "}
          <div className="flex flex-wrap items-center gap-4">
            {" "}
            <div className="relative flex-1 max-w-md">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-courses"
              />{" "}
            </div>{" "}
            <div className="flex gap-2 flex-wrap">
              {" "}
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  data-testid={`button-filter-${category.toLowerCase().replace(" ", "-")}`}
                >
                  {" "}
                  {category}
                </Button>
              ))}
            </div>{" "}
          </div>{" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {isLoading ? (
              <>
                {" "}
                <CourseCardSkeleton /> <CourseCardSkeleton /> <CourseCardSkeleton />{" "}
                <CourseCardSkeleton />{" "}
              </>
            ) : (
              filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onStartCourse={handleStartCourse}
                  onContinueCourse={handleContinueCourse}
                  onReviewCourse={handleReviewCourse}
                  onDownloadCertificate={handleDownloadCertificate}
                  isStarting={startCourseMutation.isPending}
                />
              ))
            )}
          </div>{" "}
          {!isLoading && filteredCourses.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No courses found matching your criteria</p>{" "}
              {user?.role === "admin" && courses.length === 0 && (
                <Button
                  className="mt-4"
                  onClick={() => seedModulesMutation.mutate()}
                  disabled={seedModulesMutation.isPending}
                  data-testid="button-seed-training-empty"
                >
                  {" "}
                  {seedModulesMutation.isPending ? "Creating..." : "Seed Training Modules"}
                </Button>
              )}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="achievements" className="space-y-6" data-testid="content-achievements">
          {" "}
          <Card>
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
                    {isLoading ? (
                      <Skeleton className="h-9 w-16" />
                    ) : (
                      <p className="text-3xl font-bold" data-testid="value-achievement-points">
                        {totalPoints}
                      </p>
                    )}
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
                      <span className="font-semibold">
                        Level {Math.floor(totalPoints / 100) + 1}
                      </span>{" "}
                    </div>{" "}
                    <span className="text-sm text-muted-foreground">
                      {100 - (totalPoints % 100)} to next
                    </span>{" "}
                  </div>{" "}
                  <Progress
                    value={totalPoints % 100}
                    className="h-3"
                    data-testid="progress-level"
                  />{" "}
                  <p className="text-xs text-muted-foreground text-center">
                    Progress to Level {Math.floor(totalPoints / 100) + 2}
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
                        {badgesEarned}/{totalBadges}
                      </span>{" "}
                    </div>{" "}
                    <span className="text-sm text-muted-foreground">
                      {totalBadges > 0 ? Math.round((badgesEarned / totalBadges) * 100) : 0}%
                      complete
                    </span>{" "}
                  </div>{" "}
                  <Progress
                    value={totalBadges > 0 ? (badgesEarned / totalBadges) * 100 : 0}
                    className="h-3"
                  />{" "}
                  <p className="text-xs text-muted-foreground text-center">Badges Unlocked</p>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {badges
              .sort((a, b) => {
                if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
                return b.points - a.points;
              })
              .map((badge) => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="quizzes" className="space-y-4" data-testid="content-quizzes">
          {" "}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            {" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-green-500/10">
                    {" "}
                    <CheckCircle className="h-5 w-5 text-green-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Passed</p>{" "}
                    {isLoading ? (
                      <Skeleton className="h-8 w-8" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="value-quizzes-passed">
                        {" "}
                        {quizzes.filter((q) => q.status === "passed").length}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-red-500/10">
                    {" "}
                    <AlertTriangle className="h-5 w-5 text-red-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Need Retake</p>{" "}
                    {isLoading ? (
                      <Skeleton className="h-8 w-8" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="value-quizzes-failed">
                        {" "}
                        {quizzes.filter((q) => q.status === "failed").length}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    {" "}
                    <ClipboardCheck className="h-5 w-5 text-blue-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Available</p>{" "}
                    {isLoading ? (
                      <Skeleton className="h-8 w-8" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="value-quizzes-available">
                        {" "}
                        {quizzes.filter((q) => q.status === "not_attempted").length}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            {isLoading ? (
              <>
                {" "}
                <CourseCardSkeleton /> <CourseCardSkeleton />{" "}
              </>
            ) : quizzes.length > 0 ? (
              quizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onStartQuiz={(quizId) => {
                    setActiveQuizModuleId(quizId);
                    const module = modules.find((m) => m.id === quizId);
                    setActiveQuizModuleTitle(module?.title || "Quiz");
                  }}
                  onRetakeQuiz={(quizId) => {
                    setActiveQuizModuleId(quizId);
                    const module = modules.find((m) => m.id === quizId);
                    setActiveQuizModuleTitle(module?.title || "Quiz");
                  }}
                />
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                {" "}
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                <p>No quizzes available yet. Complete some courses first!</p>{" "}
              </div>
            )}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent
          value="team-progress"
          className="space-y-6"
          data-testid="content-team-progress"
        >
          {" "}
          <div className="grid gap-4 md:grid-cols-3">
            {" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-primary/10">
                    {" "}
                    <TrendingUp className="h-5 w-5 text-primary" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Avg. Completion</p>{" "}
                    <p className="text-2xl font-bold" data-testid="value-team-avg-completion">
                      {teamStats.avgCompletion}%
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    {" "}
                    <Clock className="h-5 w-5 text-blue-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Team Hours</p>{" "}
                    <p className="text-2xl font-bold" data-testid="value-team-total-hours">
                      {teamStats.totalHours}h
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-amber-500/10">
                    {" "}
                    <Trophy className="h-5 w-5 text-amber-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Team Badges</p>{" "}
                    <p className="text-2xl font-bold" data-testid="value-team-total-badges">
                      {teamStats.totalBadges}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Medal className="h-5 w-5" /> Leaderboard
              </CardTitle>{" "}
              <CardDescription>Top performers this month</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {teamMembers.length > 0 ? (
                <Table data-testid="table-leaderboard">
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead className="w-16">Rank</TableHead> <TableHead>Member</TableHead>{" "}
                      <TableHead className="text-center">Courses</TableHead>{" "}
                      <TableHead className="text-center">Hours</TableHead>{" "}
                      <TableHead className="text-center">Badges</TableHead>{" "}
                      <TableHead>Progress</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {teamMembers.map((member) => (
                      <TableRow key={member.id} data-testid={`row-member-${member.id}`}>
                        {" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                            {" "}
                            {member.rank === 1 && <Crown className="h-4 w-4 text-amber-500" />}
                            {member.rank === 2 && <Medal className="h-4 w-4 text-gray-400" />}
                            {member.rank === 3 && <Medal className="h-4 w-4 text-amber-700" />}
                            {member.rank > 3 && (
                              <span className="text-sm font-medium">{member.rank}</span>
                            )}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <Avatar>
                              {" "}
                              <AvatarFallback>{member.initials}</AvatarFallback>{" "}
                            </Avatar>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{member.name}</p>{" "}
                              <p className="text-sm text-muted-foreground">{member.role}</p>{" "}
                            </div>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-center">
                          {" "}
                          {member.coursesCompleted}/{member.totalCourses}
                        </TableCell>{" "}
                        <TableCell className="text-center">{member.hoursCompleted}h</TableCell>{" "}
                        <TableCell className="text-center">{member.badgesEarned}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="w-full max-w-[100px]">
                            {" "}
                            <Progress
                              value={
                                member.totalCourses > 0
                                  ? (member.coursesCompleted / member.totalCourses) * 100
                                  : 0
                              }
                              className="h-2"
                            />{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No team progress data available yet</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog
        open={!!activeQuizModuleId}
        onOpenChange={(open) => !open && setActiveQuizModuleId(null)}
      >
        {" "}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <ClipboardCheck className="h-5 w-5" /> {activeQuizModuleTitle} - Assessment
            </DialogTitle>{" "}
          </DialogHeader>{" "}
          {activeQuizModuleId && (
            <TrainingQuiz
              moduleId={activeQuizModuleId}
              onComplete={() => {
                setActiveQuizModuleId(null);
                queryClient.invalidateQueries({ queryKey: ["/api/training/progress"] });
                toast({
                  title: "Training Complete + Evidence Recorded",
                  description: "Your completion has been recorded as audit evidence",
                });
              }}
              onClose={() => setActiveQuizModuleId(null)}
            />
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>
            Navigate to related training and compliance readiness tools
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/policy-workspace">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-policy-workspace"
              >
                {" "}
                <div>
                  <p className="font-medium">Policy Workspace</p>
                  <p className="text-sm text-muted-foreground">
                    Manage and update compliance policies
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/readiness-paths">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-readiness-paths"
              >
                {" "}
                <div>
                  <p className="font-medium">Compliance Journeys</p>
                  <p className="text-sm text-muted-foreground">
                    Guided paths to certification readiness
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/certification-tracking">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-certification-tracking"
              >
                {" "}
                <div>
                  <p className="font-medium">Certification Tracking</p>
                  <p className="text-sm text-muted-foreground">
                    Track team certifications and renewals
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-center">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-center"
              >
                {" "}
                <div>
                  <p className="font-medium">Audit Center</p>
                  <p className="text-sm text-muted-foreground">
                    Prepare for and manage compliance audits
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
