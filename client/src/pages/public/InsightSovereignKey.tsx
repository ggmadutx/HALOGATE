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
  Key,
  Server,
  Cloud,
  ChevronRight,
  Settings,
  Database,
  Globe,
  Zap,
  ShieldAlert,
  ShieldCheck,
  Scale,
  Gavel,
  Landmark,
  FileText,
  Clock,
  Briefcase,
  History,
  Timer,
  Fingerprint,
  Link2,
} from "lucide-react";

export default function InsightSovereignKey() {
  useEffect(() => {
    const title = "Sovereign Key Orchestration: Why the CISO — Not the SaaS Provider — Must Hold the Master Key";
    const description = "If your cloud provider holds your encryption keys, they hold your regulatory fate. Learn why Sovereign Key Orchestration (SKO) is the only path to true data sovereignty.";
    const url = "https://halogate.io/insights/sovereign-key";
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
    { number: "1.0", title: "The Illusion of Encryption", id: "illusion-encryption" },
    { number: "2.0", title: "The Key Custody Problem", id: "key-custody" },
    { number: "3.0", title: "The Lie: 'Encrypted at Rest' is Enough", id: "the-lie" },
    { number: "4.0", title: "Regulatory Evidence: GDPR and FIPS 140-2", id: "regulatory-evidence" },
    { number: "5.0", title: "The Liability of Outsourced Trust", id: "liability" },
    { number: "6.0", title: "The Solution: Sovereign Key Orchestration", id: "solution-framework" },
    { number: "7.0", title: "Technical Architecture: BYOK vs. HYOK", id: "architecture" },
    { number: "8.0", title: "Implementation Path to Sovereignty", id: "implementation" },
    { number: "9.0", title: "The Future of Cryptographic Governance", id: "future" },
  ];

  const citations = [
    {
      title: "NIST FIPS 140-2: Security Requirements for Cryptographic Modules",
      url: "https://csrc.nist.gov/publications/detail/fips/140/2/final",
      description: "The foundational standard for cryptographic hardware validation and key protection levels.",
    },
    {
      title: "GDPR Article 32: Security of Processing",
      url: "https://gdpr-info.eu/art-32-gdpr/",
      description: "Mandates appropriate technical measures including encryption and the ability to ensure ongoing confidentiality.",
    },
    {
      title: "EDPB Recommendations 01/2020 on Measures that Supplement Transfer Tools",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/recommendations/recommendations-012020-measures-supplement-transfer_en",
      description: "Explicitly states that encryption is only effective if keys are held solely by the data exporter.",
    },
    {
      title: "NIST Special Publication 800-57 Part 1: Recommendation for Key Management",
      url: "https://csrc.nist.gov/publications/detail/sp/800-57/part-1/rev-5/final",
      description: "Comprehensive guidelines on key lifecycle management, rotation, and protection.",
    },
    {
      title: "Cloud Security Alliance (CSA): Key Management in Cloud Services",
      url: "https://cloudsecurityalliance.org/artifacts/key-management-in-cloud-services/",
      description: "Analysis of the security risks associated with cloud-provider-managed encryption keys.",
    },
  ];

  const sections = [
    {
      id: "illusion-encryption",
      number: "1.0",
      title: "The Illusion of Encryption",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">"Encryption without key sovereignty is just outsourced trust. If your vendor holds the key, they hold your regulatory fate."</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">— Geoffrey Madu, Founder & CEO, Halogate</p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">In the modern enterprise, the phrase "encrypted at rest" has become a sedative. CISOs and Compliance Officers check the box, assuming that because the data is scrambled on a disk somewhere, it is safe from prying eyes and regulatory scrutiny. This is a dangerous simplification. Encryption is not a binary state; it is a relationship of power. That power resides entirely in the hands of whoever controls the cryptographic keys.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Most SaaS and cloud providers offer encryption by default, but they also manage the keys. This is the equivalent of a bank telling you that your money is safe in their vault, while they keep the only copy of the combination and reserve the right to open it whenever they—or a third party—demand. In a world of increasing regulatory aggression and sophisticated supply chain attacks, this model of "outsourced trust" is no longer defensible.</p>
        </div>
      ),
    },
    {
      id: "key-custody",
      number: "2.0",
      title: "The Key Custody Problem",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The "Key Custody Problem" refers to the architectural flaw where the entity storing the data also manages the keys used to protect that data. This creates a single point of failure and a massive legal loophole. If a SaaS provider is served with a secret subpoena or a National Security Letter, they can be compelled to decrypt your data and hand it over without your knowledge or consent. Because they hold the keys, you are technically and legally bypassed.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6 text-center">
                <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">Legal Bypass</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Government agencies can compel vendors to provide cleartext data under gag orders, leaving the data owner blind.</p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6 text-center">
                <Server className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">Insider Threats</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Rogue administrators at the vendor level can access keys and decrypt volumes without triggering customer alerts.</p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6 text-center">
                <Cloud className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">Supply Chain Risk</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">A compromise of the vendor's key management system exposes every customer's data simultaneously.</p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This is not a theoretical risk. In 2023, the compromise of a Microsoft signing key allowed attackers to access email accounts of multiple government agencies. If the keys had been managed under a sovereign architecture, the breach would have been contained to the vendor's infrastructure, not the customer's data.</p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "3.0",
      title: "The Lie: 'Encrypted at Rest' is Enough",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The industry has sold a comforting lie: that "encrypted at rest" is a sufficient technical measure for data protection. In reality, it is the bare minimum—a baseline that protects against a technician stealing a physical hard drive from a data center. It does nothing to protect against logical access, vendor overreach, or sophisticated cyber-espionage.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The lie persists because it is convenient. For the vendor, managing keys simplifies the user experience and allows them to offer "value-add" services like search and analytics on your data. For the customer, it removes the burden of key management. But this convenience comes at the cost of true sovereignty. When you allow a vendor to manage your keys, you are not employing encryption as a security tool; you are employing it as a decorative feature.</p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-500" /> The Sovereignty Test
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">Ask yourself: If your vendor's CEO, your local government, and your biggest competitor all wanted access to your data, could they get it without your permission? If the answer is "maybe" or "the vendor would have to provide it," you do not have sovereignty.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "regulatory-evidence",
      number: "4.0",
      title: "Regulatory Evidence: GDPR and FIPS 140-2",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Regulators are beginning to wake up to the key custody problem. GDPR Article 32 requires "appropriate technical and organisational measures," but the European Data Protection Board (EDPB) has gone much further. In their recommendations following the Schrems II decision, the EDPB stated clearly that encryption is only an effective measure for data transfers to "non-adequate" countries (like the US) if the keys are held solely by the data exporter.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Technical Standards for Defensibility</h4>
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-5">
                  <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                    <Lock className="h-4 w-4 text-teal-500" /> FIPS 140-2 Level 3
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">The gold standard for cryptographic hardware. It requires physical tamper resistance and identity-based authentication. Software-only key management fails this test.</p>
                  <ul className="space-y-1 text-[10px] text-gray-500">
                    <li>• Physical tamper evidence</li>
                    <li>• Identity-based authentication</li>
                    <li>• Zeroization on tamper detection</li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-5">
                  <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                    <History className="h-4 w-4 text-teal-500" /> NIST SP 800-57
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Defines the lifecycle requirements for keys. Most cloud providers rotation policies are built for vendor convenience, not cryptographic best practices.</p>
                  <ul className="space-y-1 text-[10px] text-gray-500">
                    <li>• Mandatory rotation periods</li>
                    <li>• Post-compromise recovery</li>
                    <li>• Cryptographic erasure (shredding)</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The message is clear: regulators no longer accept "the vendor said it's encrypted" as a valid defense. They want to see where the keys are, who has access to them, and how you ensure that no third party can bypass your controls.</p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "5.0",
      title: "The Liability of Outsourced Trust",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">For the CISO, the liability of outsourced key management is personal. In a post-SolarWinds and post-Uber world, "I trusted our vendor" is not a get-out-of-jail-free card. It is an admission of negligence. If a breach occurs because of a vendor's key management failure, the board and the regulators will ask: "Why did you give them the keys to our kingdom?"</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This is especially true for companies operating in the EU under MiCA or DORA. These regulations mandate "strong internal control mechanisms" and "robust ICT risk management." Allowing a third party to hold the master keys to your data is a structural weakness that can lead to license revocation, massive fines, and personal liability for executives.</p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-red-500" /> The Legal Ticking Bomb
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">Under GDPR Article 82, individuals have a right to compensation for "non-material damage" caused by a data breach. A breach caused by a vendor holding your keys is a "foreseeable risk" that most courts will rule was the responsibility of the data controller to mitigate.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "6.0",
      title: "The Solution: Sovereign Key Orchestration",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Sovereign Key Orchestration (SKO) is the architectural framework that restores true data sovereignty. It is based on a simple principle: the data owner, and only the data owner, should hold the master keys. The vendor is a processor who is granted temporary, revocable permission to perform specific operations—but never the ability to decrypt the data independently.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">The Three Pillars of SKO</h4>
            <div className="space-y-3">
              {[
                { title: "Physical Root of Trust", desc: "The master key (MEK) must reside in a FIPS 140-2 Level 3 HSM under the customer's exclusive control.", icon: Landmark },
                { title: "Non-Exportable Key material", desc: "Encryption keys never leave the HSM in cleartext. All cryptographic operations (wrapping/unwrapping) happen inside the secure hardware.", icon: Shield },
                { title: "Universal Kill Switch", desc: "The ability to instantly revoke a vendor's access to data by destroying or disabling the corresponding key in the customer's HSM.", icon: Zap },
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
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">SKO moves the security boundary from the vendor's network to the customer's hardware. It transforms the relationship from one of trust to one of cryptographic proof.</p>
        </div>
      ),
    },
    {
      id: "architecture",
      number: "7.0",
      title: "Technical Architecture: BYOK vs. HYOK",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">To implement SKO, organizations must move beyond the "Bring Your Own Key" (BYOK) model, which is often just a marketing facade for vendor-managed encryption.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4">The BYOK Myth</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">You generate the key and upload it to the vendor's KMS. The vendor now has a copy of your key.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-red-500"><XCircle className="h-3 w-3" /> Vendor performs decryption</li>
                  <li className="flex items-center gap-2 text-[10px] text-red-500"><XCircle className="h-3 w-3" /> Key is visible to vendor admins</li>
                  <li className="flex items-center gap-2 text-[10px] text-red-500"><XCircle className="h-3 w-3" /> Subject to vendor subpoenas</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4">The HYOK Reality</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">"Hold Your Own Key." The key material never leaves your HSM. The vendor must request access for every operation.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Keys never leave your hardware</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Complete audit log of every use</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> True cryptographic sovereignty</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">In an HYOK architecture, the vendor uses a Data Encryption Key (DEK) that is wrapped (encrypted) by a Key Encryption Key (KEK). That KEK is itself protected by a Master Encryption Key (MEK) that lives in the customer's HSM. When the vendor needs to decrypt data, they send the wrapped KEK to the customer's HSM, which unwraps it and returns it over a secure channel. The MEK never leaves the HSM.</p>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "8.0",
      title: "Implementation Path to Sovereignty",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Transitioning to SKO is a strategic project that involves procurement, legal, and security engineering. It is not an overnight change, but it is the most significant investment a CISO can make in their own professional protection.</p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { step: "1. Asset Inventory", desc: "Identify all SaaS/Cloud vendors holding sensitive PII or critical business data.", icon: Database },
                { step: "2. HSM Deployment", desc: "Deploy FIPS 140-2 Level 3 HSMs in your chosen regions or via a sovereign provider.", icon: Server },
                { step: "3. Policy Mapping", desc: "Define key rotation, access, and destruction policies that map to your regulatory obligations.", icon: Scale },
                { step: "4. Vendor Integration", desc: "Migrate vendors from default encryption to HYOK using standard protocols like KMIP.", icon: Settings },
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
      id: "future",
      number: "9.0",
      title: "The Future of Cryptographic Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The era of "checkbox compliance" is ending. As AI agents and autonomous systems begin to process more sensitive data, the risk of a centralized key failure grows exponentially. Sovereign Key Orchestration is not just about stopping today's breaches; it is about building the foundation for the autonomous enterprise of 2026 and beyond.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">In this future, the Truth Layer—as we describe in other papers—will be anchored by the keys you hold. Every audit, every regulatory submission, and every automated decision will be cryptographically linked to your sovereign root of trust. You will no longer need to trust your vendors, because you will have the proof.</p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Demo</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">See how Halogate implements Sovereign Key Orchestration for the world's most regulated firms.</p>
                <a href="/request-demo" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                  Book a Strategy Session <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify Truth</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Explore the Truth Layer and see how cryptographic proofs replace vendor promises.</p>
                <a href="/verify-hash" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm">
                  Visit the Verifier <ArrowRight className="h-4 w-4" />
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
      title="Sovereign Key Orchestration: Why the CISO — Not the SaaS Provider — Must Hold the Master Key"
      subtitle="If your cloud provider holds your encryption keys, they hold your regulatory fate. That's not compliance — it's dependency."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      abstract="As organizations migrate mission-critical data to SaaS and cloud environments, the 'encrypted at rest' checkbox has become a standard compliance requirement. However, a critical architectural flaw remains: in most deployments, the service provider manages the encryption keys. This whitepaper examines the regulatory, legal, and security implications of outsourced key management. We analyze GDPR Article 32 requirements, the FIPS 140-2 Level 3 standard, and the technical transition from Bring Your Own Key (BYOK) to Hold Your Own Key (HYOK)."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Architecture"
      tags={["Key Management", "Data Sovereignty", "GDPR Article 32", "HSM", "HYOK"]}
    />
  );
}
