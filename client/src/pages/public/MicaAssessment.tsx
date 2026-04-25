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
  Check,
  Copy,
} from "lucide-react";
import {
  ASSESSMENT_QUESTIONS,
  scoreAssessment,
  TIER_CONFIG,
  CATEGORY_LABELS,
  saveAssessmentToStorage,
  type AssessmentAnswers,
  type AssessmentResult,
  type EntityType,
} from "@/lib/micaScoring";
import { cn } from "@/lib/utils";

export default function MicaAssessment() {
  const [step, setStep] = useState<number>(0);
  const [companyName, setCompanyName] = useState("");
  const [entityType, setEntityType] = useState<EntityType>(null);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [scoreCopied, setScoreCopied] = useState(false);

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
        answers,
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
          [questionId]: currentAnswers.filter((v) => v !== value),
        });
      } else {
        setAnswers({
          ...answers,
          [questionId]: [...currentAnswers, value],
        });
      }
    } else {
      setAnswers({
        ...answers,
        [questionId]: value,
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
        <Badge variant="outline" className="mb-4 border-teal-500/30 text-teal-500">
          Free Assessment
        </Badge>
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
                  <p className="text-xs text-gray-500">
                    Get an instant score out of 100 based on MiCA requirements.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-amber-500/10 p-2 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Identified Gaps</h4>
                  <p className="text-xs text-gray-500">
                    See exactly which MiCA articles you need to address.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-blue-500/10 p-2 rounded-lg">
                  <Download className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">PDF Scorecard</h4>
                  <p className="text-xs text-gray-500">
                    Download a branded report for your board or management.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-purple-500/10 p-2 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">No Auth Required</h4>
                  <p className="text-xs text-gray-500">
                    Fast, anonymous assessment. Create an account later to fix gaps.
                  </p>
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
            <span className="text-sm text-gray-500">{Math.round((step / 8) * 100)}% Complete</span>
          </div>
          <Progress value={(step / 8) * 100} className="h-2" />
        </div>

        <div className="mb-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 tracking-tight">
            {question.question}
          </h2>
          {question.hint && <p className="text-gray-500 dark:text-gray-400">{question.hint}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 mb-10">
          {question.options.map((option) => {
            const isSelected =
              question.type === "multi"
                ? Array.isArray(currentAnswer) && currentAnswer.includes(option.value)
                : currentAnswer === option.value;

            return (
              <div
                key={option.value}
                onClick={() =>
                  handleSelectOption(question.id, option.value, question.type === "multi")
                }
                className={cn(
                  "p-5 rounded-xl border-2 transition-all cursor-pointer flex justify-between items-center group hover-elevate",
                  isSelected
                    ? "border-teal-500 bg-teal-500/10 shadow-[0_0_20px_rgba(20,184,166,0.1)]"
                    : "border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:border-teal-500/50",
                )}
                data-testid={`option-${option.value}`}
              >
                <span
                  className={cn(
                    "text-lg font-medium",
                    isSelected
                      ? "text-teal-600 dark:text-teal-400"
                      : "text-gray-700 dark:text-gray-300",
                  )}
                >
                  {option.label}
                </span>
                <div
                  className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                    isSelected
                      ? "border-teal-500 bg-teal-500 text-white"
                      : "border-gray-300 dark:border-white/20 group-hover:border-teal-500/50",
                  )}
                >
                  {isSelected &&
                    (question.type === "multi" ? (
                      <Check className="h-4 w-4 stroke-[3px]" />
                    ) : (
                      <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    ))}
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
    const completedDate = new Date(result.completedAt).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const docRef = `HG-MiCA-${new Date(result.completedAt).getFullYear()}-${String(result.overall).padStart(3, "0")}`;

    const severityColors = {
      critical: { bg: "#dc2626", label: "CRITICAL" },
      high: { bg: "#d97706", label: "HIGH" },
      medium: { bg: "#ca8a04", label: "MEDIUM" },
    };

    const remediationHints: Record<string, string> = {
      whitepaper:
        "White paper drafting typically takes 4–8 weeks with legal counsel. Halogate provides a structured template and NCA notification workflow.",
      ict: "ICT risk framework build-out typically requires 6–12 weeks. Halogate includes pre-built DORA control libraries and incident notification workflows.",
      aml: "Travel Rule implementation requires a certified VASP solution. Halogate integrates with leading Travel Rule providers and automates counterparty due diligence.",
      governance:
        "Governance documentation typically takes 3–6 weeks. Halogate provides policy generators, fit-and-proper assessments, and board reporting templates.",
      prudential:
        "Capital adequacy assessment requires actuarial input and ongoing monitoring. Halogate automates own-funds calculations and PI insurance tracking.",
    };

    const tierBgColor =
      result.tier === "mica-ready"
        ? "#16a34a"
        : result.tier === "on-track"
          ? "#2563eb"
          : result.tier === "gaps-identified"
            ? "#d97706"
            : "#dc2626";

    const categoryBarColor = (pct: number) =>
      pct >= 70 ? "#0d9488" : pct >= 40 ? "#d97706" : "#dc2626";

    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-10" data-testid="assessment-results">
        {/* ─── Print stylesheet: hides everything; shows only #hg-print-doc ─── */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
          #hg-print-doc { display: none; }

          @media print {
            @page { size: A4; margin: 14mm 18mm 18mm 18mm; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body * { visibility: hidden !important; }
            #hg-print-doc {
              visibility: visible !important;
              display: block !important;
              position: absolute;
              top: 0; left: 0;
              width: 100%;
              padding: 0;
              margin: 0;
              background: #ffffff !important;
              color: #111827 !important;
            }
            #hg-print-doc * { visibility: visible !important; }

            /* typography resets */
            #hg-print-doc { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; font-size: 10pt; color: #111827; background: #ffffff; }
            #hg-print-doc h1 { font-size: 18pt; font-weight: 800; }
            #hg-print-doc h2 { font-size: 11pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #374151; margin: 0 0 6pt 0; border-bottom: 1pt solid #e5e7eb; padding-bottom: 4pt; }
            #hg-print-doc h3 { font-size: 10pt; font-weight: 700; margin: 0 0 4pt 0; }
            #hg-print-doc p  { margin: 0 0 4pt 0; line-height: 1.5; }

            /* layout helpers */
            .pg-row { display: flex; gap: 16pt; }
            .pg-col { flex: 1; }
            .pg-divider { border: 0; border-top: 1pt solid #e5e7eb; margin: 10pt 0; }
            .pg-badge { display: inline-block; padding: 2pt 7pt; border-radius: 3pt; font-size: 7.5pt; font-weight: 700; letter-spacing: 0.06em; color: #ffffff; }
            .pg-score-block { text-align: center; padding: 12pt; border: 1pt solid #e5e7eb; border-radius: 6pt; }
            .pg-score-num { font-size: 48pt; font-weight: 900; line-height: 1; color: #111827; }
            .pg-score-denom { font-size: 16pt; font-weight: 400; color: #9ca3af; }
            .pg-tier-badge { display: inline-block; padding: 4pt 12pt; border-radius: 4pt; font-size: 9pt; font-weight: 800; letter-spacing: 0.08em; color: #ffffff; margin-top: 8pt; }
            .pg-bar-outer { background: #f3f4f6; border-radius: 3pt; height: 7pt; overflow: hidden; margin: 3pt 0 8pt 0; }
            .pg-bar-inner { height: 100%; border-radius: 3pt; }
            .pg-gap-row { border: 1pt solid #e5e7eb; border-radius: 5pt; padding: 8pt 10pt; margin-bottom: 7pt; page-break-inside: avoid; }
            .pg-gap-header { display: flex; align-items: center; gap: 8pt; margin-bottom: 4pt; }
            .pg-gap-ref { font-size: 7.5pt; color: #6b7280; font-family: monospace; margin-top: 3pt; }
            .pg-hint { background: #f9fafb; border-left: 3pt solid #0d9488; padding: 6pt 8pt; margin-top: 5pt; font-size: 8.5pt; color: #374151; border-radius: 0 3pt 3pt 0; }
            .pg-next-steps { background: #f0fdf4; border: 1pt solid #bbf7d0; border-radius: 5pt; padding: 10pt 12pt; margin-top: 10pt; page-break-inside: avoid; }
            .pg-next-step-item { display: flex; gap: 8pt; align-items: flex-start; margin-bottom: 6pt; }
            .pg-step-num { background: #0d9488; color: #ffffff; border-radius: 50%; width: 14pt; height: 14pt; display: flex; align-items: center; justify-content: center; font-size: 7pt; font-weight: 800; flex-shrink: 0; line-height: 14pt; text-align: center; }
            .pg-cta-box { background: #111827; color: #ffffff; border-radius: 6pt; padding: 12pt 16pt; margin-top: 12pt; page-break-inside: avoid; }
            .pg-cta-url { color: #2dd4bf; font-weight: 700; font-size: 10.5pt; }
            .pg-footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14pt; padding-top: 8pt; border-top: 1pt solid #e5e7eb; font-size: 7.5pt; color: #9ca3af; }
          }
        `,
          }}
        />

        {/* ─── Print-only document (hidden on screen) ─── */}
        <div id="hg-print-doc">
          {/* Letterhead */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "10pt",
              paddingBottom: "10pt",
              borderBottom: "2pt solid #111827",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "20pt",
                  fontWeight: 900,
                  letterSpacing: "-0.02em",
                  color: "#111827",
                }}
              >
                HALOGATE
              </div>
              <div
                style={{
                  fontSize: "8pt",
                  color: "#6b7280",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  marginTop: "2pt",
                }}
              >
                One Key. One Gate. Every Market.
              </div>
            </div>
            <div style={{ textAlign: "right", fontSize: "8pt", color: "#6b7280" }}>
              <div style={{ fontWeight: 700, color: "#111827", fontSize: "9pt" }}>
                MiCA Readiness Scorecard
              </div>
              <div>Ref: {docRef}</div>
              <div>Completed: {completedDate}</div>
              <div>Regulation (EU) 2023/1114</div>
            </div>
          </div>

          {/* Subject line */}
          <div style={{ marginBottom: "12pt" }}>
            <div
              style={{
                fontSize: "7.5pt",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#6b7280",
                marginBottom: "2pt",
              }}
            >
              Prepared for
            </div>
            <h1 style={{ fontSize: "18pt", fontWeight: 900, margin: 0, color: "#111827" }}>
              {companyName}
            </h1>
            <div style={{ marginTop: "3pt", fontSize: "8.5pt", color: "#6b7280" }}>
              Entity type assessed:{" "}
              <strong style={{ color: "#111827" }}>
                {result.entityType === "none"
                  ? "Traditional / FinTech (Exploring MiCA)"
                  : (result.entityType?.toUpperCase() ?? "Not specified")}
              </strong>
              {" · "}Framework: MiCA (Title II–IX), DORA (Reg. EU 2022/2554), TFR (Reg. EU
              2023/1113)
            </div>
          </div>

          <hr className="pg-divider" />

          {/* Score + Category row */}
          <div className="pg-row" style={{ marginBottom: "12pt" }}>
            <div className="pg-col" style={{ maxWidth: "140pt" }}>
              <div className="pg-score-block">
                <div>
                  <span className="pg-score-num">{result.overall}</span>
                  <span className="pg-score-denom">/100</span>
                </div>
                <div>
                  <span className="pg-tier-badge" style={{ backgroundColor: tierBgColor }}>
                    {tier.label.toUpperCase()}
                  </span>
                </div>
                <div
                  style={{ fontSize: "8pt", color: "#6b7280", marginTop: "6pt", lineHeight: "1.4" }}
                >
                  {tier.description}
                </div>
              </div>
            </div>
            <div className="pg-col">
              <h2>Category Scores</h2>
              {result.categories.map((cat) => (
                <div key={cat.category} style={{ marginBottom: "0" }}>
                  <div
                    style={{ display: "flex", justifyContent: "space-between", fontSize: "8.5pt" }}
                  >
                    <span style={{ color: "#374151" }}>{cat.label}</span>
                    <strong style={{ color: categoryBarColor(cat.percentage) }}>
                      {cat.percentage}%
                    </strong>
                  </div>
                  <div className="pg-bar-outer">
                    <div
                      className="pg-bar-inner"
                      style={{
                        width: `${cat.percentage}%`,
                        backgroundColor: categoryBarColor(cat.percentage),
                      }}
                    />
                  </div>
                </div>
              ))}
              <div style={{ fontSize: "7.5pt", color: "#9ca3af", marginTop: "4pt" }}>
                Scores are weighted by entity type.{" "}
                {result.entityType === "art" || result.entityType === "emt"
                  ? "ART/EMT weighting: Prudential ×25%, Whitepaper ×20%, Governance ×25%."
                  : result.entityType === "casp"
                    ? "CASP weighting: ICT/DORA ×25%, AML ×20%, Governance ×25%."
                    : result.entityType === "none"
                      ? "Exploratory weighting: Governance ×30%, ICT ×25%, AML ×20%, Prudential ×15%, Whitepaper ×10%."
                      : "Standard weighting applied."}
              </div>
            </div>
          </div>

          <hr className="pg-divider" />

          {/* Gap Analysis */}
          <h2>Identified Gaps &amp; Remediation Guidance</h2>
          {result.gaps.length === 0 ? (
            <div style={{ color: "#16a34a", fontWeight: 600, padding: "8pt 0" }}>
              No material gaps identified. Your organisation demonstrates strong MiCA readiness
              across all assessed areas.
            </div>
          ) : (
            result.gaps.map((gap, idx) => {
              const sc = severityColors[gap.severity];
              return (
                <div className="pg-gap-row" key={idx}>
                  <div className="pg-gap-header">
                    <span className="pg-badge" style={{ backgroundColor: sc.bg }}>
                      {sc.label}
                    </span>
                    <strong style={{ fontSize: "9.5pt" }}>{CATEGORY_LABELS[gap.category]}</strong>
                  </div>
                  <p style={{ fontSize: "9pt", color: "#1f2937", marginBottom: "3pt" }}>
                    {gap.description}
                  </p>
                  <div className="pg-gap-ref">MiCA Reference: {gap.micaReference}</div>
                  <div className="pg-hint">
                    <strong>Typical remediation path: </strong>
                    {remediationHints[gap.category]}
                  </div>
                </div>
              );
            })
          )}

          <hr className="pg-divider" />

          {/* Recommended Next Steps */}
          <div className="pg-next-steps">
            <h3 style={{ color: "#064e3b", marginBottom: "8pt" }}>Recommended Next Steps</h3>
            {[
              {
                n: "1",
                text: "Prioritise Critical and High gaps — these will block NCA authorisation. Begin with documentation and gap remediation for the highest-severity items above.",
              },
              {
                n: "2",
                text: "Engage legal counsel experienced in Regulation (EU) 2023/1114 to review your organisational structure and identify the appropriate NCA for initial authorisation.",
              },
              {
                n: "3",
                text: `Complete a full internal audit across all five MiCA obligation areas. This scorecard is indicative — a complete audit will surface additional gaps.`,
              },
              {
                n: "4",
                text: "Import this assessment into Halogate (app.halogate.io). Your results pre-configure your MiCA Mission Control — all gaps become tracked work items with automated policy generators, control evidence templates, and progress reporting for your board.",
              },
            ].map(({ n, text }) => (
              <div className="pg-next-step-item" key={n}>
                <div className="pg-step-num">{n}</div>
                <p style={{ fontSize: "8.5pt", color: "#1f2937", margin: 0 }}>{text}</p>
              </div>
            ))}
          </div>

          {/* Halogate CTA box */}
          <div className="pg-cta-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: "11pt", marginBottom: "4pt" }}>
                  Close your MiCA gaps with Halogate
                </div>
                <div
                  style={{
                    fontSize: "8.5pt",
                    color: "#d1fae5",
                    lineHeight: "1.5",
                    maxWidth: "320pt",
                  }}
                >
                  Halogate automates the full MiCA authorisation lifecycle — white paper drafting,
                  ICT risk frameworks, governance documentation, capital tracking, and NCA passport
                  management across all 27 EU member states. No payment required to get started.
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0, paddingLeft: "16pt" }}>
                <div style={{ fontSize: "8pt", color: "#9ca3af", marginBottom: "2pt" }}>
                  Get started free
                </div>
                <div className="pg-cta-url">app.halogate.io</div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pg-footer">
            <div>
              <strong>HALOGATE</strong> · halogate.io · MiCA Readiness Engine
            </div>
            <div style={{ textAlign: "center" }}>
              This scorecard is indicative only. It does not constitute legal advice. Engage
              qualified legal and compliance counsel before making NCA submissions.
            </div>
            <div style={{ textAlign: "right" }}>
              {docRef} · {completedDate}
            </div>
          </div>
        </div>
        {/* ─── End print document ─── */}

        {/* ─── On-screen results (unchanged) ─── */}
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 dark:border-white/10 pb-8">
            <div>
              <h2 className="text-xl font-bold text-teal-600 dark:text-teal-400 mb-1">
                {companyName}
              </h2>
              <h1 className="text-2xl font-bold tracking-tight">
                MiCA Readiness Assessment Results
              </h1>
              <p className="text-gray-500 mt-2">Completed on {completedDate}</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-400 uppercase tracking-wider">
              <Shield className="h-4 w-4" />
              Halogate Compliance Engine
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Score Card */}
            <Card className="lg:col-span-1 border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] overflow-hidden">
              <CardContent className="pt-10 pb-10 flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-48 h-48 rounded-full border-[12px] border-gray-100 dark:border-white/5 flex items-center justify-center">
                    <div className="text-center">
                      <span className="text-6xl font-black tracking-tighter">{result.overall}</span>
                      <span className="text-xl font-medium text-gray-400 ml-1">/100</span>
                    </div>
                    <svg className="absolute top-0 left-0 w-full h-full -rotate-90 pointer-events-none">
                      <circle
                        cx="96"
                        cy="96"
                        r="84"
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
                <Badge
                  className={cn(
                    "mb-3 px-4 py-1 text-sm font-bold uppercase tracking-wider",
                    tier.color.replace("text", "bg").replace("400", "500"),
                    "text-white",
                  )}
                >
                  {tier.label}
                </Badge>
                <p className="text-sm text-gray-600 dark:text-gray-400 max-w-[240px]">
                  {tier.description}
                </p>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-xl font-bold">Category Breakdown</h3>
              <div className="space-y-5">
                {result.categories.map((cat) => (
                  <div key={cat.category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {cat.label}
                      </span>
                      <span className="font-bold">{cat.percentage}%</span>
                    </div>
                    <Progress value={cat.percentage} className="h-2.5" />
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 mt-6">
                <p className="text-sm text-blue-600 dark:text-blue-400 flex items-start gap-3">
                  <Shield className="h-5 w-5 mt-0.5 shrink-0" />
                  <span>
                    <strong>Note:</strong> Scoring is weighted by entity type (
                    {result.entityType === "none"
                      ? "Traditional / FinTech"
                      : result.entityType?.toUpperCase()}
                    ). Category weights reflect your specific MiCA obligations.
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Gaps Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold">Identified Gaps &amp; Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.gaps.map((gap, idx) => {
                const severityConfig = {
                  critical: { badge: "bg-red-500", text: "Critical", icon: XCircle },
                  high: { badge: "bg-amber-500", text: "High", icon: AlertTriangle },
                  medium: { badge: "bg-blue-500", text: "Medium", icon: Shield },
                };
                const config = severityConfig[gap.severity];
                const Icon = config.icon;
                return (
                  <Card
                    key={idx}
                    className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
                  >
                    <CardContent className="pt-5 flex gap-4">
                      <div className={cn("p-2 rounded-lg h-fit", config.badge + "/10")}>
                        <Icon className={cn("h-5 w-5", config.badge.replace("bg-", "text-"))} />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            className={cn(
                              config.badge,
                              "text-white text-[10px] uppercase font-bold",
                            )}
                          >
                            {config.text}
                          </Badge>
                          <span className="text-xs text-gray-400 font-medium">
                            {CATEGORY_LABELS[gap.category]}
                          </span>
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
        <div className="bg-gradient-to-br from-teal-900/20 to-blue-900/20 rounded-2xl border border-teal-500/20 p-8 text-center">
          <h3 className="text-2xl font-bold mb-3">
            {result.tier === "mica-ready"
              ? "You're ready — let's lock it in with audit evidence."
              : result.tier === "on-track"
                ? `You're ${result.overall}% there — close the remaining gaps before NCA review.`
                : `${result.overall}% MiCA-ready — address ${result.gaps?.length ?? "these"} gaps before you apply.`}
          </h3>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            Your score is saved. Create a free account to import it into your MiCA Mission Control —
            your gaps will be pre-loaded as a remediation plan so you can start closing them
            immediately.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-teal-600 hover:bg-teal-500 h-14 px-8 text-lg" asChild>
              <Link
                href={`/login?mica_score=${result.overall}&mica_tier=${result.tier}&next=/compliance-autopilot`}
                data-testid="button-start-fixing"
              >
                {result.tier === "mica-ready" ? "Go to my dashboard" : "Start closing my gaps"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-14 px-8 text-lg border-white/10 bg-white/5"
              onClick={() => {
                const topGaps = result.gaps
                  .slice(0, 3)
                  .map((g) => `• ${g.description} (${g.micaReference})`)
                  .join("\n");
                const tierLabel = TIER_CONFIG[result.tier]?.label ?? result.tier;
                const text = `MiCA Readiness Assessment — ${companyName || "My Company"}\nScore: ${result.overall}% (${tierLabel})\n\nTop gaps to fix:\n${topGaps || "None identified"}\n\nAssessed via Halogate: https://halogate.io/mica-assessment`;
                navigator.clipboard.writeText(text).then(() => {
                  setScoreCopied(true);
                  setTimeout(() => setScoreCopied(false), 2500);
                });
              }}
              data-testid="button-copy-score"
            >
              {scoreCopied ? (
                <Check className="mr-2 h-5 w-5 text-teal-400" />
              ) : (
                <Copy className="mr-2 h-5 w-5" />
              )}
              {scoreCopied ? "Copied!" : "Copy score summary"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-14 px-8 text-lg border-white/10 bg-white/5"
              onClick={() => window.print()}
              data-testid="button-download-scorecard"
            >
              <Download className="mr-2 h-5 w-5" />
              Download PDF
            </Button>
          </div>
          <p className="mt-6 text-sm text-gray-500">
            No payment required. Your {result.overall}% score will pre-configure your MiCA
            remediation plan.
          </p>
        </div>

        <div className="text-center pb-12">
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
