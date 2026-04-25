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
  Bot,
  UserCheck,
  Zap,
} from "lucide-react";

export default function InsightAutonomousLiability() {
  useEffect(() => {
    const title =
      "Liability Frameworks for Autonomous AI Systems: The Accountability Gap in GDPR and EU AI Act";
    const description =
      "A legal and technical analysis of executive liability, data controller obligations, and human oversight requirements for autonomous AI agents.";
    const url = "https://halogate.io/insights/autonomous-liability";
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
      title: "The Accountability Vacuum in Autonomous Workflows",
      id: "accountability-vacuum",
    },
    {
      number: "2.0",
      title: "Defining the 'Data Controller' for Agentic Systems",
      id: "defining-controller",
    },
    {
      number: "3.0",
      title: "GDPR Article 22: Automated Individual Decision-Making",
      id: "gdpr-article-22",
    },
    {
      number: "4.0",
      title: "EU AI Act Article 14: Human Oversight Architecture",
      id: "human-oversight",
    },
    {
      number: "5.0",
      title: "The CISO as the 'Designated Responsible Person'",
      id: "ciso-responsibility",
    },
    {
      number: "6.0",
      title: "Personal Liability and the Corporate Shield",
      id: "personal-liability",
    },
    {
      number: "7.0",
      title: "Case Studies: Garante vs. OpenAI and Clearview AI",
      id: "case-studies",
    },
    {
      number: "8.0",
      title: "Technical Requirements for Legal Defensibility",
      id: "technical-defensibility",
    },
    { number: "9.0", title: "The 'Witnessed Autonomy' Framework", id: "witnessed-autonomy" },
    { number: "10.0", title: "Conclusion: The End of Unsupervised AI", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17: Right to Erasure ('Right to be Forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description:
        "Mandates that data controllers must erase personal data without undue delay under specific conditions.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Title IV: Transparency Obligations",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description:
        "Sets out requirements for AI systems to be transparent and for providers to ensure human oversight.",
    },
    {
      title: "EDPB Guidelines 05/2020 on Consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description:
        "Clarifies requirements for valid consent and the controller's obligation to demonstrate it.",
    },
    {
      title: "Italian DPA (Garante) Ban on ChatGPT (March 2023)",
      url: "https://www.gpdp.it/web/guest/home/docweb/-/docweb-display/export/9870832",
      description:
        "Initial enforcement action highlighting lack of legal basis for data collection and absence of age verification.",
    },
    {
      title: "French DPA (CNIL) Action against Clearview AI",
      url: "https://www.cnil.fr/en/facial-recognition-cnil-orders-clearview-ai-stop-collecting-and-using-data-and-erase-it",
      description:
        "Enforcement action demonstrating the controller's liability for automated data processing without legal basis.",
    },
    {
      title: "SEC Charges SolarWinds CISO with Fraud and Control Failures",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description:
        "Establishing personal liability for executives who fail to maintain and accurately report on internal security controls.",
    },
  ];

  const sections = [
    {
      id: "accountability-vacuum",
      number: "1.0",
      title: "The Accountability Vacuum in Autonomous Workflows",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As organizations move from human-operated software to autonomous AI agents, a critical
            gap is emerging between technical capability and legal responsibility. In a traditional
            software environment, liability is anchored to the developer (via negligence) or the
            operator (via misuse). In an agentic environment, the AI makes "decisions" based on
            probabilistic models, creating an accountability vacuum that traditional contract and
            tort law are ill-equipped to fill.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This vacuum is particularly acute in regulatory compliance. When an AI agent erroneously
            rejects a GDPR 'Right to Erasure' request or inadvertently leaks PII during a RAG-based
            search, the legal consequences are not distributed; they are concentrated. Regulators do
            not recognize the "AI" as a legal entity; they look directly to the Data Controller.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Liability Threshold
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Autonomy is not a liability shield; it is a liability multiplier. Every
                unsupervised decision is a new risk vector for the board."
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
      id: "defining-controller",
      number: "2.0",
      title: "Defining the 'Data Controller' for Agentic Systems",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Under GDPR Article 4(7), the 'Data Controller' is the entity that "determines the
            purposes and means of the processing of personal data." In an autonomous system, the
            "means" are increasingly determined by the AI model's emergent behavior. This creates a
            legal friction: can a human determine the "means" of a system whose internal logic is
            opaque?
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EDPB's guidance on controllership (Guidelines 07/2020) makes it clear that using a
            tool—even a sophisticated one like an AI agent—does not absolve the entity of its
            controller obligations. The organization that deploys the agent remains the sole point
            of accountability. This means that the C-Suite is personally responsible for ensuring
            the agent's behavior remains within the bounds of the law, regardless of the model's
            complexity.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-article-22",
      number: "3.0",
      title: "GDPR Article 22: Automated Individual Decision-Making",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 22 provides the strongest legal constraint on AI autonomy. It grants data
            subjects the right "not to be subject to a decision based solely on automated
            processing." While there are exceptions (e.g., contract performance, explicit consent),
            these exceptions carry a mandatory requirement: the data controller must implement
            "suitable measures to safeguard the data subject's rights."
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Automated Decisions
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>
                    • Decision based <em>solely</em> on automation.
                  </li>
                  <li>• Produces legal or similarly significant effects.</li>
                  <li>• Requires explicit legal basis (Art. 6).</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-teal-500" /> Safeguard Mandates
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Right to human intervention.</li>
                  <li>• Right to express point of view.</li>
                  <li>• Right to contest the decision.</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Most current AI agent architectures lack the "contestation" and "intervention" hooks
            required by Article 22. Deploying such systems into production is a direct invitation
            for DPA enforcement.
          </p>
        </div>
      ),
    },
    {
      id: "human-oversight",
      number: "4.0",
      title: "EU AI Act Article 14: Human Oversight Architecture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EU AI Act formalizes the "Accountability Architecture" for high-risk systems in
            Article 14. It mandates that AI systems be designed and developed in such a way that
            they can be "effectively overseen by natural persons." This oversight is not a
            suggestion; it is a structural requirement that must be built into the interface and the
            decision-making loop.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Specifically, Article 14 requires that oversight measures allow humans to "fully
            understand the capacities and limitations" of the system and—critically—to "intervene in
            the operation of the high-risk AI system or interrupt it through a 'stop' button or
            similar procedure."
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4">
              Article 14 Compliance Checklist
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Explainability:</strong> Can the human overseer understand the reasoning
                  trace?
                </span>
              </li>
              <li className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Override Capability:</strong> Can a human disregard or reverse an AI
                  decision?
                </span>
              </li>
              <li className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Real-time Interruption:</strong> Is there a cryptographically signed 'Kill
                  Switch'?
                </span>
              </li>
            </ul>
          </Card>
        </div>
      ),
    },
    {
      id: "ciso-responsibility",
      number: "5.0",
      title: "The CISO as the 'Designated Responsible Person'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As autonomous systems proliferate, the role of the CISO is evolving from "Security
            Provider" to "Integrity Steward." In the eyes of both the SEC (US) and the DPAs (EU),
            the CISO is increasingly viewed as the "Designated Responsible Person" for the behavior
            of automated agents. The SolarWinds precedent demonstrates that the failure to
            accurately report on control failures—including those caused by AI—can lead to personal
            fraud charges.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            CISOs must now treat AI agents as "Non-Human Identities" (NHIs) that require the same—if
            not more—granular governance as human employees. An agent with "God Mode" permissions is
            a massive liability if its reasoning cannot be witnessed and anchored.
          </p>
        </div>
      ),
    },
    {
      id: "personal-liability",
      number: "6.0",
      title: "Personal Liability and the Corporate Shield",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The corporate shield is thinning in the face of "Algorithmic Negligence." In 2026, the
            deployment of a high-risk AI system without Article 14 oversight is considered a breach
            of fiduciary duty. D&O (Directors and Officers) insurance policies are already adding
            exclusions for "unmonitored autonomous operations."
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-red-500" /> The Duty of Oversight
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                "The board's Caremark duty now extends to the 'Digital Delegate.' Failing to
                implement a reporting system for AI-driven risk is a personal liability for every
                director."
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "case-studies",
      number: "7.0",
      title: "Case Studies: Garante vs. OpenAI and Clearview AI",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Italian Garante's ban on ChatGPT (2023) was a landmark event, proving that even
            "external" AI models must comply with local privacy laws. The Garante specifically cited
            the lack of a legal basis for processing and the absence of a mechanism for users to
            exercise their Right to Rectification (Art. 16) and Erasure (Art. 17).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Similarly, the CNIL's action against Clearview AI demonstrated that automated data
            scraping and processing are subject to strict controller liability. These cases
            establish a clear precedent: regulators will not accept the "probabilistic" nature of AI
            as an excuse for deterministic violations of individual rights.
          </p>
        </div>
      ),
    },
    {
      id: "technical-defensibility",
      number: "8.0",
      title: "Technical Requirements for Legal Defensibility",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To survive a regulatory audit, organizations must move from "Log-Based Governance" to
            "Provenance-Based Governance." Legal defensibility requires three technical components:
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                A
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Reasoning Trace Preservation
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Capture the full 'Chain of Thought' and RAG context for every autonomous decision.
                  This is the 'Why' of the decision.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                B
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Immutable Anchoring
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Anchor decision hashes to a distributed ledger. This proves that the record has
                  not been retroactively altered.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                C
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Human-in-the-Loop Hooks
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Implement explicit veto and approval points in the API logic for high-risk
                  autonomous workflows.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "witnessed-autonomy",
      number: "9.0",
      title: "The 'Witnessed Autonomy' Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Halogate proposes the "Witnessed Autonomy" framework for agentic systems. In this
            framework, no autonomous agent is allowed to execute a material action without a
            "Witnessing Service" (e.g., the Truth Layer) first capturing and anchoring the
            justification.
          </p>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-4 border rounded-lg bg-teal-500/5 border-teal-500/20 text-center">
              <Fingerprint className="h-8 w-8 text-teal-500 mx-auto mb-2" />
              <h5 className="font-bold text-sm">1. Witnessing</h5>
              <p className="text-[10px] text-gray-500">
                The agent sends its reasoning trace to the Truth Layer.
              </p>
            </div>
            <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20 text-center">
              <ShieldCheck className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <h5 className="font-bold text-sm">2. Anchoring</h5>
              <p className="text-[10px] text-gray-500">
                The Truth Layer anchors the hash and returns an 'Integrity Receipt'.
              </p>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework turns the AI agent into a "Governed Actor" that can be audited in
            real-time, fulfilling the requirements of both GDPR Article 22 and EU AI Act Article 14.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: The End of Unsupervised AI",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "Wild West" AI autonomy is over. The legal frameworks are clear: if you can't
            govern it, you can't deploy it. Autonomous liability is the single greatest threat to
            the C-Suite since the introduction of GDPR. Organizations that prioritize "Witnessed
            Autonomy" will not only survive the coming wave of enforcement but will build a
            competitive advantage rooted in trust.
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
                AI Liability
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                GDPR Art. 22
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                EU AI Act
              </Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Liability Frameworks for Autonomous AI Systems: The Accountability Gap in GDPR and EU AI Act"
      tagline="A legal and technical analysis of executive liability, data controller obligations, and human oversight requirements for autonomous AI agents."
      readTime="24 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The proliferation of autonomous AI agents in enterprise workflows is creating a
          significant accountability vacuum. While technical capability is advancing rapidly, legal
          responsibility remains anchored to the Data Controller. This paper analyzes the collision
          of AI autonomy with GDPR Article 22 and EU AI Act Article 14, establishing that
          "probabilistic reasoning" is not a defense for "deterministic violation." We propose the
          'Witnessed Autonomy' framework as the mandatory technical standard for executive
          protection and regulatory compliance.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This paper synthesizes legal analysis of GDPR and the EU AI Act with technical architecture patterns for agentic systems. Case studies reflect enforcement actions by European DPAs (Garante, CNIL) and SEC regulatory shifts in the United States."
      ctaDemo={{
        title: "Secure Your Autonomous Workflows",
        description:
          "Deploy Halogate's Witnessing Service to anchor your AI decisions to an immutable truth layer.",
        url: "/request-demo",
        buttonText: "Request Liability Briefing",
      }}
      ctaSecondary={{
        text: "Download Accountability Whitepaper",
        url: "/docs/autonomous-liability-framework",
      }}
    />
  );
}
