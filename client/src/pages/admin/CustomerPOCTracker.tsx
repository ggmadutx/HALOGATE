import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Building2,
  DollarSign,
  TrendingUp,
  Users,
  Target,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Rocket,
  Shield,
  Plane,
  Landmark,
  Coins,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

type DealStage = "prospect" | "discovery" | "poc" | "negotiation" | "closed_won" | "closed_lost";
type Vertical = "crypto" | "cmmc" | "enterprise" | "tribal";

interface Deal {
  id: string;
  companyName: string;
  vertical: Vertical;
  stage: DealStage;
  estimatedARR: number;
  probability: number;
  expectedCloseDate: string;
  contactPerson: string;
  contactEmail: string;
  nextAction: string;
  useCase: string;
  pain: string;
  notes: string;
  lastActivity: string;
}

const verticalConfig = {
  crypto: {
    label: "Crypto/Web3",
    icon: Coins,
    color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    bgGradient: "from-yellow-500/10 to-transparent",
  },
  cmmc: {
    label: "Defense/CMMC",
    icon: Shield,
    color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    bgGradient: "from-blue-500/10 to-transparent",
  },
  enterprise: {
    label: "Enterprise",
    icon: Building2,
    color: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    bgGradient: "from-purple-500/10 to-transparent",
  },
  tribal: {
    label: "Tribal Sovereignty",
    icon: Landmark,
    color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    bgGradient: "from-emerald-500/10 to-transparent",
  },
};

const stageConfig = {
  prospect: { label: "Prospect", variant: "outline" as const, order: 1 },
  discovery: { label: "Discovery", variant: "secondary" as const, order: 2 },
  poc: { label: "POC", variant: "default" as const, order: 3 },
  negotiation: { label: "Negotiation", variant: "default" as const, order: 4 },
  closed_won: { label: "Closed Won", variant: "default" as const, order: 5 },
  closed_lost: { label: "Closed Lost", variant: "destructive" as const, order: 6 },
};

const hotProspects: Deal[] = [
  {
    id: "ua-001",
    companyName: "United Airlines",
    vertical: "enterprise",
    stage: "discovery",
    estimatedARR: 375000,
    probability: 60,
    expectedCloseDate: "2026-04-30",
    contactPerson: "Jennifer Martinez",
    contactEmail: "jennifer.martinez@united.com",
    nextAction: "Schedule technical architecture review with their compliance team (Week 2)",
    useCase: "Multi-framework compliance across global operations (SOC 2, PCI DSS, GDPR, aviation regulations)",
    pain: "Managing 10+ compliance frameworks manually, audit fatigue, regulatory complexity across jurisdictions",
    notes: "Investor connection validated. Strong interest in unified compliance platform. Budget approved for Q1 2026. Technical team wants to see real-time evidence collection.",
    lastActivity: "2026-01-14 - Initial demo completed, very positive response",
  },
  {
    id: "cn-001",
    companyName: "Choctaw Nation of Oklahoma",
    vertical: "tribal",
    stage: "discovery",
    estimatedARR: 150000,
    probability: 55,
    expectedCloseDate: "2026-03-31",
    contactPerson: "Chief Compliance Officer Sarah White Eagle",
    contactEmail: "swhiteeagle@choctawnation.com",
    nextAction: "Present tribal sovereignty compliance framework (custom-built) - Week 2",
    useCase: "Gaming, commerce, government compliance with tribal sovereignty considerations",
    pain: "Unique jurisdictional complexity (federal, state, tribal law), no existing compliance tools for tribal nations",
    notes: "Investor connection validated. First-of-its-kind tribal compliance platform. Strong interest in sovereignty-aware framework. Need to build tribal-specific module (2-week sprint).",
    lastActivity: "2026-01-13 - Introductory call, explained compliance challenges",
  },
  {
    id: "ce-001",
    companyName: "Crypto Exchange (Confidential)",
    vertical: "crypto",
    stage: "prospect",
    estimatedARR: 225000,
    probability: 45,
    expectedCloseDate: "2026-03-15",
    contactPerson: "Alex Chen",
    contactEmail: "alex.chen@[REDACTED].com",
    nextAction: "Outbound outreach via investor network (Week 1)",
    useCase: "GDPR + MiCA compliance, Travel Rule automation, wallet data handling",
    pain: "MiCA enforcement deadline (June 2026), manual Travel Rule compliance, lack of blockchain-native tools",
    notes: "Via investor crypto network. Target: Top 20 exchange by volume. MiCA deadline creates urgency. Emphasize MiCA/DORA readiness as competitive advantage.",
    lastActivity: "2026-01-10 - Investor warm intro sent, awaiting response",
  },
  {
    id: "dc-001",
    companyName: "Defense Contractor (Confidential)",
    vertical: "cmmc",
    stage: "prospect",
    estimatedARR: 300000,
    probability: 40,
    expectedCloseDate: "2026-06-30",
    contactPerson: "Colonel (Ret.) Michael Johnson",
    contactEmail: "mjohnson@[REDACTED].com",
    nextAction: "Outbound outreach via investor CMMC network (Week 1)",
    useCase: "CMMC Level 2 certification, 130 NIST SP 800-171 controls, DoD supply chain compliance",
    pain: "CMMC Level 2 required for DoD contracts by Oct 2026, expensive C3PAO audits, manual evidence collection",
    notes: "Via investor CMMC connections. Longer sales cycle (120-180 days) but high value. Emphasize C3PAO readiness and continuous monitoring.",
    lastActivity: "2026-01-09 - Initial contact via LinkedIn, warm intro pending",
  },
];

