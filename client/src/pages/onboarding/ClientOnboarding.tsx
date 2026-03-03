import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Building2,
  Shield,
  FileCheck,
  Users,
  Loader2,
  PartyPopper,
  AlertTriangle,
  XCircle,
  Scale,
  Plus,
  Trash2,
  Mail,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ClientOnboardingChecklist } from "@shared/schema-onboarding";
import confetti from "canvas-confetti";

const STEP_DEFINITIONS = [
  { id: "org_profile", title: "Organization Profile", icon: Building2, description: "Tell us about your company" },
  { id: "regulatory_scope", title: "Regulatory Scoping", icon: Scale, description: "Define your regulatory landscape" },
  { id: "compliance_program", title: "Compliance Program Setup", icon: Shield, description: "Configure your compliance program" },
  { id: "initial_assessment", title: "Risk Assessment", icon: AlertTriangle, description: "Quick risk assessment questionnaire" },
  { id: "evidence_setup", title: "Evidence Setup", icon: FileCheck, description: "Set up evidence collection" },
  { id: "team_setup", title: "Team Configuration", icon: Users, description: "Invite your team members" },
];

const INDUSTRIES = [
  "Financial Services", "Healthcare", "Technology", "Blockchain / Crypto",
  "E-Commerce", "Manufacturing", "Education", "Government",
  "Telecommunications", "Energy", "Real Estate", "Legal Services",
];

const COMPANY_SIZES = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-1000", label: "201-1,000 employees" },
  { value: "1001+", label: "1,001+ employees" },
];

const FRAMEWORKS = [
  { id: "iso27001", label: "ISO 27001", description: "Information security management systems", category: "security" as const },
  { id: "iso27701", label: "ISO 27701", description: "Privacy Information Management System", category: "privacy" as const },
  { id: "gdpr", label: "GDPR", description: "EU General Data Protection Regulation", category: "privacy" as const },
  { id: "mica", label: "MiCA", description: "Markets in Crypto-Assets Regulation", category: "regulatory" as const },
  { id: "soc2", label: "SOC 2", description: "Service Organization Control 2", category: "security" as const },
  { id: "hipaa", label: "HIPAA", description: "Health Insurance Portability and Accountability Act", category: "privacy" as const },
  { id: "pci_dss", label: "PCI DSS", description: "Payment Card Industry Data Security Standard", category: "security" as const },
  { id: "nist", label: "NIST CSF", description: "Cybersecurity Framework", category: "security" as const },
  { id: "ccpa", label: "CCPA/CPRA", description: "California Consumer Privacy Act", category: "privacy" as const },
  { id: "dora", label: "DORA", description: "Digital Operational Resilience Act", category: "regulatory" as const },
  { id: "casp_esma", label: "CASP/ESMA", description: "Crypto-Asset Service Provider Regulation", category: "regulatory" as const },
  { id: "genius_act", label: "GENIUS Act", description: "US Stablecoin Regulation Framework", category: "financial" as const },
  { id: "occ_banking", label: "OCC Banking", description: "Office of Comptroller of Currency Standards", category: "financial" as const },
];

const JURISDICTIONS = [
  { id: "eu", label: "European Union", frameworks: ["gdpr", "mica", "dora", "casp_esma"] },
  { id: "us", label: "United States", frameworks: ["soc2", "hipaa", "ccpa", "nist", "genius_act", "occ_banking"] },
  { id: "uk", label: "United Kingdom", frameworks: ["iso27001", "iso27701", "gdpr"] },
  { id: "singapore", label: "Singapore (MAS)", frameworks: ["iso27001", "iso27701"] },
  { id: "hong_kong", label: "Hong Kong (SFC/HKMA)", frameworks: ["iso27001", "iso27701"] },
  { id: "japan", label: "Japan (FSA/JFSA)", frameworks: ["iso27001", "iso27701"] },
  { id: "australia", label: "Australia (ASIC)", frameworks: ["iso27001", "iso27701"] },
  { id: "brazil", label: "Brazil (CVM)", frameworks: ["iso27001", "gdpr"] },
  { id: "canada", label: "Canada (CSA/OSFI)", frameworks: ["iso27001", "soc2", "iso27701"] },
  { id: "south_korea", label: "South Korea (FSC)", frameworks: ["iso27001", "iso27701"] },
  { id: "uae", label: "UAE (VARA/DFSA)", frameworks: ["iso27001", "casp_esma"] },
  { id: "cayman_islands", label: "Cayman Islands", frameworks: ["iso27001", "occ_banking"] },
  { id: "bermuda", label: "Bermuda (BMA)", frameworks: ["iso27001", "casp_esma"] },
];

