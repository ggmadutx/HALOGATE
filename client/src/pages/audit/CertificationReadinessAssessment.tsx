import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Shield,
  Award,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Download,
  Target,
  Lock,
  Users,
  Database,
  Scale,
  Landmark,
  BookOpen,
  ClipboardCheck,
  FileText,
} from "lucide-react";

interface AssessmentQuestion {
  id: string;
  category: string;
  question: string;
  options: Array<{
    value: string;
    label: string;
    score: number;
  }>;
}

interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  percentage: number;
}

const assessmentQuestions: AssessmentQuestion[] = [
  {
    id: "data-inventory",
    category: "Data Governance",
    question: "Do you maintain a inventory of all personal data processing activities?",
    options: [
      { value: "none", label: "No formal data inventory exists", score: 0 },
      { value: "partial", label: "Partial inventory for some systems", score: 1 },
      { value: "comprehensive", label: "ROPA maintained", score: 2 },
      { value: "automated", label: "Automated data discovery with continuous updates", score: 3 },
    ],
  },
  {
    id: "lawful-basis",
    category: "Data Governance",
    question: "How do you document and manage lawful basis for processing personal data?",
    options: [
      { value: "none", label: "No formal documentation", score: 0 },
      { value: "basic", label: "Basic documentation exists", score: 1 },
      { value: "comprehensive", label: "Documented for each processing activity", score: 2 },
      { value: "systematic", label: "Systematic with regular reviews and LIA/DPIA", score: 3 },
    ],
  },
  {
    id: "consent-management",
    category: "Data Subject Rights",
    question: "How do you manage consent collection and withdrawal?",
    options: [
      { value: "none", label: "No structured consent management", score: 0 },
      { value: "basic", label: "Basic opt-in/opt-out mechanisms", score: 1 },
      { value: "granular", label: "Granular consent with preference center", score: 2 },
      { value: "advanced", label: "Advanced consent orchestration with audit trail", score: 3 },
    ],
  },
  {
    id: "dsar-process",
    category: "Data Subject Rights",
    question: "How do you handle Data Subject Access Requests (DSARs)?",
    options: [
      { value: "manual", label: "Manual, ad-hoc process", score: 0 },
      { value: "documented", label: "Documented process but manual execution", score: 1 },
      { value: "semi-automated", label: "Semi-automated with tracking", score: 2 },
      { value: "fully-automated", label: "Fully automated with SLA monitoring", score: 3 },
    ],
  },
  {
    id: "erasure-capability",
    category: "Data Subject Rights",
    question: "How do you implement right to erasure (Article 17)?",
    options: [
      { value: "none", label: "No structured erasure process", score: 0 },
      { value: "manual", label: "Manual deletion across systems", score: 1 },
      { value: "automated", label: "Automated erasure with verification", score: 2 },
      {
        value: "crypto-shredding",
        label: "Crypto-shredding with destruction certificates",
        score: 3,
      },
    ],
  },
  {
    id: "security-controls",
    category: "Technical Measures",
    question: "What security controls protect personal data?",
    options: [
      { value: "basic", label: "Basic access controls only", score: 0 },
      { value: "standard", label: "Standard encryption and access management", score: 1 },
      { value: "comprehensive", label: "security controls framework", score: 2 },
      { value: "advanced", label: "Advanced controls with continuous monitoring", score: 3 },
    ],
  },
  {
    id: "encryption",
    category: "Technical Measures",
    question: "How is personal data encrypted?",
    options: [
      { value: "none", label: "Limited or no encryption", score: 0 },
      { value: "transit", label: "Encryption in transit only", score: 1 },
      { value: "rest-transit", label: "Encryption at rest and in transit", score: 2 },
      { value: "envelope", label: "Envelope encryption with key management (BYOK)", score: 3 },
    ],
  },
  {
    id: "incident-response",
    category: "Organizational Measures",
    question: "How mature is your data breach incident response?",
    options: [
      { value: "none", label: "No formal incident response plan", score: 0 },
      { value: "documented", label: "Documented plan but untested", score: 1 },
      { value: "tested", label: "Regular testing and drills", score: 2 },
      {
        value: "automated",
        label: "Automated detection with 72-hour notification workflow",
        score: 3,
      },
    ],
  },
  {
    id: "dpo-governance",
    category: "Organizational Measures",
    question: "What is your DPO and privacy governance structure?",
    options: [
      { value: "none", label: "No designated privacy officer", score: 0 },
      { value: "part-time", label: "Part-time privacy responsibility", score: 1 },
      { value: "dedicated", label: "Dedicated DPO with reporting line", score: 2 },
      { value: "robust", label: "DPO with privacy team and board reporting", score: 3 },
    ],
  },
  {
    id: "training",
    category: "Organizational Measures",
    question: "How do you train staff on data protection?",
    options: [
      { value: "none", label: "No formal training program", score: 0 },
      { value: "onboarding", label: "Onboarding training only", score: 1 },
      { value: "annual", label: "Annual training with role-based content", score: 2 },
      { value: "continuous", label: "Continuous training with assessments and tracking", score: 3 },
    ],
  },
  {
    id: "vendor-management",
    category: "Third Party Risk",
    question: "How do you assess and manage data processor risks?",
    options: [
      { value: "none", label: "No formal vendor assessment", score: 0 },
      { value: "contracts", label: "Standard DPA contracts only", score: 1 },
      { value: "assessed", label: "Risk assessment for new vendors", score: 2 },
      { value: "continuous", label: "Continuous monitoring with sub-processor tracking", score: 3 },
    ],
  },
  {
    id: "international-transfers",
    category: "Third Party Risk",
    question: "How do you manage international data transfers?",
    options: [
      { value: "none", label: "No documented transfer mechanisms", score: 0 },
      { value: "sccs", label: "Standard Contractual Clauses in place", score: 1 },
      { value: "tia", label: "Transfer Impact Assessments conducted", score: 2 },
      { value: "comprehensive", label: "with BCRs or adequacy decisions", score: 3 },
    ],
  },
  {
    id: "blockchain-specific",
    category: "Blockchain Compliance",
    question: "How do you address blockchain-specific GDPR challenges?",
    options: [
      { value: "none", label: "Not applicable or not addressed", score: 0 },
      { value: "aware", label: "Aware of challenges but no solutions", score: 1 },
      { value: "partial", label: "Some solutions implemented (off-chain, hashing)", score: 2 },
      { value: "comprehensive", label: "approach with crypto-shredding", score: 3 },
    ],
  },
  {
    id: "smart-contract-privacy",
    category: "Blockchain Compliance",
    question: "How do you handle personal data in smart contracts?",
    options: [
      { value: "na", label: "Not applicable - no smart contracts", score: 0 },
      { value: "none", label: "No specific controls", score: 1 },
      { value: "design", label: "Privacy by design in contract development", score: 2 },
      {
        value: "advanced",
        label: "Zero-knowledge proofs and off-chain storage patterns",
        score: 3,
      },
    ],
  },
  {
    id: "audit-trail",
    category: "Documentation",
    question: "How do you maintain compliance documentation and evidence?",
    options: [
      { value: "none", label: "Limited documentation", score: 0 },
      { value: "manual", label: "Manual documentation in shared drives", score: 1 },
      { value: "organized", label: "Organized evidence library", score: 2 },
      { value: "automated", label: "Automated evidence collection with audit trail", score: 3 },
    ],
  },
  {
    id: "policy-management",
    category: "Documentation",
    question: "How do you manage privacy policies and procedures?",
    options: [
      { value: "none", label: "Limited or outdated policies", score: 0 },
      { value: "documented", label: "Documented but rarely updated", score: 1 },
      { value: "managed", label: "Actively managed with version control", score: 2 },
      { value: "integrated", label: "Integrated policy management with attestation", score: 3 },
    ],
  },
];

