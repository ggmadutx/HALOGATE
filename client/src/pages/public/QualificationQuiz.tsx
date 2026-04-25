import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Globe,
  Shield,
  Clock,
  Layers,
  Users,
  CheckCircle2,
  Zap,
  Crown,
  Rocket,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
      {/* Professional grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
 linear-gradient(to right, hsl(var(--foreground) / 0.03) 1px, transparent 1px),
 linear-gradient(to bottom, hsl(var(--foreground) / 0.03) 1px, transparent 1px)
 `,
          backgroundSize: "48px 48px",
        }}
      />{" "}
      {/* Top-left corner accent */}
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)",
        }}
      />{" "}
      {/* Bottom-right corner accent */}
      <div
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)",
        }}
      />{" "}
    </div>
  );
}

interface QuizAnswer {
  companySize: string;
  regions: string[];
  regulations: string[];
  auditTimeline: string;
  integrations: string;
  dataVolume: string;
}

const companySizeOptions = [
  { value: "1-10", label: "1-10 employees", score: 5 },
  { value: "11-50", label: "11-50 employees", score: 15 },
  { value: "51-200", label: "51-200 employees", score: 35 },
  { value: "201-500", label: "201-500 employees", score: 55 },
  { value: "501-1000", label: "501-1,000 employees", score: 75 },
  { value: "1000+", label: "1,000+ employees", score: 100 },
];

const regionOptions = [
  { value: "us_only", label: "United States only", score: 10 },
  { value: "eu_only", label: "European Union only", score: 20 },
  { value: "us_eu", label: "US and EU", score: 40 },
  { value: "global_few", label: "Global (2-5 regions)", score: 60 },
  { value: "global_many", label: "Global (6+ regions)", score: 100 },
];

const regulationOptions = [
  { value: "ccpa", label: "CCPA/CPRA (California)", complexity: 1, score: 10 },
  {
    value: "state_privacy",
    label: "State Privacy Laws (VCDPA, CPA, etc.)",
    complexity: 1,
    score: 15,
  },
  { value: "gdpr", label: "GDPR (Full compliance)", complexity: 3, score: 35 },
  { value: "hipaa", label: "HIPAA (Healthcare)", complexity: 3, score: 40 },
  { value: "pci_dss", label: "PCI-DSS (Payment Card)", complexity: 3, score: 35 },
  { value: "soc2", label: "SOC 2 Type II", complexity: 4, score: 50 },
  { value: "iso27001", label: "ISO 27001", complexity: 4, score: 50 },
  { value: "fedramp", label: "FedRAMP", complexity: 4, score: 60 },
  { value: "dora", label: "DORA (Digital Operational Resilience)", complexity: 4, score: 45 },
  { value: "mica", label: "MiCA (Crypto Assets)", complexity: 4, score: 45 },
];

const auditTimelineOptions = [
  { value: "none", label: "No audits planned", score: 0 },
  { value: "12_months", label: "Audit in 12+ months", score: 20 },
  { value: "6_12_months", label: "Audit in 6-12 months", score: 40 },
  { value: "3_6_months", label: "Audit in 3-6 months", score: 70 },
  { value: "under_3_months", label: "Audit in under 3 months", score: 100 },
];

const integrationOptions = [
  { value: "1-3", label: "1-3 systems", score: 10 },
  { value: "4-10", label: "4-10 systems", score: 30 },
  { value: "11-25", label: "11-25 systems", score: 50 },
  { value: "26-50", label: "26-50 systems", score: 75 },
  { value: "50+", label: "50+ systems", score: 100 },
];

const dataVolumeOptions = [
  { value: "under_10k", label: "Under 10,000 records", score: 10 },
  { value: "10k_100k", label: "10,000 - 100,000 records", score: 25 },
  { value: "100k_1m", label: "100,000 - 1M records", score: 50 },
  { value: "1m_10m", label: "1M - 10M records", score: 75 },
  { value: "over_10m", label: "10M+ records", score: 100 },
];