const MATURITY_LEVELS = [
  { value: "starting_fresh", label: "Starting Fresh", description: "No existing compliance program" },
  { value: "basic", label: "Basic Program", description: "Some policies and procedures in place" },
  { value: "intermediate", label: "Intermediate", description: "Documented program with regular reviews" },
  { value: "advanced", label: "Advanced", description: "Mature program with continuous monitoring" },
];

const PRIORITY_AREAS = [
  "Data Protection", "Access Control", "Incident Response", "Business Continuity",
  "Vendor Management", "Asset Management", "Network Security", "Change Management",
  "Audit & Monitoring", "Employee Training",
];

const RISK_QUESTIONS = [
  { id: "eu_data", question: "Do you process personal data of EU citizens?", riskWeight: 2 },
  { id: "blockchain", question: "Do you operate blockchain nodes or smart contracts?", riskWeight: 2 },
  { id: "security_team", question: "Do you have a dedicated security team?", riskWeight: -2 },
  { id: "documented_policies", question: "Do you currently have documented security policies?", riskWeight: -1 },
  { id: "data_breach", question: "Have you experienced a data breach in the past 12 months?", riskWeight: 3 },
  { id: "third_party", question: "Do you use third-party data processors?", riskWeight: 1 },
  { id: "incident_response", question: "Do you have an incident response plan?", riskWeight: -2 },
];

const EVIDENCE_METHODS = [
  { value: "manual", label: "Manual Upload", description: "Upload evidence documents manually" },
  { value: "integration", label: "Integration Sync", description: "Connect tools for automatic evidence collection" },
  { value: "hybrid", label: "Hybrid", description: "Combine manual uploads with automated integrations" },
];

const AVAILABLE_INTEGRATIONS = [
  "AWS", "Azure", "Google Cloud", "GitHub", "GitLab",
  "Jira", "Slack", "Microsoft 365", "Okta", "Datadog",
];

const EVIDENCE_TYPES = [
  "Security Policies", "Access Logs", "Penetration Test Reports",
  "Vulnerability Scans", "Training Records", "Incident Reports",
  "Business Continuity Plans", "Vendor Assessments", "Data Processing Records",
  "Encryption Certificates",
];

const TEAM_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "compliance_manager", label: "Compliance Manager" },
  { value: "auditor", label: "Auditor" },
  { value: "privacy_manager", label: "Privacy Manager" },
];

interface StepData {
  org_profile: {
    companyName: string;
    industry: string;
    companySize: string;
    headquarters: string;
    handlesBlockchain: boolean;
    frameworks: string[];
  };
  regulatory_scope: {
    jurisdictions: string[];
    selectedFrameworks: string[];
  };
  compliance_program: {
    maturityLevel: string;
    priorityAreas: string[];
    timeline: string;
  };
  initial_assessment: {
    answers: Record<string, boolean | null>;
  };
  evidence_setup: {
    collectionMethod: string;
    integrations: string[];
    evidenceTypes: string[];
  };
  team_setup: {
    members: { name: string; email: string; role: string }[];
    notifications: { email: boolean; slack: boolean; inApp: boolean };
  };
}

const defaultStepData: StepData = {
  org_profile: { companyName: "", industry: "", companySize: "", headquarters: "", handlesBlockchain: false, frameworks: [] },
  regulatory_scope: { jurisdictions: [], selectedFrameworks: [] },
  compliance_program: { maturityLevel: "", priorityAreas: [], timeline: "" },
  initial_assessment: { answers: {} },
  evidence_setup: { collectionMethod: "", integrations: [], evidenceTypes: [] },
  team_setup: { members: [], notifications: { email: true, slack: false, inApp: true } },
};

