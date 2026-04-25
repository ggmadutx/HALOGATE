import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  GraduationCap,
  BookOpen,
  Award,
  Clock,
  CheckCircle2,
  Play,
  Star,
  Trophy,
  Target,
  Briefcase,
  Cpu,
  Settings,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";

interface Course {
  id: string;
  title: string;
  description: string;
  duration: number;
  modules: number;
  completedModules: number;
  category: "sales" | "technical" | "implementation";
  level: "beginner" | "intermediate" | "advanced";
  required: boolean;
}

interface Certification {
  id: string;
  name: string;
  track: "sales" | "technical" | "implementation";
  earnedAt: Date | null;
  expiresAt: Date | null;
  requiredCourses: string[];
  badge: string;
}

const mockCourses: Course[] = [
  {
    id: "course-001",
    title: "Halogate Platform Fundamentals",
    description: "Learn the core features and capabilities of the",
    duration: 120,
    modules: 8,
    completedModules: 8,
    category: "sales",
    level: "beginner",
    required: true,
  },
  {
    id: "course-002",
    title: "Privacy Compliance Overview",
    description: "Understanding GDPR, CCPA, and blockchain-specific regulations",
    duration: 90,
    modules: 6,
    completedModules: 6,
    category: "sales",
    level: "beginner",
    required: true,
  },
  {
    id: "course-003",
    title: "Technical Architecture Deep Dive",
    description: "Multi-tenant isolation, KMS, and cryptographic controls",
    duration: 180,
    modules: 12,
    completedModules: 7,
    category: "technical",
    level: "advanced",
    required: false,
  },
  {
    id: "course-004",
    title: "API Integration Mastery",
    description: "Learn to integrate Halogate APIs into client systems",
    duration: 150,
    modules: 10,
    completedModules: 3,
    category: "technical",
    level: "intermediate",
    required: false,
  },
  {
    id: "course-005",
    title: "Implementation Best Practices",
    description: "Project planning, deployment, and client success strategies",
    duration: 120,
    modules: 8,
    completedModules: 0,
    category: "implementation",
    level: "intermediate",
    required: false,
  },
  {
    id: "course-006",
    title: "Sales Objection Handling",
    description: "Master techniques for addressing common client concerns",
    duration: 60,
    modules: 4,
    completedModules: 4,
    category: "sales",
    level: "intermediate",
    required: false,
  },
  {
    id: "course-007",
    title: "Enterprise Integration Features",
    description: "Master 54+ connectors, workflow automation, and controls library",
    duration: 150,
    modules: 10,
    completedModules: 0,
    category: "technical",
    level: "intermediate",
    required: false,
  },
  {
    id: "course-008",
    title: "Customer Implementation Success",
    description: "Best practices for successful customer onboarding and deployment",
    duration: 90,
    modules: 6,
    completedModules: 0,
    category: "implementation",
    level: "intermediate",
    required: false,
  },
  {
    id: "course-009",
    title: "Ecosystem Synchronization",
    description: "Cross-portal events, notification systems, and health monitoring",
    duration: 120,
    modules: 8,
    completedModules: 0,
    category: "technical",
    level: "advanced",
    required: false,
  },
  {
    id: "course-010",
    title: "Platform Health Monitoring",
    description: "Tenant health dashboards, operational metrics, and alerting",
    duration: 75,
    modules: 5,
    completedModules: 0,
    category: "technical",
    level: "intermediate",
    required: false,
  },
];

const mockCertifications: Certification[] = [
  {
    id: "cert-001",
    name: "Certified Sales Partner",
    track: "sales",
    earnedAt: new Date("2024-10-15"),
    expiresAt: new Date("2025-10-15"),
    requiredCourses: ["course-001", "course-002"],
    badge: "Sales",
  },
  {
    id: "cert-002",
    name: "Technical Solutions Expert",
    track: "technical",
    earnedAt: null,
    expiresAt: null,
    requiredCourses: ["course-003", "course-004"],
    badge: "Technical",
  },
  {
    id: "cert-003",
    name: "Implementation Specialist",
    track: "implementation",
    earnedAt: null,
    expiresAt: null,
    requiredCourses: ["course-005"],
    badge: "Implementation",
  },
];

