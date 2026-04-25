import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, fetchWithCsrf } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Globe,
  Shield,
  Clock,
  Layers,
  Target,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Download,
  Calendar,
  Scale,
  Lock,
  Eye,
  Zap,
  TrendingDown,
  AlertCircle,
  Coins,
  Calculator,
  Save,
  Rocket,
  Plus,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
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
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)",
        }}
      />{" "}
      <div
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)",
        }}
      />{" "}
    </div>
  );
}

interface AssessmentAnswers {
  companyName: string;
  companyType: string;
  employeeCount: string;
  regions: string[];
  regulations: string[];
  hasPrivacyPolicy: string;
  hasDPO: string;
  hasBreachPlan: string;
  hasDataInventory: string;
  lastAudit: string;
  email: string;
}

const companyTypeOptions = [
  { value: "crypto_exchange", label: "Cryptocurrency Exchange", risk: 90 },
  { value: "defi_protocol", label: "DeFi Protocol", risk: 85 },
  { value: "custodian", label: "Digital Asset Custodian", risk: 88 },
  { value: "stablecoin_issuer", label: "Stablecoin Issuer", risk: 92 },
  { value: "nft_marketplace", label: "NFT Marketplace", risk: 70 },
  { value: "dao", label: "DAO / Governance Token", risk: 75 },
  { value: "wallet_provider", label: "Wallet Provider", risk: 80 },
  { value: "blockchain_analytics", label: "Blockchain Analytics", risk: 65 },
  { value: "other_web3", label: "Other Web3/Crypto", risk: 70 },
  { value: "traditional_finance", label: "Traditional Financial Institution", risk: 60 },
  { value: "payment_provider", label: "Payment Service Provider", risk: 68 },
  { value: "fintech_non_crypto", label: "FinTech (Non-Crypto)", risk: 62 },
];

const employeeOptions = [
  { value: "1-10", label: "1-10 employees", complexity: 10 },
  { value: "11-50", label: "11-50 employees", complexity: 25 },
  { value: "51-200", label: "51-200 employees", complexity: 45 },
  { value: "201-500", label: "201-500 employees", complexity: 65 },
  { value: "500+", label: "500+ employees", complexity: 85 },
];

const regionOptions = [
  { value: "us", label: "United States", regulations: ["CCPA", "State Privacy Laws"] },
  { value: "eu", label: "European Union", regulations: ["GDPR", "MiCA", "DORA"] },
  { value: "uk", label: "United Kingdom", regulations: ["UK GDPR", "FCA Rules"] },
  { value: "asia", label: "Asia Pacific", regulations: ["PDPA", "PIPL"] },
  { value: "latam", label: "Latin America", regulations: ["LGPD", "Local Laws"] },
  {
    value: "mena",
    label: "Middle East & Africa",
    regulations: ["VARA", "DIFC", "NDPA", "KE-DPA", "GH-DPA", "POPIA", "ZA-FSCA"],
  },
  { value: "global", label: "Global Operations", regulations: ["All Major Frameworks"] },
];

const regulationOptions = [
  { value: "gdpr", label: "GDPR", penalty: "4% of global revenue or EUR 20M", urgency: "high" },
  {
    value: "mica",
    label: "MiCA",
    penalty: "Up to EUR 5M or 3% of revenue",
    urgency: "critical",
    deadline: "July 2025",
  },
  {
    value: "dora",
    label: "DORA",
    penalty: "Up to EUR 10M or 5% of revenue",
    urgency: "critical",
    deadline: "January 2025",
  },
  {
    value: "travel_rule",
    label: "Travel Rule (FATF)",
    penalty: "License revocation",
    urgency: "high",
  },
  { value: "ccpa", label: "CCPA/CPRA", penalty: "$7,500 per violation", urgency: "medium" },
  { value: "soc2", label: "SOC 2 Type II", penalty: "Lost enterprise deals", urgency: "medium" },
  { value: "iso27001", label: "ISO 27001", penalty: "Lost enterprise deals", urgency: "medium" },
  { value: "vasp", label: "VASP Licensing", penalty: "Operating illegally", urgency: "high" },
  {
    value: "hipaa",
    label: "HIPAA",
    penalty: "Up to $1.5M per violation category",
    urgency: "high",
  },
  {
    value: "nis2",
    label: "NIS2",
    penalty: "Up to EUR 10M or 2% of revenue",
    urgency: "high",
    deadline: "October 2024",
  },
  {
    value: "eu_ai_act",
    label: "EU AI Act",
    penalty: "Up to EUR 35M or 7% of revenue",
    urgency: "medium",
    deadline: "August 2025",
  },
  {
    value: "pci_dss",
    label: "PCI DSS v4.0",
    penalty: "$5,000-$100,000/month non-compliance",
    urgency: "medium",
    deadline: "March 2025",
  },
];

