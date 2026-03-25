import { useState, useEffect } from "react";
import { Link } from "wouter";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  ChevronRight, 
  ChevronLeft, 
  Download, 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  ArrowRight,
  RefreshCcw,
  Check
} from "lucide-react";
import { 
  ASSESSMENT_QUESTIONS, 
  scoreAssessment, 
  TIER_CONFIG, 
  CATEGORY_LABELS, 
  saveAssessmentToStorage,
  type AssessmentAnswers,
  type AssessmentResult,
  type EntityType
} from "@/lib/micaScoring";
import { cn } from "@/lib/utils";

export default function MicaAssessment() {
  const [step, setStep] = useState<number>(0);
  const [companyName, setCompanyName] = useState("");
  const [entityType, setEntityType] = useState<EntityType>(null);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && step > 0 && step <= 8) {
        if (canGoNext()) {
          handleNext();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, answers, companyName]);

  const handleNext = () => {
    if (step === 0) {
      if (companyName.trim()) setStep(1);
    } else if (step < 8) {
      setStep(step + 1);
    } else {
      const assessmentAnswers: AssessmentAnswers = {
        companyName,
        entityType,
        answers
      };
      const assessmentResult = scoreAssessment(assessmentAnswers);
      setResult(assessmentResult);
      saveAssessmentToStorage(assessmentResult, assessmentAnswers);
      setStep(9); // Results step
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const canGoNext = () => {
    if (step === 0) return companyName.trim().length > 0;
    if (step > 0 && step <= 8) {
      const currentQuestion = ASSESSMENT_QUESTIONS[step - 1];
      const answer = answers[currentQuestion.id];
      if (currentQuestion.type === "multi") {
        return Array.isArray(answer) && answer.length > 0;
      }
      return !!answer;
    }
    return false;
  };

  const handleSelectOption = (questionId: number, value: string, isMulti: boolean) => {
    if (isMulti) {
      const currentAnswers = (answers[questionId] as string[]) || [];
      if (currentAnswers.includes(value)) {
        setAnswers({
          ...answers,
          [questionId]: currentAnswers.filter((v) => v !== value)
        });
      } else {
        setAnswers({
          ...answers,
          [questionId]: [...currentAnswers, value]
        });
      }
    } else {
      setAnswers({
        ...answers,
        [questionId]: value
      });
      // Special case for Q1
      if (questionId === 1) {
        setEntityType(value as EntityType);
      }
    }
  };

  const renderIntro = () => (
    <div className="max-w-2xl mx-auto py-12 px-4" data-testid="assessment-intro">
      <div className="text-center mb-8">
        <Badge variant="outline" className="mb-4 border-teal-500/30 text-teal-500">Free Assessment</Badge>
        <h1 className="text-4xl font-bold mb-4 tracking-tight">MiCA Readiness Assessment</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Covers all 9 titles of Regulation (EU) 2023/1114 · 8 minutes · No account required
        </p>
      </div>

      <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] backdrop-blur-sm mb-8">
        <CardContent className="pt-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                What is your company name?
              </label>
              <Input
                placeholder="Enter company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="h-12 bg-white dark:bg-black/20"
                data-testid="input-company-name"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <div className="flex gap-3 items-start">
                <div className="bg-teal-500/10 p-2 rounded-lg">
                  <Shield className="h-5 w-5 text-teal-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Regulatory Score</h4>
                  <p className="text-xs text-gray-500">Get an instant score out of 100 based on MiCA requirements.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-amber-500/10 p-2 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Identified Gaps</h4>
                  <p className="text-xs text-gray-500">See exactly which MiCA articles you need to address.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-blue-500/10 p-2 rounded-lg">
                  <Download className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">PDF Scorecard</h4>
                  <p className="text-xs text-gray-500">Download a branded report for your board or management.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-purple-500/10 p-2 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">No Auth Required</h4>
                  <p className="text-xs text-gray-500">Fast, anonymous assessment. Create an account later to fix gaps.</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button 
        className="w-full h-12 text-lg bg-teal-600 hover:bg-teal-500" 
        disabled={!companyName.trim()}
        onClick={handleNext}
        data-testid="button-begin-assessment"
      >
        Begin Assessment
        <ArrowRight className="ml-2 h-5 w-5" />
      </Button>
    </div>
  );

  const renderQuestion = () => {
    const question = ASSESSMENT_QUESTIONS[step - 1];
    const currentAnswer = answers[question.id];

    return (
      <div className="max-w-3xl mx-auto py-12 px-4" data-testid={`question-step-${step}`}>
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-teal-500 uppercase tracking-wider">
              Question {step} of 8
            </span>
            <span className="text-sm text-gray-500">
              {Math.round((step / 8) * 100)}% Complete
            </span>
          </div>
          <Progress value={(step / 8) * 100} className="h-2" />
        </div>

        <div className="mb-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 tracking-tight">
            {question.question}
          </h2>
          {question.hint && (
            <p className="text-gray-500 dark:text-gray-400">
              {question.hint}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 mb-10">
          {question.options.map((option) => {
            const isSelected = question.type === "multi" 
              ? (Array.isArray(currentAnswer) && currentAnswer.includes(option.value))
              : currentAnswer === option.value;

            return (
              <div
                key={option.value}
                onClick={() => handleSelectOption(question.id, option.value, question.type === "multi")}
                className={cn(
                  "p-5 rounded-xl border-2 transition-all cursor-pointer flex justify-between items-center group hover-elevate",
                  isSelected 
                    ? "border-teal-500 bg-teal-500/10 shadow-[0_0_20px_rgba(20,184,166,0.1)]" 
                    : "border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:border-teal-500/50"
                )}
                data-testid={`option-${option.value}`}
              >
                <span className={cn(
                  "text-lg font-medium",
                  isSelected ? "text-teal-600 dark:text-teal-400" : "text-gray-700 dark:text-gray-300"
                )}>
                  {option.label}
                </span>
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                  isSelected 
                    ? "border-teal-500 bg-teal-500 text-white" 
                    : "border-gray-300 dark:border-white/20 group-hover:border-teal-500/50"
                )}>
                  {isSelected && (
                    question.type === "multi" ? <Check className="h-4 w-4 stroke-[3px]" /> : <div className="w-2.5 h-2.5 rounded-full bg-white" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between gap-4">
          <Button 
            variant="ghost" 
            size="lg" 
            onClick={handleBack}
            className="flex-1 h-14 text-gray-500"
            data-testid="button-back"
          >
            <ChevronLeft className="mr-2 h-5 w-5" />
            Back
          </Button>
          <Button 
            size="lg" 
            disabled={!canGoNext()}
            onClick={handleNext}
            className="flex-[2] h-14 bg-teal-600 hover:bg-teal-500"
            data-testid="button-next"
          >
            {step === 8 ? "View My Results" : "Next Question"}
            <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    );
  };

  const renderResults = () => {
    if (!result) return null;
    const tier = TIER_CONFIG[result.tier];

    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-10" data-testid="assessment-results">
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-results, #printable-results * {
              visibility: visible;
            }
            #printable-results {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 0;
              margin: 0;
              background: white !important;
              color: black !important;
            }
            .no-print {
              display: none !important;
            }
            @page {
              margin: 20mm;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .bg-card, .bg-white\\/5 {
              background-color: #f9fafb !important;
              border: 1px solid #e5e7eb !important;
            }
            .text-teal-500, .text-teal-400 { color: #0d9488 !important; }
            .text-amber-500, .text-amber-400 { color: #d97706 !important; }
            .text-red-500, .text-red-400 { color: #dc2626 !important; }
            .text-blue-500, .text-blue-400 { color: #2563eb !important; }
            .bg-teal-500 { background-color: #0d9488 !important; }
            .bg-amber-500 { background-color: #d97706 !important; }
            .bg-red-500 { background-color: #dc2626 !important; }
          }
        `}} />

        <div id="printable-results" className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 dark:border-white/10 pb-8">
            <div>
              <h2 className="text-xl font-bold text-teal-600 dark:text-teal-400 mb-1">{companyName}</h2>
              <h1 className="text-3xl font-bold tracking-tight">MiCA Readiness Assessment Results</h1>
              <p className="text-gray-500 mt-2">
                Completed on {new Date(result.completedAt).toLocaleDateString(undefined, { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-400 uppercase tracking-wider no-print">
              <Shield className="h-4 w-4" />
              Halogate Compliance Engine
            </div>
            <div className="hidden print:block text-sm font-bold">HALOGATE — ONE KEY. ONE GATE. EVERY MARKET.</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Score Card */}
            <Card className="lg:col-span-1 border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] overflow-hidden">
              <CardContent className="pt-10 pb-10 flex flex-col items-center text-center">
                <div className="relative mb-6">
                  {/* Circular Progress (Simplified) */}
                  <div className="w-48 h-48 rounded-full border-[12px] border-gray-100 dark:border-white/5 flex items-center justify-center">
                    <div className="text-center">
                      <span className="text-6xl font-black tracking-tighter">{result.overall}</span>
                      <span className="text-xl font-medium text-gray-400 ml-1">/100</span>
                    </div>
                    {/* Visual arc overlay using SVG */}
                    <svg className="absolute top-0 left-0 w-full h-full -rotate-90 pointer-events-none">
                      <circle 
                        cx="96" cy="96" r="84" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="12" 
                        strokeDasharray={2 * Math.PI * 84}
                        strokeDashoffset={2 * Math.PI * 84 * (1 - result.overall / 100)}
                        className="text-teal-500"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
                
                <Badge className={cn("mb-3 px-4 py-1 text-sm font-bold uppercase tracking-wider", tier.color.replace('text', 'bg').replace('400', '500'), "text-white")}>
                  {tier.label}
                </Badge>
                <p className="text-sm text-gray-600 dark:text-gray-400 max-w-[240px]">
                  {tier.description}
                </p>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                Category Breakdown
              </h3>
              <div className="space-y-5">
                {result.categories.map((cat) => (
                  <div key={cat.category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">{cat.label}</span>
                      <span className="font-bold">{cat.percentage}%</span>
                    </div>
                    <Progress value={cat.percentage} className="h-2.5" />
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 mt-6 no-print">
                <p className="text-sm text-blue-600 dark:text-blue-400 flex items-start gap-3">
                  <Shield className="h-5 w-5 mt-0.5 shrink-0" />
                  <span>
                    <strong>Note:</strong> Scoring is weighted based on your entity type (<strong>{result.entityType?.toUpperCase()}</strong>). 
                    Prudential and Governance requirements carry heavier weight for your profile.
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Gaps Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              Identified Gaps & Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.gaps.map((gap, idx) => {
                const severityConfig = {
                  critical: { badge: "bg-red-500", text: "Critical", icon: XCircle },
                  high: { badge: "bg-amber-500", text: "High", icon: AlertTriangle },
                  medium: { badge: "bg-blue-500", text: "Medium", icon: Shield }
                };
                const config = severityConfig[gap.severity];
                const Icon = config.icon;

                return (
                  <Card key={idx} className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                    <CardContent className="pt-5 flex gap-4">
                      <div className={cn("p-2 rounded-lg h-fit", config.badge.replace('bg-', 'bg-') + "/10")}>
                        <Icon className={cn("h-5 w-5", config.badge.replace('bg-', 'text-'))} />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={cn(config.badge, "text-white text-[10px] uppercase font-bold")}>
                            {config.text}
                          </Badge>
                          <span className="text-xs text-gray-400 font-medium">{CATEGORY_LABELS[gap.category]}</span>
                        </div>
                        <p className="text-sm font-medium leading-tight">{gap.description}</p>
                        <p className="text-xs text-gray-500 mt-2 font-mono">{gap.micaReference}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-br from-teal-900/20 to-blue-900/20 rounded-2xl border border-teal-500/20 p-8 text-center no-print">
          <h3 className="text-2xl font-bold mb-3">Ready to close your compliance gaps?</h3>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            Your results have been saved locally. Create a free account to import this data directly into your MiCA Mission Control and access our policy generators and licensing workflows.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-teal-600 hover:bg-teal-500 h-14 px-8 text-lg"
              asChild
            >
              <Link href="/login" data-testid="button-start-fixing">
                Start fixing your gaps
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 px-8 text-lg border-white/10 bg-white/5"
              onClick={() => window.print()}
              data-testid="button-download-scorecard"
            >
              <Download className="mr-2 h-5 w-5" />
              Download Scorecard
            </Button>
          </div>
          <p className="mt-6 text-sm text-gray-500">
            No payment required. Your results will pre-configure your MiCA dashboard.
          </p>
        </div>

        <div className="text-center pb-12 no-print">
          <button 
            onClick={() => {
              setStep(0);
              setAnswers({});
              setResult(null);
            }}
            className="text-gray-500 hover:text-teal-500 transition-colors flex items-center gap-2 mx-auto text-sm font-medium"
            data-testid="link-retake-assessment"
          >
            <RefreshCcw className="h-4 w-4" />
            Retake Assessment
          </button>
        </div>
      </div>
    );
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-64px)] bg-[#0a0a0f] text-white overflow-x-hidden">
        {step === 0 && renderIntro()}
        {step > 0 && step <= 8 && renderQuestion()}
        {step === 9 && renderResults()}
      </div>
    </PublicLayout>
  );
}
