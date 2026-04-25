import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/public/PublicLayout";
import { useToast } from "@/hooks/use-toast";
const roadmapHeroImage = "/images/halogate-logo.jpg";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Calendar,
  MessageSquare,
  ThumbsUp,
  Network,
  Shield,
  FileCheck,
  Key,
  Users,
  Workflow,
  Link2,
  Bot,
  Smartphone,
  FileText,
  Layers,
  Award,
  Cpu,
  Activity,
  BarChart3,
  Palette,
  FileSpreadsheet,
  Globe,
  MessageCircle,
  Send,
} from "lucide-react";

const completedFeatures = [
  {
    icon: Network,
    title: "Chain Evidence Mesh",
    description: "Multi-chain compliance evidence collection",
    metric: "30 networks",
  },
  {
    icon: Shield,
    title: "Controls Library",
    description:
      "Pre-mapped control library covering major compliance standards across privacy, security, and financial regulation",
    metric: "2,000+ controls",
  },
  {
    icon: FileCheck,
    title: "MiCA/DORA Modules",
    description:
      "Full EU digital asset regulation compliance with automated gap analysis across MiCA and DORA",
    metric: "100% coverage",
  },
  {
    icon: Key,
    title: "BYOK Encryption",
    description: "Bring Your Own Key system for enterprise data",
    metric: "AES-256",
  },
  {
    icon: Users,
    title: "Partner Portal",
    description: "White-label portal for resellers and implementation partners",
    metric: "Full access",
  },
  {
    icon: Workflow,
    title: "Workflow Builder",
    description: "Visual automation builder for compliance processes",
    metric: "120+ workflows",
  },
  {
    icon: Link2,
    title: "Integration Hub",
    description: "Pre-built connectors for enterprise systems and blockchain tools",
    metric: "170+ connectors",
  },
  {
    icon: Bot,
    title: "Autonomous Agents",
    description: "AI-powered compliance agents for continuous monitoring",
    metric: "24/7 active",
  },
];

const inProgressFeatures = [
  {
    icon: Layers,
    title: "Self-serve Trial",
    description: "Full-featured trial environment with guided onboarding",
    progress: 75,
  },
  {
    icon: FileText,
    title: "Enhanced API Docs",
    description: "Interactive API documentation with code examples",
    progress: 60,
  },
  {
    icon: Smartphone,
    title: "Mobile Companion",
    description: "iOS and Android app for compliance alerts and",
    progress: 40,
  },
  {
    icon: Network,
    title: "L2 Network Support",
    description: "Additional Layer 2 networks including zkSync, Starknet",
    progress: 55,
  },
];

const plannedFeatures = [
  {
    icon: Award,
    title: "SOC 2 Type II",
    description: "Platform certification for enterprise trust",
    quarter: "Q2 2026",
  },
  {
    icon: Cpu,
    title: "Additional AI Agents",
    description: "Specialized agents for audit prep and vendor risk",
    quarter: "Q2 2026",
  },
  {
    icon: Activity,
    title: "Real-time Regulatory Feeds",
    description: "Live regulatory updates from global jurisdictions",
    quarter: "Q2 2026",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Executive dashboards with predictive insights",
    quarter: "Q3 2026",
  },
  {
    icon: Palette,
    title: "White-label Customization",
    description: "Full branding customization for enterprise clients",
    quarter: "Q3 2026",
  },
];

const communityRequests = [
  {
    id: 1,
    icon: FileSpreadsheet,
    title: "Custom Reporting Templates",
    description: "User-defined report layouts and export formats",
    votes: 234,
  },
  {
    id: 2,
    icon: Globe,
    title: "Additional Language Support",
    description: "Localization for Spanish, German, French, Japanese",
    votes: 189,
  },
  {
    id: 3,
    icon: MessageCircle,
    title: "Slack/Teams Enhancements",
    description: "Deeper integration with collaboration platforms",
    votes: 156,
  },
];

