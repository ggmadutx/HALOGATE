import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Crown,
  Trophy,
  Zap,
  Shield,
  Network,
  Bot,
  Link2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  FileCheck,
  ExternalLink,
  Clock,
  TrendingUp,
  Layers,
  Globe,
  Activity,
  Lock,
  Target,
  Calendar,
  AlertCircle,
  FileText,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const certificationPhases = [
  {
    id: 0,
    title: "Go-to-Market Launch",
    status: "in_progress" as const,
    progress: 15,
    target: "Q1 2026",
    description: "Immediate revenue generation across 4 verticals",
    milestones: [
      "Investor demo successful (connections validated)",
      "United Airlines prospect engaged",
      "Choctaw Nation prospect engaged",
      "15-person team expansion funded",
    ],
    nextActions: [
      "Close first 3 customers ($150K ARR by Q1)",
      "Complete 4 key hires (Week 1-4)",
      "Launch vertical-specific sales decks",
    ],
  },
  {
    id: 1,
    title: "Foundation",
    status: "complete" as const,
    progress: 100,
    target: "Complete",
    description: "Core platform capabilities and compliance framework coverage",
    milestones: [
      "22 compliance frameworks integrated",
      "2,404 controls mapped",
      "Chain Evidence Mesh operational",
      "Big 4 auditor export formats ready",
    ],
    nextActions: [],
  },
  {
    id: 2,
    title: "EU Regulatory Engagement",
    status: "in_progress" as const,
    progress: 35,
    target: "Q1 2026",
    description: "Establish regulatory relationships across EU jurisdictions",
    milestones: [
      "EU legal counsel engaged (2 firms parallel)",
      "MiCA compliance readiness achieved",
      "DORA operational resilience validated",
      "Multi-DPA engagement strategy defined",
    ],
    nextActions: [
      "Complete legal review (Week 1)",
      "Submit MiCA application materials",
      "Initiate DPA consultations",
    ],
  },
  {
    id: 3,
    title: "Europrivacy Certification",
    status: "not_started" as const,
    progress: 0,
    target: "Q2 2026",
    description: "European Data Protection Seal certification",
    milestones: [
      "Complete Europrivacy assessment",
      "Obtain certification seal",
      "Integrate with EU trust framework",
    ],
    nextActions: [],
  },
  {
    id: 4,
    title: "Multi-DPA Expansion",
    status: "not_started" as const,
    progress: 0,
    target: "Q3 2026",
    description: "Expand regulatory relationships across EU member states",
    milestones: [
      "ICO (UK) and BfDI (Germany) initial contacts",
      "Mutual recognition with 5+ DPAs",
      "Cross-border compliance verification",
      "Pan-European compliance coverage",
    ],
    nextActions: [],
  },
  {
    id: 5,
    title: "Industry Leadership",
    status: "not_started" as const,
    progress: 0,
    target: "Ongoing",
    description: "Establish Halogate as blockchain compliance standard",
    milestones: [
      "Industry consortium membership",
      "Standard-setting participation",
      "Regulatory advisory role",
    ],
    nextActions: [],
  },
];

const pillars = [
  {
    id: "regulatory",
    title: "Regulatory Standard Ownership",
    progress: 50,
    detail: "22 frameworks, MiCA/DORA ready",
    icon: Shield,
    color: "from-amber-500/20 to-amber-600/10",
    borderColor: "border-amber-500/30",
    iconColor: "text-amber-400",
  },
  {
    id: "frameworks",
    title: "Framework Coverage",
    progress: 100,
    detail: "46 frameworks, 815 controls",
    icon: Layers,
    color: "from-emerald-500/20 to-emerald-600/10",
    borderColor: "border-emerald-500/30",
    iconColor: "text-emerald-400",
  },
  {
    id: "chain",
    title: "Chain Evidence Mesh",
    progress: 100,
    detail: "32 networks connected",
    icon: Network,
    color: "from-primary/20 to-primary/10",
    borderColor: "border-primary/30",
    iconColor: "text-primary",
  },
  {
    id: "agents",
    title: "Autonomous Agents",
    progress: 100,
    detail: "6 agent types deployed",
    icon: Bot,
    color: "from-purple-500/20 to-purple-600/10",
    borderColor: "border-purple-500/30",
    iconColor: "text-purple-400",
  },
  {
    id: "integrations",
    title: "Integration Hub",
    progress: 100,
    detail: "172 connectors active",
    icon: Link2,
    color: "from-blue-500/20 to-blue-600/10",
    borderColor: "border-blue-500/30",
    iconColor: "text-blue-400",
  },
];

