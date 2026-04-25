import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2, XCircle, ArrowRight, Download, Mail } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

interface Question {
  id: string;
  category: "legal" | "ict" | "aml" | "governance" | "operations";
  question: string;
  options: {
    value: string;
    label: string;
    score: number;
  }[];
  weight: number;
}

interface Assessment {
  answers: Record<string, string>;
  overallScore: number;
  categoryScores: Record<string, number>;
  criticalGaps: string[];
  recommendations: string[];
}

const questions: Question[] = [
  // Legal Structure
  {
    id: "legal_entity",
    category: "legal",
    question: "What is your current legal structure?",
    weight: 3,
    options: [
      { value: "eu_entity", label: "EU-registered legal entity", score: 10 },
      { value: "non_eu_entity", label: "Non-EU entity (US, Cayman, etc.)", score: 5 },
      { value: "planning", label: "Planning to incorporate", score: 3 },
      { value: "no_entity", label: "No legal entity (unregistered DAO/project)", score: 0 },
    ],
  },
  {
    id: "mica_authorization",
    category: "legal",
    question: "Do you have or need MiCA CASP authorization?",
    weight: 5,
    options: [
      { value: "authorized", label: "Fully authorized and operational", score: 10 },
      { value: "applied", label: "Application submitted, awaiting approval", score: 7 },
      { value: "preparing", label: "Preparing application (timeline set)", score: 5 },
      { value: "need_it", label: "Need authorization but haven't started", score: 2 },
      { value: "not_sure", label: "Not sure if we need it", score: 0 },
    ],
  },
  {
    id: "services_offered",
    category: "legal",
    question: "Which crypto services do you provide?",
    weight: 4,
    options: [
      { value: "non_custodial", label: "Non-custodial only (no user keys held)", score: 10 },
      { value: "custody_only", label: "Custody/wallet services", score: 5 },
      { value: "exchange", label: "Trading platform/exchange", score: 5 },
      {
        value: "multiple_casp",
        label: "Multiple CASP services (custody, trading, staking)",
        score: 3,
      },
      { value: "stablecoin", label: "Stablecoin issuer", score: 2 },
    ],
  },
  // ICT & Security
  {
    id: "ict_security_policy",
    category: "ict",
    question: "Do you have documented ICT security policies?",
    weight: 4,
    options: [
      {
        value: "comprehensive",
        label: "Comprehensive policies covering DORA requirements",
        score: 10,
      },
      { value: "basic", label: "Basic security policies (not DORA-specific)", score: 6 },
      { value: "draft", label: "Policies in draft stage", score: 3 },
      { value: "none", label: "No formal policies", score: 0 },
    ],
  },
  {
    id: "incident_response",
    category: "ict",
    question:
      "Do you have an incident response plan that meets DORA 4-hour notification requirement?",
    weight: 5,
    options: [
      {
        value: "automated",
        label: "Automated incident classification + notification system",
        score: 10,
      },
      { value: "documented", label: "Documented plan with severity classification", score: 7 },
      { value: "informal", label: "Informal process (no documentation)", score: 3 },
      { value: "none", label: "No incident response plan", score: 0 },
    ],
  },
  {
    id: "penetration_testing",
    category: "ict",
    question: "When was your last penetration test?",
    weight: 3,
    options: [
      { value: "recent", label: "Within last 6 months", score: 10 },
      { value: "annual", label: "Within last 12 months", score: 7 },
      { value: "old", label: "More than 12 months ago", score: 3 },
      { value: "never", label: "Never conducted", score: 0 },
    ],
  },
  {
    id: "third_party_risk",
    category: "ict",
    question: "Do you maintain a third-party risk register (cloud, APIs, vendors)?",
    weight: 4,
    options: [
      {
        value: "comprehensive",
        label: "Comprehensive register with SOC 2 reports and exit strategies",
        score: 10,
      },
      { value: "basic", label: "Basic vendor list with contracts", score: 6 },
      { value: "informal", label: "Informal tracking (spreadsheet)", score: 3 },
      { value: "none", label: "No vendor risk tracking", score: 0 },
    ],
  },
  // AML/CTF
  {
    id: "kyc_system",
    category: "aml",
    question: "What KYC/AML system do you use?",
    weight: 5,
    options: [
      {
        value: "enterprise",
        label: "Enterprise solution (Chainalysis, Elliptic, Sumsub)",
        score: 10,
      },
      { value: "standard", label: "Standard KYC provider (Onfido, Jumio, etc.)", score: 7 },
      { value: "manual", label: "Manual KYC review process", score: 3 },
      { value: "none", label: "No KYC/AML system", score: 0 },
    ],
  },
  {
    id: "travel_rule",
    category: "aml",
    question: "Have you implemented the Travel Rule (FATF Recommendation 16)?",
    weight: 5,
    options: [
      { value: "implemented", label: "Fully implemented with Travel Rule protocol", score: 10 },
      { value: "in_progress", label: "Implementation in progress", score: 5 },
      { value: "planning", label: "Evaluating vendors/solutions", score: 2 },
      { value: "not_started", label: "Not started", score: 0 },
    ],
  },
  {
    id: "transaction_monitoring",
    category: "aml",
    question: "Do you have automated transaction monitoring for suspicious activity?",
    weight: 4,
    options: [
      { value: "automated", label: "Automated monitoring with risk scoring", score: 10 },
      { value: "rule_based", label: "Rule-based alerts (manual review)", score: 6 },
      { value: "manual", label: "Manual review of transactions", score: 3 },
      { value: "none", label: "No transaction monitoring", score: 0 },
    ],
  },
  // Governance
  {
    id: "compliance_officer",
    category: "governance",
    question: "Do you have a dedicated compliance officer?",
    weight: 4,
    options: [
      { value: "full_time", label: "Full-time in-house compliance officer", score: 10 },
      { value: "part_time", label: "Part-time or shared compliance role", score: 6 },
      { value: "outsourced", label: "Outsourced compliance consultant", score: 4 },
      { value: "none", label: "No dedicated compliance resource", score: 0 },
    ],
  },
  {
    id: "board_oversight",
    category: "governance",
    question: "Does your board/management review ICT risk and compliance?",
    weight: 3,
    options: [
      { value: "quarterly", label: "Quarterly or more frequent reviews", score: 10 },
      { value: "annual", label: "Annual review", score: 7 },
      { value: "ad_hoc", label: "Ad-hoc reviews when issues arise", score: 3 },
      { value: "none", label: "No formal board oversight", score: 0 },
    ],
  },
  {
    id: "policies_documentation",
    category: "governance",
    question: "Are your compliance policies documented and version-controlled?",
    weight: 3,
    options: [
      { value: "version_controlled", label: "Version-controlled with audit trail", score: 10 },
      { value: "documented", label: "Documented in Google Docs/Confluence", score: 6 },
      { value: "scattered", label: "Policies exist but scattered", score: 3 },
      { value: "none", label: "No documented policies", score: 0 },
    ],
  },
  // Operations
  {
    id: "evidence_management",
    category: "operations",
    question: "How do you manage compliance evidence for audits?",
    weight: 4,
    options: [
      {
        value: "centralized",
        label: "Centralized evidence vault with automated collection",
        score: 10,
      },
      { value: "organized", label: "Organized folders (Google Drive, SharePoint)", score: 6 },
      { value: "scattered", label: "Evidence scattered across tools", score: 3 },
      { value: "none", label: "No evidence collection system", score: 0 },
    ],
  },
  {
    id: "audit_frequency",
    category: "operations",
    question: "How often do you conduct internal compliance audits?",
    weight: 3,
    options: [
      { value: "quarterly", label: "Quarterly or continuous monitoring", score: 10 },
      { value: "annual", label: "Annual audit", score: 7 },
      { value: "before_nca", label: "Only before regulatory audits", score: 3 },
      { value: "never", label: "Never conducted", score: 0 },
    ],
  },
  {
    id: "change_management",
    category: "operations",
    question: "Do you have a change management process for system updates?",
    weight: 3,
    options: [
      { value: "formal", label: "Formal change management with approvals and testing", score: 10 },
      { value: "informal", label: "Informal process (team awareness)", score: 6 },
      { value: "ad_hoc", label: "Ad-hoc (no standard process)", score: 3 },
      { value: "none", label: "No change management", score: 0 },
    ],
  },
];