export default function PublicRoadmap() {
  const { toast } = useToast();
  const [votedItems, setVotedItems] = useState<number[]>([]);

  const handleVote = (id: number, title: string) => {
    if (votedItems.includes(id)) {
      setVotedItems(votedItems.filter((v) => v !== id));
      toast({
        title: "Vote removed",
        description: `Your vote for "${title}" has`,
      });
    } else {
      setVotedItems([...votedItems, id]);
      toast({
        title: "Thanks for voting!",
        description: `Your vote for "${title}" has`,
      });
    }
  };

  return (
    <PublicLayout breadcrumbs={[{ label: "Roadmap" }]}>
      {" "}
      <div data-testid="roadmap-page">
        {" "}
        <section className="py-20 md:py-28 px-6" data-testid="section-hero">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="mb-8">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
            <div className="text-center">
              {" "}
              <Badge variant="secondary" className="mb-6" data-testid="badge-roadmap">
                {" "}
                <Calendar className="w-3 h-3 mr-1" /> Product Roadmap
              </Badge>{" "}
              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6"
                data-testid="text-hero-title"
              >
                {" "}
                Building the Future of{" "}
                <span className="text-primary">Blockchain Compliance</span>{" "}
              </h1>{" "}
              <p
                className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-hero-description"
              >
                Track our progress, see what's coming next
              </p>{" "}
              <div className="relative mt-12 rounded-xl overflow-hidden border border-[#2D3F54] max-w-4xl mx-auto">
                {" "}
                <img
                  src={roadmapHeroImage}
                  alt="Halogate product roadmap"
                  className="w-full h-auto opacity-80"
                />{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-6 border-t" data-testid="section-completed">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="flex items-center gap-3 mb-8">
              {" "}
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500/10 border border-green-500/20">
                {" "}
                <CheckCircle2 className="w-5 h-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h2 className="text-2xl font-bold" data-testid="text-completed-title">
                  Completed
                </h2>{" "}
                <p className="text-sm text-muted-foreground">Q3 2025 - Q1 2026</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {" "}
              {completedFeatures.map((feature, index) => (
                <Card key={index} className="hover-elevate" data-testid={`card-completed-${index}`}>
                  {" "}
                  <CardContent className="p-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 shrink-0">
                        {" "}
                        <feature.icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <div className="min-w-0">
                        {" "}
                        <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>{" "}
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                          {" "}
                          {feature.description}
                        </p>{" "}
                        <Badge variant="secondary" className="text-xs">
                          {" "}
                          {feature.metric}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-6 border-t bg-muted/30" data-testid="section-in-progress">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="flex items-center gap-3 mb-8">
              {" "}
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20">
                {" "}
                <Clock className="w-5 h-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h2 className="text-2xl font-bold" data-testid="text-in-progress-title">
                  In Progress
                </h2>{" "}
                <p className="text-sm text-muted-foreground">Q1 - Q2 2026</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 gap-4">
              {" "}
              {inProgressFeatures.map((feature, index) => (
                <Card key={index} className="hover-elevate" data-testid={`card-progress-${index}`}>
                  {" "}
                  <CardContent className="p-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500/10 shrink-0">
                        {" "}
                        <feature.icon className="w-5 h-5 text-amber-500" />{" "}
                      </div>{" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <div className="flex items-center justify-between gap-2 mb-1">
                          {" "}
                          <h3 className="font-semibold text-sm">{feature.title}</h3>{" "}
                          <span className="text-xs font-medium text-amber-500">
                            {" "}
                            {feature.progress}%
                          </span>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground mb-3"> {feature.description}</p>{" "}
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          {" "}
                          <div
                            className="h-full bg-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${feature.progress}%` }}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-6 border-t" data-testid="section-planned">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="flex items-center gap-3 mb-8">
              {" "}
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20">
                {" "}
                <Calendar className="w-5 h-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h2 className="text-2xl font-bold" data-testid="text-planned-title">
                  Planned
                </h2>{" "}
                <p className="text-sm text-muted-foreground">Q2-Q3 2026</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="relative">
              {" "}
              <div className="absolute left-5 top-0 bottom-0 w-px bg-border hidden md:block" />{" "}
              <div className="space-y-4">
                {" "}
                {plannedFeatures.map((feature, index) => (
                  <div key={index} className="relative">
                    {" "}
                    <div
                      className="absolute left-[14px] w-3.5 h-3.5 rounded-full bg-blue-500 border-4 border-background hidden md:block"
                      style={{ top: "24px" }}
                    />{" "}
                    <Card className="md:ml-12 hover-elevate" data-testid={`card-planned-${index}`}>
                      {" "}
                      <CardContent className="p-5">
                        {" "}
                        <div className="flex items-start gap-4">
                          {" "}
                          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10 shrink-0">
                            {" "}
                            <feature.icon className="w-5 h-5 text-blue-500" />{" "}
                          </div>{" "}
                          <div className="flex-1 min-w-0">
                            {" "}
                            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                              {" "}
                              <h3 className="font-semibold text-sm">{feature.title}</h3>{" "}
                              <Badge variant="outline" className="text-xs">
                                {" "}
                                {feature.quarter}
                              </Badge>{" "}
                            </div>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              {feature.description}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                  </div>
                ))}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-6 border-t bg-muted/30" data-testid="section-community">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="flex items-center gap-3 mb-8">
              {" "}
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500/10 border border-purple-500/20">
                {" "}
                <MessageSquare className="w-5 h-5 text-purple-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h2 className="text-2xl font-bold" data-testid="text-community-title">
                  Community Requested
                </h2>{" "}
                <p className="text-sm text-muted-foreground">
                  Vote for features you want to see
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-3 gap-4">
              {" "}
              {communityRequests.map((request) => (
                <Card
                  key={request.id}
                  className="hover-elevate"
                  data-testid={`card-community-${request.id}`}
                >
                  {" "}
                  <CardContent className="p-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-500/10 shrink-0">
                        {" "}
                        <request.icon className="w-5 h-5 text-purple-500" />{" "}
                      </div>{" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <h3 className="font-semibold text-sm mb-1">{request.title}</h3>{" "}
                        <p className="text-xs text-muted-foreground mb-3"> {request.description}</p>{" "}
                        <Button
                          variant={votedItems.includes(request.id) ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleVote(request.id, request.title)}
                          className="w-full"
                          data-testid={`button-vote-${request.id}`}
                        >
                          {" "}
                          <ThumbsUp className="w-3.5 h-3.5 mr-2" />{" "}
                          {votedItems.includes(request.id) ? "Voted" : "Vote"} (
                          {request.votes + (votedItems.includes(request.id) ? 1 : 0)})
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-20 px-6 border-t" data-testid="section-cta">
          {" "}
          <div className="max-w-2xl mx-auto text-center">
            {" "}
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 border border-primary/20 mx-auto mb-6">
              {" "}
              <Send className="w-6 h-6 text-primary" />{" "}
            </div>{" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-4" data-testid="text-cta-title">
              {" "}
              Have a Feature Idea?
            </h2>{" "}
            <p className="text-muted-foreground mb-6">We build based on customer feedback</p>{" "}
            <Button size="lg" asChild data-testid="button-submit-request">
              <Link href="/request-demo">
                {" "}
                Submit Feature Request
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
