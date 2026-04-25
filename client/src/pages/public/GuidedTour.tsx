import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useOnboarding } from "@/hooks/use-onboarding";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowRight,
  ArrowLeft,
  Shield,
  Network,
  Library,
  Key,
  Workflow,
  Scale,
  Plug,
  CheckCircle2,
  Home,
  X,
  Sparkles,
  Globe,
  FileCheck,
  Lock,
  Zap,
  Database,
  TrendingUp,
  Rocket,
  SkipForward,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

type TourStep =
  | "welcome"
  | "chain-evidence"
  | "controls-library"
  | "crypto-shredding"
  | "workflow-automation"
  | "mica-dora"
  | "integration-hub"
  | "completion";

interface StepConfig {
  id: TourStep;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Shield;
  iconColor: string;
  metrics: { value: string; label: string }[];
  highlights: string[];
}

const tourSteps: StepConfig[] = [
  {
    id: "welcome",
    title: "Welcome to Halogate",
    subtitle: "Enterprise Blockchain Compliance Platform",
    description: "Halogate is the first compliance platform purpose-built for",
    icon: Shield,
    iconColor: "text-primary",
    metrics: [
      { value: "75+", label: "Frameworks" },
      { value: "2,000+", label: "Controls" },
      { value: "15+", label: "Policies" },
    ],
    highlights: [
      "Built for blockchain-native operations",
      "Enterprise-grade security and audit trails",
      "AI-powered compliance automation",
      "Real-time regulatory monitoring",
    ],
  },
  {
    id: "chain-evidence",
    title: "Chain Evidence Mesh",
    subtitle: "Multi-Chain Compliance Telemetry",
    description: "Monitor and collect compliance evidence",
    icon: Network,
    iconColor: "text-cyan-400",
    metrics: [
      { value: "30+", label: "Networks" },
      { value: "Real-time", label: "Monitoring" },
      { value: "Immutable", label: "Evidence" },
    ],
    highlights: [
      "Support for Ethereum, Polygon, Solana, and more",
      "Automated transaction classification",
      "Cross-chain evidence correlation",
      "Blockchain-native audit trails",
    ],
  },
  {
    id: "controls-library",
    title: "Controls Library",
    subtitle: "Compliance Coverage",
    description: "Access the most library of compliance controls for",
    icon: Library,
    iconColor: "text-amber-400",
    metrics: [
      { value: "2,000+", label: "Controls" },
      { value: "75+", label: "Frameworks" },
      { value: "85%", label: "Auto-mapped" },
    ],
    highlights: [
      "Pre-mapped control relationships",
      "Gap analysis and remediation tracking",
      "Evidence collection automation",
      "Framework crosswalks included",
    ],
  },
  {
    id: "crypto-shredding",
    title: "Crypto-Shredding",
    subtitle: "GDPR Right-to-be-Forgotten for Blockchain",
    description: "Implement GDPR-compliant data erasure for blockchain operations through",
    icon: Key,
    iconColor: "text-red-400",
    metrics: [
      { value: "GDPR", label: "Aligned" },
      { value: "Instant", label: "Key Destruction" },
      { value: "Auditable", label: "Certificates" },
    ],
    highlights: [
      "Automated DSAR processing",
      "Destruction certificate generation",
      "Key management integration",
      "Audit trail preservation",
    ],
  },
  {
    id: "workflow-automation",
    title: "Workflow Automation",
    subtitle: "Pre-built Compliance Workflows",
    description: "Accelerate your compliance program with 120+ pre-built workflows",
    icon: Workflow,
    iconColor: "text-green-400",
    metrics: [
      { value: "120+", label: "Workflows" },
      { value: "80%", label: "Time Saved" },
      { value: "24/7", label: "Automation" },
    ],
    highlights: [
      "No-code workflow builder",
      "Smart task assignment",
      "SLA tracking and alerts",
      "Integration triggers",
    ],
  },
  {
    id: "mica-dora",
    title: "MiCA/DORA Compliance",
    subtitle: "EU Crypto Regulation Coverage",
    description: "Stay ahead of European crypto regulations with MiCA",
    icon: Scale,
    iconColor: "text-blue-400",
    metrics: [
      { value: "Full", label: "MiCA Coverage" },
      { value: "Complete", label: "DORA Support" },
      { value: "Auto", label: "Gap Analysis" },
    ],
    highlights: [
      "VASP registration support",
      "Stablecoin reserve reporting",
      "ICT risk management",
      "Travel Rule compliance",
    ],
  },
  {
    id: "integration-hub",
    title: "Integration Hub",
    subtitle: "Connect Your Entire Stack",
    description: "Connect Halogate to your existing tools with 170+",
    icon: Plug,
    iconColor: "text-purple-400",
    metrics: [
      { value: "170+", label: "Connectors" },
      { value: "REST/GraphQL", label: "APIs" },
      { value: "Webhooks", label: "Real-time" },
    ],
    highlights: [
      "CertiK, Chainalysis integration",
      "SIEM and ticketing systems",
      "Cloud provider connectors",
      "Custom API builder",
    ],
  },
  {
    id: "completion",
    title: "Ready to Get Started?",
    subtitle: "Your Compliance Journey Begins Here",
    description: "You've seen the key features of Halogate",
    icon: CheckCircle2,
    iconColor: "text-primary",
    metrics: [
      { value: "< 30", label: "Days to Launch" },
      { value: "75", label: "Frameworks" },
      { value: "15", label: "Policies" },
    ],
    highlights: [
      "Self-service onboarding",
      "Direct team access",
      "Ongoing training included",
      "Business hours support",
    ],
  },
];

