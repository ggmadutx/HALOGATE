import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Globe,
  Scale,
  Gavel,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Activity,
  Users,
  Database,
  Layers,
  ArrowRight,
  Target,
  Network,
  TrendingUp,
  Clock,
  Search,
  Key,
  Hash,
  Binary,
  GitBranch,
  Landmark,
  Building2,
  Briefcase,
  FileWarning,
  Brain,
  Fingerprint,
  Terminal,
  EyeOff,
  History,
} from "lucide-react";

export default function InsightUnauditableAgent() {
  useEffect(() => {
    const title = "EU AI Act Article 12: Auditability Requirements for Probabilistic Systems";
    const description =
      "A technical analysis of record-keeping mandates, reasoning traces, and the failure of traditional logging in agentic AI governance.";
    const url = "https://halogate.io/insights/unauditable-agent";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    setMetaTag("og:title", title);
    setMetaTag("og:description", description);
    setMetaTag("og:type", "article");
    setMetaTag("og:url", url);
    setMetaTag("og:image", image);
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", title, false);
    setMetaTag("twitter:description", description, false);
    setMetaTag("twitter:image", image, false);
    setMetaTag("description", description, false);

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const tableOfContents = [
    {
      number: "1.0",
      title: "The Forensic Blackout: Why Traditional Logs Fail AI",
      id: "forensic-blackout",
    },
    {
      number: "2.0",
      title: "EU AI Act Article 12: The Record-Keeping Mandate",
      id: "article-12-analysis",
    },
    {
      number: "3.0",
      title: "Deterministic Logs for Probabilistic Minds",
      id: "determinism-fallacy",
    },
    {
      number: "4.0",
      title: "Capturing the 'Reasoning Trace' for Regulatory Audit",
      id: "reasoning-trace",
    },
    { number: "5.0", title: "GDPR Article 22 and the Right to Explanation", id: "gdpr-article-22" },
    {
      number: "6.0",
      title: "The Liability of the 'Black Box' in C-Suite Governance",
      id: "black-box-liability",
    },
    {
      number: "7.0",
      title: "NIST AI RMF: Traceability throughout the Lifecycle",
      id: "nist-traceability",
    },
    {
      number: "8.0",
      title: "Immutable Decision Paths: The Halogate Framework",
      id: "immutable-paths",
    },
    {
      number: "9.0",
      title: "Implementation: From Event Logging to Decision Provenance",
      id: "implementation",
    },
    { number: "10.0", title: "Conclusion: Governing the Autonomous Enterprise", id: "conclusion" },
  ];

  const citations = [
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 12: Record-keeping",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description:
        "Mandates that high-risk AI systems automatically record events ('logs') to ensure traceability and monitoring.",
    },
    {
      title: "NIST AI Risk Management Framework (AI RMF 1.0)",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description:
        "Guidelines for managing risks to individuals, organizations, and society associated with AI.",
    },
    {
      title: "GDPR Article 22: Automated individual decision-making",
      url: "https://gdpr-info.eu/art-22-gdpr/",
      description:
        "Provisions regarding the right of the data subject not to be subject to a decision based solely on automated processing.",
    },
    {
      title: "FTC Report on Big Data: A Tool for Inclusion or Exclusion?",
      url: "https://www.ftc.gov/reports/big-data-tool-inclusion-or-exclusion-understanding-issues",
      description:
        "Analysis of how automated systems can lead to discriminatory outcomes and the need for transparency.",
    },
    {
      title: "The SolarWinds Cyberattack and the CISO's Liability",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description:
        "SEC charges SolarWinds and CISO with fraud and internal control failures, highlighting personal liability.",
    },
    {
      title: "Okta NHI Breach: Lessons for Identity Governance",
      url: "https://www.okta.com/blog/2023/11/tracking-the-recent-security-incident/",
      description:
        "Details on a breach involving non-human identities and the challenges of auditing service-to-service interactions.",
    },
  ];

  const sections = [
    {
      id: "forensic-blackout",
      number: "1.0",
      title: "The Forensic Blackout: Why Traditional Logs Fail AI",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the traditional software world, auditing is a deterministic exercise. We capture
            events—timestamps, actors, and outcomes—and cross-reference them with the underlying
            code. In the agentic AI world, this approach creates a "forensic blackout." A
            traditional log may show that an agent canceled a contract, but it cannot show{" "}
            <em>why</em>. The reasoning path, the probabilistic weights, and the retrieved context
            (RAG) that led to the decision are typically discarded at inference.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This lack of auditability is the primary barrier to AI adoption in regulated industries.
            An autonomous system that cannot explain its actions is a system that cannot be defended
            in a court of law or during a regulatory audit.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Auditability Gap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "An event log tells you that a decision was made; a reasoning trace tells you if the
                decision was compliant."
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                — Geoffrey Madu, Founder & CEO, Halogate
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "article-12-analysis",
      number: "2.0",
      title: "EU AI Act Article 12: The Record-Keeping Mandate",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Article 12 of the EU AI Act (Regulation 2024/1689) formalizes the auditability
            requirement for high-risk AI systems. It mandates that systems automatically record
            events ('logs') to ensure "traceability of the AI system's functioning throughout its
            entire lifecycle." The Act specifies that these logs must include information that
            enables the monitoring of the operation in relation to its intended purpose.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For agentic systems, Article 12 implies a mandate to capture more than just API
            metadata. It requires the preservation of the "contextual state" of the agent at the
            moment of decision-making. This includes the prompts, the RAG chunks, and the internal
            reasoning traces (Chain of Thought).
          </p>
        </div>
      ),
    },
    {
      id: "determinism-fallacy",
      number: "3.0",
      title: "Deterministic Logs for Probabilistic Minds",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry is currently suffering from the "Determinism Fallacy"—the belief that
            existing SIEM and GRC stacks are sufficient for AI governance. Traditional logs are
            designed for systems where Input A + Logic B always equals Output C. AI agents, however,
            are probabilistic. The same prompt and the same context can lead to different outputs
            depending on the model's stochastic parameters.
          </p>
          <div className="grid md:grid-cols-2 gap-8 mt-6">
            <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
              <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                <EyeOff className="h-4 w-4" /> Traditional Event Log
              </p>
              <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-x-auto">
                {`{
  "timestamp": "2026-03-15T14:02:01Z",
  "actor": "agent-01",
  "action": "DENY_CREDIT",
  "target": "user-882",
  "status": "SUCCESS"
}`}
              </pre>
              <p className="text-[10px] text-red-500 mt-2">
                Verdict: Legally Useless. Explains the 'What', hides the 'Why'.
              </p>
            </div>
            <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
              <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                <History className="h-4 w-4" /> Probabilistic Decision Trace
              </p>
              <ul className="text-[10px] space-y-1 text-gray-600 dark:text-gray-400">
                <li>• Prompt: "Analyze credit risk for user-882..."</li>
                <li>• RAG Context: "Verified income document 0x8a3f..."</li>
                <li>• Reasoning: "Found inconsistency in debt ratio..."</li>
                <li>• Confidence: 0.94</li>
                <li>• Anchor: 0x82b9... (Truth Layer Hash)</li>
              </ul>
              <p className="text-[10px] text-green-500 mt-2">
                Verdict: Legally Defensible. Proves reasoning at T-zero.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "reasoning-trace",
      number: "4.0",
      title: "Capturing the 'Reasoning Trace' for Regulatory Audit",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To meet the Article 12 mandate, organizations must implement "Reasoning Storage." This
            involves capturing the high-dimensional context of each agentic decision. The 'Reasoning
            Trace' provides a step-by-step account of how the agent evaluated the context and
            arrived at its conclusion. This trace is the most valuable piece of evidence in a
            post-incident audit.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-article-22",
      number: "5.0",
      title: "GDPR Article 22 and the Right to Explanation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 22 mandates that data subjects have the right to receive "meaningful
            information about the logic involved" in automated decisions. Outcome-only logs provide
            zero information about the logic. If an organization cannot produce the reasoning trace
            that justified an automated decision, it is in a state of permanent non-compliance with
            the Article 22 right to explanation.
          </p>
        </div>
      ),
    },
    {
      id: "black-box-liability",
      number: "6.0",
      title: "The Liability of the 'Black Box' in C-Suite Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The failure to audit AI agents is a personal liability for the CISO. The SEC's
            enforcement action against SolarWinds (2023) established that executives are personally
            liable for the integrity of the systems they oversee. A "Black Box" system is an
            unmanaged risk. Failing to log the "Why" of an AI agent is prima facie evidence of gross
            negligence in internal control management.
          </p>
        </div>
      ),
    },
    {
      id: "nist-traceability",
      number: "7.0",
      title: "NIST AI RMF: Traceability throughout the Lifecycle",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The NIST AI Risk Management Framework identifies 'Traceability' as a core characteristic
            of trustworthy AI. This requires that every decision path be recorded, anchored, and
            searchable. Organizations must be able to demonstrate how a model's behavior evolved
            over time and how individual decisions were influenced by specific RAG context.
          </p>
        </div>
      ),
    },
    {
      id: "immutable-paths",
      number: "8.0",
      title: "Immutable Decision Paths: The Halogate Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Halogate's 'Decision Provenance' framework moves from event logging to immutable
            decision paths. By hashing and anchoring reasoning traces to the Truth Layer, we create
            a mathematical proof of AI intent.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Terminal className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2">1. Context Capture</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Record prompts, RAG context, and Chain of Thought.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Hash className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2">2. Hashing</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Condensed decision path into a cryptographic digest.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <ShieldCheck className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2">3. Anchoring</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Anchor to the Truth Layer for immutable auditability.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "9.0",
      title: "Implementation: From Event Logging to Decision Provenance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing decision provenance follows four stages: from initial risk mapping to the
            deployment of reasoning sidecars that capture and anchor context at inference time. This
            ensures that every high-risk decision has a corresponding "Integrity Receipt" for the
            auditors.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: Governing the Autonomous Enterprise",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of the "Black Box" is over. The EU AI Act has formalized the requirement for
            traceability and record-keeping in autonomous systems. Organizations that continue to
            rely on traditional event logs are accepting an unmanaged liability. The path to agentic
            adoption requires a move to decision provenance—where the "Why" is just as auditable as
            the "What."
          </p>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                <Target className="h-6 w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                Auditability
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                EU AI Act Art. 12
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                Record-Keeping
              </Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="EU AI Act Article 12: Auditability Requirements for Probabilistic Systems"
      tagline="A technical analysis of record-keeping mandates, reasoning traces, and the failure of traditional logging in agentic AI governance."
      readTime="21 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          Traditional event-based logging is fundamentally insufficient for auditing autonomous AI
          agents. As regulators move from policy checks to technical monitoring, the requirement to
          explain the 'Why' behind an automated decision becomes mandatory. This paper examines the
          record-keeping mandates of EU AI Act Article 12 and GDPR Article 22, analyzing the
          forensic blackout caused by probabilistic systems. We propose an immutable decision
          provenance framework for capturing and anchoring reasoning traces to meet the next
          generation of audit standards.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research analyzes the divergence between deterministic log architectures and probabilistic AI models. Legal review focuses on Article 12 (EU AI Act) and Article 22 (GDPR). Technical architecture proposals assume a reasoning-trace capture layer integrated with the Halogate Truth Layer."
      ctaDemo={{
        title: "Audit Your AI Agents",
        description:
          "Deploy Halogate's Decision Provenance framework and eliminate the forensic blackout in your AI stack.",
        url: "/request-demo",
        buttonText: "Schedule Audit Briefing",
      }}
      ctaSecondary={{
        text: "View Audit Specs",
        url: "/docs/ai-auditability-specs",
      }}
    />
  );
}
