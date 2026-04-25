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
  Power,
  Timer,
  Zap,
} from "lucide-react";

export default function InsightKillSwitches() {
  useEffect(() => {
    const title =
      "Human Oversight Architecture: EU AI Act Article 14 and the Mandatory Kill Switch for Agents";
    const description =
      "An analytical review of control mechanisms, intervention protocols, and cryptographic circuit breakers for autonomous AI systems in regulated environments.";
    const url = "https://halogate.io/insights/kill-switches";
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
      title: "The Requirement for Deterministic Control in Probabilistic Systems",
      id: "deterministic-control",
    },
    {
      number: "2.0",
      title: "EU AI Act Article 14: Analyzing the Oversight Mandate",
      id: "article-14-analysis",
    },
    {
      number: "3.0",
      title: "Human-in-the-Loop (HITL) vs. Human-on-the-Loop (HOTL)",
      id: "oversight-models",
    },
    { number: "4.0", title: "Taxonomy of AI Intervention Mechanisms", id: "intervention-taxonomy" },
    {
      number: "5.0",
      title: "The Cryptographic Kill Switch: Technical Specifications",
      id: "technical-specs",
    },
    {
      number: "6.0",
      title: "DORA Article 6: ICT Resilience and Rapid Halting",
      id: "dora-compliance",
    },
    { number: "7.0", title: "The 'Flash Crash' Precedent for GRC Agents", id: "flash-crash" },
    { number: "8.0", title: "Designing for Reversibility and Remediation", id: "reversibility" },
    { number: "9.0", title: "Implementation: Anchoring Intervention Events", id: "implementation" },
    {
      number: "10.0",
      title: "Conclusion: Governance as the Critical Path to Autonomy",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 9: Risk Management System",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description:
        "Mandates that high-risk AI systems must have measures to minimize risks, including human override capabilities.",
    },
    {
      title: "NIST AI RMF 1.0 - Section 6.2: Human-AI Integration",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description:
        "Guidelines on the necessity of human intervention and control mechanisms for autonomous systems.",
    },
    {
      title: "GDPR Article 22: Automated individual decision-making",
      url: "https://gdpr-info.eu/art-22-gdpr/",
      description:
        "Requires that data subjects have the right to human intervention to express their point of view and contest a decision.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - Article 6: ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description:
        "Mandates financial entities to have the ability to quickly halt and recover ICT services.",
    },
    {
      title: "SEC S-P Rule: Updated Response Requirements for Control Failures",
      url: "https://www.sec.gov/news/press-release/2024-55",
      description:
        "Requirement to have effective procedures to detect and respond to unauthorized access to customer data.",
    },
    {
      title: "The 2010 Flash Crash: A Lesson in Automated System Cascades",
      url: "https://www.sec.gov/news/press/2010/2010-168.htm",
      description:
        "SEC/CFTC report on how automated trading algorithms can lead to rapid, uncontrollable market events.",
    },
  ];

  const sections = [
    {
      id: "deterministic-control",
      number: "1.0",
      title: "The Requirement for Deterministic Control in Probabilistic Systems",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As organizations deploy autonomous AI agents into core operational loops—financial
            transfers, PII processing, and security orchestration—the fundamental challenge is one
            of "control divergence." AI models are inherently probabilistic, meaning they can arrive
            at non-deterministic or "hallucinatory" conclusions despite being fed correct inputs. To
            maintain operational resilience, a deterministic control plane must be superimposed on
            the probabilistic agentic plane.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a regulated environment, an AI system that cannot be stopped is not an asset; it is a
            systemic risk. The "Kill Switch" is the physical manifestation of the human oversight
            requirement, ensuring that the organization retains the ultimate authority over its
            digital delegates.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Power className="h-5 w-5 text-teal-500" /> The Oversight Principle
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The value of an autonomous system is not measured by its speed, but by the
                reliability of its override."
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
      id: "article-14-analysis",
      number: "2.0",
      title: "EU AI Act Article 14: Analyzing the Oversight Mandate",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Article 14 of the EU AI Act (Regulation 2024/1689) provides the most granular legal
            definition of AI oversight to date. It mandates that high-risk systems be designed so
            they can be "effectively overseen by natural persons." This oversight is intended to
            prevent or minimize risks to health, safety, or fundamental rights.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Act specifies that oversight measures must be "proportional to the risk" and must
            allow humans to "correct or stop the system" when necessary. For agentic systems, this
            implies an architectural requirement for real-time monitoring and a verifiable "Force
            Stop" capability that operates independently of the agent's internal logic.
          </p>
        </div>
      ),
    },
    {
      id: "oversight-models",
      number: "3.0",
      title: "Human-in-the-Loop (HITL) vs. Human-on-the-Loop (HOTL)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Effective oversight requires choosing the appropriate integration model based on the
            risk tier of the task. We categorize oversight into three distinct architectures:
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Human-in-the-Loop (HITL)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The agent cannot finalize an action without explicit human approval. Required for
                  Tier-1 risks (e.g., final sanction sign-off).
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Human-on-the-Loop (HOTL)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The agent executes actions but provides a 'Veto Period' for human intervention.
                  Suitable for Tier-2 risks (e.g., automated data redaction).
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Human-out-of-the-Loop (HOOTL)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Full autonomy with 'Circuit Breaker' monitoring. Only permissible for Tier-3,
                  low-impact tasks (e.g., internal document indexing).
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EU AI Act Article 14 effectively bans HOOTL architectures for high-risk systems,
            mandating at least a HOTL capability for real-time interruption.
          </p>
        </div>
      ),
    },
    {
      id: "intervention-taxonomy",
      number: "4.0",
      title: "Taxonomy of AI Intervention Mechanisms",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A "Kill Switch" is not a single button but a suite of intervention mechanisms designed
            for different failure modes:
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <Timer className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Temporal Throttling
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Automatically introducing a delay in the agent's execution cycle when risk
                  thresholds are exceeded, allowing time for human review.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <Network className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Semantic Circuit Breakers
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Monitors that evaluate the agent's Reasoning Trace in real-time. If the trace
                  deviates from anchored policy, the API connection is severed.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <Power className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Hard Cryptographic Stop
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  A physical or software-bound command, cryptographically signed by an authorized
                  human, that halts all model inference for a specific task.
                </p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "technical-specs",
      number: "5.0",
      title: "The Cryptographic Kill Switch: Technical Specifications",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To ensure the integrity of the intervention, the kill switch must be cryptographically
            verifiable. A simple API call to 'stop' is insufficient, as it could be spoofed or fail
            due to the agent's own error state. We propose the 'Signed Intervention Protocol' (SIP):
          </p>
          <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10">
            <h5 className="font-mono text-xs text-teal-500 mb-4 uppercase tracking-widest">
              SIP Workflow v1.0
            </h5>
            <ol className="space-y-3 text-xs text-gray-600 dark:text-gray-400">
              <li>1. Human overseer initiates STOP via hardware security module (HSM).</li>
              <li>2. A 'Witnessed Intervention Event' is anchored to the Truth Layer.</li>
              <li>
                3. The Integrity Gateway receives the signed command and revokes the agent's API
                tokens.
              </li>
              <li>
                4. The system issues an 'Integrity Receipt' to the board, proving timely
                intervention.
              </li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: "dora-compliance",
      number: "6.0",
      title: "DORA Article 6: ICT Resilience and Rapid Halting",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Digital Operational Resilience Act (DORA) mandates that financial entities have
            robust ICT risk management frameworks. Article 6 specifically requires "business
            continuity and disaster recovery plans" that include the capability to "halting
            Malfunctioning ICT services." In the era of agentic banking, the AI agent is an ICT
            service. Failing to have a rapid-halting mechanism is a direct violation of DORA's
            operational resilience standards.
          </p>
        </div>
      ),
    },
    {
      id: "flash-crash",
      number: "7.0",
      title: "The 'Flash Crash' Precedent for GRC Agents",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2010 Flash Crash serves as the ultimate case study for automated system failure.
            When multiple algorithms interact in a high-speed feedback loop, the result is a
            catastrophic loss of value in minutes. GRC agents, interacting across different
            organizations (e.g., an automated auditor agent interacting with an automated compliance
            agent), are susceptible to similar "agentic feedback loops." Without
            inter-organizational kill switches, a single hallucination could propagate through a
            supply chain in milliseconds.
          </p>
        </div>
      ),
    },
    {
      id: "reversibility",
      number: "8.0",
      title: "Designing for Reversibility and Remediation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A kill switch only stops the damage; it does not repair it. Article 14 implies that
            oversight must also include the ability to "remedy" the situation. This requires
            "Stateful Autonomy": the ability to roll back the state of the enterprise to a pre-error
            baseline. Every anchored decision must include the 'Undo-Hash'—the technical state
            required to reverse the action.
          </p>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "9.0",
      title: "Implementation: Anchoring Intervention Events",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Halogate's Truth Layer provides the "Integrity Bus" for intervention events. By
            anchoring the 'STOP' command to a public ledger, the organization creates an
            indisputable record of compliance for regulators. This fulfills the "Record-keeping"
            mandates of EU AI Act Article 12.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Non-Anchored Stop
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Stop command exists only in application logs. Subject to deletion or retroactive
                  tampering. Indefensible in court.
                </p>
              </CardContent>
            </Card>
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Anchored Stop
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Stop command anchored to Halogate Truth Layer. Immutable timeline proves
                  intervention happened at T+2 seconds. Legally defensible.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: Governance as the Critical Path to Autonomy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Human oversight is not a bottleneck to AI performance; it is a prerequisite for AI
            deployment. Organizations that fail to implement deterministic kill switches and
            oversight architectures will be precluded from the autonomous enterprise by regulatory
            force. The path to agentic efficiency begins with a cryptographically signed "Off"
            button.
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
                Human Oversight
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                EU AI Act Art. 14
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                Kill Switch
              </Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Human Oversight Architecture: EU AI Act Article 14 and the Mandatory Kill Switch for Agents"
      tagline="An analytical review of control mechanisms, intervention protocols, and cryptographic circuit breakers for autonomous AI systems in regulated environments."
      readTime="20 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          As AI agents move from advisory roles to autonomous decision-making in high-stakes
          environments, the legal requirement for human oversight becomes an architectural mandate.
          This paper examines the technical implementation of Article 14 of the EU AI Act and
          Article 6 of DORA, analyzing the necessity of 'Kill Switches' and intervention protocols.
          We provide a taxonomy of intervention mechanisms and propose a cryptographic framework for
          anchoring oversight events to an immutable truth layer for regulatory defensibility.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research synthesizes the regulatory requirements of the EU AI Act and DORA with technical control theory. Case studies draw on high-frequency trading failures (the Flash Crash) to model the systemic risks of unmonitored agentic systems."
      ctaDemo={{
        title: "Implement Oversight Controls",
        description:
          "Deploy Halogate's Circuit Breaker for your AI agents and ensure Article 14 compliance.",
        url: "/request-demo",
        buttonText: "Schedule Control Briefing",
      }}
      ctaSecondary={{
        text: "View Kill Switch Specs",
        url: "/docs/kill-switch-architecture",
      }}
    />
  );
}
