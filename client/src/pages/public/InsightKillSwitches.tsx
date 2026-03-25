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
  History,
  Lock,
  Network,
  Power,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  Timer,
  Users,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightKillSwitches() {
  useEffect(() => {
    const title = "Kill Switches for Agents: Managing Automated GRC Risk";
    const description = "An AI agent that cannot be stopped is a liability waiting to escalate. Learn why every automated GRC system needs a hard stop and how to implement cryptographically verifiable kill switches.";
    const url = "https://halogate.io/insights/kill-switches";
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
    { number: "1.0", title: "The Hook: The Runaway Agent", id: "hook" },
    { number: "2.0", title: "The Lie: Autonomy Equals Efficiency", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Cascading Failures and Regulatory Mandates", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Cost of Unstoppable Errors", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Cryptographic Intervention Protocols", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Building the Circuit Breakers", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Safety as the Ultimate Feature", id: "conclusion" },
  ];

  const citations = [
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 9: Risk Management System",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "Mandates that high-risk AI systems must have measures to minimize risks, including human override capabilities.",
    },
    {
      title: "NIST AI RMF 1.0 - Section 6.2: Human-AI Integration",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description: "Guidelines on the necessity of human intervention and control mechanisms for autonomous systems.",
    },
    {
      title: "GDPR Article 22: Automated individual decision-making",
      url: "https://gdpr-info.eu/art-22-gdpr/",
      description: "Requires that data subjects have the right to human intervention to express their point of view and contest a decision.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - Article 6: ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description: "Mandates financial entities to have the ability to quickly halt and recover ICT services.",
    },
    {
      title: "SEC S-P Rule: Updated Response Requirements for Control Failures",
      url: "https://www.sec.gov/news/press-release/2024-55",
      description: "Requirement to have effective procedures to detect and respond to unauthorized access to customer data.",
    },
    {
      title: "The 2010 Flash Crash: A Lesson in Automated System Cascades",
      url: "https://www.sec.gov/news/press/2010/2010-168.htm",
      description: "SEC/CFTC report on how automated trading algorithms can lead to rapid, uncontrollable market events.",
    },
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Runaway Agent",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Power className="h-5 w-5 text-teal-500" /> The Off-Button Crisis
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "An AI agent that cannot be stopped is not a compliance tool — it's a liability waiting to escalate."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, an autonomous security agent at a Tier-1 bank detects a perceived "brute force attack" on an internal database. It correctly identifies the source IP as coming from a partner's API. The agent then executes its "containment" protocol: it revokes the partner's API credentials, blacklists their IP range, and—critically—starts automatically scanning all other partner connections for similar "anomalies." Within four minutes, the agent has severed connections with 14 critical liquidity providers, halting billions in transaction volume. By the time the DevOps team realizes what has happened, the agent's autonomous cycle has moved so fast that manual intervention via the standard admin panel is locked out due to "system-wide security lock."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is the nightmare of the "Runaway Agent." We have spent years celebrating the speed of AI. We are now realizing that speed without control is just a faster way to reach catastrophe. An autonomous agent operating at the speed of milliseconds can propagate a single "hallucination" or "misinterpretation" across an entire enterprise stack before a human can even blink.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The status quo of "unsupervised autonomy" is a gamble with corporate survival. To survive the era of agentic AI, organizations must implement a new standard of control: the Cryptographic Kill Switch. We need the ability to force a hard stop on any autonomous system, anywhere in the stack, with the same speed and integrity as the system itself.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Autonomy Equals Efficiency",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry has been sold a dangerous lie: that "True Autonomy" is the final goal of AI. Vendors pitch a vision of the "Self-Driving Enterprise" where AI agents manage compliance, security, and operations without human intervention. They claim that "Human-in-the-Loop" is just a temporary bottleneck that will be eliminated as models improve.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is a lie. Autonomy without an override is not "efficiency"—it's "recklessness." In a deterministic world, we could trust our software because we could audit the source code. In a probabilistic world, trust is a variable, not a constant. An AI agent is a probabilistic mind that can arrive at a catastrophically wrong conclusion despite having "correct" training.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-teal-500" /> The Control Gap
              </h4>
              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                  <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                    <XCircle className="h-4 w-4" /> The "Full Autonomy" Trap
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    "The agent is faster than any human. We should let it handle the entire incident response lifecycle automatically."
                  </p>
                  <p className="text-[10px] text-red-500 mt-2 italic">Result: Cascading Failure. One error wipes out the stack.</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                  <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> The "Circuit Breaker" Reality
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    "The agent is fast, but we have cryptographically signed 'Circuit Breakers' at every high-risk junction."
                  </p>
                  <p className="text-[10px] text-green-500 mt-2 italic">Result: Resilient Autonomy. Errors are contained at T-zero.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lie persists because it makes for great marketing demos. But in the real world of 2026, the "Off Button" is the most important feature of any AI system. As the EU AI Act (Article 9) makes clear, high-risk systems must have "measures to minimize risks," including the ability for human oversight to "stop the system."
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Cascading Failures and Regulatory Mandates",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of the need for kill switches is written in the history of automated systems. The 2010 "Flash Crash" demonstrated how high-frequency trading algorithms can create a feedback loop that leads to market collapse in minutes. In a GRC context, the risk is even higher. An agent that automatically responds to a privacy regulation by deleting "unnecessary data" could accidentally wipe out years of critical financial records due to a semantic misinterpretation.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are not waiting for the first AI-driven market collapse. The EU's DORA (Digital Operational Resilience Act) Article 6 mandates that financial entities have the ability to "quickly halt and recover" ICT services. GDPR Article 22 requires the "right to human intervention." The EU AI Act Article 14 goes further, requiring that high-risk systems be designed so that they can be "interrupted or stopped" by a natural person.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Evidence Box: The Regulatory Mandate for Control</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { 
                  title: "EU AI Act Art. 14", 
                  evidence: "Requires 'Human Oversight' that can 'interact with the AI system' and 'interrupt or stop it' via a human-centric interface.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
                  icon: Gavel 
                },
                { 
                  title: "DORA Regulation Art. 6", 
                  evidence: "Mandates 'ICT business continuity and disaster recovery plans' that include the ability to immediately halt malfunctioning systems.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
                  icon: Shield 
                },
                { 
                  title: "GDPR Art. 22", 
                  evidence: "Gives individuals the right to 'contest the decision' made by an automated system, necessitating a 'Reversal' capability.",
                  link: "https://gdpr-info.eu/art-22-gdpr/",
                  icon: Users 
                },
                { 
                  title: "NIST AI RMF 1.0", 
                  evidence: "Identifies 'Human-in-the-Loop' and 'Human-on-the-Loop' as critical controls for managing AI risk and ensuring accountability.",
                  link: "https://www.nist.gov/itl/ai-risk-management-framework",
                  icon: Search 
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
            The technical evidence is undeniable: an autonomous system without a hard stop is a single point of failure. The only way to fulfill these mandates is to build a "Control Plane" that is architecturally separate from the "Agentic Plane."
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Cost of Unstoppable Errors",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, failing to have a kill switch for an AI agent is an admission of "Gross Negligence." If an agent enters an error state and propagates that error for minutes—or hours—because you couldn't find the "Off" button, you are personally liable for the total damage. The SEC's focus on "internal control failures" means that a CISO who authorizes the deployment of an unstoppable agent is making a material omission in their security reporting.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The concentrated liability of the C-Suite means that the "Black Box" is a confession of lack of oversight. When the regulator asks "Why did you let the agent delete the entire 2025 financial record?", the answer "We didn't have a way to stop it in time" will lead to an immediate finding of negligence. Under the EU AI Act, the "User" of a high-risk system has a duty to monitor and, where necessary, interrupt the system. Failing to provide that interruption capability is a violation of the law.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Liability Escalation
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                A simple error becomes a million-dollar fine in minutes. A million-dollar fine becomes a billion-dollar catastrophe in an hour. If you can't stop the agent, you are responsible for the entire bill.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This concentration of liability means that the "Kill Switch" is not just a technical feature—it is a legal necessity for the personal protection of every executive in the organization.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Cryptographic Intervention Protocols",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To solve the problem of runaway agents, we must build a *Cryptographic Control Plane*. This requires a three-tier intervention framework that ensures every stop is fast, secure, and auditable.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> 1. Signed Kill-Signals
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every "Stop" command must be cryptographically signed by an authorized human using a hardware-bound key. This prevents "Denial of Service" attacks on the agent itself.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Timer className="h-4 w-4 text-teal-500" /> 2. Rate-Limiting Gates
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Automatically slow down or suspend agent operations if decision volume or "Risk Score" exceeds a predefined threshold. This is an "Automated Circuit Breaker."
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> 3. Immutable Intervention
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The hash of every "Stop" and "Restart" event must be anchored to the Truth Layer. This creates a provable record for regulators that intervention was timely.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework turns the "Runaway Agent" into a "Governed Actor." It allows the organization to enjoy the benefits of AI speed while retaining the safety of a human-controlled "Force Stop."
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Building the Circuit Breakers",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing a Cryptographic Kill Switch is a four-stage process that aligns your technical architecture with your legal obligations:
          </p>
          <div className="space-y-4">
            {[
              { step: "Phase I: Risk-Point Identification", action: "Identify every 'Autonomous Decision Point' where an agent can affect PII, finances, or security. These are your 'Circuit Breaker' points." },
              { step: "Phase II: The Control Sidecar", action: "Deploy a control sidecar that sits between the agent and the application. This sidecar listens for the 'Signed Stop' signal and physically severs the agent's API access." },
              { step: "Phase III: Cryptographic Witnessing", action: "Integrate Halogate's Truth Layer to anchor intervention events. Ensure that every 'Stop' command is tied to a specific authorized identity." },
              { step: "Phase IV: Continuity Drills", action: "Regularly 'Red-Team' your kill switches by triggering them during live operations (using dry-run data) to verify the response time and the audit trail." },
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
            By following this path, you transform your AI agents from liabilities into governed assets.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Safety as the Ultimate Feature",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the autonomous stack of 2026, the most valuable feature of an AI system is not its speed—it is its safety. An AI agent that cannot be stopped is a ticking time bomb for your corporate integrity.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The kill switch is the physical manifestation of your fiduciary duty. It is the proof that you are in control. Don't wait for the first cascading failure to find the "Off" button. Build it now, anchor it to the truth, and protect your organization from the risks of unsupervised autonomy.
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-bold">
            Governed intelligence is the only intelligence that survives the audit.
          </p>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                <Power className="h-6 w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">Kill Switch</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">EU AI Act</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">DORA</Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Kill Switches for Agents: Why Every Automated GRC System Needs a Hard Stop"
      subtitle="An AI agent that cannot be stopped is not a compliance tool — it's a liability waiting to escalate."
      author="Geoffrey Madu"
      date="March 2026"
      category="AI Governance"
      readTime="18 min read"
      abstract="As AI agents move from advisory roles to autonomous decision-making in GRC, the potential for systemic failure increases. Whether due to hallucination, data poisoning, or unanticipated edge cases, an autonomous agent can rapidly propagate errors across an entire control environment before human operators can intervene. This whitepaper examines the necessity of agent 'kill switches' in highly regulated environments. We analyze types of kill switches (rate limiting, circuit breakers, hard stops) and their alignment with the EU AI Act and GDPR Article 22. We also provide technical guidance on implementing cryptographically verifiable kill switch activation and resumption protocols to ensure that intervention is both effective and auditable."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
