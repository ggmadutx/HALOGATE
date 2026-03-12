import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GraduationCap,
  Award,
  CheckCircle2,
  Play,
  Clock,
  BookOpen,
  Target,
  Users,
  Code,
  TrendingUp,
  Star,
  ArrowRight,
  RotateCcw,
  Trophy,
  Zap,
  Shield,
  FileText,
} from "lucide-react";

type ModuleStatus = "not_started" | "in_progress" | "completed";

interface Module {
  id: string;
  title: string;
  duration: number;
  status: ModuleStatus;
}

interface CertificationTrack {
  id: string;
  name: string;
  description: string;
  required: boolean;
  audience: string;
  moduleCount: number;
  totalDuration: string;
  topics: string[];
  modules: Module[];
  icon: typeof BookOpen;
  color: string;
}

const mockTracks: CertificationTrack[] = [
  {
    id: "foundation",
    name: "Foundation Track",
    description: "Essential knowledge for all Halogate partners",
    required: true,
    audience: "Required for all partners",
    moduleCount: 4,
    totalDuration: "~2 hours",
    topics: ["Platform overview", "Pricing structure", "Target market", "Basic features"],
    icon: BookOpen,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    modules: [
      { id: "f1", title: "Introduction to Halogate Platform", duration: 30, status: "completed" },
      { id: "f2", title: "Understanding Pricing & Licensing", duration: 25, status: "completed" },
      { id: "f3", title: "Target Market & Ideal Customer Profile", duration: 35, status: "in_progress" },
      { id: "f4", title: "Core Features Overview", duration: 30, status: "not_started" },
    ],
  },
  {
    id: "technical",
    name: "Technical Track",
    description: "Deep dive into implementation and integrations",
    required: false,
    audience: "For implementation partners",
    moduleCount: 6,
    totalDuration: "~4 hours",
    topics: ["Implementation", "Integrations", "API usage", "Support escalation"],
    icon: Code,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    modules: [
      { id: "t1", title: "Implementation Best Practices", duration: 45, status: "completed" },
      { id: "t2", title: "Integration Architecture", duration: 40, status: "in_progress" },
      { id: "t3", title: "API Documentation & Usage", duration: 35, status: "not_started" },
      { id: "t4", title: "Data Migration Strategies", duration: 40, status: "not_started" },
      { id: "t5", title: "Troubleshooting Common Issues", duration: 30, status: "not_started" },
      { id: "t6", title: "Support Escalation Procedures", duration: 30, status: "not_started" },
    ],
  },
  {
    id: "sales",
    name: "Sales Track",
    description: "Master the art of selling Halogate solutions",
    required: false,
    audience: "For sales-focused partners",
    moduleCount: 5,
    totalDuration: "~3 hours",
    topics: ["Objection handling", "Competitive positioning", "Deal registration", "Demo techniques"],
    icon: TrendingUp,
    color: "bg-green-500/10 text-green-600 dark:text-green-400",
    modules: [
      { id: "s1", title: "Value Proposition & Messaging", duration: 35, status: "completed" },
      { id: "s2", title: "Competitive Analysis & Positioning", duration: 40, status: "completed" },
      { id: "s3", title: "Objection Handling Techniques", duration: 35, status: "completed" },
      { id: "s4", title: "Deal Registration Process", duration: 25, status: "in_progress" },
      { id: "s5", title: "Demo Best Practices", duration: 45, status: "not_started" },
    ],
  },
];

const mockProgress = {
  completedCertifications: 1,
  totalCertifications: 3,
  overallProgress: 58,
  nextDue: "January 15, 2025",
  badgesEarned: 2,
};

const certificationBenefits = [
  {
    icon: Trophy,
    title: "Higher Tier Eligibility",
    description: "Unlock Silver, Gold, and Platinum partner tiers with additional benefits",
  },
  {
    icon: Zap,
    title: "Priority Lead Routing",
    description: "Get first access to qualified leads in your region and specialty",
  },
  {
    icon: Shield,
    title: "Certification Badge",
    description: "Display official Halogate partner badge on your marketing materials",
  },
  {
    icon: FileText,
    title: "Premium Resources",
    description: "Access exclusive sales collateral, case studies, and training materials",
  },
];

function getStatusBadge(status: ModuleStatus) {
  switch (status) {
    case "completed":
      return (
        <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Completed
        </Badge>
      );
    case "in_progress":
      return (
        <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0">
          <Clock className="h-3 w-3 mr-1" />
          In Progress
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          Not Started
        </Badge>
      );
  }
}

function getTrackProgress(track: CertificationTrack): number {
  const completed = track.modules.filter((m) => m.status === "completed").length;
  return Math.round((completed / track.modules.length) * 100);
}

function getActionButton(module: Module, trackId: string, onAction: () => void) {
  switch (module.status) {
    case "completed":
      return (
        <Button variant="outline" size="sm" onClick={onAction} data-testid={`button-retake-${trackId}-${module.id}`}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Retake
        </Button>
      );
    case "in_progress":
      return (
        <Button size="sm" onClick={onAction} data-testid={`button-continue-${trackId}-${module.id}`}>
          <ArrowRight className="h-4 w-4 mr-2" />
          Continue
        </Button>
      );
    default:
      return (
        <Button variant="outline" size="sm" onClick={onAction} data-testid={`button-start-${trackId}-${module.id}`}>
          <Play className="h-4 w-4 mr-2" />
          Start
        </Button>
      );
  }
}