const keyMetrics = [
  { label: "Total Frameworks", value: "46", icon: Layers },
  { label: "Total Controls", value: "815", icon: Shield },
  { label: "Blockchain Networks", value: "32", icon: Network },
  { label: "Integration Connectors", value: "172", icon: Link2 },
  { label: "Autonomous Agents", value: "6", icon: Bot },
  { label: "Proof Types", value: "8", icon: Lock },
  { label: "DPAs Engaged", value: "7", icon: Globe },
  { label: "Stakeholders", value: "15", icon: Users },
];

const achievements = [
  {
    id: 0,
    title: "Investor Demo Success",
    description: "Validated unique value prop with crypto/CMMC/enterprise/tribal connections",
    date: "Jan 2026",
    icon: TrendingUp,
    color: "bg-primary/20 text-primary",
  },
  {
    id: 1,
    title: "MiCA/DORA Readiness",
    description: "Full EU blockchain regulatory compliance coverage",
    date: "Jan 2026",
    icon: Shield,
    color: "bg-amber-500/20 text-amber-400",
  },
  {
    id: 2,
    title: "Predictive Compliance Agent",
    description: "6th AI agent for proactive risk prediction",
    date: "Jan 2026",
    icon: Sparkles,
    color: "bg-purple-500/20 text-purple-400",
  },
  {
    id: 3,
    title: "US Regulatory Frameworks Added",
    description: "SEC, FinCEN, CFTC, OCC, NY BitLicense",
    date: "Jan 2026",
    icon: Globe,
    color: "bg-blue-500/20 text-blue-400",
  },
  {
    id: 4,
    title: "Chain Evidence Mesh Expanded",
    description: "Connected to 32 blockchain networks",
    date: "Jan 2026",
    icon: Network,
    color: "bg-primary/20 text-primary",
  },
  {
    id: 5,
    title: "Zero-Knowledge Compliance Proofs",
    description: "8 ZK proof types for privacy-preserving audits",
    date: "Dec 2025",
    icon: Lock,
    color: "bg-cyan-500/20 text-cyan-400",
  },
  {
    id: 6,
    title: "Big 4 Auditor Export Framework",
    description: "Deloitte, PwC, EY, KPMG packages",
    date: "Dec 2025",
    icon: FileCheck,
    color: "bg-emerald-500/20 text-emerald-400",
  },
];

const quickActions = [
  {
    title: "Chain Networks Dashboard",
    description: "View all 32 connected networks",
    url: "/blockchain-hub?tab=networks",
    icon: Network,
  },
  {
    title: "Generate ZK Proof",
    description: "Create compliance proofs",
    url: "/zk-compliance-proofs",
    icon: Lock,
  },
  {
    title: "Export Audit Package",
    description: "Big 4 auditor exports",
    url: "/auditor-exports",
    icon: FileCheck,
  },
  {
    title: "EU Certification Hub",
    description: "Manage EU regulatory status",
    url: "/eu-certification-hub",
    icon: Globe,
  },
];

