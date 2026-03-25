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
  FileCheck,
  FileText,
  Fingerprint,
  Gavel,
  Handshake,
  History,
  Lock,
  Network,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightAutonomousLiability() {
  useEffect(() => {
    const title = "Autonomous Liability: Who Goes to Jail When an AI Agent Violates GDPR?";
    const description = "Exploring the legal responsibility gap when AI agents violate GDPR Article 17 and other regulatory frameworks.";
    const url = "https://halogate.io/insights/autonomous-liability";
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
    { number: "1.0", title: "The Hook: The Accountability Vacuum", id: "hook" },
    { number: "2.0", title: "The Lie: Automation as a Liability Shield", id: "the-lie" },
    { number: "3.0", title: "The Evidence: GDPR Article 17 & 22 Collisions", id: "the-evidence" },
    { number: "4.0", title: "The Liability: Personal Risk for the Data Controller", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Accountability Architecture", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Governing Autonomy", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: The End of Unsupervised AI", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17: Right to Erasure ('Right to be Forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description: "Mandates that data controllers must erase personal data without undue delay under specific conditions.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Title IV: Transparency Obligations",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "Sets out requirements for AI systems to be transparent and for providers to ensure human oversight.",
    },
    {
      title: "EDPB Guidelines 05/2020 on Consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description: "Clarifies requirements for valid consent and the controller's obligation to demonstrate it.",
    },
    {
      title: "Italian DPA (Garante) Ban on ChatGPT (March 2023)",
      url: "https://www.gpdp.it/web/guest/home/docweb/-/docweb-display/export/9870832",
      description: "Initial enforcement action highlighting lack of legal basis for data collection and absence of age verification.",
    },
    {
      title: "French DPA (CNIL) Action against Clearview AI",
      url: "https://www.cnil.fr/en/facial-recognition-cnil-orders-clearview-ai-stop-collecting-and-using-data-and-erase-it",
      description: "Enforcement action demonstrating the controller's liability for automated data processing without legal basis.",
    },
    {
      title: "SEC Charges SolarWinds CISO with Fraud and Control Failures",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "Establishing personal liability for executives who fail to maintain and accurately report on internal security controls.",
    },
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Accountability Vacuum",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Liability Gap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Your AI agent deleted the wrong data. Or kept data it should have deleted. The regulator doesn't care that it was 'automated'."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, a global retail chain's AI customer service agent receives a 'Right to Erasure' request from a former customer in Berlin. The agent, processing thousands of such requests per hour, cross-references its vector database and decides that because the customer has an active (though empty) loyalty account, the data is 'necessary for the performance of a contract' and refuses to delete it. Three months later, the Berlin Data Protection Authority (DPA) issues a €45M fine. Who is responsible? The developer who trained the model? The SaaS provider who hosts it? Or the CISO who signed off on the autonomous workflow?
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            We are entering the era of "Autonomous Liability." As organizations transition from human-operated software to autonomous AI agents, a dangerous accountability vacuum is opening. We have delegated decision-making to probabilistic models, but the legal framework remains stubbornly deterministic. Under GDPR and the EU AI Act, liability doesn't evaporate in the cloud; it flows directly back to the "Data Controller."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The question isn't whether an AI agent will make a mistake. The question is who goes to jail when it does. As the SEC's pursuit of CISOs in the US and the DPA's aggressive enforcement in Europe make clear, "I didn't know the AI did that" is no longer a defense. It is a confession of gross negligence.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Automation as a Liability Shield",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry is currently operating under a collective delusion: that automation acts as a liability shield. This is the "Software-as-an-Alibi" fallacy. Companies believe that if they use an AI agent for compliance, the agent's failure is a "technical bug" rather than a "legal violation." They assume that the complexity of the AI's reasoning provides a layer of plausible deniability.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is a lie. Regulators view "unsupervised autonomy" not as innovation, but as a failure of "organizational and technical measures" (GDPR Article 32). In the eyes of the law, an autonomous agent is simply an extension of the board's decision-making power. If the board authorizes an agent to handle PII, the board—and the executives they delegate to—are personally liable for every bit flipped and every record retained.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Bot className="h-5 w-5 text-teal-500" /> The Autonomy Paradox
              </h4>
              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                  <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                    <XCircle className="h-4 w-4" /> The "Soft" Automation Lie
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    "The AI is just a tool. We aren't responsible for its emergent behavior or edge-case failures."
                  </p>
                  <p className="text-[10px] text-red-500 mt-2 italic">Legal Reality: GDPR Art. 5(2) - Accountability Principle means YOU must prove compliance, regardless of the tool.</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                  <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> The "Hard" Accountability Truth
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    "The agent is a delegate. Every decision must be witnessed, anchored, and reversible by a human."
                  </p>
                  <p className="text-[10px] text-green-500 mt-2 italic">Legal Reality: EU AI Act Art. 14 - Human oversight is mandatory to prevent or minimize risks.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lie persists because it's cheap. Building a "set and forget" AI agent is significantly less expensive than building a "governed and verifiable" AI system. But as the first wave of AI-related GDPR fines hits in 2026, the cost of that cheapness is becoming clear. The "Automation Shield" is actually a lightning rod for regulatory scrutiny.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: GDPR Article 17 & 22 Collisions",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of this liability gap is written in the text of the GDPR and the first enforcement actions of the 2020s. GDPR Article 17 (Right to Erasure) creates a strict mandate. If an organization fails to delete data, they are in violation. There is no "good faith effort" exception for AI hallucinations. When the Italian DPA (Garante) banned ChatGPT in March 2023, the primary concern was the lack of a legal basis for data processing and the inability of the system to correct or erase personal data.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Article 22 (Automated Individual Decision-Making) is the second pillar of evidence. It gives data subjects the right not to be subject to a decision based solely on automated processing. If your AI agent makes a decision that has a "legal effect" or "similarly significant effect," you are in a high-risk zone. The French DPA (CNIL)'s action against Clearview AI showed that even if the AI is "external," the controller remains liable for the processing.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Evidence Box: Real-World Enforcement</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { 
                  title: "Italian DPA (Garante) vs. OpenAI", 
                  evidence: "Banned ChatGPT for lack of legal basis and inability to exercise Article 17 rights. Proved that even the world's most advanced AI is not above the law.",
                  link: "https://www.gpdp.it/web/guest/home/docweb/-/docweb-display/export/9870832",
                  icon: Gavel 
                },
                { 
                  title: "CNIL vs. Clearview AI", 
                  evidence: "Ordered erasure of data collected via automated scraping. Demonstrated that automation is viewed as a processing activity, not a shield.",
                  link: "https://www.cnil.fr/en/facial-recognition-cnil-orders-clearview-ai-stop-collecting-and-using-data-and-erase-it",
                  icon: ShieldAlert 
                },
                { 
                  title: "SEC vs. SolarWinds CISO", 
                  evidence: "Charged CISO personally for control failures. Establishes that executives are liable for the integrity of the systems they oversee.",
                  link: "https://www.sec.gov/news/press-release/2023-227",
                  icon: Lock 
                },
                { 
                  title: "EU AI Act Art. 14", 
                  evidence: "Requires 'Human Oversight' that can override AI decisions. Most current AI agents lack the 'Force Stop' mechanisms required by this article.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
                  icon: UserCheck 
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
            The data is clear: regulators are moving from "policy checks" to "technical audits." They are no longer satisfied with a PDF saying you have an AI policy; they want to see the audit trail of the AI's decisions. If that trail is missing, you are, by definition, out of control.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: Personal Risk for the Data Controller",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The liability of autonomous systems is not shared—it is concentrated. Under GDPR, the "Data Controller" (usually the legal entity) is responsible, but the trend in 2025-2026 is toward "Executive Liability." The SEC's action against Timothy Brown at SolarWinds was a warning shot. In the UK, the Senior Managers and Certification Regime (SM&CR) already places personal responsibility on individuals for operational failures.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If an AI agent makes a decision that results in a significant privacy violation or financial loss, the CISO, DPO, and CEO are in the crosshairs. The "Duty of Care" now includes the duty to ensure that autonomous delegates are behaving within the bounds of the law. If an executive authorizes the deployment of a system that they *know* they cannot audit or stop, they are committing a breach of fiduciary duty.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The Legal Speed-Dial
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In 2026, the question for every CISO is: "Can you prove the AI did what it was supposed to do, or do you have a lawyer on retainer for when it doesn't?" Personal legal liability is the new standard for the AI era.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This concentration of liability means that "Risk Transfer" (insurance) is insufficient. D&O (Directors and Officers) insurance policies often exclude "Gross Negligence" or "Criminal Acts." If a regulator determines that deploying an unmonitored AI agent was a reckless act, the CISO may find themselves without a corporate shield.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Accountability Architecture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To survive the era of autonomous liability, organizations must move from "Trust-Based AI" to "Accountability-Based AI." This requires an architecture that ensures every autonomous decision is witnessed, verified, and reversible.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> 1. Immutable Witnessing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every decision, and the context that justified it, must be hashed and anchored to a ledger. This creates an indisputable audit trail.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-teal-500" /> 2. Human-in-the-Loop (HITL)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  High-risk decisions must trigger a "Veto Period" where a human can override the agent before the action is finalized.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-teal-500" /> 3. Cryptographic Kill Switch
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every agent must have a "Force Stop" command that is cryptographically signed, ensuring only authorized personnel can halt the system.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This Accountability Architecture transforms the AI agent from a "Black Box" into a "Managed Proxy." It allows the organization to enjoy the benefits of autonomy while retaining the legal protections of human oversight.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Governing Autonomy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing an Accountability Architecture is a multi-stage process that aligns technical capability with legal defense:
          </p>
          <div className="space-y-4">
            {[
              { step: "Stage I: Decision Mapping", action: "Identify every autonomous agent and the 'Legal Effects' of their decisions. Categorize them under the EU AI Act risk tiers." },
              { step: "Stage II: Provenance Anchoring", action: "Implement sidecar logging that captures prompt context and reasoning traces. Anchor these using Halogate's Truth Layer." },
              { step: "Stage III: Human-in-the-Loop Integration", action: "Configure 'Approval Thresholds' where the agent provides reasoning to a human for sign-off before executing high-impact tasks." },
              { step: "Stage IV: Verification Testing", action: "Regularly 'Red-Team' the agent's decisions by feeding it biased or malicious context and verifying the HITL controls catch the failure." },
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
            This path ensures that by the time a regulator asks "Why?", you have a cryptographically signed answer ready.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: The End of Unsupervised AI",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "Wild West" AI autonomy is over. The regulatory frameworks of 2026—DORA, the EU AI Act, and the CPRA—all point toward the same conclusion: if you can't govern it, you can't deploy it. Autonomous liability is the single greatest threat to the C-Suite since the introduction of the GDPR in 2018.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution is not to stop innovating. The solution is to innovate with integrity. By building an Accountability Architecture, organizations can harness the power of AI agents while protecting their executives and their reputations.
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-bold">
            Autonomy is a privilege, not a right. Earn it with proof.
          </p>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                <Activity className="h-6 w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">AI Liability</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">GDPR Art. 17</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">EU AI Act</Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Autonomous Liability: Who Goes to Jail When an AI Agent Violates GDPR?"
      subtitle="Your AI agent deleted the wrong data. Or kept data it should have deleted. The regulator doesn't care that it was 'automated'."
      author="Geoffrey Madu"
      date="March 2026"
      category="AI Governance"
      readTime="18 min read"
      abstract="The shift from human-operated software to autonomous AI agents creates a dangerous responsibility gap. Under GDPR, the 'Data Controller' is responsible for all processing activities—even those delegated to a black-box model. When an AI agent fails to respect a Right to Erasure request (Article 17) or makes an unlawful automated decision (Article 22), the liability doesn't vanish into the cloud. This paper analyzes the controller/processor liability framework in the age of agentic AI. We examine real-world regulatory enforcement against algorithmic systems and argue that the 'I didn't know the AI did that' defense is legally dead. We propose an Accountability Architecture that couples automation with cryptographic oversight."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