interface ChecklistResponse {
  steps: ClientOnboardingChecklist[];
  overallProgress: number;
  currentStep: string;
}

function getRiskScore(answers: Record<string, boolean | null>): { score: number; level: string; color: string } {
  let score = 50;
  for (const q of RISK_QUESTIONS) {
    const answer = answers[q.id];
    if (answer === true) score += q.riskWeight * 5;
    else if (answer === false) score -= q.riskWeight * 5;
  }
  score = Math.max(0, Math.min(100, score));
  if (score >= 70) return { score, level: "High Risk", color: "text-red-600 dark:text-red-400" };
  if (score >= 40) return { score, level: "Medium Risk", color: "text-amber-600 dark:text-amber-400" };
  return { score, level: "Low Risk", color: "text-emerald-600 dark:text-emerald-400" };
}

export default function ClientOnboarding() {
  const { toast } = useToast();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepData, setStepData] = useState<StepData>(defaultStepData);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);

  const { data: checklist, isLoading, isError, refetch } = useQuery<ChecklistResponse>({
    queryKey: ["/api/client-onboarding/checklist"],
  });

  const initializeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/client-onboarding/initialize"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/client-onboarding/checklist"] });
      toast({ title: "Onboarding Started", description: "Your onboarding checklist has been created." });
    },
    onError: () => {
      toast({ title: "Initialization Failed", description: "Could not start onboarding. Please try again.", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: ({ stepId, metadata }: { stepId: string; metadata: any }) =>
      apiRequest("POST", `/api/client-onboarding/steps/${stepId}/complete`, { metadata }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/client-onboarding/checklist"] });
    },
    onError: () => {
      toast({ title: "Save Failed", description: "Could not save step data. Please try again.", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (checklist?.steps) {
      const completed = new Set<number>();
      checklist.steps.forEach((step) => {
        const idx = STEP_DEFINITIONS.findIndex((d) => d.id === step.stepId);
        if (idx >= 0 && step.status === "completed") {
          completed.add(idx);
          if (step.metadata) {
            const key = step.stepId as keyof StepData;
            setStepData((prev) => ({ ...prev, [key]: { ...prev[key], ...(step.metadata as any) } }));
          }
        }
      });
      setCompletedSteps(completed);
      if (checklist.currentStep) {
        const idx = STEP_DEFINITIONS.findIndex((d) => d.id === checklist.currentStep);
        if (idx >= 0 && !completed.has(idx)) setCurrentStepIndex(idx);
      }
    }
  }, [checklist]);

  const triggerConfetti = useCallback(() => {
    const duration = 3000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  const updateStepField = useCallback(<K extends keyof StepData>(step: K, field: keyof StepData[K], value: any) => {
    setStepData((prev) => ({
      ...prev,
      [step]: { ...prev[step], [field]: value },
    }));
  }, []);

  const toggleArrayItem = useCallback(<K extends keyof StepData>(step: K, field: keyof StepData[K], item: string) => {
    setStepData((prev) => {
      const arr = (prev[step] as any)[field] as string[];
      const next = arr.includes(item) ? arr.filter((i: string) => i !== item) : [...arr, item];
      return { ...prev, [step]: { ...prev[step], [field]: next } };
    });
  }, []);

  const validateStep = useCallback((index: number): string | null => {
    const stepId = STEP_DEFINITIONS[index].id as keyof StepData;
    const data = stepData[stepId];

    switch (stepId) {
      case "org_profile": {
        const d = data as StepData["org_profile"];
        if (!d.companyName.trim()) return "Company name is required";
        if (!d.industry) return "Please select an industry";
        if (!d.companySize) return "Please select company size";
        return null;
      }
      case "regulatory_scope": {
        const d = data as StepData["regulatory_scope"];
        if (d.jurisdictions.length === 0) return "Please select at least one jurisdiction";
        if (d.selectedFrameworks.length === 0) return "Please select at least one framework";
        return null;
      }
      case "compliance_program": {
        const d = data as StepData["compliance_program"];
        if (!d.maturityLevel) return "Please select a maturity level";
        if (d.priorityAreas.length === 0) return "Please select at least one priority area";
        if (!d.timeline) return "Please select a timeline";
        return null;
      }
      case "initial_assessment": {
        const d = data as StepData["initial_assessment"];
        const answered = Object.values(d.answers).filter((v) => v !== null).length;
        if (answered < RISK_QUESTIONS.length) return "Please answer all risk assessment questions";
        return null;
      }
      case "evidence_setup": {
        const d = data as StepData["evidence_setup"];
        if (!d.collectionMethod) return "Please select an evidence collection method";
        if (d.evidenceTypes.length === 0) return "Please select at least one evidence type";
        return null;
      }
      case "team_setup":
        return null;
    }
    return null;
  }, [stepData]);

  const saveCurrentStep = useCallback(async () => {
    const stepDef = STEP_DEFINITIONS[currentStepIndex];
    const stepId = stepDef.id as keyof StepData;
    const metadata = stepData[stepId];
    await completeMutation.mutateAsync({ stepId: stepDef.id, metadata });
    setCompletedSteps((prev) => new Set(prev).add(currentStepIndex));
  }, [currentStepIndex, stepData, completeMutation]);

  const handleNext = useCallback(async () => {
    const error = validateStep(currentStepIndex);
    if (error) {
      toast({ title: "Validation Error", description: error, variant: "destructive" });
      return;
    }
    try {
      await saveCurrentStep();
      if (currentStepIndex < STEP_DEFINITIONS.length - 1) {
        setCurrentStepIndex(currentStepIndex + 1);
      }
    } catch {
      // error already handled in mutation
    }
  }, [currentStepIndex, validateStep, saveCurrentStep, toast]);

  const handlePrev = useCallback(() => {
    if (currentStepIndex > 0) setCurrentStepIndex(currentStepIndex - 1);
  }, [currentStepIndex]);

  const handleComplete = useCallback(async () => {
    const error = validateStep(currentStepIndex);
    if (error) {
      toast({ title: "Validation Error", description: error, variant: "destructive" });
      return;
    }
    try {
      await saveCurrentStep();
      setShowCelebration(true);
      triggerConfetti();
    } catch {
      // error handled in mutation
    }
  }, [currentStepIndex, validateStep, saveCurrentStep, triggerConfetti, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full" data-testid="loading-state">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-full p-8" data-testid="error-state">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            </div>
            <CardTitle>Failed to Load Onboarding</CardTitle>
            <CardDescription>We couldn't load your onboarding checklist. Please try again.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button onClick={() => refetch()} data-testid="button-retry-onboarding">Retry</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const steps = checklist?.steps || [];

  if (steps.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle>Welcome to Halogate</CardTitle>
            <CardDescription>Let's get your organization set up for compliance success. This guided onboarding will walk you through the essential steps.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button onClick={() => initializeMutation.mutate()} disabled={initializeMutation.isPending} data-testid="button-initialize-onboarding">
              {initializeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowRight className="w-4 h-4 mr-2" />}
              Start Onboarding
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showCelebration) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center animate-bounce">
                <PartyPopper className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <CardTitle className="text-2xl">Onboarding Complete!</CardTitle>
            <CardDescription className="text-base mt-2">
              Congratulations! Your organization is fully set up and ready to manage compliance with Halogate.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-3 flex-wrap">
            <Link href="/mission-control">
              <Button data-testid="link-go-to-dashboard">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progressPercent = Math.round(((completedSteps.size) / STEP_DEFINITIONS.length) * 100);
  const isLastStep = currentStepIndex === STEP_DEFINITIONS.length - 1;

  return (
    <div className="h-full overflow-auto p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-onboarding-title">Organization Onboarding</h1>
          <p className="text-muted-foreground mt-1">Complete the steps below to set up your compliance program</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-muted-foreground">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} data-testid="progress-onboarding" />
          </CardContent>
        </Card>

        <div className="flex gap-1 md:gap-2 overflow-x-auto pb-2">
          {STEP_DEFINITIONS.map((step, idx) => {
            const isCompleted = completedSteps.has(idx);
            const isCurrent = idx === currentStepIndex;
            const StepIcon = step.icon;
            return (
              <button
                key={step.id}
                onClick={() => setCurrentStepIndex(idx)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm whitespace-nowrap transition-colors shrink-0 ${
                  isCurrent
                    ? "bg-primary text-primary-foreground"
                    : isCompleted
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}
                data-testid={`step-indicator-${step.id}`}
              >
                <div className="flex items-center justify-center w-6 h-6 rounded-full shrink-0">
                  {isCompleted ? <Check className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                </div>
                <span className="hidden md:inline">{step.title}</span>
                <span className="md:hidden">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              {(() => {
                const Icon = STEP_DEFINITIONS[currentStepIndex].icon;
                return (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                );
              })()}
              <div>
                <CardTitle>{STEP_DEFINITIONS[currentStepIndex].title}</CardTitle>
                <CardDescription>{STEP_DEFINITIONS[currentStepIndex].description}</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="self-start mt-2">
              Step {currentStepIndex + 1} of {STEP_DEFINITIONS.length}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentStepIndex === 0 && <OrgProfileStep data={stepData.org_profile} update={(f, v) => updateStepField("org_profile", f, v)} toggle={(f, i) => toggleArrayItem("org_profile", f, i)} />}
            {currentStepIndex === 1 && <RegulatoryScopeStep data={stepData.regulatory_scope} orgData={stepData.org_profile} update={(f, v) => updateStepField("regulatory_scope", f, v)} toggle={(f, i) => toggleArrayItem("regulatory_scope", f, i)} />}
            {currentStepIndex === 2 && <ComplianceProgramStep data={stepData.compliance_program} update={(f, v) => updateStepField("compliance_program", f, v)} toggle={(f, i) => toggleArrayItem("compliance_program", f, i)} />}
            {currentStepIndex === 3 && <RiskAssessmentStep data={stepData.initial_assessment} update={(f, v) => updateStepField("initial_assessment", f, v)} />}
            {currentStepIndex === 4 && <EvidenceSetupStep data={stepData.evidence_setup} update={(f, v) => updateStepField("evidence_setup", f, v)} toggle={(f, i) => toggleArrayItem("evidence_setup", f, i)} />}
            {currentStepIndex === 5 && <TeamSetupStep data={stepData.team_setup} update={(f, v) => updateStepField("team_setup", f, v)} />}

            <div className="flex items-center justify-between gap-3 pt-4 border-t flex-wrap">
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={currentStepIndex === 0 || completeMutation.isPending}
                data-testid="button-onboarding-prev"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              {isLastStep ? (
                <Button
                  onClick={handleComplete}
                  disabled={completeMutation.isPending}
                  data-testid="button-onboarding-complete"
                >
                  {completeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                  Complete Setup
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={completeMutation.isPending}
                  data-testid="button-onboarding-next"
                >
                  {completeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function OrgProfileStep({ data, update, toggle }: {
  data: StepData["org_profile"];
  update: (f: keyof StepData["org_profile"], v: any) => void;
  toggle: (f: keyof StepData["org_profile"], i: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name *</Label>
          <Input
            id="companyName"
            value={data.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            placeholder="Enter company name"
            data-testid="input-company-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="headquarters">Headquarters Location</Label>
          <Input
            id="headquarters"
            value={data.headquarters}
            onChange={(e) => update("headquarters", e.target.value)}
            placeholder="City, Country"
            data-testid="input-headquarters"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Industry *</Label>
          <Select value={data.industry} onValueChange={(v) => update("industry", v)}>
            <SelectTrigger data-testid="select-industry">
              <SelectValue placeholder="Select industry" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((ind) => (
                <SelectItem key={ind} value={ind}>{ind}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Company Size *</Label>
          <Select value={data.companySize} onValueChange={(v) => update("companySize", v)}>
            <SelectTrigger data-testid="select-company-size">
              <SelectValue placeholder="Select company size" />
            </SelectTrigger>
            <SelectContent>
              {COMPANY_SIZES.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 rounded-md bg-muted/50">
        <Checkbox
          id="blockchain"
          checked={data.handlesBlockchain}
          onCheckedChange={(checked) => update("handlesBlockchain", !!checked)}
          data-testid="checkbox-blockchain"
        />
        <Label htmlFor="blockchain" className="cursor-pointer">
          We handle blockchain / crypto operations
        </Label>
      </div>

      <div className="space-y-3">
        <Label>Primary Regulatory Frameworks</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {FRAMEWORKS.map((fw) => (
            <div key={fw.id} className="flex items-start gap-3 p-3 rounded-md bg-muted/30">
              <Checkbox
                id={`fw-${fw.id}`}
                checked={data.frameworks.includes(fw.id)}
                onCheckedChange={() => toggle("frameworks", fw.id)}
                data-testid={`checkbox-framework-${fw.id}`}
              />
              <Label htmlFor={`fw-${fw.id}`} className="cursor-pointer">
                <div className="font-medium text-sm">{fw.label}</div>
                <div className="text-xs text-muted-foreground">{fw.description}</div>
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegulatoryScopeStep({ data, orgData, update, toggle }: {
  data: StepData["regulatory_scope"];
  orgData: StepData["org_profile"];
  update: (f: keyof StepData["regulatory_scope"], v: any) => void;
  toggle: (f: keyof StepData["regulatory_scope"], i: string) => void;
}) {
  const applicableFrameworkIds = new Set<string>();
  data.jurisdictions.forEach((jId) => {
    const j = JURISDICTIONS.find((x) => x.id === jId);
    if (j) j.frameworks.forEach((f) => applicableFrameworkIds.add(f));
  });
  orgData.frameworks.forEach((f) => applicableFrameworkIds.add(f));

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Label>Applicable Jurisdictions *</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {JURISDICTIONS.map((j) => (
            <div key={j.id} className="flex items-center gap-3 p-3 rounded-md bg-muted/30">
              <Checkbox
                id={`j-${j.id}`}
                checked={data.jurisdictions.includes(j.id)}
                onCheckedChange={() => toggle("jurisdictions", j.id)}
                data-testid={`checkbox-jurisdiction-${j.id}`}
              />
              <Label htmlFor={`j-${j.id}`} className="cursor-pointer text-sm">{j.label}</Label>
            </div>
          ))}
        </div>
      </div>

      {applicableFrameworkIds.size > 0 && (
        <div className="p-4 rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="text-sm font-medium mb-2 text-blue-800 dark:text-blue-300">Applicable regulations based on your selections:</p>
          <div className="flex gap-2 flex-wrap">
            {Array.from(applicableFrameworkIds).map((fId) => {
              const fw = FRAMEWORKS.find((x) => x.id === fId);
              return fw ? <Badge key={fId} variant="secondary">{fw.label}</Badge> : null;
            })}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <Label>Select Frameworks to Include *</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {FRAMEWORKS.map((fw) => {
            const isApplicable = applicableFrameworkIds.has(fw.id);
            return (
              <div key={fw.id} className={`flex items-start gap-3 p-3 rounded-md ${isApplicable ? "bg-blue-50/50 dark:bg-blue-900/10" : "bg-muted/30"}`}>
                <Checkbox
                  id={`sf-${fw.id}`}
                  checked={data.selectedFrameworks.includes(fw.id)}
                  onCheckedChange={() => toggle("selectedFrameworks", fw.id)}
                  data-testid={`checkbox-scope-framework-${fw.id}`}
                />
                <Label htmlFor={`sf-${fw.id}`} className="cursor-pointer">
                  <div className="font-medium text-sm flex items-center gap-2 flex-wrap">
                    {fw.label}
                    {isApplicable && <Badge variant="secondary" className="text-xs">Recommended</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground">{fw.description}</div>
                </Label>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ComplianceProgramStep({ data, update, toggle }: {
  data: StepData["compliance_program"];
  update: (f: keyof StepData["compliance_program"], v: any) => void;
  toggle: (f: keyof StepData["compliance_program"], i: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Label>Compliance Maturity Level *</Label>
        <RadioGroup value={data.maturityLevel} onValueChange={(v) => update("maturityLevel", v)}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {MATURITY_LEVELS.map((level) => (
              <div key={level.value} className={`flex items-start gap-3 p-4 rounded-md border transition-colors ${data.maturityLevel === level.value ? "border-primary bg-primary/5" : "border-transparent bg-muted/30"}`}>
                <RadioGroupItem value={level.value} id={`ml-${level.value}`} data-testid={`radio-maturity-${level.value}`} />
                <Label htmlFor={`ml-${level.value}`} className="cursor-pointer">
                  <div className="font-medium text-sm">{level.label}</div>
                  <div className="text-xs text-muted-foreground">{level.description}</div>
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Priority Areas *</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {PRIORITY_AREAS.map((area) => (
            <div key={area} className="flex items-center gap-3 p-3 rounded-md bg-muted/30">
              <Checkbox
                id={`pa-${area}`}
                checked={data.priorityAreas.includes(area)}
                onCheckedChange={() => toggle("priorityAreas", area)}
                data-testid={`checkbox-priority-${area.toLowerCase().replace(/\s+/g, "-")}`}
              />
              <Label htmlFor={`pa-${area}`} className="cursor-pointer text-sm">{area}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Estimated Timeline *</Label>
        <RadioGroup value={data.timeline} onValueChange={(v) => update("timeline", v)}>
          <div className="flex gap-3 flex-wrap">
            {[
              { value: "3_months", label: "3 Months" },
              { value: "6_months", label: "6 Months" },
              { value: "12_months", label: "12 Months" },
            ].map((t) => (
              <div key={t.value} className={`flex items-center gap-2 px-4 py-3 rounded-md border transition-colors ${data.timeline === t.value ? "border-primary bg-primary/5" : "border-transparent bg-muted/30"}`}>
                <RadioGroupItem value={t.value} id={`tl-${t.value}`} data-testid={`radio-timeline-${t.value}`} />
                <Label htmlFor={`tl-${t.value}`} className="cursor-pointer text-sm font-medium">{t.label}</Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

function RiskAssessmentStep({ data, update }: {
  data: StepData["initial_assessment"];
  update: (f: keyof StepData["initial_assessment"], v: any) => void;
}) {
  const setAnswer = (qId: string, value: boolean) => {
    update("answers", { ...data.answers, [qId]: value });
  };

  const answeredCount = Object.values(data.answers).filter((v) => v !== null && v !== undefined).length;
  const allAnswered = answeredCount === RISK_QUESTIONS.length;
  const risk = getRiskScore(data.answers);

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Answer these questions to help us assess your organization's risk profile and tailor recommendations.
      </p>

      <div className="space-y-3">
        {RISK_QUESTIONS.map((q, idx) => {
          const answer = data.answers[q.id];
          return (
            <div key={q.id} className="p-4 rounded-md bg-muted/30 space-y-3">
              <p className="text-sm font-medium">{idx + 1}. {q.question}</p>
              <div className="flex gap-3">
                <Button
                  variant={answer === true ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAnswer(q.id, true)}
                  data-testid={`button-risk-${q.id}-yes`}
                >
                  Yes
                </Button>
                <Button
                  variant={answer === false ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAnswer(q.id, false)}
                  data-testid={`button-risk-${q.id}-no`}
                >
                  No
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {allAnswered && (
        <div className="p-5 rounded-md bg-muted/50 space-y-3" data-testid="risk-score-summary">
          <h3 className="font-semibold text-sm">Risk Assessment Summary</h3>
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <div className="text-3xl font-bold">{risk.score}</div>
              <div className="text-xs text-muted-foreground">Risk Score</div>
            </div>
            <Badge variant="secondary" className={`${risk.color}`} data-testid="badge-risk-level">
              {risk.level}
            </Badge>
          </div>
          <Progress value={risk.score} data-testid="progress-risk-score" />
        </div>
      )}
    </div>
  );
}

function EvidenceSetupStep({ data, update, toggle }: {
  data: StepData["evidence_setup"];
  update: (f: keyof StepData["evidence_setup"], v: any) => void;
  toggle: (f: keyof StepData["evidence_setup"], i: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Label>Evidence Collection Method *</Label>
        <RadioGroup value={data.collectionMethod} onValueChange={(v) => update("collectionMethod", v)}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {EVIDENCE_METHODS.map((m) => (
              <div key={m.value} className={`p-4 rounded-md border text-center transition-colors ${data.collectionMethod === m.value ? "border-primary bg-primary/5" : "border-transparent bg-muted/30"}`}>
                <RadioGroupItem value={m.value} id={`em-${m.value}`} className="sr-only" data-testid={`radio-evidence-${m.value}`} />
                <Label htmlFor={`em-${m.value}`} className="cursor-pointer block">
                  <div className="font-medium text-sm">{m.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{m.description}</div>
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>

      {(data.collectionMethod === "integration" || data.collectionMethod === "hybrid") && (
        <div className="space-y-3">
          <Label>Available Integrations</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {AVAILABLE_INTEGRATIONS.map((intg) => (
              <div key={intg} className="flex items-center gap-2 p-2 rounded-md bg-muted/30">
                <Checkbox
                  id={`intg-${intg}`}
                  checked={data.integrations.includes(intg)}
                  onCheckedChange={() => toggle("integrations", intg)}
                  data-testid={`checkbox-integration-${intg.toLowerCase().replace(/\s+/g, "-")}`}
                />
                <Label htmlFor={`intg-${intg}`} className="cursor-pointer text-xs">{intg}</Label>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <Label>Evidence Types to Track *</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {EVIDENCE_TYPES.map((et) => (
            <div key={et} className="flex items-center gap-3 p-3 rounded-md bg-muted/30">
              <Checkbox
                id={`et-${et}`}
                checked={data.evidenceTypes.includes(et)}
                onCheckedChange={() => toggle("evidenceTypes", et)}
                data-testid={`checkbox-evidence-${et.toLowerCase().replace(/\s+/g, "-")}`}
              />
              <Label htmlFor={`et-${et}`} className="cursor-pointer text-sm">{et}</Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TeamSetupStep({ data, update }: {
  data: StepData["team_setup"];
  update: (f: keyof StepData["team_setup"], v: any) => void;
}) {
  const addMember = () => {
    update("members", [...data.members, { name: "", email: "", role: "compliance_manager" }]);
  };

  const removeMember = (idx: number) => {
    update("members", data.members.filter((_, i) => i !== idx));
  };

  const updateMember = (idx: number, field: string, value: string) => {
    const updated = data.members.map((m, i) => (i === idx ? { ...m, [field]: value } : m));
    update("members", updated);
  };

  const toggleNotification = (key: keyof StepData["team_setup"]["notifications"]) => {
    update("notifications", { ...data.notifications, [key]: !data.notifications[key] });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Label>Team Members</Label>
          <Button variant="outline" size="sm" onClick={addMember} data-testid="button-add-member">
            <Plus className="w-4 h-4 mr-1" />
            Add Member
          </Button>
        </div>

        {data.members.length === 0 && (
          <div className="p-6 text-center text-muted-foreground bg-muted/30 rounded-md">
            <Mail className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No team members added yet. Click "Add Member" to invite your team.</p>
          </div>
        )}

        {data.members.map((member, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-2 p-3 rounded-md bg-muted/30 items-end">
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input
                value={member.name}
                onChange={(e) => updateMember(idx, "name", e.target.value)}
                placeholder="Full name"
                data-testid={`input-member-name-${idx}`}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Email</Label>
              <Input
                type="email"
                value={member.email}
                onChange={(e) => updateMember(idx, "email", e.target.value)}
                placeholder="email@company.com"
                data-testid={`input-member-email-${idx}`}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Role</Label>
              <Select value={member.role} onValueChange={(v) => updateMember(idx, "role", v)}>
                <SelectTrigger data-testid={`select-member-role-${idx}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="icon" onClick={() => removeMember(idx)} data-testid={`button-remove-member-${idx}`}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <Label>Notification Preferences</Label>
        <div className="flex gap-4 flex-wrap">
          {([
            { key: "email" as const, label: "Email Notifications" },
            { key: "slack" as const, label: "Slack Notifications" },
            { key: "inApp" as const, label: "In-App Notifications" },
          ]).map((n) => (
            <div key={n.key} className="flex items-center gap-2 p-3 rounded-md bg-muted/30">
              <Checkbox
                id={`notif-${n.key}`}
                checked={data.notifications[n.key]}
                onCheckedChange={() => toggleNotification(n.key)}
                data-testid={`checkbox-notification-${n.key}`}
              />
              <Label htmlFor={`notif-${n.key}`} className="cursor-pointer text-sm">{n.label}</Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
