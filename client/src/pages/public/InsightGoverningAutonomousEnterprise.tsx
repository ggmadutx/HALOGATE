import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  Eye,
  FileText,
  Fingerprint,
  Gavel,
  Key,
  Layers,
  Lock,
  Network,
  Scale,
  Shield,
  ShieldCheck,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightGoverningAutonomousEnterprise() {
  useEffect(() => {
    const title = "DAO Governance Frameworks: Legal Personhood and Liability";
    const description =
      "A research-based analysis of the evolving legal and technical frameworks for decentralized autonomous organizations (DAOs), covering liability models, multi-agent coordination governance, and the integration of traditional corporate governance standards.";
    const url = "https://halogate.io/insights/governing-autonomous-enterprise";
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
      title: "The Decentralization Paradox in Corporate Governance",
      id: "decentralization-paradox",
    },
    {
      number: "2.0",
      title: "Legal Personhood and Liability Models for DAOs",
      id: "legal-personhood",
    },
    {
      number: "3.0",
      title: "Taxonomy of Autonomous Governance Structures",
      id: "governance-taxonomy",
    },
    {
      number: "4.0",
      title: "Smart Contract Governance vs. Human Intervention",
      id: "contract-vs-human",
    },
    { number: "5.0", title: "The Non-Human Identity (NHI) Problem in DAOs", id: "nhi-problem" },
    {
      number: "6.0",
      title: "Accountability Frameworks for Multi-Agent Systems",
      id: "accountability-frameworks",
    },
    {
      number: "7.0",
      title: "Extending Traditional Controls: SOC 2 and ISO 27001",
      id: "extending-controls",
    },
    {
      number: "8.0",
      title: "Evidence and Auditability in Decentralized Environments",
      id: "evidence-auditability",
    },
    { number: "9.0", title: "The Future of the Autonomous Enterprise", id: "future-enterprise" },
  ];

  const citations = [
    {
      title: "The Wyoming Decentralized Unincorporated Nonprofit Association (DUNA) Act",
      url: "https://wyoleg.gov/2024/Enroll/SF0050.pdf",
      description:
        "Establishing a legal framework for DAOs to operate as legal entities without a central governing body.",
    },
    {
      title: "EU MiCA Regulation — Title V: Authorization of CASPs",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114",
      description:
        "Implications for decentralized protocols providing financial services within the EU.",
    },
    {
      title: "OECD Report on Corporate Governance and ESG in the Digital Age",
      url: "https://www.oecd.org/en/publications/2023-oecd-corporate-governance-factbook_d6514936-en.html",
      description:
        "Analyzing the impact of decentralized technologies on traditional corporate governance models.",
    },
    {
      title: "NIST IR 8406 — Cybersecurity Framework for Distributed Ledger Technology",
      url: "https://csrc.nist.gov/publications/detail/white-paper/2022/07/20/cybersecurity-framework-for-distributed-ledger-technology/final",
      description: "Proposed standards for securing decentralized and autonomous systems.",
    },
    {
      title: "IOSCO Report on Decentralized Finance (DeFi)",
      url: "https://www.iosco.org/library/pubdocs/pdf/IOSCOPD700.pdf",
      description:
        "Global regulatory perspective on the governance and risks associated with autonomous protocols.",
    },
  ];

  const sections = [
    {
      id: "decentralization-paradox",
      number: "1.0",
      title: "The Decentralization Paradox in Corporate Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Corporate governance has historically relied on the assumption of centralized
            decision-making. The emergence of Decentralized Autonomous Organizations (DAOs) and
            autonomous AI enterprises represents a fundamental challenge to this model. If a
            decision is made by a smart contract or a distributed network of token holders, who is
            legally and operationally responsible?
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "decentralization paradox" forces a choice: either force autonomous systems into
            traditional corporate structures (losing their efficiency and resilience) or evolve
            governance frameworks to accommodate decentralized decision-making.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> Research Framework
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "How can decentralized organizations maintain the rigor of enterprise compliance
                (SOC 2, ISO 27001) while preserving the core benefits of autonomous execution?"
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "legal-personhood",
      number: "2.0",
      title: "Legal Personhood and Liability Models for DAOs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Without recognized legal personhood, a DAO is often treated as a general partnership,
            exposing all token holders to unlimited personal liability for the organization's
            actions. New legislative frameworks, such as Wyoming's DUNA Act, are emerging to address
            this risk.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  The Partnership Risk
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Courts in jurisdictions like California have already ruled that DAO members can be
                  held jointly and severally liable for the organization's debts and legal
                  violations.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  The Corporate Wrapper
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The use of LLCs, Foundations, or Nonprofit Associations to provide a 'legal
                  shield' while maintaining decentralized voting mechanisms.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "governance-taxonomy",
      number: "3.0",
      title: "Taxonomy of Autonomous Governance Structures",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Not all autonomous enterprises are governed equally. We identify a taxonomy of
            structures based on the degree of decentralization and the role of human intervention.
          </p>
          <div className="space-y-4">
            {[
              {
                level: "Level 1: Rule-Based Automation",
                desc: "Deterministic smart contracts executing fixed logic (e.g., automated market makers).",
                icon: Zap,
              },
              {
                level: "Level 2: Token-Weighted Democracy",
                desc: "Governance decisions made via on-chain voting by token holders.",
                icon: Users,
              },
              {
                level: "Level 3: Delegated Autonomy",
                desc: "Voting power delegated to specialized sub-DAOs or expert councils.",
                icon: Gavel,
              },
              {
                level: "Level 4: Fully Autonomous Multi-Agent Systems",
                desc: "AI agents coordinating and executing governance decisions without direct human input.",
                icon: Network,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <item.icon className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm">{item.level}</h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "contract-vs-human",
      number: "4.0",
      title: "Smart Contract Governance vs. Human Intervention",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The tension between "Code is Law" and the need for human discretion is the defining
            challenge of autonomous governance. High-assurance systems must balance automated
            execution with the ability to intervene in cases of emergency or logical failure.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Governance Attack Vectors
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                Governance systems are vulnerable to 'governance attacks' where malicious actors
                acquire voting power to drain funds or alter protocol parameters.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-xs text-gray-600 dark:text-gray-400 flex gap-2">
                  <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5" />{" "}
                  <span>Implementation of 'Guardians' or 'Optimistic' governance delays.</span>
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 flex gap-2">
                  <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5" />{" "}
                  <span>Reputation-based voting systems to mitigate Sybil attacks.</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "nhi-problem",
      number: "5.0",
      title: "The Non-Human Identity (NHI) Problem in DAOs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an autonomous enterprise, actions are frequently taken by non-human identities
            (NHIs)—AI agents, bots, and smart contracts. Traditional Identity and Access Management
            (IAM) is structurally incapable of governing these entities.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Fingerprint className="h-5 w-5 text-teal-500" /> Agent Identity
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  How can a DAO verify that an agent is authorized to take a specific action?
                  Requirement for cryptographic identity certificates for all autonomous actors.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Key className="h-5 w-5 text-teal-500" /> Scope Enforcement
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Limiting agent access to the minimum necessary resources. Move from role-based
                  access to task-based, ephemeral permissions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "accountability-frameworks",
      number: "6.0",
      title: "Accountability Frameworks for Multi-Agent Systems",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When multiple agents coordinate to achieve a goal, accountability is distributed. We
            propose a "Recursive Accountability" model where setiap action can be traced back
            through the chain of delegation to a responsible human or legal entity.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5 p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-sm">
              <Scale className="h-4 w-4 text-teal-500" /> RACI Model for Decentralized Workflows
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-teal-500/20">
                    <th className="py-2 pr-4">Scenario</th>
                    <th className="py-2 px-2 text-center">Responsible</th>
                    <th className="py-2 px-2 text-center">Accountable</th>
                    <th className="py-2 px-2 text-center">Consulted</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-teal-500/10">
                    <td className="py-3 pr-4">Agent Execution</td>
                    <td className="py-3 px-2 text-center">AI Agent</td>
                    <td className="py-3 px-2 text-center">Protocol Owner</td>
                    <td className="py-3 px-2 text-center">Security Council</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">Governance Vote</td>
                    <td className="py-3 px-2 text-center">Token Holders</td>
                    <td className="py-3 px-2 text-center">DAO Foundation</td>
                    <td className="py-3 px-2 text-center">Legal Counsel</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: "extending-controls",
      number: "7.0",
      title: "Extending Traditional Controls: SOC 2 and ISO 27001",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Decentralized organizations are not exempt from the need for operational security.
            Frameworks like SOC 2 and ISO 27001 can be extended to govern autonomous systems via
            "control-by-control" mapping.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border border-gray-100 dark:border-white/5 space-y-2">
              <h5 className="font-bold text-sm text-gray-900 dark:text-white">
                SOC 2 CC6.1 - Logical Access
              </h5>
              <p className="text-xs text-gray-500">
                Traditional: Password/MFA. Autonomous: Multi-signature and cryptographically signed
                authorization tokens.
              </p>
            </div>
            <div className="p-4 rounded-lg border border-gray-100 dark:border-white/5 space-y-2">
              <h5 className="font-bold text-sm text-gray-900 dark:text-white">
                ISO 27001 A.12.4 - Logging
              </h5>
              <p className="text-xs text-gray-500">
                Traditional: Database logs. Autonomous: On-chain transaction records and
                hash-anchored decision audit trails.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "evidence-auditability",
      number: "8.0",
      title: "Evidence and Auditability in Decentralized Environments",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Auditability is the bedrock of governance. In an autonomous enterprise, evidence must be
            "machine-generated and human-readable." We present a framework for capturing governance
            evidence using zero-knowledge proofs (ZKP) and Merkle tree structures.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex flex-col items-center gap-2">
                  <Database className="h-10 w-10 text-teal-500" />
                  <span className="text-xs font-bold uppercase">On-Chain State</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-300 hidden md:block" />
                <div className="flex flex-col items-center gap-2">
                  <ShieldCheck className="h-10 w-10 text-teal-600" />
                  <span className="text-xs font-bold uppercase">ZK Proof of Compliance</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-300 hidden md:block" />
                <div className="flex flex-col items-center gap-2">
                  <FileText className="h-10 w-10 text-teal-500" />
                  <span className="text-xs font-bold uppercase">Auditor Report</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "future-enterprise",
      number: "9.0",
      title: "The Future of the Autonomous Enterprise",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The autonomous enterprise is not a theoretical construct; it is an emerging reality. As
            DAOs mature and AI agents become more deeply integrated into business processes, the
            organizations that thrive will be those that have implemented robust, verifiable
            governance frameworks.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we provide the tools and methodology to bridge the gap between
            decentralized innovation and enterprise-grade compliance.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">
                Govern Your Autonomous Enterprise
              </h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Implement the governance frameworks of the future today. Download our DAO compliance
                toolkit.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/demos/dao-governance">Try the Governance Demo</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="DAO Governance Frameworks: Legal Personhood and Liability"
      tagline="Governing the Autonomous Enterprise: From Smart Contracts to Boardroom Compliance"
      publishedDate="February 2026"
      readTime="40 min read"
      abstract={
        <>
          <p className="mb-4">
            Decentralized Autonomous Organizations (DAOs) represent a paradigm shift in corporate
            structure, yet they operate in a legal and regulatory gray zone. As these organizations
            scale and manage billions in assets, the need for robust governance frameworks that
            satisfy traditional compliance standards (SOC 2, ISO 27001) has become critical.
          </p>
          <p>
            This whitepaper provides a research-based analysis of the evolving legal frameworks for
            DAOs, identifies the core governance challenges of autonomous systems, and presents a
            technical framework for mapping traditional security controls to decentralized
            architectures. We examine the 'Non-Human Identity' problem and define accountability
            models for human-agent hybrid workflows.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research synthesizes analysis from global regulatory bodies (OECD, IOSCO), recent legal precedents in DAO liability (Wyoming DUNA), and technical specifications for distributed ledger cybersecurity (NIST)."
      ctaDemo={{
        title: "Test your DAO governance",
        description: "Simulate governance attacks and test your protocol's resilience.",
        url: "/demos/dao-governance",
        buttonText: "Launch Simulation",
      }}
      ctaSecondary={{
        text: "Contact Research Team",
        url: "mailto:research@halogate.io",
      }}
    />
  );
}
