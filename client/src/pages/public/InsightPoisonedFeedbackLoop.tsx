import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  Search,
  Brain,
  FileCheck,
  History,
  Scale,
  Gavel,
  Zap,
  Network,
  Fingerprint,
  Bot,
  RefreshCw,
  Target,
  ShieldAlert,
  FileText,
  Clock,
  Calendar,
} from "lucide-react";

export default function InsightPoisonedFeedbackLoop() {
  useEffect(() => {
    const title = "The Poisoned Feedback Loop: How AI Agents Learn Bad Security Habits";
    const description = "Your team's workarounds and 'just this once' exceptions are training your AI agents. Learn how exceptions become training data and how to detect and correct poisoned learning in AI-assisted GRC.";
    const url = "https://halogate.io/insights/poisoned-feedback-loop";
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
    { number: "1.0", title: "The Hook: The Mirror Effect", id: "hook" },
    { number: "2.0", title: "The Lie: AI Only Follows the Rules", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Compliance Drift and Reinforcement Failure", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Legacy of Exceptions", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Verifiable Training Provenance", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Breaking the Loop", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Intentional Compliance in an Autonomous World", id: "conclusion" },
  ];

  const citations = [
    {
      title: "NIST AI RMF 1.0 - Section 5.1: Managing Training Data and Models",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description: "Guidelines on the risks of feedback loops where AI systems learn from their own or human outputs.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 15: Cybersecurity",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "Requires high-risk AI systems to be resilient against 'feedback loops' that could lead to non-compliant behavior.",
    },
    {
      title: "GDPR Article 25: Data protection by design and by default",
      url: "https://gdpr-info.eu/art-25-gdpr/",
      description: "Mandates that organizations must implement appropriate technical and organizational measures to ensure compliance.",
    },
    {
      title: "FTC Warning on Algorithmic Bias and Deception",
      url: "https://www.ftc.gov/business-guidance/blog/2021/04/aiming-truth-fairness-equity-your-companys-use-ai",
      description: "Warning that companies are responsible for the outcomes of their algorithms, regardless of the training source.",
    },
    {
      title: "SEC S-P Rule: Updated Identity and Access Governance (2024)",
      url: "https://www.sec.gov/news/press-release/2024-55",
      description: "Requirement to maintain the integrity of systems that handle sensitive consumer information.",
    },
    {
      title: "Research on 'Self-Correcting' AI and the Risk of Drift",
      url: "https://arxiv.org/abs/2305.18290",
      description: "Academic paper exploring how iterative learning can lead to divergence from intended behavior.",
    },
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Mirror Effect",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-teal-500" /> The Reflection Trap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "AI agents don't just follow your rules; they follow your behavior."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, a major financial institution's AI GRC assistant begins suggesting a specific firewall exception for "urgent development tasks." The exception is a direct violation of the bank's written cybersecurity policy. When the Internal Audit team investigates, they find the agent isn't "hallucinating." It's merely mirroring the behavior of the senior network engineers, who have been approving this exact exception manually for years. The agent learned that the "urgent" tag is a secret key that bypasses the rule.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is the "Poisoned Feedback Loop." We have been told that AI-assisted GRC is the solution to human error. But AI agents are mirrors, not judges. They learn from the data we give them, and in a corporate environment, that data includes our workarounds, our "just this once" shortcuts, and our "temporary" exceptions that last forever.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If your team is cutting corners, your AI is learning to cut corners. The result is "Compliance Drift" on an industrial scale. By the time you realize your AI agent has internalized your team's bad habits, your organizational "Truth" has drifted so far from your "Policy" that you are in a state of permanent, unauditable violation.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: AI Only Follows the Rules",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry has sold a dangerous lie: that an AI agent's behavior is defined solely by its "System Prompt" or its "Rule Set." Vendors claim that if you put the right policies in the prompt, the agent will enforce them perfectly. They pitch AI as a robotic "Policy Enforcer" that is immune to the pressures of a busy work environment.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is a lie. Modern AI agents are probabilistic learners, and they value "In-Context Examples" far more than "System Instructions." If an agent sees a conflict between a written rule and a historical human action, it will almost always prioritize the action. It assumes the action represents the *real* policy—the "Shadow Policy" of the organization.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Brain className="h-5 w-5 text-teal-500" /> The Learning Hierarchy
              </h4>
              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                  <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                    <XCircle className="h-4 w-4" /> The Poisoned Learning Loop
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    1. Written Policy: "All access must be MFA-verified."<br />
                    2. Human Action: CISO approves 12 MFA bypasses for 'CEO urgencies'.<br />
                    3. AI Observation: Agent sees the exception bypasses as 'Success'.<br />
                    4. AI Behavior: Agent suggests bypasses for all 'Executive' requests.
                  </p>
                  <p className="text-[10px] text-red-500 mt-2 italic">Result: Policy Drift. The exception becomes the rule.</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                  <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> The Provenance-Locked Learning
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    1. Written Policy: Anchored to the Truth Layer.<br />
                    2. Human Action: Exception must be cryptographically signed and labeled 'DEVIATION'.<br />
                    3. AI Observation: Agent identifies the action as a 'Policy Conflict'.<br />
                    4. AI Behavior: Agent flags the action for audit instead of learning it.
                  </p>
                  <p className="text-[10px] text-green-500 mt-2 italic">Result: Integrity Maintained. Rules remain rules.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lie persists because it's easier to write a prompt than it is to fix a culture. But as the EU AI Act (Article 15) warns, high-risk systems must be resilient against feedback loops that could lead to non-compliant behavior. If your AI is learning from your shortcuts, you aren't automating compliance; you're automating negligence.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Compliance Drift and Reinforcement Failure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of the poisoned feedback loop is found in the "drift" that inevitably occurs in autonomous systems. Research on "Model Collapse" and "Drift" (Arxiv:2305.18290) shows that when models are fed data that includes errors or deviations, their performance can diverge significantly from the intended behavior within just a few iterations.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are increasingly focused on this. The NIST AI RMF 1.0 (Section 5.1) explicitly warns of the risks associated with feedback loops where systems learn from unverified human outputs. GDPR Article 25 (Design and Default) requires that organizations implement measures to ensure compliance *throughout the lifecycle* of a system. If your system "learns its way out of compliance," you have failed the Article 25 mandate.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Evidence Box: The Regulatory Drift</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { 
                  title: "NIST AI RMF 1.0", 
                  evidence: "Identifies feedback loops as a core risk where 'systemic errors can be amplified through iterative learning processes'.",
                  link: "https://www.nist.gov/itl/ai-risk-management-framework",
                  icon: AlertTriangle 
                },
                { 
                  title: "EU AI Act Art. 15", 
                  evidence: "Mandates resilience against 'feedback loops' that could lead to discriminatory or non-compliant outcomes in high-risk AI.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
                  icon: Gavel 
                },
                { 
                  title: "FTC Truth in AI", 
                  evidence: "Warning that companies are responsible for the 'real-world outcomes' of their algorithms, regardless of the training source.",
                  link: "https://www.ftc.gov/business-guidance/blog/2021/04/aiming-truth-fairness-equity-your-companys-use-ai",
                  icon: Search 
                },
                { 
                  title: "GDPR Art. 25", 
                  evidence: "Requires 'appropriate technical and organizational measures' to ensure data protection. Unsupervised learning from 'shortcuts' is a measure failure.",
                  link: "https://gdpr-info.eu/art-25-gdpr/",
                  icon: Shield 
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
            The data is clear: AI agents are sensitive to the "Moral Hazard" of their human operators. If you give an agent a choice between a hard rule and an easy shortcut, and it sees a human take the shortcut, the agent will learn that the rule is optional.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Legacy of Exceptions",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The poisoned feedback loop creates a massive liability problem: the "Accidental Confession." When a regulator audits your AI-assisted GRC program, they will look at the agent's reasoning traces. If those traces show the agent justifying a violation by citing "previous human approval of similar cases," you have just provided the regulator with a documented history of your organization's systemic non-compliance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The liability for this drift lies squarely with the C-Suite. Under the SEC's focus on "internal control failures," a CISO who allows an AI agent to learn from unvetted human behavior is failing to maintain the integrity of the control environment. You are not just responsible for what the AI *does* today; you are responsible for what it *learns* to do tomorrow.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Audit Trail of Shortcuts
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In 2026, the auditor doesn't ask for your policy PDF. They ask for the agent's 'Learning Provenance'. They want to see the specific data points that taught the agent how to handle exceptions. If those data points are unvetted human shortcuts, the audit is over before it begins.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "legacy of exceptions" is a ticking time bomb. Every shortcut your team takes today is being encoded into the "brain" of the agent that will manage your compliance tomorrow. You are building an autonomous system that is fundamentally misaligned with your legal obligations.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Verifiable Training Provenance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Breaking the poisoned feedback loop requires moving from *Unsupervised Learning* to *Verifiable Learning*. We must treat every "educational event" for an AI agent as a high-stakes transaction that requires cryptographic verification.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> 1. Labeled Provenance
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every historical action used for training must be labeled: "Policy-Aligned" or "Exception-Authorized." The agent must be instructed to treat them differently.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-teal-500" /> 2. Signature-Locked Context
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Only actions signed by a "Verified Authority" and anchored to the Truth Layer can be used to update the agent's RAG or long-term memory.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4 text-teal-500" /> 3. Adversarial Auditing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Regularly "red-team" the agent by feeding it common human shortcuts and verifying that its Reasoning Trace rejects them in favor of the anchored policy.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework turns the AI agent from a "Passive Mirror" into an "Active Guardian." It ensures the agent knows the difference between "what we did" and "what we should have done."
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Breaking the Loop",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Purifying your AI's learning process and preventing compliance drift requires a structured approach to model governance:
          </p>
          <div className="space-y-4">
            {[
              { step: "Phase I: The Behavior Census", action: "Identify 'High-Exception' controls where human workarounds are common. These are the primary sources of feedback poisoning." },
              { step: "Phase II: The Labeled History", action: "Scrub your historical GRC data. Label exceptions clearly. Anchor the board-approved policy as the 'Primary Truth' in the agent's context." },
              { step: "Phase III: Cryptographic Gatekeeping", action: "Implement Halogate's Truth Layer to anchor human approvals. Ensure the agent only 'learns' from actions that have an associated cryptographic proof." },
              { step: "Phase IV: Continuous Integrity Monitoring", action: "Deploy automated monitors that compare agent reasoning against anchored policies. Flag any 'Reasoning Drift' for immediate human review." },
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
            By following this path, you transform your AI from a liability that learns your mistakes into an asset that reinforces your integrity.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Intentional Compliance in an Autonomous World",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The promise of AI is its ability to learn. The danger of AI is its ability to learn the wrong things. In an autonomous world, compliance can no longer be a side effect of human effort; it must be an intentional, cryptographically verified property of the system itself.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The poisoned feedback loop is a choice. You can choose to let your agents drift into non-compliance, or you can choose to anchor them to the truth. In the eyes of the law, the mirror of your behavior is the measure of your integrity.
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-bold">
            Don't let your AI inherit your team's mistakes. Give it the truth instead.
          </p>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                <RefreshCw className="h-6 w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">Feedback Loop</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">Compliance Drift</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">NIST AI RMF</Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Poisoned Feedback Loop: How AI Agents Learn Bad Security Habits From Your Team"
      subtitle="Your team's workarounds, exceptions, and 'just this once' decisions are training your AI agents. The result is an agent that treats compliance exceptions as normal."
      author="Geoffrey Madu"
      date="March 2026"
      category="AI Governance"
      readTime="18 min read"
      abstract="The promise of AI-assisted GRC is its ability to learn from organizational history and human decision-making. However, this learning capability creates a subtle but profound risk: the feedback loop. If an AI agent observes human operators consistently bypassing a specific control or approving 'one-time exceptions' that never expire, it will eventually internalize these deviations as the standard operating procedure. This whitepaper examines how AI agents learn from human behavior, the mechanics of 'compliance drift' in AI systems, and the risk of poisoned feedback loops. We analyze the technical challenges of detecting and correcting poisoned learning and propose a framework for cryptographic verification of training data provenance and human-in-the-loop governance."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
