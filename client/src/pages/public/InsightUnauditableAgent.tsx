import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  EyeOff,
  FileCheck,
  FileText,
  Fingerprint,
  Gavel,
  History,
  Lock,
  Network,
  Scale,
  Search,
  Server,
  Shield,
  ShieldAlert,
  Terminal,
  Users,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightUnauditableAgent() {
  useEffect(() => {
    const title = "The Unauditable Agent: Why Traditional Logs Fail AI";
    const description = "Explaining the AI decision opacity problem and why traditional audit logs fail to capture AI decision paths for regulatory compliance.";
    const url = "https://halogate.io/insights/unauditable-agent";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('og:title', title);
    setMetaTag('og:description', description);
    setMetaTag('og:type', 'article');
    setMetaTag('og:url', url);
    setMetaTag('og:image', image);
    setMetaTag('og:site_name', 'Halogate');
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', title, false);
    setMetaTag('twitter:description', description, false);
    setMetaTag('twitter:image', image, false);
    setMetaTag('description', description, false);

    return () => { document.title = 'Halogate'; };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The Hook: The Forensic Blackout", id: "hook" },
    { number: "2.0", title: "The Lie: Deterministic Logs for Probabilistic Minds", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Regulatory Friction and Technical Failure", id: "the-evidence" },
    { number: "4.0", title: "The Liability: Personal Risk in the 'Black Box'", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Immutable Decision Paths", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: From Logs to Truth", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Governing the Autonomous Enterprise", id: "conclusion" },
  ];

  const citations = [
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 12: Record-keeping",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "Mandates that high-risk AI systems automatically record events ('logs') to ensure traceability and monitoring.",
    },
    {
      title: "NIST AI Risk Management Framework (AI RMF 1.0)",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description: "Guidelines for managing risks to individuals, organizations, and society associated with AI.",
    },
    {
      title: "GDPR Article 22: Automated individual decision-making",
      url: "https://gdpr-info.eu/art-22-gdpr/",
      description: "Provisions regarding the right of the data subject not to be subject to a decision based solely on automated processing.",
    },
    {
      title: "FTC Report on Big Data: A Tool for Inclusion or Exclusion?",
      url: "https://www.ftc.gov/reports/big-data-tool-inclusion-or-exclusion-understanding-issues",
      description: "Analysis of how automated systems can lead to discriminatory outcomes and the need for transparency.",
    },
    {
      title: "The SolarWinds Cyberattack and the CISO's Liability",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "SEC charges SolarWinds and CISO with fraud and internal control failures, highlighting personal liability.",
    },
    {
      title: "Okta NHI Breach: Lessons for Identity Governance",
      url: "https://www.okta.com/blog/2023/11/tracking-the-recent-security-incident/",
      description: "Details on a breach involving non-human identities and the challenges of auditing service-to-service interactions.",
    },
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Forensic Blackout",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The GRC Blind Spot
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Your SIEM captures what your AI agent did. It has no idea why. That gap is your regulatory exposure."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the early hours of a Tuesday morning in 2026, an autonomous procurement agent for a Fortune 500 company cancels a $12M contract with a critical supplier. The supplier's legal team immediately alleges discriminatory bias in the automated decision-making process, citing GDPR Article 22. The CISO pulls the logs. What they find is a forensic blackout: a timestamp, a success code, and a target ID. There is no record of the reasoning, no prompt context, and no trace of the probabilistic weights that led to the termination.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is the reality of the "Unauditable Agent." As organizations race to deploy agentic AI to manage everything from supply chains to cybersecurity response, they are inadvertently creating massive, unauditable liability. We are moving from deterministic software—where we could audit the code—to probabilistic systems where we can only observe the outcome. In a court of law or a regulatory audit, "the AI made a decision" is not a defense; it is a confession of negligence.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The status quo of corporate logging is fundamentally broken for the AI era. We are using tools designed for the static world of 2010 to govern the autonomous world of 2026. The result is a growing chasm between operational efficiency and legal defensibility. To survive the coming wave of AI litigation, organizations must bridge this gap with a new standard of cryptographic transparency.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Deterministic Logs for Probabilistic Minds",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry has been sold a dangerous lie: that our existing SIEM (Security Information and Event Management) and GRC stacks are "AI-ready." Vendors claim that by simply ingesting AI API logs into a data lake, you have achieved "observability." This is fundamentally false. Traditional logs are designed for deterministic software—systems where Input A + Logic B always equals Output C. In these systems, we audit the <em>logic</em> (the code) and log the <em>events</em>.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            AI agents don't have static logic. They have high-dimensional probability spaces. Their "decisions" are emergent properties of training data, real-time context (RAG), and stochastic weights. Logging the event ("Agent deleted record") without logging the high-dimensional context that justified it is like trying to audit a bank by only looking at the front door logs. You know who entered, but you have no idea what they did with the money—or why.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Brain className="h-5 w-5 text-teal-500" /> The Determinism Fallacy
              </h4>
              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                  <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                    <EyeOff className="h-4 w-4" /> Traditional Event Log
                  </p>
                  <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-x-auto">
{`{
  "timestamp": "2026-03-15T14:02:01Z",
  "actor": "agent-procurement-01",
  "action": "TERMINATE_CONTRACT",
  "resource": "contract-vdr-882",
  "status": "SUCCESS"
}`}
                  </pre>
                  <p className="text-[10px] text-red-500 mt-2">Verdict: Legally Useless. Explains the 'What', hides the 'Why'.</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                  <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                    <History className="h-4 w-4" /> Probabilistic Context (Missing)
                  </p>
                  <ul className="text-[10px] space-y-1 text-gray-600 dark:text-gray-400">
                    <li>• Prompt: "Analyze vendor-882 risk profile..."</li>
                    <li>• RAG Context: "Recent news on vendor litigation..."</li>
                    <li>• Reasoning: "Found high correlation with..."</li>
                    <li>• Weights: [0.98 risk, 0.02 safe]</li>
                    <li>• Anchor: 0x8a3f... (Immutable Hash)</li>
                  </ul>
                  <p className="text-[10px] text-green-500 mt-2">Verdict: Legally Defensible. Proves reasoning at T-zero.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lie persists because it's comfortable. It allows CIOs to greenlight AI projects without overhauling their governance infrastructure. But as the EU AI Act (Article 12) and the NIST AI RMF make clear, "traceability throughout the lifecycle" is now a mandatory requirement for high-risk systems. Organizations that continue to rely on event logs for agentic behavior are effectively flying blind into a regulatory hurricane.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Regulatory Friction and Technical Failure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of this failure is mounting in both regulatory halls and technical research. The EU AI Act (Regulation 2024/1689), specifically Article 12, mandates that high-risk AI systems automatically record events ('logs') to ensure "a level of traceability of the AI system's functioning throughout its entire lifecycle." The Act explicitly states that these logs must include information that enables the monitoring of the operation in relation to its intended purpose.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Traditional logging fails this standard because it cannot capture the "chain of thought" or the retrieved context (RAG) that informed the agent's decision. Research into "Agentic Hallucinations" shows that an AI agent can arrive at a success code while internally following a logic path that violates corporate policy or law. Without an immutable record of that logic, the organization has no way to detect, let alone defend, the error.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Regulatory Collision Course</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { 
                  title: "EU AI Act Art. 12", 
                  evidence: "Requires 'automatic recording of events' for traceability. Traditional SIEM logs do not capture the reasoning traces required by ESMA and ENISA guidelines.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
                  icon: Gavel 
                },
                { 
                  title: "GDPR Art. 22", 
                  evidence: "Mandates 'meaningful information about the logic involved' in automated decisions. Outcome-only logs provide zero information about the logic.",
                  link: "https://gdpr-info.eu/art-22-gdpr/",
                  icon: Shield 
                },
                { 
                  title: "NIST AI RMF 1.0", 
                  evidence: "Identifies 'Explainability' and 'Interpretability' as core characteristics of trustworthy AI. Most enterprise AI stacks lack the 'Reasoning Storage Layer' needed to meet this.",
                  link: "https://www.nist.gov/itl/ai-risk-management-framework",
                  icon: Search 
                },
                { 
                  title: "SEC S-P Rule", 
                  evidence: "Updated 2024 rules require firms to detect and respond to unauthorized access. Agent-to-agent 'Privilege Escalation' is invisible in standard identity logs.",
                  link: "https://www.sec.gov/news/press-release/2024-55",
                  icon: Lock 
                },
              ].map((item) => (
                <Card key={item.title} className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <item.icon className="h-4 w-4 text-teal-500" /> {item.title}
                    </h5>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{item.evidence}</p>
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-teal-600 hover:underline flex items-center gap-1">
                      Verify Citation <ArrowRight className="h-2 w-2" />
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Furthermore, the "Okta NHI Breach" of late 2023 demonstrated the vulnerability of non-human identities. In that case, attackers leveraged service-to-service credentials that lacked granular audit trails. In an agentic world, this risk is magnified a thousand-fold. An agent with "God Mode" permissions can execute a series of actions that appear legitimate to a SIEM but represent a total collapse of internal controls. If you can't audit the *intent*, you can't stop the *breach*.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: Personal Risk in the 'Black Box'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The failure to audit AI agents is no longer just a corporate risk—it is a personal liability for the C-Suite. The SEC's enforcement action against SolarWinds and its CISO, Timothy Brown, established a critical precedent: CISOs can be personally charged for failing to maintain and accurately report on internal controls. In an AI context, if you represent to the board that your automated systems are "under control" while only logging event metadata, you are making a material misstatement.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When an AI agent violates a regulation—whether it's an unlawful data transfer, a biased credit decision, or a violation of market abuse rules—the regulator will ask for the evidence. If the CISO's answer is "the logs show it happened, but we don't know why," that is prima facie evidence of gross negligence. Under the EU's individual liability regimes and the SEC's focus on "internal control failures," the "Black Box" is not a shield; it is a confession of lack of oversight.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Deposition of the Future
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Plaintiff Attorney:</strong> "Mr. CISO, you authorized this AI agent to handle PII deletion requests. Did you have a system in place to verify the legal reasoning behind each deletion?"<br />
                <strong>CISO:</strong> "We logged that the deletions were successful."<br />
                <strong>Plaintiff Attorney:</strong> "But you didn't log the context? You didn't know if it was deleting data based on a valid GDPR request or a malicious prompt injection?"<br />
                <strong>CISO:</strong> "The system didn't support that level of logging."<br />
                <strong>Attorney:</strong> "So you intentionally deployed a high-risk system you knew you couldn't audit. Correct?"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This isn't hypothetical. The Delaware Court of Chancery (Marchand v. Barnhill) has already established that boards have a "duty of loyalty" to implement and monitor reporting systems for central compliance risks. AI autonomy is now a central risk. Failing to log the "Why" of an AI agent is a breach of that fiduciary duty.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Immutable Decision Paths",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To solve the problem of the unauditable agent, we must move from <em>Event Logging</em> to <em>Decision Provenance</em>. This requires a three-layer technical framework that captures the probabilistic reality of the AI mind and anchors it to a deterministic source of truth.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-teal-500" /> 1. Context Capture
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every agent interaction must record the <strong>Full Context Envelope</strong>: the system prompt, the user input, the retrieved RAG documents, and the agent's internal reasoning (Chain of Thought).
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> 2. Reasoning Hashing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The Decision Path is condensed into a <strong>Cryptographic Digest</strong>. This isn't just metadata; it's a mathematical proof of what the agent "knew" and "thought" at the moment of execution.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-teal-500" /> 3. Sovereign Anchoring
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The hash is anchored to a <strong>Truth Layer</strong> (a blockchain or secure hardware module). This creates an immutable timeline that no administrator, no AI, and no attacker can retroactively alter.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework transforms the "Black Box" into a "Transparent Vault." In the event of an audit, the organization can reconstruct the exact decision-making state of the agent at T-zero. They can prove the AI followed the policy because they have a cryptographically signed record of the policy being evaluated. This is the only way to meet the "Explainable AI" mandates of 2026.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: From Logs to Truth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing Decision Provenance is not a "rip and replace" of your existing SIEM; it is a "wrap and anchor" of your AI workflows. The path to auditability follows four distinct stages:
          </p>
          <div className="space-y-4">
            {[
              { step: "Phase I: The Audit of Intents", action: "Identify every 'Autonomous Decision Point' in your stack—where an agent makes a choice with legal or security consequences. Map these to specific GDPR, MiCA, or SOC 2 controls." },
              { step: "Phase II: The Reasoning Sidecar", action: "Deploy a logging sidecar that intercepts LLM completions. Instead of just passing the output to the app, it captures the 'Reasoning Trace' and sends it to a secure, high-integrity vault." },
              { step: "Phase III: Cryptographic Witnessing", action: "Integrate a Witnessing Service (like Halogate's Truth Layer) that generates RFC 3161-compliant timestamps for every decision hash. Anchor these to a public or permissioned ledger." },
              { step: "Phase IV: Policy-as-Context", action: "Inject machine-readable policies into the agent's system prompt. The Decision Path then records the agent 'citing' the policy, creating a self-auditing record of compliance." },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">{idx + 1}</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 dark:text-white text-sm">{item.step}</div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.action}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By following this path, the organization moves from "Reactive Forensic Searching" to "Proactive Integrity Assurance." When the regulator arrives, you don't give them a login to your SIEM; you give them a link to your Evidence Portal.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Governing the Autonomous Enterprise",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of the "Black Box" must end. The efficiency gains of agentic AI are meaningless if they are bought at the price of unmanaged legal exposure. The "Unauditable Agent" is not a technical inevitability; it is a choice. It is the choice to prioritize speed over integrity, and automation over accountability.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As we move deeper into 2026, the organizations that thrive will be those that realize trust is not a feeling—it is a verifiable cryptographic property. Governing the autonomous enterprise requires a Truth Layer that is as fast and as scalable as the AI it governs.
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-bold">
            The blackout is over. It's time to turn on the lights.
          </p>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">AI Governance</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">Cryptographic Proof</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">EU AI Act</Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Unauditable Agent: Why Traditional Logs Fail to Capture AI Decision Paths"
      subtitle="Your SIEM captures what your AI agent did. It has no idea why. That gap is your regulatory exposure."
      author="Geoffrey Madu"
      date="March 2026"
      category="AI Governance"
      readTime="18 min read"
      abstract="As organizations transition from simple automation to autonomous AI agents, a critical gap has emerged in corporate governance: the 'Black Box' problem. Traditional logging systems (SIEM, Syslog, CloudTrail) were designed for deterministic software—where Input A consistently leads to Output B via Path C. AI agents are probabilistic, not deterministic. This paper examines the failure of traditional audit trails in the context of the EU AI Act and GDPR Article 22. We demonstrate why simply logging 'Agent X accessed Database Y' is insufficient for regulatory defense and propose a new standard: Immutable AI Decision Paths—a cryptographically anchored record of prompt context, model weights (where applicable), and final reasoning."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