const stepOrder: TourStep[] = [
  "welcome",
  "chain-evidence",
  "controls-library",
  "crypto-shredding",
  "workflow-automation",
  "mica-dora",
  "integration-hub",
  "completion",
];

export default function GuidedTour() {
  const [currentStep, setCurrentStep] = useState<TourStep>("welcome");
  const { isAuthenticated } = useAuth();
  const { completeOnboarding, skipOnboarding } = useOnboarding();
  const currentIndex = stepOrder.indexOf(currentStep);
  const stepConfig = tourSteps.find((s) => s.id === currentStep)!;
  const totalSteps = stepOrder.length;
  const progressPercent = ((currentIndex + 1) / totalSteps) * 100;

  const goToNext = () => {
    if (currentIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentIndex + 1]);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
    }
  };

  const skipToEnd = () => {
    setCurrentStep("completion");
  };

  const handleCompleteTour = () => {
    completeOnboarding();
  };

  const handleSkipTour = () => {
    skipOnboarding();
  };

  const isFirstStep = currentIndex === 0;
  const isLastStep = currentStep === "completion";

  return (
    <div className="min-h-screen bg-background" data-testid="guided-tour-page">
      {" "}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
        {" "}
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-6 py-4">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <Link href="/">
              {" "}
              <div className="flex items-center gap-3 cursor-pointer" data-testid="link-logo-home">
                {" "}
                <img
                  src={halogateLogoUrl}
                  alt="Halogate logo"
                  className="h-10 w-10 rounded-lg object-cover"
                />{" "}
                <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Badge variant="outline" className="hidden sm:flex" data-testid="badge-step-indicator">
              {" "}
              Step {currentIndex + 1} of {totalSteps}
            </Badge>{" "}
            <ThemeToggle />{" "}
            <Button
              asChild
              variant="ghost"
              size="icon"
              data-testid="button-close-tour"
              aria-label="Close"
            >
              <Link href="/">
                {" "}
                <X className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="px-6 pb-2">
          {" "}
          <Progress value={progressPercent} className="h-1" data-testid="progress-tour" />{" "}
        </div>{" "}
      </header>{" "}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {" "}
        <AnimatePresence mode="wait">
          {" "}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {" "}
            {isLastStep ? (
              <CompletionScreen
                isAuthenticated={isAuthenticated}
                onComplete={handleCompleteTour}
                onSkip={handleSkipTour}
              />
            ) : (
              <StepContent
                config={stepConfig}
                logoUrl={stepConfig.id === "welcome" ? halogateLogoUrl : undefined}
              />
            )}
          </motion.div>{" "}
        </AnimatePresence>{" "}
        <motion.div
          className="flex flex-wrap items-center justify-between gap-4 mt-12 pt-8 border-t"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <Button
              variant="outline"
              onClick={goToPrevious}
              disabled={isFirstStep}
              data-testid="button-previous"
            >
              {" "}
              <ArrowLeft className="h-4 w-4 mr-2" /> Previous
            </Button>{" "}
            {!isLastStep && (
              <Button
                variant="ghost"
                onClick={skipToEnd}
                className="text-muted-foreground"
                data-testid="button-skip"
              >
                {" "}
                Skip to end
              </Button>
            )}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            {stepOrder.map((step, idx) => (
              <button
                key={step}
                onClick={() => setCurrentStep(step)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  idx === currentIndex
                    ? "bg-primary w-6"
                    : idx < currentIndex
                      ? "bg-primary/60"
                      : "bg-muted-foreground/30"
                }`}
                data-testid={`dot-step-${idx}`}
              />
            ))}
          </div>{" "}
          <div>
            {" "}
            {!isLastStep ? (
              <Button onClick={goToNext} data-testid="button-next">
                {" "}
                Next
                <ArrowRight className="h-4 w-4 ml-2" />{" "}
              </Button>
            ) : (
              <Button asChild data-testid="button-request-demo-footer">
                <Link href="/request-demo">
                  {" "}
                  Get Started
                  <ArrowRight className="h-4 w-4 ml-2" />{" "}
                </Link>
              </Button>
            )}
          </div>{" "}
        </motion.div>{" "}
      </main>{" "}
    </div>
  );
}

function StepContent({ config, logoUrl }: { config: StepConfig; logoUrl?: string }) {
  const Icon = config.icon;

  return (
    <div className="grid lg:grid-cols-2 gap-12 items-center">
      {" "}
      <div className="space-y-6">
        {" "}
        <div>
          {" "}
          <Badge variant="secondary" className="mb-4" data-testid="badge-step-subtitle">
            {" "}
            {config.subtitle}
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="text-step-title"
          >
            {" "}
            {config.title}
          </h1>{" "}
          <p
            className="text-lg text-muted-foreground leading-relaxed"
            data-testid="text-step-description"
          >
            {" "}
            {config.description}
          </p>{" "}
        </div>{" "}
        <div className="grid grid-cols-3 gap-4">
          {" "}
          {config.metrics.map((metric, idx) => (
            <Card key={idx} className="text-center" data-testid={`card-metric-${idx}`}>
              {" "}
              <CardContent className="pt-6 pb-4">
                {" "}
                <div className="text-2xl md:text-3xl font-bold text-primary mb-1">
                  {" "}
                  {metric.value}
                </div>{" "}
                <div className="text-sm text-muted-foreground"> {metric.label}</div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <ul className="space-y-3">
          {" "}
          {config.highlights.map((highlight, idx) => (
            <motion.li
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
              className="flex items-center gap-3"
              data-testid={`highlight-${idx}`}
            >
              {" "}
              <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />{" "}
              </div>{" "}
              <span className="text-muted-foreground">{highlight}</span>{" "}
            </motion.li>
          ))}
        </ul>{" "}
      </div>{" "}
      <div className="flex items-center justify-center">
        {" "}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative"
        >
          {" "}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl" />{" "}
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Halogate logo"
              className="h-48 w-48 md:h-56 md:w-56 rounded-2xl object-cover shadow-2xl ring-2 ring-primary/20"
            />
          ) : (
            <Card className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center border-2 border-primary/20">
              {" "}
              <Icon className={`h-24 w-24 md:h-32 md:w-32 ${config.iconColor}`} />{" "}
            </Card>
          )}
          <motion.div
            className="absolute -top-4 -right-4 bg-primary text-primary-foreground rounded-full p-3"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {" "}
            <Sparkles className="h-5 w-5" />{" "}
          </motion.div>{" "}
        </motion.div>{" "}
      </div>{" "}
    </div>
  );
}

interface CompletionScreenProps {
  isAuthenticated: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

function CompletionScreen({ isAuthenticated, onComplete, onSkip }: CompletionScreenProps) {
  const featuresSummary = [
    { icon: Network, label: "Chain Evidence Mesh", detail: "30+ networks" },
    { icon: Library, label: "Controls Library", detail: "2,000+ controls" },
    { icon: Key, label: "Crypto-Shredding", detail: "GDPR aligned" },
    { icon: Workflow, label: "Workflow Automation", detail: "120+ workflows" },
    { icon: Scale, label: "MiCA/DORA", detail: "Full coverage" },
    { icon: Plug, label: "Integration Hub", detail: "170+ connectors" },
  ];

  return (
    <div className="text-center space-y-12">
      {" "}
      <div className="space-y-4">
        {" "}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10"
        >
          {" "}
          <CheckCircle2 className="h-10 w-10 text-primary" />{" "}
        </motion.div>{" "}
        <h1
          className="text-4xl md:text-5xl font-bold tracking-tight"
          data-testid="text-completion-title"
        >
          {" "}
          Tour Complete!
        </h1>{" "}
        <p
          className="text-xl text-muted-foreground max-w-2xl mx-auto"
          data-testid="text-completion-subtitle"
        >
          You've explored the key features of Halogate
        </p>{" "}
      </div>{" "}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {" "}
        {featuresSummary.map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * idx }}
          >
            {" "}
            <Card className="h-full hover-elevate" data-testid={`card-summary-${idx}`}>
              {" "}
              <CardContent className="pt-6 pb-4 flex items-center gap-4">
                {" "}
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {" "}
                  <feature.icon className="h-5 w-5 text-primary" />{" "}
                </div>{" "}
                <div className="text-left">
                  {" "}
                  <div className="font-medium">{feature.label}</div>{" "}
                  <div className="text-sm text-muted-foreground">{feature.detail}</div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </motion.div>
        ))}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-8">
        {" "}
        {isAuthenticated ? (
          <>
            {" "}
            <Button size="lg" onClick={onComplete} data-testid="button-complete-tour">
              {" "}
              <Rocket className="h-4 w-4 mr-2" /> Complete Tour & Go to Dashboard
            </Button>{" "}
            <Button size="lg" variant="outline" onClick={onSkip} data-testid="button-skip-tour">
              {" "}
              <SkipForward className="h-4 w-4 mr-2" /> Skip Tour
            </Button>{" "}
          </>
        ) : (
          <>
            {" "}
            <Button size="lg" asChild data-testid="button-request-demo-cta">
              <Link href="/request-demo">
                {" "}
                Get Started
                <ArrowRight className="h-4 w-4 ml-2" />{" "}
              </Link>
            </Button>{" "}
            <Button size="lg" variant="outline" asChild data-testid="button-view-pricing">
              <Link href="/pricing"> View Pricing</Link>
            </Button>{" "}
          </>
        )}
        <Button size="lg" variant="ghost" asChild data-testid="button-back-home">
          <Link href="/">
            {" "}
            <Home className="h-4 w-4 mr-2" /> Back to Home
          </Link>
        </Button>{" "}
      </div>{" "}
      <div className="pt-8 border-t max-w-2xl mx-auto">
        {" "}
        <p className="text-sm text-muted-foreground">Have questions? Our team is ready to</p>{" "}
        <div className="flex items-center justify-center gap-6 mt-4 text-sm">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Lock className="h-4 w-4 text-primary" /> <span>Security-First Design</span>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Globe className="h-4 w-4 text-primary" /> <span>GDPR-Aligned Practices</span>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Zap className="h-4 w-4 text-primary" /> <span>Cloud-Native Platform</span>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