export default function PartnerCertification() {
  const { toast } = useToast();
  const [activeTrack, setActiveTrack] = useState("foundation");

  const handleLmsAction = () => toast({
    title: "Training Portal Coming Soon",
    description: "Full LMS content is being finalized. Email support@halogate.io to schedule live training with your account manager.",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
          Partner Certification Program
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Complete training to become a certified Halogate partner
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" data-testid="card-progress-overview">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Progress Overview
              </CardTitle>
              <CardDescription>Your certification journey progress</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Overall Completion</span>
                <span className="font-medium" data-testid="text-overall-progress">
                  {mockProgress.overallProgress}%
                </span>
              </div>
              <Progress value={mockProgress.overallProgress} className="h-3" data-testid="progress-overall" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-completed-certs">
                    {mockProgress.completedCertifications}
                  </p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Target className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-total-certs">
                    {mockProgress.totalCertifications}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Tracks</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-bold" data-testid="text-next-due">
                    {mockProgress.nextDue}
                  </p>
                  <p className="text-xs text-muted-foreground">Next Due</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <Star className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-badges-earned">
                    {mockProgress.badgesEarned}
                  </p>
                  <p className="text-xs text-muted-foreground">Badges Earned</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-stats">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Achievements
            </CardTitle>
            <CardDescription>Your earned certifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10">
              <Award className="h-8 w-8 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium text-green-700 dark:text-green-300">Sales Certified</p>
                <p className="text-xs text-muted-foreground">Completed Dec 15, 2024</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Award className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="font-medium">Foundation Track</p>
                <p className="text-xs text-muted-foreground">50% Complete</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Award className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="font-medium">Technical Track</p>
                <p className="text-xs text-muted-foreground">25% Complete</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold" data-testid="text-tracks-heading">
          Certification Tracks
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mockTracks.map((track) => {
            const TrackIcon = track.icon;
            const progress = getTrackProgress(track);
            return (
              <Card key={track.id} className="flex flex-col" data-testid={`card-track-${track.id}`}>
                <CardHeader className="flex-1">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className={`p-2 rounded-lg ${track.color}`}>
                      <TrackIcon className="h-5 w-5" />
                    </div>
                    {track.required && (
                      <Badge variant="secondary" data-testid={`badge-required-${track.id}`}>
                        Required
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg mt-3">{track.name}</CardTitle>
                  <CardDescription>{track.description}</CardDescription>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3 w-3" />
                      {track.moduleCount} modules
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {track.totalDuration}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" data-testid={`progress-track-${track.id}`} />
                  </div>
                  <p className="text-xs text-muted-foreground">{track.audience}</p>
                  <Button
                    variant={progress > 0 ? "default" : "outline"}
                    className="w-full"
                    onClick={() => setActiveTrack(track.id)}
                    data-testid={`button-view-track-${track.id}`}
                  >
                    {progress === 100 ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        View Certificate
                      </>
                    ) : progress > 0 ? (
                      <>
                        <ArrowRight className="h-4 w-4 mr-2" />
                        Continue Track
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Start Track
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card data-testid="card-module-list">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Training Modules
          </CardTitle>
          <CardDescription>Select a track to view its modules</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTrack} onValueChange={setActiveTrack}>
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto">
              <TabsTrigger value="foundation" data-testid="tab-foundation">
                Foundation
              </TabsTrigger>
              <TabsTrigger value="technical" data-testid="tab-technical">
                Technical
              </TabsTrigger>
              <TabsTrigger value="sales" data-testid="tab-sales">
                Sales
              </TabsTrigger>
            </TabsList>
            {mockTracks.map((track) => (
              <TabsContent key={track.id} value={track.id} className="mt-4">
                <div className="space-y-2">
                  {track.modules.map((module, index) => (
                    <div
                      key={module.id}
                      className="flex items-center justify-between gap-4 p-4 rounded-lg border bg-card"
                      data-testid={`module-row-${track.id}-${module.id}`}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted text-muted-foreground text-sm font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate" data-testid={`text-module-title-${module.id}`}>
                            {module.title}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {module.duration} minutes
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        {getStatusBadge(module.status)}
                        {getActionButton(module, track.id, handleLmsAction)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-4 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium mb-2">Topics Covered:</p>
                  <div className="flex flex-wrap gap-2">
                    {track.topics.map((topic) => (
                      <Badge key={topic} variant="secondary">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card data-testid="card-benefits">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Benefits of Certification
          </CardTitle>
          <CardDescription>Unlock exclusive partner benefits by completing your certifications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {certificationBenefits.map((benefit, index) => {
              const BenefitIcon = benefit.icon;
              return (
                <div
                  key={index}
                  className="flex flex-col gap-3 p-4 rounded-lg bg-muted/50"
                  data-testid={`benefit-item-${index}`}
                >
                  <div className="p-2 rounded-lg bg-primary/10 w-fit">
                    <BenefitIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{benefit.title}</p>
                    <p className="text-sm text-muted-foreground mt-1">{benefit.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