const learningPaths = [
  {
    id: "path-001",
    name: "New Partner Onboarding",
    description: "Essential training for all new partners",
    courses: ["course-001", "course-002"],
    progress: 100,
  },
  {
    id: "path-002",
    name: "Technical Mastery Track",
    description: "Deep technical knowledge for solutions architects",
    courses: ["course-003", "course-004"],
    progress: 42,
  },
  {
    id: "path-003",
    name: "Implementation Excellence",
    description: "Become certified to lead client implementations",
    courses: ["course-005", "course-008"],
    progress: 0,
  },
  {
    id: "path-004",
    name: "Enterprise Integration Specialist",
    description: "Master connectors, workflow automation, and ecosystem features",
    courses: ["course-007", "course-009", "course-010"],
    progress: 0,
  },
];

const trackIcons: Record<string, React.ElementType> = {
  sales: Briefcase,
  technical: Cpu,
  implementation: Settings,
};

const trackColors: Record<string, string> = {
  sales: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  technical: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  implementation: "bg-green-500/20 text-green-600 dark:text-green-400",
};

const levelColors: Record<string, string> = {
  beginner: "bg-green-500/20 text-green-600 dark:text-green-400",
  intermediate: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  advanced: "bg-red-500/20 text-red-600 dark:text-red-400",
};

const LMS_TOAST = {
  title: "Module Queued",
  description:
    "Your training progress has been recorded. Content will unlock as modules become available.",
};