const categoryIcons: Record<string, typeof Shield> = {
  "Data Governance": Database,
  "Data Subject Rights": Users,
  "Technical Measures": Lock,
  "Organizational Measures": ClipboardCheck,
  "Third Party Risk": Scale,
  "Blockchain Compliance": Landmark,
  Documentation: FileText,
};

function getReadinessLevel(percentage: number): {
  level: string;
  color: string;
  description: string;
} {
  if (percentage >= 80) {
    return {
      level: "Certification Ready",
      color: "text-green-600",
      description: "Your organization demonstrates strong GDPR compliance maturity and",
    };
  } else if (percentage >= 60) {
    return {
      level: "Advanced",
      color: "text-blue-600",
      description: "Good progress toward certification readiness",
    };
  } else if (percentage >= 40) {
    return {
      level: "Developing",
      color: "text-yellow-600",
      description: "Foundation in place but significant improvements needed before",
    };
  } else {
    return {
      level: "Early Stage",
      color: "text-red-600",
      description: "Substantial work required to build GDPR compliance foundation",
    };
  }
}

export function CertificationReadinessContent() {
  return <CertificationReadinessInner showHeader={false} />;
}

export default function CertificationReadinessAssessment() {
  return <CertificationReadinessInner showHeader={true} />;
}