interface TierRecommendation {
  tier: string;
  name: string;
  automationPercent: number;
  humanEffort: string;
  monthlyPrice: number;
  icon: typeof Rocket;
  flowType: "self_serve" | "guided" | "consultation" | "sales";
  rationale: string;
}

const tierDefinitions: Record<string, TierRecommendation> = {
  diy: {
    tier: "diy",
    name: "DIY",
    automationPercent: 95,
    humanEffort: "Self-serve",
    monthlyPrice: 299,
    icon: Rocket,
    flowType: "consultation",
    rationale:
      "Your needs appear straightforward. A quick 15-minute call will confirm this is the right fit.",
  },
  starter: {
    tier: "starter",
    name: "Starter",
    automationPercent: 85,
    humanEffort: "Email support",
    monthlyPrice: 799,
    icon: Zap,
    flowType: "consultation",
    rationale: "You need some guidance. A 15-minute call will help us set you up for success.",
  },
  professional: {
    tier: "professional",
    name: "Professional",
    automationPercent: 70,
    humanEffort: "Dedicated onboarding + quarterly reviews",
    monthlyPrice: 2499,
    icon: Layers,
    flowType: "consultation",
    rationale: "Your regulatory complexity benefits from a 30-minute onboarding discussion.",
  },
  enterprise: {
    tier: "enterprise",
    name: "Enterprise",
    automationPercent: 55,
    humanEffort: "Dedicated CSM + continuous monitoring",
    monthlyPrice: 5999,
    icon: Shield,
    flowType: "consultation",
    rationale:
      "Your scale and audit requirements need a 45-minute discovery call to scope properly.",
  },
  custom: {
    tier: "custom",
    name: "Custom",
    automationPercent: 40,
    humanEffort: "White-glove + dedicated support",
    monthlyPrice: 14999,
    icon: Crown,
    flowType: "consultation",
    rationale:
      "Your enterprise needs require a 60-minute consultation to design a custom solution.",
  },
};

function calculateComplexityScore(answers: QuizAnswer): number {
  const weights = {
    companySize: 0.2,
    regions: 0.15,
    regulations: 0.25,
    auditTimeline: 0.15,
    integrations: 0.1,
    dataVolume: 0.15,
  };

  const companySizeScore =
    companySizeOptions.find((o) => o.value === answers.companySize)?.score || 0;

  const regionScore = Math.max(
    ...(answers.regions.length > 0
      ? answers.regions.map((r) => regionOptions.find((o) => o.value === r)?.score || 0)
      : [0]),
  );

  const regulationScore =
    answers.regulations.length > 0
      ? Math.min(
          100,
          answers.regulations.reduce((sum, r) => {
            const reg = regulationOptions.find((o) => o.value === r);
            return sum + (reg?.score || 0);
          }, 0),
        )
      : 0;

  const auditScore =
    auditTimelineOptions.find((o) => o.value === answers.auditTimeline)?.score || 0;
  const integrationScore =
    integrationOptions.find((o) => o.value === answers.integrations)?.score || 0;
  const dataScore = dataVolumeOptions.find((o) => o.value === answers.dataVolume)?.score || 0;

  return Math.round(
    companySizeScore * weights.companySize +
      regionScore * weights.regions +
      regulationScore * weights.regulations +
      auditScore * weights.auditTimeline +
      integrationScore * weights.integrations +
      dataScore * weights.dataVolume,
  );
}

function getTierRecommendation(score: number): TierRecommendation {
  if (score <= 25) return tierDefinitions.diy;
  if (score <= 45) return tierDefinitions.starter;
  if (score <= 65) return tierDefinitions.professional;
  if (score <= 85) return tierDefinitions.enterprise;
  return tierDefinitions.custom;
}

