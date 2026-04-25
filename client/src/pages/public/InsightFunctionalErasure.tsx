import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  FileSearch,
  FileText,
  Gavel,
  History,
  Landmark,
  Link2,
  Lock,
  Scale,
  Server,
  Shield,
  ShieldCheck,
  Target,
  Timer,
  Trash2,
  XCircle,
  Zap,
  HardDrive,
  Cpu,
  Fingerprint,
  Search,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightFunctionalErasure() {
  useEffect(() => {
    const title =
      "Functional Erasure: NIST SP 800-88 Sanitization and Cryptographic Destruction Standards";
    const description =
      "A technical analysis of data sanitization methodologies, comparing logical deletion, physical destruction, and cryptographic erasure under NIST SP 800-88 and GDPR Article 17 requirements.";
    const url = "https://halogate.io/insights/functional-erasure";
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
      title: "Defining Irretrievability in the Digital Age",
      id: "defining-irretrievability",
    },
    { number: "2.0", title: "NIST SP 800-88: The Three Tiers of Sanitization", id: "nist-tiers" },
    {
      number: "3.0",
      title: "The SSD Persistence Problem: Why Overwriting Fails",
      id: "ssd-persistence",
    },
    {
      number: "4.0",
      title: "Cryptographic Erasure (CE): The Mathematical Standard",
      id: "cryptographic-erasure",
    },
    {
      number: "5.0",
      title: "Regulatory Framework: GDPR Article 17 and Right to Erasure",
      id: "regulatory-framework",
    },
    {
      number: "6.0",
      title: "Verification Methodology: Proof of Destruction",
      id: "verification-methodology",
    },
    {
      number: "7.0",
      title: "Sanitization Certificates and Audit Evidence",
      id: "sanitization-certificates",
    },
    {
      number: "8.0",
      title: "Cloud-Native Erasure Challenges in Multi-Tenant Environments",
      id: "cloud-challenges",
    },
    {
      number: "9.0",
      title: "Operational Roadmap for Functional Erasure Programs",
      id: "operational-roadmap",
    },
    { number: "10.0", title: "Conclusion: Data Lifecycle Integrity", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17: Right to Erasure ('Right to be Forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description:
        "The primary legal mandate requiring organizations to delete personal data without undue delay.",
    },
    {
      title: "NIST Special Publication 800-88 Revision 1: Guidelines for Media Sanitization",
      url: "https://csrc.nist.gov/publications/detail/sp/800-88/rev-1/final",
      description:
        "The technical gold standard for defining Clear, Purge, and Destroy levels of data sanitization.",
    },
    {
      title: "EDPB Guidelines 05/2020 on Consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description:
        "Details the requirements for immediate erasure upon withdrawal of user consent.",
    },
    {
      title: "ISO/IEC 27040:2024 - Storage Security",
      url: "https://www.iso.org/standard/83236.html",
      description:
        "International standard for secure storage, including requirements for cryptographic erasure.",
    },
    {
      title: "IBM Cost of Data Breach Report 2024 - Data Retention Impact",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Analysis of how retaining stale data increases the total financial impact of a breach.",
    },
  ];

  const sections = [
    {
      id: "defining-irretrievability",
      number: "1.0",
      title: "Defining Irretrievability in the Digital Age",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The standard of 'erasure' in the modern enterprise has evolved from a simple
            administrative deletion to a complex requirement for 'functional irretrievability.' As
            data is replicated across distributed cloud architectures and multi-tenant storage
            arrays, the traditional notion of 'deleting' a record is increasingly insufficient for
            satisfying global privacy regulations like GDPR Article 17.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The core research problem is the technical gap between a 'logical delete' (removing a
            pointer in a database) and 'functional erasure' (rendering the data mathematically
            unrecoverable across all known and unknown physical substrates). This paper analyzes the
            frameworks provided by NIST SP 800-88 and evaluates the transition toward cryptographic
            erasure as the only scalable standard for modern infrastructure.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-teal-500" /> Technical Requirement
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                Regulatory bodies have clarified that 'erasure' is not merely an absence of
                visibility, but an objective state of irretrievability. If data persists in backups,
                unallocated space, or snapshots, the data controller remains liable for its
                protection.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "nist-tiers",
      number: "2.0",
      title: "NIST SP 800-88: The Three Tiers of Sanitization",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NIST Special Publication 800-88 Revision 1 provides the authoritative framework for
            media sanitization. It defines three distinct tiers of effort, each mapped to different
            threat models and operational environments.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6 text-center">
                <FileSearch className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">
                  NIST 'Clear'
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Protects against simple non-invasive data recovery techniques using standard
                  system tools.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6 text-center">
                <ShieldCheck className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">
                  NIST 'Purge'
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Rendering data unrecoverable even against laboratory forensics. Includes
                  Cryptographic Erasure.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6 text-center">
                <Trash2 className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">
                  NIST 'Destroy'
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Physical destruction of the media (e.g., shredding, incineration). Irrelevant for
                  cloud-native data.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For data stored in the cloud or on modern flash-based media, NIST identifies 'Purge' as
            the relevant standard for sensitive information, as 'Clear' may fail due to the internal
            architecture of modern storage controllers.
          </p>
        </div>
      ),
    },
    {
      id: "ssd-persistence",
      number: "3.0",
      title: "The SSD Persistence Problem: Why Overwriting Fails",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Legacy sanitization protocols often relied on 'overwriting'—writing patterns of ones and
            zeros across the physical disk. While effective for magnetic media, this approach is
            fundamentally flawed when applied to Solid State Drives (SSDs) and flash-based storage.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-teal-500" /> Wear Leveling
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  SSD controllers dynamically move data to different physical blocks to prolong
                  device life. An 'overwrite' command may write to a new block while leaving the
                  original data intact in a retired or hidden block.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Database className="h-4 w-4 text-teal-500" /> Over-Provisioning
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Most modern drives contain 10–20% more physical capacity than reported to the OS.
                  This 'hidden' space can contain fragments of deleted PII that are inaccessible to
                  standard software but recoverable through hardware forensics.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This technical reality makes 'Functional Erasure' through physical overwriting
            impossible for modern enterprise storage. Cryptographic Erasure must be employed as the
            primary sanitization mechanism.
          </p>
        </div>
      ),
    },
    {
      id: "cryptographic-erasure",
      number: "4.0",
      title: "Cryptographic Erasure (CE): The Mathematical Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Cryptographic Erasure (CE) shifts the focus of sanitization from the ciphertext to the
            encryption key. By ensuring that data is encrypted with a unique, granular key at the
            moment of creation, the enterprise can achieve 'functional' destruction by zeroizing the
            key material in a secure HSM.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              CE Architecture Components
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Granular Encryption",
                  desc: "Encrypting individual records or user-bound datasets with unique Data Encryption Keys (DEKs).",
                  icon: Lock,
                },
                {
                  title: "Key-Linked Lifecycle",
                  desc: "Mapping the retention period of the data directly to the cryptoperiod of the KEK.",
                  icon: History,
                },
                {
                  title: "Secure Zeroization",
                  desc: "Destroying the Master Encryption Key in a FIPS 140-2 Level 3 HSM to render all derived keys invalid.",
                  icon: Zap,
                },
                {
                  title: "Non-Exportable Proof",
                  desc: "The HSM generates a signed attestation that the key material has been permanently destroyed.",
                  icon: Fingerprint,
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
            NIST SP 800-88 recognizes CE as a valid 'Purge' level sanitization, provided that the
            encryption is strong (e.g., AES-256) and the key management system follows FIPS 140-2/3
            validation requirements.
          </p>
        </div>
      ),
    },
    {
      id: "regulatory-framework",
      number: "5.0",
      title: "Regulatory Framework: GDPR Article 17 and Right to Erasure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 17 (Right to Erasure) mandates that personal data be erased 'without undue
            delay' when it is no longer necessary for its original purpose or when consent is
            withdrawn. The legal standard for 'erasure' has been interpreted by various DPAs as
            'irretrievability.'
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If an organization provides a log entry saying 'Record Deleted' but the ciphertext
            remains on an unencrypted backup tape, the organization has failed the 'Right to be
            Forgotten.' Functional Erasure via CE provides the only technical means to surgically
            erase data across all replicas simultaneously.
          </p>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-blue-500" /> Burden of Proof
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Under Article 5(2) Accountability, the controller is responsible for demonstrating
                compliance. A destruction certificate from a FIPS-validated HSM is the gold standard
                for providing this evidence to a regulator.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "verification-methodology",
      number: "6.0",
      title: "Verification Methodology: Proof of Destruction",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A functional erasure program is incomplete without a rigorous verification methodology.
            NIST mandates that sanitization actions must be verified and documented.
          </p>
          <div className="space-y-4">
            {[
              {
                step: "1. Sanitization Execution",
                task: "Triggering the cryptographic erasure command via the KMS/HSM API.",
              },
              {
                step: "2. HSM Attestation",
                task: "The FIPS-validated hardware generates a signed log confirming the key's zeroization.",
              },
              {
                step: "3. Truth Layer Anchoring",
                task: "The destruction log hash is anchored to the Bitcoin blockchain for immutable temporal proof.",
              },
              {
                step: "4. Independent Audit",
                task: "Third-party auditors verify the anchor and the HSM signature to confirm irretrievability.",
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
      id: "sanitization-certificates",
      number: "7.0",
      title: "Sanitization Certificates and Audit Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NIST SP 800-88 recommends the issuance of a 'Certificate of Sanitization' for every
            media destruction event. In a digital-first environment, these certificates must be
            machine-readable, cryptographically signed, and tamper-evident.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Certificate Payload
                </h5>
                <ul className="space-y-2 text-[10px] text-gray-600 dark:text-gray-400">
                  <li>• Unique Media/Record Identifier</li>
                  <li>• Method used (e.g., Cryptographic Erasure)</li>
                  <li>• Verification signature from the HSM</li>
                  <li>• UTC Timestamp of destruction</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Audit Readiness
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  By maintaining a searchable, immutable ledger of these certificates, an
                  organization can automate its response to GDPR Art. 17 audit queries, moving from
                  manual evidence gathering to instant, verifiable proof.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "cloud-challenges",
      number: "8.0",
      title: "Cloud-Native Erasure Challenges in Multi-Tenant Environments",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The multi-tenant nature of cloud infrastructure introduces specific challenges for
            sanitization. An enterprise cannot physically access the CSP's storage arrays to verify
            the zeroization of individual blocks.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This 'Sanitization Visibility Gap' is bridged by Sovereign Key Orchestration. If the
            enterprise holds the master keys in its own HSM, it does not need to trust the CSP's
            sanitization processes. The destruction of the sovereign key material renders the
            CSP-stored ciphertext functionally irrelevant, satisfying the NIST 'Purge' standard
            regardless of the CSP's internal architecture.
          </p>
        </div>
      ),
    },
    {
      id: "operational-roadmap",
      number: "9.0",
      title: "Operational Roadmap for Functional Erasure Programs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing a functional erasure program requires a transition from 'data-at-rest'
            encryption to 'granular lifecycle' encryption.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Step 1: Inventory",
                task: "Identify PII subject to Article 17 and map its physical locations.",
              },
              {
                phase: "Step 2: Key Mapping",
                task: "Implement unique encryption keys per user or per legal basis for processing.",
              },
              {
                phase: "Step 3: Orchestration",
                task: "Deploy an automated KMS that triggers key destruction based on retention expiry.",
              },
              {
                phase: "Step 4: Verification",
                task: "Integrate HSM destruction logs into an immutable compliance ledger.",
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
                    {step.phase}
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
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: Data Lifecycle Integrity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Functional Erasure is not a peripheral security task; it is the cornerstone of a
            defensible data lifecycle program. As the volume of enterprise data continues to grow
            and as regulators tighten their interpretation of 'irretrievability,' the move toward
            NIST-compliant cryptographic erasure is no longer optional.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By shifting the root of trust from the physical media to the cryptographic key, and by
            providing verifiable, non-repudiable proof of destruction, enterprises can finally
            satisfy the competing demands of data utility and data minimization.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                  Request Erasure Strategy Session
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  Learn how to implement NIST SP 800-88 compliant cryptographic erasure in your
                  environment.
                </p>
                <Button asChild className="bg-teal-600 hover:bg-teal-700 text-white border-0">
                  <a href="/request-demo">
                    Schedule Consultation <ArrowRight className="ml-2 h-4 w-4" />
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
      title="Functional Erasure: NIST SP 800-88 Sanitization and Cryptographic Destruction Standards"
      tagline="A technical analysis of verifiable data sanitization and cryptographic erasure frameworks."
      readTime="22 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The standard of 'erasure' under GDPR and other global privacy frameworks has moved beyond
          simple logical deletion to a requirement for 'functional irretrievability.' This
          whitepaper explores the NIST SP 800-88 Revision 1 guidelines for media sanitization,
          evaluating why traditional overwriting fails on modern SSD and cloud-native architectures.
          We propose a framework for Functional Erasure via Cryptographic Erasure (CE),
          demonstrating how the zeroization of granular encryption keys in FIPS 140-2 Level 3
          hardware provides the only scalable path to verifiable regulatory compliance.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a technical review of NIST SP 800-88 Rev 1, ISO/IEC 27040:2024, and the structural limitations of NAND flash controllers. Performance data for cryptographic erasure vs. multi-pass overwriting is derived from internal lab benchmarks."
    />
  );
}
