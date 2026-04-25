import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Shield,
  ShieldCheck,
  Lock,
  Search,
  Hash,
  ArrowRight,
  Database,
  Globe,
  Scale,
  Layers,
  Zap,
  FileText,
  Clock,
  Landmark,
  Gavel,
  ShieldAlert,
  GitBranch,
  Fingerprint,
  Link2,
  CheckCircle2,
  Binary,
  Target,
  Network,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightTruthLayer() {
  useEffect(() => {
    const title = "The Truth Layer: Zero-Knowledge Proof Architecture for Regulatory Attestation";
    const description =
      "A technical analysis of zero-knowledge proof (ZKP) frameworks and Merkle-based commitment schemes for verifiable regulatory reporting without exposure of sensitive data.";
    const url = "https://halogate.io/insights/truth-layer";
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
    { number: "1.0", title: "The Problem of Data Exposure in Compliance", id: "problem-exposure" },
    {
      number: "2.0",
      title: "Zero-Knowledge Proofs (ZKP): Fundamental Principles",
      id: "zkp-principles",
    },
    {
      number: "3.0",
      title: "Merkle Tree Architectures for Commitment Schemes",
      id: "merkle-architecture",
    },
    { number: "4.0", title: "RFC 3161 and Temporal Proof of Existence", id: "temporal-proof" },
    {
      number: "5.0",
      title: "Sovereign Anchoring on Global Immutability Layers",
      id: "sovereign-anchoring",
    },
    {
      number: "6.0",
      title: "Privacy-Preserving Verification Workflows",
      id: "verification-workflows",
    },
    {
      number: "7.0",
      title: "Regulatory Alignment with GDPR Article 5(1)(f)",
      id: "gdpr-alignment",
    },
    {
      number: "8.0",
      title: "Selective Disclosure and Cryptographic Proofs",
      id: "selective-disclosure",
    },
    {
      number: "9.0",
      title: "Technical Roadmap for Truth Layer Implementation",
      id: "technical-roadmap",
    },
    { number: "10.0", title: "The Future of Verifiable Attestation", id: "future-attestation" },
  ];

  const citations = [
    {
      title: "RFC 3161: Internet X.509 Public Key Infrastructure Time-Stamp Protocol (TSP)",
      url: "https://datatracker.ietf.org/doc/html/rfc3161",
      description:
        "The industry standard for trusted timestamping, essential for proving temporal validity.",
    },
    {
      title: "NIST SP 800-147: BIOS Protection Guidelines",
      url: "https://csrc.nist.gov/publications/detail/sp/800-147/final",
      description:
        "Guidelines for hardware-rooted trust, providing the foundation for the Truth Layer's physical security.",
    },
    {
      title: "Merkle Tree Proofs for Data Integrity (Ralph Merkle, 1979)",
      url: "https://en.wikipedia.org/wiki/Merkle_tree",
      description:
        "The mathematical foundation for aggregating large datasets into a single verifiable hash.",
    },
    {
      title: "Bitcoin: A Peer-to-Peer Electronic Cash System (Satoshi Nakamoto)",
      url: "https://bitcoin.org/bitcoin.pdf",
      description:
        "The seminal paper describing the blockchain mechanism used for immutable anchoring.",
    },
    {
      title: "GDPR Article 5(1)(f): Integrity and Confidentiality",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Mandates that personal data must be processed in a manner that ensures appropriate security, including protection against unauthorized or unlawful processing.",
    },
  ];

  const sections = [
    {
      id: "problem-exposure",
      number: "1.0",
      title: "The Problem of Data Exposure in Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The traditional model of regulatory compliance relies on direct inspection of raw
            evidence. When an auditor or regulator assesses the state of an organization's controls,
            they typically request direct access to logs, database exports, and signed documents.
            This approach creates a systemic risk: the act of proving compliance necessitates the
            exposure of sensitive Personally Identifiable Information (PII) and internal trade
            secrets.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This risk is compounded by the "auditor copy" problem, where sensitive data leaves the
            controlled environment of the enterprise and resides on the insecure devices or portals
            of third-party auditors. For organizations operating under global frameworks like GDPR
            or MiCA, this creates a fundamental paradox: the more one demonstrates compliance, the
            more one increases the surface area for a potential data breach.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-teal-500" /> Evidence Sprawl
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                A 2024 analysis of third-party breaches reveals that nearly 35% of PII exposure
                occurred not at the data source, but within the repositories of compliance and audit
                partners. This highlights the urgent need for a 'Truth Layer' that separates
                integrity from exposure.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "zkp-principles",
      number: "2.0",
      title: "Zero-Knowledge Proofs (ZKP): Fundamental Principles",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Zero-Knowledge Proofs (ZKPs) provide a cryptographic solution to the compliance paradox.
            At its core, a ZKP allows a 'Prover' to demonstrate to a 'Verifier' that a specific
            statement about a dataset is true, without revealing any information about the dataset
            itself beyond the truth of the statement.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <Binary className="h-5 w-5 text-teal-500" /> Completeness & Soundness
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  A ZKP is 'complete' if a true statement is always accepted, and 'sound' if a false
                  statement is always rejected (within a negligible probability of error).
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <Lock className="h-5 w-5 text-teal-500" /> Zero-Knowledge Property
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The Verifier gains no knowledge of the underlying data. For regulatory audits,
                  this means proving 'age &gt; 18' or 'residency = EU' without sharing a birthdate
                  or address.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The deployment of zk-SNARKs (Zero-Knowledge Succinct Non-Interactive Arguments of
            Knowledge) in the Truth Layer enables non-interactive verification. An organization can
            generate a proof and anchor it to a public record, allowing any authorized regulator to
            verify the state of compliance at any time without further intervention from the
            enterprise.
          </p>
        </div>
      ),
    },
    {
      id: "merkle-architecture",
      number: "3.0",
      title: "Merkle Tree Architectures for Commitment Schemes",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To provide verifiable integrity across massive datasets, the Truth Layer utilizes Merkle
            tree architectures. A Merkle tree allows for the aggregation of millions of individual
            records into a single 'root hash'—a 256-bit fingerprint that represents the entire state
            of the dataset.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              Integrity Aggregation Hierarchy
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Leaf Nodes",
                  desc: "Individual records (e.g., KYC logs, consent timestamps) are hashed (SHA-256).",
                  icon: Hash,
                },
                {
                  title: "Intermediate Nodes",
                  desc: "Adjacent hashes are concatenated and hashed iteratively to build the tree structure.",
                  icon: GitBranch,
                },
                {
                  title: "Merkle Root",
                  desc: "The final hash at the top of the tree, representing the commitment to the entire dataset.",
                  icon: Landmark,
                },
                {
                  title: "Inclusion Proofs",
                  desc: "Mathematical paths showing exactly how a specific leaf hash relates to the root.",
                  icon: Network,
                },
              ].map((comp) => (
                <div
                  key={comp.title}
                  className="flex gap-4 p-4 rounded-lg bg-teal-500/5 border border-teal-500/20"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500">
                    <comp.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">
                      {comp.title}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{comp.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The power of the Merkle tree lies in its 'Inclusion Proof.' An enterprise can provide a
            regulator with a single record and a Merkle path. The regulator can independently verify
            that this record was part of the original commitment anchored to the root hash, without
            needing access to any other record in the tree.
          </p>
        </div>
      ),
    },
    {
      id: "temporal-proof",
      number: "4.0",
      title: "RFC 3161 and Temporal Proof of Existence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Integrity is not just about 'what' was done, but 'when' it was done. Proving the
            temporal validity of a record is critical for satisfying the 'undue delay' requirements
            of GDPR and the operational timelines of DORA.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Truth Layer incorporates the RFC 3161 Time-Stamp Protocol (TSP) to create a trusted
            temporal anchor. A Time-Stamping Authority (TSA) receives the Merkle root hash and signs
            it with a NIST-validated time source. This creates a non-repudiable proof of existence:
            a mathematical demonstration that the dataset existed in that specific state at that
            specific moment in time.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Clock className="h-5 w-5 text-teal-500" /> Dual-Layer Timestamping
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Halogate utilizes both centralized RFC 3161 timestamps (for immediate legal
                recognition) and decentralized blockchain anchoring (for long-term,
                provider-independent immutability).
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "sovereign-anchoring",
      number: "5.0",
      title: "Sovereign Anchoring on Global Immutability Layers",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A Truth Layer is only as secure as the substrate on which it is anchored. Relying on a
            proprietary database or a vendor-controlled ledger introduces a single point of failure
            and a significant conflict of interest.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The gold standard for sovereign anchoring is the use of the Bitcoin blockchain as a
            universal root of trust. By embedding the Merkle root hash into a Bitcoin transaction
            (typically via <code>OP_RETURN</code>), the enterprise leverages the most secure and
            immutable network in history. Once a transaction is confirmed by the network, the
            integrity commitment is etched into a globally distributed ledger that no single entity
            can modify.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5 text-center">
                <Globe className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  Global Verifiability
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Any regulator in any jurisdiction can verify the proof against the public
                  blockchain without Halogate's intervention.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5 text-center">
                <Zap className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  Permanent Immutability
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  The commitment remains verifiable as long as the Bitcoin network exists, ensuring
                  compliance records survive the enterprise's lifecycle.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "verification-workflows",
      number: "6.0",
      title: "Privacy-Preserving Verification Workflows",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition from 'raw evidence' to 'cryptographic proof' requires a fundamental shift
            in auditor and regulator workflows.
          </p>
          <div className="space-y-4">
            {[
              {
                step: "1. The Query",
                task: "Regulator requests proof of a specific control event (e.g., 'Verify User A withdrew consent on March 12th').",
              },
              {
                step: "2. Proof Generation",
                task: "The enterprise KMS generates a Merkle inclusion proof and a ZKP verifying the consent withdrawal state.",
              },
              {
                step: "3. Decentralized Verification",
                task: "Regulator runs a public verifier that checks the proof against the anchored blockchain root.",
              },
              {
                step: "4. Immutable Attestation",
                task: "The result is a mathematical 'True/False' with absolute certainty, without raw PII exposure.",
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">
                  {idx + 1}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-sm">
                    {step.step}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{step.task}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "gdpr-alignment",
      number: "7.0",
      title: "Regulatory Alignment with GDPR Article 5(1)(f)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 5(1)(f) mandates that personal data must be 'processed in a manner that
            ensures appropriate security of the personal data... using appropriate technical or
            organisational measures.' The Truth Layer is the architectural embodiment of this
            requirement.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By ensuring that integrity can be verified without disclosure, the Truth Layer also
            satisfies the 'Data Minimization' principle (Article 5(1)(c)). The enterprise is only
            sharing the mathematical proof—the minimum possible amount of data needed to satisfy the
            regulator's query.
          </p>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-blue-500" /> Legal Defensibility
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In the event of a regulatory dispute, a cryptographic proof is an objective,
                non-repudiable fact. It shifts the burden of proof from 'Administrative Hope' to
                'Mathematical Certainty.'
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "selective-disclosure",
      number: "8.0",
      title: "Selective Disclosure and Cryptographic Proofs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A mature Truth Layer supports 'Selective Disclosure'—the ability to provide granular
            proofs for specific queries while keeping the rest of the dataset encrypted and private.
            This is achieved through the use of Range Proofs and Membership Proofs.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Search className="h-4 w-4 text-teal-500" /> Range Proofs
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Prove a numeric value falls within a range (e.g., 'Transaction &lt; $10k') without
                  revealing the actual amount.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-teal-500" /> Membership Proofs
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400">
                  Prove an identity is part of a verified set (e.g., 'Authorized Personnel') without
                  revealing the specific identity.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "technical-roadmap",
      number: "9.0",
      title: "Technical Roadmap for Truth Layer Implementation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Building a Truth Layer is an iterative process that begins with identifying the
            high-liability datasets that regulators care about most.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                phase: "Step 1: Commit",
                task: "Generate cryptographic hashes for all control-relevant logs and PII records at the point of creation.",
                icon: Hash,
              },
              {
                phase: "Step 2: Aggregate",
                task: "Construct Merkle trees on a scheduled basis (e.g., every 10 minutes) within the secure HSM environment.",
                icon: Layers,
              },
              {
                phase: "Step 3: Anchor",
                task: "Transmit the root hash to the RFC 3161 TSA and the Bitcoin blockchain for immutable anchoring.",
                icon: Landmark,
              },
              {
                phase: "Step 4: Verify",
                task: "Deploy the public verifier portal for use by authorized internal auditors and external regulators.",
                icon: ShieldCheck,
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10"
              >
                <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1 flex items-center gap-2">
                  <step.icon className="h-4 w-4 text-teal-500" /> {step.phase}
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">{step.task}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "future-attestation",
      number: "10.0",
      title: "The Future of Verifiable Attestation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition from 'Trust-Based Attestation' to 'Cryptographic Proof' is the most
            significant shift in the history of regulatory GRC. As AI systems and autonomous agents
            begin to process increasingly sensitive datasets, the Truth Layer becomes the essential
            foundation for governance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the autonomous enterprise of 2026, compliance will not be a periodic audit event, but
            a continuous, real-time stream of verifiable proofs. The organizations that survive this
            shift will be those that embrace the Truth Layer as a core strategic asset.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                  Explore Truth Layer Demo
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  See how cryptographic proofs replace raw data in a live regulatory audit
                  simulation.
                </p>
                <Button asChild className="bg-teal-600 hover:bg-teal-700 text-white border-0">
                  <a href="/request-demo">
                    Book Technical Deep Dive <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Truth Layer: Zero-Knowledge Proof Architecture for Regulatory Attestation"
      tagline="A technical analysis of ZKP frameworks and Merkle-based commitment schemes for verifiable integrity."
      readTime="20 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The core paradox of modern compliance is the requirement to prove everything while
          exposing nothing. Regulators demand evidence of compliance, but providing that evidence
          often involves exposing sensitive Personally Identifiable Information (PII), creating new
          privacy risks. This paper introduces the 'Truth Layer' — a cryptographic architecture that
          separates data utility from data integrity. By utilizing Merkle proof mechanics, hash
          commitments, and public blockchain anchoring (specifically Bitcoin), organizations can
          provide mathematical proof of a record's existence, state, and temporal validity without
          revealing the underlying data.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research builds on Ralph Merkle's fundamental work on hash trees, RFC 3161 standards for timestamping, and the deployment of zk-SNARKs in enterprise environments. Comparative data on evidence sprawl is derived from 2024 cybersecurity breach analysis reports."
    />
  );
}