const categoryLabels = {
  legal: "Legal & Authorization",
  ict: "ICT & Security",
  aml: "AML/CTF",
  governance: "Governance",
  operations: "Operations",
};

export function ComplianceScorecard() {
  const [step, setStep] = useState<"intro" | "assessment" | "lead" | "results">("intro");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [leadData, setLeadData] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
  });

  const submitLeadMutation = useMutation({
    mutationFn: async (data: typeof leadData & { assessment: Assessment }) => {
      const response = await fetch("/api/leads/scorecard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit");
      return response.json();
    },
  });

  const calculateAssessment = (): Assessment => {
    const categoryScores: Record<string, number> = {
      legal: 0,
      ict: 0,
      aml: 0,
      governance: 0,
      operations: 0,
    };

    const categoryWeights: Record<string, number> = {
      legal: 0,
      ict: 0,
      aml: 0,
      governance: 0,
      operations: 0,
    };

    let totalScore = 0;
    let totalWeight = 0;

    questions.forEach((question) => {
      const answerValue = answers[question.id];
      if (!answerValue) return;

      const selectedOption = question.options.find((opt) => opt.value === answerValue);
      if (!selectedOption) return;

      const weightedScore = selectedOption.score * question.weight;
      categoryScores[question.category] += weightedScore;
      categoryWeights[question.category] += 10 * question.weight; // max score is 10

      totalScore += weightedScore;
      totalWeight += 10 * question.weight;
    });

    // Normalize category scores to 0-100
    Object.keys(categoryScores).forEach((cat) => {
      if (categoryWeights[cat] > 0) {
        categoryScores[cat] = Math.round((categoryScores[cat] / categoryWeights[cat]) * 100);
      }
    });

    const overallScore = totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 0;

    // Identify critical gaps
    const criticalGaps: string[] = [];
    if (categoryScores.legal < 50) criticalGaps.push("Legal structure and authorization");
    if (categoryScores.ict < 50) criticalGaps.push("ICT security and DORA compliance");
    if (categoryScores.aml < 50) criticalGaps.push("AML/CTF and Travel Rule");
    if (categoryScores.governance < 50) criticalGaps.push("Governance and oversight");
    if (categoryScores.operations < 50) criticalGaps.push("Operational compliance");

    // Generate recommendations
    const recommendations: string[] = [];
    if (overallScore < 40) {
      recommendations.push(
        "URGENT: Significant compliance gaps. Recommend immediate consultation with legal counsel and compliance experts.",
      );
      recommendations.push(
        "Establish legal entity structure and appoint compliance officer as first priority.",
      );
      recommendations.push("Implement basic ICT security controls and incident response plan.");
    } else if (overallScore < 60) {
      recommendations.push(
        "CAUTION: Moderate compliance posture. Several gaps need addressing before MiCA authorization.",
      );
      recommendations.push(
        "Focus on documenting policies and implementing automation for evidence collection.",
      );
      recommendations.push("Consider compliance automation platform to accelerate MiCA readiness.");
    } else if (overallScore < 80) {
      recommendations.push(
        "GOOD: Solid compliance foundation. Some optimization opportunities remain.",
      );
      recommendations.push(
        "Automate evidence collection and continuous monitoring to maintain compliance posture.",
      );
      recommendations.push("Prepare for MiCA authorization application if not already submitted.");
    } else {
      recommendations.push(
        "EXCELLENT: Strong compliance posture. Well-positioned for MiCA authorization.",
      );
      recommendations.push(
        "Focus on continuous compliance monitoring and staying ahead of regulatory changes.",
      );
      recommendations.push("Consider sharing your compliance best practices with the community.");
    }

    return {
      answers,
      overallScore,
      categoryScores,
      criticalGaps,
      recommendations,
    };
  };

  const handleAnswer = (value: string) => {
    setAnswers({ ...answers, [questions[currentQuestion].id]: value });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setStep("lead");
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitLead = async () => {
    const assessment = calculateAssessment();
    await submitLeadMutation.mutateAsync({ ...leadData, assessment });
    setStep("results");
  };

  const assessment = step === "results" ? calculateAssessment() : null;

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  if (step === "intro") {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">MiCA Compliance Scorecard</CardTitle>
            <CardDescription className="text-lg">
              Get your free compliance assessment in 5 minutes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-gray-700">
              This interactive assessment will evaluate your crypto company's compliance readiness
              across 5 key areas:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-1" />
                <div>
                  <p className="font-medium">Legal & Authorization</p>
                  <p className="text-sm text-gray-600">Entity structure, MiCA status</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-1" />
                <div>
                  <p className="font-medium">ICT & Security</p>
                  <p className="text-sm text-gray-600">DORA compliance, pentesting</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-1" />
                <div>
                  <p className="font-medium">AML/CTF</p>
                  <p className="text-sm text-gray-600">KYC, Travel Rule, monitoring</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-1" />
                <div>
                  <p className="font-medium">Governance</p>
                  <p className="text-sm text-gray-600">Compliance officer, board oversight</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-1" />
                <div>
                  <p className="font-medium">Operations</p>
                  <p className="text-sm text-gray-600">Evidence management, audits</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                <strong>What you'll receive:</strong> Personalized compliance score (0-100),
                category-by-category breakdown, critical gaps identified, and actionable
                recommendations.
              </p>
            </div>

            <Button onClick={() => setStep("assessment")} size="lg" className="w-full">
              Start Assessment
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <p className="text-xs text-center text-gray-500">
              No credit card required. Results delivered instantly.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "assessment") {
    const question = questions[currentQuestion];
    const currentAnswer = answers[question.id];

    return (
      <div className="max-w-3xl mx-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span className="text-sm font-medium text-gray-700">
                {categoryLabels[question.category]}
              </span>
            </div>
            <Progress value={progress} className="mb-4" />
            <CardTitle className="text-xl">{question.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <RadioGroup value={currentAnswer} onValueChange={handleAnswer}>
              {question.options.map((option) => (
                <div
                  key={option.value}
                  className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label htmlFor={option.value} className="flex-grow cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
                Previous
              </Button>
              <Button onClick={handleNext} disabled={!currentAnswer}>
                {currentQuestion === questions.length - 1 ? "Finish Assessment" : "Next"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "lead") {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Almost there! Get your results</CardTitle>
            <CardDescription>
              Enter your details to receive your personalized compliance scorecard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={leadData.name}
                  onChange={(e) => setLeadData({ ...leadData, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <Label htmlFor="email">Work Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={leadData.email}
                  onChange={(e) => setLeadData({ ...leadData, email: e.target.value })}
                  placeholder="john@company.com"
                />
              </div>
              <div>
                <Label htmlFor="company">Company Name *</Label>
                <Input
                  id="company"
                  value={leadData.company}
                  onChange={(e) => setLeadData({ ...leadData, company: e.target.value })}
                  placeholder="Acme Crypto Exchange"
                />
              </div>
              <div>
                <Label htmlFor="role">Your Role *</Label>
                <Input
                  id="role"
                  value={leadData.role}
                  onChange={(e) => setLeadData({ ...leadData, role: e.target.value })}
                  placeholder="Compliance Officer"
                />
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <Mail className="inline h-4 w-4 mr-1" />
                We'll email you a PDF report with your full compliance scorecard plus actionable
                recommendations.
              </p>
            </div>

            <Button
              onClick={handleSubmitLead}
              size="lg"
              className="w-full"
              disabled={
                !leadData.name ||
                !leadData.email ||
                !leadData.company ||
                !leadData.role ||
                submitLeadMutation.isPending
              }
            >
              {submitLeadMutation.isPending ? "Generating Report..." : "View My Scorecard"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <p className="text-xs text-center text-gray-500">
              By submitting, you agree to receive occasional emails about crypto compliance.
              Unsubscribe anytime.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "results" && assessment) {
    const getScoreColor = (score: number) => {
      if (score >= 80) return "text-green-600";
      if (score >= 60) return "text-yellow-600";
      if (score >= 40) return "text-orange-600";
      return "text-red-600";
    };

    const getScoreIcon = (score: number) => {
      if (score >= 60) return <CheckCircle2 className="h-6 w-6 text-green-600" />;
      if (score >= 40) return <AlertCircle className="h-6 w-6 text-yellow-600" />;
      return <XCircle className="h-6 w-6 text-red-600" />;
    };

    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Overall Score */}
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Your Compliance Scorecard</CardTitle>
            <CardDescription>
              Based on your responses across 16 compliance dimensions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className={`text-6xl font-bold ${getScoreColor(assessment.overallScore)}`}>
                  {assessment.overallScore}
                  <span className="text-3xl">/100</span>
                </div>
                <p className="text-xl text-gray-600 mt-2">Overall Compliance Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(categoryLabels).map(([key, label]) => (
              <div key={key}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{label}</span>
                  <span className={`font-bold ${getScoreColor(assessment.categoryScores[key])}`}>
                    {assessment.categoryScores[key]}/100
                  </span>
                </div>
                <Progress value={assessment.categoryScores[key]} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Critical Gaps */}
        {assessment.criticalGaps.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                Critical Gaps Identified
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {assessment.criticalGaps.map((gap, index) => (
                  <li key={index} className="flex items-start">
                    <XCircle className="h-5 w-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{gap}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              {getScoreIcon(assessment.overallScore)}
              <span className="ml-2">Recommended Next Steps</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {assessment.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle2 className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle>Ready to Improve Your Compliance Score?</CardTitle>
            <CardDescription className="text-gray-700">
              Griot automates MiCA, DORA, and Travel Rule compliance for crypto companies
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">6-8 mo</p>
                <p className="text-sm text-gray-600">Avg. authorization timeline</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">80%</p>
                <p className="text-sm text-gray-600">Evidence auto-collected</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">400+ hrs</p>
                <p className="text-sm text-gray-600">Saved per authorization</p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button size="lg" className="flex-1">
                Book a Demo
              </Button>
              <Button size="lg" variant="outline" className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Download Report (PDF)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
