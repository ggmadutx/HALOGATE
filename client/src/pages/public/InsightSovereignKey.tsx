import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  FileText,
  Clock,
  Calendar,
  Lock,
  Key,
  ShieldAlert,
  ShieldCheck,
  Server,
  Cloud,
  ChevronRight,
  Shield,
  ArrowLeft,
  Settings,
  Database,
  Globe
} from "lucide-react";

export default function InsightSovereignKey() {
  useEffect(() => {
    document.title = "Sovereign Key Orchestration: Why the CISO Must Hold the Master Key | Halogate Insights";
    const descriptionContent = "If your cloud provider holds your encryption keys, they hold your regulatory fate. Learn why Sovereign Key Orchestration is essential for GDPR compliance and data sovereignty.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Sovereign Key Orchestration" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-sovereign-key">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 17 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Sovereign Key Orchestration: Why the CISO — Not the SaaS Vendor — Must Hold the Master Key
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              If your cloud provider holds your encryption keys, they also hold your regulatory fate. That's not compliance — it's dependency.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Encryption without key sovereignty is just outsourced trust."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                As organizations migrate mission-critical data to SaaS and cloud environments, the "encrypted at rest" checkbox has become a standard compliance requirement. However, a critical architectural flaw remains: in most deployments, the service provider manages the encryption keys. This creates a "Key Custody Problem" where the vendor, not the data owner, has ultimate access to the cleartext data.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper examines the regulatory, legal, and security implications of outsourced key management. We analyze GDPR Article 32 requirements, the FIPS 140-2 Level 3 standard, and the technical transition from Bring Your Own Key (BYOK) to Hold Your Own Key (HYOK). We conclude by defining a framework for Sovereign Key Orchestration (SKO) that restores true data sovereignty to the CISO.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Cryptographic Architecture</Badge>
                <Badge variant="secondary">Key Management</Badge>
                <Badge variant="secondary">Data Sovereignty</Badge>
                <Badge variant="secondary">GDPR Article 32</Badge>
                <Badge variant="secondary">HSM</Badge>
                <Badge variant="secondary">HYOK</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Lock className="h-7 w-7 text-teal-500" /> 1. The Key Custody Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When a SaaS vendor states that your data is "encrypted at rest," they are technically correct but strategically misleading. In a standard cloud architecture, the vendor generates the keys, stores the keys, and manages the lifecycle of those keys. This means the vendor can decrypt your data at any time without your knowledge or consent.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6 text-center">
                  <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-3" />
                  <h3 className="font-bold mb-2">Legal Subpoenas</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Vendors can be legally compelled to provide cleartext data to government agencies, often under gag orders that prevent them from notifying you.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6 text-center">
                  <Server className="h-8 w-8 text-red-500 mx-auto mb-3" />
                  <h3 className="font-bold mb-2">Insider Access</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Rogue administrators at the vendor level can bypass your application-level controls and access the underlying encrypted volumes directly.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6 text-center">
                  <Cloud className="h-8 w-8 text-red-500 mx-auto mb-3" />
                  <h3 className="font-bold mb-2">Vendor Breach</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">If the vendor's key management infrastructure is compromised, your data is exposed, regardless of how strong your own security posture is.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <ShieldCheck className="h-7 w-7 text-blue-500" /> 2. Regulatory Mandates: GDPR Article 32
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              GDPR Article 32 requires controllers and processors to implement "appropriate technical and organisational measures to ensure a level of security appropriate to the risk." It specifically mentions the "pseudonymisation and encryption of personal data."
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              However, the European Data Protection Board (EDPB) has clarified in their <i>Recommendations 01/2020 on measures that supplement transfer tools</i> that encryption is only an effective technical measure if the keys are held solely by the data exporter or a trusted third party in a jurisdiction with adequate protection.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2">The EDPB Standard</h3>
                <p className="text-gray-700 dark:text-gray-300 italic">
                  "If the data is encrypted... the keys must be retained solely under the control of the data exporter... or other entities in a country that provides an essentially equivalent level of protection."
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Key className="h-7 w-7 text-purple-500" /> 3. The Cryptographic Hierarchy
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To achieve sovereignty, an organization must understand and control the cryptographic hierarchy used to protect its data.
            </p>
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <div className="bg-purple-500 text-white p-2 rounded">DEK</div>
                <div>
                  <p className="font-bold">Data Encryption Key</p>
                  <p className="text-sm text-gray-600">The key used to encrypt the actual data block. Usually generated and stored near the data by the SaaS provider.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <div className="bg-purple-600 text-white p-2 rounded">KEK</div>
                <div>
                  <p className="font-bold">Key Encryption Key</p>
                  <p className="text-sm text-gray-600">The key used to encrypt (wrap) the DEK. This is the level where "Bring Your Own Key" (BYOK) typically operates.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <div className="bg-purple-700 text-white p-2 rounded">MEK</div>
                <div>
                  <p className="font-bold">Master Encryption Key</p>
                  <p className="text-sm text-gray-600">The root of trust. In Sovereign Key Orchestration, this key never leaves the customer's Hardware Security Module (HSM).</p>
                </div>
              </div>
            </div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Sovereignty is achieved when the MEK resides in a <b>FIPS 140-2 Level 3</b> certified HSM under the exclusive control of the organization's CISO or security team.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Globe className="h-7 w-7 text-indigo-500" /> 4. BYOK vs. HYOK: The Sovereignty Gap
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-xl font-bold mb-4">Bring Your Own Key (BYOK)</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  You generate the key and upload it to the cloud provider's Key Management Service (KMS).
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm text-red-500">
                    <ChevronRight className="h-4 w-4" /> Provider has a copy of the key
                  </li>
                  <li className="flex items-center gap-2 text-sm text-red-500">
                    <ChevronRight className="h-4 w-4" /> Provider performs the decryption
                  </li>
                  <li className="flex items-center gap-2 text-sm text-amber-500">
                    <ChevronRight className="h-4 w-4" /> Limited "kill switch" capability
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4">Hold Your Own Key (HYOK)</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  The key never leaves your infrastructure. The provider sends a request to your HSM to unwrap a key.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm text-green-500">
                    <ChevronRight className="h-4 w-4" /> Key material never leaves your HSM
                  </li>
                  <li className="flex items-center gap-2 text-sm text-green-500">
                    <ChevronRight className="h-4 w-4" /> Full audit log of every key use
                  </li>
                  <li className="flex items-center gap-2 text-sm text-green-500">
                    <ChevronRight className="h-4 w-4" /> Instant, total data revocation
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Settings className="h-7 w-7 text-teal-600" /> 5. Implementation Path to SKO
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Transitioning to Sovereign Key Orchestration requires a phased approach:
            </p>
            <ol className="list-decimal list-inside space-y-4 text-gray-700 dark:text-gray-300 mb-8 ml-4">
              <li><b>Inventory:</b> Identify all SaaS and cloud vendors holding sensitive or PII data.</li>
              <li><b>Hardware Selection:</b> Deploy FIPS 140-2 Level 3 HSMs (Cloud or On-Premise).</li>
              <li><b>Policy Definition:</b> Establish automated key rotation and access policies.</li>
              <li><b>Integration:</b> Configure vendors to use external Key Management via standard protocols (KMIP, PKCS#11).</li>
              <li><b>Verification:</b> Use Halogate to anchor key lifecycle events to a public blockchain for immutable audit.</li>
            </ol>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Ready to Reclaim Your Data Sovereignty?</h2>
              <p className="text-xl mb-8 opacity-90">
                Stop trusting vendor promises and start relying on cryptographic proof.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-integrity">
                    Explore Truth Layer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Shield className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <p className="font-bold">Geoffrey Madu</p>
                <p className="text-sm text-gray-500">Founder & CEO, Halogate</p>
              </div>
            </div>
            <Link href="/insights">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Insights
              </Button>
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