const additionalPipeline: Deal[] = [
  {
    id: "cp-001",
    companyName: "Circle (USDC Stablecoin)",
    vertical: "crypto",
    stage: "prospect",
    estimatedARR: 200000,
    probability: 35,
    expectedCloseDate: "2026-05-31",
    contactPerson: "Compliance Team",
    contactEmail: "enterprise@circle.com",
    nextAction: "Cold outreach with MiCA compliance value prop (Week 3)",
    useCase: "Stablecoin reserves compliance, MiCA readiness, multi-jurisdiction operations",
    pain: "Global regulatory patchwork, reserves transparency requirements, MiCA stablecoin rules",
    notes: "Engaged on MiCA compliance (positive feedback). Follow up with MiCA readiness demo.",
    lastActivity: "2025-12-16 - MiCA consultation completed",
  },
  {
    id: "ls-001",
    companyName: "Lockheed Martin (Supply Chain)",
    vertical: "cmmc",
    stage: "prospect",
    estimatedARR: 500000,
    probability: 25,
    expectedCloseDate: "2026-09-30",
    contactPerson: "Supply Chain Compliance Director",
    contactEmail: "cmmc@lockheedmartin.com",
    nextAction: "Target for Q2 outreach after closing first CMMC customer",
    useCase: "Supply chain CMMC compliance, vendor risk management, continuous monitoring",
    pain: "Managing 1000s of suppliers for CMMC compliance, manual audits don't scale",
    notes: "Dream customer. Need case study from first CMMC win before outreach. Massive TAM potential.",
    lastActivity: "Not yet contacted",
  },
  {
    id: "fs-001",
    companyName: "Fortune 500 Bank (Confidential)",
    vertical: "enterprise",
    stage: "prospect",
    estimatedARR: 750000,
    probability: 20,
    expectedCloseDate: "2026-12-31",
    contactPerson: "TBD",
    contactEmail: "TBD",
    nextAction: "Target for H2 2026 after building banking-specific use cases",
    useCase: "Multi-framework financial services compliance (PCI DSS, SOX, GLBA, GDPR)",
    pain: "Regulatory complexity, audit coordination across 50+ jurisdictions, manual evidence gathering",
    notes: "Long sales cycle (6-12 months). Need banking references and SOC 2 Type II before outreach.",
    lastActivity: "Not yet contacted",
  },
];

