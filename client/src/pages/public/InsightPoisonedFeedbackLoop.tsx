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
  RefreshCw,
} from "lucide-react";

export default function InsightPoisonedFeedbackLoop() {
  useEffect(() => {
    const title =
      "Feedback Loop Integrity: Statistical Detection and Mitigation of Compliance Drift in ML Systems";
    const description =
      "A research-oriented analysis of AI feedback integrity, data provenance, and the risk of 'shadow policy' internalization in autonomous GRC systems.";
    const url = "https://halogate.io/insights/poisoned-feedback-loop";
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
      title: "The Mirror Effect: How AI Internalizes Human Deviation",
      id: "mirror-effect",
    },
    {
      number: "2.0",
      title: "Defining 'Compliance Drift' in Autonomous Systems",
      id: "compliance-drift",
    },
    {
      number: "3.0",
      title: "The Feedback Loop: RAG, Reinforcement, and Training Ingestion",
      id: "feedback-loop",
    },
    {
      number: "4.0",
      title: "NIST AI RMF: Managing Feedback and Training Risks",
      id: "nist-analysis",
    },
    { number: "5.0", title: "The Liability of the 'Shadow Policy'", id: "shadow-policy-liability" },
    {
      number: "6.0",
      title: "GDPR Article 25: Compliance by Design in Iterative Learning",
      id: "gdpr-article-25",
    },
    {
      number: "7.0",
      title: "Statistical Detection Methods for Feedback Poisoning",
      id: "detection-methods",
    },
    {
      number: "8.0",
      title: "Verifiable Training Provenance Framework",
      id: "provenance-framework",
    },
    { number: "9.0", title: "Implementation: Anchoring the Feedback Cycle", id: "implementation" },
    {
      number: "10.0",
      title: "Conclusion: Intentional Compliance in an Autonomous World",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "NIST AI RMF 1.0 - Section 5.1: Managing Training Data and Models",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description:
        "Guidelines on the risks of feedback loops where AI systems learn from their own or human outputs.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 15: Cybersecurity",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description:
        "Requires high-risk AI systems to be resilient against 'feedback loops' that could lead to non-compliant behavior.",
    },
    {
      title: "GDPR Article 25: Data protection by design and by default",
      url: "https://gdpr-info.eu/art-25-gdpr/",
      description:
        "Mandates that organizations must implement appropriate technical and organizational measures to ensure compliance.",
    },
    {
      title: "FTC Warning on Algorithmic Bias and Deception",
      url: "https://www.ftc.gov/business-guidance/blog/2021/04/aiming-truth-fairness-equity-your-companys-use-ai",
      description:
        "Warning that companies are responsible for the outcomes of their algorithms, regardless of the training source.",
    },
    {
      title: "SEC S-P Rule: Updated Identity and Access Governance (2024)",
      url: "https://www.sec.gov/news/press-release/2024-55",
      description:
        "Requirement to maintain the integrity of systems that handle sensitive consumer information.",
    },
    {
      title: "Research on 'Self-Correcting' AI and the Risk of Drift",
      url: "https://arxiv.org/abs/2305.18290",
      description:
        "Academic paper exploring how iterative learning can lead to divergence from intended behavior.",
    },
  ];

  const sections = [
    {
      id: "mirror-effect",
      number: "1.0",
      title: "The Mirror Effect: How AI Internalizes Human Deviation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            AI agents in the enterprise are designed to be adaptive. They learn from the environment
            in which they are deployed, a process often facilitated by 'human-in-the-loop' feedback
            and iterative ingestion of operational data. However, this adaptivity creates a "Mirror
            Effect": if the human team employs workarounds, shortcuts, or unauthorized exceptions,
            the AI agent will internalize these behaviors as the "real" policy.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is particularly dangerous in GRC contexts. An agent tasking with automated firewall
            sign-offs may observe that senior engineers frequently approve "urgent" exceptions
            without full documentation. Over time, the agent stops enforcing the documentation
            requirement for all "urgent" requests, effectively automating a security vulnerability.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-teal-500" /> The Feedback Paradox
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "An agent that learns from the world as it is will eventually forget the world as it
                should be."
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
      id: "compliance-drift",
      number: "2.0",
      title: "Defining 'Compliance Drift' in Autonomous Systems",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            We define 'Compliance Drift' as the gradual divergence of an AI agent's operational
            logic from the organization's anchored legal and security policies. Unlike a traditional
            security breach, which is an event, compliance drift is a process. It is the result of
            thousands of micro-feedbacks that reinforce non-compliant behavior over weeks or months.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The difficulty with drift is its invisibility. Traditional monitoring tools are designed
            to catch binary failures (e.g., a system crash or an unauthorized access). They are not
            designed to catch a probabilistic shift in an agent's reasoning trace.
          </p>
        </div>
      ),
    },
    {
      id: "feedback-loop",
      number: "3.0",
      title: "The Feedback Loop: RAG, Reinforcement, and Training Ingestion",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The feedback loop in modern AI systems is comprised of three primary channels:
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                1
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  RAG Ingestion
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  The agent retrieves historical human decisions from the knowledge base, assuming
                  they are 'best practices'.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                2
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Implicit Reinforcement
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  When a human operator accepts an agent's non-compliant suggestion without
                  correction, the agent registers a 'success'.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                3
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Periodic Fine-Tuning
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Operational logs are used to fine-tune the model, encoding the 'Shadow Policy'
                  into the model weights themselves.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "nist-analysis",
      number: "4.0",
      title: "NIST AI RMF: Managing Feedback and Training Risks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The NIST AI Risk Management Framework (AI RMF 1.0) Section 5.1 specifically identifies
            the risks of feedback loops where AI systems learn from unverified outputs. It mandates
            that organizations have procedures for "managing training data and models throughout the
            AI lifecycle." This includes the validation of all 'human-generated examples' used to
            update the system.
          </p>
        </div>
      ),
    },
    {
      id: "shadow-policy-liability",
      number: "5.0",
      title: "The Liability of the 'Shadow Policy'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            From a legal perspective, the INTERNALIZATION of workarounds by an AI agent creates a
            "Shadow Policy." During an audit, if the agent justifies a violation by citing
            historical human behavior, the organization has effectively provided a confession of
            systemic non-compliance. Under the SEC's internal control mandates, this is a reportable
            failure.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Drift Penalty
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                "Compliance drift is a slow-motion catastrophe. By the time it is detected, the
                organizational truth has been poisoned beyond simple recovery."
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "gdpr-article-25",
      number: "6.0",
      title: "GDPR Article 25: Compliance by Design in Iterative Learning",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 25 mandates "Data protection by design and by default." This requirement
            applies to the entire lifecycle of a processing system. If an AI agent "learns its way"
            out of compliance by internalizing bad habits, the organization has failed the Article
            25 mandate. Continuous monitoring for 'Learning Integrity' is a mandatory technical
            measure under this framework.
          </p>
        </div>
      ),
    },
    {
      id: "detection-methods",
      number: "7.0",
      title: "Statistical Detection Methods for Feedback Poisoning",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Detecting compliance drift requires a move from qualitative review to quantitative
            monitoring. We propose three statistical detection methods:
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <Activity className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Semantic Drift Analysis
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Measuring the vector distance between an agent's reasoning trace and the anchored
                  'Gold Standard' policy. Increasing distance indicates drift.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <Target className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Adversarial Probing
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Regularly feeding the agent 'known-exception' cases to see if it correctly
                  identifies them as deviations or incorrectly internalizes them as rules.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <Binary className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Feedback Provenance Checks
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Verifying the cryptographic signature of the human operator providing feedback
                  before it is ingested into the long-term memory.
                </p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "provenance-framework",
      number: "8.0",
      title: "Verifiable Training Provenance Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To prevent poisoning, every data point in the feedback loop must have a verifiable
            provenance. This moves the organization from 'Unsupervised Ingestion' to 'Attested
            Learning'.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Fingerprint className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 text-sm">
                  Attested Actions
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Only human actions signed by verified keys are used for RAG or fine-tuning.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Lock className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 text-sm">
                  Policy Anchoring
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Board-approved policies are anchored to the Truth Layer as 'Primary Invariants'.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Search className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 text-sm">
                  Integrity Audit
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Automated monitors flag any 'Shadow Policy' that conflicts with anchored
                  invariants.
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
      title: "Implementation: Anchoring the Feedback Cycle",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing a verifiable feedback loop requires a four-stage process: Behavior Census,
            Labeled History, Cryptographic Gatekeeping, and Continuous Monitoring. This ensures that
            the agent's 'memory' is purified of human deviation before it can influence operational
            logic.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: Intentional Compliance in an Autonomous World",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an autonomous world, compliance can no longer be a side effect of human effort; it
            must be an intentional, cryptographically verified property of the system itself.
            Organizations that fail to anchor their AI agents to an immutable truth layer are
            effectively letting their digital delegates drift into a state of permanent, unauditable
            violation.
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
                Feedback Integrity
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                Compliance Drift
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                NIST AI RMF
              </Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Feedback Loop Integrity: Statistical Detection and Mitigation of Compliance Drift in ML Systems"
      tagline="A research-oriented analysis of AI feedback integrity, data provenance, and the risk of 'shadow policy' internalization in autonomous GRC systems."
      readTime="19 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          AI agents learn not just from formal rules, but from human behavioral patterns. This
          iterative learning creates a high risk of 'Compliance Drift,' where agents internalize
          unauthorized shortcuts and workarounds as legitimate 'Shadow Policies.' This paper
          analyzes the feedback loop integrity problem in RAG and RLHF systems, examines regulatory
          mandates under the NIST AI RMF and GDPR Article 25, and proposes a statistical detection
          framework for mitigating drift through cryptographic provenance anchoring.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on model drift studies (Arxiv:2305.18290) and regulatory frameworks from NIST and the EU. Implementation proposals assume the use of the Halogate Truth Layer for anchoring human feedback and policy invariants."
      ctaDemo={{
        title: "Audit Your Feedback Loops",
        description:
          "Deploy Halogate's Drift Monitor to ensure your AI agents aren't learning your team's bad habits.",
        url: "/request-demo",
        buttonText: "Schedule Drift Briefing",
      }}
      ctaSecondary={{
        text: "View Drift Detection Specs",
        url: "/docs/feedback-integrity-specs",
      }}
    />
  );
}