export default function PartnerTraining() {
  const { toast } = useToast();
  const courses = mockCourses;
  const certifications = mockCertifications;
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [requestedCerts, setRequestedCerts] = useState<Set<string>>(new Set());

  const completedCourses = courses.filter((c) => c.completedModules === c.modules).length;
  const earnedCerts = certifications.filter((c) => c.earnedAt).length;
  const totalHours = courses.reduce(
    (sum, c) => sum + (c.completedModules / c.modules) * c.duration,
    0,
  );

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-training-title">
            {" "}
            Training & Certification
          </h1>{" "}
          <p className="text-muted-foreground">Develop your skills and earn partner</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-courses-completed">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <BookOpen className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-courses-completed">
                  {" "}
                  {completedCourses}/{courses.length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Courses Completed</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-certifications-earned">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <Award className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-certifications-earned">
                  {" "}
                  {earnedCerts}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Certifications Earned</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-training-hours">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-500/10">
                {" "}
                <Clock className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-training-hours">
                  {" "}
                  {Math.round(totalHours / 60)}h
                </p>{" "}
                <p className="text-sm text-muted-foreground">Training Hours</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-current-streak">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <Trophy className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-current-streak">
                  7
                </p>{" "}
                <p className="text-sm text-muted-foreground">Day Streak</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="courses" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="courses" data-testid="tab-courses">
            {" "}
            <BookOpen className="h-4 w-4 mr-2" /> Courses
          </TabsTrigger>{" "}
          <TabsTrigger value="certifications" data-testid="tab-certifications">
            {" "}
            <Award className="h-4 w-4 mr-2" /> Certifications
          </TabsTrigger>{" "}
          <TabsTrigger value="paths" data-testid="tab-paths">
            {" "}
            <Target className="h-4 w-4 mr-2" /> Learning Paths
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="courses" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {courses.map((course) => {
              const TrackIcon = trackIcons[course.category];
              const progress = Math.round((course.completedModules / course.modules) * 100);
              const isCompleted = progress === 100;

              return (
                <Card key={course.id} data-testid={`card-course-${course.id}`}>
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-start justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Badge className={trackColors[course.category]}>
                          {" "}
                          <TrackIcon className="h-3 w-3 mr-1" />{" "}
                          {course.category.charAt(0).toUpperCase() + course.category.slice(1)}
                        </Badge>{" "}
                        {course.required && (
                          <Badge variant="outline" className="text-xs">
                            Required
                          </Badge>
                        )}
                      </div>{" "}
                      <Badge className={levelColors[course.level]}>
                        {" "}
                        {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                      </Badge>{" "}
                    </div>{" "}
                    <CardTitle
                      className="text-lg mt-2"
                      data-testid={`text-course-title-${course.id}`}
                    >
                      {" "}
                      {course.title}
                    </CardTitle>{" "}
                    <CardDescription>{course.description}</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      {" "}
                      <span className="flex items-center gap-1">
                        {" "}
                        <Clock className="h-3 w-3" /> {course.duration} min
                      </span>{" "}
                      <span>{course.modules} modules</span>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span>Progress</span> <span className="font-medium">{progress}%</span>{" "}
                      </div>{" "}
                      <Progress
                        value={progress}
                        className="h-2"
                        data-testid={`progress-course-${course.id}`}
                      />{" "}
                    </div>{" "}
                    <Button
                      className="w-full"
                      variant={
                        isCompleted
                          ? "outline"
                          : activeCourseId === course.id
                            ? "secondary"
                            : "default"
                      }
                      onClick={() => {
                        setActiveCourseId(course.id);
                        toast({
                          title: isCompleted
                            ? "Opening Course Review"
                            : `${progress > 0 ? "Resuming" : "Starting"} ${course.title}`,
                          description:
                            "Your progress has been saved. Module content will be available shortly.",
                        });
                      }}
                      data-testid={`button-course-action-${course.id}`}
                    >
                      {" "}
                      {activeCourseId === course.id ? (
                        <>
                          {" "}
                          <Clock className="h-4 w-4 mr-2" /> In Progress
                        </>
                      ) : isCompleted ? (
                        <>
                          {" "}
                          <CheckCircle2 className="h-4 w-4 mr-2" /> Review Course
                        </>
                      ) : (
                        <>
                          {" "}
                          <Play className="h-4 w-4 mr-2" /> {progress > 0 ? "Continue" : "Start"}{" "}
                          Course
                        </>
                      )}
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="certifications" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {" "}
            {certifications.map((cert) => {
              const TrackIcon = trackIcons[cert.track];
              const isEarned = !!cert.earnedAt;

              return (
                <Card
                  key={cert.id}
                  className={isEarned ? "border-primary/50" : ""}
                  data-testid={`card-cert-${cert.id}`}
                >
                  {" "}
                  <CardHeader className="text-center pb-2">
                    {" "}
                    <div
                      className={`mx-auto p-4 rounded-full ${isEarned ? "bg-primary/10" : "bg-muted"}`}
                    >
                      {" "}
                      {isEarned ? (
                        <Award
                          className={`h-10 w-10 ${isEarned ? "text-primary" : "text-muted-foreground"}`}
                        />
                      ) : (
                        <TrackIcon className="h-10 w-10 text-muted-foreground" />
                      )}
                    </div>{" "}
                    <CardTitle className="mt-4" data-testid={`text-cert-name-${cert.id}`}>
                      {" "}
                      {cert.name}
                    </CardTitle>{" "}
                    <CardDescription className="flex items-center justify-center gap-1">
                      {" "}
                      <TrackIcon className="h-3 w-3" />{" "}
                      {cert.track.charAt(0).toUpperCase() + cert.track.slice(1)} Track
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="text-center space-y-4">
                    {" "}
                    {isEarned ? (
                      <>
                        {" "}
                        <div className="flex items-center justify-center gap-2">
                          {" "}
                          <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">
                            {" "}
                            <Star className="h-3 w-3 mr-1" /> Certified
                          </Badge>{" "}
                        </div>{" "}
                        <div className="text-sm text-muted-foreground">
                          {" "}
                          <p>Earned: {format(cert.earnedAt!, "MMM d, yyyy")}</p>{" "}
                          {cert.expiresAt && (
                            <p>Expires: {format(cert.expiresAt, "MMM d, yyyy")}</p>
                          )}
                        </div>{" "}
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => {
                            const blob = new Blob(
                              [
                                `HALOGATE PARTNER CERTIFICATION\n\nCertification: ${cert.name}\nEarned: ${cert.earnedAt ? format(cert.earnedAt, "MMM d, yyyy") : "N/A"}\nExpires: ${cert.expiresAt ? format(cert.expiresAt, "MMM d, yyyy") : "N/A"}\n\nThis certifies completion of the required coursework.`,
                              ],
                              { type: "text/plain" },
                            );
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${cert.name.replace(/\s+/g, "_")}_certificate.txt`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          data-testid={`button-view-cert-${cert.id}`}
                        >
                          {" "}
                          View Certificate
                        </Button>{" "}
                      </>
                    ) : (
                      <>
                        {" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          Complete {cert.requiredCourses.length} required course(s) to earn this
                          certification
                        </p>{" "}
                        <Button
                          variant={requestedCerts.has(cert.id) ? "secondary" : "outline"}
                          className="w-full"
                          onClick={() => {
                            setRequestedCerts((prev) => new Set(prev).add(cert.id));
                            toast({
                              title: requestedCerts.has(cert.id)
                                ? "Already Enrolled"
                                : "Enrolled in Certification Path",
                              description: `You've been enrolled in the${cert.name}path`,
                            });
                          }}
                          data-testid={`button-start-cert-${cert.id}`}
                        >
                          {" "}
                          {requestedCerts.has(cert.id) ? "Enrolled" : "Start Path"}
                          <ArrowRight className="h-4 w-4 ml-2" />{" "}
                        </Button>{" "}
                      </>
                    )}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="paths" className="space-y-4">
          {" "}
          {learningPaths.map((path) => (
            <Card key={path.id} data-testid={`card-path-${path.id}`}>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                {" "}
                <div>
                  {" "}
                  <CardTitle data-testid={`text-path-name-${path.id}`}>{path.name}</CardTitle>{" "}
                  <CardDescription>{path.description}</CardDescription>{" "}
                </div>{" "}
                <div className="text-right">
                  {" "}
                  <p className="text-2xl font-bold" data-testid={`text-path-progress-${path.id}`}>
                    {" "}
                    {path.progress}%
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">Complete</p>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <Progress value={path.progress} className="h-2" />{" "}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <BookOpen className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {path.courses.length} course(s)
                    </span>{" "}
                  </div>{" "}
                  <Button
                    variant={path.progress === 100 ? "outline" : "default"}
                    onClick={() => {
                      setActiveCourseId(path.id);
                      toast({
                        title:
                          path.progress === 100
                            ? "Opening Path Review"
                            : `${path.progress > 0 ? "Resuming" : "Starting"} ${path.name}`,
                        description:
                          "Your progress has been saved. Module content will be available shortly.",
                      });
                    }}
                    data-testid={`button-path-action-${path.id}`}
                  >
                    {" "}
                    {path.progress === 100
                      ? "Review Path"
                      : path.progress > 0
                        ? "Continue"
                        : "Start Path"}
                  </Button>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card data-testid="card-recommended">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Star className="h-5 w-5 text-primary" /> Recommended for You
          </CardTitle>{" "}
          <CardDescription>Based on your progress and certification</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            {courses
              .filter((c) => c.completedModules < c.modules && c.completedModules > 0)
              .slice(0, 2)
              .map((course) => (
                <div
                  key={course.id}
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/50"
                  data-testid={`recommended-${course.id}`}
                >
                  {" "}
                  <div className="p-2 rounded-lg bg-primary/10">
                    {" "}
                    <GraduationCap className="h-5 w-5 text-primary" />{" "}
                  </div>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <p className="font-medium truncate">{course.title}</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      {course.completedModules}/{course.modules} modules completed
                    </p>{" "}
                  </div>{" "}
                  <Button
                    size="sm"
                    onClick={() => {
                      setActiveCourseId(course.id);
                      toast({
                        title: `Resuming ${course.title}`,
                        description:
                          "Your progress has been saved. Module content will be available shortly.",
                      });
                    }}
                    data-testid={`button-continue-${course.id}`}
                  >
                    {" "}
                    Continue
                  </Button>{" "}
                </div>
              ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
