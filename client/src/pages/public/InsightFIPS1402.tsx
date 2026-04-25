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
  ChevronRight,
  Clock,
  Cpu,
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
  Lock,
  Scale,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightFIPS1402() {
  useEffect(() => {
    const title = "FIPS 140-2 Validation Levels: The Four-Tier Framework for Cryptographic Modules";
    const description =
      "A detailed analysis of the Federal Information Processing Standard (FIPS) 140-2, evaluating the technical requirements for tamper resistance, identity-based authentication, and physical security across the four validation levels.";
    const url = "https://halogate.io/insights/fips-140-2";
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
      title: "Introduction: The Role of Validated Cryptography",
      id: "introduction-fips",
    },
    {
      number: "2.0",
      title: "FIPS 140-2 vs. FIPS 140-3: The Evolution of the Standard",
      id: "fips-evolution",
    },
    { number: "3.0", title: "Level 1: Basic Cryptographic Functionality", id: "level-1" },
    {
      number: "4.0",
      title: "Level 2: Tamper-Evidence and Role-Based Authentication",
      id: "level-2",
    },
    {
      number: "5.0",
      title: "Level 3: Physical Tamper-Resistance and Identity-Based Auth",
      id: "level-3",
    },
    {
      number: "6.0",
      title: "Level 4: Environmental Protection and Robust Zeroization",
      id: "level-4",
    },
    {
      number: "7.0",
      title: "Cryptographic Boundary and Physical Security Domains",
      id: "physical-security",
    },
    {
      number: "8.0",
      title: "Regulatory Alignment: DORA and MiCA Hardware Requirements",
      id: "regulatory-alignment",
    },
    {
      number: "9.0",
      title: "Verification Methodology for Certified Modules",
      id: "verification-methodology",
    },
    { number: "10.0", title: "Conclusion: Selecting the Defensible Tier", id: "conclusion" },
  ];

  const citations = [
    {
      title: "NIST FIPS 140-2: Security Requirements for Cryptographic Modules",
      url: "https://csrc.nist.gov/publications/detail/fips/140/2/final",
      description:
        "The primary standard defining the four levels of security for cryptographic hardware.",
    },
    {
      title: "ISO/IEC 19790:2012 - Security requirements for cryptographic modules",
      url: "https://www.iso.org/standard/52906.html",
      description:
        "The international counterpart to FIPS 140-2, providing global technical alignment.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description:
        "Mandates robust protection and prevention measures for financial entities, often satisfied via FIPS-certified hardware.",
    },
    {
      title: "BSI TR-02102-1: Cryptographic Mechanisms",
      url: "https://www.bsi.bund.de/EN/Service-Navi/Publications/TechnicalGuidelines/TR02102/tr02102_node.html",
      description:
        "German Federal Office for Information Security guidelines on hardware-backed cryptography.",
    },
    {
      title: "NIST SP 800-152: A Profile for US Government PKI Public Key Certificate Policies",
      url: "https://csrc.nist.gov/publications/detail/sp/800-152/final",
      description:
        "Defines the hardware requirements for certificate authorities and master key storage.",
    },
  ];

  const sections = [
    {
      id: "introduction-fips",
      number: "1.0",
      title: "Introduction: The Role of Validated Cryptography",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Federal Information Processing Standard (FIPS) 140-2 is the global benchmark for the
            validation of cryptographic modules. As organizations increasingly rely on encryption to
            protect high-value assets and sensitive PII, the technical integrity of the
            cryptographic module itself—the hardware or software that performs the
            encryption—becomes a primary focus of regulatory scrutiny.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A common failure in enterprise security is the reliance on 'software-only' encryption
            libraries running on general-purpose servers. While these libraries may implement
            mathematically sound algorithms (e.g., AES-256), they lack the physical and logical
            protections necessary to defend against sophisticated side-channel attacks or physical
            tampering. FIPS 140-2 provides a tiered framework for evaluating these protections,
            allowing CISOs to select a 'defensible tier' that matches their organizational risk
            profile.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-teal-500" /> Validation vs. Certification
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                FIPS 140-2 validation is not a one-time event but a continuous process managed by
                the Cryptographic Module Validation Program (CMVP). A validated module has been
                independently tested by an accredited laboratory to ensure it meets the specific
                requirements of its assigned level.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "fips-evolution",
      number: "2.0",
      title: "FIPS 140-2 vs. FIPS 140-3: The Evolution of the Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While FIPS 140-2 remains the most widely cited standard in current regulations
            (including DORA and MiCA), the industry is transitioning to FIPS 140-3. The primary
            difference is the alignment of FIPS 140-3 with international standards (ISO/IEC
            19790:2012) and the introduction of more rigorous requirements for non-invasive
            security.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <History className="h-5 w-5 text-teal-500" /> FIPS 140-2 Context
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Defines eleven areas of security, including cryptographic algorithm
                  implementation, physical security, and key management. Still the standard for most
                  commercial HSMs.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <Zap className="h-5 w-5 text-teal-500" /> FIPS 140-3 Alignment
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Increases focus on 'Software Integrity' and 'Operating System Security' while
                  aligning more closely with ISO/IEC 24759 testing requirements.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "level-1",
      number: "3.0",
      title: "Level 1: Basic Cryptographic Functionality",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Level 1 is the entry-tier of the standard. It requires at least one validated
            cryptographic algorithm but imposes no physical security requirements.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              Level 1 Characteristics
            </h4>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>
                  Allows cryptographic modules to be implemented on a general-purpose computing
                  system.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>
                  Focuses purely on the correct implementation of the algorithms (e.g., ensuring
                  AES-256 works as specified).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-3 w-3 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>
                  Provides no defense against physical tampering or administrator-level credential
                  theft.
                </span>
              </li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "level-2",
      number: "4.0",
      title: "Level 2: Tamper-Evidence and Role-Based Authentication",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Level 2 introduces the first layer of physical security and operational accountability.
            It requires 'tamper-evidence,' meaning that any physical attempt to access the internal
            components of the module must leave a permanent, visible mark.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              Level 2 Technical Advancements
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Tamper-Evident Seals",
                  desc: "Use of pick-resistant coatings or seals that show evidence of removal or modification.",
                  icon: Lock,
                },
                {
                  title: "Role-Based Authentication",
                  desc: "Requires the module to verify that an operator belongs to a specific authorized role (e.g., 'Admin' or 'User').",
                  icon: Users,
                },
                {
                  title: "Software OS Isolation",
                  desc: "If software-based, requires the module to run on an OS that meets common-criteria-like isolation standards.",
                  icon: Cpu,
                },
              ].map((comp) => (
                <div
                  key={comp.title}
                  className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10"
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
      id: "level-3",
      number: "5.0",
      title: "Level 3: Physical Tamper-Resistance and Identity-Based Auth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Level 3 represents the 'Enterprise Standard' for high-assurance data. It moves from
            'tamper-evidence' to 'tamper-resistance' and introduces identity-based authentication.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <HardDrive className="h-4 w-4 text-teal-500" /> Hardened Potting
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">
                  The internal circuitry is encased in a hard, opaque potting material. Any attempt
                  to drill or chemically dissolve the material results in the physical destruction
                  of the circuit and the immediate zeroization of all cleartext keys.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> Identity-Based Auth
                </h5>
                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">
                  Unlike Level 2, Level 3 requires the module to verify the identity of the specific
                  human operator. This is typically achieved through hardware security keys (e.g.,
                  Yubikeys) and is essential for cryptographic non-repudiation.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Level 3 is the threshold for organizations that must maintain verifiable data
            sovereignty. By ensuring keys never leave the hardware module in cleartext,
            organizations can defend against both remote logical exploits and local physical theft.
          </p>
        </div>
      ),
    },
    {
      id: "level-4",
      number: "6.0",
      title: "Level 4: Environmental Protection and Robust Zeroization",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Level 4 provides the highest level of security, intended for modules operating in
            physically unprotected locations or handling the world's most sensitive secrets (e.g.,
            national security or Tier 1 financial settlements).
          </p>
          <div className="space-y-3">
            {[
              {
                title: "Environmental Failure Protection (EFP)",
                desc: "The module remains secure despite extreme fluctuations in voltage or temperature, which are often used in lab-based side-channel attacks.",
                icon: Activity,
              },
              {
                title: "Zeroization on Removal",
                desc: "Immediate destruction of keys if the module is removed from its host system or if its outer casing is breached.",
                icon: Zap,
              },
              {
                title: "Multi-Factor Identity Bound",
                desc: "Mandates MFA for all administrative and operational access to the root key material.",
                icon: Key,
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
      id: "physical-security",
      number: "7.0",
      title: "Cryptographic Boundary and Physical Security Domains",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A critical concept in FIPS 140-2 is the 'Cryptographic Boundary'—the explicit physical
            or logical perimeter that separates the secure module from the rest of the system.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In hardware-based modules (HSMs), this boundary is physical. In software-based modules,
            the boundary is logical and relies on the OS to prevent other processes from accessing
            the module's memory. This logical boundary is significantly more difficult to validate
            and maintain, which is why regulators favor hardware boundaries for high-stakes
            compliance.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> Root of Trust
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The boundary ensures that the 'Master Encryption Key' (MEK) never leaves the
                protected domain in cleartext. Any cryptographic operation (e.g., signing or
                wrapping) must occur inside the boundary.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "regulatory-alignment",
      number: "8.0",
      title: "Regulatory Alignment: DORA and MiCA Hardware Requirements",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            European regulators are increasingly adopting FIPS validation levels as the yardstick
            for 'appropriate technical measures.'
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  DORA Compliance
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  DORA's ICT risk management framework (Articles 5-16) requires financial entities
                  to protect data integrity and confidentiality. Hardware-backed, Level 3 modules
                  are cited by ESMA as a 'robust prevention measure' for key protection.
                </p>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  MiCA Custody
                </h5>
                <p className="text-[10px] text-gray-700 dark:text-gray-300">
                  Under MiCA, CASPs providing custody of digital assets must implement strong
                  internal control mechanisms. Regulators in jurisdictions like France (AMF) and
                  Germany (BaFin) expect FIPS 140-2 Level 3 HSMs for protecting customer private
                  keys.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "verification-methodology",
      number: "9.0",
      title: "Verification Methodology for Certified Modules",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Simply purchasing a 'FIPS-capable' module is insufficient for compliance. A CISO must be
            able to verify that the module is operating in its 'FIPS-approved mode.'
          </p>
          <div className="space-y-4">
            {[
              {
                step: "1. CMVP Search",
                task: "Verify the module's certificate number on the NIST/CSE validation search portal.",
              },
              {
                step: "2. Firmware Check",
                task: "Confirm that the running firmware version matches the specific version listed on the certificate.",
              },
              {
                step: "3. Mode Verification",
                task: "Query the module's API to verify it is running in 'Approved Mode' (disabling non-validated algorithms).",
              },
              {
                step: "4. Identity Audit",
                task: "Generate a signed attestation of all identity-based authentication events for the module's administrative role.",
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10"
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
      title: "Conclusion: Selecting the Defensible Tier",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition from software-defined encryption to hardware-validated cryptography is a
            hallmark of enterprise maturity. FIPS 140-2 Level 3 has emerged as the 'defensible tier'
            for organizations handling mission-critical data in regulated markets.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By moving the root of trust to tamper-resistant hardware and enforcing identity-based
            authentication, organizations can bridge the gap between 'checkbox compliance' and
            objective mathematical security. In the event of a regulatory audit or a security
            incident, the ability to cite FIPS-validated hardware is the ultimate technical defense.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                  Request Hardware Strategy Session
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  Learn how to select and deploy FIPS 140-2 Level 3 HSMs for your global
                  infrastructure.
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
      title="FIPS 140-2 Validation Levels: The Four-Tier Framework for Cryptographic Modules"
      tagline="A detailed technical analysis of cryptographic hardware standards and validation requirements."
      readTime="25 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          As regulatory frameworks like DORA and MiCA increase the standard of care for data
          protection, the technical integrity of cryptographic modules has become a primary focus
          for CISOs and compliance officers. This paper analyzes the Federal Information Processing
          Standard (FIPS) 140-2, evaluating the four validation levels and their corresponding
          requirements for physical security, tamper resistance, and identity-based authentication.
          We demonstrate why Level 3 has emerged as the baseline standard for defensible enterprise
          security in regulated global markets.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a technical review of the FIPS 140-2 and FIPS 140-3 standards, ISO/IEC 19790:2012, and the NIST Cryptographic Module Validation Program (CMVP) requirements. Comparative analysis of regulatory expectations is derived from ESMA and EBA guidelines on ICT risk management."
    />
  );
}
