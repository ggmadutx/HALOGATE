export type EntityType = "casp" | "art" | "emt" | "multiple" | "none" | null;

export interface AssessmentQuestion {
  id: number;
  question: string;
  category: AssessmentCategory;
  type: "single" | "multi";
  options: { label: string; value: string; score: number }[];
  hint?: string;
}

export type AssessmentCategory = "governance" | "whitepaper" | "ict" | "aml" | "prudential";

export interface AssessmentAnswers {
  companyName: string;
  entityType: EntityType;
  answers: Record<number, string | string[]>;
}

export interface CategoryScore {
  category: AssessmentCategory;
  label: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface AssessmentGap {
  questionId: number;
  category: AssessmentCategory;
  severity: "critical" | "high" | "medium";
  description: string;
  micaReference: string;
}

export type ReadinessTier = "mica-ready" | "on-track" | "gaps-identified" | "action-required";

export interface AssessmentResult {
  overall: number;
  tier: ReadinessTier;
  categories: CategoryScore[];
  gaps: AssessmentGap[];
  entityType: EntityType;
  companyName: string;
  completedAt: string;
}

export const CATEGORY_LABELS: Record<AssessmentCategory, string> = {
  governance: "Governance & Organisational Setup",
  whitepaper: "White Paper Obligations",
  ict: "ICT & DORA Resilience",
  aml: "AML/CFT & Travel Rule",
  prudential: "Prudential Requirements",
};

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 1,
    question: "What best describes your entity under MiCA?",
    category: "governance",
    type: "single",
    hint: "This determines which MiCA obligations apply to your organisation.",
    options: [
      { label: "Crypto-Asset Service Provider (CASP)", value: "casp", score: 0 },
      { label: "Asset-Referenced Token (ART) Issuer", value: "art", score: 0 },
      { label: "E-Money Token (EMT) Issuer", value: "emt", score: 0 },
      { label: "Multiple — we issue tokens and provide services", value: "multiple", score: 0 },
      {
        label: "Traditional institution / FinTech exploring MiCA applicability",
        value: "none",
        score: 0,
      },
    ],
  },
  {
    id: 2,
    question: "Which EU member states do you operate in or intend to operate in?",
    category: "governance",
    type: "multi",
    hint: "Each jurisdiction requires NCA notification or authorisation. Cross-border passporting involves additional steps.",
    options: [
      { label: "Single member state", value: "single", score: 1.0 },
      { label: "2–5 member states", value: "few", score: 0.7 },
      { label: "6+ member states", value: "many", score: 0.4 },
      { label: "Not yet determined", value: "undetermined", score: 0.2 },
    ],
  },
  {
    id: 3,
    question: "Have you prepared and published a MiCA-compliant crypto-asset white paper?",
    category: "whitepaper",
    type: "single",
    hint: "Required under MiCA Title II. Must be notified to the NCA before public offer.",
    options: [
      { label: "Yes — published and NCA-notified", value: "complete", score: 1.0 },
      { label: "Drafted but not yet NCA-notified", value: "drafted", score: 0.6 },
      { label: "In progress", value: "in_progress", score: 0.3 },
      { label: "Not started", value: "not_started", score: 0.0 },
    ],
  },
  {
    id: 4,
    question:
      "Do you have a documented ICT risk management framework aligned to DORA (Regulation EU 2022/2554)?",
    category: "ict",
    type: "single",
    hint: "DORA applies to CASPs and financial entities. Framework must cover ICT risk identification, protection, detection, response and recovery.",
    options: [
      { label: "Yes — fully documented and tested", value: "complete", score: 1.0 },
      { label: "Partially — framework exists but gaps remain", value: "partial", score: 0.5 },
      { label: "No", value: "no", score: 0.0 },
    ],
  },
  {
    id: 5,
    question:
      "Can your organisation detect, classify, and notify the competent authority of a major ICT incident within 24 hours?",
    category: "ict",
    type: "single",
    hint: "Required under DORA Article 19. Initial report within 4 hours of classification, full report within 72 hours.",
    options: [
      { label: "Yes — processes documented and tested", value: "yes", score: 1.0 },
      { label: "Partially — processes exist but not tested", value: "partial", score: 0.4 },
      { label: "No", value: "no", score: 0.0 },
    ],
  },
  {
    id: 6,
    question:
      "Do you have Travel Rule (Regulation EU 2023/1113) compliance processes for crypto-asset transfers?",
    category: "aml",
    type: "single",
    hint: "TFR requires originator and beneficiary information to accompany transfers. Applies to all CASPs.",
    options: [
      { label: "Yes — fully implemented and operational", value: "yes", score: 1.0 },
      { label: "In progress — solution selected, implementing", value: "in_progress", score: 0.5 },
      { label: "Planned but not yet started", value: "planned", score: 0.2 },
      { label: "No", value: "no", score: 0.0 },
    ],
  },
  {
    id: 7,
    question:
      "Have you assessed your capital adequacy and professional indemnity insurance requirements under MiCA?",
    category: "prudential",
    type: "single",
    hint: "MiCA Article 67 sets minimum capital requirements for CASPs. ART/EMT issuers face additional own funds requirements.",
    options: [
      { label: "Yes — assessed, documented and maintained", value: "yes", score: 1.0 },
      { label: "Partially assessed", value: "partial", score: 0.5 },
      { label: "No", value: "no", score: 0.0 },
    ],
  },
  {
    id: 8,
    question:
      "Do you have a documented governance framework covering management body requirements, conflicts of interest, and remuneration policy?",
    category: "governance",
    type: "single",
    hint: "Required under MiCA Articles 68–76. Management body members must meet fit and proper requirements.",
    options: [
      { label: "Yes — fully documented and in place", value: "yes", score: 1.0 },
      { label: "Partially — some elements in place", value: "partial", score: 0.5 },
      { label: "No", value: "no", score: 0.0 },
    ],
  },
];

