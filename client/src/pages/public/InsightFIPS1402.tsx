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
  Cpu,
  FileText,
  Fingerprint,
  Gavel,
  Globe,
  HardDrive,
  Landmark,
  Lock,
  Scale,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightFIPS1402() {
  useEffect(() => {
    const title = "FIPS 140-2 Level 3: The Red Line Between Enterprise-Grade and Amateur-Hour Security";
    const description = "Not all encryption is equal. FIPS 140-2 Level 3 is the standard that separates defensible from indefensible hardware security. Learn why it's critical for global compliance.";
    const url = "https://halogate.io/insights/fips-140-2";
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
    { number: "1.0", title: "The Standard of Truth in Cryptography", id: "standard-truth" },
    { number: "2.0", title: "The Lie: All Encryption is Equal", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Hardware Failures and Software Vulnerabilities", id: "evidence" },
    { number: "4.0", title: "The Liability: Negligence in Hardware Choice", id: "liability" },
    { number: "5.0", title: "The Solution: FIPS 140-2 Level 3 Hardware", id: "solution-framework" },
    { number: "6.0", title: "Technical Requirements: Tamper Resistance and Identity", id: "requirements" },
    { number: "7.0", title: "Global Alignment: MiCA, DORA, and FIPS", id: "alignment" },
    { number: "8.0", title: "Implementation Path: Selecting Defensible HSMs", id: "implementation" },
    { number: "9.0", title: "Conclusion: Crossing the Red Line", id: "conclusion" },
  ];

  const citations = [
    {
      title: "NIST FIPS 140-2: Security Requirements for Cryptographic Modules",
      url: "https://csrc.nist.gov/publications/detail/fips/140/2/final",
      description: "The primary standard defining the four levels of security for cryptographic hardware.",
    },
    {
      title: "ISO/IEC 19790:2012 - Security requirements for cryptographic modules",
      url: "https://www.iso.org/standard/52906.html",
      description: "The international counterpart to FIPS 140-2, providing global technical alignment.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description: "Mandates robust protection and prevention measures for financial entities, often satisfied via FIPS-certified hardware.",
    },
    {
      title: "BSI TR-02102-1: Cryptographic Mechanisms",
      url: "https://www.bsi.bund.de/EN/Service-Navi/Publications/TechnicalGuidelines/TR02102/tr02102_node.html",
      description: "German Federal Office for Information Security guidelines on hardware-backed cryptography.",
    },
    {
      title: "NIST SP 800-152: A Profile for US Government PKI Public Key Certificate Policies",
      url: "https://csrc.nist.gov/publications/detail/sp/800-152/final",
      description: "Defines the hardware requirements for certificate authorities and master key storage.",
    },
  ];

  const sections = [
    {
      id: "standard-truth",
      number: "1.0",
      title: "The Standard of Truth in Cryptography",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                <Shield className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">"Encryption without validated hardware is just a promise waiting to be broken. FIPS 140-2 Level 3 is the red line that separates defensible security from amateur theater."</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">— Geoffrey Madu, Founder & CEO, Halogate</p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">In the modern regulatory landscape, simply stating that data is "encrypted" is no longer sufficient for high-stakes compliance. Regulators in finance, healthcare, and government increasingly demand proof that the cryptographic modules themselves are secure against both logical and physical attacks. The FIPS 140-2 standard is the global benchmark for this proof.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Most organizations operate in a state of "Software-Only" security. They rely on encryption libraries running on general-purpose servers. While these libraries are mathematically sound, they are physically and logically vulnerable. If the server is compromised, the keys are stolen. If the data center technician has a screwdriver, the data is gone. FIPS 140-2 Level 3 changes this relationship by moving the root of trust from vulnerable software to tamper-resistant hardware.</p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: All Encryption is Equal",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The technology industry has sold a dangerous lie: that as long as you are using AES-256 or RSA-4096, you are secure. This lie ignores the reality of key management. Encryption is like a heavy steel door; the door is only as good as the lock, and the lock is only as good as the key. If you leave the key under the doormat—or in the server's RAM—the door's thickness is irrelevant.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">"Software-defined security" is a convenience for developers, but a nightmare for CISOs. It creates a false sense of security while leaving the keys exposed to a myriad of attack vectors, from side-channel attacks to cold-boot memory dumps. FIPS 140-2 Level 3 exposes this lie by mandating that keys must live and die inside a physical, tamper-resistant module that can authenticate the identity of its operators.</p>
        </div>
      ),
    },
    {
      id: "evidence",
      number: "3.0",
      title: "The Evidence: Hardware Failures and Software Vulnerabilities",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The history of cyber-warfare is littered with examples of "secure" encryption being bypassed through hardware and logical flaws. In the 2021 SolarWinds attack, attackers were able to steal SAML signing keys because they were stored in software. If those keys had been anchored in a FIPS 140-2 Level 3 HSM, the scope of the breach would have been dramatically reduced.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <ShieldAlert className="h-5 w-5 text-red-500" /> Software Risk
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Keys stored in server memory are vulnerable to logical exploits, memory dumps, and rogue administrator access.
                </p>
              </CardContent>
            </Card>
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <ShieldCheck className="h-5 w-5 text-green-500" /> FIPS Level 3 Benefit
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Keys never leave the hardware module. Physical or logical tampering triggers automatic zeroization of all key material.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Furthermore, the rise of "side-channel" attacks (like Spectre and Meltdown) has proven that general-purpose CPUs cannot be trusted with cryptographic operations. These attacks allow an unprivileged process to read memory from other processes, including encryption keys. FIPS Level 3 modules are specifically designed to be resistant to these side-channel vectors through dedicated, isolated hardware.</p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "4.0",
      title: "The Liability: Negligence in Hardware Choice",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">In the event of a catastrophic breach, the question asked by the SEC, the FTC, and the Delaware Court of Chancery will not be "Did you have a firewall?" It will be "Did you follow established technical standards for protecting your master keys?" If you chose software-only key management for mission-critical data when FIPS-certified hardware was available, you are in a position of indefensible negligence.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Under the Digital Operational Resilience Act (DORA) and MiCA in the EU, financial entities are required to implement "robust ICT risk management." A failure to use FIPS 140-2 Level 3 (or the equivalent ISO/IEC 19790) for key storage is a structural deficiency that can lead to multi-million dollar fines and the revocation of operational licenses. The CISO is no longer just responsible for the security; they are responsible for the defensibility of the choice.</p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                <Gavel className="h-5 w-5 text-amber-500" /> The Legal Standard
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">In many jurisdictions, "Standard of Care" is defined by industry best practices. For the storage of master keys, certificate authority roots, and digital asset wallets, FIPS 140-2 Level 3 is that standard. Anything less is a deviation from the duty of care.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution: FIPS 140-2 Level 3 Hardware",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The solution is the move to FIPS 140-2 Level 3 hardware security modules (HSMs). These are dedicated cryptographic processors that are physically encased in a tamper-resistant housing. They are designed with one goal: to ensure that key material never leaves the module in cleartext, no matter how many layers of the software stack are compromised.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm text-sm">The Hierarchy of Hardware Security</h4>
            <div className="space-y-3">
              {[
                { title: "Level 1", desc: "Software-only modules with no physical security. Suitable for low-risk testing only.", icon: Cpu },
                { title: "Level 2", desc: "Adds tamper-evident seals. Detects tampering but does not prevent it.", icon: HardDrive },
                { title: "Level 3", desc: "Hardened potting material, physical tamper resistance, and identity-based authentication. The enterprise standard.", icon: ShieldCheck },
                { title: "Level 4", desc: "Highest level. Protects against environmental attacks (voltage/temperature) and extreme physical force.", icon: Landmark },
              ].map((level) => (
                <div key={level.title} className={`flex gap-4 p-4 rounded-lg ${level.title === "Level 3" ? "bg-teal-500/5 border-teal-500/20" : "bg-gray-500/5 border-gray-500/10"}`}>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${level.title === "Level 3" ? "bg-teal-500/10 text-teal-500" : "bg-gray-500/10 text-gray-500"}`}><level.icon className="h-4 w-4" /></div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">{level.title}</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{level.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "requirements",
      number: "6.0",
      title: "Technical Requirements: Tamper Resistance and Identity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">FIPS 140-2 Level 3 introduces three critical technical domains that transform the security posture of an organization. These are the requirements that software-only solutions simply cannot meet.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Physical Tamper Resistance</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">The module is encased in hard, opaque potting material. Any attempt to access the internal circuit board results in the physical destruction of the module and the immediate zeroization of all key material.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Automatic zeroization</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Hardened opaque potting</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Permanent tamper evidence</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Identity-Based Authentication</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Unlike Level 2 (role-based), Level 3 requires the module to authenticate the identity of the specific operator. This is the only way to ensure cryptographic non-repudiation for administrative actions.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Hardware tokens (Yubikeys)</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Multi-factor requirement</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Immutable operation logs</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "alignment",
      number: "7.0",
      title: "Global Alignment: MiCA, DORA, and FIPS",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">While FIPS 140-2 is a North American standard, its technical requirements are mirrored in European regulations. Under MiCA, Crypto-Asset Service Providers (CASPs) must have "strong internal control mechanisms." In practice, European regulators view FIPS 140-2 Level 3 (or the equivalent Common Criteria EAL4+) as the baseline for protecting customer keys.</p>
          <div className="space-y-3">
            {[
              { title: "DORA Compliance", desc: "Hardware-backed encryption satisfies the 'Protection and Prevention' pillar of the Digital Operational Resilience Act.", icon: Zap },
              { title: "MiCA Custody", desc: "FIPS Level 3 HSMs are the industry standard for meeting the 'Custody and Segregation' requirements for digital asset keys.", icon: Lock },
              { title: "Global Interoperability", desc: "FIPS certification ensures that your security stack is accepted by regulators from Singapore to Switzerland.", icon: Globe },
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
      title: "Implementation Path: Selecting Defensible HSMs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Transitioning to FIPS 140-2 Level 3 hardware is a critical infrastructure project. It requires moving from "Cloud-Native" (where the provider manages the keys) to "Cloud-Sovereign" (where you hold the keys in your own hardware, even if the data is in the cloud).</p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { step: "1. Key Audit", desc: "Identify all master keys, certificate roots, and signing keys currently in software storage.", icon: Search },
                { step: "2. HSM Selection", desc: "Select a FIPS 140-2 Level 3 certified HSM that supports your required cryptographic algorithms.", icon: HardDrive },
                { step: "3. Identity Onboarding", desc: "Enroll administrators using hardware security keys for identity-based module authentication.", icon: Fingerprint },
                { step: "4. Policy Enforcement", desc: "Configure zeroization triggers and rotation policies directly in the hardware firmware.", icon: Gavel },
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
      title: "Conclusion: Crossing the Red Line",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The red line has been drawn. On one side is "Compliance Theater"—software-defined security that satisfies a checklist but fails a breach. On the other side is "Cryptographic Sovereignty"—hardware-backed security that provides a mathematical defense and a legal shield. The transition to FIPS 140-2 Level 3 is the most significant step a CISO can take to protect their organization, their customers, and their own professional reputation.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Don't wait for a subpoena or a supply-chain attack to realize your keys were never truly safe. Cross the red line today. Move to FIPS 140-2 Level 3 hardware and replace trust with proof.</p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Demo</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">See how Halogate leverages FIPS 140-2 Level 3 hardware to secure the world's most sensitive data.</p>
                <a href="/request-demo" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify Truth</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Visit the Verifier and see how cryptographic hardware anchoring creates a universal root of trust.</p>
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
      title="FIPS 140-2 Level 3: The Red Line Between Enterprise-Grade and Amateur-Hour Security"
      subtitle="Not all encryption is equal. FIPS 140-2 Level 3 is the standard that separates defensible from indefensible hardware security."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="16 min read"
      abstract="In the modern regulatory landscape, simply stating that data is 'encrypted' is no longer sufficient for high-stakes compliance. Regulators in finance, healthcare, and government increasingly demand proof that the cryptographic modules themselves are secure against both logical and physical attacks. This whitepaper explores the FIPS 140-2 standard, focusing on the critical distinctions of Level 3. We analyze the requirements for tamper-evidence, identity-based authentication, and physical protection that define this tier. We also examine how FIPS 140-2 Level 3 aligns with global frameworks like MiCA and DORA."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Architecture"
      tags={["FIPS 140-2", "Cryptography", "HSM", "Compliance", "MiCA", "DORA"]}
    />
  );
}
