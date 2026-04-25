import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  HelpCircle,
  Brain,
  FileSearch,
  ShieldCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface XAITrace {
  id: string;
  action: string;
  agent: string;
  category: "classification" | "mapping" | "policy-draft" | "risk-score" | "evidence-match";
  confidence: number;
  sourceMaterials: { label: string; citation: string }[];
  validationMethod: string;
  reasoningSteps: string[];
  alternativesConsidered: { option: string; whyRejected: string }[];
  timestamp: string;
}

const XAI_TRACES: XAITrace[] = [
  {
    id: "xai-001",
    action: "Classified 'transaction_hash' as Pseudonymous Identifier",
    agent: "Data Discovery Agent",
    category: "classification",
    confidence: 96.2,
    sourceMaterials: [
      {
        label: "GDPR Recital 26",
        citation:
          "Data rendered pseudonymous by additional information kept separately is still personal data",
      },
      {
        label: "EDPB Guidelines 04/2019",
        citation:
          "Blockchain transaction identifiers may constitute pseudonymous data when linkable to a natural person",
      },
      {
        label: "MiCA Art. 76(3)",
        citation:
          "CASPs must maintain records of personal data associated with crypto-asset transfers",
      },
    ],
    validationMethod:
      "Cross-referenced with ISO 27701 §7.2.8 (identification of PII), EDPB blockchain guidance, and MiCA transfer-of-funds regulation",
    reasoningSteps: [
      "Field name contains 'hash' → flagged for digital asset analysis",
      "Checked column data pattern: 64-char hex strings consistent with SHA-256 hashes",
      "Queried related tables: `transaction_hash` links to `customer_id` via `transactions` table",
      "Linkability confirmed → pseudonymous per GDPR Recital 26 definition",
      "Cross-checked MiCA: transaction records require PII association for travel rule compliance",
    ],
    alternativesConsidered: [
      {
        option: "Anonymous data (not personal data)",
        whyRejected: "Linkable to customer_id via foreign key — fails anonymization test",
      },
      {
        option: "Direct identifier",
        whyRejected:
          "Hash alone cannot identify individual without additional lookup — pseudonymous, not direct",
      },
    ],
    timestamp: "2026-03-30T14:22:00Z",
  },
  {
    id: "xai-002",
    action: "Mapped DORA Art.11 (ICT Risk) → ISO 27001 A.8.7 (Malware Protection)",
    agent: "Auto-Mapping Agent",
    category: "mapping",
    confidence: 91.7,
    sourceMaterials: [
      {
        label: "DORA Art. 11(1)",
        citation:
          "Financial entities shall implement ICT security tools that ensure resilience of networks and information systems, including malicious software",
      },
      {
        label: "ISO 27001 Annex A.8.7",
        citation:
          "Protection against malware shall be implemented and supported by appropriate user awareness",
      },
      {
        label: "ENISA DORA Mapping",
        citation:
          "ENISA technical standard RTS-2025-03 maps DORA ICT risk to ISO 27001 cryptographic and malware controls",
      },
    ],
    validationMethod:
      "Semantic similarity score 0.917 via embedding comparison + ENISA official mapping table cross-reference",
    reasoningSteps: [
      "Extracted key concepts from DORA Art.11: ICT risk, network resilience, malicious software",
      "Computed semantic embeddings against all ISO 27001 Annex A controls",
      "Top 3 matches: A.8.7 (0.917), A.8.24 (0.843), A.5.23 (0.791)",
      "Verified against ENISA official DORA-to-ISO mapping table",
      "A.8.7 confirmed as primary control for DORA Art.11 malware requirements",
    ],
    alternativesConsidered: [
      {
        option: "ISO 27001 A.8.24 (Cryptography)",
        whyRejected:
          "Cryptographic controls are related but address different aspect — encryption vs malware prevention",
      },
      {
        option: "ISO 27001 A.5.23 (Cloud services)",
        whyRejected:
          "Cloud security is upstream concern — DORA Art.11 specifically references malicious software",
      },
    ],
    timestamp: "2026-03-30T12:10:00Z",
  },
  {
    id: "xai-003",
    action: "Generated Data Retention Policy §4.2 — Crypto-Asset Transaction Records",
    agent: "Policy Synthesis Agent",
    category: "policy-draft",
    confidence: 89.4,
    sourceMaterials: [
      {
        label: "MiCA Art. 68(4)",
        citation:
          "CASPs shall keep records of crypto-asset services and orders for a period of at least five years",
      },
      {
        label: "GDPR Art. 5(1)(e)",
        citation:
          "Personal data kept in identifiable form for no longer than necessary for the purposes for which processed",
      },
      {
        label: "Kenya DPA S.39",
        citation:
          "Personal data shall not be retained beyond the period necessary for achieving the purpose",
      },
      {
        label: "AMLA §31",
        citation:
          "Records relating to transfers of funds shall be retained for five years after the business relationship ended",
      },
    ],
    validationMethod:
      "Compared retention periods across 4 applicable frameworks, applied longest-period rule per jurisdiction overlap analysis",
    reasoningSteps: [
      "Identified data category: digital asset transaction records with PII linkage",
      "Extracted retention requirements: MiCA 5 years, AMLA 5 years, GDPR 'necessary period', Kenya DPA 'necessary period'",
      "Applied jurisdictional conflict resolution: EU MiCA/AMLA sets 5-year floor",
      "GDPR/Kenya DPA 'purpose limitation' satisfied because regulatory obligation is a valid purpose",
      "Drafted clause: 5-year retention from end of business relationship, with annual review trigger",
    ],
    alternativesConsidered: [
      {
        option: "3-year retention (GDPR minimum)",
        whyRejected:
          "MiCA and AMLA require 5 years — shorter period would violate financial regulations",
      },
      {
        option: "7-year retention (conservative)",
        whyRejected:
          "No regulatory basis for 7 years — unnecessary data retention violates GDPR Art.5(1)(e)",
      },
    ],
    timestamp: "2026-03-30T10:30:00Z",
  },
  {
    id: "xai-004",
    action: "Risk Score: 78/100 — South African POPIA transfer adequacy gap",
    agent: "Predictive Risk Agent",
    category: "risk-score",
    confidence: 84.6,
    sourceMaterials: [
      {
        label: "POPIA S.72",
        citation:
          "Personal information may only be transferred to a foreign country if the third party is subject to binding rules or agreements providing adequate protection",
      },
      {
        label: "SA Information Regulator Notice 2025",
        citation: "Cross-border transfer enforcement priority announced for Q2 2026",
      },
      {
        label: "GDPR Art. 45 Adequacy",
        citation:
          "South Africa not yet on EU adequacy list — requires appropriate safeguards per Art.46",
      },
    ],
    validationMethod:
      "Regulatory signal analysis (3 enforcement actions in last 90 days) + gap scoring against current control coverage",
    reasoningSteps: [
      "Detected org processes SA customer data via PayStack integration",
      "Checked POPIA S.72 cross-border requirements: binding corporate rules or adequate safeguards needed",
      "SA Information Regulator ramping enforcement — 3 notices in Q1 2026",
      "Current gap: no documented cross-border transfer impact assessment for SA→EU data flows",
      "Risk score: 78/100 (high probability of enforcement action if gap remains)",
    ],
    alternativesConsidered: [
      {
        option: "Low risk (score < 50)",
        whyRejected: "Active enforcement signals contradict low-risk assessment",
      },
      {
        option: "Critical risk (score > 90)",
        whyRejected:
          "Org has partial safeguards in place (DPA with PayStack exists) — not fully exposed",
      },
    ],
    timestamp: "2026-03-30T09:15:00Z",
  },
];

