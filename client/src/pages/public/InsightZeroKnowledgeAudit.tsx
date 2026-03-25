import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Database,
  EyeOff,
  FileText,
  Fingerprint,
  Gavel,
  GitBranch,
  Globe,
  Hash,
  Landmark,
  Link2,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  UserCheck,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightZeroKnowledgeAudit() {
  useEffect(() => {
    const title = "The Zero-Knowledge Audit: Proving Compliance Without Exposing PII";
    const description = "Proving compliance without exposing sensitive data is the future of GRC. Learn how Zero-Knowledge proofs and Merkle trees enable the ZK-Audit framework.";
    const url = "https://halogate.io/insights/zero-knowledge-audit";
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
    { number: "1.0", title: "The Compliance-Privacy Paradox", id: "paradox" },
    { number: "2.0", title: "The Lie: Auditing Requires Access", id: "the-lie" },
    { number: "3.0", title: "The Evidence: PII Exposure in Traditional Audits", id: "evidence" },
    { number: "4.0", title: "The Liability: The Risk of the 'Auditor Copy'", id: "liability" },
    { number: "5.0", title: "The Solution: The ZK-Audit Framework", id: "solution-framework" },
    { number: "6.0", title: "Technical Pillars: Commitments and Range Proofs", id: "pillars" },
    { number: "7.0", title: "GDPR Alignment: Privacy by Design", id: "gdpr" },
    { number: "8.0", title: "Implementation Path: From Logs to Proofs", id: "implementation" },
    { number: "9.0", title: "Conclusion: The End of Sampling", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 25: Data Protection by Design and by Default",
      url: "https://gdpr-info.eu/art-25-gdpr/",
      description: "Mandates that organizations implement technical measures that give effect to data protection principles.",
    },
    {
      title: "Zero-Knowledge Proofs (ZKP) - A Technical Overview (NIST)",
      url: "https://csrc.nist.gov/glossary/term/zero_knowledge_proof",
      description: "NIST definition and security properties of ZKPs for cryptographic verification.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689) - Transparency Obligations",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "New transparency requirements for AI systems that can be satisfied via ZK-Audits.",
    },
    {
      title: "ENISA Guidelines on Cryptographic Mechanisms",
      url: "https://www.enisa.europa.eu/publications/cryptographic-mechanisms-recommendations-2024",
      description: "Recommendations for using advanced cryptography (including ZKPs) in financial and data protection contexts.",
    },
    {
      title: "Schrems II Decision (C-311/18) - Data Transfer Impacts",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62018CJ0311",
      description: "Reinforces the need for technical measures that prevent unauthorized access during data transfers.",
    },
  ];

  const sections = [
    {
      id: "paradox",
      number: "1.0",
      title: "The Compliance-Privacy Paradox",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Shield className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">"GDPR says prove everything. Privacy says reveal nothing. Cryptography says: both are possible. The most secure data is the data you never have to share."</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">— Geoffrey Madu, Founder & CEO, Halogate</p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">For decades, the Tension between regulatory accountability and data privacy has been a zero-sum game. To prove compliance, an organization must expose its data. To protect privacy, it must hide its data. This "Compliance-Privacy Paradox" has forced organizations to choose between regulatory risk and security risk, often resulting in expensive, manual compromises that satisfy neither.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Traditional auditing relies on direct inspection. An auditor picks a sample of records, views the raw PII (names, birthdates, addresses), and verifies the process. This act of "sampling" is a double failure: it provides only statistical assurance (missing 95% of the data), while simultaneously creating a new breach surface area by putting raw PII onto auditor laptops and into external portals.</p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Auditing Requires Access",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The GRC industry is built on a fundamental lie: that the only way to audit a process is to see the data that passed through it. This lie is profitable for consultants but disastrous for security. It perpetuates a model of "compliance theater" where the goal is to satisfy an auditor's checklist rather than to actually secure the data.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">In reality, modern cryptography has made this model obsolete. Zero-Knowledge Proofs (ZKPs) allow a "Prover" to convince a "Verifier" that a statement is true without revealing anything else. You can prove a customer is over 18 without knowing their birthdate. You can prove a transaction did not involve a sanctioned entity without knowing the transaction amount. To continue sharing raw PII with auditors is an admission of technical debt, not a standard of professional practice.</p>
        </div>
      ),
    },
    {
      id: "evidence",
      number: "3.0",
      title: "The Evidence: PII Exposure in Traditional Audits",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The risks of traditional auditing are documented in the rising count of "Third-Party Breaches." In 2024, multiple healthcare providers were forced to notify millions of patients because their data was stolen from the servers of a "compliance partner." These partners were not the target; they were merely the weakest link in the chain of trust.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <EyeOff className="h-5 w-5 text-red-500" /> Traditional Audit Risk
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Exposure of PII to third parties, increased breach surface area, and reliance on sampling which can miss systemic failures.
                </p>
              </CardContent>
            </Card>
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <UserCheck className="h-5 w-5 text-green-500" /> ZK-Audit Solution
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Mathematical proof of compliance across 100% of records without exposing a single data field to the auditor.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Furthermore, traditional audits are point-in-time snapshots. They tell you that you were compliant on the day the auditor looked, but they say nothing about the 364 days between audits. This "static compliance" is a liability that provides a false sense of security while leaving the organization exposed to real-time threats.</p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "4.0",
      title: "The Liability: The Risk of the 'Auditor Copy'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The "Auditor Copy" is a ticking time bomb. Every spreadsheet, every screenshot, and every database export you provide to an auditor is a new liability. If that auditor is breached, YOU are still the data controller under GDPR. YOU are the one who will face the fines, the class-action lawsuits, and the damage to your reputation.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">For the CISO, this is a personal liability. Boards of Directors are no longer accepting "we passed our audit" as a defense after a breach. They are asking: "If we passed the audit, why were we vulnerable?" The answer is usually that the audit was based on a flawed sample or that the evidence sharing itself created the vulnerability. In 2026, relying on a trust-based audit is a career-ending decision.</p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                <Gavel className="h-5 w-5 text-amber-500" /> Regulatory Scrutiny
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">Regulators are increasingly questioning the validity of "third-party attestations" that are not backed by cryptographic proof. The EU AI Act specifically calls for "verifiable transparency," a standard that cannot be met by traditional manual auditing methods.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution: The ZK-Audit Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The Zero-Knowledge Audit (ZK-Audit) framework replaces trust with mathematical proof. It allows organizations to demonstrate 100% compliance across 100% of their data, in real-time, without exposing a single bit of raw PII to the auditor.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">Pillars of the ZK-Audit</h4>
            <div className="space-y-3">
              {[
                { title: "Commitment Schemes", desc: "Organizations commit to their data state using hashes, ensuring they cannot change records after the fact.", icon: Hash },
                { title: "Zero-Knowledge Proofs", desc: "Technical proofs (zk-SNARKs or STARKs) are generated to verify statements about the data without revealing the data.", icon: Zap },
                { title: "Merkle Aggregation", desc: "Proofs for individual records are aggregated into a single verifiable root hash anchored to a blockchain.", icon: GitBranch },
              ].map((pillar) => (
                <div key={pillar.title} className="flex gap-4 p-4 rounded-lg bg-teal-500/5 border border-teal-500/20">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500"><pillar.icon className="h-4 w-4" /></div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">{pillar.title}</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "pillars",
      number: "6.0",
      title: "Technical Pillars: Commitments and Range Proofs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The ZK-Audit is built on advanced cryptographic primitives that have moved from academia to enterprise production. These primitives allow for "Selective Disclosure"—sharing exactly what is needed for verification and nothing more.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Range Proofs</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Prove a value falls within a certain range (e.g., 'Age > 18' or 'Balance < $10,000') without revealing the actual value.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Bulletproofs / SNARKs</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Homomorphic encryption properties</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> High-performance verification</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Membership Proofs</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Prove that a specific record is part of a sanctioned-screened set without revealing the record itself.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Merkle inclusion proofs</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Bitcoin anchoring for temporal validity</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Non-repudiation of state</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">By utilizing these tools, the ZK-Audit provides a "Verification Portal" for auditors. The auditor enters a query, the ZK-Audit generates a proof, and the auditor verifies that proof against the public anchor. They never see the data, yet they are more certain of the result than they ever were with manual sampling.</p>
        </div>
      ),
    },
    {
      id: "gdpr",
      number: "7.0",
      title: "GDPR Alignment: Privacy by Design",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">GDPR Article 25 mandates "Privacy by Design and by Default." The ZK-Audit is the ultimate realization of this principle. It transforms compliance from an administrative burden into an architectural feature.</p>
          <div className="space-y-3">
            {[
              { title: "Data Minimization", desc: "No PII is shared during the audit process, satisfying Article 5(1)(c).", icon: EyeOff },
              { title: "Storage Limitation", desc: "The auditor does not need to store copies of your data, satisfying Article 5(1)(e).", icon: Database },
              { title: "Accountability", desc: "Every control event is cryptographically anchored, providing a continuous, immutable audit trail.", icon: Landmark },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500"><item.icon className="h-3 w-3" /></div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-xs">{item.title}</div>
                  <p className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "8.0",
      title: "Implementation Path: From Logs to Proofs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The transition to a ZK-Audit is a journey toward technical maturity. It begins with identifying high-risk data flows and augmenting them with cryptographic commitments.</p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { step: "1. Hash Commitments", desc: "Implement hashing for all compliance-relevant logs and database records.", icon: Hash },
                { step: "2. Merkle Anchoring", desc: "Aggregate hashes into Merkle trees and anchor roots to a public blockchain.", icon: GitBranch },
                { step: "3. Proof Generation", desc: "Deploy ZK-Provers to generate range and membership proofs for auditor queries.", icon: Zap },
                { step: "4. Continuous Verification", desc: "Move from point-in-time audits to a state of real-time, continuous proof.", icon: Clock },
              ].map((item) => (
                <div key={item.step} className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10">
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1 flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-teal-500" /> {item.step}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: The End of Sampling",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The ZK-Audit represents the end of the era of "sampling" and the beginning of the era of "certainty." It allows organizations to be radically transparent with regulators while remaining radically private with their data. This is not just a cryptographic advancement; it is a business revolution that eliminates the single biggest source of risk in the modern compliance stack.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">At Halogate, we believe that the only way to secure the autonomous enterprise of 2026 is to build it on a foundation of proof. The ZK-Audit is that foundation. Don't wait for your next audit to fail or your next compliance partner to be breached. Start building your Zero-Knowledge future today.</p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Demo</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">See how Halogate implements the ZK-Audit framework for the world's most regulated firms.</p>
                <a href="/request-demo" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify Proof</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Visit the Verifier and see how ZK-Proofs replace vendor promises live.</p>
                <a href="/verify-hash" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm">
                  Try the Verifier <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Zero-Knowledge Audit: Proving You're Compliant Without Exposing a Single PII Record"
      subtitle="GDPR says prove everything. Privacy says reveal nothing. Cryptography says: both are possible."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="20 min read"
      abstract="The tension between regulatory accountability and data privacy is reaching a breaking point. Organizations are caught between GDPR's requirement to demonstrate compliance and the inherent risk of exposing sensitive data to third-party auditors and regulators. This whitepaper proposes the 'Zero-Knowledge Audit' (ZK-Audit) framework. By leveraging Zero-Knowledge proofs (ZKP), Merkle trees, and cryptographic commitment schemes, organizations can satisfy the standard of proof required by regulators without revealing any underlying Personally Identifiable Information (PII)."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Truth"
      tags={["ZK-Proofs", "Privacy Engineering", "GDPR", "Merkle Trees", "Commitment Schemes"]}
    />
  );
}
