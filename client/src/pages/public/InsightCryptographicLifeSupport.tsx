import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Binary,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileText,
  Gavel,
  HardDrive,
  History,
  Key,
  Landmark,
  Layers,
  Link2,
  Lock,
  Network,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  Timer,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightCryptographicLifeSupport() {
  useEffect(() => {
    const title = "Cryptographic Key Lifecycle: NIST SP 800-57 Phases and Data Minimization";
    const description =
      "A technical analysis of the cryptographic key lifecycle as defined by NIST SP 800-57, evaluating the implementation of cryptoperiods for automated data minimization and regulatory compliance under GDPR and DORA.";
    const url = "https://halogate.io/insights/cryptographic-life-support";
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
      title: "Cryptographic Keys as Data Sovereignty Anchors",
      id: "keys-sovereignty",
    },
    {
      number: "2.0",
      title: "NIST SP 800-57 Part 1: Lifecycle Management Overview",
      id: "nist-overview",
    },
    {
      number: "3.0",
      title: "Pre-Operational Phase: Generation and Establishment",
      id: "pre-operational",
    },
    {
      number: "4.0",
      title: "Operational Phase: Cryptoperiods and Key Usage",
      id: "operational-phase",
    },
    {
      number: "5.0",
      title: "Post-Operational Phase: Revocation and Deactivation",
      id: "post-operational",
    },
    {
      number: "6.0",
      title: "The Destroyed State: Achieving Functional Erasure",
      id: "destroyed-state",
    },
    { number: "7.0", title: "Time-Locked Encryption and Automated Retention", id: "time-locked" },
    {
      number: "8.0",
      title: "Regulatory Mapping: GDPR Art. 5(1)(e) and DORA Art. 12",
      id: "regulatory-mapping",
    },
    {
      number: "9.0",
      title: "Operational Roadmap for Key Lifecycle Automation",
      id: "operational-roadmap",
    },
    {
      number: "10.0",
      title: "Conclusion: Cryptography as Compliance Infrastructure",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "GDPR Article 5(1)(c): Data Minimisation",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Mandates that personal data must be adequate, relevant, and limited to what is necessary.",
    },
    {
      title: "GDPR Article 5(1)(e): Storage Limitation",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Requires that data be kept in a form which permits identification for no longer than is necessary.",
    },
    {
      title: "NIST Special Publication 800-57 Part 1: Key Management Lifecycles",
      url: "https://csrc.nist.gov/publications/detail/sp/800-57/part-1/rev-5/final",
      description:
        "Guidelines for defining cryptoperiods and managing the transition from active to destroyed states.",
    },
    {
      title: "ENISA Report on Data Deletion and Erasure in Cloud Computing",
      url: "https://www.enisa.europa.eu/publications/data-deletion-and-erasure-in-cloud-computing",
      description:
        "Analysis of the technical difficulties of data deletion in distributed systems.",
    },
    {
      title: "IBM Cost of Data Breach Report 2024 - Data Retention Impact",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Statistics showing that organizations with excessive data retention face significantly higher breach costs.",
    },
  ];

  const sections = [
    {
      id: "keys-sovereignty",
      number: "1.0",
      title: "Cryptographic Keys as Data Sovereignty Anchors",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the modern enterprise, the management of cryptographic keys is not merely a security
            task but the foundational mechanism for data sovereignty and lifecycle governance. As
            datasets proliferate across multi-cloud environments, the ability to control access to
            those datasets becomes a function of the key management architecture.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The core research problem addressed in this paper is the gap between static data
            retention policies (which often exist only on paper) and the technical enforcement of
            data minimization principles. We analyze how the cryptographic key lifecycle, when
            properly orchestrated, provides a mathematically certain method for enforcing 'expiry'
            on digital assets, ensuring compliance with global standards like GDPR and DORA.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> Key-Driven Governance
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                Data sovereignty is effectively the exclusive authority to grant or revoke access to
                information. In a cryptographic context, this authority resides entirely in the
                ability to manage the key lifecycle independently of the storage provider.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "nist-overview",
      number: "2.0",
      title: "NIST SP 800-57 Part 1: Lifecycle Management Overview",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NIST Special Publication 800-57 Part 1 provides the authoritative framework for the
            lifecycle management of cryptographic keys. It defines specific phases through which
            every key must pass, from initial generation to ultimate destruction.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6 text-center">
                <Activity className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">
                  Active Phase
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Keys are used for both encryption and decryption operations in real-time.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6 text-center">
                <History className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">
                  Archived Phase
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Keys are retained only for decryption of historical data, not for new encryption.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6 text-center">
                <Trash2 className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">
                  Destroyed Phase
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Key material is zeroized in secure hardware, rendering data functionally
                  irretrievable.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The fundamental requirement for enterprise compliance is the ability to prove that keys
            have moved through these phases in accordance with the organization's published
            cryptoperiods and data retention policies.
          </p>
        </div>
      ),
    },
    {
      id: "pre-operational",
      number: "3.0",
      title: "Pre-Operational Phase: Generation and Establishment",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lifecycle begins before a single bit of data is encrypted. The Pre-Operational phase
            includes the generation of the key material and its secure establishment within the Key
            Management System (KMS).
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Binary className="h-4 w-4 text-teal-500" /> High-Entropy Generation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Keys must be generated using FIPS-validated Random Number Generators (RNGs) within
                  a hardware-secured boundary. Any software-based generation introduces a compromise
                  risk.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Network className="h-4 w-4 text-teal-500" /> Secure Establishment
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  The process of moving keys from the generator to the consumer (e.g., a CSP) must
                  utilize 'Key Wrapping' protocols to ensure that cleartext material is never
                  exposed during transit.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "operational-phase",
      number: "4.0",
      title: "Operational Phase: Cryptoperiods and Key Usage",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Operational phase is governed by the 'Cryptoperiod'—the time span during which a
            specific key is authorized for use. NIST SP 800-57 provides specific guidelines for
            determining these periods based on the sensitivity of the data and the risk of
            cryptanalysis.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              Factors Influencing Cryptoperiod Duration
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Risk of Exposure",
                  desc: "Shorter cryptoperiods limit the volume of data exposed if a specific key is compromised.",
                  icon: ShieldAlert,
                },
                {
                  title: "Computation Intensity",
                  desc: "The volume of data encrypted with a single key affects the feasibility of exhaustive search attacks.",
                  icon: Cpu,
                },
                {
                  title: "Regulatory Mandates",
                  desc: "Specific frameworks (e.g., PCI-DSS or HIPAA) may mandate fixed rotation frequencies (e.g., annual).",
                  icon: Gavel,
                },
                {
                  title: "Lifecycle Automation",
                  desc: "The technical ability to rotate keys without service disruption (e.g., via Envelope Encryption).",
                  icon: Zap,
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
        </div>
      ),
    },
    {
      id: "post-operational",
      number: "5.0",
      title: "Post-Operational Phase: Revocation and Deactivation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning out of the operational phase requires either deactivation (scheduled) or
            revocation (unscheduled due to compromise).
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-teal-500" /> Scheduled Deactivation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Keys are moved to an 'Archived' state. They can no longer be used to encrypt new
                  data, but remain available for decrypting legacy records.
                </p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-red-500" /> Instant Revocation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  In the event of a breach, the SKO must facilitate immediate revocation across all
                  CSP endpoints, preventing any further use of the compromised material.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "destroyed-state",
      number: "6.0",
      title: "The Destroyed State: Achieving Functional Erasure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 'Destroyed' phase is the terminal state of the key lifecycle. In a cryptographic
            context, destruction is achieved through 'zeroization'—the permanent purging of the key
            material from the secure hardware module.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This state provides the mathematical proof of data minimization. When the key is
            destroyed, the corresponding ciphertext becomes functionally irretrievable, satisfying
            the NIST 'Purge' level of sanitization regardless of the underlying storage medium.
          </p>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-500" /> Verifiable Zeroization
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                A mature lifecycle management system must generate a signed attestation from the HSM
                confirming that zeroization was successful. This attestation is the primary evidence
                for GDPR Article 17 (Right to Erasure) audits.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "time-locked",
      number: "7.0",
      title: "Time-Locked Encryption and Automated Retention",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Advanced lifecycle architectures utilize 'Time-Locked Encryption' to automate data
            retention policies. This involves linking the validity of a key to a verifiable temporal
            source, such as a NIST-validated time server or a blockchain timestamp.
          </p>
          <div className="space-y-3">
            {[
              {
                title: "Temporal Validity Constraints",
                desc: "Embedding 'Valid After' and 'Valid Until' metadata into the key object within the HSM.",
                icon: Timer,
              },
              {
                title: "Automated Expiry Triggers",
                desc: "Using orchestration layers to automatically zeroize keys the moment their retention period ends.",
                icon: Zap,
              },
              {
                title: "Legal Hold Exceptions",
                desc: "Facilitating the suspension of automated destruction for records subject to litigation or active audit.",
                icon: Gavel,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-4 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <item.icon className="h-3 w-3" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-xs">
                    {item.title}
                  </div>
                  <p className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "regulatory-mapping",
      number: "8.0",
      title: "Regulatory Mapping: GDPR Art. 5(1)(e) and DORA Art. 12",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The key lifecycle architecture directly maps to specific regulatory obligations.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  GDPR Art. 5(1)(e)
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  'Storage Limitation' requires that data identifies individuals for 'no longer than
                  is necessary.' Key destruction provides the only verifiable proof that this
                  standard has been met across distributed cloud systems.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  DORA Art. 12
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  'ICT Risk Management' requires financial entities to ensure the 'authenticity,
                  integrity and confidentiality' of data. Automated rotation limits the 'blast
                  radius' of any single key compromise.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "operational-roadmap",
      number: "9.0",
      title: "Operational Roadmap for Key Lifecycle Automation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Moving from manual key rotation to automated lifecycle orchestration requires a
            structured maturity model.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Step 1: Inventory",
                task: "Map every data repository to a specific cryptographic protection group and retention policy.",
              },
              {
                phase: "Step 2: Partitioning",
                task: "Implement granular key hierarchies (Envelope Encryption) to allow per-record or per-user lifecycle management.",
              },
              {
                phase: "Step 3: HSM Enrollment",
                task: "Anchor the Master keys in FIPS 140-2 Level 3 HSMs supporting identity-based authentication.",
              },
              {
                phase: "Step 4: Orchestration",
                task: "Deploy an automated KMIP-compliant layer to manage cryptoperiod transitions without downtime.",
              },
              {
                phase: "Step 5: Evidence Anchoring",
                task: "Record all lifecycle state changes (generation, rotation, destruction) in an immutable Truth Layer.",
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
      title: "Conclusion: Cryptography as Compliance Infrastructure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of regarding cryptographic key management as a peripheral IT function is over.
            In the decentralized enterprise of 2026, the key lifecycle is the primary infrastructure
            for governance, risk management, and compliance (GRC).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By anchoring the lifecycle in NIST-validated phases and automating the transition from
            active use to permanent destruction, organizations can bridge the gap between regulatory
            intent and technical reality. Cryptographic Life-Support is the only path to achieving a
            truly resilient, self-minimizing enterprise.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                  Request Lifecycle Audit
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  Evaluate your current cryptoperiods against NIST SP 800-57 best practices.
                </p>
                <Button asChild className="bg-teal-600 hover:bg-teal-700 text-white border-0">
                  <a href="/request-demo">
                    Book Strategy Session <ArrowRight className="ml-2 h-4 w-4" />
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
      title="Cryptographic Key Lifecycle: NIST SP 800-57 Phases and Data Minimization"
      tagline="A technical exploration of automated key lifecycle management for verifiable regulatory compliance."
      readTime="25 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          As organizations grapple with the increasing liability of legacy data, the management of
          the cryptographic key lifecycle has emerged as the most effective mechanism for enforcing
          data minimization principles. This paper analyzes the phases of key management as defined
          by NIST SP 800-57 Part 1, evaluating the implementation of cryptoperiods, secure
          deactivation, and the destroyed state. We explore how 'Functional Erasure'—achieved
          through HSM-backed key zeroization—provides a mathematically certain path to satisfying
          GDPR Article 5(1)(e) and DORA Article 12 requirements in multi-cloud environments.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a technical review of NIST SP 800-57 Rev 5, GDPR Article 5 principles, and the ENISA guidelines on data erasure in cloud computing. Performance data for lifecycle automation is derived from benchmarking KMIP-compliant orchestration systems."
    />
  );
}