export default function QualificationQuiz() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer>({
    companySize: "",
    regions: [],
    regulations: [],
    auditTimeline: "",
    integrations: "",
    dataVolume: "",
  });
  const [showResult, setShowResult] = useState(false);

  const steps = [
    {
      id: "company_size",
      title: "Company Size",
      description: "How many employees are in your organization?",
      icon: Building2,
    },
    {
      id: "regions",
      title: "Operating Regions",
      description: "Where does your organization operate?",
      icon: Globe,
    },
    {
      id: "regulations",
      title: "Compliance Requirements",
      description: "Which regulations do you need to comply with?",
      icon: Shield,
    },
    {
      id: "audit_timeline",
      title: "Audit Timeline",
      description: "When is your next compliance audit or certification",
      icon: Clock,
    },
    {
      id: "integrations",
      title: "System Integrations",
      description: "How many systems/tools do you need to integrate",
      icon: Layers,
    },
    {
      id: "data_volume",
      title: "Data Volume",
      description: "How much personal data does your organization process?",
      icon: Users,
    },
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return answers.companySize !== "";
      case 1:
        return answers.regions.length > 0;
      case 2:
        return answers.regulations.length > 0;
      case 3:
        return answers.auditTimeline !== "";
      case 4:
        return answers.integrations !== "";
      case 5:
        return answers.dataVolume !== "";
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleRegionChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      regions: prev.regions.includes(value)
        ? prev.regions.filter((r) => r !== value)
        : [...prev.regions, value],
    }));
  };

  const handleRegulationChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      regulations: prev.regulations.includes(value)
        ? prev.regulations.filter((r) => r !== value)
        : [...prev.regulations, value],
    }));
  };

  const complexityScore = calculateComplexityScore(answers);
  const recommendation = getTierRecommendation(complexityScore);
  const StepIcon = steps[currentStep]?.icon || Building2;

  const breadcrumbs = [{ label: "Tools" }, { label: "Qualification Quiz" }];

  if (showResult) {
    const TierIcon = recommendation.icon;

    const resultContent = (
      <div data-testid="qualification-quiz-result">
        {" "}
        <main className="flex-1 flex items-center justify-center p-6">
          {" "}
          <div className="max-w-2xl w-full space-y-8">
            {" "}
            <div className="text-center space-y-2">
              {" "}
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                {" "}
                <CheckCircle2 className="h-8 w-8 text-primary" />{" "}
              </div>{" "}
              <h1
                className="text-2xl font-bold text-foreground"
                data-testid="text-recommendation-title"
              >
                Your Personalized Recommendation
              </h1>{" "}
              <p className="text-muted-foreground">Based on your compliance needs</p>{" "}
            </div>{" "}
            <Card
              className="border-primary/30 bg-muted/5 backdrop-blur-sm"
              data-testid="card-recommendation"
            >
              {" "}
              <CardHeader className="text-center pb-2">
                {" "}
                <div className="flex items-center justify-center gap-3 mb-4">
                  {" "}
                  <div className="p-3 rounded-xl bg-primary/20">
                    {" "}
                    <TierIcon className="h-8 w-8 text-primary" />{" "}
                  </div>{" "}
                  <div className="text-left">
                    {" "}
                    <CardTitle className="text-2xl text-foreground" data-testid="text-tier-name">
                      {recommendation.name}
                    </CardTitle>{" "}
                    <CardDescription className="text-primary">
                      {" "}
                      ${recommendation.monthlyPrice.toLocaleString()}/month
                    </CardDescription>{" "}
                  </div>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-6">
                {" "}
                <div className="p-4 rounded-lg bg-muted/10 border border-border">
                  {" "}
                  <p className="text-muted-foreground text-center">
                    {recommendation.rationale}
                  </p>{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <div className="p-4 rounded-lg bg-muted/10 border border-border text-center">
                    {" "}
                    <div
                      className="text-2xl font-bold text-primary"
                      data-testid="text-automation-percent"
                    >
                      {recommendation.automationPercent}%
                    </div>{" "}
                    <div className="text-sm text-muted-foreground">Automated</div>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-muted/10 border border-border text-center">
                    {" "}
                    <div className="text-2xl font-bold text-primary">
                      {100 - recommendation.automationPercent}%
                    </div>{" "}
                    <div className="text-sm text-muted-foreground">Human Expertise</div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-lg bg-muted/10 border border-border">
                  {" "}
                  <div className="text-sm text-muted-foreground mb-1">Support Level</div>{" "}
                  <div className="text-foreground font-medium">
                    {recommendation.humanEffort}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
                  {" "}
                  <div className="text-sm text-muted-foreground mb-1">
                    Your Complexity Score
                  </div>{" "}
                  <div className="flex items-center gap-4">
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <Progress value={complexityScore} className="h-3" />{" "}
                    </div>{" "}
                    <div
                      className="text-xl font-bold text-primary"
                      data-testid="text-complexity-score"
                    >
                      {complexityScore}/100
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex flex-col gap-3 pt-4">
                  {" "}
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() =>
                      setLocation(
                        `/consultation?tier=${recommendation.tier}&score=${complexityScore}`,
                      )
                    }
                    data-testid="button-schedule-consultation"
                  >
                    {" "}
                    <Users className="mr-2 h-5 w-5" />{" "}
                    {recommendation.tier === "diy" && "Schedule Quick Fit Call (15 min)"}
                    {recommendation.tier === "starter" && "Schedule Quick Fit Call (15 min)"}
                    {recommendation.tier === "professional" && "Schedule Onboarding Call (30 min)"}
                    {recommendation.tier === "enterprise" && "Schedule Discovery Call (45 min)"}
                    {recommendation.tier === "custom" &&
                      "Schedule Enterprise Consultation (60 min)"}
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full"
                    onClick={() => setLocation("/pricing")}
                    data-testid="button-view-all-plans"
                  >
                    {" "}
                    View All Plans
                  </Button>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <p className="text-center text-sm text-muted-foreground">
              {" "}
              Not quite right?{" "}
              <button
                onClick={() => {
                  setShowResult(false);
                  setCurrentStep(0);
                }}
                className="text-primary hover:underline"
                data-testid="button-retake-quiz"
              >
                Retake quiz
              </button>{" "}
              or{" "}
              <Link
                href="/pricing"
                className="text-primary hover:underline"
                data-testid="link-compare-plans"
              >
                compare all plans
              </Link>{" "}
            </p>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );

    if (isAuthenticated) {
      return resultContent;
    }

    return <PublicLayout breadcrumbs={breadcrumbs}> {resultContent}</PublicLayout>;
  }

  const quizContent = (
    <div data-testid="qualification-quiz-page">
      {" "}
      <div className="text-center mb-4 text-sm text-muted-foreground">
        {" "}
        Step {currentStep + 1} of {steps.length}
      </div>{" "}
      <main className="flex-1 flex items-center justify-center p-6">
        {" "}
        <div className="max-w-xl w-full space-y-8">
          {" "}
          <div className="space-y-2">
            {" "}
            <Progress value={progress} className="h-2" />{" "}
            <p className="text-sm text-muted-foreground text-center" data-testid="text-progress">
              {" "}
              {Math.round(progress)}% complete
            </p>{" "}
          </div>{" "}
          <Card className="border-border bg-card/50 backdrop-blur-sm" data-testid="card-quiz-step">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-3 mb-2">
                {" "}
                <div className="p-2 rounded-lg bg-primary/20">
                  {" "}
                  <StepIcon className="h-5 w-5 text-primary" />{" "}
                </div>{" "}
                <CardTitle className="text-xl text-foreground">
                  {steps[currentStep].title}
                </CardTitle>{" "}
              </div>{" "}
              <CardDescription className="text-muted-foreground">
                {" "}
                {steps[currentStep].description}
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              {currentStep === 0 && (
                <RadioGroup
                  value={answers.companySize}
                  onValueChange={(value) => setAnswers((prev) => ({ ...prev, companySize: value }))}
                  className="space-y-3"
                >
                  {" "}
                  {companySizeOptions.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/10 transition-colors"
                    >
                      {" "}
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        data-testid={`radio-company-size-${option.value}`}
                      />{" "}
                      <Label
                        htmlFor={option.value}
                        className="text-foreground cursor-pointer flex-1"
                      >
                        {" "}
                        {option.label}
                      </Label>{" "}
                    </div>
                  ))}
                </RadioGroup>
              )}
              {currentStep === 1 && (
                <div className="space-y-3">
                  {" "}
                  {regionOptions.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/10 transition-colors"
                    >
                      {" "}
                      <Checkbox
                        id={option.value}
                        checked={answers.regions.includes(option.value)}
                        onCheckedChange={() => handleRegionChange(option.value)}
                        data-testid={`checkbox-region-${option.value}`}
                      />{" "}
                      <Label
                        htmlFor={option.value}
                        className="text-foreground cursor-pointer flex-1"
                      >
                        {" "}
                        {option.label}
                      </Label>{" "}
                    </div>
                  ))}
                </div>
              )}
              {currentStep === 2 && (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {" "}
                  {regulationOptions.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/10 transition-colors"
                    >
                      {" "}
                      <Checkbox
                        id={option.value}
                        checked={answers.regulations.includes(option.value)}
                        onCheckedChange={() => handleRegulationChange(option.value)}
                        data-testid={`checkbox-regulation-${option.value}`}
                      />{" "}
                      <Label
                        htmlFor={option.value}
                        className="text-foreground cursor-pointer flex-1"
                      >
                        {" "}
                        {option.label}
                      </Label>{" "}
                      {option.complexity >= 3 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                          {" "}
                          {option.complexity === 4 ? "Audit-Heavy" : "Advanced"}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {currentStep === 3 && (
                <RadioGroup
                  value={answers.auditTimeline}
                  onValueChange={(value) =>
                    setAnswers((prev) => ({ ...prev, auditTimeline: value }))
                  }
                  className="space-y-3"
                >
                  {" "}
                  {auditTimelineOptions.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/10 transition-colors"
                    >
                      {" "}
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        data-testid={`radio-audit-${option.value}`}
                      />{" "}
                      <Label
                        htmlFor={option.value}
                        className="text-foreground cursor-pointer flex-1"
                      >
                        {" "}
                        {option.label}
                      </Label>{" "}
                    </div>
                  ))}
                </RadioGroup>
              )}
              {currentStep === 4 && (
                <RadioGroup
                  value={answers.integrations}
                  onValueChange={(value) =>
                    setAnswers((prev) => ({ ...prev, integrations: value }))
                  }
                  className="space-y-3"
                >
                  {" "}
                  {integrationOptions.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/10 transition-colors"
                    >
                      {" "}
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        data-testid={`radio-integrations-${option.value}`}
                      />{" "}
                      <Label
                        htmlFor={option.value}
                        className="text-foreground cursor-pointer flex-1"
                      >
                        {" "}
                        {option.label}
                      </Label>{" "}
                    </div>
                  ))}
                </RadioGroup>
              )}
              {currentStep === 5 && (
                <RadioGroup
                  value={answers.dataVolume}
                  onValueChange={(value) => setAnswers((prev) => ({ ...prev, dataVolume: value }))}
                  className="space-y-3"
                >
                  {" "}
                  {dataVolumeOptions.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/10 transition-colors"
                    >
                      {" "}
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        data-testid={`radio-data-volume-${option.value}`}
                      />{" "}
                      <Label
                        htmlFor={option.value}
                        className="text-foreground cursor-pointer flex-1"
                      >
                        {" "}
                        {option.label}
                      </Label>{" "}
                    </div>
                  ))}
                </RadioGroup>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <div className="flex justify-between gap-4">
            {" "}
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              data-testid="button-quiz-back"
            >
              {" "}
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>{" "}
            <Button onClick={handleNext} disabled={!canProceed()} data-testid="button-quiz-next">
              {" "}
              {currentStep === steps.length - 1 ? "See Recommendation" : "Next"}
              <ArrowRight className="ml-2 h-4 w-4" />{" "}
            </Button>{" "}
          </div>{" "}
          <p className="text-center text-sm text-muted-foreground">Takes about 2 minutes</p>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );

  if (isAuthenticated) {
    return quizContent;
  }

  return <PublicLayout breadcrumbs={breadcrumbs}> {quizContent}</PublicLayout>;
}