const yesNoPartialOptions = [
  { value: "yes", label: "Yes, fully implemented", score: 100 },
  { value: "partial", label: "Partially implemented", score: 50 },
  { value: "no", label: "No / Not sure", score: 0 },
];

const auditOptions = [
  { value: "never", label: "Never had a compliance audit", risk: 100 },
  { value: "over_2_years", label: "Over 2 years ago", risk: 80 },
  { value: "1_2_years", label: "1-2 years ago", risk: 50 },
  { value: "under_1_year", label: "Within the last year", risk: 20 },
  { value: "ongoing", label: "Currently undergoing audit", risk: 10 },
];

interface GapResult {
  category: string;
  icon: typeof Shield;
  status: "compliant" | "partial" | "gap";
  issue: string;
  recommendation: string;
  priority: "critical" | "high" | "medium" | "low";
  estimatedEffort: string;
}

function ComplianceGapAssessmentContent({ showHeader = true }: { showHeader?: boolean }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [answers, setAnswers] = useState<AssessmentAnswers>({
    companyName: "",
    companyType: "",
    employeeCount: "",
    regions: [],
    regulations: [],
    hasPrivacyPolicy: "",
    hasDPO: "",
    hasBreachPlan: "",
    hasDataInventory: "",
    lastAudit: "",
    email: "",
  });
  const [showResults, setShowResults] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const saveAssessmentMutation = useMutation({
    mutationFn: async (data: {
      answers: AssessmentAnswers;
      gapScore: number;
      riskScore: number;
      gaps: GapResult[];
    }) => {
      const response = await apiRequest("POST", "/api/compliance/gap-assessment", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Assessment saved", description: "Your compliance gap assessment saved." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save assessment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const totalSteps = 10;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const updateAnswer = <K extends keyof AssessmentAnswers>(key: K, value: AssessmentAnswers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const toggleArrayValue = (key: "regions" | "regulations", value: string) => {
    setAnswers((prev) => {
      const current = prev[key];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [key]: updated };
    });
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 0:
        return answers.companyName.length > 0;
      case 1:
        return answers.companyType.length > 0;
      case 2:
        return answers.employeeCount.length > 0;
      case 3:
        return answers.regions.length > 0;
      case 4:
        return answers.regulations.length > 0;
      case 5:
        return answers.hasPrivacyPolicy.length > 0;
      case 6:
        return answers.hasDPO.length > 0;
      case 7:
        return answers.hasBreachPlan.length > 0;
      case 8:
        return answers.hasDataInventory.length > 0;
      case 9:
        return answers.lastAudit.length > 0;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calculateGapScore = (): number => {
    let score = 100;

    if (answers.hasPrivacyPolicy === "no") score -= 20;
    else if (answers.hasPrivacyPolicy === "partial") score -= 10;

    if (answers.hasDPO === "no") score -= 15;
    else if (answers.hasDPO === "partial") score -= 8;

    if (answers.hasBreachPlan === "no") score -= 20;
    else if (answers.hasBreachPlan === "partial") score -= 10;

    if (answers.hasDataInventory === "no") score -= 20;
    else if (answers.hasDataInventory === "partial") score -= 10;

    const auditOption = auditOptions.find((a) => a.value === answers.lastAudit);
    if (auditOption) score -= auditOption.risk * 0.25;

    return Math.max(0, Math.round(score));
  };

  const calculateRiskScore = (): number => {
    let risk = 0;

    const companyType = companyTypeOptions.find((c) => c.value === answers.companyType);
    if (companyType) risk += companyType.risk * 0.3;

    const criticalRegs = answers.regulations.filter((r) =>
      ["mica", "dora", "travel_rule", "vasp"].includes(r),
    );
    risk += criticalRegs.length * 15;

    if (answers.regions.includes("eu")) risk += 10;
    if (answers.regions.includes("global")) risk += 15;

    const gapScore = calculateGapScore();
    risk += (100 - gapScore) * 0.5;

    return Math.min(100, Math.round(risk));
  };

  const calculatePotentialPenalty = (): string => {
    const hasMiCA = answers.regulations.includes("mica");
    const hasDORA = answers.regulations.includes("dora");
    const hasGDPR = answers.regulations.includes("gdpr");

    if (hasDORA) return "Up to EUR 10M or 5% of annual revenue";
    if (hasMiCA) return "Up to EUR 5M or 3% of annual revenue";
    if (hasGDPR) return "Up to EUR 20M or 4% of global revenue";
    return "Significant regulatory fines and license risk";
  };

  const getGapResults = (): GapResult[] => {
    const gaps: GapResult[] = [];

    if (answers.hasPrivacyPolicy !== "yes") {
      gaps.push({
        category: "Privacy Policy",
        icon: FileText,
        status: answers.hasPrivacyPolicy === "partial" ? "partial" : "gap",
        issue: "Missing or incomplete privacy policy documentation",
        recommendation: "Implement privacy policy covering all data processing activities",
        priority: "critical",
        estimatedEffort: "1-2 weeks",
      });
    }

    if (answers.hasDPO !== "yes") {
      gaps.push({
        category: "Data Protection Officer",
        icon: Users,
        status: answers.hasDPO === "partial" ? "partial" : "gap",
        issue: answers.regions.includes("eu")
          ? "GDPR requires DPO for certain organizations"
          : "No designated privacy lead",
        recommendation: "Appoint a DPO or privacy officer to oversee compliance",
        priority: answers.regions.includes("eu") ? "critical" : "high",
        estimatedEffort: "Immediate",
      });
    }

    if (answers.hasBreachPlan !== "yes") {
      gaps.push({
        category: "Incident Response",
        icon: AlertTriangle,
        status: answers.hasBreachPlan === "partial" ? "partial" : "gap",
        issue: "No formal breach notification and response procedures",
        recommendation: "Develop incident response playbook with 72-hour notification workflow",
        priority: "critical",
        estimatedEffort: "2-3 weeks",
      });
    }

    if (answers.hasDataInventory !== "yes") {
      gaps.push({
        category: "Data Inventory",
        icon: Eye,
        status: answers.hasDataInventory === "partial" ? "partial" : "gap",
        issue: "Incomplete data mapping and processing records",
        recommendation: "Create data inventory with ROPA documentation",
        priority: "high",
        estimatedEffort: "3-4 weeks",
      });
    }

    if (answers.regulations.includes("mica") || answers.regulations.includes("dora")) {
      gaps.push({
        category: "EU Crypto Regulations",
        icon: Coins,
        status: "gap",
        issue: "MiCA and DORA compliance requirements approaching deadline",
        recommendation: "Immediate assessment and implementation of crypto-specific controls",
        priority: "critical",
        estimatedEffort: "8-12 weeks",
      });
    }

    if (answers.regulations.includes("travel_rule")) {
      gaps.push({
        category: "Travel Rule Compliance",
        icon: Globe,
        status: "gap",
        issue: "FATF Travel Rule requires counterparty data exchange",
        recommendation: "Implement IVMS101 messaging and VASP verification",
        priority: "high",
        estimatedEffort: "4-6 weeks",
      });
    }

    const auditOption = auditOptions.find((a) => a.value === answers.lastAudit);
    if (auditOption && auditOption.risk > 50) {
      gaps.push({
        category: "Audit Readiness",
        icon: Scale,
        status: "gap",
        issue: "No recent compliance audit on record",
        recommendation: "Schedule internal audit and prepare evidence documentation",
        priority: "high",
        estimatedEffort: "4-6 weeks",
      });
    }

    return gaps;
  };

  const generatePDFMutation = useMutation({
    mutationFn: async () => {
      const response = await fetchWithCsrf("/api/gap-assessment/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          answers,
          gapScore: calculateGapScore(),
          riskScore: calculateRiskScore(),
          gaps: getGapResults(),
          potentialPenalty: calculatePotentialPenalty(),
        }),
      });
      if (!response.ok) throw new Error("PDF generation failed");
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `compliance-gap-assessment-${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast({
        title: "Report Downloaded",
        description: "Your compliance gap assessment PDF saved.",
      });
    },
    onError: () => {
      toast({
        title: "Download Failed",
        description: "Could not generate PDF report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const renderIntroScreen = () => {
    return (
      <div className="space-y-8 py-8">
        <div className="text-center space-y-4">
          <Shield className="h-16 w-16 mx-auto text-primary" />
          <h2 className="text-3xl font-bold">Compliance Gap Assessment</h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Identify privacy and compliance gaps specific to your organization. Takes about 10
            minutes.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Quick Assessment</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Completes in approximately 10 minutes. No lengthy forms.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Layers className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">What You'll Need</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Company size & type</li>
                <li>• Operating regions</li>
                <li>• Applicable regulations</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Target className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">What You'll Get</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Compliance score</li>
                <li>• Risk assessment</li>
                <li>• Identified gaps with priority</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-6 text-center">
          <p className="text-sm text-foreground mb-4">
            No documents needed. We'll ask about your current state, and you'll get a detailed
            roadmap.
          </p>
          <Button
            size="lg"
            onClick={() => setAssessmentStarted(true)}
            data-testid="button-start-gap-assessment"
          >
            Start Assessment
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Building2 className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">Let's start with your company</h2>{" "}
              <p className="text-muted-foreground mt-2">
                We'll tailor the assessment to your business context so results are relevant to your
                organization
              </p>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="company-name">Company Name</Label>{" "}
              <Input
                id="company-name"
                data-testid="input-company-name"
                placeholder="Enter your company name"
                value={answers.companyName}
                onChange={(e) => updateAnswer("companyName", e.target.value)}
              />{" "}
            </div>{" "}
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Coins className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">What type of business are you?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                Different business types face different regulatory obligations. Crypto businesses,
                for example, have stricter requirements than traditional finance in many regions.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.companyType}
              onValueChange={(value) => updateAnswer("companyType", value)}
              className="grid gap-3"
            >
              {" "}
              {companyTypeOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={option.value}
                    data-testid={`radio-${option.value}`}
                  />{" "}
                  <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Users className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">How many employees?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                Organization size directly impacts compliance complexity. Larger teams usually have
                more sophisticated governance, documentation, and control requirements.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.employeeCount}
              onValueChange={(value) => updateAnswer("employeeCount", value)}
              className="grid gap-3"
            >
              {" "}
              {employeeOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={`emp-${option.value}`}
                    data-testid={`radio-emp-${option.value}`}
                  />{" "}
                  <Label htmlFor={`emp-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Globe className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">Where do you operate?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                Each region has different compliance laws. Operating in the EU means GDPR applies;
                operating in California means CCPA compliance is required. Select all regions where
                you have customers or users.
              </p>{" "}
            </div>{" "}
            <div className="grid gap-3">
              {" "}
              {regionOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-start space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                  onClick={() => toggleArrayValue("regions", option.value)}
                >
                  {" "}
                  <Checkbox
                    checked={answers.regions.includes(option.value)}
                    data-testid={`checkbox-region-${option.value}`}
                  />{" "}
                  <div className="flex-1">
                    {" "}
                    <Label className="cursor-pointer font-medium">{option.label}</Label>{" "}
                    <p className="text-sm text-muted-foreground">
                      {option.regulations.join(", ")}
                    </p>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Shield className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">Which regulations apply to you?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                Select all regulations that apply to your business. Non-compliance can result in
                significant penalties, license revocation, or operational restrictions. We'll
                prioritize your highest-risk areas.
              </p>{" "}
            </div>{" "}
            <div className="grid gap-3">
              {" "}
              {regulationOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-start space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                  onClick={() => toggleArrayValue("regulations", option.value)}
                >
                  {" "}
                  <Checkbox
                    checked={answers.regulations.includes(option.value)}
                    data-testid={`checkbox-reg-${option.value}`}
                  />{" "}
                  <div className="flex-1">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <Label className="cursor-pointer font-medium">{option.label}</Label>{" "}
                      {option.urgency === "critical" && (
                        <Badge variant="destructive" className="text-xs">
                          Critical
                        </Badge>
                      )}
                      {option.deadline && (
                        <Badge variant="outline" className="text-xs">
                          Deadline: {option.deadline}
                        </Badge>
                      )}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">Penalty: {option.penalty}</p>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <FileText className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">Do you have documented privacy policies?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                Documented policies (data protection, retention, breach response) are essential for
                demonstrating compliance intent and protecting your organization legally. These are
                foundational to any compliance program.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.hasPrivacyPolicy}
              onValueChange={(value) => updateAnswer("hasPrivacyPolicy", value)}
              className="grid gap-3"
            >
              {" "}
              {yesNoPartialOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={`policy-${option.value}`}
                    data-testid={`radio-policy-${option.value}`}
                  />{" "}
                  <Label htmlFor={`policy-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Users className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">
                Do you have a Data Protection Officer or privacy lead?
              </h2>{" "}
              <p className="text-muted-foreground mt-2">
                Having a designated privacy leader (DPO or compliance officer) signals that your
                organization takes compliance seriously and has governance structures in place. This
                significantly affects your risk profile.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.hasDPO}
              onValueChange={(value) => updateAnswer("hasDPO", value)}
              className="grid gap-3"
            >
              {" "}
              {yesNoPartialOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={`dpo-${option.value}`}
                    data-testid={`radio-dpo-${option.value}`}
                  />{" "}
                  <Label htmlFor={`dpo-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <AlertTriangle className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">Do you have an incident response plan?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                An incident response plan for data breaches and security incidents is often a
                regulatory requirement. It demonstrates preparedness and can minimize penalties if a
                breach occurs.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.hasBreachPlan}
              onValueChange={(value) => updateAnswer("hasBreachPlan", value)}
              className="grid gap-3"
            >
              {" "}
              {yesNoPartialOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={`breach-${option.value}`}
                    data-testid={`radio-breach-${option.value}`}
                  />{" "}
                  <Label htmlFor={`breach-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      case 8:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Eye className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">Do you maintain a data inventory?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                A data inventory (Records of Processing Activities or ROPA) is mandatory under GDPR
                and many privacy laws. It documents what personal data you collect, why, how you use
                it, and who can access it.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.hasDataInventory}
              onValueChange={(value) => updateAnswer("hasDataInventory", value)}
              className="grid gap-3"
            >
              {" "}
              {yesNoPartialOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={`inventory-${option.value}`}
                    data-testid={`radio-inventory-${option.value}`}
                  />{" "}
                  <Label htmlFor={`inventory-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      case 9:
        return (
          <div className="space-y-6">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Scale className="h-12 w-12 mx-auto text-primary mb-4" />{" "}
              <h2 className="text-2xl font-semibold">When was your last compliance audit?</h2>{" "}
              <p className="text-muted-foreground mt-2">
                Recent audits (internal or external) indicate active compliance monitoring and lower
                risk. Organizations audited regularly demonstrate stronger compliance maturity to
                regulators and customers.
              </p>{" "}
            </div>{" "}
            <RadioGroup
              value={answers.lastAudit}
              onValueChange={(value) => updateAnswer("lastAudit", value)}
              className="grid gap-3"
            >
              {" "}
              {auditOptions.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border hover-elevate cursor-pointer"
                >
                  {" "}
                  <RadioGroupItem
                    value={option.value}
                    id={`audit-${option.value}`}
                    data-testid={`radio-audit-${option.value}`}
                  />{" "}
                  <Label htmlFor={`audit-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </div>
        );

      default:
        return null;
    }
  };

  const renderResults = () => {
    const gapScore = calculateGapScore();
    const riskScore = calculateRiskScore();
    const gaps = getGapResults();
    const criticalGaps = gaps.filter((g) => g.priority === "critical").length;
    const highGaps = gaps.filter((g) => g.priority === "high").length;

    const bulkRemediateMutation = useMutation({
      mutationFn: async (gapsToRemediate: any[]) => {
        return apiRequest("POST", "/api/governance/bulk-remediate", { gaps: gapsToRemediate });
      },
      onSuccess: () => {
        toast({
          title: "Bulk Remediation Initiated",
          description:
            "Roadmap tasks and draft policies have been generated for all identified gaps.",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Remediation Failed",
          description: error?.message || "Could not initiate bulk remediation.",
          variant: "destructive",
        });
      },
    });

    const singleRemediateMutation = useMutation({
      mutationFn: async (gap: any) => {
        return apiRequest("POST", "/api/governance/bulk-remediate", { gaps: [gap] });
      },
      onSuccess: () => {
        toast({
          title: "Remediation Task Created",
          description: "A draft policy and roadmap task have been assigned.",
        });
      },
    });

    return (
      <div className="space-y-8">
        {" "}
        <div className="text-center mb-8">
          {" "}
          <h2 className="text-3xl font-bold mb-2">Compliance Gap Assessment Results</h2>{" "}
          <p className="text-muted-foreground">For {answers.companyName}</p>{" "}
        </div>{" "}
        <div className="grid md:grid-cols-3 gap-6">
          {" "}
          <Card
            className={
              gapScore < 50
                ? "border-red-500/50"
                : gapScore < 75
                  ? "border-yellow-500/50"
                  : "border-green-500/50"
            }
            data-testid="card-compliance-score"
          >
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Compliance Score
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex items-end gap-2">
                {" "}
                <span
                  className={`text-4xl font-bold ${gapScore < 50 ? "text-red-500" : gapScore < 75 ? "text-yellow-500" : "text-green-500"}`}
                  data-testid="value-compliance-score"
                >
                  {" "}
                  {gapScore}%
                </span>{" "}
                {gapScore < 75 && <TrendingDown className="h-5 w-5 text-red-500 mb-1" />}
              </div>{" "}
              <Progress value={gapScore} className="mt-3" />{" "}
              <p className="text-sm text-muted-foreground mt-2">
                {" "}
                {gapScore < 50
                  ? "Critical gaps identified"
                  : gapScore < 75
                    ? "Needs improvement"
                    : "Good standing"}
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="border-red-500/50" data-testid="card-risk-exposure">
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Risk Exposure
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex items-end gap-2">
                {" "}
                <span className="text-4xl font-bold text-red-500" data-testid="value-risk-score">
                  {riskScore}%
                </span>{" "}
                <AlertCircle className="h-5 w-5 text-red-500 mb-1" />{" "}
              </div>{" "}
              <Progress value={riskScore} className="mt-3" />{" "}
              <p className="text-sm text-muted-foreground mt-2">
                {" "}
                {riskScore > 70
                  ? "High regulatory risk"
                  : riskScore > 40
                    ? "Moderate risk"
                    : "Lower risk"}
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="border-orange-500/50" data-testid="card-potential-penalty">
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Potential Penalty
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex items-start gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-orange-500 mt-1 flex-shrink-0" />{" "}
                <span className="text-lg font-semibold" data-testid="value-potential-penalty">
                  {calculatePotentialPenalty()}
                </span>{" "}
              </div>{" "}
              <p className="text-sm text-muted-foreground mt-3">
                Based on selected regulations
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {" "}
              <div>
                {" "}
                <CardTitle>Identified Compliance Gaps</CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {criticalGaps} critical, {highGaps} high priority issues found
                </CardDescription>{" "}
              </div>{" "}
              <div className="flex gap-4 items-center flex-wrap">
                {" "}
                <div className="flex gap-2 mr-2">
                  {" "}
                  <Badge variant="destructive">{criticalGaps} Critical</Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-orange-500/10 text-orange-600 dark:text-orange-400"
                  >
                    {highGaps} High
                  </Badge>{" "}
                </div>{" "}
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-primary/10 text-primary hover:bg-primary/20"
                  onClick={() => bulkRemediateMutation.mutate(gaps)}
                  disabled={bulkRemediateMutation.isPending || gaps.length === 0}
                  data-testid="button-remediate-all"
                >
                  <Rocket className="h-4 w-4 mr-2" />
                  Remediate All
                </Button>{" "}
              </div>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-4">
              {" "}
              {gaps.map((gap, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-md border ${
                    gap.priority === "critical"
                      ? "border-red-500/50 bg-red-500/5"
                      : gap.priority === "high"
                        ? "border-orange-500/50 bg-orange-500/5"
                        : "border-border"
                  }`}
                >
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div
                      className={`p-2 rounded-md ${
                        gap.status === "gap"
                          ? "bg-red-500/10 text-red-500"
                          : "bg-yellow-500/10 text-yellow-500"
                      }`}
                    >
                      {" "}
                      <gap.icon className="h-5 w-5" />{" "}
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <h4 className="font-semibold">{gap.category}</h4>{" "}
                          <Badge
                            variant={gap.priority === "critical" ? "destructive" : "outline"}
                            className="text-xs"
                          >
                            {" "}
                            {gap.priority}
                          </Badge>{" "}
                          <Badge variant="outline" className="text-xs">
                            {gap.estimatedEffort}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="flex gap-2">
                          {" "}
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-[10px]"
                            onClick={() => singleRemediateMutation.mutate(gap)}
                            disabled={singleRemediateMutation.isPending}
                          >
                            {" "}
                            <FileText className="h-3 w-3 mr-1" /> Draft Policy{" "}
                          </Button>{" "}
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-[10px]"
                            onClick={() => singleRemediateMutation.mutate(gap)}
                            disabled={singleRemediateMutation.isPending}
                          >
                            {" "}
                            <Plus className="h-3 w-3 mr-1" /> Assign Task{" "}
                          </Button>{" "}
                        </div>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground mb-2">{gap.issue}</p>{" "}
                      <div className="flex items-start gap-2">
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />{" "}
                        <p className="text-sm">{gap.recommendation}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="border-primary/20 bg-primary/5">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                {" "}
                <Wand2 className="h-6 w-6 text-primary" />{" "}
              </div>{" "}
              <div className="flex-1">
                {" "}
                <h3 className="font-semibold">Run AI-Powered Deep Analysis</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Get detailed article-level gaps, evidence requirements
                </p>{" "}
              </div>{" "}
              <Link
                href={`/compliance-copilot?tab=gap-analysis&frameworks=${answers.regulations.join(",")}`}
              >
                {" "}
                <Button data-testid="button-run-deep-analysis">
                  {" "}
                  <Wand2 className="h-4 w-4 mr-2" /> Deep Analysis
                </Button>{" "}
              </Link>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {(answers.regulations.includes("mica") || answers.regulations.includes("dora")) && (
          <Card className="border-red-500/50 bg-red-500/5">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <Clock className="h-6 w-6 text-red-500" />{" "}
                <div>
                  {" "}
                  <CardTitle className="text-red-500">
                    Urgent: Regulatory Deadlines Approaching
                  </CardTitle>{" "}
                  <CardDescription>
                    Non-compliance could result in significant penalties
                  </CardDescription>{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid md:grid-cols-2 gap-4">
                {" "}
                {answers.regulations.includes("dora") && (
                  <div className="p-4 rounded-md bg-background border">
                    {" "}
                    <div className="flex items-center justify-between mb-2">
                      {" "}
                      <span className="font-semibold">DORA Compliance</span>{" "}
                      <Badge variant="destructive">January 2025</Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      ICT risk management requirements now mandatory
                    </p>{" "}
                  </div>
                )}
                {answers.regulations.includes("mica") && (
                  <div className="p-4 rounded-md bg-background border">
                    {" "}
                    <div className="flex items-center justify-between mb-2">
                      {" "}
                      <span className="font-semibold">MiCA Authorization</span>{" "}
                      <Badge variant="destructive">July 2025</Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      Crypto asset service providers must be authorized
                    </p>{" "}
                  </div>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        )}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>Next Steps</CardTitle>{" "}
            <CardDescription>How Halogate can help you achieve compliance</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid md:grid-cols-2 gap-6">
              {" "}
              <div className="space-y-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10 text-primary">
                    {" "}
                    <Zap className="h-5 w-5" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="font-semibold">Automated Compliance</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      1,390 pre-built controls and 106 automated
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10 text-primary">
                    {" "}
                    <Clock className="h-5 w-5" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="font-semibold">Faster Time to Compliance</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      Get audit-ready in weeks, not months
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10 text-primary">
                    {" "}
                    <Shield className="h-5 w-5" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="font-semibold">Blockchain-Native</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      Built specifically for Web3 and digital
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-col gap-4 justify-center">
                {" "}
                <Button size="lg" asChild data-testid="button-start-pilot">
                  <Link href="/pilot">
                    {" "}
                    Start 30-Day Free Pilot <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
                <Button variant="outline" size="lg" asChild data-testid="button-roi-calculator">
                  <Link href="/roi-calculator">
                    {" "}
                    <Calculator className="mr-2 h-4 w-4" /> Calculate Your ROI
                  </Link>
                </Button>{" "}
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  data-testid="button-regulatory-deadlines"
                >
                  <Link href="/regulatory-deadlines">
                    {" "}
                    <Calendar className="mr-2 h-4 w-4" /> View Regulatory Deadlines
                  </Link>
                </Button>{" "}
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => generatePDFMutation.mutate()}
                  disabled={generatePDFMutation.isPending}
                  data-testid="button-download-report"
                >
                  {" "}
                  <Download className="mr-2 h-4 w-4" /> Download Full Report (PDF)
                </Button>{" "}
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    saveAssessmentMutation.mutate({
                      answers,
                      gapScore: calculateGapScore(),
                      riskScore: calculateRiskScore(),
                      gaps: getGapResults(),
                    })
                  }
                  disabled={saveAssessmentMutation.isPending}
                  data-testid="button-save-assessment"
                >
                  {" "}
                  <Save className="mr-2 h-4 w-4" />{" "}
                  {saveAssessmentMutation.isPending ? "Saving..." : "Save Assessment"}
                </Button>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <CrossFeatureLinks
          links={[
            FEATURE_LINKS.riskAssessment,
            FEATURE_LINKS.controlsLibrary,
            FEATURE_LINKS.aiCopilot,
            FEATURE_LINKS.maturityAssessment,
            FEATURE_LINKS.incidentResponse,
          ]}
        />{" "}
      </div>
    );
  };

  if (!showHeader) {
    return (
      <div className="space-y-6" data-testid="page-compliance-gap-assessment">
        {" "}
        <div className="max-w-4xl mx-auto">
          {" "}
          {!assessmentStarted ? (
            renderIntroScreen()
          ) : !showResults ? (
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center justify-between gap-4 mb-4">
                  {" "}
                  <Badge variant="outline">
                    Step {currentStep + 1} of {totalSteps}
                  </Badge>{" "}
                  <span className="text-sm text-muted-foreground">
                    {Math.round(progress)}% complete
                  </span>{" "}
                </div>{" "}
                <Progress value={progress} className="h-2" />{" "}
              </CardHeader>{" "}
              <CardContent className="pt-6"> {renderStep()}</CardContent>{" "}
              <CardFooter className="flex justify-between gap-4 pt-6 border-t">
                {" "}
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                  data-testid="button-back"
                >
                  {" "}
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>{" "}
                <Button onClick={handleNext} disabled={!canProceed()} data-testid="button-next">
                  {" "}
                  {currentStep === totalSteps - 1 ? "See Results" : "Next"}
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Button>{" "}
              </CardFooter>{" "}
            </Card>
          ) : (
            renderResults()
          )}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      {" "}
      <GradientBackground />{" "}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {" "}
        <div className="container flex h-14 items-center justify-between gap-4">
          {" "}
          <Link href="/" className="flex items-center gap-2">
            {" "}
            <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-md" />{" "}
            <span className="font-semibold">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-4">
            {" "}
            {user ? (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )}
            <ThemeToggle />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="container py-8 relative z-10">
        {" "}
        <div className="max-w-3xl mx-auto">
          {" "}
          {!showResults ? (
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center justify-between gap-4 mb-4">
                  {" "}
                  <Badge variant="outline">
                    Step {currentStep + 1} of {totalSteps}
                  </Badge>{" "}
                  <span className="text-sm text-muted-foreground">
                    {Math.round(progress)}% complete
                  </span>{" "}
                </div>{" "}
                <Progress value={progress} className="h-2" />{" "}
              </CardHeader>{" "}
              <CardContent className="pt-6"> {renderStep()}</CardContent>{" "}
              <CardFooter className="flex justify-between gap-4 pt-6 border-t">
                {" "}
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                  data-testid="button-back"
                >
                  {" "}
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>{" "}
                <Button onClick={handleNext} disabled={!canProceed()} data-testid="button-next">
                  {" "}
                  {currentStep === totalSteps - 1 ? "See Results" : "Next"}
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Button>{" "}
              </CardFooter>{" "}
            </Card>
          ) : (
            renderResults()
          )}
        </div>{" "}
      </main>{" "}
    </div>
  );
}

export function ComplianceGapTab() {
  return <ComplianceGapAssessmentContent showHeader={false} />;
}

export default function ComplianceGapAssessment() {
  return <ComplianceGapAssessmentContent />;
}
