import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PublicLayout } from "@/components/public/PublicLayout";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { ArrowRight, FileText, Clock, Calendar, TrendingUp, Zap, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BlogPost {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  readTime: string;
  publishedDate: string;
  slug: string;
  href?: string;
  featured?: boolean;
}

const blogPosts: BlogPost[] = [
  {
    id: "10",
    title: "The EU AI Act Just Made Your AML Engine a Compliance Liability",
    tagline:
      "Your AI scores risk, flags transactions, and screens customers. Brussels now regulates all of it.",
    description:
      "The EU AI Act classifies AI systems used in credit scoring, fraud detection, and transaction monitoring as high-risk systems requiring continuous monitoring, explainability, and human oversight. Your automated AML engine is now a compliance obligation.",
    category: "AI Governance",
    readTime: "10 min",
    publishedDate: "February 2026",
    slug: "eu-ai-act-crypto-compliance",
    featured: true,
  },
  {
    id: "9",
    title: "Your Auditor Still Accepts Screenshots? That's the Problem.",
    tagline: "The industry's gold standard for audit evidence is a right-click away from fraud.",
    description: "Screenshots are editable, undated, and unverifiable",
    category: "Evidence & Attestation",
    readTime: "12 min",
    publishedDate: "February 2026",
    slug: "cryptographic-evidence-attestation",
    featured: true,
  },
  {
    id: "8",
    title:
      "ESMA and the SEC: Same Mission, Different Playbooks \u2014 What It Means for Your Compliance Program",
    tagline:
      "Both agencies want to protect investors. Their approaches couldn't be more different.",
    description:
      "ESMA (MiCA) and SEC enforcement strategies diverge sharply on custody requirements, staking oversight, and market surveillance. Companies expanding transatlantically must maintain parallel compliance programs aligned to each regulator's distinct playbook.",
    category: "Regulatory Intelligence",
    readTime: "10 min",
    publishedDate: "February 2026",
    slug: "esma-sec-comparison",
    featured: true,
  },
  {
    id: "7",
    title: "The AI Agent Compliance Gap: Why Your Controls Framework Isn't Ready",
    tagline: "If you're in GRC, legal, or cybersecurity — this is your warning.",
    description:
      "AI agents are entering enterprise workflows with autonomous decision-making authority that traditional SOC 2 and ISO 27001 controls cannot address. EU AI Act and GDPR Article 22 require explainability, auditability, and human override mechanisms.",
    category: "AI Governance",
    readTime: "8 min",
    publishedDate: "February 2026",
    slug: "ai-agent-compliance-gap",
    featured: true,
  },
  {
    id: "6",
    title: "The DORA-MiCA Compliance Stack: A Unified Framework for CASPs",
    tagline:
      "Why running parallel compliance programs is a structural failure — and how to build one operating system that satisfies both regimes simultaneously.",
    description:
      "A rigorous five-layer framework for integrating DORA's ICT risk management, cryptographic controls, and resilience requirements with MiCA's authorization, conduct, and governance obligations into a single unified compliance operating system.",
    category: "MiCA/DORA",
    readTime: "18 min",
    publishedDate: "February 2026",
    slug: "dora-mica-unified-compliance-stack",
    featured: true,
  },
  {
    id: "5",
    title: "5 Crypto Companies Just Became Banks. Here's Why Your Bank Should Be Worried.",
    tagline:
      "While traditional banks debated forming digital asset committees, BitGo, Paxos, and Ripple built purpose-built compliance from day one.",
    description:
      "In December 2025, the OCC approved five crypto-native companies as banks. This marked the final reversal of regulatory posture toward digital assets. Traditional banks missed the compliance window; crypto-native organizations won the race.",
    category: "OCC/Banking",
    readTime: "12 min",
    publishedDate: "February 2026",
    slug: "banks-crypto-reversal",
    href: "/insights/banks-crypto-reversal",
    featured: true,
  },
  {
    id: "1",
    title: "MiCA Authorization: The €15M License Nobody's Ready For",
    tagline: "Your CASP application will fail. Here's why—and what to do about it.",
    description:
      "January 2025: MiCA is in force. ESMA expects CASP authorization applications to demonstrate cryptographic key management, segregation of digital assets from firm assets, and operational resilience architecture. Most applicants fail on technical controls.",
    category: "MiCA",
    readTime: "22 min",
    publishedDate: "January 2026",
    slug: "mica-authorization-casps-guide",
    featured: true,
  },
  {
    id: "2",
    title: "DORA: Crypto Firms Are One Incident Away From Regulatory Hell",
    tagline: "The EU's new operational resilience law doesn't care if you're 'decentralized'",
    description:
      "DORA enforcement started in January 2025. The EU's Digital Operational Resilience Act treats crypto firms like financial institutions. One ICT incident and your regulator can suspend operations, fine executives personally, and freeze customer assets.",
    category: "DORA",
    readTime: "25 min",
    publishedDate: "January 2026",
    slug: "dora-ict-risk-management-crypto",
    featured: true,
  },
  {
    id: "3",
    title: "The Travel Rule: Why Most Crypto Exchanges Are Breaking the Law",
    tagline: "FATF doesn't negotiate. Neither do the regulators coming after you.",
    description: "Spoiler: Your 'Travel Rule solution' is probably theater",
    category: "AML/CFT",
    readTime: "28 min",
    publishedDate: "January 2026",
    slug: "travel-rule-implementation-checklist",
  },
  {
    id: "4",
    title: "Your DAO Isn't Decentralized—It's Just Unregulated (For Now)",
    tagline: "EU regulators are coming for DAOs. Your 'legal wrapper' won't save you.",
    description:
      "Token classification, governance structure, and regulatory exposure. Under MiCA, DAOs issuing tokens face full compliance obligations regardless of decentralization claims. EU regulators treat governance as a compliance problem, not a technical feature.",
    category: "Legal & Governance",
    readTime: "30 min",
    publishedDate: "January 2026",
    slug: "dao-governance-eu-regulation",
  },
  {
    id: "11",
    title: 'The Rise of the "Digital Insider": Why Your AI Agents Have Too Much Privilege',
    tagline:
      "Your AI agents have more access than your most trusted employees. And nobody is auditing them.",
    description: "Every enterprise deploying AI agents faces an invisible",
    category: "AI Governance",
    readTime: "14 min",
    publishedDate: "February 2026",
    slug: "digital-insider-ai-agents-privilege",
    featured: true,
  },
  {
    id: "12",
    title:
      'AI "Hallucinations" in GRC: When Your Compliance Tool "Thinks" You\'re Safe, But You Aren\'t',
    tagline: "Your AI-powered GRC platform just told you that you're SOC 2 compliant. It's wrong.",
    description:
      "AI-powered GRC tools can hallucinate compliance status, creating false confidence in non-compliant environments. Your platform's AI confidence score and your actual compliance posture can diverge sharply.",
    category: "AI Governance",
    readTime: "12 min",
    publishedDate: "February 2026",
    slug: "ai-hallucinations-grc-compliance",
    featured: true,
  },
  {
    id: "13",
    title: "Prompt Injection as a Data Leak: Why Your AI Chatbot Is a Window Into Your PII",
    tagline:
      "A single crafted prompt can extract your customer records, compliance documents, and internal policies. Your DLP tools will not catch it.",
    description:
      "Every enterprise AI chatbot with access to internal documents, code repositories, and customer records is vulnerable to prompt injection attacks that extract sensitive data without triggering your DLP tools.",
    category: "AI Governance",
    readTime: "15 min",
    publishedDate: "February 2026",
    slug: "prompt-injection-data-leak-pii",
  },
  {
    id: "14",
    title: 'The "Swiss Cheese" Defense: Layering Security for Agents That Act on Their Own',
    tagline:
      "You have one or two safety layers around your AI agents. You need at least five. Here is why the holes are already aligned.",
    description:
      "Aviation safety uses layered defense-in-depth because no single safety system is perfect. AI agents require the same approach: kill switches, containment boundaries, output filters, and behavioral anomaly detection.",
    category: "AI Governance",
    readTime: "10 min",
    publishedDate: "February 2026",
    slug: "swiss-cheese-defense-ai-agents",
  },
  {
    id: "15",
    title: "The Mathematics of Deletion: Why the 'Delete' Button is a Lie",
    tagline:
      "AES-256 generates 2^256 possible keys. Crypto-shredding makes data mathematically unrecoverable. Your soft-delete doesn't.",
    description:
      "GDPR Article 17 requires verifiable deletion. Most organizations cannot prove it.",
    category: "GDPR/Privacy",
    readTime: "10 min",
    publishedDate: "March 2026",
    slug: "mathematics-of-deletion",
    href: "/insights/mathematics-of-deletion",
  },
  {
    id: "16",
    title: "DORA is Here: Resilience is Not a 'Policy,' It's an Architecture",
    tagline:
      "If your operational resilience GRC is a binder on a shelf, you aren't compliant. You're a regulatory enforcement action waiting to happen.",
    description:
      "DORA (Regulation EU 2022/2554) is in force for 22,000+ financial entities. Most still treat it as a documentation exercise.",
    category: "DORA",
    readTime: "12 min",
    publishedDate: "March 2026",
    slug: "dora-is-here",
    href: "/insights/dora-is-here",
  },
  {
    id: "17",
    title: "The End of the Corporate Shield: Why CISOs Are Now Personally Liable",
    tagline:
      "The SEC charged the SolarWinds CISO personally. The UK ICO issued individual fines. The corporate shield is gone.",
    description:
      "The old assumption — company pays the fine, individual walks — no longer applies in data security enforcement.",
    category: "C-Suite Liability",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "corporate-shield-liability",
    href: "/insights/corporate-shield-liability",
  },
  {
    id: "18",
    title: "D&O Insurance Won't Save You: What Your Policy Actually Excludes",
    tagline:
      "Criminal acts. Regulatory fines. Prior known circumstances. The exclusions that matter most in a data crisis.",
    description:
      "Most executives discover what their D&O policy excludes during the investigation — not before it.",
    category: "C-Suite Liability",
    readTime: "8 min",
    publishedDate: "March 2026",
    slug: "do-insurance-gaps",
    href: "/insights/do-insurance-gaps",
  },
  {
    id: "19",
    title: "Signing the Confession: The Legal Risk of SOC 2 Reports You Haven't Verified",
    tagline:
      "When you sign off on a compliance report you cannot independently verify, you're creating a paper trail that prosecutors love.",
    description:
      "The management attestation letter at the end of every SOC 2 report. You sign it. Do you know what it says?",
    category: "C-Suite Liability",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "signing-the-confession",
    href: "/insights/signing-the-confession",
  },
  {
    id: "20",
    title: "Beyond the Spreadsheet: Why Excel is the Most Dangerous Tool in Your GRC Stack",
    tagline:
      "Your compliance program runs on accounting software from 1985. No audit trail. No access controls. No real-time posture.",
    description: "Excel's dominance in GRC is a legacy of familiarity, not fitness for purpose.",
    category: "GRC Methodology",
    readTime: "8 min",
    publishedDate: "March 2026",
    slug: "beyond-the-spreadsheet",
    href: "/insights/beyond-the-spreadsheet",
  },
  {
    id: "21",
    title: "Checkbox Compliance is a Ransomware Invitation",
    tagline:
      "Passing your audit and being operationally secure are not the same thing. Attackers know where the gaps are.",
    description:
      "Attackers study compliance frameworks before launching attacks. They know exactly where checkbox compliance creates operational gaps.",
    category: "GRC Methodology",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "checkbox-compliance-ransomware",
    href: "/insights/checkbox-compliance-ransomware",
  },
  {
    id: "22",
    title: "The Auditor's Lie: Why Auditors Don't Care If You're Secure",
    tagline:
      "Your SOC 2 auditor isn't paid to find breaches. They're paid to find documentation. That's the structural problem.",
    description:
      "The audit industry's fundamental misalignment: auditors certify documentation, not security. Those are not the same thing.",
    category: "GRC Methodology",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "the-auditors-lie",
    href: "/insights/the-auditors-lie",
  },
  {
    id: "23",
    title: "Sovereign Key Orchestration: Why You — Not Your SaaS Vendor — Must Hold the Master Key",
    tagline:
      "If your cloud provider holds your encryption keys, they hold your regulatory fate. That's dependency, not compliance.",
    description:
      "BYOK vs HYOK: the difference between giving your vendor a spare key and actually holding your own.",
    category: "Cryptographic Architecture",
    readTime: "10 min",
    publishedDate: "March 2026",
    slug: "sovereign-key-orchestration",
    href: "/insights/sovereign-key-orchestration",
  },
  {
    id: "24",
    title: "The Truth Layer: Proving Data Integrity Without Revealing the Data",
    tagline:
      "Merkle proofs and Bitcoin anchoring create verifiable truth. A regulator can verify your evidence without accessing your records.",
    description:
      "The privacy paradox in compliance: prove everything without exposing anything. Cryptography is the only bridge.",
    category: "Cryptographic Architecture",
    readTime: "10 min",
    publishedDate: "March 2026",
    slug: "the-truth-layer",
    href: "/insights/the-truth-layer",
  },
  {
    id: "25",
    title: "The Zero-Knowledge Audit: Prove Compliance Without Exposing PII",
    tagline:
      "GDPR says prove everything. Privacy says reveal nothing. Cryptography says: both are possible at the same time.",
    description:
      "Zero-knowledge proofs in compliance aren't theoretical — they're the only architecture that satisfies both regulatory and privacy requirements simultaneously.",
    category: "Cryptographic Architecture",
    readTime: "11 min",
    publishedDate: "March 2026",
    slug: "zero-knowledge-audit",
    href: "/insights/zero-knowledge-audit",
  },
  {
    id: "26",
    title: "The Unauditable Agent: Why Traditional Logs Miss AI Decision Paths",
    tagline:
      "Your SIEM captures what your AI agent did. It has no idea why. That gap is your regulatory exposure.",
    description:
      "Traditional audit logs record actions. AI decision paths require capturing reasoning, context, and the probabilistic weights behind each choice.",
    category: "AI Governance",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "unauditable-agent",
    href: "/insights/unauditable-agent",
  },
  {
    id: "27",
    title: "Autonomous Liability: Who's Accountable When an AI Agent Violates GDPR?",
    tagline:
      "Your AI agent deleted the wrong data. The regulator doesn't care it was automated. You're still the controller.",
    description:
      "GDPR Article 17 compliance doesn't pause for automation. The controller is always liable — even when the action was taken by an AI agent.",
    category: "AI Governance",
    readTime: "10 min",
    publishedDate: "March 2026",
    slug: "autonomous-liability",
    href: "/insights/autonomous-liability",
  },
  {
    id: "28",
    title: "Identity Sprawl: The NHI Explosion Nobody Is Governing",
    tagline:
      "Service accounts, API keys, AI agents: your non-human identities now outnumber your employees. None of them are being audited.",
    description:
      "Non-human identity (NHI) governance is the fastest-growing compliance blind spot in enterprise security.",
    category: "AI Governance",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "identity-sprawl-nhi",
    href: "/insights/identity-sprawl-nhi",
  },
  {
    id: "29",
    title: "The Right to be Forgotten Myth: Why You're Probably Violating Article 17",
    tagline:
      "You said you deleted it. Your backup tape says otherwise. GDPR doesn't grade on a curve.",
    description:
      "Article 17 deletion requests trigger an obligation most organizations cannot meet: provable, verifiable, permanent erasure across every system that touched the data.",
    category: "GDPR/Privacy",
    readTime: "10 min",
    publishedDate: "March 2026",
    slug: "right-to-be-forgotten-myth",
    href: "/insights/right-to-be-forgotten-myth",
  },
  {
    id: "30",
    title: "The Cross-Border Ticking Bomb: Your US-EU Data Transfers May Be Illegal",
    tagline:
      "Schrems II. SCCs. TIAs. If your legal team is relying on contracts alone, your transfers are on borrowed time.",
    description:
      "Post-Schrems II, the legal basis for US-EU data transfers requires technical safeguards — not just contractual ones. Most organizations aren't meeting the bar.",
    category: "International Compliance",
    readTime: "10 min",
    publishedDate: "March 2026",
    slug: "cross-border-data-transfers",
    href: "/insights/cross-border-data-transfers",
  },
  {
    id: "31",
    title: "The Proof of Deletion Mandate: What Happens When Regulators Ask for Evidence",
    tagline:
      "Regulators are no longer accepting 'we deleted it.' They want cryptographic proof. Do you have it?",
    description:
      "The emerging regulatory standard for deletion evidence: GDPR Article 5(2) accountability requires organizations to demonstrate — not just assert — that erasure occurred.",
    category: "GDPR/Privacy",
    readTime: "9 min",
    publishedDate: "March 2026",
    slug: "proof-of-deletion-mandate",
    href: "/insights/proof-of-deletion-mandate",
  },
  {
    id: "36",
    title: "C-Suite Negligence: When 'I Didn't Know' Becomes Gross Negligence",
    tagline:
      "Ignorance of your security posture isn't an excuse — it's evidence of negligence in a deposition.",
    description:
      "Delaware's Caremark standard requires executives to establish monitoring systems. Courts are using it against CISOs and CEOs who claim ignorance of data breaches.",
    category: "C-Suite Liability",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "csuite-negligence",
    href: "/insights/csuite-negligence",
  },
  {
    id: "37",
    title: "The CEO as the Fall Guy: Why Boards Sacrifice CEOs to Appease Regulators",
    tagline:
      "When the board needs a visible consequence, the CEO is the most convenient scapegoat.",
    description:
      "The mechanics of executive accountability — how boards structure governance to ensure individual accountability flows to the CEO, not the board.",
    category: "C-Suite Liability",
    readTime: "13 min",
    publishedDate: "March 2026",
    slug: "ceo-fall-guy",
    href: "/insights/ceo-fall-guy",
  },
  {
    id: "38",
    title: "The Liability of Silence: How 'Hiding the Mess' Costs More Than the Breach",
    tagline: "Uber paid $148M because a CISO buried a breach. The cover-up always costs more.",
    description:
      "The Joe Sullivan conviction, GDPR's 72-hour notification requirement, and the SEC's 4-day material disclosure rule — why disclosure is the only viable strategy.",
    category: "C-Suite Liability",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "liability-of-silence",
    href: "/insights/liability-of-silence",
  },
  {
    id: "39",
    title: "Boardroom Disconnect: Translating 'Zero Trust' Into Personal Asset Protection",
    tagline:
      "Board members sign off on risks they can't assess. SEC rules say that's their problem now.",
    description:
      "SEC cybersecurity disclosure rules require boards to understand material cyber risks. The gap between security jargon and boardroom comprehension is personal D&O liability.",
    category: "C-Suite Liability",
    readTime: "13 min",
    publishedDate: "March 2026",
    slug: "boardroom-disconnect",
    href: "/insights/boardroom-disconnect",
  },
  {
    id: "40",
    title: "Static Binders vs. Dynamic Reality: Why Your 6-Month-Old Audit is Already a Liability",
    tagline:
      "Your audit was accurate when conducted. It's been six months. Your environment has changed. Your audit hasn't.",
    description:
      "The 'audit gap' — what changes between SOC 2 audits and why regulators are finding violations in the periods between certifications.",
    category: "GRC Methodology",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "static-binders",
    href: "/insights/static-binders",
  },
  {
    id: "41",
    title: "Sampling is Not Security: Why 'Checking 10 Out of 10,000' Doesn't Stand Up in Court",
    tagline: "SOC 2 sampling gives auditors a 0.1% view. Courts look at the other 99.9%.",
    description:
      "How AICPA sampling methodology creates a predictable gap between audited controls and operational reality — and how enforcement actions exploit that gap.",
    category: "GRC Methodology",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "sampling-not-security",
    href: "/insights/sampling-not-security",
  },
  {
    id: "42",
    title: "The Freshness Fallacy: If Your Audit Data Is 24 Hours Old, It's Irrelevant",
    tagline:
      "Compliance posture changes faster than audit cycles. What was true yesterday may be false today.",
    description:
      "How quickly configuration changes, new service accounts, and vendor updates can create compliance violations — and why real-time evidence collection is the only solution.",
    category: "GRC Methodology",
    readTime: "13 min",
    publishedDate: "March 2026",
    slug: "freshness-fallacy",
    href: "/insights/freshness-fallacy",
  },
  {
    id: "43",
    title: "FIPS 140-2 Level 3: The Red Line Between Enterprise-Grade and Amateur-Hour Security",
    tagline:
      "Not all encryption is equal. Level 3 is the threshold for defensible security in financial and regulated industries.",
    description:
      "What FIPS 140-2 Level 3 requires, who mandates it, and how Hardware Security Modules achieve the tamper-evidence and identity requirements that separate enterprise from consumer-grade security.",
    category: "Cryptographic Architecture",
    readTime: "16 min",
    publishedDate: "March 2026",
    slug: "fips-1402-level-3",
    href: "/insights/fips-1402-level-3",
  },
  {
    id: "44",
    title: "Identity vs. Role: Why Level 3 Authentication Stops Insider Threats",
    tagline: "Having the role isn't enough. Prove who you are — or don't access the key.",
    description:
      "How FIPS 140-2 Level 3 identity-based authentication differs from role-based access control and why that difference matters when your insider threat is someone who legitimately holds the role.",
    category: "Cryptographic Architecture",
    readTime: "15 min",
    publishedDate: "March 2026",
    slug: "identity-vs-role",
    href: "/insights/identity-vs-role",
  },
  {
    id: "45",
    title: "Functional Erasure: The Legal Standard for 'Beyond Recovery' That Most IT Teams Miss",
    tagline:
      "GDPR doesn't require physical destruction. It requires functional unrecoverability. There's a difference.",
    description:
      "NIST SP 800-88's three sanitization methods, the legal erasure standard under GDPR Article 17, and why cryptographic erasure is the only method that works across distributed and backup systems.",
    category: "Cryptographic Architecture",
    readTime: "15 min",
    publishedDate: "March 2026",
    slug: "functional-erasure",
    href: "/insights/functional-erasure",
  },
  {
    id: "46",
    title:
      "Cryptographic Life-Support: Why Encryption Keys Are the Only Way to Manage Data 'Expiry'",
    tagline:
      "Data doesn't expire naturally. Encryption keys give it a mathematically enforced expiry date.",
    description:
      "How key lifecycle management creates enforceable data retention and deletion — and why this is the only technical approach that satisfies GDPR data minimization across all storage systems.",
    category: "Cryptographic Architecture",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "cryptographic-life-support",
    href: "/insights/cryptographic-life-support",
  },
  {
    id: "47",
    title: "Agentic Data Poisoning: How One Bad Memory Corrupts Your Entire GRC Status",
    tagline:
      "AI agents learn from your data. Poisoned data produces poisoned compliance decisions.",
    description:
      "How AI agent memory architectures (RAG, fine-tuning, in-context) create new attack surfaces — and how cryptographic data provenance prevents poisoned training data from corrupting GRC decisions.",
    category: "AI Governance",
    readTime: "15 min",
    publishedDate: "March 2026",
    slug: "agentic-data-poisoning",
    href: "/insights/agentic-data-poisoning",
  },
  {
    id: "48",
    title: "The Poisoned Feedback Loop: How AI Agents Learn Bad Security Habits From Your Team",
    tagline:
      "Your team's workarounds train your AI agents. The result: an agent that treats violations as normal.",
    description:
      "How compliance exceptions and workarounds become training signals for AI agents — and the model governance architecture that prevents your team's bad habits from becoming your agent's default behavior.",
    category: "AI Governance",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "poisoned-feedback-loop",
    href: "/insights/poisoned-feedback-loop",
  },
  {
    id: "49",
    title: "Kill Switches for Agents: Why Every Automated GRC System Needs a Hard Stop",
    tagline: "An AI agent that can't be stopped is a liability, not a compliance tool.",
    description:
      "How to implement cryptographically verifiable kill switches for AI agents — satisfying EU AI Act Article 9 risk management and GDPR Article 22 human oversight requirements.",
    category: "AI Governance",
    readTime: "13 min",
    publishedDate: "March 2026",
    slug: "kill-switches-agents",
    href: "/insights/kill-switches-agents",
  },
  {
    id: "50",
    title: "The CCPA 'Cure Period' Is Dead: Why Regulators Have Ended Grace Periods",
    tagline:
      "California's 30-day cure period is gone. You no longer get a warning before the fine.",
    description:
      "CPRA eliminated California's cure period effective January 2023. The California Privacy Protection Agency's enforcement posture and how other states are following.",
    category: "Regulatory Intelligence",
    readTime: "13 min",
    publishedDate: "March 2026",
    slug: "ccpa-cure-period-dead",
    href: "/insights/ccpa-cure-period-dead",
  },
  {
    id: "51",
    title: "Dark Patterns in Data Collection: How Your UI is Earning You a $5M Fine",
    tagline: "Pre-checked boxes. Buried opt-outs. Your design team built a compliance violation.",
    description:
      "The EDPB's six dark pattern categories, the CNIL's €150M fine against Google, and the privacy-by-design consent architecture that replaces dark patterns with verifiable consent.",
    category: "Regulatory Intelligence",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "dark-patterns-data",
    href: "/insights/dark-patterns-data",
  },
  {
    id: "52",
    title:
      "Data Minimization Is No Longer Optional: Why 'Collecting Everything' Is Now a Liability",
    tagline:
      "Every unnecessary byte in your data lake is regulatory exposure, not a business asset.",
    description:
      "GDPR Article 5(1)(c), FTC enforcement against unnecessary data collection, and the technical tools for automated data classification and retention management.",
    category: "Regulatory Intelligence",
    readTime: "14 min",
    publishedDate: "March 2026",
    slug: "data-minimization-mandate",
    href: "/insights/data-minimization-mandate",
  },
  {
    id: "53",
    title: "Automated Decision Making: The New Regulatory Target in California and Europe",
    tagline:
      "Your algorithms make decisions about people's lives. That's now a regulated activity.",
    description:
      "GDPR Article 22, CPRA ADMT opt-out rights, EU AI Act high-risk AI systems, and the explainability architecture that satisfies GDPR Recital 71's meaningful information requirement.",
    category: "Regulatory Intelligence",
    readTime: "15 min",
    publishedDate: "March 2026",
    slug: "automated-decision-making",
    href: "/insights/automated-decision-making",
  },
  {
    id: "54",
    title: "Supply Chain Contamination: How Your 4th-Party Vendor's Breach Becomes Your Problem",
    tagline:
      "You vetted your vendor. Did you vet their vendors? SolarWinds reached 18,000 organizations through one supplier.",
    description:
      "The anatomy of a supply chain attack, DORA third-party ICT risk requirements, GDPR processor liability chains, and cryptographic supply chain verification.",
    category: "Regulatory Intelligence",
    readTime: "15 min",
    publishedDate: "March 2026",
    slug: "supply-chain-contamination",
    href: "/insights/supply-chain-contamination",
  },
];

export default function Blog() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Blog | Halogate - Compliance & Regulatory Insights";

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

    const description =
      "Expert analysis on privacy regulation, financial compliance, and GRC for regulated industries.";
    setMetaTag("description", description, false);
    setMetaTag("og:title", "Blog | Halogate - Compliance & Regulatory Insights");
    setMetaTag("og:description", description);
    setMetaTag("og:type", "website");
    setMetaTag("og:site_name", "Halogate");

    return () => {
      document.title = "Halogate";
    };
  }, []);
  const featuredPosts = blogPosts.filter((post) => post.featured);
  const allRegularPosts = blogPosts.filter((post) => !post.featured);
  const regularPosts = selectedCategory
    ? allRegularPosts.filter((post) => post.category === selectedCategory)
    : allRegularPosts;

  const categories = Array.from(new Set(blogPosts.map((post) => post.category)));

  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleNewsletterSubscribe = () => {
    if (!newsletterEmail.trim()) {
      toast({
        title: "Email required",
        description: "Please enter your email address to subscribe.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Thanks for subscribing!",
      description: "You'll receive our weekly regulatory updates and compliance",
    });
    setNewsletterEmail("");
  };

  return (
    <PublicLayout breadcrumbs={[{ label: "Blog" }]}>
      {" "}
      <div className="py-16 px-4 sm:px-6" data-testid="blog-page">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="text-center mb-16 animate-in fade-in-0 duration-700">
            {" "}
            <Badge
              className="mb-4 bg-purple-500/10 text-purple-400 border-purple-500/20"
              data-testid="badge-page-header"
            >
              {" "}
              <Zap className="h-3 w-3 mr-1" /> Regulatory Reality Check
            </Badge>{" "}
            <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-page-title">
              {" "}
              Blog
            </h1>{" "}
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-2">
              {" "}
              Compliance Guides for Crypto Firms Who Don't Have Time to Fail
            </p>{" "}
            <p className="text-base text-gray-500 dark:text-gray-500 max-w-2xl mx-auto">
              {" "}
              No fluff. No jargon. Just actionable intelligence on MiCA, DORA, Travel Rule, and the
              regulations that will shut you down if you ignore them.
            </p>{" "}
          </div>{" "}
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2 mb-8" data-testid="category-filter">
            {" "}
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              data-testid="filter-all"
            >
              {" "}
              All
            </Button>{" "}
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                data-testid={`filter-${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              >
                {" "}
                {category}
              </Button>
            ))}
          </div>{" "}
          {/* Featured Posts */}
          {featuredPosts.length > 0 && !selectedCategory && (
            <div className="mb-16">
              {" "}
              <div className="flex items-center gap-2 mb-6">
                {" "}
                <TrendingUp className="h-5 w-5 text-purple-500" />{" "}
                <h2 className="text-2xl font-bold">Featured Guides</h2>{" "}
              </div>{" "}
              <div className="grid lg:grid-cols-2 gap-6">
                {" "}
                {featuredPosts.map((post) => (
                  <Card
                    key={post.id}
                    className="group overflow-visible hover-elevate transition-all bg-teal-500/[0.03] dark:bg-teal-500/[0.02] border-gray-200 dark:border-white/10"
                    data-testid={`card-featured-${post.id}`}
                  >
                    {" "}
                    <CardHeader className="pb-4">
                      {" "}
                      <div className="flex items-center gap-2 mb-3">
                        {" "}
                        <Badge
                          variant="secondary"
                          className="bg-purple-500/10 text-purple-500 border-purple-500/20"
                        >
                          {" "}
                          {post.category}
                        </Badge>{" "}
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          {" "}
                          <Clock className="h-3 w-3" /> {post.readTime}
                        </span>{" "}
                      </div>{" "}
                      <CardTitle className="text-2xl group-hover:text-purple-500 transition-colors mb-3">
                        {" "}
                        <Link href={post.href || `/blog/${post.slug}`}> {post.title}</Link>{" "}
                      </CardTitle>{" "}
                      <p className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-3 italic">
                        {" "}
                        "{post.tagline}"
                      </p>{" "}
                      <CardDescription className="text-base">
                        {" "}
                        {post.description}
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          {" "}
                          <Calendar className="h-3 w-3" /> {post.publishedDate}
                        </span>{" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          data-testid={`button-read-${post.id}`}
                        >
                          <Link href={post.href || `/blog/${post.slug}`}>
                            {" "}
                            Read Guide
                            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />{" "}
                          </Link>
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </div>
          )}
          {/* All Posts */}
          {regularPosts.length > 0 && (
            <div>
              {" "}
              <div className="flex items-center gap-2 mb-6">
                {" "}
                <FileText className="h-5 w-5 text-purple-500" />{" "}
                <h2 className="text-2xl font-bold">All Guides</h2>{" "}
              </div>{" "}
              <div className="space-y-6">
                {" "}
                {regularPosts.map((post) => (
                  <Card
                    key={post.id}
                    className="group overflow-visible hover-elevate transition-all bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10"
                    data-testid={`card-post-${post.id}`}
                  >
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        {" "}
                        <div className="flex-1">
                          {" "}
                          <div className="flex items-center gap-2 mb-2">
                            {" "}
                            <Badge
                              variant="secondary"
                              className="bg-purple-500/10 text-purple-500 border-purple-500/20"
                            >
                              {" "}
                              {post.category}
                            </Badge>{" "}
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              {" "}
                              <Clock className="h-3 w-3" /> {post.readTime}
                            </span>{" "}
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              {" "}
                              <Calendar className="h-3 w-3" /> {post.publishedDate}
                            </span>{" "}
                          </div>{" "}
                          <CardTitle className="text-xl group-hover:text-purple-500 transition-colors mb-2">
                            {" "}
                            <Link href={post.href || `/blog/${post.slug}`}> {post.title}</Link>{" "}
                          </CardTitle>{" "}
                          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 italic">
                            {" "}
                            "{post.tagline}"
                          </p>{" "}
                          <CardDescription>{post.description}</CardDescription>{" "}
                        </div>{" "}
                        <Button
                          variant="outline"
                          asChild
                          className="flex-shrink-0"
                          data-testid={`button-read-post-${post.id}`}
                        >
                          <Link href={post.href || `/blog/${post.slug}`}>
                            {" "}
                            Read Guide
                            <ArrowRight className="ml-2 h-4 w-4" />{" "}
                          </Link>
                        </Button>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                  </Card>
                ))}
              </div>{" "}
            </div>
          )}
          <Card className="mt-20 bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
            {" "}
            <CardContent className="p-8 text-center">
              {" "}
              <h2 className="text-2xl font-bold mb-4">
                {" "}
                Reading About Compliance ≠ Being Compliant
              </h2>{" "}
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                {" "}
                These guides show you the problems. Halogate solves them. Get cryptographic proof,
                continuous monitoring, and audit-ready evidence—automatically.
              </p>{" "}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {" "}
                <Button
                  size="lg"
                  asChild
                  className="bg-gradient-to-r from-purple-600 to-purple-500"
                  data-testid="button-free-assessment"
                >
                  <Link href="/compliance-scorecard">
                    {" "}
                    Take Free Assessment
                    <ArrowRight className="ml-2 h-5 w-5" />{" "}
                  </Link>
                </Button>{" "}
                <Button size="lg" variant="outline" asChild data-testid="button-book-demo">
                  <Link href="/request-demo"> Book a Demo</Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Newsletter Signup */}
          <Card className="mt-8 border-gray-200 dark:border-white/10" data-testid="card-newsletter">
            {" "}
            <CardContent className="p-8">
              {" "}
              <div className="flex flex-col gap-4">
                {" "}
                <div>
                  {" "}
                  <h3 className="text-xl font-bold mb-2">Get New Guides in Your Inbox</h3>{" "}
                  <p className="text-gray-600 dark:text-gray-400">
                    {" "}
                    Weekly regulatory updates, compliance deep-dives, and no-BS analysis.
                    Unsubscribe anytime.
                  </p>{" "}
                </div>{" "}
                <div className="flex flex-col sm:flex-row gap-3">
                  {" "}
                  <Input
                    type="email"
                    placeholder="you@company.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1"
                    data-testid="input-newsletter-email"
                  />{" "}
                  <Button
                    size="lg"
                    onClick={handleNewsletterSubscribe}
                    data-testid="button-subscribe-newsletter"
                  >
                    {" "}
                    <Mail className="mr-2 h-4 w-4" /> Subscribe
                  </Button>{" "}
                </div>{" "}
                <DataCollectionDisclaimer variant="minimal" />{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
