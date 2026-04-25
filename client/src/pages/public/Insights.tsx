import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/public/PublicLayout";
import { ArrowRight, FileText, BookOpen, Lightbulb, Clock, Calendar } from "lucide-react";

interface InsightItem {
  id: string;
  title: string;
  description: string;
  type: "whitepaper" | "guide";
  slug: string;
  readTime: string;
  publishedDate: string;
  featured?: boolean;
}

const insights: InsightItem[] = [
  {
    id: "50",
    title:
      "The Sovereign Mesh: Multi-Jurisdictional Collision and Resolution in the Africa-US-EU Triangle",
    description:
      "How to navigate the conflicting mandates of the Nigerian NDPA, EU MiCA, and US Federal standards using cryptographic sovereignty and the Griot reasoning engine.",
    type: "whitepaper" as const,
    slug: "sovereign-mesh",
    readTime: "40 min read",
    publishedDate: "April 2026",
    featured: true,
  },
  {
    id: "49",
    title: "Supply Chain Contamination: How Your 4th-Party Vendor's Breach Becomes Your Problem",
    description:
      "You vetted your vendor. Did you vet their vendors? The SolarWinds attack reached 18,000 organizations through one trusted supplier. 4th-party risk is the fastest-growing compliance blind spot.",
    type: "whitepaper" as const,
    slug: "supply-chain-contamination",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "48",
    title: "Automated Decision Making: The New Regulatory Target in California and Europe",
    description:
      "Your algorithms make decisions about people's lives. California and Europe have decided that's regulated. GDPR Article 22, CPRA ADMT rules, and EU AI Act high-risk systems create a layered compliance obligation.",
    type: "whitepaper" as const,
    slug: "automated-decision-making",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "47",
    title:
      "Data Minimization Is No Longer Optional: Why 'Collecting Everything' Is Now a Liability",
    description:
      "GDPR Article 5(1)(c) says collect only what's necessary. Regulators are now testing this against AI training datasets, analytics pipelines, and data warehouses that were never designed for minimization.",
    type: "whitepaper" as const,
    slug: "data-minimization-mandate",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "46",
    title: "Dark Patterns in Data Collection: How Your UI is Earning You a $5M Fine",
    description:
      "Pre-checked boxes. Buried opt-outs. 'Agree to all' buttons. The EDPB has defined six dark pattern categories and enforcement actions are accelerating across the EU and US.",
    type: "whitepaper" as const,
    slug: "dark-patterns-data",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "45",
    title: "The CCPA 'Cure Period' Is Dead: Why Regulators Have Ended Grace Periods",
    description:
      "California's 30-day cure period was eliminated by CPRA (effective January 2023). You no longer get a warning before the fine. The California Privacy Protection Agency's enforcement posture is the model other states are adopting.",
    type: "whitepaper" as const,
    slug: "ccpa-cure-period-dead",
    readTime: "13 min read",
    publishedDate: "March 2026",
  },
  {
    id: "44",
    title: "Kill Switches for Agents: Why Every Automated GRC System Needs a Hard Stop",
    description:
      "An AI agent that cannot be stopped is not a compliance tool — it's a liability. EU AI Act Article 9 and GDPR Article 22 both require human oversight mechanisms. Here's how to build cryptographically verifiable kill switches.",
    type: "whitepaper" as const,
    slug: "kill-switches-agents",
    readTime: "13 min read",
    publishedDate: "March 2026",
  },
  {
    id: "43",
    title: "The Poisoned Feedback Loop: How AI Agents Learn Bad Security Habits From Your Team",
    description:
      "Your team's compliance workarounds and exception approvals become training data for your AI agents. The result: an autonomous system that treats violations as normal. Here's how to detect and reverse compliance drift.",
    type: "whitepaper" as const,
    slug: "poisoned-feedback-loop",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "42",
    title: "Agentic Data Poisoning: How One Bad Memory Corrupts Your Entire GRC Status",
    description:
      "AI agents that manage GRC use memory — RAG, fine-tuning, in-context learning. If that memory contains poisoned data, every compliance decision downstream is corrupted. Cryptographic provenance is the solution.",
    type: "whitepaper" as const,
    slug: "agentic-data-poisoning",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "41",
    title:
      "Cryptographic Life-Support: Why Encryption Keys Are the Only Way to Manage Data 'Expiry'",
    description:
      "Data doesn't naturally expire — it accumulates. Encryption keys with scheduled destruction give data a mathematically enforced expiry date, enabling GDPR data minimization without touching every backup.",
    type: "whitepaper" as const,
    slug: "cryptographic-life-support",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "40",
    title: "Functional Erasure: The Legal Standard for 'Beyond Recovery' That Most IT Teams Miss",
    description:
      "GDPR doesn't require physical destruction of storage media. It requires data be functionally unrecoverable. NIST SP 800-88 defines three levels of sanitization — and only one satisfies GDPR's legal erasure standard without physical destruction.",
    type: "whitepaper" as const,
    slug: "functional-erasure",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "39",
    title: "Identity vs. Role: Why Level 3 Authentication Stops Insider Threats",
    description:
      "Role-based access control lets anyone holding the role access the data. FIPS 140-2 Level 3 identity-based authentication requires hardware proof of who you are — not just what you claim to be. The difference matters in insider threat cases.",
    type: "whitepaper" as const,
    slug: "identity-vs-role",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "38",
    title: "FIPS 140-2 Level 3: The Red Line Between Enterprise-Grade and Amateur-Hour Security",
    description:
      "Not all encryption is equal. FIPS 140-2 defines four security levels for cryptographic modules. Level 3 is the threshold required for federal agencies, financial institutions, and MiCA-compliant crypto custodians. Here's what it means technically.",
    type: "whitepaper" as const,
    slug: "fips-1402-level-3",
    readTime: "16 min read",
    publishedDate: "March 2026",
  },
  {
    id: "37",
    title: "The Freshness Fallacy: If Your Audit Data Is 24 Hours Old, It's Irrelevant",
    description:
      "Compliance posture changes faster than audit cycles. A configuration change, a new service account, a vendor update — any can create a violation between audit periods. Real-time evidence collection is no longer optional.",
    type: "whitepaper" as const,
    slug: "freshness-fallacy",
    readTime: "13 min read",
    publishedDate: "March 2026",
  },
  {
    id: "36",
    title: "Sampling is Not Security: Why 'Checking 10 Out of 10,000' Doesn't Stand Up in Court",
    description:
      "SOC 2 sampling methodology gives auditors a 0.1% view of your control environment. The other 99.9% is your enforcement exposure. Courts and regulators look at what happened in the gaps — and they're finding them.",
    type: "whitepaper" as const,
    slug: "sampling-not-security",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "35",
    title: "Static Binders vs. Dynamic Reality: Why Your 6-Month-Old Audit is Already a Liability",
    description:
      "Your last SOC 2 was accurate on the day it was conducted. Deployments, vendor changes, and configuration drift have changed your environment every day since. Your audit hasn't. The 'audit gap' is where enforcement actions are born.",
    type: "whitepaper" as const,
    slug: "static-binders",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "34",
    title: "Boardroom Disconnect: Translating 'Zero Trust' Into Personal Asset Protection",
    description:
      "Board members approve security budgets they cannot assess and sign risk attestations they cannot interpret. SEC rules now require boards to understand material cyber risks. That gap is personal D&O liability territory.",
    type: "whitepaper" as const,
    slug: "boardroom-disconnect",
    readTime: "13 min read",
    publishedDate: "March 2026",
  },
  {
    id: "33",
    title: "The Liability of Silence: How 'Hiding the Mess' Costs More Than the Breach",
    description:
      "Uber paid $148M because a CISO buried a breach and paid attackers to stay silent. Joe Sullivan was convicted. The GDPR requires 72-hour notification. The cover-up always costs more than the incident — mathematically and legally.",
    type: "whitepaper" as const,
    slug: "liability-of-silence",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "32",
    title: "The CEO as the Fall Guy: Why Boards Are Sacrificing CEOs to Appease Privacy Regulators",
    description:
      "When regulators demand accountability, boards need a visible consequence. The CEO is the most convenient scapegoat. Understanding the mechanics of executive accountability protects you before the investigation starts.",
    type: "whitepaper" as const,
    slug: "ceo-fall-guy",
    readTime: "13 min read",
    publishedDate: "March 2026",
  },
  {
    id: "31",
    title: "C-Suite Negligence: When 'I Didn't Know' Becomes Gross Negligence in a Deposition",
    description:
      "Delaware's Caremark standard requires directors to establish information systems to monitor corporate performance. Ignorance of your security posture isn't a defense — it's evidence of negligence. Here's what courts require executives to know.",
    type: "whitepaper" as const,
    slug: "csuite-negligence",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "30",
    title:
      "The Proof of Deletion Mandate: What Happens When a Regulator Asks for Evidence You Don't Have",
    description:
      "Regulators are no longer accepting 'we deleted it' as an answer. They want cryptographic proof. Here's what that means technically and how to build it.",
    type: "whitepaper" as const,
    slug: "proof-of-deletion-mandate",
    readTime: "16 min read",
    publishedDate: "March 2026",
    featured: true,
  },
  {
    id: "29",
    title: "The Cross-Border Ticking Bomb: Why Your US-EU Data Transfers Are Likely Illegal Today",
    description:
      "Schrems II invalidated Privacy Shield. The EU-US Data Privacy Framework has vulnerabilities. Your blockchain company's transatlantic data flows need a technical solution — not just contracts.",
    type: "whitepaper" as const,
    slug: "cross-border-data-transfers",
    readTime: "18 min read",
    publishedDate: "March 2026",
  },
  {
    id: "28",
    title:
      "The Right to be Forgotten Myth: Why Most Companies Are in Permanent Violation of Article 17",
    description:
      "Clicking 'delete' in your database doesn't satisfy GDPR Article 17. Backup tapes, replication logs, and third-party processors keep your 'deleted' data alive — and regulators know it.",
    type: "whitepaper" as const,
    slug: "right-to-be-forgotten-myth",
    readTime: "17 min read",
    publishedDate: "March 2026",
  },
  {
    id: "27",
    title: "Identity Sprawl: The Explosion of Non-Human Identities in Your 2026 Stack",
    description:
      "Your human employees have one identity each. Your AI agents, service accounts, and API keys have thousands — and none of them are governed, audited, or rotated.",
    type: "whitepaper" as const,
    slug: "identity-sprawl-nhi",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "26",
    title: "Autonomous Liability: Who Goes to Jail When an AI Agent Violates GDPR Article 17?",
    description:
      "Your AI agent deleted the wrong data. Or kept data it should have erased. The regulator doesn't care that it was automated — the controller is still liable.",
    type: "whitepaper" as const,
    slug: "autonomous-liability",
    readTime: "18 min read",
    publishedDate: "March 2026",
  },
  {
    id: "25",
    title: "The Unauditable Agent: Why Traditional Logs Fail to Capture AI Decision Paths",
    description:
      "Your SIEM captures what your AI agent did. It has no idea why. That gap between action and reasoning is your regulatory exposure under the EU AI Act and GDPR Article 22.",
    type: "whitepaper" as const,
    slug: "unauditable-agent",
    readTime: "16 min read",
    publishedDate: "March 2026",
  },
  {
    id: "24",
    title:
      "The Zero-Knowledge Audit: Proving You're Compliant Without Exposing a Single PII Record",
    description:
      "GDPR demands proof of compliance. Privacy law demands you protect personal data. Cryptography resolves the paradox — prove everything, reveal nothing.",
    type: "whitepaper" as const,
    slug: "zero-knowledge-audit",
    readTime: "20 min read",
    publishedDate: "March 2026",
  },
  {
    id: "23",
    title: "The Truth Layer: How to Prove Data Integrity to a Regulator Without Revealing the Data",
    description:
      "Merkle proofs, hash commitments, and Bitcoin anchoring create a mathematically verifiable truth layer that satisfies regulatory scrutiny without exposing sensitive records.",
    type: "whitepaper" as const,
    slug: "the-truth-layer",
    readTime: "18 min read",
    publishedDate: "March 2026",
  },
  {
    id: "22",
    title:
      "Sovereign Key Orchestration: Why the CISO — Not the SaaS Vendor — Must Hold the Master Key",
    description:
      "If your cloud provider holds your encryption keys, they hold your regulatory fate. Vendor key custody is not compliance — it's dependency dressed as security.",
    type: "whitepaper" as const,
    slug: "sovereign-key-orchestration",
    readTime: "17 min read",
    publishedDate: "March 2026",
  },
  {
    id: "21",
    title:
      "The Auditor's Lie: Why Auditors Don't Care If You're Secure — Only If You're Documented",
    description:
      "Your SOC 2 auditor isn't paid to find breaches. They're paid to find documentation. That structural misalignment is why compliant organizations still get breached.",
    type: "whitepaper" as const,
    slug: "the-auditors-lie",
    readTime: "16 min read",
    publishedDate: "March 2026",
  },
  {
    id: "20",
    title: "Checkbox Compliance is a Ransomware Invitation",
    description:
      "Passing your audit and being operationally secure are not the same thing. Attackers study compliance frameworks before they attack — and they know where the gaps are.",
    type: "whitepaper" as const,
    slug: "checkbox-compliance-ransomware",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "19",
    title: "Beyond the Spreadsheet: Why Excel is the Most Dangerous Tool in Your GRC Stack",
    description:
      "Your compliance program runs on a tool designed for accounting in 1985. No audit trail, no access controls, no real-time posture. And your regulators are starting to notice.",
    type: "whitepaper" as const,
    slug: "beyond-the-spreadsheet",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "18",
    title: "Signing the Confession: The Hidden Legal Risk of SOC 2 Reports You Haven't Verified",
    description:
      "When you sign off on a compliance report you cannot independently verify, you're not protecting yourself — you're creating a paper trail that prosecutors love.",
    type: "whitepaper" as const,
    slug: "signing-the-confession",
    readTime: "15 min read",
    publishedDate: "March 2026",
  },
  {
    id: "17",
    title: "D&O Insurance is Not a Get-Out-of-Jail-Free Card",
    description:
      "Criminal acts exclusions. Regulatory fines exclusions. Prior known circumstances clauses. What your D&O policy actually excludes when a data crisis hits — and why most executives find out too late.",
    type: "whitepaper" as const,
    slug: "do-insurance-gaps",
    readTime: "14 min read",
    publishedDate: "March 2026",
  },
  {
    id: "16",
    title: "The End of the Corporate Shield: Why CISOs Are Now Personally Liable",
    description:
      "The SEC charged the SolarWinds CISO personally. The UK ICO issued individual fines. The GDPR has always allowed personal liability under Article 83. The corporate shield is gone.",
    type: "whitepaper" as const,
    slug: "corporate-shield-liability",
    readTime: "16 min read",
    publishedDate: "March 2026",
  },
  {
    id: "15",
    title: "DORA is Here: Resilience is Not a 'Policy,' It's an Architecture",
    description:
      "The Digital Operational Resilience Act is in force. If your GRC is a binder on a shelf, you aren't compliant — you're a regulatory enforcement action waiting to happen.",
    type: "whitepaper" as const,
    slug: "dora-is-here",
    readTime: "20 min read",
    publishedDate: "March 2026",
  },
  {
    id: "14",
    title: "The Mathematics of Deletion: Why the 'Delete' Button is a Lie",
    description:
      "AES-256 generates 2^256 possible keys. Cryptographic erasure makes data mathematically unrecoverable. Your soft-delete approach does not — and GDPR Article 17 requires the real thing.",
    type: "whitepaper" as const,
    slug: "mathematics-of-deletion",
    readTime: "18 min read",
    publishedDate: "March 2026",
  },
  {
    id: "13",
    title: "The Missing Cartography: Five Passages from US Operations to EU Authorization",
    description:
      "A practical map of the licensing mechanisms available to US digital asset companies seeking EU market access under MiCA — answering Antonio Batalla's call for the cartography that Layer 5 left undrawn.",
    type: "whitepaper" as const,
    slug: "transatlantic-cartography",
    readTime: "30 min read",
    publishedDate: "March 2026",
    featured: true,
  },
  {
    id: "12",
    title: "Merkle Trees in Audit Preparation & Defense",
    description: "How cryptographic evidence structures transform compliance",
    type: "whitepaper" as const,
    slug: "merkle-tree-audit-defense",
    readTime: "30 min read",
    publishedDate: "March 2026",
    featured: true,
  },
  {
    id: "11",
    title: "Layer 5: When the Stack Travels but the Business Model Cannot",
    description:
      "A US-centric analysis of EU↔US regulatory fragmentation in digital asset markets, examining how regulatory arbitrage creates operational friction for companies scaling across transatlantic borders.",
    type: "whitepaper" as const,
    slug: "layer-5-fragmentation",
    readTime: "35 min read",
    publishedDate: "February 2026",
    featured: true,
  },
  {
    id: "10",
    title: "Two Watchdogs, One Market: How ESMA and the SEC Are Converging on Crypto Regulation",
    description:
      "A comparative regulatory analysis of ESMA (MiCA) and SEC oversight frameworks, examining how European and US regulators are aligning on digital asset custody, market integrity, and cross-border licensing.",
    type: "whitepaper" as const,
    slug: "esma-sec-convergence",
    readTime: "35 min read",
    publishedDate: "February 2026",
  },
  {
    id: "9",
    title:
      "Governing the Autonomous Enterprise: Mapping Traditional Compliance Controls to AI Agent Architectures",
    description:
      "A research-based analysis of the evolving legal and technical frameworks for decentralized autonomous organizations (DAOs), covering liability models, multi-agent coordination governance, and the integration of traditional corporate governance standards.",
    type: "whitepaper" as const,
    slug: "governing-autonomous-enterprise",
    readTime: "40 min read",
    publishedDate: "February 2026",
  },
  {
    id: "8",
    title: "The DORA-MiCA Compliance Stack: A Unified Framework for CASPs",
    description:
      "A comprehensive five-layer regulatory integration framework for Crypto Asset Service Providers, unifying DORA operational resilience requirements with MiCA licensing and conduct obligations.",
    type: "whitepaper" as const,
    slug: "dora-mica-whitepaper",
    readTime: "25 min read",
    publishedDate: "February 2026",
  },
  {
    id: "6",
    title: "The Great Reversal: How OCC Interpretive Letters Changed the Crypto Banking Landscape",
    description:
      "An empirical analysis of the regulatory inflection points in digital asset markets, examining the impact of OCC Interpretive Letters 1184, 1186, 1188, the GENIUS Act, and the convergence of traditional banking compliance with crypto-native standards.",
    type: "whitepaper" as const,
    slug: "great-reversal",
    readTime: "35 min read",
    publishedDate: "February 2026",
  },
  {
    id: "5",
    title: "The Open Standards Opportunity: Why Privacy Compliance Needs an Industry-Wide Approach",
    description:
      "An analysis of structural inefficiencies in current privacy frameworks and the case for open standards in compliance evidence collection, data minimization, and audit-ready systems.",
    type: "whitepaper" as const,
    slug: "open-standards-whitepaper",
    readTime: "25 min read",
    publishedDate: "February 2026",
  },
  {
    id: "3",
    title:
      "Compliance Theater: A Post-Mortem Analysis of Regulatory Failure in Digital Asset Custodians",
    description:
      "A detailed post-mortem analysis of FTX, Celsius, BlockFi, and other digital asset failures, examining how apparent SOC 2 compliance masked operational and regulatory violations that regulators failed to detect.",
    type: "whitepaper" as const,
    slug: "next-ftx",
    readTime: "35 min read",
    publishedDate: "February 2026",
  },
  {
    id: "1",
    title: "The Sullivan Precedent: When 'I Didn't Know' Becomes a Felony",
    description:
      "A detailed analysis of the Sullivan precedent, the 'willful blindness' doctrine, and the evolving landscape of individual liability for cybersecurity executives under federal law.",
    type: "whitepaper" as const,
    slug: "sullivan-precedent",
    readTime: "30 min read",
    publishedDate: "January 2026",
  },
  {
    id: "2",
    title: "Why Screenshots Are Not Evidence",
    description:
      "A research-based analysis of why traditional evidence collection methods (screenshots, CSVs) fail under regulatory scrutiny and how RFC 3161 and ISO/IEC 18014 standards define the new standard for audit-defensible proof.",
    type: "whitepaper" as const,
    slug: "why-screenshots-are-not-evidence",
    readTime: "25 min read",
    publishedDate: "January 2026",
  },
];

