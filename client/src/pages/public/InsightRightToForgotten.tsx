import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Shield,
  AlertTriangle,
  Lock,
  Scale,
  Trash2,
  Database,
  History,
  CheckCircle2,
  FileText,
  Clock,
  Calendar,
  Zap,
  Fingerprint,
  Archive,
  Gavel,
  FileCheck,
  Search,
  ShieldAlert,
  ShieldCheck,
  Binary,
  GitBranch,
  Network,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightRightToForgotten() {
  useEffect(() => {
    const title =
      "GDPR Article 17: The Legal and Technical Architecture of Erasure in Distributed Environments";
    const description =
      "A research-oriented analysis of the 'Right to be Forgotten' in the context of immutable ledgers, distributed databases, and high-durability backup systems.";
    const url = "https://halogate.io/insights/right-to-forgotten";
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
      title: "Introduction: The Structural Conflict of Article 17",
      id: "structural-conflict",
    },
    {
      number: "2.0",
      title: "GDPR Article 17: Regulatory Scope and Mandate",
      id: "regulatory-scope",
    },
    { number: "3.0", title: "The 'Logical Deletion' Fallacy", id: "logical-deletion" },
    {
      number: "4.0",
      title: "Persistence in Distributed Ledger Technologies (DLT)",
      id: "dlt-persistence",
    },
    {
      number: "5.0",
      title: "Functional Erasure: The CJEU Interpretation",
      id: "cjeu-interpretation",
    },
    {
      number: "6.0",
      title: "Crypto-Shredding: The Mathematical Path to Compliance",
      id: "crypto-shredding",
    },
    { number: "7.0", title: "Backup and Log Lifecycle Management", id: "backup-management" },
    {
      number: "8.0",
      title: "Proof of Deletion: Building the Attestation Record",
      id: "proof-of-deletion",
    },
    { number: "9.0", title: "NIST SP 800-88: Media Sanitization Standards", id: "nist-standards" },
    { number: "10.0", title: "The Role of Zero-Knowledge Proofs in Verification", id: "zk-proofs" },
    { number: "11.0", title: "Conclusion: Moving Beyond Good Faith", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17 - Right to erasure ('right to be forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description:
        "The primary regulatory text establishing the obligation for data controllers to erase personal data without undue delay.",
    },
    {
      title: "EDPB Guidelines 05/2020 on consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description:
        "Clarification on the withdrawal of consent and the subsequent requirement for erasure.",
    },
    {
      title: "French CNIL: Fines for non-compliance with the right to erasure",
      url: "https://www.cnil.fr/en/cookies-cnil-fines-google-and-facebook-total-210-million-euros",
      description:
        "Case study on significant penalties issued for failure to provide easy-to-use deletion mechanisms.",
    },
    {
      title: "UK ICO: Enforcing the right to be forgotten",
      url: "https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/05/ico-issues-enforcement-notice-to-snap-inc/",
      description:
        "Recent enforcement notices regarding the processing of data and the failure to erase when requested.",
    },
    {
      title: "NIST SP 800-88 Rev. 1: Guidelines for Media Sanitization",
      url: "https://csrc.nist.gov/publications/detail/sp/800-88/rev-1/final",
      description:
        "Technical standards for data destruction that underpin the cryptographic erasure approach.",
    },
    {
      title: "Schrems II Decision (Case C-311/18)",
      url: "https://curia.europa.eu/juris/document/document.jsf?text=&docid=228677&pageIndex=0&doclang=EN",
      description:
        "Contextualizing the need for technical safeguards in data transfers and subsequent deletion mandates.",
    },
  ];

  const sections = [
    {
      id: "structural-conflict",
      number: "1.0",
      title: "Introduction: The Structural Conflict of Article 17",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 17, the "Right to Erasure," represents one of the most significant
            technical challenges in the modern regulatory environment. While the legal mandate is
            clear—data controllers must erase personal data without undue delay upon the withdrawal
            of consent or the cessation of legal basis—the technical reality of modern
            infrastructure often stands in direct opposition to this requirement.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In environments characterized by high-durability cloud storage, distributed databases,
            and immutable blockchain ledgers, the physical destruction of a specific data point is
            often architecturally impossible without compromising the integrity of the entire
            system. This research examines the transition from "physical deletion" to "functional
            erasure" and the emerging cryptographic standards that allow organizations to satisfy
            Article 17 while maintaining system performance and integrity.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Scale className="h-5 w-5 text-teal-500" /> The Accountability Burden
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                Under Article 5(2), the burden of proof rests with the controller. It is not enough
                to claim data has been deleted; the controller must be able to prove, through
                verifiable evidence, that the data is no longer accessible or recoverable within the
                organizational perimeter.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "regulatory-scope",
      number: "2.0",
      title: "GDPR Article 17: Regulatory Scope and Mandate",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Article 17 establishes six specific grounds for erasure, ranging from the withdrawal of
            consent to the unlawful processing of data. Crucially, the mandate extends beyond the
            primary production database. Recital 66 and Article 19 require controllers to take
            "reasonable steps" to inform third-party processors of the erasure request, creating a
            cascade of compliance obligations across the entire data supply chain.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-teal-500" /> Primary Obligations
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Erasure without undue delay (typically 30 days)</li>
                  <li>• Notification of downstream processors (Article 19)</li>
                  <li>• Verification of erasure success</li>
                  <li>• Prevention of data 're-identification' in backups</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Enforcement Risks
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Administrative fines up to €20M or 4% of turnover</li>
                  <li>• Civil litigation for 'loss of control' over data</li>
                  <li>• Regulatory orders to suspend processing</li>
                  <li>• Brand damage from publicized non-compliance</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "logical-deletion",
      number: "3.0",
      title: "The 'Logical Deletion' Fallacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Historically, many organizations have relied on "logical deletion"—the use of a database
            flag (e.g., <code>is_deleted = true</code>) to hide records from the application UI.
            While this satisfies the immediate user experience requirement, it fails to meet the
            regulatory standard of erasure. The PII remains in the database, potentially accessible
            through administrative queries, secondary indexes, or forensic analysis.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators, including the CNIL and the ICO, have signaled that logical deletion is
            insufficient. As technical audits become more sophisticated, organizations relying on
            flags rather than physical destruction or cryptographic shredding are facing increased
            enforcement risk.
          </p>
        </div>
      ),
    },
    {
      id: "dlt-persistence",
      number: "4.0",
      title: "Persistence in Distributed Ledger Technologies (DLT)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Blockchain and other immutable ledgers present the ultimate challenge to Article 17. By
            design, these systems are intended to prevent the alteration or deletion of records. If
            PII is stored directly on-chain, the organization enters a state of permanent
            non-compliance.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <GitBranch className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">Architectural Mitigation</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Compliance in DLT environments requires a 'de-coupled' architecture where PII is
                stored off-chain, and only a reference hash or a cryptographically shielded pointer
                is stored on the ledger.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "cjeu-interpretation",
      number: "5.0",
      title: "Functional Erasure: The CJEU Interpretation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Court of Justice of the European Union (CJEU) has moved toward an interpretation of
            "functional erasure." This acknowledges that while data may persist in some physical
            form (such as a compressed backup block), it is considered "erased" if the controller
            can prove that the data has been rendered permanently inaccessible and unrecoverable
            without disproportionate effort.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This interpretation provides the legal basis for cryptographic erasure as a valid
            compliance tool. If the encryption keys used to secure a specific record are destroyed,
            the underlying ciphertext becomes mathematically equivalent to random noise, satisfying
            the functional requirement of erasure.
          </p>
        </div>
      ),
    },
    {
      id: "crypto-shredding",
      number: "6.0",
      title: "Crypto-Shredding: The Mathematical Path to Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Crypto-shredding is the process of rendering data unrecoverable by destroying the
            cryptographic keys required to decrypt it. This technique is particularly effective in
            cloud and distributed environments where the controller does not have physical access to
            the storage media.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-teal-500" /> Key Granularity
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Effective crypto-shredding requires 'per-user' or 'per-record' encryption keys.
                  When a user requests deletion, only their specific key is destroyed, leaving the
                  rest of the database intact and encrypted.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-teal-500" /> Verifiable Destruction
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Key destruction must occur within a FIPS 140-2 Level 3 Hardware Security Module
                  (HSM). The destruction event should generate an attestation that the key has been
                  purged from memory and is no longer recoverable.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "backup-management",
      number: "7.0",
      title: "Backup and Log Lifecycle Management",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Backups present a unique challenge to Article 17. Most regulatory guidance acknowledges
            that it is not technically feasible to selectively delete records from encrypted,
            incremental backup volumes.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The compliant path for backups involves a dual-layered strategy: 1) Ensuring that the
            crypto-shredding of the primary key renders the backup record unreadable, and 2)
            Maintaining a 'Deletion Log' that is checked whenever a backup is restored, ensuring
            that 'forgotten' records are re-erased before they can re-enter the production
            environment.
          </p>
        </div>
      ),
    },
    {
      id: "proof-of-deletion",
      number: "8.0",
      title: "Proof of Deletion: Building the Attestation Record",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an audit, the absence of data is not proof of deletion. Controllers must be able to
            present an "Attestation Record" for every erasure request. This record should link the
            original request to the specific technical actions taken (e.g., the destruction of Key
            ID #742 in HSM Cluster B).
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">
              Components of a Valid Deletion Certificate
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Request Context",
                  items: [
                    "Timestamp of user request",
                    "Legal basis for erasure",
                    "Authorized officer signature",
                  ],
                  icon: FileText,
                },
                {
                  title: "Technical Evidence",
                  items: [
                    "Key ID destroyed",
                    "HSM destruction log hash",
                    "On-chain attestation transaction",
                  ],
                  icon: Binary,
                },
                {
                  title: "Scope Verification",
                  items: [
                    "Sub-processor notification status",
                    "Backup re-identification check",
                    "Log sanitization confirmation",
                  ],
                  icon: ShieldCheck,
                },
                {
                  title: "Final Status",
                  items: [
                    "Functional erasure confirmation",
                    "Post-deletion audit trail",
                    "Permanent archival of the certificate",
                  ],
                  icon: Archive,
                },
              ].map((group) => (
                <Card
                  key={group.title}
                  className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
                >
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <group.icon className="h-4 w-4 text-teal-500" /> {group.title}
                    </h5>
                    <ul className="space-y-2">
                      {group.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400"
                        >
                          <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "nist-standards",
      number: "9.0",
      title: "NIST SP 800-88: Media Sanitization Standards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The NIST Special Publication 800-88 Revision 1 provides the technical gold standard for
            data destruction. It defines three categories of sanitization: Clear, Purge, and
            Destroy.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Crypto-shredding is recognized by NIST as a valid method of 'Purging' data from media
            that is not under the physical control of the organization. Aligning corporate deletion
            policies with NIST 800-88 provides a robust defense against claims of inadequate
            technical measures under GDPR Article 32.
          </p>
        </div>
      ),
    },
    {
      id: "zk-proofs",
      number: "10.0",
      title: "The Role of Zero-Knowledge Proofs in Verification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Emerging research in Zero-Knowledge Proofs (ZKPs) offers a path to verifiable deletion
            without revealing the underlying data. A ZK-proof can be generated to prove that a
            specific data record (identified by a hash) no longer has an associated decryption key
            in the HSM, without the auditor ever needing access to the PII itself.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Fingerprint className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">Privacy-Preserving Audits</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                ZKP-based verification allows regulators to verify compliance at scale across
                millions of deletion requests without increasing the risk of a secondary data breach
                during the audit process.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: Moving Beyond Good Faith",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Right to be Forgotten" is not a suggestion; it is a structural mandate that
            requires a technical solution. Organizations that continue to rely on manual processes
            and logical deletion are building on a foundation of regulatory debt.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The path to compliance in the age of distributed AI and immutable ledgers is
            cryptographic. By adopting a 'Sovereign Key' architecture and crypto-shredding
            methodology, organizations can finally close the gap between their legal promises and
            their technical reality, providing the 'mathematical certainty' that modern regulators
            now demand.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Master the Architecture of Erasure</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Shift to a mathematically provable deletion workflow and eliminate your Article 17
                compliance gap.
              </p>
              <div className="flex justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Explore Truth Layer</a>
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
      title="GDPR Article 17: The Architecture of Erasure"
      tagline="A research-oriented analysis of the 'Right to be Forgotten' in distributed and immutable environments."
      readTime="18 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          GDPR Article 17, the "Right to Erasure," presents a fundamental conflict for modern
          distributed systems. As data redundancy and ledger immutability become standard features
          of resilient architectures, the legal requirement for data destruction becomes
          increasingly difficult to satisfy with traditional methods. This paper explores the
          "Logical Deletion" fallacy, the emerging legal standard of "Functional Erasure" adopted by
          the CJEU, and the technical implementation of Crypto-Shredding as the only mathematically
          provable path to compliance in distributed ledger environments.
        </p>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research synthesizes EDPB guidelines, CNIL enforcement precedents, CJEU case law, and NIST SP 800-88 standards for media sanitization to define a technical framework for provable data erasure."
    />
  );
}