function AnimatedProgressRing({ progress, size = 200 }: { progress: number; size?: number }) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedProgress / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 300);
    return () => clearTimeout(timer);
  }, [progress]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#progressGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
          style={{
            filter: "drop-shadow(0 0 8px rgba(100, 255, 218, 0.5))",
          }}
        />
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64FFDA" />
            <stop offset="100%" stopColor="#17B8A6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-5xl font-bold"
          style={{
            background: "linear-gradient(135deg, #64FFDA 0%, #17B8A6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {Math.round(animatedProgress)}%
        </span>
        <span className="text-sm text-muted-foreground mt-1">God Level Score</span>
      </div>
    </div>
  );
}

function PillarCard({ pillar }: { pillar: typeof pillars[0] }) {
  const Icon = pillar.icon;
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(pillar.progress);
    }, 500);
    return () => clearTimeout(timer);
  }, [pillar.progress]);

  return (
    <Card
      className={cn(
        "relative overflow-hidden border backdrop-blur-md bg-gradient-to-br",
        pillar.color,
        pillar.borderColor
      )}
      data-testid={`card-pillar-${pillar.id}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-background/80" />
      <CardContent className="relative p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div
              className={cn(
                "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                "bg-background/50 backdrop-blur-sm border border-white/10"
              )}
            >
              <Icon className={cn("h-5 w-5", pillar.iconColor)} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{pillar.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{pillar.detail}</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span
              className={cn("text-2xl font-bold", pillar.iconColor)}
              style={{
                filter: pillar.progress === 100 ? "drop-shadow(0 0 4px currentColor)" : undefined,
              }}
            >
              {pillar.progress}%
            </span>
          </div>
        </div>
        <div className="mt-4">
          <Progress
            value={animatedProgress}
            className="h-2 bg-background/30"
          />
        </div>
        {pillar.progress === 100 && (
          <div className="absolute top-2 right-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MetricCard({ metric }: { metric: typeof keyMetrics[0] }) {
  const Icon = metric.icon;

  return (
    <Card
      className="relative overflow-hidden border border-primary/20 backdrop-blur-md bg-card/50"
      data-testid={`card-metric-${metric.label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardContent className="p-4 flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p
            className="text-2xl font-bold"
            style={{
              background: "linear-gradient(135deg, #64FFDA 0%, #17B8A6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {metric.value}
          </p>
          <p className="text-xs text-muted-foreground">{metric.label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function AchievementItem({ achievement }: { achievement: typeof achievements[0] }) {
  const Icon = achievement.icon;

  return (
    <div
      className="flex items-start gap-4 p-4 rounded-lg bg-card/50 border border-border/50 backdrop-blur-sm hover-elevate"
      data-testid={`achievement-${achievement.id}`}
    >
      <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", achievement.color)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm">{achievement.title}</h4>
        <p className="text-xs text-muted-foreground mt-0.5">{achievement.description}</p>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
        <Clock className="h-3 w-3" />
        <span>{achievement.date}</span>
      </div>
    </div>
  );
}

function CertificationMilestones() {
  const getStatusBadge = (status: "not_started" | "in_progress" | "complete") => {
    switch (status) {
      case "complete":
        return (
          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Complete
          </Badge>
        );
      case "in_progress":
        return (
          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
            <Activity className="h-3 w-3 mr-1" />
            In Progress
          </Badge>
        );
      default:
        return (
          <Badge className="bg-muted/20 text-muted-foreground border-muted/30">
            <Clock className="h-3 w-3 mr-1" />
            Not Started
          </Badge>
        );
    }
  };

  return (
    <Card className="border border-primary/20 backdrop-blur-md bg-card/50">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          Certification Journey
        </CardTitle>
        <CardDescription>Progress toward EU regulatory certification and industry leadership</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {certificationPhases.map((phase, index) => (
          <div
            key={phase.id}
            className={cn(
              "relative p-4 rounded-lg border backdrop-blur-sm",
              phase.status === "complete" && "bg-emerald-500/5 border-emerald-500/20",
              phase.status === "in_progress" && "bg-amber-500/5 border-amber-500/20",
              phase.status === "not_started" && "bg-muted/5 border-border/50"
            )}
            data-testid={`phase-${phase.id}`}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold",
                    phase.status === "complete" && "bg-emerald-500/20 text-emerald-400",
                    phase.status === "in_progress" && "bg-amber-500/20 text-amber-400",
                    phase.status === "not_started" && "bg-muted/20 text-muted-foreground"
                  )}
                >
                  {phase.id}
                </div>
                <div>
                  <h4 className="font-semibold">{phase.title}</h4>
                  <p className="text-xs text-muted-foreground">{phase.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {getStatusBadge(phase.status)}
                <Badge variant="outline" className="text-xs">
                  <Calendar className="h-3 w-3 mr-1" />
                  {phase.target}
                </Badge>
              </div>
            </div>
            
            {phase.progress > 0 && phase.progress < 100 && (
              <div className="mb-3">
                <Progress value={phase.progress} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">{phase.progress}% complete</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Key Milestones</p>
                <ul className="space-y-1">
                  {phase.milestones.map((milestone, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <CheckCircle2 
                        className={cn(
                          "h-3 w-3 mt-0.5 shrink-0",
                          phase.status === "complete" ? "text-emerald-400" : "text-muted-foreground/50"
                        )} 
                      />
                      <span className={phase.status === "complete" ? "text-foreground" : "text-muted-foreground"}>
                        {milestone}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {phase.nextActions.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-amber-400 mb-2">Next Actions</p>
                  <ul className="space-y-1">
                    {phase.nextActions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <ArrowRight className="h-3 w-3 mt-0.5 shrink-0 text-amber-400" />
                        <span className="text-amber-200">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {index < certificationPhases.length - 1 && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-border/50" />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function AttackPlanCard() {
  return (
    <Card className="border border-primary/30 backdrop-blur-md bg-gradient-to-br from-primary/10 to-transparent relative overflow-hidden">
      <div className="absolute top-2 right-2">
        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
          <Sparkles className="h-3 w-3 mr-1" />
          Investor Backed
        </Badge>
      </div>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">Regulatory Standard Ownership Plan</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Strategic roadmap for CNIL approval and establishing Halogate as the blockchain industry compliance standard.
            </p>
            <div className="flex items-center gap-2 mb-4 text-xs">
              <Badge variant="outline" className="text-primary border-primary/30">
                <TrendingUp className="h-3 w-3 mr-1" />
                15-person team funded
              </Badge>
              <Badge variant="outline" className="text-primary border-primary/30">
                <Target className="h-3 w-3 mr-1" />
                $225K ARR target Q1
              </Badge>
              <Badge variant="outline" className="text-primary border-primary/30">
                <Calendar className="h-3 w-3 mr-1" />
                CNIL submission Week 3
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" className="gap-2" asChild>
                <Link href="/mica-dora-hub">
                  <Shield className="h-4 w-4" />
                  View MiCA/DORA Hub
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="gap-2" asChild>
                <Link href="/certification-tracking">
                  <Globe className="h-4 w-4" />
                  Certification Tracking
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function GodLevelDashboard() {
  const overallProgress = Math.round(
    pillars.reduce((acc, p) => acc + p.progress, 0) / pillars.length
  );
  const isGodLevel = overallProgress >= 95;

  return (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(100, 255, 218, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100, 255, 218, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center top, rgba(100, 255, 218, 0.08) 0%, transparent 60%)",
        }}
      />

      <div className="relative p-6 space-y-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border border-primary/30">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">CNIL Certification Progress</h1>
              <p className="text-sm text-muted-foreground">Regulatory Standard Ownership &amp; Go-to-Market Execution Tracker</p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={cn(
              "px-4 py-2 text-sm font-medium",
              isGodLevel
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-amber-500/50 bg-amber-500/10 text-amber-400"
            )}
            style={{
              boxShadow: isGodLevel
                ? "0 0 12px rgba(100, 255, 218, 0.3)"
                : "0 0 12px rgba(245, 158, 11, 0.3)",
            }}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {isGodLevel ? "Certification Ready" : "In Progress"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 border border-primary/20 backdrop-blur-md bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                Overall Progress
              </CardTitle>
              <CardDescription>Combined pillar achievement</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center py-4">
              <AnimatedProgressRing progress={overallProgress} />
              <div className="flex items-center gap-2 mt-6 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <span>+12% this month</span>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Platform Capability Pillars
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pillars.slice(0, 4).map((pillar) => (
                <PillarCard key={pillar.id} pillar={pillar} />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4">
              <PillarCard pillar={pillars[4]} />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Key Metrics
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {keyMetrics.map((metric) => (
              <MetricCard key={metric.label} metric={metric} />
            ))}
          </div>
        </div>

        <AttackPlanCard />

        <Card className="border border-emerald-500/30 backdrop-blur-md bg-gradient-to-br from-emerald-500/10 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-400" />
              Week 3 Next Actions
            </CardTitle>
            <CardDescription>Critical actions for this week - regulatory engagement targets</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-emerald-500/20">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-emerald-400">1</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">Complete Legal Review (Week 1)</h4>
                  <p className="text-xs text-muted-foreground mb-2">Engage 2 EU privacy law firms for regulatory compliance review</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">€20,000 budget</Badge>
                    <Badge variant="outline" className="text-xs border-yellow-500/30 text-yellow-400">High Priority</Badge>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-emerald-500/20">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-emerald-400">2</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">MiCA Documentation (Week 1)</h4>
                  <p className="text-xs text-muted-foreground mb-2">Prepare MiCA compliance documentation package</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">€5,000 budget</Badge>
                    <Badge variant="outline" className="text-xs border-yellow-500/30 text-yellow-400">High Priority</Badge>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-primary/20">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-primary">3</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">Regulatory Engagement (Week 3 TARGET)</h4>
                  <p className="text-xs text-muted-foreground mb-2">Initial DPA consultations and MiCA readiness verification</p>
                  <Badge variant="default" className="text-xs">Week 3 Deadline</Badge>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/50">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold">4</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">Shortlist Monitoring Bodies (Week 3)</h4>
                  <p className="text-xs text-muted-foreground mb-2">Contact Bureau Veritas, AFNOR, LNE for proposals</p>
                  <Badge variant="outline" className="text-xs">3 candidates target</Badge>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/50">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold">5</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">Launch Customer POCs (Week 3)</h4>
                  <p className="text-xs text-muted-foreground mb-2">2-3 paid POCs: United Airlines, Choctaw Nation, Crypto Exchange</p>
                  <Badge variant="outline" className="text-xs">$150K ARR target Q1</Badge>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="w-full flex-1" asChild>
                <Link href="/mica-dora-hub">
                  <Globe className="h-4 w-4 mr-2" />
                  MiCA/DORA Hub
                </Link>
              </Button>
              <Button variant="outline" className="w-full flex-1" asChild>
                <Link href="/certification-tracking">
                  <FileCheck className="h-4 w-4 mr-2" />
                  Certifications
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <CertificationMilestones />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border border-border/50 backdrop-blur-md bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                Recent Achievements
              </CardTitle>
              <CardDescription>Latest platform milestones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {achievements.map((achievement) => (
                <AchievementItem key={achievement.id} achievement={achievement} />
              ))}
            </CardContent>
          </Card>

          <Card className="border border-border/50 backdrop-blur-md bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
              <CardDescription>Jump to key features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.url} href={action.url}>
                    <div
                      className="flex items-center gap-4 p-4 rounded-lg bg-card/50 border border-border/50 hover-elevate cursor-pointer group"
                      data-testid={`quick-action-${action.url.replace(/\//g, "")}`}
                    >
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm">{action.title}</h4>
                        <p className="text-xs text-muted-foreground">{action.description}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
