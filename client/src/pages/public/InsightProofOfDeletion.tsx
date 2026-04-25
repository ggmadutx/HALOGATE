import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  FileCheck,
  FileText,
  Fingerprint,
  Gavel,
  Hash,
  History,
  Layers,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightProofOfDeletion() {
  useEffect(() => {
    const title = "Cryptographic Deletion Proofs: Verification Methodology and Standards";
    const description =
      "An analytical review of the cryptographic standards (NIST SP 800-88, RFC 3161) and verification methodologies required to satisfy the accountability principle of GDPR Article 5(2) and Article 17.";
    const url = "https://halogate.io/insights/proof-of-deletion";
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
    { number: "1.0", title: "The Evidence Gap in Data Erasure", id: "evidence-gap" },
    {
      number: "2.0",
      title: "GDPR Article 5(2): The Accountability Mandate",
      id: "accountability-mandate",
    },
    {
      number: "3.0",
      title: "NIST SP 800-88: Sanitization Standards and Limitations",
      id: "nist-standards",
    },
    {
      number: "4.0",
      title: "Why Logs are Not Evidence: The Integrity Problem",
      id: "logs-integrity",
    },
    {
      number: "5.0",
      title: "Cryptographic Deletion Framework: RFC 3161 and HSMs",
      id: "crypto-framework",
    },
    {
      number: "6.0",
      title: "Immutable Evidence Anchoring with Blockchain",
      id: "blockchain-anchoring",
    },
    {
      number: "7.0",
      title: "Audit Methodology: Verifying the Absence of Data",
      id: "audit-methodology",
    },
    {
      number: "8.0",
      title: "Regulatory Defense: From Attestation to Proof",
      id: "regulatory-defense",
    },
    { number: "9.0", title: "Conclusion: The Future of Verifiable Privacy", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 5(2) — Accountability Principle",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Defining the requirement for controllers to demonstrate compliance with all data protection principles.",
    },
    {
      title: "NIST SP 800-88 Rev. 1 — Guidelines for Media Sanitization",
      url: "https://csrc.nist.gov/publications/detail/sp/800-88/rev-1/final",
      description:
        "The primary reference for media destruction and sanitization methods in the federal and private sectors.",
    },
    {
      title: "RFC 3161 — Internet X.509 Public Key Infrastructure Time-Stamp Protocol (TSP)",
      url: "https://www.ietf.org/rfc/rfc3161.txt",
      description:
        "The industry standard for creating trusted, verifiable timestamps for digital artifacts.",
    },
    {
      title: "EDPB Guidelines 05/2020 on Consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description:
        "Clarifying the requirement for organizations to prove that consent was withdrawn and data was subsequently erased.",
    },
    {
      title: "ISO/IEC 27018:2019 — Code of practice for protection of PII in public clouds",
      url: "https://www.iso.org/standard/76559.html",
      description:
        "Establishing controls for data deletion and return for cloud service providers.",
    },
  ];

  const sections = [
    {
      id: "evidence-gap",
      number: "1.0",
      title: "The Evidence Gap in Data Erasure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Data erasure is a fundamental requirement of modern privacy law, yet it remains one of
            the most poorly documented processes in the enterprise. While most organizations have
            workflows to handle "Right to be Forgotten" (RTBF) requests, the evidence generated by
            these workflows is often structurally insufficient to withstand a forensic-level
            regulatory inquiry.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The standard response to a deletion request—a JIRA ticket marked "Resolved" or a row in
            a database log—is not evidence of erasure; it is merely a record of an instruction. It
            provides no proof that the underlying data was actually removed from production systems,
            cold storage, backups, and logs.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Search className="h-5 w-5 text-teal-500" /> The Research Question
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "How can an organization provide non-repudiable, mathematically verifiable proof
                that a specific data set was erased, as required by the accountability mandate of
                GDPR?"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This paper defines the "Proof of Deletion" standard—a framework for moving from
            subjective attestations to objective, cryptographic proof of erasure.
          </p>
        </div>
      ),
    },
    {
      id: "accountability-mandate",
      number: "2.0",
      title: "GDPR Article 5(2): The Accountability Mandate",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The General Data Protection Regulation (GDPR) fundamentally changed the burden of proof.
            Article 5(2) states that "the controller shall be responsible for, and be able to
            demonstrate compliance with, paragraph 1 ('accountability')."
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-teal-500" /> Legal Implications for Erasure
            </h4>
            <div className="space-y-4">
              <div className="flex gap-4">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Demonstrable Compliance:</strong> Organizations must not only follow
                  erasure rules but must have the artifacts to prove it to a supervisory authority
                  on demand.
                </p>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Article 17 Compliance:</strong> Proving that data was erased "without
                  undue delay" and from all locations where it was processed.
                </p>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Sub-processor Verification:</strong> Controllers are responsible for
                  ensuring that their processors (and sub-processors) have also executed the
                  deletion.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "nist-standards",
      number: "3.0",
      title: "NIST SP 800-88: Sanitization Standards and Limitations",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NIST Special Publication 800-88 Rev. 1 is the industry standard for media sanitization.
            It defines three levels of sanitization: Clear, Purge, and Destroy.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Clear</h5>
                <p className="text-xs text-gray-500">
                  Logical deletion using standard read/write commands. Vulnerable to forensic
                  recovery.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Purge</h5>
                <p className="text-xs text-gray-500">
                  Physical or logical techniques that make data recovery infeasible even with
                  laboratory techniques (e.g., Cryptographic Erasure).
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Destroy
                </h5>
                <p className="text-xs text-gray-500">
                  Physical destruction of the media itself. Infeasible for cloud-based environments.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The critical limitation of NIST 800-88 is that it defines *how* to delete, but not how
            to *prove* it happened to an external party. The "Certificate of Sanitization"
            recommended by NIST is a manual document that lacks cryptographic integrity.
          </p>
        </div>
      ),
    },
    {
      id: "logs-integrity",
      number: "4.0",
      title: "Why Logs are Not Evidence: The Integrity Problem",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a forensic or regulatory context, standard system logs suffer from several structural
            defects that make them unreliable as high-assurance evidence:
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">Mutability</h5>
                <p className="text-xs text-gray-500">
                  Logs are often stored in databases or text files where a privileged user
                  (DBA/Admin) can modify or delete entries retroactively.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  Temporal Ambiguity
                </h5>
                <p className="text-xs text-gray-500">
                  System clocks can be altered. Without a trusted external time source, the
                  timestamp of a log entry can be falsified.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  Lack of Non-Repudiation
                </h5>
                <p className="text-xs text-gray-500">
                  Logs are rarely digitally signed by the process that created them, making it
                  impossible to prove they weren't fabricated after the fact.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "crypto-framework",
      number: "5.0",
      title: "Cryptographic Deletion Framework: RFC 3161 and HSMs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To solve the integrity problem, we propose a framework based on{" "}
            <strong>Cryptographic Erasure (Crypto-Shredding)</strong> combined with{" "}
            <strong>Trusted Timestamping (RFC 3161)</strong>.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Lock className="h-5 w-5 text-teal-600" /> HSM-Certified Destruction
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Data is encrypted at rest. To "erase" the data, the specific encryption key is
                  destroyed within a FIPS 140-2 Level 3 Hardware Security Module (HSM). The HSM
                  produces a signed certificate of key destruction.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-teal-600" /> RFC 3161 Timestamping
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  The destruction artifact is sent to an external Time Stamping Authority (TSA). The
                  TSA produces a signed token proving the evidence existed in its current form at a
                  precise, unalterable time.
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
      title: "Immutable Evidence Anchoring with Blockchain",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The final step in the Proof of Deletion framework is anchoring the evidence to a public
            blockchain. This creates a permanent, non-repudiable record that is accessible to
            auditors and regulators without requiring access to the organization's internal systems.
          </p>
          <div className="bg-gray-900 dark:bg-black p-6 rounded-lg font-mono text-xs text-green-400">
            {`// Proof of Deletion Anchor Workflow\n` +
              `const evidenceHash = crypto.createHash('sha256').update(deletionCertificate).digest('hex');\n` +
              `const rfc3161Token = await tsa.getTimestamp(evidenceHash);\n` +
              `const txHash = await chain.anchor(rfc3161Token.digest);\n`}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
            By anchoring only the <strong>hash</strong> of the deletion proof, the organization
            maintains privacy (no PII is on-chain) while providing absolute proof of the event's
            integrity and timing.
          </p>
        </div>
      ),
    },
    {
      id: "audit-methodology",
      number: "7.0",
      title: "Audit Methodology: Verifying the Absence of Data",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Verifying that data has been deleted is structurally more difficult than verifying its
            presence. We define a three-step methodology for auditing the "Proof of Deletion."
          </p>
          <div className="space-y-4">
            {[
              {
                step: "Selection",
                detail: "The auditor selects a sample of deletion requests from the GRC system.",
              },
              {
                step: "Retrieval",
                detail:
                  "The organization retrieves the corresponding cryptographic proof artifacts (HSM cert, RFC 3161 token).",
              },
              {
                step: "Verification",
                detail:
                  "The auditor verifies the artifacts against the public blockchain anchor and the HSM's public key.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg"
              >
                <div className="w-8 h-8 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center text-teal-600 font-bold text-xs">
                  {idx + 1}
                </div>
                <div>
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm">{item.step}</h5>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "regulatory-defense",
      number: "8.0",
      title: "Regulatory Defense: From Attestation to Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a regulatory investigation, the value of cryptographic proof over manual attestation
            is binary. An attestation is a claim that must be investigated; a cryptographic proof is
            a fact that can be verified.
          </p>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-500" /> The Forensic Advantage
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Organizations with high-assurance deletion proofs can significantly reduce the scope
                and duration of regulatory audits. When an auditor can verify the integrity of the
                deletion process mathematically, they no longer need to perform intrusive, forensic
                scans of the production environment to verify the absence of data.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: The Future of Verifiable Privacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Proof of Deletion" mandate represents the next frontier in data protection. As
            regulators move from auditing policies to auditing technical effectiveness, the ability
            to provide non-repudiable proof of erasure will become a core requirement for any
            organization handling PII.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By leveraging HSMs, trusted timestamping, and blockchain anchoring, organizations can
            turn a significant compliance liability into a demonstrable proof of their commitment to
            data privacy and operational integrity.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">Generate Your First Proof</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Move from "we deleted it" to "here is the proof." Implement the Halogate Proof of
                Deletion framework today.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Demo</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Verify a Deletion Hash</a>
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
      title="Cryptographic Deletion Proofs: Verification Methodology"
      tagline="Satisfying the Accountability Mandate of GDPR Article 5(2) with Mathematical Proof"
      publishedDate="March 2026"
      readTime="30 min read"
      abstract={
        <>
          <p className="mb-4">
            The accountability principle of GDPR Article 5(2) places the burden of proof squarely on
            the data controller. For years, organizations have satisfied deletion requests with
            simple database flag changes and manual attestations. However, as enforcement matures,
            regulators are increasingly demanding technical evidence that data has actually been
            removed from all systems, including secondary storage and backups.
          </p>
          <p>
            This paper defines the technical requirements for "High-Assurance Evidence" of erasure.
            We analyze the application of NIST SP 800-88 sanitization standards, the use of RFC 3161
            trusted timestamping, and the role of blockchain anchoring in creating a non-repudiable
            record of compliance.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This paper analyzes cryptographic standards (NIST, RFC) and regulatory enforcement trends from the Irish DPC, French CNIL, and German DPAs. Implementation examples use FIPS 140-2 Level 3 HSM architecture."
      ctaDemo={{
        title: "Build your deletion archive",
        description: "Move from logs to cryptographic certificates of erasure.",
        url: "/demos/privacy-vault",
        buttonText: "Explore the Privacy Vault",
      }}
      ctaSecondary={{
        text: "Contact Research Team",
        url: "mailto:research@halogate.io",
      }}
    />
  );
}