function getCategoryWeights(entityType: EntityType): Record<AssessmentCategory, number> {
  if (entityType === "art" || entityType === "emt") {
    return { governance: 0.25, whitepaper: 0.2, ict: 0.2, aml: 0.1, prudential: 0.25 };
  }
  if (entityType === "casp") {
    return { governance: 0.25, whitepaper: 0.15, ict: 0.25, aml: 0.2, prudential: 0.15 };
  }
  if (entityType === "none") {
    return { governance: 0.3, whitepaper: 0.1, ict: 0.25, aml: 0.2, prudential: 0.15 };
  }
  return { governance: 0.25, whitepaper: 0.2, ict: 0.25, aml: 0.15, prudential: 0.15 };
}

function getAnswerScore(
  question: AssessmentQuestion,
  answer: string | string[] | undefined,
): number {
  if (!answer) return 0;
  if (question.type === "multi" && Array.isArray(answer)) {
    const scores = answer.map((v) => question.options.find((o) => o.value === v)?.score ?? 0);
    return scores.length > 0 ? Math.max(...scores) : 0;
  }
  return question.options.find((o) => o.value === answer)?.score ?? 0;
}

function buildGaps(
  answers: Record<number, string | string[]>,
  entityType: EntityType,
): AssessmentGap[] {
  const gaps: AssessmentGap[] = [];

  const q3Score = getAnswerScore(ASSESSMENT_QUESTIONS[2], answers[3]);
  if (q3Score < 1.0) {
    gaps.push({
      questionId: 3,
      category: "whitepaper",
      severity: q3Score === 0 ? "critical" : "high",
      description:
        q3Score === 0
          ? "No MiCA white paper has been prepared. Required before any public offer of crypto-assets."
          : "White paper drafted but not yet notified to the NCA. Notification is required before public offer.",
      micaReference: "MiCA Title II, Art. 6–21",
    });
  }

  const q4Score = getAnswerScore(ASSESSMENT_QUESTIONS[3], answers[4]);
  if (q4Score < 1.0) {
    gaps.push({
      questionId: 4,
      category: "ict",
      severity: q4Score === 0 ? "critical" : "high",
      description:
        q4Score === 0
          ? "No ICT risk management framework in place. DORA mandates a comprehensive, documented framework."
          : "ICT risk framework exists but has identified gaps. Must be complete before authorisation.",
      micaReference: "DORA Art. 6–16 (Reg. EU 2022/2554)",
    });
  }

  const q5Score = getAnswerScore(ASSESSMENT_QUESTIONS[4], answers[5]);
  if (q5Score < 1.0) {
    gaps.push({
      questionId: 5,
      category: "ict",
      severity: q5Score === 0 ? "critical" : "high",
      description:
        q5Score === 0
          ? "No 24-hour NCA incident notification process. DORA requires initial notification within 4 hours of classification."
          : "Incident notification process exists but is untested. Must be tested and evidenced.",
      micaReference: "DORA Art. 19–23",
    });
  }

  const q6Score = getAnswerScore(ASSESSMENT_QUESTIONS[5], answers[6]);
  if (q6Score < 1.0 && entityType !== "art" && entityType !== "emt") {
    gaps.push({
      questionId: 6,
      category: "aml",
      severity: q6Score === 0 ? "critical" : "medium",
      description:
        q6Score === 0
          ? "No Travel Rule compliance process. Required for all crypto-asset transfers by CASPs."
          : "Travel Rule implementation in progress. Must be operational before authorisation.",
      micaReference: "Transfer of Funds Regulation Art. 14–16 (Reg. EU 2023/1113)",
    });
  }

  const q7Score = getAnswerScore(ASSESSMENT_QUESTIONS[6], answers[7]);
  if (q7Score < 1.0) {
    gaps.push({
      questionId: 7,
      category: "prudential",
      severity: q7Score === 0 ? "high" : "medium",
      description:
        q7Score === 0
          ? "Capital adequacy and PI insurance requirements not assessed. MiCA sets mandatory minimums."
          : "Partial assessment completed. Full assessment with documented ongoing maintenance required.",
      micaReference: "MiCA Art. 67, Art. 83",
    });
  }

  const q8Score = getAnswerScore(ASSESSMENT_QUESTIONS[7], answers[8]);
  if (q8Score < 1.0) {
    gaps.push({
      questionId: 8,
      category: "governance",
      severity: q8Score === 0 ? "high" : "medium",
      description:
        q8Score === 0
          ? "No governance framework in place. Management body requirements, conflicts of interest policy, and remuneration policy are mandatory."
          : "Governance framework partially in place. All elements must be documented before NCA application.",
      micaReference: "MiCA Art. 68–76",
    });
  }

  gaps.sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2 };
    return order[a.severity] - order[b.severity];
  });

  return gaps.slice(0, 5);
}