const categoryColors: Record<string, string> = {
  classification: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  mapping: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
  "policy-draft": "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  "risk-score": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  "evidence-match": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
};

export function ExplainableAICard() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <Card data-testid="card-explainable-ai">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Explainable AI Reasoning</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Full reasoning paths, source citations, and confidence scores for every AI action
              </p>
            </div>
          </div>
          <Badge variant="outline" className="bg-violet-50 dark:bg-violet-900/20">
            <Sparkles className="h-3 w-3 mr-1" /> XAI Metadata
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {XAI_TRACES.map((trace) => {
          const isExpanded = expandedId === trace.id;
          return (
            <div
              key={trace.id}
              className="border rounded-lg overflow-hidden"
              data-testid={`xai-trace-${trace.id}`}
            >
              <button
                className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors text-left"
                onClick={() => setExpandedId(isExpanded ? null : trace.id)}
                data-testid={`button-why-${trace.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center flex-shrink-0">
                    <HelpCircle className="h-4 w-4 text-violet-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{trace.action}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${categoryColors[trace.category]}`}
                      >
                        {trace.category}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">{trace.agent}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="text-right mr-2">
                    <p className="text-xs font-medium">{trace.confidence}%</p>
                    <p className="text-[10px] text-muted-foreground">confidence</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs gap-1 text-violet-600 hover:text-violet-700 hover:bg-violet-50 dark:hover:bg-violet-900/20"
                    data-testid={`badge-why-${trace.id}`}
                  >
                    <HelpCircle className="h-3 w-3" /> Why?
                  </Button>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div
                  className="border-t bg-muted/30 p-4 space-y-4"
                  data-testid={`xai-detail-${trace.id}`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <FileSearch className="h-3.5 w-3.5 text-blue-600" />
                      <span className="text-xs font-semibold">Source Materials</span>
                    </div>
                    <div className="space-y-2">
                      {trace.sourceMaterials.map((source, i) => (
                        <div
                          key={i}
                          className="p-2 rounded bg-blue-50/60 dark:bg-blue-900/10 border border-blue-200/40 dark:border-blue-800/20"
                        >
                          <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
                            {source.label}
                          </p>
                          <p className="text-[11px] text-blue-600 dark:text-blue-400 italic mt-0.5">
                            "{source.citation}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-xs font-semibold">Validation Method</span>
                    </div>
                    <p className="text-xs text-muted-foreground p-2 rounded bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200/40 dark:border-emerald-800/20">
                      {trace.validationMethod}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Brain className="h-3.5 w-3.5 text-violet-600" />
                      <span className="text-xs font-semibold">Reasoning Steps</span>
                    </div>
                    <ol className="space-y-1.5">
                      {trace.reasoningSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs">
                          <span className="h-4 w-4 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">
                            {i + 1}
                          </span>
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                      <span className="text-xs font-semibold">Alternatives Considered</span>
                    </div>
                    <div className="space-y-1.5">
                      {trace.alternativesConsidered.map((alt, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 text-xs p-2 rounded bg-amber-50/50 dark:bg-amber-900/10 border border-amber-200/30 dark:border-amber-800/20"
                        >
                          <span className="font-medium text-amber-800 dark:text-amber-300 flex-shrink-0">
                            {alt.option}:
                          </span>
                          <span className="text-amber-600 dark:text-amber-400">
                            {alt.whyRejected}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Progress value={trace.confidence} className="h-1.5 w-16" />
                      <span>{trace.confidence}% match confidence</span>
                    </div>
                    <span>{new Date(trace.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