export default function CustomerPOCTracker() {
  const [selectedVertical, setSelectedVertical] = useState<Vertical | "all">("all");

  const allDeals = [...hotProspects, ...additionalPipeline];
  const filteredDeals = selectedVertical === "all"
    ? allDeals
    : allDeals.filter(d => d.vertical === selectedVertical);

  const activePipeline = filteredDeals.filter(d => !["closed_won", "closed_lost"].includes(d.stage));
  const totalPipelineValue = activePipeline.reduce((sum, d) => sum + (d.estimatedARR * d.probability / 100), 0);
  const q1Target = 225000; // $225K ARR by Q1
  const q1Progress = (totalPipelineValue / q1Target) * 100;

  const verticalPipeline = Object.entries(verticalConfig).map(([key, config]) => {
    const deals = allDeals.filter(d => d.vertical === key && !["closed_won", "closed_lost"].includes(d.stage));
    const value = deals.reduce((sum, d) => sum + (d.estimatedARR * d.probability / 100), 0);
    return {
      vertical: key as Vertical,
      ...config,
      dealCount: deals.length,
      value,
    };
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 border-b">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-6 py-16 relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <Target className="h-8 w-8 text-primary" />
            </div>
            <Badge variant="outline" className="text-xs uppercase tracking-wide">
              Go-to-Market Pipeline
            </Badge>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Customer & POC Tracker
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mb-6">
            Track sales pipeline across 4 verticals: Crypto/Web3, Defense/CMMC, Enterprise Fortune 500, and Tribal Sovereignty.
            Q1 2026 target: $225K ARR from 5 customers.
          </p>
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>${Math.round(totalPipelineValue).toLocaleString()} Weighted Pipeline</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{activePipeline.length} Active Deals</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>{Math.round(q1Progress)}% of Q1 Target</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {verticalPipeline.map((vp) => {
            const Icon = vp.icon;
            return (
              <Card
                key={vp.vertical}
                className={cn(
                  "cursor-pointer transition-all hover-elevate",
                  selectedVertical === vp.vertical && "ring-2 ring-primary"
                )}
                onClick={() => setSelectedVertical(vp.vertical === selectedVertical ? "all" : vp.vertical)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", vp.color)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge className={vp.color}>{vp.dealCount} deals</Badge>
                  </div>
                  <h3 className="font-semibold mb-1">{vp.label}</h3>
                  <div className="text-2xl font-bold">${Math.round(vp.value / 1000)}K</div>
                  <p className="text-xs text-muted-foreground">Weighted pipeline</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Q1 2026 Revenue Target
            </CardTitle>
            <CardDescription>$225K ARR from 5 customers by March 31, 2026</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Weighted Pipeline vs Target</span>
                <span className="font-semibold">${Math.round(totalPipelineValue).toLocaleString()} / $225,000</span>
              </div>
              <Progress value={Math.min(q1Progress, 100)} className="h-3" />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{activePipeline.filter(d => d.stage === "poc").length}</div>
                <p className="text-xs text-muted-foreground">In POC</p>
              </div>
              <div>
                <div className="text-2xl font-bold">{activePipeline.filter(d => d.stage === "negotiation").length}</div>
                <p className="text-xs text-muted-foreground">Negotiating</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-400">${Math.round(activePipeline.filter(d => d.probability >= 60).reduce((s, d) => s + d.estimatedARR, 0) / 1000)}K</div>
                <p className="text-xs text-muted-foreground">High Confidence</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="hot" className="space-y-6">
          <TabsList>
            <TabsTrigger value="hot">Hot Prospects (4)</TabsTrigger>
            <TabsTrigger value="pipeline">Full Pipeline ({allDeals.length})</TabsTrigger>
            <TabsTrigger value="actions">Next Actions</TabsTrigger>
          </TabsList>

          <TabsContent value="hot" className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Week 1-3 Priority Deals</h2>
            {hotProspects.map((deal) => {
              const vertical = verticalConfig[deal.vertical];
              const stage = stageConfig[deal.stage];
              const VerticalIcon = vertical.icon;

              return (
                <Card key={deal.id} className={cn("hover-elevate", `bg-gradient-to-br ${vertical.bgGradient}`)}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center", vertical.color)}>
                          <VerticalIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg mb-1">{deal.companyName}</h3>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={vertical.color}>{vertical.label}</Badge>
                            <Badge variant={stage.variant}>{stage.label}</Badge>
                            <Badge variant="outline">{deal.probability}% confidence</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{deal.contactPerson} • {deal.contactEmail}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">${(deal.estimatedARR / 1000).toFixed(0)}K</div>
                        <p className="text-xs text-muted-foreground">ARR estimate</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Use Case</h4>
                        <p className="text-sm">{deal.useCase}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Pain Points</h4>
                        <p className="text-sm">{deal.pain}</p>
                      </div>
                      <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                        <h4 className="text-xs font-semibold uppercase mb-1 flex items-center gap-2">
                          <Rocket className="h-3 w-3" />
                          Next Action
                        </h4>
                        <p className="text-sm font-medium">{deal.nextAction}</p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Expected close: {new Date(deal.expectedCloseDate).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Last activity: {deal.lastActivity.split(" - ")[0]}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          <TabsContent value="pipeline" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">All Opportunities</h2>
              {selectedVertical !== "all" && (
                <Button variant="outline" size="sm" onClick={() => setSelectedVertical("all")}>
                  Show All Verticals
                </Button>
              )}
            </div>
            {filteredDeals.map((deal) => {
              const vertical = verticalConfig[deal.vertical];
              const stage = stageConfig[deal.stage];
              const VerticalIcon = vertical.icon;

              return (
                <Card key={deal.id} className="hover-elevate">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", vertical.color)}>
                          <VerticalIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{deal.companyName}</h3>
                          <div className="flex items-center gap-2">
                            <Badge className={cn("text-xs", vertical.color)}>{vertical.label}</Badge>
                            <Badge variant={stage.variant} className="text-xs">{stage.label}</Badge>
                            <span className="text-xs text-muted-foreground">{deal.probability}% • ${(deal.estimatedARR / 1000).toFixed(0)}K ARR</span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          <TabsContent value="actions" className="space-y-4">
            <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-400" />
                  Week 1 Priority Actions
                </CardTitle>
                <CardDescription>Critical outreach and follow-ups this week</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-card border">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">United Airlines - Technical Review</h4>
                    <p className="text-xs text-muted-foreground mb-2">Schedule architecture review with compliance team</p>
                    <Badge variant="outline" className="text-xs">Week 2 • $375K opportunity</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-card border">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">Choctaw Nation - Custom Framework Demo</h4>
                    <p className="text-xs text-muted-foreground mb-2">Present tribal sovereignty compliance framework</p>
                    <Badge variant="outline" className="text-xs">Week 2 • $150K opportunity</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-card border">
                  <Clock className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">Crypto Exchange - Cold Outreach</h4>
                    <p className="text-xs text-muted-foreground mb-2">Leverage investor network for warm intro</p>
                    <Badge variant="outline" className="text-xs">Week 1 • $225K opportunity</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-card border">
                  <Clock className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">Defense Contractor - Initial Contact</h4>
                    <p className="text-xs text-muted-foreground mb-2">Outreach via investor CMMC network</p>
                    <Badge variant="outline" className="text-xs">Week 1 • $300K opportunity</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Targets</CardTitle>
                <CardDescription>Weekly activity goals to hit Q1 revenue target</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-3xl font-bold text-primary">2</div>
                    <p className="text-sm text-muted-foreground">New Conversations/Week</p>
                  </div>
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-3xl font-bold text-primary">3</div>
                    <p className="text-sm text-muted-foreground">Demos/Week</p>
                  </div>
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-3xl font-bold text-primary">1</div>
                    <p className="text-sm text-muted-foreground">POC Launch/Month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