export function scoreAssessment(answers: AssessmentAnswers): AssessmentResult {
  const entityType = answers.entityType;
  const weights = getCategoryWeights(entityType);

  const questionsByCategory: Record<AssessmentCategory, AssessmentQuestion[]> = {
    governance: [],
    whitepaper: [],
    ict: [],
    aml: [],
    prudential: [],
  };

  for (const q of ASSESSMENT_QUESTIONS) {
    if (q.id === 1) continue;
    questionsByCategory[q.category].push(q);
  }

  const categoryScores: CategoryScore[] = (
    Object.keys(questionsByCategory) as AssessmentCategory[]
  ).map((cat) => {
    const qs = questionsByCategory[cat];
    const total = qs.reduce((sum, q) => sum + getAnswerScore(q, answers.answers[q.id]), 0);
    const max = qs.length;
    const percentage = max > 0 ? Math.round((total / max) * 100) : 0;
    return {
      category: cat,
      label: CATEGORY_LABELS[cat],
      score: total,
      maxScore: max,
      percentage,
    };
  });

  const overall = Math.round(
    categoryScores.reduce((sum, cs) => sum + cs.percentage * weights[cs.category], 0),
  );

  let tier: ReadinessTier;
  if (overall >= 80) tier = "mica-ready";
  else if (overall >= 55) tier = "on-track";
  else if (overall >= 30) tier = "gaps-identified";
  else tier = "action-required";

  const gaps = buildGaps(answers.answers, entityType);

  return {
    overall,
    tier,
    categories: categoryScores,
    gaps,
    entityType,
    companyName: answers.companyName,
    completedAt: new Date().toISOString(),
  };
}

export const TIER_CONFIG: Record<
  ReadinessTier,
  { label: string; color: string; description: string }
> = {
  "mica-ready": {
    label: "MiCA Ready",
    color: "text-green-400",
    description:
      "Your organisation demonstrates strong MiCA readiness. Focus on maintaining and evidencing your controls.",
  },
  "on-track": {
    label: "On Track",
    color: "text-blue-400",
    description:
      "Good foundations in place. Address the identified gaps to achieve full authorisation readiness.",
  },
  "gaps-identified": {
    label: "Gaps Identified",
    color: "text-amber-400",
    description:
      "Significant gaps exist that require structured remediation before NCA application.",
  },
  "action-required": {
    label: "Action Required",
    color: "text-red-400",
    description:
      "Critical compliance gaps identified. Immediate action required across multiple MiCA obligation areas.",
  },
};

export function saveAssessmentToStorage(
  result: AssessmentResult,
  answers: AssessmentAnswers,
): void {
  try {
    localStorage.setItem(
      "halogate_mica_assessment",
      JSON.stringify({ result, answers, savedAt: new Date().toISOString() }),
    );
  } catch {}
}

export function loadAssessmentFromStorage(): {
  result: AssessmentResult;
  answers: AssessmentAnswers;
} | null {
  try {
    const raw = localStorage.getItem("halogate_mica_assessment");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
