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
  Hash,
  ArrowLeft,
  ChevronRight,
  Database,
  Globe,
  Scale,
  Layers,
  ShieldCheck,
  Zap,
  FileText,
  Clock,
  Landmark,
  Gavel,
  ShieldAlert,
  GitBranch,
  Fingerprint,
  Link2,
} from "lucide-react";

export default function InsightTruthLayer() {
  useEffect(() => {
    const title = "The Truth Layer: How to Prove Data Integrity to a Regulator Without Revealing the Data";
    const description = "Zero-knowledge proofs aren't just a cryptography concept — they're the future of regulatory defense. Learn how the Truth Layer replaces trust with proof.";
    const url = "https://halogate.io/insights/truth-layer";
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
    { number: "1.0", title: "The Privacy Paradox in Compliance", id: "privacy-paradox" },
    { number: "2.0", title: "The Lie: Transparency Requires Exposure", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The High Cost of Evidence Sprawl", id: "evidence" },
    { number: "4.0", title: "The Liability: 'Trust Me' is Not a Strategy", id: "liability" },
    { number: "5.0", title: "The Solution: Merkle-Based Truth Anchoring", id: "solution-framework" },
    { number: "6.0", title: "Technical Architecture: Halogate's Bitcoin Anchoring", id: "architecture" },
    { number: "7.0", title: "Auditor Workflow: From Sampling to Proof", id: "workflow" },
    { number: "8.0", title: "Implementation Path: Building the Layer", id: "implementation" },
    { number: "9.0", title: "Conclusion: The End of Algorithmic Guesswork", id: "conclusion" },
  ];

  const citations = [
    {
      title: "RFC 3161: Internet X.509 Public Key Infrastructure Time-Stamp Protocol (TSP)",
      url: "https://datatracker.ietf.org/doc/html/rfc3161",
      description: "The industry standard for trusted timestamping, essential for proving temporal validity.",
    },
    {
      title: "NIST SP 800-147: BIOS Protection Guidelines",
      url: "https://csrc.nist.gov/publications/detail/sp/800-147/final",
      description: "Guidelines for hardware-rooted trust, providing the foundation for the Truth Layer's physical security.",
    },
    {
      title: "Merkle Tree Proofs for Data Integrity (Ralph Merkle, 1979)",
      url: "https://en.wikipedia.org/wiki/Merkle_tree",
      description: "The mathematical foundation for aggregating large datasets into a single verifiable hash.",
    },
    {
      title: "Bitcoin: A Peer-to-Peer Electronic Cash System (Satoshi Nakamoto)",
      url: "https://bitcoin.org/bitcoin.pdf",
      description: "The seminal paper describing the blockchain mechanism used by Halogate for immutable anchoring.",
    },
    {
      title: "GDPR Article 5(1)(f): Integrity and Confidentiality",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description: "Mandates that personal data must be processed in a manner that ensures appropriate security, including protection against unauthorized or unlawful processing.",
    },
  ];

  const sections = [
    {
      id: "privacy-paradox",
      number: "1.0",
      title: "The Privacy Paradox in Compliance",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Shield className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">"The core paradox of modern compliance is the requirement to prove everything while exposing nothing. In the age of algorithmic enforcement, 'trust me' is not a strategy. Verification is."</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">— Geoffrey Madu, Founder & CEO, Halogate</p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">When a regulator like a Data Protection Authority (DPA) under GDPR or a financial supervisor under MiCA audits an organization, they ask for evidence. Traditionally, this evidence is a copy of a record: a log file, a database export, or a signed document. The act of sharing this evidence, however, creates a new and often more severe risk: the risk of evidence sprawl.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Sensitive Personally Identifiable Information (PII) leaves the secure environment of the organization and resides on auditor laptops, regulatory portals, and third-party storage. The very process designed to ensure security becomes a vector for a massive data breach. This is the privacy paradox: the more you prove you are secure, the more you expose yourself to insecurity.</p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Transparency Requires Exposure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The industry has accepted a fundamental lie: that transparency with regulators requires the exposure of raw data. This lie is rooted in a technical limitation that is forty years old. In the pre-blockchain era, the only way to verify a record was to look at the record itself. Auditors relied on human inspection, and regulators relied on trust in the auditor's report.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This model is obsolete. It is perfectly possible to provide 100% mathematical certainty about the state, existence, and timing of a record without ever revealing the record's content. To continue sharing raw PII with auditors in 2026 is like sending a physical bank vault across the ocean just to prove you have a gold bar inside. It is inefficient, expensive, and incredibly dangerous.</p>
        </div>
      ),
    },
    {
      id: "evidence",
      number: "3.0",
      title: "The Evidence: The High Cost of Evidence Sprawl",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The consequences of traditional evidence sharing are documented and severe. In multiple high-profile breaches, the data stolen from a "secure" organization was actually found in the unencrypted backups or laptops of their third-party auditors. Evidence sprawl is not a theoretical risk; it is a primary attack vector.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6 text-center">
                <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">Data Sprawl</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">PII leaves secure zones and resides on insecure auditor laptops and regulatory portals.</p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6 text-center">
                <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">Integrity Disputes</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Without cryptographic anchors, auditors can question if records were modified for the audit.</p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6 text-center">
                <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">Temporal Uncertainty</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Proving exactly when a document was created is impossible with standard file metadata.</p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">A study by the Ponemon Institute found that breaches involving third parties (including auditors) cost an average of $370,000 more than breaches that were contained within the primary organization. Furthermore, the lack of a cryptographic "Truth Layer" means that audits are always reactive, always based on sampling, and always subject to human error.</p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "4.0",
      title: "The Liability: 'Trust Me' is Not a Strategy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">For the modern executive, the liability of the "trust-based" audit model is existential. In a post-Sullivan world, CISOs are being held personally responsible for the veracity of their compliance statements. If an auditor misses a critical flaw, or if a regulator determines that the evidence provided was incomplete or inaccurate, the CISO is the one who faces the legal fallout.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Under GDPR and MiCA, the burden of proof is on the organization. You must be able to demonstrate compliance "at all times," not just once a year during an audit. If you cannot provide a continuous, immutable record of your controls, you are in a state of permanent liability. Relying on an auditor's "sampling" of your data is an admission that you don't actually know if you are compliant across your entire dataset.</p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-amber-500" /> The Legal Standard
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">"The organization shall be able to demonstrate compliance with the principles..." (GDPR Art 5.2). In a court of law, a cryptographic proof is an objective fact; a signed auditor's report is an expert opinion. Objective facts win cases.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution: Merkle-Based Truth Anchoring",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The solution is the "Truth Layer"—a cryptographic architecture that separates data utility from data integrity. By utilizing Merkle tree mechanics, hash commitments, and public blockchain anchoring, organizations can provide mathematical proof of a record's state without ever revealing the data.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">Pillars of the Truth Layer</h4>
            <div className="space-y-3">
              {[
                { title: "Hash Commitments", desc: "Every record is hashed at the moment of creation, creating a permanent, unique digital fingerprint.", icon: Hash },
                { title: "Merkle Aggregation", desc: "Millions of records are aggregated into a single root hash, ensuring that the integrity of the whole depends on the integrity of every part.", icon: GitBranch },
                { title: "Public Anchoring", desc: "The Merkle root is anchored to the Bitcoin blockchain, creating a globally verifiable, immutable timestamp.", icon: Landmark },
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
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This architecture allows for "Selective Disclosure." You commit to the integrity of your entire dataset at the root, and then you surgically reveal only the specific proofs needed for a particular audit query. The auditor verifies the proof against the public blockchain and is mathematically certain of the record's validity without ever seeing the PII.</p>
        </div>
      ),
    },
    {
      id: "architecture",
      number: "6.0",
      title: "Technical Architecture: Halogate's Bitcoin Anchoring",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Halogate's implementation of the Truth Layer utilizes the Bitcoin blockchain as the ultimate root of trust. By embedding a Merkle root into an <code>OP_RETURN</code> transaction, we leverage the most secure and immutable network in human history to provide a universal timestamp.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4">Temporal Proof (RFC 3161)</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">We combine Bitcoin's block time with RFC 3161 compliant timestamping. This provides a dual-layer proof of existence that satisfies both cryptographic and traditional legal standards for temporal evidence.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> NIST-validated time sources</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Immutable block heights</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Non-repudiable state proofs</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4">Zero-Knowledge Verifiability</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Auditors use our public verifier to check a Merkle proof against the Bitcoin blockchain. They never need access to your internal systems or raw data.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> 100% data privacy for PII</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> 100% certainty for auditors</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Globally verifiable state</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "workflow",
      number: "7.0",
      title: "Auditor Workflow: From Sampling to Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The Truth Layer transforms the auditor's workflow from a "hunt for evidence" to a "verification of proof." Instead of requesting 50 random records, the auditor asks the Truth Layer to verify the integrity of the entire dataset. If the root hash matches the anchored hash, the auditor knows that not a single bit has been altered since the commitment was made.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">The Verification Path</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { step: "1. The Query", desc: "Auditor requests proof for a specific set of records (e.g., all KYC checks in Q3).", icon: Search },
                { step: "2. The Proof", desc: "The Truth Layer generates a Merkle inclusion proof for each record in the set.", icon: Layers },
                { step: "3. The Verification", desc: "The auditor's system validates the proof against the public blockchain anchor.", icon: ShieldCheck },
                { step: "4. The Attestation", desc: "The auditor issues an attestation based on mathematical certainty, not just sampling.", icon: Gavel },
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
      id: "implementation",
      number: "8.0",
      title: "Implementation Path: Building the Layer",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Implementing a Truth Layer is not a "rip and replace" project. It is an augmentation layer that sits on top of your existing data infrastructure. It captures "fingerprints" of your activity as it happens, creating a continuous, verifiable trail of compliance.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The journey starts with identifying your "High-Liability Records"—the data that regulators care about most (KYC logs, consent records, access logs). Once these are integrated into the Truth Layer, you have an immediate, verifiable defense for your most critical compliance obligations. From there, you can expand the layer to cover your entire control framework, moving toward a state of continuous, autonomous compliance.</p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6 text-center">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Strategy Session</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Learn how to build your Truth Layer and eliminate the liability of trust-based compliance.</p>
              <a href="/request-demo" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                Book a Technical Deep Dive <ArrowRight className="h-4 w-4" />
              </a>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: The End of Algorithmic Guesswork",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The transition from "Trust me" to "Prove it" is the most significant shift in the history of regulatory compliance. The organizations that thrive in the coming decade will be those that embrace cryptographic verification as a core business value. The Truth Layer is not just a security tool; it is a strategic asset that allows you to operate with a level of speed, certainty, and privacy that was previously impossible.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Don't wait for the next breach or the next failed audit to realize that your trust-based strategy is a liability. Build your Truth Layer today and start relying on proof.</p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify a Hash</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">See how Halogate's verifier works live with real blockchain data.</p>
                <a href="/verify-hash" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm">
                  Try the Verifier <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Explore the Blog</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Read more about the future of cryptographic governance and GRC.</p>
                <a href="/public/blog" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                  Read More <ArrowRight className="h-4 w-4" />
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
      title="The Truth Layer: How to Prove Data Integrity to a Regulator Without Revealing the Data"
      subtitle="Zero-knowledge proofs aren't just a cryptography concept — they're the future of regulatory defense."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      abstract="The core paradox of modern compliance is the requirement to prove everything while exposing nothing. Regulators demand evidence of compliance, but providing that evidence often involves exposing sensitive Personally Identifiable Information (PII) or trade secrets, creating new privacy risks. This paper introduces the 'Truth Layer' — a cryptographic architecture that separates data utility from data integrity. By utilizing Merkle proof mechanics, hash commitments, and public blockchain anchoring (specifically Bitcoin), organizations can provide mathematical proof of a record's existence, state, and temporal validity without ever revealing the underlying data."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Truth"
      tags={["Merkle Proofs", "Zero-Knowledge", "Data Integrity", "Bitcoin Anchoring", "RFC 3161"]}
    />
  );
}
