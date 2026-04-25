import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Shield,
  Clock,
  Calendar,
  CheckCircle2,
  FileText,
  Hash,
  Database,
  GitBranch,
  Search,
  Lock,
  Zap,
  Layers,
  Target,
  Scale,
  Globe,
  Landmark,
  ArrowRight,
  History,
  Activity,
  Archive,
  FileCheck,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightMerkleTreeAudit() {
  useEffect(() => {
    const title = "Merkle Tree Construction: Cryptographic Audit Trail Properties";
    const description =
      "A technical analysis of Merkle tree data structures in the context of regulatory audit preparation, examining evidence integrity, selective disclosure, and blockchain-native proof-of-state verification.";
    const url = "https://halogate.io/insights/merkle-tree-audit";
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
    { number: "1.0", title: "The Problem of Evidence Authenticity", id: "evidence-authenticity" },
    {
      number: "2.0",
      title: "Merkle Trees: Mathematical Foundation",
      id: "mathematical-foundation",
    },
    { number: "3.0", title: "Properties of Cryptographic Audit Trails", id: "audit-properties" },
    { number: "4.0", title: "Proof of Inclusion: The Auditor's Toolkit", id: "proof-of-inclusion" },
    {
      number: "5.0",
      title: "Selective Disclosure and Privacy Preservation",
      id: "selective-disclosure",
    },
    { number: "6.0", title: "Blockchain Anchoring and Temporal Proof", id: "blockchain-anchoring" },
    {
      number: "7.0",
      title: "Application to GDPR Article 5(2) Accountability",
      id: "gdpr-application",
    },
    { number: "8.0", title: "Merkle-Based Continuous Audit Readiness", id: "continuous-audit" },
    { number: "9.0", title: "Conclusion: Moving Toward Deterministic Audit", id: "conclusion" },
  ];

  const citations = [
    {
      title: "Ralph Merkle, 'A Certified Digital Signature' (1979)",
      url: "https://www.merkle.com/papers/CertifiedDigitalSignature.pdf",
      description:
        "The foundational paper defining the hash tree structure and its application in digital signatures.",
    },
    {
      title: "NIST IR 8202 — Blockchain Technology Overview",
      url: "https://csrc.nist.gov/publications/detail/nistir/8202/final",
      description:
        "Defining the role of Merkle trees in distributed ledger integrity and data verification.",
    },
    {
      title: "GDPR Article 5 — Principles relating to processing of personal data",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Establishing the requirement for data integrity and demonstrable accountability (Article 5(2)).",
    },
    {
      title: "IETF RFC 6962 — Certificate Transparency",
      url: "https://www.rfc-editor.org/rfc/rfc6962",
      description:
        "Defining a standard for Merkle-tree based audit logs for public key infrastructure.",
    },
    {
      title: "SOC 2 Trust Services Criteria (TSC) 2017 Section CC7",
      url: "https://www.aicpa-cima.com/resources/download/trust-services-criteria",
      description:
        "Establishing the requirements for system monitoring and the integrity of audit evidence.",
    },
  ];

  const sections = [
    {
      id: "evidence-authenticity",
      number: "1.0",
      title: "The Problem of Evidence Authenticity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The fundamental challenge of any audit is the integrity of the evidence. Traditional GRC
            processes rely on static artifacts—screenshots, PDFs, CSV exports—whose authenticity
            cannot be independently verified. Auditors spend up to 40% of their time performing
            "completeness and accuracy" testing, compensatory work required because the underlying
            evidence is fragile and potentially mutable.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> The Research Problem
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "How can an organization transform its compliance data from a collection of fragile
                artifacts into a cryptographically verifiable, non-repudiable audit trail?"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This paper analyzes the application of Merkle tree data structures as the mathematical
            foundation for high-assurance audit evidence. We examine how these structures enable
            organizations to move from "reasonable assurance" to "mathematical proof."
          </p>
        </div>
      ),
    },
    {
      id: "mathematical-foundation",
      number: "2.0",
      title: "Merkle Trees: Mathematical Foundation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A Merkle tree, or hash tree, is a binary tree in which every leaf node is the hash of a
            data block, and every non-leaf node is the hash of its children's hashes. This structure
            allows for the efficient and secure verification of large datasets.
          </p>
          <div className="bg-gray-900 dark:bg-black p-6 rounded-lg font-mono text-xs text-green-400">
            {`// Simple Merkle Construction\n` +
              `Leaf_A = Hash(Document_1)\n` +
              `Leaf_B = Hash(Document_2)\n` +
              `Node_AB = Hash(Leaf_A + Leaf_B)\n` +
              `Root = Hash(Node_AB + Node_CD)`}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The convergence to a single <strong>Root Hash</strong> is the critical property. This
            256-bit value is a cryptographic commitment to the integrity of every single document in
            the tree. If any byte in any document changes, the Root Hash changes completely.
          </p>
        </div>
      ),
    },
    {
      id: "audit-properties",
      number: "3.0",
      title: "Properties of Cryptographic Audit Trails",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When applied to compliance evidence, Merkle trees provide three essential properties
            that traditional systems lack:
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Immutability
                </h5>
                <p className="text-xs text-gray-500">
                  The Root Hash provides a permanent fingerprint of the evidence set at a specific
                  point in time.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Efficiency
                </h5>
                <p className="text-xs text-gray-500">
                  Verifying the presence of a document in a set of 1 million requires only 20 hash
                  operations (log2 N).
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Non-Repudiation
                </h5>
                <p className="text-xs text-gray-500">
                  Once anchored, the evidence set cannot be denied or altered retroactively without
                  detection.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "proof-of-inclusion",
      number: "4.0",
      title: "Proof of Inclusion: The Auditor's Toolkit",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For an auditor, the "Merkle Proof" is a deterministic certificate. It allows the
            organization to prove that a specific document (e.g., a signed policy) was part of the
            evidence set anchored six months ago, without requiring the auditor to re-examine the
            entire set.
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <History className="h-5 w-5 text-teal-500" /> The Verification Workflow
            </h4>
            <ol className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
              <li className="flex gap-3">
                <span className="font-bold">1:</span> Auditor selects a document from the historical
                log.
              </li>
              <li className="flex gap-3">
                <span className="font-bold">2:</span> System provides the document hash and its
                'sibling' hashes.
              </li>
              <li className="flex gap-3">
                <span className="font-bold">3:</span> Auditor computes the root hash from these
                values.
              </li>
              <li className="flex gap-3">
                <span className="font-bold">4:</span> Root hash is verified against the public
                blockchain anchor.
              </li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: "selective-disclosure",
      number: "5.0",
      title: "Selective Disclosure and Privacy Preservation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            One of the most powerful features of Merkle trees for compliance is the ability to
            perform selective disclosure. An organization can prove to a regulator that it has
            complied with a specific control (e.g., Article 32 security measures) without exposing
            the rest of its internal evidence.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Zero-Knowledge Properties
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  A Merkle proof reveals *nothing* about the other documents in the tree except for
                  their combined hash. This preserves the privacy of sensitive data while proving
                  compliance.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Regulatory Precision
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Regulators receive only the evidence they are authorized to see, each piece
                  accompanied by a cryptographic proof of its authenticity and timing.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "blockchain-anchoring",
      number: "6.0",
      title: "Blockchain Anchoring and Temporal Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While a Merkle tree provides internal integrity, <strong>Blockchain Anchoring</strong>{" "}
            provides external validity. By recording the Merkle Root in a block on a public
            blockchain, the organization gains a trusted, decentralized timestamp.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center justify-around gap-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Database className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Evidence Set</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <GitBranch className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Merkle Root</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <History className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">On-Chain Anchor</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm italic">
            "Temporal proof is the missing dimension in compliance. It allows an organization to
            prove that it *had* a policy in place on January 1st, not that it *created* a policy on
            July 1st and backdated it."
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-application",
      number: "7.0",
      title: "Application to GDPR Article 5(2) Accountability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 5(2) requires the controller to be able to "demonstrate compliance." This
            is the accountability principle. Merkle trees turn this requirement into a technical
            standard.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">
                A
              </div>
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                  Verifiable Records of Processing (ROPA)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Anchoring the hash of the ROPA at monthly intervals proves the continuous
                  management of data inventory.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">
                B
              </div>
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                  Proof of Erasure
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Cryptographic certificates of deletion can be leaf nodes in the Merkle tree,
                  providing unalterable proof of compliance with Article 17.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "continuous-audit",
      number: "8.0",
      title: "Merkle-Based Continuous Audit Readiness",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The ultimate benefit of Merkle tree construction is the transition from "Point-in-Time
            Audit" to "Continuous Audit Readiness." In this model, every compliance event is
            automatically hashed and added to the tree.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border border-gray-100 dark:border-white/5">
              <h5 className="font-bold text-sm text-gray-900 dark:text-white mb-2">
                Zero Audit Fire Drills
              </h5>
              <p className="text-xs text-gray-500">
                Evidence is collected and anchored in real-time. Audit preparation becomes a
                retrieval exercise, not a collection exercise.
              </p>
            </div>
            <div className="p-4 rounded-lg border border-gray-100 dark:border-white/5">
              <h5 className="font-bold text-sm text-gray-900 dark:text-white mb-2">
                Deterministic Verification
              </h5>
              <p className="text-xs text-gray-500">
                Auditors spend time on qualitative assessment (is the control effective?) rather
                than quantitative validation (is the evidence authentic?).
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: Moving Toward Deterministic Audit",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Merkle tree construction is the mechanism that turns the "Trust, but Verify" principle
            into a technical reality. By creating a cryptographic evidence layer, organizations can
            provide a standard of proof that satisfies the most rigorous regulatory inquiries while
            significantly reducing the cost and complexity of compliance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we have built the Merkle-native compliance stack to ensure that your
            evidence is not just a document, but a mathematical proof.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">
                Build Your Cryptographic Audit Trail
              </h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Move from "reasonable assurance" to mathematical proof with Halogate's
                Merkle-anchored evidence system.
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
                  <a href="/verify-hash">Verify a Merkle Proof</a>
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
      title="Merkle Tree Construction: Cryptographic Audit Trail Properties"
      tagline="Transforming Compliance from Fragile Artifacts to Verifiable Mathematical Proof"
      publishedDate="March 2026"
      readTime="30 min read"
      abstract={
        <>
          <p className="mb-4">
            The integrity of compliance evidence is a foundational problem in modern regulatory
            regimes. Traditional GRC processes rely on static artifacts—screenshots, logs, and PDF
            exports—whose authenticity cannot be independently verified, leading to significant
            audit inefficiency and regulatory risk.
          </p>
          <p>
            This whitepaper provides a technical analysis of Merkle tree data structures and their
            application in regulatory audit preparation. We examine how cryptographic hash trees
            enable continuous evidence integrity, selective disclosure, and non-repudiable temporal
            proof through blockchain anchoring. We define a methodology for moving from subjective
            attestations to deterministic audit verification.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research synthesizes foundational cryptographic papers (Merkle, 1979) with modern regulatory requirements (GDPR, SOC 2, DORA) and NIST standards for blockchain and digital evidence."
      ctaDemo={{
        title: "See Merkle proofs in action",
        description: "Verify the integrity of a sample evidence set using our interactive tool.",
        url: "/verify-hash",
        buttonText: "Try Verification Tool",
      }}
      ctaSecondary={{
        text: "Contact Research Team",
        url: "mailto:research@halogate.io",
      }}
    />
  );
}
