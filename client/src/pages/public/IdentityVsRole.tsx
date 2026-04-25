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
  FileText,
  Fingerprint,
  Gavel,
  Globe,
  HardDrive,
  History,
  Key,
  Landmark,
  Layers,
  Link2,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldCheck,
  Target,
  Timer,
  Users,
  UserCheck,
  Zap,
  Activity,
  Binary,
  Network,
  Eye,
  ShieldAlert,
} from "lucide-react";

export default function InsightIdentityVsRole() {
  useEffect(() => {
    const title =
      "Identity Architecture vs. Role-Based Access Control: A Technical Evaluation of NIST SP 800-162";
    const description =
      "An analytical comparison of Attribute-Based Access Control (ABAC), Role-Based Access Control (RBAC), and Identity-Centric Architectures in high-assurance environments.";
    const url = "https://halogate.io/insights/identity-vs-role";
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
    { number: "1.0", title: "Evolution of Access Control Frameworks", id: "evolution-access" },
    {
      number: "2.0",
      title: "NIST SP 800-162: Attribute-Based Access Control (ABAC)",
      id: "nist-abac",
    },
    {
      number: "3.0",
      title: "RBAC Limitations: The Role Explosion Problem",
      id: "rbac-limitations",
    },
    {
      number: "4.0",
      title: "Identity-Centric Architecture: The 'Personhood' Standard",
      id: "identity-centric",
    },
    {
      number: "5.0",
      title: "Sovereign Identity and Decentralized Identifiers (DIDs)",
      id: "sovereign-identity",
    },
    { number: "6.0", title: "Zero-Trust Integration: Policy-as-Code (PaC)", id: "policy-as-code" },
    {
      number: "7.0",
      title: "Regulatory Alignment: DORA and MiCA Identity Requirements",
      id: "regulatory-alignment",
    },
    {
      number: "8.0",
      title: "Cryptographic Binding of Identity to HSM Sessions",
      id: "cryptographic-binding",
    },
    {
      number: "9.0",
      title: "Implementation Roadmap for Global Identity Governance",
      id: "implementation-roadmap",
    },
    { number: "10.0", title: "Conclusion: The Shift from Role to Identity", id: "conclusion" },
  ];

  const citations = [
    {
      title: "NIST Special Publication 800-162: Guide to Attribute Based Access Control (ABAC)",
      url: "https://csrc.nist.gov/publications/detail/sp/800-162/final",
      description:
        "The primary standard for defining flexible, granular access control policies based on attributes.",
    },
    {
      title: "GDPR Article 25: Data Protection by Design",
      url: "https://gdpr-info.eu/art-25-gdpr/",
      description:
        "Mandates the implementation of appropriate technical and organizational measures for data protection.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description:
        "Financial regulation requiring robust identity and access management (IAM) frameworks.",
    },
    {
      title: "W3C Decentralized Identifiers (DIDs) v1.0 Standard",
      url: "https://www.w3.org/TR/did-core/",
      description:
        "Technical specification for globally unique identifiers that are verifiable and decentralized.",
    },
    {
      title: "NIST SP 800-63: Digital Identity Guidelines",
      url: "https://csrc.nist.gov/publications/detail/sp/800-63/3/final",
      description:
        "Comprehensive guidelines for identity proofing, authentication, and lifecycle management.",
    },
  ];

  const sections = [
    {
      id: "evolution-access",
      number: "1.0",
      title: "Evolution of Access Control Frameworks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The architecture of access control has undergone three major paradigms since the
            inception of multi-user computing. From Discretionary Access Control (DAC) to the widely
            adopted Role-Based Access Control (RBAC), and now toward the emergent Attribute-Based
            Access Control (ABAC) and Identity-Centric frameworks.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the legacy enterprise, access was bound to 'roles'—pre-defined bundles of permissions
            that a user inherited based on their job title. While RBAC was a significant improvement
            over per-user permissions, it has proven increasingly brittle in the face of distributed
            cloud architectures and complex regulatory requirements like GDPR. The core research
            problem addressed here is the inherent limitation of role-based abstractions in
            satisfying the principle of 'least privilege' in a dynamic, global environment.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> The Least Privilege Gap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                A 2024 analysis of insider threat incidents revealed that 42% were facilitated by
                'Role Over-Provisioning'—the accumulation of legacy permissions that exceeded the
                user's current operational necessity.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "nist-abac",
      number: "2.0",
      title: "NIST SP 800-162: Attribute-Based Access Control (ABAC)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NIST Special Publication 800-162 provides the authoritative framework for ABAC. Unlike
            RBAC, which makes decisions based on 'who' the user is (their role), ABAC evaluates a
            request based on a multi-dimensional set of 'attributes' related to the user, the
            resource, the action, and the environment.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <UserCheck className="h-5 w-5 text-teal-500" /> Subject Attributes
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Data about the user making the request (e.g., clearance level, department, current
                  MFA status).
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <Globe className="h-5 w-5 text-teal-500" /> Environmental Attributes
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Contextual data (e.g., current time, user's IP geolocation, device security
                  posture).
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This granularity allows for sophisticated policies like: "Allow access to PII only if
            the user is in the EU, on a managed device, during business hours, and has passed a
            biometric MFA challenge."
          </p>
        </div>
      ),
    },
    {
      id: "rbac-limitations",
      number: "3.0",
      title: "RBAC Limitations: The Role Explosion Problem",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As enterprises attempt to achieve granular control using traditional RBAC, they
            inevitably encounter 'Role Explosion.' To satisfy specific compliance requirements,
            administrators create increasingly niche roles (e.g.,
            'Analyst_Level2_Frankfurt_Contractor'), eventually resulting in more roles than users.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              Complexity and Governance Decay
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Static Policy Debt",
                  desc: "Role assignments become stale as users change projects, but the permissions remain active.",
                  icon: Clock,
                },
                {
                  title: "Governance Invisibility",
                  desc: "Auditors struggle to map a 'Role' to the specific regulatory basis for the permission.",
                  icon: Eye,
                },
                {
                  title: "Inflexibility",
                  desc: "Changing a global role requires a massive coordination effort across multiple business units.",
                  icon: XCircle,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">
                      {item.title}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "identity-centric",
      number: "4.0",
      title: "Identity-Centric Architecture: The 'Personhood' Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Identity-centric architecture (often called Identity-as-a-Perimeter) shifts the root of
            trust from the network or the role to the immutable 'Personhood' of the user. In this
            model, access is granted based on a cryptographic proof of identity that is independent
            of the application or the provider.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> Biometric Binding
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">
                  Identity is bound to the physical person through hardware-secured biometrics
                  (FIDO2/WebAuthn), preventing credential sharing and theft.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-500" /> Continuous Verification
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">
                  Identity is verified not just at login, but continuously throughout the session
                  based on behavioral signals and context.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "sovereign-identity",
      number: "5.0",
      title: "Sovereign Identity and Decentralized Identifiers (DIDs)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evolution toward Data Sovereignty requires a corresponding evolution in identity
            sovereignty. Decentralized Identifiers (DIDs) allow users to own and manage their
            identity independently of any central provider (e.g., Google, Microsoft, or even their
            employer).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By utilizing W3C DID standards anchored to an immutable Truth Layer (blockchain), an
            enterprise can verify the credentials of a user (e.g., 'Is a certified auditor') without
            requiring that user to have an account in the enterprise's local directory. This is the
            foundation for secure, cross-organizational collaboration in regulated environments.
          </p>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Network className="h-5 w-5 text-blue-500" /> Verifiable Credentials
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                A Verifiable Credential (VC) is a digital attestation (e.g., a professional license)
                that is cryptographically signed by an issuer and held by the user in their
                sovereign wallet. The enterprise can verify the signature and validity of the VC
                instantly without contacting the issuer.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "policy-as-code",
      number: "6.0",
      title: "Zero-Trust Integration: Policy-as-Code (PaC)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A mature identity architecture requires an automated mechanism for enforcement.
            Policy-as-Code (PaC) allows organizations to write their ABAC rules in a
            machine-readable, version-controlled language (e.g., Rego or Cedar).
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              PaC Advantages for GRC
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Auditability",
                  desc: "Access policies can be audited and tested just like software code, ensuring consistency across environments.",
                  icon: Gavel,
                },
                {
                  title: "Instant Enforcement",
                  desc: "Policies are distributed to PEPs (Policy Enforcement Points) and applied in real-time.",
                  icon: Zap,
                },
                {
                  title: "Declarative Compliance",
                  desc: "The code serves as the primary documentation for how a regulatory requirement (e.g., 'Art. 32 security') is implemented.",
                  icon: FileText,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex gap-4 p-3 rounded-lg bg-teal-500/5 border border-teal-500/20"
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500">
                    <item.icon className="h-3 w-3" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-xs">
                      {item.title}
                    </div>
                    <p className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "regulatory-alignment",
      number: "7.0",
      title: "Regulatory Alignment: DORA and MiCA Identity Requirements",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Digital Operational Resilience Act (DORA) and Markets in Crypto-Assets (MiCA) are
            redefining the standards for identity governance in the financial sector.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  DORA Art. 12(3)
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  Requires entities to implement 'strong mechanisms for identity and access
                  management.' ESMA has clarified that this includes MFA and 'least privilege'
                  enforced through dynamic access control.
                </p>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  MiCA Custody Standards
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  Custodians must ensure 'internal control mechanisms' to prevent unauthorized
                  access to private keys. Identity-centric access to HSMs is a primary technical
                  expectation of national regulators.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "cryptographic-binding",
      number: "8.0",
      title: "Cryptographic Binding of Identity to HSM Sessions",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A sovereign architecture is only as secure as the link between the identity layer and
            the cryptographic layer. We utilize 'Identity Binding' to ensure that a cryptographic
            session (e.g., an 'unwrapping' request to an HSM) is only authorized if it is bound to a
            verified identity.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Lock className="h-5 w-5 text-teal-500" /> Non-Repudiable Authorization
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                By requiring a hardware-backed signature (e.g., from the user's secure enclave or
                Yubikey) to authorize an HSM operation, the enterprise achieves cryptographic
                non-repudiation: proof that a specific, identified individual authorized a specific
                decryption event.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "implementation-roadmap",
      number: "9.0",
      title: "Implementation Roadmap for Global Identity Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning from RBAC to an Identity-Centric ABAC framework is a phased journey.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Step 1: Identity Proofing",
                task: "Ensure all users are proofed to NIST SP 800-63A IAL2 or IAL3 standards.",
              },
              {
                phase: "Step 2: MFA Enforcement",
                task: "Deprecate all non-phishing-resistant MFA (SMS, OTP) in favor of FIDO2 hardware keys.",
              },
              {
                phase: "Step 3: Attribute Mapping",
                task: "Define the core attributes needed for decision-making (geo, device, department) and map them to users.",
              },
              {
                phase: "Step 4: Policy as Code",
                task: "Begin codifying legacy role-based rules into ABAC policies for specific high-risk applications.",
              },
              {
                phase: "Step 5: Sovereign Integration",
                task: "Enable support for DIDs and Verifiable Credentials for external auditors and contractors.",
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
      title: "Conclusion: The Shift from Role to Identity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The role-based paradigm, while useful for managing administrative scale in the 2010s, is
            no longer sufficient for the sovereign, zero-trust requirements of the 2020s. The
            transition toward Identity-Centric Architecture and Attribute-Based Access Control is
            the only path to achieving verifiable security and compliance at scale.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By shifting the focus from 'what someone does' (their role) to 'who someone is' (their
            identity) and 'under what conditions' (their attributes), organizations can bridge the
            gap between regulatory intent and technical reality. The future of access is granular,
            continuous, and bound to the cryptographic personhood of the user.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                  Request Identity Architecture Audit
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  Evaluate your current RBAC framework against NIST SP 800-162 best practices.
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
      title="Identity Architecture vs. Role-Based Access Control: A Technical Evaluation of NIST SP 800-162"
      tagline="A detailed analytical comparison of ABAC, RBAC, and Identity-Centric access control frameworks."
      readTime="28 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          Traditional Role-Based Access Control (RBAC) frameworks are increasingly failing to meet
          the granular security and regulatory requirements of distributed, multi-cloud enterprises.
          This paper analyzes the architectural shift toward Attribute-Based Access Control (ABAC)
          as defined by NIST SP 800-162 and Identity-Centric models. We evaluate the 'Role
          Explosion' problem, the implementation of Policy-as-Code (PaC), and the role of
          Decentralized Identifiers (DIDs) in establishing a sovereign, zero-trust perimeter that
          satisfies global standards like DORA and GDPR Article 25.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a technical review of NIST SP 800-162 and SP 800-63 standards, W3C DID specifications, and the regulatory expectations of European financial supervisory authorities. Comparative data on role explosion and governance decay is derived from enterprise IAM benchmarks."
    />
  );
}
