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
  Database,
  Target,
  ShieldAlert,
  FileText,
  Clock,
  Calendar,
} from "lucide-react";

export default function InsightAgenticDataPoisoning() {
  useEffect(() => {
    const title = "Agentic Data Poisoning: How One Bad Memory Corrupts Your Entire GRC Status";
    const description = "AI agents learn from your data. If that data is wrong — intentionally or accidentally — your compliance decisions are built on a poisoned foundation. Learn how to detect and mitigate agentic data poisoning.";
    const url = "https://halogate.io/insights/agentic-data-poisoning";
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
    { number: "1.0", title: "The Hook: The Trojan in the Knowledge Base", id: "hook" },
    { number: "2.0", title: "The Lie: RAG is a Security Layer", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Poisoning Vectors and Compliance Collapse", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Poisoned Decision Record", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Cryptographic Data Provenance", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Purifying the Memory", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Integrity as a Prerequisite for Intelligence", id: "conclusion" },
  ];

  const citations = [
    {
      title: "OWASP Top 10 for LLM Applications: LLM03 - Training Data Poisoning",
      url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
      description: "Identifies data poisoning as a critical risk where malicious data is used to corrupt model behavior.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 10: Data and data governance",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "Requires high-risk AI systems to use high-quality training, validation, and testing data.",
    },
    {
      title: "NIST AI RMF 1.0 - Taxonomy of AI Risks: Poisoning and Evasion",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description: "Classifies data poisoning as a core threat to the security and trustworthiness of AI systems.",
    },
    {
      title: "FTC Enforcement on AI Deception: The 'Truth in AI' Mandate",
      url: "https://www.ftc.gov/business-guidance/blog/2023/02/keep-your-ai-claims-check",
      description: "Warning that deceptive claims about AI performance, including its 'truthfulness,' can lead to enforcement.",
    },
    {
      title: "Microsoft Research: Adversarial Machine Learning and Data Poisoning",
      url: "https://www.microsoft.com/en-us/research/publication/adversarial-machine-learning-industry-perspectives/",
      description: "Academic and industry perspective on the real-world impact of adversarial attacks on ML models.",
    },
    {
      title: "GDPR Article 5(1)(d): The Accuracy Principle",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description: "Requires that personal data must be accurate and, where necessary, kept up to date.",
    },
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Trojan in the Knowledge Base",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Integrity Crisis
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The integrity of an AI decision is only as strong as the provenance of the data that informed it."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, an autonomous compliance agent for a global bank approves a high-value transaction that bypasses several sanctions-screening protocols. The audit shows the agent cited a "Regulatory Guidance Memo" found in the internal GRC knowledge base. The problem? That memo was a sophisticated forgery, injected into the RAG (Retrieval-Augmented Generation) pipeline by an attacker three weeks earlier. The agent followed its instructions perfectly; it simply learned from a lie.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is "Agentic Data Poisoning." We have spent years worrying about AI "hallucinations"—where the model makes things up. We are now facing something far more dangerous: AI "indoctrination"—where the model correctly processes incorrect information. When your AI agents are responsible for billion-dollar compliance decisions, one bad memory doesn't just cause a bug; it corrupts your entire GRC status.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The status quo of "data lakes" and "vector stores" is a security nightmare. We are pouring unverified data into the "brains" of our autonomous agents and expecting them to magically filter the truth from the noise. In the eyes of a regulator, a poisoned AI decision is indistinguishable from intentional fraud. If you can't prove the provenance of the data your AI uses, you can't prove your compliance.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: RAG is a Security Layer",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry has been told a convenient lie: that RAG (Retrieval-Augmented Generation) is a solution to the "AI Truth" problem. Vendors claim that by grounding the AI in your "private corporate data," you eliminate hallucinations and ensure compliance. They pitch RAG as a grounding mechanism—a way to keep the AI on the straight and narrow.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is a lie. RAG is not a security layer; it is an attack vector. RAG simply moves the trust problem from the "model" to the "data source." If your data source is unverified, RAG actually *increases* your risk by providing a direct, high-trust path for malicious information to enter the AI's decision-making context. An agent will trust a poisoned PDF in your vector store more than its own base training.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Database className="h-5 w-5 text-teal-500" /> The RAG Poisoning Path
              </h4>
              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                  <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                    <XCircle className="h-4 w-4" /> The Unverified RAG Loop
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    1. Attacker uploads a "Policy Clarification" to a shared drive.<br />
                    2. RAG pipeline automatically indexes the document.<br />
                    3. AI Agent retrieves the document as a "Fact."<br />
                    4. AI Agent executes a non-compliant action based on the "Fact."
                  </p>
                  <p className="text-[10px] text-red-500 mt-2 italic">Result: Successful Poisoning. Zero detection by SIEM.</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                  <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> The Provenance-Locked Loop
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    1. Document must be cryptographically signed by an Authorizing Officer.<br />
                    2. RAG pipeline verifies the signature and anchor hash.<br />
                    3. Agent only retrieves documents with valid, current signatures.<br />
                    4. Poisoned documents are rejected at the retrieval stage.
                  </p>
                  <p className="text-[10px] text-green-500 mt-2 italic">Result: Integrity Assured. Math-based defense.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lie persists because verifying data is hard. It requires a structural change to how we store and manage corporate knowledge. But as the EU AI Act (Article 10) makes clear, high-risk systems must use "high-quality" data that is "subject to appropriate data governance." Unverified RAG is, by definition, a failure of data governance.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Poisoning Vectors and Compliance Collapse",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of agentic data poisoning is mounting in adversarial machine learning research. The OWASP Top 10 for LLM Applications (LLM03) explicitly identifies "Training Data Poisoning" as a critical risk. Research into "Prompt Injection via RAG" shows that an attacker doesn't even need to compromise the model; they just need to compromise one document that the model reads.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            From a regulatory perspective, GDPR Article 5(1)(d) (The Accuracy Principle) mandates that personal data must be accurate. If an AI agent makes a decision based on poisoned data, the organization has violated this principle. The FTC's warning on "AI Deception" (February 2023) makes it clear that firms are liable for the "truthfulness" of their AI systems. If your system is susceptible to poisoning, your claims of "AI-driven accuracy" are deceptive.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Poisoning Evidence matrix</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { 
                  title: "OWASP LLM03", 
                  evidence: "Poisoning can be achieved via indirect prompt injection—hiding malicious instructions in text the AI is expected to process.",
                  link: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
                  icon: ShieldAlert 
                },
                { 
                  title: "EU AI Act Art. 10", 
                  evidence: "Requires 'data governance and management practices' for training and testing data, specifically focusing on data provenance and quality.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
                  icon: Gavel 
                },
                { 
                  title: "NIST AI RMF", 
                  evidence: "Identifies 'Poisoning' as a core threat that can degrade system performance and lead to catastrophic security failures.",
                  link: "https://www.nist.gov/itl/ai-risk-management-framework",
                  icon: Search 
                },
                { 
                  title: "GDPR Art. 5(1)(d)", 
                  evidence: "Mandates accuracy. Poisoned AI outputs are inherently inaccurate, creating a systematic violation of the data protection framework.",
                  link: "https://gdpr-info.eu/art-5-gdpr/",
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
            The technical evidence is undeniable: an AI agent is a "high-trust consumer." It trusts its context. If you don't secure that context, you are essentially leaving your GRC logic open to anonymous community editing.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Poisoned Decision Record",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Agentic Data Poisoning creates a unique liability problem: the "Legal Hallucination." When an agent makes a decision based on poisoned data, it will provide a reasoning trace that *looks* compliant but is based on a false premise. If a regulator asks for the justification of an action, and you provide a reasoning trace that cites a forged document, you have just handed them a confession of "Lack of Supervision."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's focus on "internal control failures" means that CISOs are liable for the *provenance* of the data that drives their controls. If your compliance dashboard shows 100% green while your AI agents are being fed poisoned data, you are misrepresenting the state of the organization. Under the EU AI Act, the "Provider" and "User" of high-risk systems have a joint responsibility to ensure data quality. You cannot outsource the "Truth" to a SaaS provider.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The Provenance Gap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In 2026, the question for every Innovation Officer is: "Can you prove that this document, which the AI used to approve this $50M transfer, was actually written by the General Counsel? Or was it just in the folder?"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This isn't just a security breach; it's a corporate governance collapse. If your AI agents can be "talked into" non-compliance via a poisoned PDF, your internal controls do not exist. They are an illusion.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Cryptographic Data Provenance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To stop agentic data poisoning, we must move from *Open Knowledge Bases* to *Provenanced Knowledge Networks*. We must treat every byte of data ingested by an AI agent as a "Security Event" that requires verification.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> 1. Authoritative Signing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every policy, memo, and instruction must be cryptographically signed by an authorized human using a hardware-bound key. No signature, no ingestion.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Network className="h-4 w-4 text-teal-500" /> 2. Immutable Anchoring
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The hash of every verified document must be anchored to a public or permissioned ledger (the Truth Layer). This prevents retroactive tampering.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-teal-500" /> 3. Verification-at-Retrieval
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The agent's retrieval engine (RAG) must perform a real-time check against the Truth Layer for every document it retrieves. Poisoned data is discarded at the "gate."
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework turns your AI agent into an "Informed Skeptic." It no longer trusts data because it's in the database; it trusts data because it can see the cryptographic proof of its origin.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Purifying the Memory",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Purifying your AI's memory and protecting it from future poisoning requires a structural shift in your data pipeline:
          </p>
          <div className="space-y-4">
            {[
              { step: "Phase I: The Knowledge Audit", action: "Identify every data source fed into your AI RAG pipelines. Catalog who can edit these sources and what verification (if any) currently exists." },
              { step: "Phase II: Cryptographic Signing", action: "Implement a 'Sign-to-Publish' workflow for all critical documents. Deploy hardware-bound keys to Legal, Compliance, and Executive teams." },
              { step: "Phase III: Truth-Gated Retrieval", action: "Update your RAG retrieval logic to include a 'Provenance Check.' The agent must verify the document's hash and signature against Halogate's Truth Layer before using it." },
              { step: "Phase IV: Semantic Monitoring", action: "Implement automated 'Agentic Drift' detection that flags when an agent's reasoning starts to deviate from the verified policy base." },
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
            By the end of Phase IV, your AI agents are no longer just "learning"; they are "verifying." You have transformed a vulnerability into a competitive advantage.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Integrity as a Prerequisite for Intelligence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Intelligence without integrity is just a faster way to make mistakes. In the agentic era, data poisoning is the most sophisticated threat we face, because it attacks the very foundation of the AI's understanding of the world.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Right to be Forgotten" and the "Duty of Accuracy" cannot be met by systems that can be talk into non-compliance by an anonymous PDF. The only defense is a Cryptographic Truth Layer that ensures your AI agents only listen to the voices you have authorized.
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-bold">
            If you don't secure the memory, you don't secure the agent.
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
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">Data Poisoning</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">RAG Security</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">EU AI Act</Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Agentic Data Poisoning: How One Bad Memory Corrupts Your Entire GRC Status"
      subtitle="AI agents learn from your data. If that data is wrong — intentionally or accidentally — your compliance decisions are built on a poisoned foundation."
      author="Geoffrey Madu"
      date="March 2026"
      category="AI Governance"
      readTime="18 min read"
      abstract="As organizations increasingly deploy AI agents for GRC (Governance, Risk, and Compliance) automation, a new class of threat has emerged: Agentic Data Poisoning. Unlike traditional data corruption, which may cause a system to crash, agentic poisoning subtly alters the AI's understanding of reality, leading to systematically flawed compliance decisions that appear legitimate. This whitepaper explores the mechanics of agentic data poisoning, focusing on the vulnerabilities in Retrieval-Augmented Generation (RAG) and long-term agent memory. We analyze attack vectors, propagation through agent chains, and the impact on automated GRC. Finally, we propose a framework for cryptographic data provenance to ensure that AI agents only learn from verified, authentic sources."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