const typeConfig = {
  whitepaper: {
    label: "Whitepaper",
    icon: FileText,
    color: "bg-teal-500/10 text-teal-500 border-teal-500/20",
  },
  guide: {
    label: "Guide",
    icon: BookOpen,
    color: "bg-green-500/10 text-green-500 border-green-500/20",
  },
};

export default function Insights() {
  const whitepapers = insights.filter((i) => i.type === "whitepaper");
  const featuredWhitepapers = whitepapers.filter((i) => i.featured);
  const otherWhitepapers = whitepapers.filter((i) => !i.featured);

  useEffect(() => {
    document.title = "Insights | Halogate - Privacy Compliance Research";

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

    const descriptionContent =
      "Research whitepapers and deep dives into privacy compliance, blockchain regulation, and the future of audit evidence.";
    setMetaTag("description", descriptionContent, false);
    setMetaTag("og:title", "Insights | Halogate - Privacy Compliance Research");
    setMetaTag("og:description", descriptionContent);
    setMetaTag("og:type", "website");
    setMetaTag("og:site_name", "Halogate");

    return () => {
      document.title = "Halogate";
    };
  }, []);

  return (
    <PublicLayout breadcrumbs={[{ label: "Insights" }]}>
      {" "}
      <div className="py-16 px-4 sm:px-6" data-testid="insights-page">
        {" "}
        <div className="max-w-4xl mx-auto">
          {" "}
          <div className="text-center mb-16 animate-in fade-in-0 duration-700">
            {" "}
            <Badge
              className="mb-4 bg-teal-500/10 text-teal-400 border-teal-500/20"
              data-testid="badge-page-header"
            >
              {" "}
              Research & Whitepapers
            </Badge>{" "}
            <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-page-title">
              {" "}
              Insights
            </h1>{" "}
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-2">
              {" "}
              Helping compliance leaders turn programs into a strategic advantage.
            </p>{" "}
            <p className="text-base text-gray-500 dark:text-gray-500 max-w-xl mx-auto">
              {" "}
              Practical research on cross-border regulation, cryptographic evidence, and how modern
              compliance teams move from paperwork to provable trust.
            </p>{" "}
          </div>{" "}
          {/* Featured Whitepapers */}
          {featuredWhitepapers.length > 0 && (
            <div className="mb-16">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-6">
                Featured Whitepapers
              </h2>
              <div className="grid gap-6 md:grid-cols-2 mb-8">
                {featuredWhitepapers.map((wp) => (
                  <Link
                    key={wp.id}
                    href={`/insights/${wp.slug}`}
                    data-testid={`link-featured-whitepaper-${wp.id}`}
                  >
                    <Card
                      className="group h-full cursor-pointer overflow-visible hover-elevate bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 transition-all"
                      data-testid={`card-featured-whitepaper-${wp.id}`}
                    >
                      <CardHeader className="pb-4">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                          <Badge variant="outline" className={typeConfig[wp.type].color}>
                            {(() => {
                              const Icon = typeConfig[wp.type].icon;
                              return <Icon className="mr-1 h-3 w-3" />;
                            })()}
                            {typeConfig[wp.type].label}
                          </Badge>
                          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="h-3 w-3" /> {wp.readTime}
                          </span>
                          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Calendar className="h-3 w-3" /> {wp.publishedDate}
                          </span>
                        </div>
                        <CardTitle className="text-xl md:text-2xl group-hover:text-teal-500 transition-colors">
                          {wp.title}
                        </CardTitle>
                        <CardDescription className="text-base mt-3 text-gray-600 dark:text-gray-400">
                          {wp.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center text-teal-500 font-medium mt-6">
                          Read the whitepaper
                          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {/* All Whitepapers */}
          {otherWhitepapers.length > 0 && (
            <div className="mb-16">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-6">
                All Whitepapers
              </h2>
              <div className="grid gap-6 md:grid-cols-2 mb-8">
                {otherWhitepapers.map((wp) => (
                  <Link
                    key={wp.id}
                    href={`/insights/${wp.slug}`}
                    data-testid={`link-whitepaper-${wp.id}`}
                  >
                    <Card
                      className="group h-full cursor-pointer overflow-visible hover-elevate bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 transition-all"
                      data-testid={`card-whitepaper-${wp.id}`}
                    >
                      <CardHeader>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={typeConfig[wp.type].color}>
                            {typeConfig[wp.type].label}
                          </Badge>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {wp.readTime}
                          </span>
                          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Calendar className="h-3 w-3" /> {wp.publishedDate}
                          </span>
                        </div>
                        <CardTitle className="text-lg group-hover:text-teal-500 transition-colors">
                          {wp.title}
                        </CardTitle>
                        <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
                          {wp.description}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {/* Blog Section */}
          <div className="mb-16 border-t border-gray-200 dark:border-white/10 pt-16">
            <h2 className="text-2xl font-bold mb-4">Latest Blog Posts</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Deep-dive articles on compliance, regulation, and the future of privacy.
            </p>
            <div className="inline-flex items-center gap-2 text-teal-500 hover:text-teal-600 font-medium">
              <Link href="/blog" data-testid="link-view-all-blogs">
                View All Blog Posts
              </Link>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
          {/* Subscribe for Updates */}
          <div className="mt-16 text-center" data-testid="section-subscribe">
            {" "}
            <Card className="border-dashed bg-white/30 dark:bg-white/[0.01] border-gray-300 dark:border-white/10">
              {" "}
              <CardContent className="py-12">
                {" "}
                <Lightbulb className="mx-auto mb-4 h-12 w-12 text-gray-400 dark:text-gray-600" />{" "}
                <h3 className="mb-2 text-lg font-semibold">Subscribe for Updates</h3>{" "}
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {" "}
                  Get notified when new research whitepapers and compliance guides are published.
                </p>{" "}
                <Button variant="outline" asChild data-testid="button-request-topic">
                  <Link href="/request-demo"> Request a Topic</Link>
                </Button>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
