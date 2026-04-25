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
} from "lucide-react";

export default function InsightAgenticDataPoisoning() {
  useEffect(() => {
    const title =
      "Taxonomy of Knowledge-Base Poisoning: RAG Architecture as an Extended Attack Surface";
    const description =
      "An analytical framework for identifying and mitigating data poisoning vectors in Retrieval-Augmented Generation (RAG) systems for AI agents.";
    const url = "https://halogate.io/insights/agentic-data-poisoning";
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
      title: "The Convergence of Agentic Autonomy and Data Integrity",
      id: "convergence",
    },
    {
      number: "2.0",
      title: "RAG Architecture: The Shift from Model to Context Trust",
      id: "rag-architecture",
    },
    { number: "3.0", title: "Taxonomy of Knowledge-Base Poisoning Vectors", id: "taxonomy" },
    {
      number: "4.0",
      title: "Regulatory Frameworks: EU AI Act Article 10 and GDPR Accuracy",
      id: "regulatory-frameworks",
    },
    { number: "5.0", title: "The Liability of the Poisoned Context", id: "liability" },
    {
      number: "6.0",
      title: "Cryptographic Provenance as a Mitigation Framework",
      id: "mitigation-framework",
    },
    { number: "7.0", title: "Implementation: Anchoring the Knowledge Base", id: "implementation" },
    {
      number: "8.0",
      title: "Verification Methodologies for Agentic Ingestion",
      id: "verification",
    },
    {
      number: "9.0",
      title: "The Sullivan Precedent and Data Governance",
      id: "sullivan-precedent",
    },
    {
      number: "10.0",
      title: "Future Outlook: Self-Healing Knowledge Networks",
      id: "future-outlook",
    },
  ];

  const citations = [
    {
      title: "OWASP Top 10 for LLM Applications: LLM03 - Training Data Poisoning",
      url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
      description:
        "Identifies data poisoning as a critical risk where malicious data is used to corrupt model behavior.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Article 10: Data and data governance",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description:
        "Requires high-risk AI systems to use high-quality training, validation, and testing data.",
    },
    {
      title: "NIST AI RMF 1.0 - Taxonomy of AI Risks: Poisoning and Evasion",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description:
        "Classifies data poisoning as a core threat to the security and trustworthiness of AI systems.",
    },
    {
      title: "FTC Enforcement on AI Deception: The 'Truth in AI' Mandate",
      url: "https://www.ftc.gov/business-guidance/blog/2023/02/keep-your-ai-claims-check",
      description:
        "Warning that deceptive claims about AI performance, including its 'truthfulness,' can lead to enforcement.",
    },
    {
      title: "Microsoft Research: Adversarial Machine Learning and Data Poisoning",
      url: "https://www.microsoft.com/en-us/research/publication/adversarial-machine-learning-industry-perspectives/",
      description:
        "Academic and industry perspective on the real-world impact of adversarial attacks on ML models.",
    },
    {
      title: "GDPR Article 5(1)(d): The Accuracy Principle",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Requires that personal data must be accurate and, where necessary, kept up to date.",
    },
  ];

  const sections = [
    {
      id: "convergence",
      number: "1.0",
      title: "The Convergence of Agentic Autonomy and Data Integrity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition from passive large language models (LLMs) to autonomous AI agents
            represents a fundamental shift in the enterprise technology stack. While models respond
            to prompts, agents execute workflows, interact with APIs, and make decisions that have
            material consequences for organizational compliance and security. This shift
            necessitates a re-evaluation of data integrity, specifically within the context of
            Retrieval-Augmented Generation (RAG) systems.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Data poisoning, once a concern primarily for the training phase of machine learning
            models, has evolved. In the agentic era, the knowledge base—the set of documents,
            policies, and real-time data retrieved by the agent—becomes the primary attack surface.
            This is what we define as "Agentic Data Poisoning": the intentional or accidental
            corruption of an agent's retrieval context to induce non-compliant or insecure behavior.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Brain className="h-5 w-5 text-teal-500" /> The Integrity Paradox
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The intelligence of an autonomous agent is a function of its training, but its
                reliability is a function of its context."
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                — Geoffrey Madu, Founder & CEO, Halogate
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As organizations integrate AI agents into governance, risk, and compliance (GRC)
            workflows, the provenance of the data informing those agents becomes as critical as the
            logic of the code itself. A single corrupted document in a vector store can lead to a
            cascade of non-compliant decisions, effectively bypassing traditional internal controls.
          </p>
        </div>
      ),
    },
    {
      id: "rag-architecture",
      number: "2.0",
      title: "RAG Architecture: The Shift from Model to Context Trust",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Retrieval-Augmented Generation (RAG) has become the de facto standard for grounding AI
            agents in private corporate knowledge. By providing the model with relevant context at
            inference time, RAG reduces hallucinations and enables the use of up-to-date
            information. However, from a security perspective, RAG introduces a significant
            vulnerability: it shifts the trust boundary from the model provider to the internal data
            management infrastructure.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a traditional LLM interaction, the "truth" is static, embedded in the model's weights
            during training. In a RAG-enabled agent, the "truth" is dynamic and retrieved from an
            external knowledge base. If an attacker can inject a malicious document into that
            knowledge base—or if a legitimate document is updated with incorrect information—the
            agent's reasoning is fundamentally compromised.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-teal-500" /> Traditional Trust Model
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Trust is concentrated in model weights.</li>
                  <li>• Security focus: Prompt injection prevention.</li>
                  <li>• Governance: Model versioning and bias checks.</li>
                  <li>• Failure mode: Hallucination.</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Database className="h-4 w-4 text-teal-500" /> RAG-Agent Trust Model
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Trust is distributed across the knowledge base.</li>
                  <li>• Security focus: Context provenance and data integrity.</li>
                  <li>• Governance: Ingestion pipelines and vector store security.</li>
                  <li>• Failure mode: Indoctrination (Poisoning).</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The RAG architecture, while powerful, effectively creates an unverified "side-channel"
            for instructions and facts. AI agents, designed to be helpful and context-aware, will
            often prioritize retrieved documents over their base instructions, making them highly
            susceptible to well-crafted, poisoned inputs within their retrieval window.
          </p>
        </div>
      ),
    },
    {
      id: "taxonomy",
      number: "3.0",
      title: "Taxonomy of Knowledge-Base Poisoning Vectors",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To effectively mitigate agentic data poisoning, we must first categorize the vectors
            through which it occurs. Our research identifies three primary categories of
            knowledge-base poisoning in RAG systems:
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                01
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Direct Ingestion Poisoning
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Attackers with access to internal storage (SharePoint, S3, etc.) upload forged
                  documents or modify existing ones. The RAG pipeline automatically indexes these
                  changes, providing the agent with malicious facts or instructions.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                02
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Indirect Prompt Injection via RAG
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Attackers place malicious text in external data sources that the RAG system is
                  likely to crawl (e.g., public forums, partner documentation). When the agent
                  retrieves this text, it follows the embedded "hidden" instructions.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                03
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  Semantic Drift Poisoning
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  A subtle, long-term attack where a series of slightly modified documents are
                  ingested over time, gradually shifting the agent's "understanding" of a policy or
                  regulation toward a non-compliant state.
                </p>
              </div>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Each of these vectors exploits the same fundamental weakness: the RAG pipeline treats
            all ingested data as equally authoritative. Without a mechanism for verifying the
            provenance and integrity of each chunk of text, the agent remains an open target for
            manipulation.
          </p>
        </div>
      ),
    },
    {
      id: "regulatory-frameworks",
      number: "4.0",
      title: "Regulatory Frameworks: EU AI Act Article 10 and GDPR Accuracy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal implications of data poisoning are increasingly formalized in emerging
            regulatory frameworks. The EU AI Act (Regulation 2024/1689), specifically Article 10,
            mandates high standards for data governance in high-risk AI systems. It requires that
            training, validation, and testing data sets be "subject to appropriate data governance
            and management practices," which specifically include "examination in view of possible
            biases" and "data provenance."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the context of RAG-enabled agents, the knowledge base effectively serves as part of
            the validation and testing data environment. If an organization cannot demonstrate the
            provenance of its knowledge base, it is in direct violation of Article 10. Furthermore,
            GDPR Article 5(1)(d) (The Accuracy Principle) mandates that personal data be accurate
            and kept up to date. An AI agent making decisions based on poisoned PII is a failure of
            this principle, carrying significant fine potential.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Regulatory Collision Matrix</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "EU AI Act Art. 10",
                  requirement:
                    "Data sets must be 'relevant, representative, free of errors and complete.' Poisoning is a direct violation of error-free mandates.",
                  icon: Gavel,
                },
                {
                  title: "GDPR Art. 5(1)(d)",
                  requirement:
                    "The 'Accuracy' principle. Organizations are liable for inaccurate processing outcomes, regardless of the 'AI' excuse.",
                  icon: ShieldCheck,
                },
                {
                  title: "NIST AI RMF 1.0",
                  requirement:
                    "Classifies 'Poisoning' as a security threat. Requires 'robustness' and 'reliability' testing for adversarial inputs.",
                  icon: Search,
                },
                {
                  title: "FTC 'Truth in AI'",
                  requirement:
                    "Enforces against deceptive claims of AI performance. If a system is easily poisoned, 'safe and accurate' claims are deceptive.",
                  icon: Scale,
                },
              ].map((item) => (
                <Card
                  key={item.title}
                  className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
                >
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <item.icon className="h-4 w-4 text-teal-500" /> {item.title}
                    </h5>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{item.requirement}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "liability",
      number: "5.0",
      title: "The Liability of the Poisoned Context",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The liability associated with agentic data poisoning is not merely a technical failure;
            it is a corporate governance failure. When an AI agent makes a non-compliant decision
            due to a poisoned context, the organization is legally responsible for the outcome. The
            "Black Box" nature of many AI systems is no longer an acceptable defense. Regulators now
            require that organizations be able to explain the "why" behind an automated decision.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If the "why" is "the agent read a forged document," the liability flows directly to the
            officers responsible for internal controls. The SEC's increasing focus on "internal
            control over reporting" and "cybersecurity risk management" means that CISOs and CFOs
            must ensure the integrity of the data that informs their automated systems. A poisoned
            agent represents a fundamental breakdown in those controls.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-red-500" /> The Forensic Gap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                "In a post-poisoning audit, the failure to provide a cryptographically verifiable
                provenance trail for retrieved context is considered prima facie evidence of gross
                negligence."
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "mitigation-framework",
      number: "6.0",
      title: "Cryptographic Provenance as a Mitigation Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To mitigate agentic data poisoning, we propose a move from "Data Verification" to
            "Provenance Locking." This involves creating an immutable link between the data source
            and the agentic ingestion pipeline. The goal is to ensure that an agent only "knows"
            what has been explicitly authorized by a verified human or a trusted system.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Fingerprint className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2">1. Signing</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every document in the knowledge base must be cryptographically signed by an
                  authorized human key.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <Hash className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2">2. Anchoring</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Document hashes and signatures must be anchored to a public or permissioned ledger
                  for immutability.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <ShieldCheck className="h-10 w-10 text-teal-500 mx-auto mb-4" />
                <h5 className="font-bold text-gray-900 dark:text-white mb-2">3. Verification</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The RAG pipeline must verify the anchor and signature for every retrieved chunk
                  before it reaches the agent.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework transforms the knowledge base from a static repository into a "Dynamic
            Trust Network." It ensures that even if an attacker manages to modify a document in
            storage, the RAG system will reject it because the signature or the anchor hash will no
            longer match.
          </p>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "7.0",
      title: "Implementation: Anchoring the Knowledge Base",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing provenance locking requires an architectural adjustment to the standard RAG
            pipeline. Instead of a direct flow from storage to the vector store, we introduce an
            "Integrity Gateway."
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] p-8">
            <h4 className="font-bold text-gray-900 dark:text-white mb-6 text-center">
              The Provenance-Locked RAG Pipeline
            </h4>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-col items-center gap-2 p-4 border rounded-lg bg-teal-500/5">
                <Database className="h-6 w-6 text-teal-500" />
                <span className="text-[10px] font-mono">Storage (S3/SharePoint)</span>
              </div>
              <ArrowRight className="hidden md:block h-5 w-5 text-gray-400" />
              <div className="flex flex-col items-center gap-2 p-4 border rounded-lg bg-amber-500/5 border-amber-500/20">
                <ShieldAlert className="h-6 w-6 text-amber-500" />
                <span className="text-[10px] font-mono">Integrity Gateway (Verification)</span>
              </div>
              <ArrowRight className="hidden md:block h-5 w-5 text-gray-400" />
              <div className="flex flex-col items-center gap-2 p-4 border rounded-lg bg-blue-500/5 border-blue-500/20">
                <Binary className="h-6 w-6 text-blue-500" />
                <span className="text-[10px] font-mono">Vector Store (Pinecone/Milvus)</span>
              </div>
              <ArrowRight className="hidden md:block h-5 w-5 text-gray-400" />
              <div className="flex flex-col items-center gap-2 p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                <Target className="h-6 w-6 text-green-500" />
                <span className="text-[10px] font-mono">AI Agent (Inference)</span>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-6 italic text-center">
              Figure 1.0: Architectural overview of a provenance-locked RAG pipeline. The Integrity
              Gateway performs real-time ledger verification against Halogate's Truth Layer before
              data is committed to the vector store.
            </p>
          </Card>
        </div>
      ),
    },
    {
      id: "verification",
      number: "8.0",
      title: "Verification Methodologies for Agentic Ingestion",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The final stage of the framework is "Contextual Witnessing." This is the process of
            capturing and anchoring the exact set of documents used for a specific agentic decision.
            This provides a "Reasoning Proof" that can be produced during an audit to demonstrate
            that the agent's context was unpoisoned at the moment of execution.
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Chunk-Level Hashing
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Generate a unique hash for every chunk of text retrieved. This allows for granular
                  verification of specific citations within an agentic response.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Timestamped Metadata
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every retrieval event is timestamped and anchored, preventing "Antedating" or
                  retroactive alteration of the agent's knowledge state.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Zero-Knowledge Retrieval Proofs
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Optionally use ZK-proofs to demonstrate that an agent had access to a verified set
                  of policies without revealing the confidential contents of the policies
                  themselves.
                </p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "sullivan-precedent",
      number: "9.0",
      title: "The Sullivan Precedent and Data Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The case of <em>US v. Sullivan</em> (2022) established that a CISO can be held
            criminally liable for the active concealment of a security failure. In the context of
            agentic AI, the failure to implement integrity controls on the knowledge base could be
            viewed as a similar "willful blindness" or concealment. If a CISO knows that their AI
            agents are being fed unverified data from a wide variety of sources, they have a
            positive obligation to implement controls that mitigate the poisoning risk.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Data governance is no longer just about storage and classification; it is about
            "Operational Integrity." The CISO's role now includes the stewardship of the agentic
            context, ensuring that the "collective memory" of the organization remains uncorrupted
            and aligned with legal reality.
          </p>
        </div>
      ),
    },
    {
      id: "future-outlook",
      number: "10.0",
      title: "Future Outlook: Self-Healing Knowledge Networks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The next generation of GRC infrastructure will move beyond static verification toward
            "Self-Healing Knowledge Networks." These systems will not only verify provenance but
            will also use adversarial models to continuously "red-team" the knowledge base,
            identifying potential semantic drift or poisoning attempts before they can influence an
            agent's decision.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In this future, integrity is not a manual check; it is a fundamental property of the
            network protocol. Organizations that adopt these cryptographic frameworks today will be
            the only ones capable of deploying truly autonomous agents that can survive the scrutiny
            of a 2026-era regulatory audit.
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
                AI Governance
              </Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">
                RAG Security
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
      title="Taxonomy of Knowledge-Base Poisoning: RAG Architecture as an Extended Attack Surface"
      tagline="An analytical framework for identifying and mitigating data poisoning vectors in Retrieval-Augmented Generation (RAG) systems for AI agents."
      readTime="22 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          As enterprise AI transitions from simple chat interfaces to autonomous agents managing
          high-stakes GRC workflows, the retrieval context becomes the primary security boundary.
          This paper provides a technical taxonomy of agentic data poisoning vectors, analyzing how
          the RAG (Retrieval-Augmented Generation) architecture extends the corporate attack
          surface. We examine the regulatory implications under the EU AI Act and GDPR, and propose
          a cryptographic provenance framework for anchoring the organizational knowledge base to an
          immutable truth layer.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on adversarial machine learning research from OWASP and NIST, coupled with legal analysis of the EU AI Act (Regulation 2024/1689) and GDPR. Technical architecture diagrams assume a standard RAG pipeline integrated with a distributed ledger for provenance anchoring."
      ctaDemo={{
        title: "Secure Your Agentic Context",
        description:
          "Deploy Halogate's Integrity Gateway to protect your RAG pipelines from data poisoning.",
        url: "/request-demo",
        buttonText: "Schedule Technical Briefing",
      }}
      ctaSecondary={{
        text: "View RAG Security Specs",
        url: "/docs/ai-governance",
      }}
    />
  );
}