function CertificationReadinessInner({ showHeader = true }: { showHeader?: boolean }) {
  const [, setLocation] = useLocation();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const saveResultsMutation = useMutation({
    mutationFn: async (overallScore: number) => {
      const res = await apiRequest("POST", "/api/benchmarks/calculate", {
        industry: "certification_readiness",
        overallScore,
      });
      return res.json();
    },
  });

  const calculateResults = useCallback((): { overall: number; categories: CategoryScore[] } => {
    const categories = [...new Set(assessmentQuestions.map((q) => q.category))];
    const categoryScores: CategoryScore[] = [];

    let totalScore = 0;
    let totalMaxScore = 0;

    categories.forEach((category) => {
      const categoryQuestions = assessmentQuestions.filter((q) => q.category === category);
      let categoryScore = 0;
      let categoryMaxScore = 0;

      categoryQuestions.forEach((q) => {
        const answer = answers[q.id];
        const option = q.options.find((o) => o.value === answer);
        categoryScore += option?.score || 0;
        categoryMaxScore += 3;
      });

      totalScore += categoryScore;
      totalMaxScore += categoryMaxScore;

      categoryScores.push({
        category,
        score: categoryScore,
        maxScore: categoryMaxScore,
        percentage: Math.round((categoryScore / categoryMaxScore) * 100),
      });
    });

    return {
      overall: Math.round((totalScore / totalMaxScore) * 100),
      categories: categoryScores,
    };
  }, [answers]);

  const [isSaved, setIsSaved] = useState(false);
  useEffect(() => {
    if (showResults && !isSaved) {
      setIsSaved(true);
      const results = calculateResults();
      saveResultsMutation.mutate(results.overall);
    }
  }, [showResults, isSaved, calculateResults, saveResultsMutation]);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentQuestion < assessmentQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setIsSaved(false);
  };

  const currentQ = assessmentQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / assessmentQuestions.length) * 100;
  const isAnswered = answers[currentQ?.id] !== undefined;

  if (showResults) {
    const results = calculateResults();
    const readiness = getReadinessLevel(results.overall);

    return (
      <div className={showHeader ? "min-h-screen bg-background" : ""}>
        {" "}
        <div className={showHeader ? "max-w-4xl mx-auto p-6 space-y-6" : "space-y-6"}>
          {" "}
          <div className="flex items-center justify-between flex-wrap gap-4">
            {" "}
            {showHeader && (
              <div>
                {" "}
                <h1 className="text-2xl font-bold">Assessment Results</h1>{" "}
                <p className="text-muted-foreground mt-1">EU GDPR Certification Readiness</p>{" "}
              </div>
            )}
            <Button variant="outline" onClick={handleReset} data-testid="button-retake">
              {" "}
              <RotateCcw className="h-4 w-4 mr-2" /> Retake Assessment
            </Button>{" "}
          </div>{" "}
          <Card data-testid="card-overall-score">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <div className="flex flex-col md:flex-row items-center gap-6">
                {" "}
                <div className="relative">
                  {" "}
                  <div className="w-32 h-32 rounded-full border-8 border-muted flex items-center justify-center">
                    {" "}
                    <div className="text-center">
                      {" "}
                      <div className={`text-3xl font-bold ${readiness.color}`}>
                        {results.overall}%
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Overall Score</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex-1 text-center md:text-left">
                  {" "}
                  <Badge
                    variant="outline"
                    className={`mb-2 ${readiness.color}`}
                    data-testid="badge-readiness-level"
                  >
                    {" "}
                    {readiness.level}
                  </Badge>{" "}
                  <p className="text-muted-foreground">{readiness.description}</p>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-category-breakdown">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5" /> Category Breakdown
              </CardTitle>{" "}
              <CardDescription>Performance across key compliance areas</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              {results.categories.map((cat) => {
                const Icon = categoryIcons[cat.category] || Shield;
                const catReadiness = getReadinessLevel(cat.percentage);
                return (
                  <div
                    key={cat.category}
                    className="space-y-2"
                    data-testid={`category-${cat.category.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="font-medium text-sm">{cat.category}</span>{" "}
                      </div>{" "}
                      <span className={`text-sm font-medium ${catReadiness.color}`}>
                        {" "}
                        {cat.percentage}%
                      </span>{" "}
                    </div>{" "}
                    <Progress value={cat.percentage} className="h-2" />{" "}
                  </div>
                );
              })}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-recommendations">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <BookOpen className="h-5 w-5" /> Key Recommendations
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              {results.categories
                .filter((cat) => cat.percentage < 75)
                .slice(0, 3)
                .map((cat) => (
                  <div
                    key={cat.category}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`rec-${cat.category.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {" "}
                    <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium text-sm">{cat.category}</p>{" "}
                      <p className="text-sm text-muted-foreground mt-1">
                        {" "}
                        Score: {cat.score}/{cat.maxScore} - Focus on strengthening controls and
                        documentation in this area.
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))}
              {results.categories.filter((cat) => cat.percentage < 75).length === 0 && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-green-500" />{" "}
                  <p className="text-sm">
                    Excellent performance across all categories. Continue maintaining your strong
                    compliance posture.
                  </p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <div className="flex flex-col sm:flex-row gap-4">
            {" "}
            <Button
              className="flex-1"
              onClick={() => setLocation("/certification-hub")}
              data-testid="button-view-hub"
            >
              {" "}
              View EU Certification Hub
              <ArrowRight className="h-4 w-4 ml-2" />{" "}
            </Button>{" "}
            <Button
              variant="outline"
              className="flex-1"
              data-testid="button-download-report"
              onClick={() => {
                const blob = new Blob(
                  ["Certification Readiness Report\n\nGenerated: " + new Date().toISOString()],
                  { type: "text/plain" },
                );
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "certification-readiness-report.txt";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Download Report
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className={showHeader ? "min-h-screen bg-background" : ""}>
      {" "}
      <div className={showHeader ? "max-w-3xl mx-auto p-6 space-y-6" : "space-y-6"}>
        {" "}
        {showHeader && (
          <div>
            {" "}
            <h1 className="text-2xl font-bold">EU Certification Readiness Assessment</h1>{" "}
            <p className="text-muted-foreground mt-1">
              Evaluate your organization's preparedness
            </p>{" "}
          </div>
        )}
        <Card data-testid="card-progress">
          {" "}
          <CardContent className="pt-4 pb-4">
            {" "}
            <div className="flex items-center justify-between mb-2">
              {" "}
              <span className="text-sm text-muted-foreground">
                {" "}
                Question {currentQuestion + 1} of {assessmentQuestions.length}
              </span>{" "}
              <span className="text-sm font-medium">{Math.round(progress)}%</span>{" "}
            </div>{" "}
            <Progress value={progress} className="h-2" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-question">
          {" "}
          <CardHeader>
            {" "}
            <Badge variant="outline" className="w-fit mb-2" data-testid="badge-category">
              {" "}
              {currentQ.category}
            </Badge>{" "}
            <CardTitle className="text-lg">{currentQ.question}</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <RadioGroup
              value={answers[currentQ.id] || ""}
              onValueChange={(value) => handleAnswer(currentQ.id, value)}
              className="space-y-3"
            >
              {" "}
              {currentQ.options.map((option) => (
                <div
                  key={option.value}
                  className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer ${
                    answers[currentQ.id] === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  }`}
                  onClick={() => handleAnswer(currentQ.id, option.value)}
                  data-testid={`option-${option.value}`}
                >
                  {" "}
                  <RadioGroupItem value={option.value} id={option.value} />{" "}
                  <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                    {" "}
                    {option.label}
                  </Label>{" "}
                </div>
              ))}
            </RadioGroup>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="flex justify-between gap-4">
          {" "}
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            data-testid="button-previous"
          >
            {" "}
            <ArrowLeft className="h-4 w-4 mr-2" /> Previous
          </Button>{" "}
          <Button onClick={handleNext} disabled={!isAnswered} data-testid="button-next">
            {" "}
            {currentQuestion === assessmentQuestions.length - 1 ? (
              <>
                {" "}
                View Results
                <CheckCircle2 className="h-4 w-4 ml-2" />{" "}
              </>
            ) : (
              <>
                {" "}
                Next
                <ArrowRight className="h-4 w-4 ml-2" />{" "}
              </>
            )}
          </Button>{" "}
        </div>{" "}
        <Card className="border-primary/20 bg-primary/5" data-testid="card-info">
          {" "}
          <CardContent className="flex items-start gap-3 p-4">
            {" "}
            <Award className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />{" "}
            <div>
              {" "}
              <p className="text-sm font-medium">About This Assessment</p>{" "}
              <p className="text-xs text-muted-foreground mt-1">
                This assessment evaluates readiness for EU GDPR
              </p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
